const Store = {
  get(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  },
  inc(key, amount = 1) {
    const next = Number(localStorage.getItem(key) || 0) + amount;
    localStorage.setItem(key, String(next));
    return next;
  }
};

// ================= 统一学习事件记录系统 =================
const LEARNING_EVENTS = {
  PAGE_VIEW: 'page_view',
  QUIZ_START: 'quiz_start',
  QUIZ_SUBMIT: 'quiz_submit',
  QUESTION_WRONG: 'question_wrong',
  CARD_VIEW: 'card_view',
  AI_QUESTION: 'ai_question',
  BADGE_UNLOCK: 'badge_unlock',
  WEAK_POINT_CLEAR: 'weak_point_clear',
  LEARNING_GOAL: 'learning_goal',
  UNIT_SWITCH: 'unit_switch',
  CHAT_CLEAR: 'chat_clear',
  TASK_COMPLETE: 'task_complete'
};

function recordEvent(type, data = {}) {
  const currentUser = getCurrentUser();
  const event = {
    id: 'evt_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
    type,
    userId: currentUser?.id || 'anonymous',
    username: currentUser?.username || 'anonymous',
    timestamp: new Date().toISOString(),
    date: new Date().toISOString().split('T')[0],
    ...data
  };

  // 本地存储最近 200 条
  const events = Store.get('learning_events', []);
  events.unshift(event);
  Store.set('learning_events', events.slice(0, 200));

  // 如果有后端，同步到服务器（降级处理）
  if (typeof syncEventToServer === 'function') {
    try {
      syncEventToServer(event);
    } catch (e) {
      // 静默失败，不影响用户体验
    }
  }

  return event;
}

function getEventsByType(type) {
  return Store.get('learning_events', []).filter(e => e.type === type);
}

function getTodayEvents() {
  const today = new Date().toISOString().split('T')[0];
  return Store.get('learning_events', []).filter(e => e.date === today);
}

function getEventStats() {
  const events = Store.get('learning_events', []);
  return {
    total: events.length,
    today: events.filter(e => e.date === new Date().toISOString().split('T')[0]).length,
    quizzes: events.filter(e => e.type === LEARNING_EVENTS.QUIZ_SUBMIT).length,
    questions: events.filter(e => e.type === LEARNING_EVENTS.AI_QUESTION).length,
    cardsViewed: events.filter(e => e.type === LEARNING_EVENTS.CARD_VIEW).length,
    badges: events.filter(e => e.type === LEARNING_EVENTS.BADGE_UNLOCK).length
  };
}

// ================= 后端同步降级处理 =================
// 如果后端服务可用，同步事件；不可用则静默失败，不影响用户体验

async function syncEventToServer(event) {
  try {
    await fetch('/api/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(event)
    });
  } catch (e) {
    // 静默失败，后端不在线也没关系
  }
}

async function syncQuizResult(result) {
  try {
    await fetch('/api/quiz/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(result)
    });
  } catch (e) {
    // 静默失败
  }
}

// ================= 确认弹窗工具 =================
function showConfirm(title, message, onConfirm, onCancel) {
  const modal = document.createElement('div');
  modal.className = 'confirm-modal-overlay';
  modal.innerHTML = `
    <div class="confirm-modal">
      <h4>${title}</h4>
      <p>${message}</p>
      <div class="confirm-actions">
        <button class="btn secondary" id="confirm-cancel">取消</button>
        <button class="btn danger" id="confirm-ok">确定清空</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  return new Promise((resolve) => {
    modal.querySelector('#confirm-cancel').onclick = () => {
      modal.remove();
      resolve(false);
      if (onCancel) onCancel();
    };
    modal.querySelector('#confirm-ok').onclick = () => {
      modal.remove();
      resolve(true);
      if (onConfirm) onConfirm();
    };
  });
}

// ================= 学习激励反馈 =================
function showBadgePopup(badge) {
  const popup = document.createElement('div');
  popup.className = 'badge-popup';
  popup.innerHTML = `
    <div class="badge-popup-inner">
      <div class="badge-icon">${badge.icon}</div>
      <h4>🎉 解锁新徽章</h4>
      <h3>${badge.title}</h3>
      <p>${badge.desc}</p>
    </div>
  `;
  document.body.appendChild(popup);
  setTimeout(() => popup.classList.add('show'), 50);
  setTimeout(() => {
    popup.classList.remove('show');
    setTimeout(() => popup.remove(), 500);
  }, 3500);
  recordEvent(LEARNING_EVENTS.BADGE_UNLOCK, { badgeId: badge.id, badgeTitle: badge.title });
}

function showAchievementToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `achievement-toast achievement-toast-${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.classList.add('show'), 50);
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 500);
  }, 3000);
}

