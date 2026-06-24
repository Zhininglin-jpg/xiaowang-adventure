// 当前查看的学生ID（null表示查看自己）
let currentViewStudentId = null;
// 当前用户角色
let currentUserRole = null;
// 班级学生列表
let classStudents = [];

// ✅ 知识点ID -> 单元名称映射（供热力图使用）
function unitForCard(cardId) {
  if (!cardId) return null;

  const cardUnitMap = {
    // 第一单元
    'internet': '第一单元 探寻互联网新世界',
    'internet-development': '第一单元 探寻互联网新世界',
    'internet-features': '第一单元 探寻互联网新世界',
    'internet-impact': '第一单元 探寻互联网新世界',

    // 第二单元
    'tcpip': '第二单元 直播网络我来建',
    'protocol-layer': '第二单元 直播网络我来建',
    'osi': '第二单元 直播网络我来建',
    'ip': '第二单元 直播网络我来建',
    'public-private-ip': '第二单元 直播网络我来建',
    'domain': '第二单元 直播网络我来建',
    'dns': '第二单元 直播网络我来建',
    'packet': '第二单元 直播网络我来建',
    'router': '第二单元 直播网络我来建',
    'lan': '第二单元 直播网络我来建',
    'wifi': '第二单元 直播网络我来建',

    // 第三单元
    'www': '第三单元 便捷的互联网服务',
    'browser': '第三单元 便捷的互联网服务',
    'url': '第三单元 便捷的互联网服务',
    'server-client': '第三单元 便捷的互联网服务',
    'http': '第三单元 便捷的互联网服务',
    'https': '第三单元 便捷的互联网服务',
    'search-engine': '第三单元 便捷的互联网服务',
    'keyword-search': '第三单元 便捷的互联网服务',

    // 第四单元
    'html': '第四单元 校园活动线上展',
    'tag': '第四单元 校园活动线上展',
    'heading-paragraph': '第四单元 校园活动线上展',
    'image-media': '第四单元 校园活动线上展',
    'link': '第四单元 校园活动线上展',
    'css': '第四单元 校园活动线上展',
    'selector': '第四单元 校园活动线上展',
    'web-layout': '第四单元 校园活动线上展',
    'markdown': '第四单元 校园活动线上展',
    'collaboration': '第四单元 校园活动线上展',

    // 第五单元
    'cloud-storage': '第五单元 互联网创新应用',
    'cloud-computing': '第五单元 互联网创新应用',
    'data-backup': '第五单元 互联网创新应用',
    'sharing-permission': '第五单元 互联网创新应用',
    'internet-plus': '第五单元 互联网创新应用',
    'smart-transport': '第五单元 互联网创新应用',
    'online-learning': '第五单元 互联网创新应用',
    'ai': '第五单元 互联网创新应用',
    'algorithm-recommend': '第五单元 互联网创新应用',

    // 第六单元
    'personal-info': '第六单元 共同守护互联网',
    'info-leak': '第六单元 共同守护互联网',
    'password': '第六单元 共同守护互联网',
    'verification-code': '第六单元 共同守护互联网',
    'malware': '第六单元 共同守护互联网',
    'firewall': '第六单元 共同守护互联网',
    'phishing': '第六单元 共同守护互联网',
    'digital-copyright': '第六单元 共同守护互联网',
    'network-rumor': '第六单元 共同守护互联网',
    'cyberbullying': '第六单元 共同守护互联网',
    'digital-citizenship': '第六单元 共同守护互联网',
    'ai-privacy': '第六单元 共同守护互联网',
    'reliable-source': '第六单元 共同守护互联网',
    'data-info': '第六单元 共同守护互联网',
    'digital-footprint': '第六单元 共同守护互联网'
  };

  return cardUnitMap[cardId] || null;
}

// DOM 元素引用（在 DOM 加载后初始化）
let profileSummary, profileStats, radarChart, barChart, heatMap, lineChart;
let unitMastery, wrongDistribution, weakPoints, errorReasons, recommendations;

// 初始化 DOM 元素引用
function initProfileElements() {
  profileSummary = document.getElementById('profileSummary');
  profileStats = document.getElementById('profileStats');
  radarChart = document.getElementById('radarChart');
  barChart = document.getElementById('barChart');
  heatMap = document.getElementById('heatMap');
  lineChart = document.getElementById('lineChart');
  unitMastery = document.getElementById('unitMastery');
  wrongDistribution = document.getElementById('wrongDistribution');
  weakPoints = document.getElementById('weakPoints');
  errorReasons = document.getElementById('errorReasons');
  recommendations = document.getElementById('recommendations');
}

