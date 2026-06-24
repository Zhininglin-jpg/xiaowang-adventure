bootCommon('教师看板');

// 教师看板数据管理
const TeacherDashboard = {
  currentClass: '1',
  classStats: null,
  studentList: [],
  weakPoints: [],

  // 加载所有数据
  async loadAllData() {
    const backendAvailable = await Sync.isBackendAvailable();

    if (!backendAvailable) {
      this.showOfflineMode();
      this.loadMockData();
      return;
    }

    try {
      // 并行加载班级统计和薄弱点
      const [statsRes, weakRes] = await Promise.all([
        fetch(`${Sync.API_BASE}/teacher/class/${this.currentClass}/stats`),
        fetch(`${Sync.API_BASE}/teacher/class/${this.currentClass}/weak-points`)
      ]);

      if (statsRes.ok) {
        const statsData = await statsRes.json();
        this.classStats = statsData;
        this.studentList = statsData.studentStats || [];
      }

      if (weakRes.ok) {
        const weakData = await weakRes.json();
        this.weakPoints = weakData.weakPoints || [];
      }

      this.renderAll();
    } catch (error) {
      console.error('加载教师数据失败:', error);
      this.showOfflineMode();
      this.loadMockData();
    }
  },

  // 离线模式提示
  showOfflineMode() {
    const warning = document.createElement('div');
    warning.className = 'card mt';
    warning.style.background = 'linear-gradient(135deg, #fff8e1, #ffecb3)';
    warning.style.borderColor = '#ffc107';
    warning.innerHTML = `
      <div style="display: flex; align-items: center; gap: 12px;">
        <span style="font-size: 24px;">⚠️</span>
        <div>
          <h4 style="margin: 0 0 4px;">离线演示模式</h4>
          <p style="margin: 0; color: var(--muted);">后端未启动，当前显示的是模拟数据。启动后端服务以查看真实班级数据。</p>
        </div>
      </div>
    `;
    document.querySelector('.container').insertBefore(warning, document.querySelector('.section-title').nextSibling);
  },

  // 加载模拟数据（离线时使用）
  loadMockData() {
    this.classStats = {
      class: '1',
      totalStudents: 8,
      avgClassScore: 67,
      avgQuizCount: 17.4
    };

    this.studentList = [
      { id: 1, nickname: '张三', avg_score: 85, quiz_count: 24, cards_learned: 18, badge_count: 5, wrong_count: 4, last_quiz: '2小时前' },
      { id: 2, nickname: '李四', avg_score: 72, quiz_count: 18, cards_learned: 12, badge_count: 3, wrong_count: 8, last_quiz: '1天前' },
      { id: 3, nickname: '王五', avg_score: 45, quiz_count: 10, cards_learned: 8, badge_count: 2, wrong_count: 12, last_quiz: '30分钟前' },
      { id: 4, nickname: '赵六', avg_score: 92, quiz_count: 30, cards_learned: 22, badge_count: 6, wrong_count: 2, last_quiz: '15分钟前' },
      { id: 5, nickname: '孙七', avg_score: 68, quiz_count: 15, cards_learned: 15, badge_count: 4, wrong_count: 7, last_quiz: '2天前' },
      { id: 6, nickname: '周八', avg_score: 55, quiz_count: 12, cards_learned: 10, badge_count: 2, wrong_count: 9, last_quiz: '3小时前' },
      { id: 7, nickname: '吴九', avg_score: 78, quiz_count: 22, cards_learned: 16, badge_count: 4, wrong_count: 5, last_quiz: '1小时前' },
      { id: 8, nickname: '郑十', avg_score: 38, quiz_count: 8, cards_learned: 6, badge_count: 1, wrong_count: 15, last_quiz: '4小时前' },
    ];

    this.weakPoints = [
      { card_id: 'dns', wrong_count: 28, students: '张三, 李四, 王五' },
      { card_id: 'https', wrong_count: 25, students: '张三, 赵六, 孙七' },
      { card_id: 'http', wrong_count: 22, students: '王五, 周八, 郑十' },
      { card_id: 'html', wrong_count: 18, students: '李四, 周八' },
      { card_id: 'domain', wrong_count: 16, students: '张三, 王五, 郑十' },
    ];

    this.renderAll();
  },

  // 渲染所有组件
  renderAll() {
    this.renderOverview();
    this.renderStudentList();
    this.renderWeakPoints();
    this.renderStudentDistribution();
    this.renderTeachingAdvice();
  },

  // 班级总览卡片
  renderOverview() {
    const stats = this.classStats;
    const items = [
      { label: '班级平均掌握度', value: stats.avgClassScore + '%', color: '#55c9a7', icon: '📊' },
      { label: '学生人数', value: stats.totalStudents + '人', color: '#8b5cf6', icon: '👥' },
      { label: '总练习次数', value: Math.round(stats.avgQuizCount * stats.totalStudents), color: '#ff8a3d', icon: '📝' },
      { label: '薄弱知识点', value: this.weakPoints.length + '个', color: '#ef6b6b', icon: '⚠️' },
    ];

    document.getElementById('classOverview').innerHTML = items.map(item => `
      <div class="overview-card">
        <div class="overview-icon" style="background: ${item.color}">${item.icon}</div>
        <div class="overview-value" style="color: ${item.color}">${item.value}</div>
        <div class="overview-label">${item.label}</div>
      </div>
    `).join('');
  },

  // 学生列表
  renderStudentList() {
    const container = document.getElementById('studentList');

    container.innerHTML = this.studentList.map(student => {
      const mastery = student.avg_score || 0;
      const trend = mastery >= 70 ? 'up' : mastery >= 50 ? 'stable' : 'down';
      const trendIcon = trend === 'up' ? '↑' : trend === 'down' ? '↓' : '→';
      const trendColor = trend === 'up' ? '#55c9a7' : trend === 'down' ? '#ef6b6b' : '#6b7280';

      const masteryColor = mastery >= 80 ? '#55c9a7' : mastery >= 60 ? '#f5b642' : '#ef6b6b';
      const statusBadge = mastery >= 70 ? '优秀' : mastery >= 50 ? '一般' : '需关注';
      const statusColor = mastery >= 70 ? '#55c9a7' : mastery >= 50 ? '#f5b642' : '#ef6b6b';

      return `
        <div class="student-row" onclick="TeacherDashboard.showStudentDetail('${student.id}')">
          <span class="student-name">
            <span class="student-avatar">👤</span>
            ${student.nickname || '学生' + student.id}
          </span>
          <span class="mastery-score" style="color: ${masteryColor}">${mastery}%</span>
          <span>${student.quiz_count || 0}</span>
          <span>${student.wrong_count || 0}</span>
          <span>${student.badge_count || 0}</span>
          <span class="last-active">${student.last_quiz || '暂无'}</span>
          <span class="status-badge" style="background: ${statusColor}">${statusBadge}</span>
          <span class="trend-indicator" style="color: ${trendColor}">${trendIcon}</span>
        </div>
      `;
    }).join('');
  },

  // 薄弱知识点排行
  renderWeakPoints() {
    const container = document.getElementById('wrongTopChart');
    const top10 = this.weakPoints.slice(0, 10);

    const maxCount = Math.max(...top10.map(w => w.wrong_count), 1);

    container.innerHTML = top10.map(item => {
      const percent = (item.wrong_count / maxCount * 100);
      const cardName = this.getCardName(item.card_id);
      return `
        <div class="wrong-bar-item">
          <div class="wrong-bar-label">${cardName}</div>
          <div class="wrong-bar-track">
            <div class="wrong-bar-fill" style="width: ${percent}%"></div>
            <span class="wrong-bar-count">${item.wrong_count}人</span>
          </div>
        </div>
      `;
    }).join('');
  },

  // 学生分层分布
  renderStudentDistribution() {
    const container = document.getElementById('studentDistribution');

    const groups = {
      '优秀(≥80分)': this.studentList.filter(s => (s.avg_score || 0) >= 80).length,
      '良好(60-79分)': this.studentList.filter(s => {
        const a = s.avg_score || 0;
        return a >= 60 && a < 80;
      }).length,
      '需关注(<60分)': this.studentList.filter(s => (s.avg_score || 0) < 60).length,
    };

    const colors = { '优秀(≥80分)': '#55c9a7', '良好(60-79分)': '#f5b642', '需关注(<60分)': '#ef6b6b' };
    const total = this.studentList.length || 1;

    container.innerHTML = `
      <div style="display: flex; height: 24px; border-radius: 12px; overflow: hidden; margin-bottom: 16px;">
        ${Object.entries(groups).map(([label, count]) => `
          <div style="width: ${count / total * 100}%; background: ${colors[label]}; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 12px; min-width: ${count > 0 ? 30 : 0}px">
            ${count > 0 ? count : ''}
          </div>
        `).join('')}
      </div>
      <div style="display: flex; gap: 16px; flex-wrap: wrap; justify-content: center;">
        ${Object.entries(groups).map(([label, count]) => `
          <div style="display: flex; align-items: center; gap: 6px;">
            <div style="width: 12px; height: 12px; border-radius: 50%; background: ${colors[label]}"></div>
            <span style="font-size: 13px; color: var(--muted);">${label}: ${count}人</span>
          </div>
        `).join('')}
      </div>
    `;
  },

  // 教学建议
  renderTeachingAdvice() {
    const container = document.getElementById('teachingAdvice');
    const avgScore = this.classStats.avgClassScore || 0;

    let advice = [];

    // 基于整体掌握度
    if (avgScore < 60) {
      advice.push({
        priority: 'high',
        icon: '🔴',
        title: '夯实基础',
        content: '班级整体掌握度偏低，建议下周安排基础知识复习课，重点讲解核心概念。'
      });
    } else if (avgScore < 75) {
      advice.push({
        priority: 'medium',
        icon: '🟡',
        title: '稳步提升',
        content: '班级整体表现中等，建议针对错误率较高的知识点进行专项讲解。'
      });
    } else {
      advice.push({
        priority: 'low',
        icon: '🟢',
        title: '拓展延伸',
        content: '班级整体掌握较好，可以适当引入拓展内容和综合实践项目。'
      });
    }

    // 基于薄弱知识点
    if (this.weakPoints.length > 0) {
      const topWeak = this.weakPoints[0];
      const cardName = this.getCardName(topWeak.card_id);
      advice.push({
        priority: topWeak.wrong_count > 20 ? 'high' : 'medium',
        icon: '📌',
        title: '重点突破',
        content: `「${cardName}」知识点错误人数最多（${topWeak.wrong_count}人），建议安排专项讲解和练习。`
      });
    }

    // 基于学生分层
    const weakStudents = this.studentList.filter(s => (s.avg_score || 0) < 50);
    if (weakStudents.length > 0) {
      advice.push({
        priority: weakStudents.length >= 3 ? 'high' : 'medium',
        icon: '👥',
        title: '个别辅导',
        content: `${weakStudents.map(s => s.nickname).join('、')}等${weakStudents.length}名同学需要重点关注，建议进行个别辅导。`
      });
    }

    // 按优先级排序
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    advice.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

    container.innerHTML = advice.map(a => `
      <div class="advice-item priority-${a.priority}" style="padding: 16px; margin-bottom: 12px; border-radius: 12px; background: ${a.priority === 'high' ? '#fef2f2' : a.priority === 'medium' ? '#fffbeb' : '#f0fdf4'}">
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px;">
          <span>${a.icon}</span>
          <strong style="font-size: 15px;">${a.title}</strong>
        </div>
        <p style="margin: 0; font-size: 14px; color: var(--text); line-height: 1.6;">${a.content}</p>
      </div>
    `).join('');
  },

  // 知识点名称映射
  getCardName(cardId) {
    const names = {
      'dns': 'DNS解析',
      'https': 'HTTPS安全机制',
      'http': 'HTTP请求响应',
      'html': 'HTML语义化标签',
      'domain': '域名与URL',
      'ip': 'IP地址原理',
      'tcpip': 'TCP/IP协议',
      'css': 'CSS选择器',
      'phishing': '钓鱼链接识别',
      'personal-info': '个人信息保护'
    };
    return names[cardId] || cardId;
  },

  // 显示学生详情 - 跳转到学生画像页面
  showStudentDetail(studentId) {
    const student = this.studentList.find(s => s.id == studentId);
    if (!student) return;

    // 跳转到学生画像页面
    location.href = `profile.html?studentId=${studentId}&studentName=${encodeURIComponent(student.nickname)}`;
  },

  // 学生个性化建议
  getStudentAdvice(student) {
    const mastery = student.avg_score || 0;
    if (mastery >= 80) return '表现优秀，建议挑战拓展内容，帮助其他同学共同进步。';
    if (mastery >= 60) return '基础尚可，建议针对错题进行专项复习，争取更上一层楼。';
    return '需要加强辅导，建议先从基础知识卡开始，配合基础题逐步提升。';
  }
};

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
  // 检查登录状态（common.js 已经处理）
  setTimeout(() => {
    TeacherDashboard.loadAllData();
  }, 100);
});

// 刷新数据
function refreshData() {
  TeacherDashboard.loadAllData();
  showAchievementToast('数据已刷新！', 'success');
}

// 导出报告（简化版）
function exportReport() {
  const stats = TeacherDashboard.classStats;
  const report = `
小网探险屋 - 班级学情报告
=========================
班级：${stats.class}班
统计时间：${new Date().toLocaleString()}

📊 班级整体情况：
- 学生人数：${stats.totalStudents}人
- 平均掌握度：${stats.avgClassScore}%
- 平均练习次数：${stats.avgQuizCount}次

⚠️ 薄弱知识点（Top 5）：
${TeacherDashboard.weakPoints.slice(0, 5).map((w, i) => `${i + 1}. ${TeacherDashboard.getCardName(w.card_id)} - ${w.wrong_count}人错误`).join('\n')}

=========================
报告生成时间：${new Date().toLocaleString()}
  `;

  // 下载为文本文件
  const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `班级学情报告_${new Date().toLocaleDateString()}.txt`;
  a.click();
  URL.revokeObjectURL(url);

  showAchievementToast('报告导出成功！', 'success');
}

// 暴露给全局
window.TeacherDashboard = TeacherDashboard;
window.refreshData = refreshData;
window.exportReport = exportReport;
