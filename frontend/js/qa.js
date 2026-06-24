// 确保 DOM 完全加载后再执行
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    bootCommon('小网助手');
    // 如果未登录，显示登录提示
    if (!isLoggedIn()) {
      showQaLoginPrompt();
    }
  });
} else {
  bootCommon('小网助手');
  // 如果未登录，显示登录提示
  if (!isLoggedIn()) {
    showQaLoginPrompt();
  }
}

// 显示问答页面登录提示
function showQaLoginPrompt() {
  const chatSurface = document.querySelector('.chat-surface');
  if (chatSurface) {
    chatSurface.innerHTML = `
      <div class="card" style="text-align: center; padding: 60px 40px; max-width: 500px; margin: 40px auto;">
        <div style="font-size: 64px; margin-bottom: 20px;">🤖</div>
        <h2 style="margin: 0 0 12px; color: #1f4a2b;">请先登录</h2>
        <p style="margin: 0 0 24px; color: var(--muted);">登录后才能使用 AI 问答功能，你的提问历史和学习情况也会被记录到个人学习画像中。</p>
        <div style="display: flex; gap: 12px; justify-content: center;">
          <a class="btn" href="login.html?redirect=qa.html">立即登录</a>
          <a class="btn secondary" href="index.html">返回首页</a>
        </div>
      </div>
    `;
  }
}

const chatBox = document.getElementById('chatBox');
const input = document.getElementById('questionInput');
const sendBtn = document.getElementById('sendBtn');
const recentList = document.getElementById('recentList');
const faqList = document.getElementById('faqList');
const tipBox = document.getElementById('misconceptionTip');
const recommendBox = document.getElementById('recommendBox');
const discussionStats = document.getElementById('discussionStats');
const faqs = ['解释 DNS 和 IP 的区别', '讲一讲 HTTPS 为什么更安全', 'HTML 和 CSS 有什么分工？', '如何保护个人信息？', '帮我复习第二单元 直播网络我来建'];
let chatHistory = Store.get('qaHistory', []);
let discussionStart = Date.now();

function matchedCards(text, limit = 3) {
  return findCardsByText(text, limit);
}

function matchedUnits(cards) {
  return [...new Set(cards.map(card => card.bookUnit).filter(Boolean))];
}

async function saveDiscussion(question, answer, startedAt, endedAt) {
  const cards = matchedCards(`${question}\n${answer}`, 3);
  const durationSeconds = Math.max(1, Math.round((endedAt - startedAt) / 1000));
  const cardIds = cards.map(card => card.id);
  const units = matchedUnits(cards);

  const item = {
    at: new Date(endedAt).toISOString(),
    startedAt: new Date(startedAt).toISOString(),
    endedAt: new Date(endedAt).toISOString(),
    durationSeconds,
    question,
    answerPreview: String(answer || '').slice(0, 120),
    cardIds,
    units
  };

  // 保存到本地
  const logs = Store.get('aiDiscussions', []);
  logs.push(item);
  Store.set('aiDiscussions', logs.slice(-80));

  // 尝试保存到后端
  const currentUser = getCurrentUser();
  if (currentUser) {
    const backendAvailable = await Sync.isBackendAvailable();
    if (backendAvailable) {
      try {
        await fetch(`${Sync.API_BASE}/ai/discussion`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: currentUser.id,
            question,
            answer,
            durationSeconds,
            cardIds,
            units,
            startedAt: new Date(startedAt).toISOString()
          })
        });
      } catch (e) {
        console.log('保存AI对话到后端失败:', e);
      }
    }
  }

  renderDiscussionStats();
}

function renderDiscussionStats() {
  if (!discussionStats) return;
  const logs = Store.get('aiDiscussions', []);
  const total = logs.length;
  const minutes = Math.round(logs.reduce((sum, item) => sum + (item.durationSeconds || 0), 0) / 60);
  const units = [...new Set(logs.flatMap(item => item.units || []))].length;
  discussionStats.innerHTML = `<span>讨论 ${total} 次</span><span>约 ${minutes} 分钟</span><span>涉及 ${units} 个单元</span>`;
}