// 页面完全加载后执行初始化
async function onPageLoaded() {
  console.log('[profile.js] 页面加载完成，开始初始化');
  bootCommon('学生画像');
  initProfileElements();
  await initProfilePage();
}

// 确保 DOM 完全加载后再执行
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', onPageLoaded);
} else {
  onPageLoaded();
}

// 页面初始化
async function initProfilePage() {
  const currentUser = getCurrentUser();

  // 检查登录状态
  if (!currentUser) {
    document.getElementById('noLoginBox').style.display = 'flex';
    document.getElementById('profileContent').style.display = 'none';

    // 倒计时跳转
    let countdown = 3;
    const countdownEl = document.getElementById('loginCountdown');
    setInterval(() => {
      countdown--;
      if (countdownEl) countdownEl.textContent = `${countdown} 秒后自动跳转到登录页面...`;
      if (countdown <= 0) location.href = 'login.html?redirect=profile.html';
    }, 1000);
    return;
  }

  document.getElementById('noLoginBox').style.display = 'none';
  document.getElementById('profileContent').style.display = 'block';

  currentUserRole = currentUser.role;

  // 检查URL参数（从教师看板跳转过来）
  const params = new URLSearchParams(location.search);
  const urlStudentId = params.get('studentId');
  const urlStudentName = params.get('studentName');

  // 教师模式：显示学生选择器
  if (currentUser.role === 'teacher') {
    await initTeacherMode(currentUser);

    // 如果URL带了学生参数，直接选中该学生
    if (urlStudentId && urlStudentName) {
      currentViewStudentId = urlStudentId;
      updateViewingHint(decodeURIComponent(urlStudentName), true);

      // 更新选中状态
      document.querySelectorAll('.student-option').forEach(el => {
        el.classList.remove('active');
        if (el.textContent.includes(decodeURIComponent(urlStudentName))) {
          el.classList.add('active');
        }
      });
    }
  } else {
    // 学生模式：只看自己
    updateViewingHint(currentUser.nickname, false);
  }

  // 从后端获取真实数据（如果可用）
  const targetUserId = currentViewStudentId || currentUser.id;
  await fetchBackendUserData(targetUserId);

  // 渲染画像
  renderFullProfile();
}

// 初始化教师模式
async function initTeacherMode(teacher) {
  const selector = document.getElementById('teacherSelector');
  selector.style.display = 'block';

  document.getElementById('profileDesc').textContent =
    '教师模式：可查看班级内任意学生的学习画像，诊断学习情况，提供针对性辅导。';

  // 尝试从后端获取学生列表
  const backendAvailable = await Sync.isBackendAvailable();
  let students = [];

  if (backendAvailable) {
    try {
      const res = await fetch(`${Sync.API_BASE}/teacher/class/${teacher.class}/students`);
      if (res.ok) {
        const data = await res.json();
        students = data.students || [];
      }
    } catch (e) {
      console.log('从后端获取学生列表失败，使用本地数据');
    }
  }

  // 后端没有数据时，使用本地模拟学生
  if (!students.length) {
    students = getMockStudents();
  }

  classStudents = students;

  // 渲染学生选择器
  const studentList = document.getElementById('studentList');
  studentList.innerHTML = students.map((s, i) => `
    <div class="student-option ${i === 0 ? 'active' : ''}"
         onclick="selectStudent('${s.id}', '${s.nickname || s.username}')">
      👤 ${s.nickname || s.username}
    </div>
  `).join('');

  // 默认选中第一个学生
  if (students.length > 0) {
    currentViewStudentId = students[0].id;
    updateViewingHint(students[0].nickname || students[0].username, true);
  }
}

// 教师选择查看的学生
async function selectStudent(studentId, studentName) {
  currentViewStudentId = studentId;

  // 更新选中状态
  document.querySelectorAll('.student-option').forEach(el => {
    el.classList.remove('active');
    if (el.textContent.includes(studentName)) {
      el.classList.add('active');
    }
  });

  updateViewingHint(studentName, true);

  // 重新获取该学生的后端数据
  await fetchBackendUserData(studentId);

  renderFullProfile();
}

// 更新查看提示
function updateViewingHint(userName, isTeacherView) {
  const hint = document.getElementById('viewingHint');
  if (isTeacherView) {
    hint.innerHTML = `<span class="viewing-hint">👁️ 正在查看：${userName} 的画像</span>`;
  } else {
    hint.innerHTML = '';
  }
}

