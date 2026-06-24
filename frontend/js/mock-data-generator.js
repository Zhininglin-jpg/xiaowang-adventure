/**
 * 模拟学生学习数据生成器
 *
 * 为每个学生生成真实的：
 * - 练习记录（不同单元、不同分数）
 * - 错题记录
 * - 已学知识卡片
 * - 徽章获得情况
 * - 学习事件记录
 */

const MockDataGenerator = {
  // 学生姓名池
  FAMILY_NAMES: ['张', '王', '李', '刘', '陈', '杨', '赵', '黄', '周', '吴',
                 '徐', '孙', '马', '朱', '胡', '郭', '何', '高', '林', '罗'],
  GIVEN_NAMES: ['明', '红', '华', '强', '丽', '芳', '军', '燕', '龙', '凤',
                '杰', '敏', '伟', '婷', '辉', '莹', '鹏', '娟', '飞', '娜',
                '涛', '倩', '峰', '颖', '超', '萍', '波', '蕾', '鑫', '琪'],

  // 知识单元列表
  UNITS: ['第一单元 探寻互联网新世界', '第二单元 直播网络我来建',
          '第三单元 便捷的互联网服务', '第四单元 校园活动线上展',
          '第五单元 互联网创新应用', '第六单元 共同守护互联网'],

  // 知识点ID列表
  CARD_IDS: ['internet', 'www', 'browser', 'url', 'http', 'https',
             'tcpip', 'protocol-layer', 'osi', 'ip', 'domain', 'dns',
             'router', 'lan', 'html', 'css', 'cloud-storage', 'cloud-computing',
             'personal-info', 'phishing', 'algorithm-recommend'],

  // 学生水平等级：优(90+)、良(75-90)、中(60-75)、差(<60)
  LEVELS: ['excellent', 'good', 'medium', 'weak'],

  // 生成单个学生的完整学习数据
  generateStudent(studentIndex) {
    // 根据序号分配不同水平（分布合理）
    const levelIndex = studentIndex % 4;
    const level = this.LEVELS[levelIndex];

    // 根据水平设置基础分数
    const baseScores = { excellent: 88, good: 76, medium: 65, weak: 48 };
    const baseScore = baseScores[level];

    // 生成练习记录（每个单元1-3次）
    const quizResults = this.generateQuizResults(baseScore);

    // 生成错题记录
    const wrongQuestions = this.generateWrongQuestions(quizResults);

    // 生成已学知识卡片
    const learnedCards = this.generateLearnedCards(baseScore);

    // 生成徽章
    const badges = this.generateBadges(baseScore, quizResults.length, learnedCards.length);

    // 生成学习事件
    const events = this.generateEvents(quizResults, wrongQuestions.length);

    return {
      quizResults,
      wrongQuestions,
      learnedCards,
      badges,
      events,
      level, // 水平标签，用于教师端分类
      avgScore: Math.round(quizResults.reduce((sum, q) => sum + (q.score / q.total * 100), 0) / quizResults.length)
    };
  },

  // 能力维度列表（用于雷达图）
  DIMENSIONS: ['基础知识', '网络协议', '安全意识', '应用能力', '综合判断'],

  // 生成练习记录
  generateQuizResults(baseScore) {
    const results = [];
    const quizCount = 3 + Math.floor(Math.random() * 6); // 每个学生3-8次练习

    for (let i = 0; i < quizCount; i++) {
      const unit = this.UNITS[Math.floor(Math.random() * this.UNITS.length)];
      const totalQuestions = 5 + Math.floor(Math.random() * 6); // 5-10题
      const scoreVariance = Math.floor(Math.random() * 25) - 12; // ±12分波动
      const correctRate = Math.min(100, Math.max(20, baseScore + scoreVariance));
      const score = Math.floor(correctRate / 100 * totalQuestions);

      // ✅ 修复：维度统计使用能力维度名称，而非单元名称（雷达图需要）
      const dimensionStats = {};
      this.DIMENSIONS.forEach(dim => {
        // 每个维度的正确率在整体正确率附近波动
        const dimVariance = Math.floor(Math.random() * 20) - 10;
        const dimCorrectRate = Math.min(100, Math.max(30, correctRate + dimVariance));
        const dimTotal = Math.floor(totalQuestions / this.DIMENSIONS.length) + 1;
        const dimOk = Math.floor(dimCorrectRate / 100 * dimTotal);
        dimensionStats[dim] = {
          ok: dimOk,
          total: dimTotal
        };
      });

      results.push({
        id: 'quiz_' + Date.now() + '_' + i,
        unit,
        mode: Math.random() > 0.5 ? 'unit' : 'mixed',
        score,
        total: totalQuestions,
        dimensionStats,
        at: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString() // 30天内
      });
    }

    return results.sort((a, b) => new Date(a.at) - new Date(b.at));
  },

  // 生成错题记录
  generateWrongQuestions(quizResults) {
    const wrongs = [];
    const wrongTypes = ['概念混淆', '场景判断', '操作理解', '安全意识', '综合应用'];

    quizResults.forEach((quiz, quizIndex) => {
      const wrongCount = quiz.total - quiz.score;
      for (let i = 0; i < wrongCount; i++) {
        const cardId = this.CARD_IDS[Math.floor(Math.random() * this.CARD_IDS.length)];
        wrongs.push({
          id: 'wrong_' + Date.now() + '_' + quizIndex + '_' + i,
          questionId: Math.floor(Math.random() * 100),
          cardId,
          question: this.generateQuestionText(cardId),
          selected: Math.floor(Math.random() * 4),
          correct: Math.floor(Math.random() * 4),
          explanation: this.generateExplanation(cardId),
          errorType: wrongTypes[Math.floor(Math.random() * wrongTypes.length)],
          at: quiz.at
        });
      }
    });

    return wrongs;
  },

  // 生成题目文本
  generateQuestionText(cardId) {
    const questions = {
      'internet': '互联网的核心特征是什么？',
      'www': '万维网是由谁发明的？',
      'browser': '以下哪个不是常见的浏览器？',
      'url': 'URL的完整格式是什么？',
      'http': 'HTTP协议默认端口是？',
      'https': 'HTTPS使用的加密协议是？',
      'dns': 'DNS服务器的作用是？',
      'ip': 'IPv4地址由多少位组成？',
      'router': '路由器工作在哪一层？',
      'html': 'HTML中用于定义段落的标签是？',
      'css': 'CSS中用于设置文字颜色的属性是？',
      'phishing': '以下哪种是钓鱼网站的典型特征？',
      'personal-info': '以下哪项不属于个人敏感信息？'
    };
    return questions[cardId] || '关于' + cardId + '的基础概念问题？';
  },

  // 生成解析文本
  generateExplanation(cardId) {
    const explanations = {
      'internet': '互联网是由多个网络互联互通组成的全球性网络系统。',
      'dns': 'DNS将域名解析为IP地址，让用户能用易记的名称访问网站。',
      'https': 'HTTPS通过SSL/TLS加密传输，保护数据不被窃取或篡改。',
      'phishing': '钓鱼网站通常伪装成正规网站，诱导用户输入账号密码。',
      'personal-info': '个人信息保护是网络安全的重要组成部分。',
      'http': 'HTTP是超文本传输协议，定义了浏览器与服务器的通信规则。'
    };
    return explanations[cardId] || '请回到知识卡片复习相关概念。';
  },

  // 生成已学知识卡片
  generateLearnedCards(baseScore) {
    // 学习越好的学生学的卡片越多
    const learnRate = baseScore / 100;
    const cardCount = Math.floor(this.CARD_IDS.length * learnRate * (0.6 + Math.random() * 0.4));
    return this.CARD_IDS.slice(0, Math.max(2, cardCount));
  },

  // 生成徽章
  generateBadges(baseScore, quizCount, cardCount) {
    const unlocked = [];
    // 勇敢发问（提问≥1）
    if (Math.random() > 0.3) unlocked.push('firstAsk');
    // 好奇小侦探（提问≥5）
    if (baseScore > 60 && Math.random() > 0.5) unlocked.push('asker');
    // 练习起步（完成≥1次练习）
    if (quizCount >= 1) unlocked.push('quizBeginner');
    // 练习高手（正确率≥80%）
    if (baseScore >= 80) unlocked.push('quizMaster');
    // 知识库达人（学习≥8张卡片）
    if (cardCount >= 8) unlocked.push('cardReader');
    // 安全卫士（安全单元掌握好）
    if (baseScore >= 75 && Math.random() > 0.4) unlocked.push('safeGuard');

    return unlocked;
  },

  // 生成学习事件
  generateEvents(quizResults, wrongCount) {
    const events = [];

    // 练习提交事件
    quizResults.forEach((q, i) => {
      events.push({
        id: 'evt_quiz_' + i,
        type: 'quiz_submit',
        unit: q.unit,
        result: q.score + '/' + q.total,
        timestamp: q.at
      });
    });

    // 错题事件
    for (let i = 0; i < wrongCount; i++) {
      events.push({
        id: 'evt_wrong_' + i,
        type: 'question_wrong',
        result: '答错',
        timestamp: new Date(Date.now() - Math.random() * 25 * 24 * 60 * 60 * 1000).toISOString()
      });
    }

    // 查看卡片事件
    for (let i = 0; i < Math.min(15, quizResults.length * 2); i++) {
      events.push({
        id: 'evt_card_' + i,
        type: 'card_view',
        targetId: this.CARD_IDS[Math.floor(Math.random() * this.CARD_IDS.length)],
        timestamp: new Date(Date.now() - Math.random() * 20 * 24 * 60 * 60 * 1000).toISOString()
      });
    }

    // 徽章解锁事件
    if (quizResults.length >= 1) {
      events.push({
        id: 'evt_badge',
        type: 'badge_unlock',
        result: '获得徽章',
        timestamp: new Date(Date.now() - Math.random() * 10 * 24 * 60 * 60 * 1000).toISOString()
      });
    }

    return events.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
  },

  // ✅ 根据知识点ID查找所属单元（供热力图使用）
  getUnitForCard(cardId) {
    // 知识点 -> 单元映射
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
    return cardUnitMap[cardId] || '第一单元 探寻互联网新世界';
  },

  // 批量生成N个学生
  generateBatch(count) {
    const students = [];
    const usedNames = new Set();

    for (let i = 0; i < count; i++) {
      // 生成不重复的姓名
      let nickname;
      let attempts = 0;
      do {
        const family = this.FAMILY_NAMES[Math.floor(Math.random() * this.FAMILY_NAMES.length)];
        const given = this.GIVEN_NAMES[Math.floor(Math.random() * this.GIVEN_NAMES.length)];
        nickname = family + given;
        attempts++;
      } while (usedNames.has(nickname) && attempts < 1000);

      usedNames.add(nickname);

      // 生成学习数据
      const learningData = this.generateStudent(i);

      students.push({
        id: 'mock_student_' + (i + 1),
        username: 'student' + (i + 1),
        nickname,
        password: '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92', // SHA256('123456')
        role: 'student',
        grade: '7',
        class: '1',
        createdAt: new Date(Date.now() - Math.random() * 60 * 24 * 60 * 60 * 1000).toISOString(),
        learningData, // 学习数据
        level: learningData.level, // 学生水平等级
        avgScore: learningData.avgScore // 平均分数
      });
    }

    return students;
  }
};

// 暴露给全局
window.MockDataGenerator = MockDataGenerator;