function getChatPairs() {
  const pairs = [];
  for (let i = 0; i < chatHistory.length; i += 1) {
    if (chatHistory[i].role === 'user') {
      pairs.push({
        question: chatHistory[i].content,
        answer: chatHistory[i + 1]?.role === 'assistant' ? chatHistory[i + 1].content : ''
      });
    }
  }
  return pairs.reverse();
}

function renderChat() {
  chatBox.innerHTML = chatHistory.length ? '' : '<div class="assistant-empty"><div>🌱</div><h2>有什么不懂，直接问小网</h2><p>可以问概念、错题、单元复习，也可以让小网举例说明。</p></div>';
  getChatPairs().slice(0, 8).forEach(pair => {
    const card = createQaCard(pair.question, pair.answer);
    chatBox.appendChild(card);
  });
  chatBox.scrollTop = chatBox.scrollHeight;
}

// 简单的 Markdown 解析器，支持 **加粗**、*斜体*、- 列表
function parseMarkdown(text) {
  if (!text) return '';

  let html = escapeHtml(text);

  // **加粗**
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

  // *斜体*
  html = html.replace(/\*([^*]+?)\*/g, '<em>$1</em>');

  // 行内代码 `code`
  html = html.replace(/`([^`]+?)`/g, '<code>$1</code>');

  // 处理换行
  html = html.replace(/\n/g, '\n');

  // 处理列表
  const lines = html.split('\n');
  let inList = false;
  let result = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const isListItem = /^-\s+(.+)$/.test(line.trim());

    if (isListItem) {
      if (!inList) {
        result.push('<ul>');
        inList = true;
      }
      result.push('<li>' + line.trim().replace(/^-\s+/, '') + '</li>');
    } else {
      if (inList) {
        result.push('</ul>');
        inList = false;
      }
      if (line.trim()) {
        result.push('<p>' + line + '</p>');
      } else {
        result.push('');
      }
    }
  }
  if (inList) result.push('</ul>');

  return result.join('\n');
}

function createQaCard(question, answer = '') {
  const card = document.createElement('article');
  card.className = 'qa-card qa-card-latest';

  const questionEl = document.createElement('div');
  questionEl.className = 'message user';
  questionEl.textContent = question;

  const answerEl = document.createElement('div');
  answerEl.className = 'message assistant scroll-answer';
  answerEl.innerHTML = parseMarkdown(answer);

  card.appendChild(questionEl);
  card.appendChild(answerEl);
  return card;
}

function prependQaCard(question) {
  const empty = chatBox.querySelector('.assistant-empty');
  if (empty) empty.remove();
  const card = createQaCard(question, '🌱 正在帮你把问题想清楚...');
  chatBox.appendChild(card);
  chatBox.scrollTop = chatBox.scrollHeight;
  return card.querySelector('.assistant');
}

function renderRecent() {
  const questions = chatHistory.filter(m => m.role === 'user').map(m => m.content).slice(-5).reverse();
  recentList.innerHTML = questions.length ? '' : '<span class="small">暂无历史提问</span>';
  questions.forEach(q => {
    const chip = document.createElement('span');
    chip.className = 'chip';
    chip.textContent = q;
    chip.onclick = () => { input.value = q; detectTip(); input.focus(); };
    recentList.appendChild(chip);
  });
}

function renderFaqs() {
  faqList.innerHTML = '';
  faqs.forEach(q => {
    const chip = document.createElement('span');
    chip.className = 'chip';
    chip.textContent = q;
    chip.onclick = () => { input.value = q; detectTip(); input.focus(); };
    faqList.appendChild(chip);
  });
}

function detectTip() {
  const text = input.value;
  const rule = misconceptionRules.find(rule => rule.words.every(word => text.includes(word)));
  tipBox.classList.toggle('hidden', !rule);
  tipBox.textContent = rule ? rule.tip : '';
}

function renderRecommendations(question, answer) {
  const text = `${question}\n${answer}`;
  const cards = findCardsByText(text, 2);
  const quiz = recommendQuestion(text);
  let html = '<div class="card"><h3>学习延伸</h3>';
  if (cards.length) {
    html += '<p>📌 相关知识卡片：</p><div class="chip-row">' + cards.map(card => `<a class="chip" href="knowledge.html?card=${card.id}">${card.icon} ${card.title}</a>`).join('') + '</div>';
  }
  html += `<p class="mt">💡 试试这道题：${escapeHtml(quiz.question)}</p><a class="btn secondary" href="quiz.html?qid=${quiz.id}">去练习</a>`;
  html += '<div class="mt"><span class="small">这个回答有帮助吗？</span> <button class="ghost" onclick="this.textContent=\'已点赞 ✓\'">👍 有帮助</button> <button class="ghost" onclick="this.textContent=\'已记录\'">👎 需改进</button></div></div>';
  recommendBox.innerHTML = html;
}

async function ask() {
  const question = input.value.trim();
  if (!question) return;
  sendBtn.disabled = true;
  recommendBox.innerHTML = '';
  const startedAt = Date.now();
  chatHistory.push({ role: 'user', content: question, at: new Date(startedAt).toISOString() });
  Store.set('qaHistory', chatHistory.slice(-30));
  Store.inc('qaQuestionCount');
  renderRecent();
  recordEvent(LEARNING_EVENTS.AI_QUESTION, { question });
  const answerEl = prependQaCard(question);
  answerEl.classList.add('cursor');
  let full = '';
  try {
    // 使用 Python + RAG 后端的 /api/chat（支持流式响应）
    const response = await fetch(`${Sync.API_BASE}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, history: chatHistory.slice(-6) })
    });

    if (!response.ok) throw new Error(`服务返回 ${response.status}`);

    answerEl.innerHTML = '';

    // 处理流式响应（text/event-stream 或纯文本流）
    const reader = response.body?.getReader();
    const decoder = new TextDecoder('utf-8');

    if (reader) {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        full += chunk;
        answerEl.innerHTML = parseMarkdown(full);
        chatBox.scrollTop = chatBox.scrollHeight;
        await new Promise(r => setTimeout(r, 20)); // 轻微延迟让阅读更自然
      }
    } else {
      // 降级为非流式
      full = await response.text();
      answerEl.innerHTML = parseMarkdown(full);
    }

    chatBox.scrollTop = chatBox.scrollHeight;
  } catch (err) {
    full = `调用失败：${err.message}\n请确认后端服务已启动（端口 8000）。`;
    answerEl.innerHTML = parseMarkdown(full);
  } finally {
    answerEl.classList.remove('cursor');
    const endedAt = Date.now();
    chatHistory.push({ role: 'assistant', content: full, at: new Date(endedAt).toISOString() });
    Store.set('qaHistory', chatHistory.slice(-30));
    await saveDiscussion(question, full, startedAt, endedAt);
    renderRecommendations(question, full);
    checkBadgeUnlock();
    input.value = '';
    detectTip();
    sendBtn.disabled = false;
    chatBox.scrollTop = chatBox.scrollHeight;
  }
}

