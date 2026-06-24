bootCommon('重难点分析');

const analysisTabs = document.getElementById('analysisTabs');
const weakNotice = document.getElementById('weakNotice');
const analysisList = document.getElementById('analysisList');
let currentUnit = '全部';
const analysisUnits = ['全部', ...new Set(difficultyAnalysisData.map(item => item.unit))];

function cardById(id) {
  return knowledgeCards.find(card => card.id === id);
}

function questionById(id) {
  return quizData.find(question => question.id === id);
}

function renderTabs() {
  analysisTabs.innerHTML = analysisUnits.map(unit => `<span class="chip ${unit === currentUnit ? 'active' : ''}" onclick="setAnalysisUnit('${unit}')">${unit}</span>`).join('');
}

function setAnalysisUnit(unit) {
  currentUnit = unit;
  renderTabs();
  renderAnalysis();
}
window.setAnalysisUnit = setAnalysisUnit;

function renderPointList(title, points) {
  return `<div><h4>${title}</h4><ul class="point-list">${points.map(point => `<li>${point}</li>`).join('')}</ul></div>`;
}

function renderCardLinks(cardIds) {
  const cards = cardIds.map(cardById).filter(Boolean);
  return cards.map(card => `<a class="chip" href="knowledge.html?card=${card.id}">${card.icon} ${card.title}</a>`).join('');
}

function renderQuizLinks(quizIds, cardIds) {
  const questionLinks = quizIds.map(questionById).filter(Boolean).map(question => `<a class="chip" href="quiz.html?qid=${question.id}">第 ${question.id} 题</a>`);
  const cardLinks = cardIds.slice(0, 3).map(id => cardById(id)).filter(Boolean).map(card => `<a class="chip" href="quiz.html?card=${card.id}">练 ${card.title}</a>`);
  return [...questionLinks, ...cardLinks].join('');
}

function getMasteryForCard(cardId) {
  const wrongs = Store.get('wrongQuestions', []).filter(w => w.cardId === cardId).length;
  const results = Store.get('quizResults', []);
  let total = 0, ok = 0;
  results.forEach(r => {
    Object.entries(r.dimensionStats || {}).forEach(([, v]) => {
      total += v.total || 0;
      ok += v.ok || 0;
    });
  });
  if (wrongs >= 3) return { level: '薄弱', color: '#ef6b6b', percent: 40 };
  if (wrongs >= 2) return { level: '需巩固', color: '#f5b642', percent: 60 };
  if (wrongs >= 1) return { level: '一般', color: '#ff8a3d', percent: 75 };
  if (total > 5 && ok / total > 0.8) return { level: '已掌握', color: '#55c9a7', percent: 90 };
  return { level: '未检测', color: '#9ca3af', percent: null };
}

function getBreakthroughSteps(cardIds, itemTitle) {
  const cards = cardIds.map(cardById).filter(Boolean).slice(0, 2);
  if (!cards.length) return '';
  const askText = `请帮我讲解"${itemTitle}"这个重难点，告诉我学习重点、常见误区和解题方法`;
  return `
    <div class="breakthrough-box">
      <div class="breakthrough-title">💡 突破四步走</div>
      <ol class="breakthrough-steps">
        <li>先看 <a href="knowledge.html?card=${cards[0].id}">${cards[0].title}</a> 知识卡，理解概念</li>
        <li>对比易错点，把容易混的地方搞清楚</li>
        <li>完成几道相关练习题，检验是否真懂</li>
        <li><a href="qa.html?q=${encodeURIComponent(askText)}">问 AI 讲解</a> 不会的地方</li>
      </ol>
    </div>
  `;
}