function checkBadgeUnlock() {
  const prevBadges = new Set(Store.get('badges', []));
  const currentBadges = refreshBadges();
  const newlyUnlocked = currentBadges.filter(id => !prevBadges.has(id));

  if (newlyUnlocked.length > 0) {
    const badge = BADGE_RULES.find(b => b.id === newlyUnlocked[0]);
    if (badge) showBadgePopup(badge);
  }
  return newlyUnlocked;
}

const BADGE_RULES = [
  { id: 'firstAsk', icon: '💬', title: '勇敢发问', desc: '完成第一次提问', test: () => Number(localStorage.getItem('qaQuestionCount') || 0) >= 1 },
  { id: 'asker', icon: '🧠', title: '好奇小侦探', desc: '累计提问 5 次', test: () => Number(localStorage.getItem('qaQuestionCount') || 0) >= 5 },
  { id: 'quizBeginner', icon: '📝', title: '练习起步', desc: '完成一次练习', test: () => Store.get('quizResults', []).length >= 1 },
  { id: 'quizMaster', icon: '🏆', title: '练习高手', desc: '任意一次正确率达到 80%', test: () => Store.get('quizResults', []).some(r => r.score / r.total >= .8) },
  { id: 'cardReader', icon: '📚', title: '知识库达人', desc: '查看 8 张知识卡片', test: () => Store.get('learnedCards', []).length >= 8 },
  { id: 'safeGuard', icon: '🛡️', title: '安全卫士', desc: '安全相关练习达到 80 分', test: () => {
    const scores = getDimensionScores();
    // 兼容不同单元名称
    const targetScore = scores['第六单元 共同守护互联网'] || scores['网络安全'] || scores['安全'] || 0;
    return targetScore >= 80;
  }}
];

function setActiveNav() {
  const page = location.pathname.split('/').pop() || 'index.html';
  const learningPages = ['learn.html', 'analysis.html', 'graph.html', 'knowledge.html'];
  const treePages = ['book-tree-map.html'];
  document.querySelectorAll('.nav-links a').forEach(link => {
    const href = link.getAttribute('href');
    if (
      href === page ||
      (page === '' && href === 'index.html') ||
      (learningPages.includes(page) && href === 'learn.html') ||
      (treePages.includes(page) && href === 'book-tree-map.html')
    ) link.classList.add('active');
  });
}

function recordVisit(pageName) {
  const visits = Store.get('visitedPages', []);
  visits.push({ page: pageName, at: new Date().toISOString() });
  Store.set('visitedPages', visits.slice(-100));
}

function getDimensionScores() {
  // 雷达图使用单元名称作为维度（与教材和题目数据一致）
  const dimensions = ['第一单元', '第二单元', '第三单元', '第四单元', '第五单元', '第六单元'];
  const stats = Object.fromEntries(dimensions.map(d => [d, { ok: 0, total: 0 }]));

  Store.get('quizResults', []).forEach(result => {
    Object.entries(result.dimensionStats || {}).forEach(([dim, value]) => {
      // 匹配单元名称（支持部分匹配）
      let matchedDim = null;
      for (const d of dimensions) {
        if (dim.includes(d) || d.includes(dim)) {
          matchedDim = d;
          break;
        }
      }
      if (matchedDim) {
        stats[matchedDim].ok += value.ok || 0;
        stats[matchedDim].total += value.total || 0;
      }
    });
  });

  // 计算每个维度的正确率（没做过的单元显示 35% 基准值）
  return Object.fromEntries(dimensions.map(dim => {
    const item = stats[dim];
    return [dim, item.total ? Math.round(item.ok / item.total * 100) : 35];
  }));
}

function refreshBadges() {
  const unlocked = BADGE_RULES.filter(rule => rule.test()).map(rule => rule.id);
  Store.set('badges', unlocked);
  return unlocked;
}

