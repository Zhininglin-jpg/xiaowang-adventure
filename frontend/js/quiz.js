// 全局变量（DOM 加载后初始化）
let unitSelect, quizList, resultBox, modeInfo;
const answers = {};
const optionOrders = {};
const MIXED_MODE = '综合检测';
const ALL_MODE = '全部题库';
let unitNames = [];
let modes = [];
let currentQuestionSet = [];
let allQuestions = []; // 存储从后端获取的所有题目

// API 基础地址 - 使用相对路径，兼容不同部署环境
const API_BASE = '/api';

// 初始化 DOM 元素引用
function initQuizElements() {
  unitSelect = document.getElementById('unitSelect');
  quizList = document.getElementById('quizList');
  resultBox = document.getElementById('resultBox');
  modeInfo = document.getElementById('modeInfo');
  console.log('[quiz.js] DOM 元素已初始化');
}

// 初始化：从后端获取题目
async function init() {
  console.log('[quiz.js] 开始加载题目...');

  try {
    // 显示加载状态
    quizList.innerHTML = '<div class="card"><p class="text-center">📚 正在加载题目...</p></div>';

    // 从后端获取所有题目
    const response = await fetch(`${API_BASE}/questions`);
    const result = await response.json();

    if (result.success && result.questions) {
      allQuestions = result.questions;
      console.log(`✅ 从后端获取了 ${allQuestions.length} 道题目`);

      // 提取所有单元名称
      unitNames = [...new Set(allQuestions.map(q => q.unit))].sort();
      modes = [MIXED_MODE, ...unitNames, ALL_MODE];

      // 初始化单元选择器
      initUnits();

      // 构建题目集合并渲染
      resetAttempt();
      renderQuiz();
    } else {
      throw new Error('获取题目失败');
    }
  } catch (error) {
    console.error('❌ 加载题目失败:', error);
    quizList.innerHTML = `
      <div class="card">
        <p class="text-center">❌ 加载题目失败</p>
        <p class="text-center small">请确保后端服务已启动，并通过 http://localhost:8000 访问</p>
        <p class="text-center small">错误信息: ${error.message}</p>
      </div>
    `;
  }
}

function initUnits() {
  unitSelect.innerHTML = modes.map(unit => `<option>${unit}</option>`).join('');

  const qid = qs('qid');
  const card = qs('card');
  const unit = qs('unit');

  console.log('[initUnits] URL参数:', { unit, qid, card });
  console.log('[initUnits] 可用modes:', modes);

  // 尝试精确匹配
  if (unit && modes.includes(unit)) {
    unitSelect.value = unit;
    console.log('[initUnits] 精确匹配单元:', unit);
  } else if (unit) {
    // 模糊匹配：忽略空格和大小写
    const matched = modes.find(m => m.trim() === unit.trim());
    if (matched) {
      unitSelect.value = matched;
      console.log('[initUnits] 模糊匹配单元:', matched);
    } else {
      console.log('[initUnits] 单元未匹配，使用默认');
    }
  } else if (qid) {
    const q = allQuestions.find(item => item.id === Number(qid));
    if (q) unitSelect.value = q.unit;
  } else if (card) {
    const q = allQuestions.find(item => item.cardId === card);
    if (q) unitSelect.value = q.unit;
  }
}