function renderWeakNotice() {
  const counts = {};
  Store.get('wrongQuestions', []).forEach(item => {
    if (!item.cardId) return;
    counts[item.cardId] = (counts[item.cardId] || 0) + 1;
  });
  const weakCards = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([id, count]) => {
      const card = cardById(id);
      return card ? { card, count, mastery: getMasteryForCard(id) } : null;
    })
    .filter(Boolean);

  if (!weakCards.length) {
    weakNotice.innerHTML = `
      <div class="card diagnosis-empty">
        <div class="diagnosis-icon">🎯</div>
        <h3>暂无薄弱记录</h3>
        <p>完成闯关练习后，这里会根据你的错题自动定位薄弱知识点，并给出突破建议。</p>
        <a class="btn" href="quiz.html">去做一次诊断</a>
      </div>`;
    return;
  }

  weakNotice.innerHTML = `
    <div class="card dynamic-diagnosis">
      <div class="diagnosis-header">
        <div>
          <h3>📊 我的薄弱诊断</h3>
          <p>根据本机错题记录，你最近最需要关注这些重难点</p>
        </div>
        <span class="diagnosis-badge">共 ${weakCards.length} 个薄弱点</span>
      </div>
      <div class="weak-list">
        ${weakCards.map(item => `
          <div class="weak-item">
            <div class="weak-mastery" style="background: ${item.mastery.color}">${item.mastery.level}</div>
            <div class="weak-info">
              <h4>${item.card.icon} ${item.card.title}</h4>
              <p>错误 ${item.count} 次 · 属于 ${item.card.bookUnit || '相关单元'}</p>
              <p class="small weak-mistake">${item.card.mistake}</p>
            </div>
            <div class="weak-actions">
              <a class="btn secondary small-btn" href="knowledge.html?card=${item.card.id}">看卡片</a>
              <a class="btn small-btn" href="quiz.html?card=${item.card.id}">去练习</a>
            </div>
          </div>
        `).join('')}
      </div>
      <div class="diagnosis-footer">
        <span class="tip">💡 建议：先把错题对应的知识卡认真看一遍，理解概念后再重做相关题目</span>
      </div>
    </div>`;
}

function renderAnalysis() {
  const list = currentUnit === '全部' ? difficultyAnalysisData : difficultyAnalysisData.filter(item => item.unit === currentUnit);
  analysisList.innerHTML = list.map(item => {
    const masteryList = item.cardIds.map(id => ({ id, ...getMasteryForCard(id) }));
    const avgMastery = masteryList.filter(m => m.percent !== null).length
      ? Math.round(masteryList.filter(m => m.percent !== null).reduce((s, m) => s + m.percent, 0) / masteryList.filter(m => m.percent !== null).length)
      : null;

    return `
    <article class="card analysis-card">
      <div class="analysis-header">
        <div class="chip-row"><span class="chip active">${item.unit}</span></div>
        ${avgMastery ? `<span class="mastery-tag" style="background: ${avgMastery >= 75 ? '#55c9a7' : avgMastery >= 60 ? '#f5b642' : '#ef6b6b'}">掌握度 ${avgMastery}%</span>` : ''}
      </div>
      <h3>${item.title}</h3>
      <div class="compare-grid mt">
        ${renderPointList('🎯 重点知识', item.keyPoints)}
        ${renderPointList('⚠️ 学习难点', item.difficultPoints)}
        ${renderPointList('❌ 常见错误', item.commonMistakes)}
        ${renderPointList('✅ 突破方法', item.breakthroughs)}
      </div>
      ${getBreakthroughSteps(item.cardIds, item.title)}
      <div class="mt">
        <h4>📖 关联知识卡</h4>
        <div class="card-links-row">
          ${masteryList.map(m => {
            const card = cardById(m.id);
            if (!card) return '';
            return `<a class="card-link-item" href="knowledge.html?card=${card.id}">
              <span class="card-link-icon">${card.icon}</span>
              <span class="card-link-title">${card.title}</span>
              <span class="card-link-mastery" style="color: ${m.color}">${m.level}</span>
            </a>`;
          }).join('')}
        </div>
      </div>
      <div class="mt">
        <h4>📝 配套练习</h4>
        <div class="chip-row">${renderQuizLinks(item.quizIds, item.cardIds) || '<span class="small">完成知识卡学习后去做单元练习。</span>'}</div>
      </div>
    </article>`;
  }).join('');
}

renderTabs();
renderWeakNotice();
renderAnalysis();