function checkWeakPointClear(cardId) {
  const wrongs = Store.get('wrongQuestions', []).filter(w => w.cardId === cardId);
  const recentResults = Store.get('quizResults', []).slice(-5);
  const recentCorrectOnThisCard = recentResults.some(r => {
    return r.dimensionStats && Object.values(r.dimensionStats).some(s => s.ok > 0);
  });

  if (wrongs.length >= 3 && recentCorrectOnThisCard) {
    showAchievementToast(`🎉 恭喜！你在「${knowledgeCards.find(c => c.id === cardId)?.title || cardId}」上的表现越来越好了！`, 'success');
    recordEvent(LEARNING_EVENTS.WEAK_POINT_CLEAR, { cardId });
    return true;
  }
  return false;
}

function showTaskCompleteToast(taskName) {
  showAchievementToast(`✅ ${taskName} 完成！继续加油哦~`, 'success');
  recordEvent(LEARNING_EVENTS.TASK_COMPLETE, { task: taskName });
}

// ================= 后端同步基础功能 =================
const Sync = {
  API_BASE: '/api',
  lastSyncTime: null,
  isOnline: false,

  isLoggedIn() {
    return Store.get('current_user', null) !== null;
  },

  getUserId() {
    const user = Store.get('current_user', null);
    return user ? user.id : null;
  },

  getUser() {
    return Store.get('current_user', null);
  },

  async isBackendAvailable() {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000);
      const response = await fetch(`${this.API_BASE}/health`, { signal: controller.signal });
      clearTimeout(timeoutId);
      this.isOnline = response.ok;
      return response.ok;
    } catch {
      this.isOnline = false;
      return false;
    }
  },

  // 双向同步：推送本地变更 + 拉取云端数据
  async sync() {
    if (!this.isLoggedIn()) return { success: false, message: '未登录' };

    const userId = this.getUserId();
    const backendAvailable = await this.isBackendAvailable();

    if (!backendAvailable) {
      return { success: false, message: '后端不可用，使用离线模式', offline: true };
    }

    try {
      const localData = {
        events: Store.get('learning_events', []),
        quizResults: Store.get('quizResults', []),
        wrongQuestions: Store.get('wrongQuestions', []),
        learnedCards: Store.get('learnedCards', []),
        badges: Store.get('badges', [])
      };

      const response = await fetch(`${this.API_BASE}/sync`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          localData,
          lastSync: this.lastSyncTime
        })
      });

      if (!response.ok) throw new Error('同步请求失败');

      const result = await response.json();

      if (result.success && result.serverData) {
        // 合并云端数据到本地
        if (result.serverData.quizResults?.length) {
          const local = Store.get('quizResults', []);
          const serverIds = new Set(local.map(r => r.id));
          result.serverData.quizResults.forEach(r => {
            if (!serverIds.has(r.id)) local.push(r);
          });
          Store.set('quizResults', local);
        }
        if (result.serverData.wrongQuestions?.length) {
          const local = Store.get('wrongQuestions', []);
          const serverIds = new Set(local.map(w => w.id));
          result.serverData.wrongQuestions.forEach(w => {
            if (!serverIds.has(w.id)) local.push(w);
          });
          Store.set('wrongQuestions', local);
        }
        if (result.serverData.learnedCards?.length) {
          const local = new Set(Store.get('learnedCards', []));
          result.serverData.learnedCards.forEach(c => local.add(c));
          Store.set('learnedCards', [...local]);
        }
        if (result.serverData.badges?.length) {
          const local = new Set(Store.get('badges', []));
          result.serverData.badges.forEach(b => local.add(b));
          Store.set('badges', [...local]);
        }

        this.lastSyncTime = result.syncTime;
      }

      return { success: true, ...result };
    } catch (error) {
      console.error('[Sync] 同步失败:', error);
      return { success: false, message: error.message };
    }
  },

  // 登录时拉取用户全部数据
  async loadUserData(userId) {
    try {
      const response = await fetch(`${this.API_BASE}/user/${userId}/data`);
      if (!response.ok) throw new Error('拉取用户数据失败');

      const result = await response.json();

      if (result.success && result.data) {
        const data = result.data;
        Store.set('learning_events', data.events || []);
        Store.set('quizResults', data.quizResults || []);
        Store.set('wrongQuestions', data.wrongQuestions || []);
        Store.set('learnedCards', data.learnedCards || []);
        Store.set('badges', data.badges || []);
        if (data.user) Store.set('current_user', data.user);

        this.lastSyncTime = result.syncTime;
        return { success: true, data };
      }
      return { success: false };
    } catch (error) {
      console.error('[Sync] 拉取用户数据失败:', error);
      return { success: false, error: error.message };
    }
  }
};