// 获取模拟学生数据（从本地用户数据库中读取）
function getMockStudents() {
  const users = getUsers();
  const students = users.filter(u => u.role === 'student');

  // 如果有生成的模拟学生，使用它们
  if (students.length > 0) {
    return students;
  }

  // 否则返回默认演示学生
  return [
    { id: 'demo_student_1', username: 'student', nickname: '小明同学', class: '1' }
  ];
}

// 从后端获取用户学习数据
let backendUserData = null;

async function fetchBackendUserData(userId) {
  const backendAvailable = await Sync.isBackendAvailable();
  if (!backendAvailable) return null;

  try {
    const response = await fetch(`${Sync.API_BASE}/student/${userId}/profile`);
    if (response.ok) {
      const data = await response.json();
      console.log('📥 后端原始响应:', data);
      backendUserData = data.data;
      console.log('📥 backendUserData 赋值为:', backendUserData);
      console.log('📥 backendUserData.recentQuizzes:', backendUserData?.recentQuizzes);
      console.log('📥 backendUserData.quizResults:', backendUserData?.quizResults);
      console.log('📥 backendUserData.stats:', backendUserData?.stats);
      return data.data;
    }
  } catch (e) {
    console.log('从后端获取用户画像失败:', e);
  }
  return null;
}

// 获取当前查看用户的学习数据
function getViewingUserData() {
  const currentUser = getCurrentUser();
  const userId = currentViewStudentId || currentUser.id;

  // 如果有后端数据，优先使用（同时修复字段名不匹配问题）
  if (backendUserData) {
    console.log('📊 后端原始数据:', backendUserData);

    const hasBackendQuizData = backendUserData.recentQuizzes && backendUserData.recentQuizzes.length > 0;
    const hasBackendWrongData = backendUserData.weakPoints && backendUserData.weakPoints.length > 0;

    console.log('📊 后端有练习数据吗？', hasBackendQuizData);
    console.log('📊 后端有错题数据吗？', hasBackendWrongData);

    // 如果后端是空的，优先用本地数据！
    const localQuizResults = Store.get('quizResults', []);
    const localWrongQuestions = Store.get('wrongQuestions', []);

    console.log('📊 本地练习数:', localQuizResults.length, '本地错题数:', localWrongQuestions.length);

    // 🔑 关键修复：哪个有数据用哪个，后端空就用本地
    const finalQuizResults = hasBackendQuizData ? backendUserData.recentQuizzes : localQuizResults;
    const finalWrongQuestions = hasBackendWrongData
      ? backendUserData.weakPoints.map(w => ({ cardId: w.card_id, wrongCount: w.wrong_count, question: w.question || '' }))
      : localWrongQuestions;

    console.log('📊 最终使用 - 练习数:', finalQuizResults.length, '错题数:', finalWrongQuestions.length);

    return {
      quizResults: finalQuizResults,
      wrongQuestions: finalWrongQuestions,
      learnedCards: Store.get('learnedCards', []),
      badges: Store.get('badges', []),
      events: Store.get('learning_events', [])
    };
  }

  // 情况1：学生查看自己的数据 或 教师查看当前登录的学生账号
  if (!currentViewStudentId || currentViewStudentId === currentUser.id) {
    const localData = {
      quizResults: Store.get('quizResults', []),
      wrongQuestions: Store.get('wrongQuestions', []),
      learnedCards: Store.get('learnedCards', []),
      badges: Store.get('badges', []),
      events: Store.get('learning_events', [])
    };
    console.log('📊 使用本地数据:', localData);
    return localData;
  }

  // 情况2：教师查看其他模拟学生的数据（从用户数据库中读取）
  const users = getUsers();
  const targetStudent = users.find(u => u.id === currentViewStudentId);

  if (targetStudent && targetStudent.learningData) {
    // 返回该学生的真实学习数据
    return {
      quizResults: targetStudent.learningData.quizResults || [],
      wrongQuestions: targetStudent.learningData.wrongQuestions || [],
      learnedCards: targetStudent.learningData.learnedCards || [],
      badges: targetStudent.learningData.badges || [],
      events: targetStudent.learningData.events || []
    };
  }

  // 情况3：找不到数据时返回空数据
  return {
    quizResults: [],
    wrongQuestions: [],
    learnedCards: [],
    badges: [],
    events: []
  };
}

function getMockDimensionStats(base) {
  return {
    '基础知识': { ok: Math.round(base * 0.8), total: Math.round(base * 0.8) + 2 },
    '网络协议': { ok: Math.round(base * 0.6), total: Math.round(base * 0.6) + 3 },
    '安全意识': { ok: Math.round(base * 0.7), total: Math.round(base * 0.7) + 2 },
    '应用能力': { ok: Math.round(base * 0.75), total: Math.round(base * 0.75) + 1 },
    '综合判断': { ok: Math.round(base * 0.65), total: Math.round(base * 0.65) + 3 }
  };
}