input.addEventListener('input', detectTip);
sendBtn.onclick = ask;
input.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    ask();
  }
});
document.getElementById('clearChat').onclick = async () => {
  if (chatHistory.length === 0) {
    // 没有历史记录时给个小提示
    const btn = document.getElementById('clearChat');
    const originalText = btn.textContent;
    btn.textContent = '✨ 已经是空的了';
    setTimeout(() => { btn.textContent = originalText; }, 1500);
    return;
  }

  const confirmed = await showConfirm(
    '🗑️ 清空所有对话',
    '确定要清空所有聊天记录吗？<br><br>⚠️ 历史问题和回答将被永久删除，此操作不可撤销！'
  );

  if (confirmed) {
    chatHistory = [];
    Store.set('qaHistory', []);
    renderChat();
    renderRecent();
    recommendBox.innerHTML = '';
    recordEvent(LEARNING_EVENTS.CHAT_CLEAR);
    input.focus();

    // 给一个成功提示
    const btn = document.getElementById('clearChat');
    const originalText = btn.textContent;
    btn.textContent = '✅ 已清空';
    setTimeout(() => { btn.textContent = originalText; }, 1500);
  }
};
const preset = qs('q');
if (preset) input.value = preset;
renderChat();
renderRecent();
renderFaqs();
renderDiscussionStats();
detectTip();