function shuffle(list) {
  const next = list.slice();
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

function buildQuestionSet(selected) {
  const qid = Number(qs('qid'));
  const card = qs('card');

  // 如果指定了题目 ID
  if (qid) {
    const target = allQuestions.find(item => item.id === qid);
    if (target) {
      const sameUnit = allQuestions.filter(item => item.unit === target.unit && item.id !== target.id);
      return [target, ...sameUnit];
    }
  }

  // 如果指定了知识卡片
  if (card) {
    const related = allQuestions.filter(item => item.cardId === card);
    if (related.length > 0) {
      const first = related[0];
      const sameUnit = allQuestions.filter(item => item.unit === first.unit && item.cardId !== card);
      return [...related, ...sameUnit];
    }
  }

  // 综合检测模式：每个单元随机选 2 题
  if (selected === MIXED_MODE) {
    return unitNames.flatMap(unit => shuffle(allQuestions.filter(q => q.unit === unit)).slice(0, 2));
  }

  // 全部题库模式
  if (selected === ALL_MODE) return allQuestions.slice();

  // 普通单元模式
  return allQuestions.filter(q => q.unit === selected);
}

function resetAttempt() {
  Object.keys(answers).forEach(k => delete answers[k]);
  Object.keys(optionOrders).forEach(k => delete optionOrders[k]);
  currentQuestionSet = buildQuestionSet(unitSelect.value);
}

function currentQuestions() {
  return currentQuestionSet;
}

function renderModeInfo() {
  if (!modeInfo) return;
  modeInfo.innerHTML = '';
}

function shuffledIndexes(length) {
  const indexes = Array.from({ length }, (_, index) => index);
  for (let i = indexes.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [indexes[i], indexes[j]] = [indexes[j], indexes[i]];
  }
  return indexes;
}

function renderQuiz() {
  resultBox.innerHTML = '';
  quizList.innerHTML = '';
  renderModeInfo();

  if (currentQuestionSet.length === 0) {
    quizList.innerHTML = '<div class="card"><p class="text-center">该单元暂无题目</p></div>';
    return;
  }

  currentQuestions().forEach((q, index) => {
    const article = document.createElement('article');
    article.className = 'card';
    article.innerHTML = `<h3>${index + 1}. ${q.question}</h3><p class="small">${q.unit} · 教材第 ${q.page} 页</p><div class="options"></div><div class="feedback hidden"></div>`;
    const options = article.querySelector('.options');
    const order = shuffledIndexes(q.options.length);
    optionOrders[q.id] = order;
    order.forEach((originalIndex, displayIndex) => {
      const btn = document.createElement('button');
      btn.className = 'option';
      btn.dataset.originalIndex = originalIndex;
      btn.textContent = `${String.fromCharCode(65 + displayIndex)}. ${q.options[originalIndex]}`;
      btn.onclick = async () => {
        // 防止重复点击
        if (btn.classList.contains('correct') || btn.classList.contains('wrong')) return;
        await choose(article, q, originalIndex);
      };
      options.appendChild(btn);
    });
    quizList.appendChild(article);
  });
}

function getErrorType(q) {
  const unit = String(q.unit || '');
  const dimension = String(q.dimension || '');
  if (dimension.includes('安全') || unit.includes('安全')) return '安全意识不足';
  if (dimension.includes('协议') || unit.includes('协议') || unit.includes('原理')) return '概念混淆';
  if (dimension.includes('网页') || unit.includes('网页') || unit.includes('制作')) return '操作理解不清';
  if (dimension.includes('综合')) return '综合应用能力';
  return '概念混淆';
}

const ERROR_ADVICE = {
  '概念混淆': '你可能把相似的知识点搞混了，建议回到知识卡对比一下相关概念之间的区别',
  '安全意识不足': '网络安全场景需要特别谨慎，建议复习安全相关知识，多想想"这样做有没有风险"',
  '操作理解不清': '对操作步骤或流程还不稳定，建议跟着教材中的例子一步步理解',
  '综合应用能力': '这类题需要把多个知识点结合起来，建议先逐个击破再综合思考'
};

// 提交单题作答到后端
async function submitAnswerToBackend(questionId, selectedAnswer) {
  const currentUser = getCurrentUser();
  if (!currentUser) return null;

  try {
    const response = await fetch(`${API_BASE}/quiz/answer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: currentUser.id,
        questionId,
        selectedAnswer
      })
    });
    const result = await response.json();
    if (result.success) {
      console.log('✅ 答题已记录');
    }
  } catch (error) {
    console.error('❌ 提交答题失败:', error);
  }
  return null;
}

async function choose(article, q, optionIndex) {
  answers[q.id] = optionIndex;
  const buttons = article.querySelectorAll('.option');
  buttons.forEach(btn => {
    const originalIndex = Number(btn.dataset.originalIndex);
    btn.classList.remove('correct', 'wrong');
    if (originalIndex === q.answer) btn.classList.add('correct');
    if (originalIndex === optionIndex && originalIndex !== q.answer) btn.classList.add('wrong');
  });
  const feedback = article.querySelector('.feedback');
  const ok = optionIndex === q.answer;
  feedback.className = 'feedback ' + (ok ? 'correct' : 'wrong');

  if (!ok) {
    recordEvent(LEARNING_EVENTS.QUESTION_WRONG, {
      questionId: q.id,
      cardId: q.cardId,
      unit: q.unit,
      question: q.question,
      errorType: getErrorType(q)
    });
  }

  // 同步单题作答案到后端（用于生成学生画像维度统计）
  await submitAnswerToBackend(q.id, optionIndex);

  // 显示反馈
  if (ok) {
    feedback.innerHTML = `
      <div class="feedback-inner">
        <div class="feedback-icon">✓</div>
        <div>
          <h4>回答正确！</h4>
          <p><strong>考查点：</strong>${q.explanation}</p>
          <p class="small">📖 教材第 ${q.page} 页</p>
          <div class="feedback-actions">
            <a class="btn secondary small-btn" href="knowledge.html?card=${q.cardId}">查看相关卡片</a>
          </div>
        </div>
      </div>
    `;
  } else {
    const errorType = getErrorType(q);
    const advice = ERROR_ADVICE[errorType];
    const askText = `请帮我分析这道题：题目是"${q.question}"，我选了"${q.options[optionIndex]}"，正确答案是"${q.options[q.answer]}"，请问我的问题出在哪里？这类题为什么容易错？`;
    feedback.innerHTML = `
      <div class="feedback-inner">
        <div class="feedback-icon wrong">✗</div>
        <div>
          <h4>回答错误</h4>
          <p><strong>正确答案：</strong>${q.options[q.answer]}</p>
          <p><strong>解析：</strong>${q.explanation}</p>
          <p><strong>可能错因：</strong>${errorType}</p>
          <p><strong>学习建议：</strong>${advice}</p>
          <p class="small">📖 教材第 ${q.page} 页</p>
          <div class="feedback-actions">
            <a class="btn secondary small-btn" href="knowledge.html?card=${q.cardId}">复习知识卡</a>
            <a class="btn secondary small-btn" href="qa.html?q=${encodeURIComponent(askText)}">问 AI 讲解</a>
          </div>
        </div>
      </div>
    `;
  }
}

function modeType() {
  if (unitSelect.value === MIXED_MODE) return 'mixed';
  if (unitSelect.value === ALL_MODE) return 'all';
  return 'unit';
}

// 提交练习到后端
async function submitQuizToBackend(score, total, dimensionStats) {
  console.log('📤 submitQuizToBackend 被调用!');
  console.log('📤 参数: score=', score, 'total=', total, 'dimensionStats=', dimensionStats);

  const currentUser = getCurrentUser();
  console.log('📤 当前用户:', currentUser);
  if (!currentUser) {
    console.log('❌ 未登录，不提交');
    return null;
  }

  try {
    // 构造 answers 数组，包含每道题的作答详情
    const answerArray = currentQuestions().map(q => ({
      questionId: q.id,
      selectedAnswer: answers[q.id] !== undefined ? answers[q.id] : -1
    }));

    const payload = {
      userId: currentUser.id,
      unit: unitSelect.value,
      mode: modeType(),
      answers: answerArray,
      score,
      total,
      dimensionStats
    };
    console.log('📤 准备发送到后端:', payload);

    const response = await fetch(`${API_BASE}/quiz/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const result = await response.json();
    console.log('📤 后端响应:', result);

    if (result.success) {
      console.log('✅ 练习结果已提交到后端，共', answerArray.length, '道题');
      return result;
    } else {
      console.error('❌ 后端返回失败:', result.error);
    }
  } catch (error) {
    console.error('❌ 提交练习结果失败:', error);
  }
  return null;
}

async function submitQuiz() {
  console.log('🚀 submitQuiz 被调用了！');
  const questions = currentQuestions();
  const answeredCount = Object.keys(answers).length;
  const unanswered = questions.length - answeredCount;
  console.log('🚀 当前已答题数:', answeredCount, '/', questions.length);

  if (unanswered > 0) {
    const confirmed = await showConfirm(
      '确认提交',
      `还有 ${unanswered} 道题没有作答，确定要提交吗？`
    );
    if (!confirmed) return;
  }

  let score = 0;
  const wrongs = Store.get('wrongQuestions', []);
  const currentWrongCardIds = [];
  const wrongQuestions = [];
  const dimensionStats = {};

  questions.forEach(q => {
    const selected = answers[q.id];
    const ok = selected === q.answer;
    if (!dimensionStats[q.dimension]) dimensionStats[q.dimension] = { ok: 0, total: 0 };
    dimensionStats[q.dimension].total += 1;
    if (ok) {
      score += 1;
      dimensionStats[q.dimension].ok += 1;
    } else if (selected !== undefined) {
      currentWrongCardIds.push(q.cardId);
      wrongQuestions.push(q);
      wrongs.push({
        id: 'wrong_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
        questionId: q.id,
        question: q.question,
        selected,
        correct: q.answer,
        explanation: q.explanation,
        cardId: q.cardId,
        errorType: getErrorType(q),
        at: new Date().toISOString(),
        createdAt: new Date().toISOString()
      });
    }
  });

  const result = {
    id: 'quiz_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
    at: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    mode: modeType(),
    modeLabel: unitSelect.value,
    unit: unitSelect.value,
    score,
    total: questions.length,
    dimensionStats
  };
  console.log('💾 准备保存练习结果:', result);

  // 1. 保存到本地 Store
  const results = Store.get('quizResults', []);
  console.log('💾 保存前本地已有数量:', results.length);

  results.push(result);
  Store.set('quizResults', results);
  console.log('💾 保存后本地数量:', Store.get('quizResults', []).length);

  Store.set('wrongQuestions', wrongs.slice(-80));
  console.log('💾 错题保存后数量:', Store.get('wrongQuestions', []).length);

  checkBadgeUnlock();

  // 2. 提交到后端 /api/quiz/submit
  await submitQuizToBackend(score, questions.length, dimensionStats);

  // 3. 强制调用同步接口，把本地数据推到后端
  if (typeof Sync !== 'undefined' && Sync.isLoggedIn()) {
    console.log('🔄 开始同步数据到后端...');
    try {
      const syncResponse = await fetch('/api/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: getCurrentUser().id,
          localData: {
            quizResults: Store.get('quizResults', []),
            wrongQuestions: Store.get('wrongQuestions', []),
            badges: Store.get('badges', []),
            learnedCards: Store.get('learnedCards', []),
            events: Store.get('learning_events', [])
          }
        })
      });
      const syncResult = await syncResponse.json();
      console.log('✅ 同步结果:', syncResult);
    } catch (e) {
      console.error('❌ 同步失败:', e);
    }
  }

  const percent = Math.round(score / questions.length * 100);

  if (percent >= 80) {
    showTaskCompleteToast(`${unitSelect.value} 练习`);
  } else if (score > 0) {
    showAchievementToast('完成练习！继续努力，你一定可以的！', 'success');
  }

  recordEvent(LEARNING_EVENTS.QUIZ_SUBMIT, {
    unit: unitSelect.value,
    score,
    total: questions.length,
    percent,
    wrongCardIds: [...new Set(currentWrongCardIds)]
  });
  const weak = Object.entries(dimensionStats)
    .filter(([, v]) => v.total > 0 && v.ok / v.total < .7)
    .map(([dim]) => dim);
  const wrongCardIds = [...new Set(currentWrongCardIds)];
  const wrongCards = wrongCardIds.map(id => knowledgeCards.find(c => c.id === id)).filter(Boolean);
  const firstWrong = wrongCards[0];
  const askText = firstWrong
    ? `请帮我解释${firstWrong.title}，并告诉我这类题为什么容易错，怎么避免再错`
    : `请帮我总结${unitSelect.value}的复习重点`;

  let level, levelColor, encouragement;
  if (percent >= 90) {
    level = '🌟 优秀！';
    levelColor = '#55c9a7';
    encouragement = '掌握得非常好，继续保持！可以挑战更多拓展题或帮助同学。';
  } else if (percent >= 75) {
    level = '👍 不错！';
    levelColor = '#f5b642';
    encouragement = '基础掌握了，再把错题巩固一下就能更上一层楼。';
  } else if (percent >= 60) {
    level = '💪 继续加油！';
    levelColor = '#ff8a3d';
    encouragement = '还需要多复习一下薄弱知识点，多做几道相关练习。';
  } else {
    level = '📚 需要复习！';
    levelColor = '#ef6b6b';
    encouragement = '别灰心！先把知识卡认真看一遍，理解概念后再做题效果会更好。';
  }

  resultBox.innerHTML = `
    <div class="card result-card">
      <div class="result-header" style="background: ${levelColor}">
        <div class="result-score">
          <div class="score-number">${percent}<span>%</span></div>
          <div class="score-label">${unitSelect.value} · ${score}/${questions.length} 题</div>
        </div>
        <div class="result-level">${level}</div>
      </div>

      <div class="result-body">
        <p class="result-encouragement">${encouragement}</p>

        ${wrongCards.length ? `
        <div class="result-section">
          <h4>🔍 错题集中在这些知识点</h4>
          <div class="chip-row">
            ${wrongCards.slice(0, 4).map(c => `<a class="chip" href="knowledge.html?card=${c.id}">${c.icon} ${c.title}</a>`).join('')}
          </div>
        </div>
        ` : ''}

        ${weak.length ? `
        <div class="result-section">
          <h4>📊 薄弱维度</h4>
          <div class="chip-row">
            ${weak.slice(0, 3).map(w => `<a class="chip" href="quiz.html?unit=${encodeURIComponent(w)}">继续练 ${w}</a>`).join('')}
          </div>
        </div>
        ` : ''}

        <div class="result-section">
          <h4>🎯 下一步建议</h4>
          <p>${firstWrong
            ? `建议先复习「${firstWrong.title}」知识卡，理解概念后再重做相关错题。`
            : '本次表现不错！可以进入学生画像查看整体掌握情况，或挑战其他单元。'
          }</p>
        </div>

        <div class="result-actions">
          <a class="btn" href="profile.html">查看学生画像</a>
          <a class="btn secondary" href="qa.html?q=${encodeURIComponent(askText)}">让 AI 讲解错题</a>
          <button class="btn secondary" onclick="location.reload()">再做一次</button>
        </div>
      </div>
    </div>
  `;

  resultBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// 绑定单元切换事件（在 DOM 元素初始化后调用）