// ========= 以下是原有渲染函数 =========

function getAbilityScores() {
  // 使用单元作为维度（与题目数据一致）
  const dimensionLabels = ['第一单元', '第二单元', '第三单元', '第四单元', '第五单元', '第六单元'];

  const userData = getViewingUserData();
  const results = userData.quizResults || [];

  // 初始化所有维度
  const dimensions = {};
  dimensionLabels.forEach(dim => {
    dimensions[dim] = { ok: 0, total: 0 };
  });

  if (!results.length) {
    console.log('📊 雷达图：无练习数据');
    // 无数据时显示基准值 35
    return Object.fromEntries(dimensionLabels.map(dim => [dim, 35]));
  }

  // ✅ 累加各维度数据（支持单元名称部分匹配）
  results.forEach((result, idx) => {
    Object.entries(result.dimensionStats || {}).forEach(([dim, value]) => {
      // 查找匹配的维度（支持部分匹配）
      for (const targetDim of dimensionLabels) {
        if (dim.includes(targetDim) || targetDim.includes(dim)) {
          dimensions[targetDim].ok += value.ok || 0;
          dimensions[targetDim].total += value.total || 0;
          break;
        }
      }
    });
  });

  const finalScores = Object.fromEntries(
    Object.entries(dimensions).map(([k, v]) => [
      k,
      v.total ? Math.round(v.ok / v.total * 100) : 35
    ])
  );

  console.log('📊 雷达图最终得分:', finalScores);
  return finalScores;
}

function getUnitMastery() {
  // 如果有后端单元掌握数据，优先使用
  if (backendUserData && backendUserData.unitMastery && backendUserData.unitMastery.length > 0) {
    const data = backendUserData.unitMastery.map(item => ({
      unit: item.unit,
      score: Math.round(item.rate)
    }));
    console.log('📊 单元掌握（后端）:', data);
    return data;
  }

  const userData = getViewingUserData();
  const results = userData.quizResults || [];
  const unitScores = {};

  // 初始化所有单元（使用默认6个单元）
  const defaultUnits = [
    '第一单元 探寻互联网新世界',
    '第二单元 直播网络我来建',
    '第三单元 便捷的互联网服务',
    '第四单元 校园活动线上展',
    '第五单元 互联网创新应用',
    '第六单元 共同守护互联网'
  ];

  const unitList = (unitLearningGoals || []).length
    ? unitLearningGoals.map(g => g.unit)
    : defaultUnits;

  unitList.forEach(unit => unitScores[unit] = { ok: 0, total: 0 });

  // ✅ 按单元统计练习结果
  results.forEach(r => {
    if (r.unit) {
      // 模糊匹配单元名称（处理单元名前后不一致的问题）
      const matchedUnit = unitList.find(u => u.includes(r.unit) || r.unit.includes(u));
      if (matchedUnit) {
        unitScores[matchedUnit].ok += r.score || 0;
        unitScores[matchedUnit].total += r.total || 1;
      } else if (unitScores[r.unit]) {
        unitScores[r.unit].ok += r.score || 0;
        unitScores[r.unit].total += r.total || 1;
      }
    }
  });

  const masteryData = Object.entries(unitScores).map(([unit, s]) => ({
    unit,
    score: s.total ? Math.round(s.ok / s.total * 100) : 0
  }));

  console.log('📊 单元掌握（本地）:', masteryData);
  return masteryData;
}

