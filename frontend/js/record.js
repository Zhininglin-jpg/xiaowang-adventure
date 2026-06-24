bootCommon('学习记录');

const goals = [
  '理解互联网和万维网等基础概念',
  '能说明 IP、域名、DNS 的关系',
  '能说出 HTTP 与 HTTPS 的区别',
  '能用 HTML 标签描述网页结构',
  '掌握个人信息保护和强密码方法',
  '能结合课本判断网上答案是否可靠'
];

function renderStats() {
  const results = Store.get('quizResults', []);
  const totalPractice = results.length;
  const avg = results.length ? Math.round(results.reduce((s, r) => s + r.score / r.total, 0) / results.length * 100) : 0;
  const stats = [
    ['累计提问', localStorage.getItem('qaQuestionCount') || 0, '次'],
    ['练习次数', totalPractice, '次'],
    ['平均正确率', avg, '%'],
    ['已学卡片', Store.get('learnedCards', []).length, '张']
  ];
  document.getElementById('statsGrid').innerHTML = stats.map(s => `<div class="card"><p>${s[0]}</p><div class="stat">${s[1]}${s[2]}</div></div>`).join('');
}

function drawRadar() {
  const canvas = document.getElementById('radar');
  const ctx = canvas.getContext('2d');
  const scores = getDimensionScores();
  const labels = Object.keys(scores);
  const values = Object.values(scores);
  const cx = canvas.width / 2, cy = 180, radius = 120;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = '#dbe7ff';
  ctx.fillStyle = '#63758f';
  ctx.font = '14px Microsoft YaHei';
  for (let level = 1; level <= 5; level++) {
    ctx.beginPath();
    labels.forEach((_, i) => {
      const angle = -Math.PI / 2 + i * Math.PI * 2 / labels.length;
      const r = radius * level / 5;
      const x = cx + Math.cos(angle) * r;
      const y = cy + Math.sin(angle) * r;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    });
    ctx.closePath(); ctx.stroke();
  }
  labels.forEach((label, i) => {
    const angle = -Math.PI / 2 + i * Math.PI * 2 / labels.length;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius); ctx.stroke();
    ctx.fillText(label, cx + Math.cos(angle) * (radius + 22) - 28, cy + Math.sin(angle) * (radius + 22) + 5);
  });
  ctx.beginPath();
  values.forEach((score, i) => {
    const angle = -Math.PI / 2 + i * Math.PI * 2 / labels.length;
    const r = radius * score / 100;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  });
  ctx.closePath();
  ctx.fillStyle = 'rgba(59, 130, 246, .28)'; ctx.fill();
  ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 3; ctx.stroke(); ctx.lineWidth = 1;
}

function renderBadges() {
  const unlocked = refreshBadges();
  document.getElementById('badgeWall').innerHTML = BADGE_RULES.map(rule => `<span class="badge ${unlocked.includes(rule.id) ? '' : 'locked'}" title="${rule.desc}">${rule.icon} ${rule.title}</span>`).join('');
}

function renderGoals() {
  const states = Store.get('selfAssessments', {});
  document.getElementById('goals').innerHTML = goals.map((goal, i) => `<div class="card mt"><p>${goal}</p><button class="${states[i] === 'ok' ? 'success' : 'secondary'}" onclick="setGoal(${i}, 'ok')">✅ 已掌握</button> <button class="${states[i] === 'todo' ? 'danger' : 'ghost'}" onclick="setGoal(${i}, 'todo')">❌ 仍需努力</button></div>`).join('');
}

function setGoal(index, state) {
  const states = Store.get('selfAssessments', {});
  const prevState = states[index];
  states[index] = state;
  Store.set('selfAssessments', states);
  renderGoals();

  if (prevState !== 'ok' && state === 'ok') {
    showTaskCompleteToast(`学习目标「${goals[index]}」`);
    recordEvent(LEARNING_EVENTS.LEARNING_GOAL, { goal: goals[index], status: 'completed' });
  }
  checkBadgeUnlock();
}
window.setGoal = setGoal;

function renderWrongBook() {
  const wrongs = Store.get('wrongQuestions', []).slice(-10).reverse();
  document.getElementById('wrongBook').innerHTML = wrongs.length ? wrongs.map(w => {
    const q = quizData.find(item => item.id === w.id);
    return `<div class="card mt"><h4>${escapeHtml(w.question)}</h4><p>你的答案：${q ? q.options[w.selected] : w.selected}</p><p>正确答案：${q ? q.options[w.correct] : w.correct}</p><p>${escapeHtml(w.explanation)}</p><a class="btn secondary" href="quiz.html?qid=${w.id}">重做此题</a></div>`;
  }).join('') : '<p class="small">暂无错题，完成练习后会自动收集。</p>';
}

document.getElementById('clearData').onclick = async () => {
  const confirmed = await showConfirm(
    '清空学习记录',
    '确定清空本机所有学习记录吗？包括答题记录、错题本、已学卡片和徽章。此操作不可恢复。'
  );
  if (confirmed) {
    ['qaHistory','qaQuestionCount','quizResults','wrongQuestions','learnedCards','selfAssessments','badges','visitedPages','learning_events','aiDiscussions'].forEach(k => localStorage.removeItem(k));
    location.reload();
  }
};

renderStats();
drawRadar();
renderBadges();
renderGoals();
renderWrongBook();