// 自动同步：登录后每5分钟同步一次（频率降低，减少请求）
let syncInterval = null;

function startAutoSync() {
  if (syncInterval) clearInterval(syncInterval);
  syncInterval = setInterval(() => {
    Sync.sync();
  }, 5 * 60 * 1000);
}

// 页面加载时检查是否需要开始自动同步
if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    if (Sync.isLoggedIn()) {
      startAutoSync();
      Sync.isBackendAvailable().then(available => {
        if (available) {
          const user = Sync.getUser();
          if (user && user.id) {
            Sync.loadUserData(user.id);
          }
        }
      });
    }
  });
}

window.Sync = Sync;
window.startAutoSync = startAutoSync;

// ================= 用户管理功能 =================
function getUsers() {
  // 正确的密码哈希：SHA256('123456')
  const CORRECT_PASSWORD_HASH = '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92';

  // 默认演示账号
  const defaultUsers = [
    {
      id: 'demo_teacher_1',
      username: 'teacher',
      nickname: '张老师',
      password: CORRECT_PASSWORD_HASH,
      role: 'teacher',
      grade: '7',
      class: '1',
      createdAt: '2024-01-01T00:00:00.000Z',
      learningData: { totalQuizzes: 0, correctCount: 0, wrongCards: [], learnedCards: [], questionsAsked: 0 }
    },
    {
      id: 'demo_student_1',
      username: 'student',
      nickname: '小明同学',
      password: CORRECT_PASSWORD_HASH,
      role: 'student',
      grade: '7',
      class: '1',
      createdAt: '2024-01-01T00:00:00.000Z',
      learningData: { totalQuizzes: 0, correctCount: 0, wrongCards: [], learnedCards: [], questionsAsked: 0 }
    }
  ];

  const savedUsers = Store.get('system_users', defaultUsers);

  // 检查演示账号密码是否正确（如果是旧版本的明文密码，则重置）
  const demoStudent = savedUsers.find(u => u.username === 'student');
  const demoTeacher = savedUsers.find(u => u.username === 'teacher');

  // 如果密码是旧的明文 '123456'，则重置为正确的哈希值
  let needReset = false;
  if (demoStudent && demoStudent.password === '123456') needReset = true;
  if (demoTeacher && demoTeacher.password === '123456') needReset = true;

  if (needReset) {
    console.log('检测到旧版本密码格式，已自动重置演示账号');
    Store.set('system_users', defaultUsers);
    return defaultUsers;
  }

  return savedUsers;
}

function saveUsers(users) {
  Store.set('system_users', users);
}

function setCurrentUser(user) {
  Store.set('current_user', user);
}

function getCurrentUser() {
  return Store.get('current_user', null);
}

function logout() {
  Store.set('current_user', null);
  location.href = 'index.html';
}

function isLoggedIn() {
  return getCurrentUser() !== null;
}

function isTeacher() {
  const user = getCurrentUser();
  return user && user.role === 'teacher';
}