function renderRadarChart() {
  const scores = getAbilityScores();
  const labels = Object.keys(scores);
  const values = Object.values(scores);
  const hasData = values.some(v => v > 0);

  if (!hasData) {
    radarChart.innerHTML = `<div class="no-data-chart"><div class="icon">📊</div><p>完成练习后生成能力雷达图</p></div>`;
    return;
  }

  const centerX = 130, centerY = 130, radius = 100;
  const points = labels.map((label, i) => {
    const angle = (Math.PI * 2 * i / labels.length) - Math.PI / 2;
    const value = values[i];
    return {
      x: centerX + Math.cos(angle) * radius * (value / 100),
      y: centerY + Math.sin(angle) * radius * (value / 100),
      labelX: centerX + Math.cos(angle) * (radius + 25),
      labelY: centerY + Math.sin(angle) * (radius + 25),
      label
    };
  });

  const gridLines = [0.2, 0.4, 0.6, 0.8, 1].map(scale =>
    labels.map((_, i) => {
      const angle = (Math.PI * 2 * i / labels.length) - Math.PI / 2;
      return `${centerX + Math.cos(angle) * radius * scale},${centerY + Math.sin(angle) * radius * scale}`;
    }).join(' ')
  ).map(points => `<polygon class="radar-grid-line" points="${points}" fill="none"/>`).join('');

  const axisLines = labels.map((_, i) => {
    const angle = (Math.PI * 2 * i / labels.length) - Math.PI / 2;
    return `<line class="radar-axis-line" x1="${centerX}" y1="${centerY}" x2="${centerX + Math.cos(angle) * radius}" y2="${centerY + Math.sin(angle) * radius}"/>`;
  }).join('');

  const labelsSvg = points.map(p =>
    `<text class="radar-label" x="${p.labelX}" y="${p.labelY}" text-anchor="middle" dominant-baseline="middle">${p.label}</text>`
  ).join('');

  radarChart.innerHTML = `
    <svg class="radar-svg" viewBox="0 0 260 260">
      ${gridLines}
      ${axisLines}
      <polygon class="radar-polygon" points="${points.map(p => `${p.x},${p.y}`).join(' ')}"/>
      ${labelsSvg}
      ${points.map((p, i) => `<circle cx="${p.x}" cy="${p.y}" r="5" fill="var(--accent)" stroke="white" stroke-width="2"/>`).join('')}
    </svg>
  `;
}

function renderBarChart() {
  const mastery = getUnitMastery();
  const colors = ['#55c9a7', '#ff8a3d', '#f5b642', '#ef6b6b', '#8b5cf6', '#06b6d4', '#ec4899'];

  barChart.innerHTML = mastery.map((item, i) => {
    const color = item.score >= 80 ? colors[0] : item.score >= 60 ? colors[1] : colors[3];
    return `
      <div class="bar-item">
        <span class="bar-label" title="${item.unit}">${item.unit.replace('单元', '').slice(0, 6)}</span>
        <div class="bar-track">
          <div class="bar-fill" style="width: ${item.score || 0}%; background: ${color};" data-score="${item.score || '—'}"></div>
        </div>
      </div>
    `;
  }).join('');
}

function renderHeatMap() {
  const userData = getViewingUserData();
  const wrongs = userData.wrongQuestions || [];
  console.log('🔥 错题热力图 - 错题数:', wrongs.length);

  if (!wrongs.length) {
    heatMap.innerHTML = `<div class="no-data-chart"><div class="icon">🔥</div><p>完成练习后生成错题热力图</p></div>`;
    return;
  }

  const counts = {};

  // 确保 unitLearningGoals 可用，如果不可用则从后端数据中提取
  const units = (unitLearningGoals || []).length
    ? unitLearningGoals.map(g => g.unit)
    : (backendUserData?.unitMastery || []).map(m => m.unit);

  // 如果还是没有单元列表，使用默认单元
  const finalUnits = units.length ? units : [
    '第一单元 探寻互联网新世界',
    '第二单元 直播网络我来建',
    '第三单元 便捷的互联网服务',
    '第四单元 校园活动线上展',
    '第五单元 互联网创新应用',
    '第六单元 共同守护互联网'
  ];

  finalUnits.forEach(unit => counts[unit] = { wrong: 0, total: 0 });

  // ✅ 统计错题
  wrongs.forEach(item => {
    const unit = unitForCard(item.cardId) || item.unit;
    if (unit && counts[unit]) {
      counts[unit].wrong++;
      counts[unit].total++;
    }
  });

  console.log('🔥 热力图统计结果:', counts);

  const entries = Object.entries(counts);
  const maxWrong = Math.max(...entries.map(([, v]) => v.wrong), 1);

  heatMap.innerHTML = entries.slice(0, 6).map(([unit, data]) => {
    const intensity = data.wrong > 0 ? data.wrong / maxWrong : 0;
    const color = intensity > 0.6 ? '#ef6b6b' : intensity > 0.3 ? '#f5b642' : '#55c9a7';
    const cellCount = Math.max(1, Math.min(6, data.wrong || 1));

    return `
      <div class="heatmap-row">
        <span class="heatmap-label" title="${unit}">${unit.replace('单元', '').slice(0, 6)}</span>
        <div class="heatmap-cells">
          ${Array.from({ length: cellCount }, (_, i) =>
            `<div class="heatmap-cell" style="background: ${color}; opacity: ${i < data.wrong ? 0.4 + intensity * 0.6 : 0.15};">${i < data.wrong ? '✗' : ''}</div>`
          ).join('')}
        </div>
        <span style="font-size: 12px; color: var(--muted); min-width: 30px;">${data.wrong > 0 ? data.wrong + '错' : '✓'}</span>
      </div>
    `;
  }).join('');
}

