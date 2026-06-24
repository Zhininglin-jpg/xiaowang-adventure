bootCommon('知识库');

const grid = document.getElementById('cardsGrid');
const searchInput = document.getElementById('searchInput');
const tabs = document.getElementById('categoryTabs');
const backdrop = document.getElementById('modalBackdrop');
const modal = document.getElementById('cardModal');
const cardCount = document.getElementById('cardCount');
let currentCategory = '全部';
const categories = ['全部', ...new Set(knowledgeCards.map(c => c.category))];

function renderTabs() {
  tabs.innerHTML = '';
  categories.forEach(cat => {
    const chip = document.createElement('span');
    chip.className = 'chip' + (cat === currentCategory ? ' active' : '');
    chip.textContent = cat;
    chip.onclick = () => { currentCategory = cat; renderTabs(); renderCards(); };
    tabs.appendChild(chip);
  });
}

function filteredCards() {
  const keyword = searchInput.value.trim().toLowerCase();
  return knowledgeCards.filter(card => {
    const matchCategory = currentCategory === '全部' || card.category === currentCategory;
    const text = [card.title, card.summary, card.detail, ...card.tags].join(' ').toLowerCase();
    return matchCategory && (!keyword || text.includes(keyword));
  });
}

function getCardStatus(cardId) {
  const learnedCards = Store.get('learnedCards', []);
  const wrongs = Store.get('wrongQuestions', []).filter(w => w.cardId === cardId).length;
  const isLearned = learnedCards.includes(cardId);

  if (wrongs >= 3) return { label: '重点复习', color: '#ef6b6b', icon: '🔴' };
  if (wrongs >= 1) return { label: '有错题', color: '#f5b642', icon: '🟡' };
  if (isLearned) return { label: '已学习', color: '#55c9a7', icon: '✅' };
  return { label: '未学习', color: '#9ca3af', icon: '⬜' };
}

function renderCards() {
  const cards = filteredCards();
  if (cardCount) cardCount.textContent = knowledgeCards.length;
  grid.innerHTML = cards.length ? '' : '<div class="card">没有找到相关卡片。</div>';
  cards.forEach(card => {
    const status = getCardStatus(card.id);
    const el = document.createElement('article');
    el.className = 'card knowledge-card-item';
    el.innerHTML = `
      <div class="knowledge-card-header">
        <div class="icon">${card.icon}</div>
        <span class="status-tag" style="background: ${status.color}">${status.icon} ${status.label}</span>
      </div>
      <h3>${card.title}</h3>
      <p>${card.summary}</p>
      <div class="chip-row">
        <span class="chip">${card.category}</span>
        <span class="chip">教材第 ${card.page} 页</span>
      </div>
    `;
    el.onclick = () => openCard(card.id);
    grid.appendChild(el);
  });
}

function openCard(id) {
  const card = knowledgeCards.find(c => c.id === id);
  if (!card) return;
  const learned = new Set(Store.get('learnedCards', []));
  const isNew = !learned.has(card.id);
  learned.add(card.id);
  Store.set('learnedCards', [...learned]);
  checkBadgeUnlock();
  recordEvent(LEARNING_EVENTS.CARD_VIEW, { cardId: id, cardTitle: card.title });

  if (isNew) {
    showAchievementToast(`📚 学习了「${card.title}」知识卡！`);
  }

  const status = getCardStatus(card.id);
  const wrongs = Store.get('wrongQuestions', []).filter(w => w.cardId === card.id);
  const askText = `请用生活例子给我讲解一下"${card.title}"，我总是搞不懂这个概念，还容易和其他概念混了`;

  modal.innerHTML = `
    <div class="modal-header">
      <span class="status-tag" style="background: ${status.color}">${status.icon} ${status.label}</span>
      <button class="ghost" onclick="closeModal()">关闭</button>
    </div>
    <div class="modal-body">
      <div class="icon">${card.icon}</div>
      <h2>${card.title}</h2>
      <div class="card-section">
        <h4>一句话理解</h4>
        <p>${card.summary}</p>
      </div>
      <div class="card-section">
        <h4>详细解释</h4>
        <p>${card.detail}</p>
      </div>
      <div class="card-section">
        <h4>生活例子</h4>
        <p>${card.example}</p>
      </div>
      <div class="notice mistake-box">
        <h4>⚠️ 常见错误</h4>
        <p>${card.mistake}</p>
      </div>
      <p class="small">📖 教材第 ${card.page} 页</p>
      <div class="chip-row">
        <span class="chip">${card.bookUnit || card.category}</span>
        ${card.tags.map(t => `<span class="chip">${t}</span>`).join('')}
      </div>
    </div>
    <div class="modal-footer">
      ${wrongs.length ? `<p class="mistake-hint">💡 你在这个知识点上有 ${wrongs.length} 次错误记录，建议重点复习</p>` : ''}
      <div class="modal-actions">
        <a class="btn" href="quiz.html?card=${card.id}" onclick="closeModal()">练一练相关题目</a>
        <a class="btn secondary" href="qa.html?q=${encodeURIComponent(askText)}" onclick="closeModal()">问 AI 讲解</a>
      </div>
    </div>`;
  backdrop.classList.add('show');
}

function closeModal() { backdrop.classList.remove('show'); }
window.closeModal = closeModal;
backdrop.onclick = e => { if (e.target === backdrop) closeModal(); };
searchInput.oninput = renderCards;
document.getElementById('randomBtn').onclick = () => openCard(knowledgeCards[Math.floor(Math.random() * knowledgeCards.length)].id);
renderTabs();
renderCards();
if (qs('card')) openCard(qs('card'));