function navHtml() {
  const currentUser = getCurrentUser();

  let rightLinks = '';

  if (currentUser) {
    // 已登录
    const roleBadge = currentUser.role === 'teacher' ? '👨‍🏫' : '👨‍🎓';
    if (currentUser.role === 'teacher') {
      rightLinks = `
        <a href="teacher.html" style="background: linear-gradient(135deg, #8b5cf6, #6366f1); color: white; border-radius: 999px; padding: 8px 14px;">教师看板</a>
        <span class="user-info">${roleBadge} ${currentUser.nickname}</span>
        <a href="javascript:logout()" class="logout-btn">退出登录</a>
      `;
    } else {
      rightLinks = `
        <span class="user-info">${roleBadge} ${currentUser.nickname}</span>
        <a href="javascript:logout()" class="logout-btn">退出登录</a>
      `;
    }
  } else {
    // 未登录
    rightLinks = `
      <a href="login.html" class="login-btn">登录</a>
      <a href="register.html" class="register-btn">注册</a>
    `;
  }

  return `
    <nav class="navbar">
      <a class="logo" href="index.html"><span class="logo-bot">🌈</span><span>小网探险屋</span></a>
      <div class="nav-links">
        <a href="index.html">首页</a>
        <a href="book-tree-map.html">知识树</a>
        <a href="learn.html">学习内容</a>
        <a href="quiz.html">闯关练习</a>
        <a href="qa.html">小网助手</a>
        <a href="profile.html">学生画像</a>
        ${rightLinks}
      </div>
    </nav>`;
}

function bootCommon(pageName) {
  // 需要登录才能访问的页面
  const protectedPages = [
    'quiz.html', 'profile.html', 'qa.html', 'knowledge.html',
    'learn.html', 'analysis.html', 'graph.html', 'book-tree-map.html',
    'teacher.html', 'students.html', 'record.html'
  ];

  const currentPage = location.pathname.split('/').pop() || 'index.html';
  const loggedIn = isLoggedIn();

  console.log(`[bootCommon] 页面: ${currentPage}, 登录状态: ${loggedIn}`);

  // 如果是受保护页面且未登录，显示登录提示后跳转
  if (protectedPages.includes(currentPage) && !loggedIn) {
    console.log('[bootCommon] 需要登录，显示提示并跳转');

    // 先渲染导航栏和登录提示
    document.body.insertAdjacentHTML('afterbegin', navHtml());
    setActiveNav();

    // 隐藏原来的页面内容
    const mainContent = document.querySelector('main.container');
    if (mainContent) {
      mainContent.style.display = 'none';
      console.log('[bootCommon] 已隐藏原页面内容');
    }

    // 在页面中间显示登录提示
    const loginNotice = document.createElement('div');
    loginNotice.className = 'container';
    loginNotice.innerHTML = `
      <div class="card" style="text-align: center; max-width: 480px; margin: 80px auto; padding: 50px 40px;">
        <div style="font-size: 64px; margin-bottom: 20px;">🔐</div>
        <h2 style="margin: 0 0 12px; color: #1f4a2b;">请先登录</h2>
        <p style="margin: 0 0 24px; color: var(--muted);">此功能需要登录后才能使用，3 秒后自动跳转到登录页面...</p>
        <div style="display: flex; gap: 12px; justify-content: center;">
          <a class="btn" href="login.html?redirect=${encodeURIComponent(currentPage)}">立即登录</a>
          <a class="btn secondary" href="index.html">返回首页</a>
        </div>
      </div>
    `;
    document.body.appendChild(loginNotice);
    console.log('[bootCommon] 已添加登录提示');

    // 3秒后自动跳转
    setTimeout(() => {
      location.href = 'login.html?redirect=' + encodeURIComponent(currentPage);
    }, 3000);
    return;
  }

  // 教师页面角色检查
  if (currentPage === 'teacher.html' && !isTeacher()) {
    document.body.insertAdjacentHTML('afterbegin', navHtml());
    setActiveNav();

    const notice = document.createElement('div');
    notice.className = 'container';
    notice.innerHTML = `
      <div class="card" style="text-align: center; max-width: 480px; margin: 80px auto; padding: 50px 40px;">
        <div style="font-size: 64px; margin-bottom: 20px;">👨‍🏫</div>
        <h2 style="margin: 0 0 12px; color: #1f4a2b;">权限不足</h2>
        <p style="margin: 0 0 24px; color: var(--muted);">教师看板需要教师账号才能访问。</p>
        <div style="display: flex; gap: 12px; justify-content: center;">
          <a class="btn" href="login.html">切换教师账号</a>
          <a class="btn secondary" href="index.html">返回首页</a>
        </div>
      </div>
    `;
    document.body.appendChild(notice);
    return;
  }

  document.body.insertAdjacentHTML('afterbegin', navHtml());
  setActiveNav();
  recordVisit(pageName);
  refreshBadges();
}

function qs(name) {
  return new URLSearchParams(location.search).get(name);
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"]/g, s => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[s]));
}