function renderLineChart() {
  const userData = getViewingUserData();
  const results = userData.quizResults;
  console.log('📈 成长曲线 - 练习数:', results.length, results);

  if (!results || results.length < 2) {
    console.log('📈 练习数不足2次，无法生成成长曲线');
    lineChart.innerHTML = `<div class="no-data-chart"><div class="icon">📈</div><p>完成更多练习后生成成长曲线</p></div>`;
    return;
  }

  const sorted = results.slice().sort((a, b) => new Date(a.at || a.createdAt) - new Date(b.at || b.createdAt));
  const scores = sorted.map(r => r.total ? Math.round(r.score / r.total * 100) : 0);
  const w = 280, h = 140, pad = 20, gap = (w - pad * 2) / (scores.length - 1 || 1);
  const max = Math.max(...scores, 1), min = Math.min(...scores.filter(s => s > 0));
  const range = max - min || 1;

  const points = scores.map((s, i) => `${pad + i * gap},${h - pad - (s - min) / range * (h - pad * 2)}`);

  lineChart.innerHTML = `
    <svg class="line-svg" viewBox="0 0 ${w} ${h}">
      <polyline class="growth-line" fill="none" points="${points}"/>
      ${points.map(p => `<circle cx="${p.split(',')[0]}" cy="${p.split(',')[1]}" r="4" fill="var(--accent)" stroke="white" stroke-width="2"/>`).join('')}
    </svg>
  `;
}

function renderProfileSummary() {
  const userData = getViewingUserData();
  const results = userData.quizResults;
  const wrongs = userData.wrongQuestions;
  const learned = userData.learnedCards;
  const badges = userData.badges;

  const avgScore = results.length
    ? Math.round(results.reduce((s, r) => s + (r.total ? r.score / r.total : 0), 0) / results.length * 100)
    : 0;

  let type = '起步探索型', color = '#9ca3af', icon = '🌱', desc = '刚开始学习，继续加油！';
  if (avgScore >= 85) { type = '稳步提升型'; color = '#55c9a7'; icon = '🚀'; desc = '基础扎实，继续保持，向满分冲刺！'; }
  else if (avgScore >= 70) { type = '基础扎实型'; color = '#ff8a3d'; icon = '📖'; desc = '掌握不错，把错题搞懂就能更上一层楼。'; }
  else if (avgScore >= 50) { type = '持续进步型'; color = '#f5b642'; icon = '💪'; desc = '需要复习基础概念，先从知识卡开始。'; }

  profileSummary.innerHTML = `
    <div class="card summary-card">
      <div class="summary-icon" style="background: ${color};">${icon}</div>
      <div class="summary-content">
        <h3>${type}</h3>
        <p>${desc}</p>
        <div class="summary-tags">
          <span>正确率 ${avgScore}%</span>
          <span>练习 ${results.length} 次</span>
          <span>错题 ${wrongs.length} 道</span>
          <span>学习 ${learned.length} 张卡片</span>
          <span>徽章 ${badges.length} 个</span>
        </div>
      </div>
    </div>
  `;
}

function renderProfileStats() {
  const userData = getViewingUserData();
  const results = userData.quizResults;
  const wrongs = userData.wrongQuestions;
  const learned = userData.learnedCards;
  const badges = userData.badges;
  const aiStats = backendUserData?.aiStats || {};

  // 优先使用后端统计数据，如果没有才从本地计算
  let totalQs, correctQs;

  if (backendUserData?.stats?.quizCount > 0) {
    // 使用后端已计算好的统计
    totalQs = backendUserData.stats.quizCount * 10; // 估算题目数
    correctQs = Math.round(backendUserData.stats.avgScore / 100 * totalQs);
    console.log('📊 使用后端统计数据:', backendUserData.stats);
  } else {
    // 从练习结果计算
    totalQs = results.reduce((s, r) => s + (r.total || 0), 0);
    correctQs = results.reduce((s, r) => s + (r.score || 0), 0);
    console.log('📊 使用本地计算统计');
  }

  const avgScore = backendUserData?.stats?.avgScore
    ? backendUserData.stats.avgScore + '%'
    : (totalQs ? Math.round(correctQs / totalQs * 100) + '%' : '—');

  const aiQuestions = aiStats.total_questions || Store.get('qaQuestionCount', 0);

  const items = [
    { label: '平均正确率', value: avgScore, color: '#55c9a7', icon: '✓' },
    { label: '已做题目', value: totalQs, color: '#ff8a3d', icon: '📝' },
    { label: 'AI 提问', value: aiQuestions, color: '#8b5cf6', icon: '🤖' },
    { label: '获得徽章', value: badges.length, color: '#f59e0b', icon: '🏅' }
  ];

  profileStats.innerHTML = items.map(item => `
    <div class="stat-card">
      <div class="stat-icon" style="background: ${item.color}26; color: ${item.color};">${item.icon}</div>
      <div class="stat-value" style="color: ${item.color};">${item.value}</div>
      <div class="stat-label">${item.label}</div>
    </div>
  `).join('');
}