function bindUnitChangeEvent() {
  unitSelect.onchange = async () => {
    const answeredCount = Object.keys(answers).length;
    if (answeredCount > 0) {
      const confirmed = await showConfirm(
        '切换单元',
        `你已经做了 ${answeredCount} 道题，切换单元会清空当前作答进度，确定要切换吗？`
      );
      if (!confirmed) {
        unitSelect.value = currentQuestions()[0]?.unit || modes[0];
        return;
      }
    }
    resetAttempt();
    renderQuiz();
    recordEvent(LEARNING_EVENTS.UNIT_SWITCH, { unit: unitSelect.value });
  };
}

// 页面完全加载后执行初始化
async function onPageLoaded() {
  console.log('[quiz.js] 页面加载完成，开始初始化');
  console.log('[quiz.js] 登录状态:', isLoggedIn());
  console.log('[quiz.js] 当前用户:', getCurrentUser());

  bootCommon('闯关练习');
  initQuizElements();

  console.log('[quiz.js] DOM 元素:', { unitSelect, quizList, resultBox, modeInfo });

  // 绑定事件（必须在 DOM 元素初始化后）
  bindUnitChangeEvent();
  const submitBtn = document.getElementById('submitQuiz');
  console.log('[quiz.js] 提交按钮:', submitBtn);
  if (submitBtn) submitBtn.onclick = submitQuiz;

  // 初始化题目数据
  await init();
}

// 确保 DOM 完全加载后再执行
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', onPageLoaded);
} else {
  onPageLoaded();
}