function renderUnitMastery() {
  const mastery = getUnitMastery();
  unitMastery.innerHTML = mastery.map(item => {
    const color = item.score >= 80 ? '#55c9a7' : item.score >= 60 ? '#f5b642' : '#ef6b6b';
    return `
      <div class="mastery-row">
        <span class="mastery-label">${item.unit.replace('单元', '').slice(0, 12)}</span>
        <div class="mastery-bar"><div style="width: ${item.score}%; background: ${color};"></div></div>
        <span class="mastery-score" style="color: ${color};">${item.score}%</span>
      </div>
    `;
  }).join('');
}

function renderWrongDistribution() {
  const userData = getViewingUserData();
  const wrongs = userData.wrongQuestions;
  const byType = {};
  wrongs.forEach(w => {
    const type = w.errorType || '概念混淆';
    byType[type] = (byType[type] || 0) + 1;
  });

  if (!wrongs.length) {
    wrongDistribution.innerHTML = `<p class="empty-state">暂无错题，继续保持！✨</p>`;
    return;
  }

  const total = wrongs.length || 1;
  wrongDistribution.innerHTML = Object.entries(byType).map(([type, count]) => `
    <div class="dist-row">
      <span class="dist-label">${type}</span>
      <div class="dist-bar"><div style="width: ${count / total * 100}%;"></div></div>
      <span class="dist-count">${count}</span>
    </div>
  `).join('');
}

function renderWeakPoints() {
  const userData = getViewingUserData();
  const wrongs = userData.wrongQuestions;
  const byCard = {};
  wrongs.forEach(w => { byCard[w.cardId] = (byCard[w.cardId] || 0) + 1; });

  const sorted = Object.entries(byCard).sort((a, b) => b[1] - a[1]).slice(0, 6);
  if (!sorted.length) {
    weakPoints.innerHTML = `<div class="card weak-card"><h4>暂无薄弱点</h4><p>继续保持，你的知识掌握得很不错！</p></div>`;
    return;
  }

  weakPoints.innerHTML = sorted.map(([cardId, count], i) => {
    const card = knowledgeCards.find(c => c.id === cardId) || { title: cardId, icon: '📌' };
    return `
      <div class="card weak-card">
        <h4>${card.icon} ${card.title}</h4>
        <p class="mistake-count">累计错误：${count} 次</p>
        <div class="weak-actions">
          <a class="btn small secondary" href="knowledge.html?card=${cardId}">复习卡片</a>
          <a class="btn small" href="quiz.html?card=${cardId}">针对性练习</a>
        </div>
      </div>
    `;
  }).join('');
}

function renderErrorReasons() {
  errorReasons.innerHTML = `
    <div class="reason-item">
      <span class="reason-icon">📚</span>
      <div>
        <h5>基础概念不牢</h5>
        <p>对定义、原理的理解不够准确，容易混淆相似概念。</p>
      </div>
    </div>
    <div class="reason-item">
      <span class="reason-icon">🔬</span>
      <div>
        <h5>场景判断偏差</h5>
        <p>面对真实应用场景时，不知道应该用哪个知识点。</p>
      </div>
    </div>
    <div class="reason-item">
      <span class="reason-icon">🔗</span>
      <div>
        <h5>知识关联不足</h5>
        <p>各个知识点孤立，没有形成完整的知识网络。</p>
      </div>
    </div>
  `;
}

function renderRecommendations() {
  const userData = getViewingUserData();
  const wrongs = userData.wrongQuestions;
  const byCard = {};
  wrongs.forEach(w => { byCard[w.cardId] = (byCard[w.cardId] || 0) + 1; });
  const top3 = Object.entries(byCard).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]);

  const cards = top3.length
    ? top3.map(id => knowledgeCards.find(c => c.id === id)).filter(Boolean)
    : knowledgeCards.slice(0, 3);

  recommendations.innerHTML = cards.length ? cards.map(card => `
    <div class="rec-item">
      <span class="rec-icon">${card.icon}</span>
      <div>
        <h5>${card.title}</h5>
        <p class="rec-desc">${card.summary.slice(0, 28)}…</p>
      </div>
      <a class="btn small secondary" href="knowledge.html?card=${card.id}">去学习</a>
    </div>
  `).join('') : `<p class="empty-state">暂无推荐，继续探索吧！</p>`;
}

// 渲染 AI 互动分析
function renderAIInteraction() {
  const aiStats = backendUserData?.aiStats || {};
  const totalQuestions = aiStats.total_questions || Store.get('qaQuestionCount', 0);
  const activeDays = aiStats.active_days || 0;

  // 计算等级
  let level, levelColor, levelDesc;
  if (totalQuestions >= 20) {
    level = '🏆 探索大师';
    levelColor = '#8b5cf6';
    levelDesc = '非常积极！你善于利用AI助手深入学习，继续保持这种探究精神。';
  } else if (totalQuestions >= 10) {
    level = '💡 好奇探索者';
    levelColor = '#55c9a7';
    levelDesc = '不错！你已经开始习惯用AI辅助学习，遇到不懂就问是很好的学习方法。';
  } else if (totalQuestions >= 3) {
    level = '🌱 初尝提问';
    levelColor = '#f5b642';
    levelDesc = '你已经开始尝试用AI学习了。遇到困惑时，大胆提问会让你进步更快！';
  } else {
    level = '🔐 待开启';
    levelColor = '#9ca3af';
    levelDesc = '还没有使用过AI助手？遇到不懂的题目或概念，去"小网助手"聊聊吧！';
  }

  document.getElementById('aiInteraction').innerHTML = `
    <div class="stat-card">
      <div class="stat-icon" style="background: ${levelColor}26; color: ${levelColor};">💬</div>
      <div class="stat-value" style="color: ${levelColor};">${totalQuestions}</div>
      <div class="stat-label">AI 提问次数</div>
    </div>
    <div class="stat-card">
      <div class="stat-icon" style="background: ${levelColor}26; color: ${levelColor};">📅</div>
      <div class="stat-value" style="color: ${levelColor};">${activeDays}</div>
      <div class="stat-label">提问活跃天数</div>
    </div>
    <div class="card" style="display: flex; align-items: center; gap: 16px; padding: 20px;">
      <div style="font-size: 40px;">${level.split(' ')[0]}</div>
      <div>
        <h4 style="margin: 0 0 6px; color: ${levelColor};">${level.split(' ').slice(1).join(' ')}</h4>
        <p style="margin: 0; font-size: 13px; color: var(--muted); line-height: 1.5;">${levelDesc}</p>
      </div>
    </div>
  `;
}


function renderTimeline() {
  const userData = getViewingUserData();
  const results = userData.quizResults;
  const learned = userData.learnedCards;

  const events = [];
  results.forEach(r => events.push({
    time: r.at || r.createdAt,
    type: 'quiz',
    text: `完成「${r.unit?.slice(0, 8)}」练习，得分 ${r.score}/${r.total}`
  }));
  learned.forEach(id => {
    const card = knowledgeCards.find(c => c.id === id);
    if (card) events.push({ time: new Date().toISOString(), type: 'learn', text: `学习了「${card.title}」知识卡` });
  });

  const sorted = events.sort((a, b) => new Date(b.time) - new Date(a.time)).slice(0, 10);
  if (!sorted.length) {
    learningTimeline.innerHTML = `<p class="empty-state">暂无学习记录，快去探索吧！</p>`;
    return;
  }

  learningTimeline.innerHTML = sorted.map(e => `
    <div class="timeline-item">
      <span class="timeline-dot ${e.type}"></span>
      <div class="timeline-content">
        <p>${e.text}</p>
        <span class="timeline-time">${new Date(e.time).toLocaleString()}</span>
      </div>
    </div>
  `).join('');
}

function renderFullProfile() {
  const userData = getViewingUserData();
  console.log('🎨 开始渲染学生画像，当前数据:', userData);
  console.log('   - 练习结果数:', userData.quizResults.length);
  console.log('   - 错题数:', userData.wrongQuestions.length);
  console.log('   - 已学卡片数:', userData.learnedCards.length);

  // 完整渲染所有模块
  renderProfileSummary();
  renderProfileStats();
  renderRadarChart();
  renderBarChart();
  renderHeatMap();
  renderLineChart();
  renderUnitMastery();
  renderWrongDistribution();
  renderWeakPoints();
  renderErrorReasons();
  renderRecommendations();

  console.log('✅ 学生画像渲染完成');
}
