/**
 * 小网探险屋 - 后端 API 服务器
 *
 * 功能：
 * 1. 用户注册/登录
 * 2. 学习数据跨设备同步
 * 3. 教师端班级学情分析
 *
 * 技术栈：Node.js + Express + SQLite
 * 启动方式：node backend/server.js
 */

const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3001;

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// 数据库初始化
const dbPath = path.join(__dirname, 'database.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('数据库连接失败:', err.message);
  } else {
    console.log('已连接到 SQLite 数据库');
    initDatabase();
  }
});

// 密码哈希工具（与前端 crypto.subtle.digest('SHA-256') 结果一致）
function hashPassword(password) {
  return crypto.createHash('sha256').update(password, 'utf8').digest('hex');
}

// 初始化数据库表
function initDatabase() {
  db.serialize(() => {
    // 用户表
    db.run(`CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      nickname TEXT,
      password TEXT NOT NULL,
      role TEXT DEFAULT 'student',
      grade TEXT,
      class TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      last_login TEXT
    )`);

    // 学习事件表
    db.run(`CREATE TABLE IF NOT EXISTS learning_events (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      type TEXT NOT NULL,
      target_id TEXT,
      unit TEXT,
      dimension TEXT,
      result TEXT,
      data TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )`);

    // 练习结果表
    db.run(`CREATE TABLE IF NOT EXISTS quiz_results (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      unit TEXT,
      mode TEXT,
      score INTEGER,
      total INTEGER,
      dimension_stats TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )`);

    // 错题本表
    db.run(`CREATE TABLE IF NOT EXISTS wrong_questions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      question_id INTEGER,
      card_id TEXT,
      question TEXT,
      selected_answer INTEGER,
      correct_answer INTEGER,
      explanation TEXT,
      error_type TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )`);

    // 已学知识卡表
    db.run(`CREATE TABLE IF NOT EXISTS learned_cards (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      card_id TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id),
      UNIQUE(user_id, card_id)
    )`);

    // 徽章表
    db.run(`CREATE TABLE IF NOT EXISTS badges (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      badge_id TEXT NOT NULL,
      unlocked_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id),
      UNIQUE(user_id, badge_id)
    )`);

    // AI 讨论记录表
    db.run(`CREATE TABLE IF NOT EXISTS ai_discussions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      question TEXT,
      answer TEXT,
      duration_seconds INTEGER,
      card_ids TEXT,
      units TEXT,
      started_at TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )`);

    // 学习目标表
    db.run(`CREATE TABLE IF NOT EXISTS learning_goals (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      goal_index INTEGER,
      status TEXT,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id),
      UNIQUE(user_id, goal_index)
    )`);

    // 题目表 - 存储所有练习题
    db.run(`CREATE TABLE IF NOT EXISTS questions (
      id INTEGER PRIMARY KEY,
      unit TEXT NOT NULL,
      dimension TEXT NOT NULL,
      question TEXT NOT NULL,
      options TEXT NOT NULL,
      answer INTEGER NOT NULL,
      explanation TEXT,
      card_id TEXT,
      page INTEGER,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )`);

    // 答题记录表 - 记录每一道题的作答情况
    db.run(`CREATE TABLE IF NOT EXISTS quiz_attempts (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      question_id INTEGER NOT NULL,
      selected_answer INTEGER NOT NULL,
      is_correct INTEGER NOT NULL DEFAULT 0,
      unit TEXT,
      dimension TEXT,
      card_id TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (question_id) REFERENCES questions(id)
    )`);

    console.log('数据库表初始化完成');

    // 创建演示账号
    createDemoAccounts();

    // 自动导入题目数据
    importQuestionsFromData();
  });
}

function createDemoAccounts() {
  const demoUsers = [
    {
      id: 'demo_teacher_1',
      username: 'teacher',
      nickname: '张老师',
      password: '123456',
      role: 'teacher',
      grade: '7',
      class: '1'
    },
    {
      id: 'demo_student_1',
      username: 'student',
      nickname: '小明同学',
      password: '123456',
      role: 'student',
      grade: '7',
      class: '1'
    }
  ];

  demoUsers.forEach(user => {
    db.get('SELECT id FROM users WHERE username = ?', [user.username], (err, row) => {
      if (!row) {
        db.run(
          'INSERT INTO users (id, username, nickname, password, role, grade, class) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [user.id, user.username, user.nickname, hashPassword(user.password), user.role, user.grade, user.class]
        );
        console.log(`创建演示账号: ${user.username} (${user.role})`);
      }
    });
  });
}

// 题目数据（从 data.js 中复制）
const quizData = [
  {id:1, unit:'互联网基础', dimension:'网络原理', cardId:'internet', page:'8', question:'互联网最准确的理解是？', options:['一台高性能电脑','许多网络互相连接形成的全球性网络','一个聊天软件','只用于玩游戏的网络'], answer:1, explanation:'互联网是由大量网络互联形成的全球性信息网络。'},
  {id:2, unit:'互联网基础', dimension:'网络原理', cardId:'www', page:'10', question:'万维网和互联网的关系是？', options:['完全一样','万维网是互联网中的一种服务','互联网是万维网中的一种网页','二者没有关系'], answer:1, explanation:'万维网依托互联网运行，是互联网提供的信息服务之一。'},
  {id:3, unit:'互联网基础', dimension:'网络原理', cardId:'browser', page:'12', question:'浏览器的主要作用是？', options:['编译程序','访问和显示网页','管理硬盘','制作网线'], answer:1, explanation:'浏览器会请求网页资源并把网页内容显示出来。'},
  {id:4, unit:'网络协议', dimension:'网络原理', cardId:'http', page:'16', question:'HTTP 主要规定了什么？', options:['网页传输的请求和响应规则','图片的颜色','键盘输入方式','电脑开机流程'], answer:0, explanation:'HTTP 是浏览器和服务器传输网页内容时常用的协议。'},
  {id:5, unit:'网络协议', dimension:'网络安全', cardId:'https', page:'17', question:'HTTPS 比 HTTP 更安全，主要因为它通常提供了？', options:['更大的显示器','加密传输和身份验证','更多游戏','更快打字速度'], answer:1, explanation:'HTTPS 在 HTTP 基础上加入加密和证书机制。'},
  {id:6, unit:'网络协议', dimension:'网络原理', cardId:'tcpip', page:'20', question:'TCP/IP 在互联网通信中的作用是？', options:['规定数据通信的一组规则','改变网页颜色','删除病毒','管理鼠标'], answer:0, explanation:'TCP/IP 是互联网通信的重要协议族。'},
  {id:7, unit:'网络协议', dimension:'网络原理', cardId:'ip', page:'21', question:'IP 地址主要用于？', options:['标识网络中的设备地址','表示网页标题','存储图片','设置字体大小'], answer:0, explanation:'IP 地址帮助网络定位发送和接收数据的设备。'},
  {id:8, unit:'网络协议', dimension:'网络原理', cardId:'domain', page:'22', question:'域名的优点是？', options:['比 IP 更方便人记忆','一定比 IP 更短','可以代替所有密码','只能在局域网使用'], answer:0, explanation:'域名是便于人记忆的网站名称，通常需要解析为 IP。'},
  {id:9, unit:'网络协议', dimension:'网络原理', cardId:'dns', page:'23', question:'DNS 的主要功能是？', options:['把域名解析为 IP 地址','给电脑充电','制作动画','压缩文件'], answer:0, explanation:'DNS 像地址簿，负责域名和 IP 地址之间的转换。'},
  {id:10, unit:'网络设备', dimension:'网络原理', cardId:'router', page:'25', question:'路由器的常见作用是？', options:['连接网络并转发数据','只显示图片','制作网页标题','录制声音'], answer:0, explanation:'路由器根据网络地址转发数据，也常用于家庭 Wi-Fi。'},
  {id:11, unit:'网络设备', dimension:'综合应用', cardId:'lan', page:'26', question:'教室机房内多台电脑互联共享资源，通常属于？', options:['局域网','个人日记','单机系统','电子表格'], answer:0, explanation:'局域网常见于家庭、教室、办公室等较小范围。'},
  {id:12, unit:'网页制作', dimension:'网页制作', cardId:'html', page:'35', question:'HTML 主要用于？', options:['描述网页内容和结构','加密硬盘','清理灰尘','提高网速'], answer:0, explanation:'HTML 是描述网页结构和内容的标记语言。'},
  {id:13, unit:'网页制作', dimension:'网页制作', cardId:'tag', page:'36', question:'HTML 标签通常用什么符号表示？', options:['尖括号 < >','花括号 { }','方括号 [ ]','中文书名号'], answer:0, explanation:'HTML 标签一般写在尖括号中，如 <p>。'},
  {id:14, unit:'网页制作', dimension:'网页制作', cardId:'link', page:'38', question:'网页中的超链接通常用于？', options:['跳转到其他页面或资源','增加电脑内存','关闭网络','修改硬件'], answer:0, explanation:'超链接让网页之间可以互相连接。'},
  {id:15, unit:'网页制作', dimension:'网页制作', cardId:'css', page:'40', question:'CSS 主要负责网页的？', options:['样式和外观','电源管理','网络寻址','账号登录验证'], answer:0, explanation:'CSS 用于控制颜色、布局、字体等视觉样式。'},
  {id:16, unit:'网络安全', dimension:'网络安全', cardId:'personal-info', page:'52', question:'下面哪项属于需要保护的个人信息？', options:['验证码和家庭住址','公开天气','普通课本标题','网页背景色'], answer:0, explanation:'验证码、家庭住址、手机号等都可能涉及个人隐私。'},
  {id:17, unit:'网络安全', dimension:'网络安全', cardId:'password', page:'54', question:'更安全的密码做法是？', options:['多个账号都用 123456','使用较长且包含多种字符的密码','把密码写在公开留言区','用生日当密码'], answer:1, explanation:'强密码应较长、复杂，且不同账号尽量不共用。'},
  {id:18, unit:'网络安全', dimension:'网络安全', cardId:'firewall', page:'56', question:'防火墙的作用更接近于？', options:['过滤和控制网络访问','给屏幕贴膜','提高音量','制作表格'], answer:0, explanation:'防火墙可以按规则控制网络数据进出，提升安全性。'},
  {id:19, unit:'人工智能', dimension:'数字素养', cardId:'ai', page:'62', question:'使用智能工具查资料时，正确态度是？', options:['它说什么都一定对','结合资料和来源进行判断','不用看题目直接复制','只问和学习无关的问题'], answer:1, explanation:'智能工具可以辅助学习，但答案仍需要结合课本和可靠来源核对。'},
  {id:20, unit:'综合应用', dimension:'综合应用', cardId:'url', page:'13', question:'一个完整 URL 中通常可能包含？', options:['协议、域名和路径','饭卡余额','鼠标型号','教室座位号'], answer:0, explanation:'URL 是资源地址，常包含协议、域名、路径等部分。'}
];

// 自动导入题目数据
function importQuestionsFromData() {
  db.get('SELECT COUNT(*) as count FROM questions', [], (err, row) => {
    if (err) {
      console.error('检查题目表失败:', err.message);
      return;
    }

    if (row.count === 0) {
      console.log('题目表为空，开始导入题目数据...');

      const stmt = db.prepare(`
        INSERT OR REPLACE INTO questions
        (id, unit, dimension, question, options, answer, explanation, card_id, page)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      quizData.forEach(q => {
        stmt.run(
          q.id,
          q.unit,
          q.dimension,
          q.question,
          JSON.stringify(q.options),
          q.answer,
          q.explanation,
          q.cardId,
          parseInt(q.page) || 0
        );
      });

      stmt.finalize((err) => {
        if (err) {
          console.error('导入题目失败:', err.message);
        } else {
          console.log(`✅ 成功导入 ${quizData.length} 道题目`);
        }
      });
    } else {
      console.log(`题目表已有 ${row.count} 道题目，跳过导入`);
    }
  });
}

// 生成唯一 ID
function generateId() {
  return 'id_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

// ==================== 用户 API ====================

// 用户注册
app.post('/api/register', (req, res) => {
  const { username, password, nickname, role = 'student', grade, class: className } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: '用户名和密码不能为空' });
  }

  const userId = generateId();
  const hashedPassword = hashPassword(password);

  db.run(
    'INSERT INTO users (id, username, nickname, password, role, grade, class) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [userId, username, nickname || username, hashedPassword, role, grade, className],
    function(err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint')) {
          return res.status(400).json({ error: '用户名已存在' });
        }
        return res.status(500).json({ error: err.message });
      }
      res.json({ success: true, userId, username, nickname, role });
    }
  );
});

// 用户登录
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;

  db.get('SELECT * FROM users WHERE username = ?', [username], (err, user) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!user) return res.status(401).json({ error: '用户名或密码错误' });

    if (user.password !== hashPassword(password)) {
      return res.status(401).json({ error: '用户名或密码错误' });
    }

    // 更新最后登录时间
    db.run('UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?', [user.id]);

    res.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        nickname: user.nickname,
        role: user.role,
        grade: user.grade,
        class: user.class
      }
    });
  });
});

// ==================== 学习数据双向同步 API ====================

// 拉取用户所有数据（登录时调用）
app.get('/api/user/:userId/data', (req, res) => {
  const { userId } = req.params;
  const lastSync = req.query.lastSync || '1970-01-01';

  db.parallelize(() => {
    const result = {};

    // 学习事件
    db.all('SELECT * FROM learning_events WHERE user_id = ? AND created_at > ? ORDER BY created_at DESC LIMIT 200', [userId, lastSync], (err, rows) => {
      result.events = rows || [];
    });

    // 练习结果 - 转换字段名为前端期望的格式
    db.all('SELECT * FROM quiz_results WHERE user_id = ? ORDER BY created_at DESC', [userId], (err, rows) => {
      result.quizResults = (rows || []).map(row => ({
        id: row.id,
        unit: row.unit,
        mode: row.mode,
        score: row.score,
        total: row.total,
        dimensionStats: JSON.parse(row.dimension_stats || '{}'),
        at: row.created_at,
        createdAt: row.created_at
      }));
    });

    // 错题本 - 转换字段名为前端期望的格式
    db.all('SELECT * FROM wrong_questions WHERE user_id = ? ORDER BY created_at DESC', [userId], (err, rows) => {
      result.wrongQuestions = (rows || []).map(row => ({
        id: row.id,
        questionId: row.question_id,
        cardId: row.card_id,
        question: row.question,
        selected: row.selected_answer,
        correct: row.correct_answer,
        explanation: row.explanation,
        errorType: row.error_type,
        at: row.created_at,
        createdAt: row.created_at
      }));
    });

    // 已学知识卡片ID列表
    db.all('SELECT DISTINCT card_id FROM learned_cards WHERE user_id = ?', [userId], (err, rows) => {
      result.learnedCards = rows.map(r => r.card_id);
    });

    // 徽章列表
    db.all('SELECT DISTINCT badge_id FROM badges WHERE user_id = ?', [userId], (err, rows) => {
      result.badges = rows.map(r => r.badge_id);
    });

    // 用户信息
    db.get('SELECT id, username, nickname, role, grade, class, last_login FROM users WHERE id = ?', [userId], (err, row) => {
      result.user = row;
    });

    // 等待所有查询完成
    setTimeout(() => {
      res.json({ success: true, data: result, syncTime: new Date().toISOString() });
    }, 150);
  });
});

// 增量同步：前端推送本地变更，后端返回云端新数据
app.post('/api/sync', (req, res) => {
  const { userId, localData, lastSync } = req.body;

  if (!userId) {
    return res.status(400).json({ error: '缺少用户ID' });
  }

  const syncTime = new Date().toISOString();

  db.serialize(() => {
    // 1. 保存前端推送的练习结果
    if (localData.quizResults && localData.quizResults.length) {
      const stmt = db.prepare(`
        INSERT OR REPLACE INTO quiz_results
        (id, user_id, unit, mode, score, total, dimension_stats, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `);
      localData.quizResults.forEach(r => {
        stmt.run(r.id, userId, r.unit, r.mode, r.score, r.total, JSON.stringify(r.dimensionStats), r.at || r.createdAt);
      });
      stmt.finalize();
    }

    // 2. 保存错题
    if (localData.wrongQuestions && localData.wrongQuestions.length) {
      const stmt = db.prepare(`
        INSERT OR REPLACE INTO wrong_questions
        (id, user_id, question_id, card_id, question, selected_answer, correct_answer, explanation, error_type, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      localData.wrongQuestions.forEach(w => {
        stmt.run(w.id, userId, w.questionId, w.cardId, w.question, w.selected, w.correct, w.explanation, w.errorType, w.at || w.createdAt);
      });
      stmt.finalize();
    }

    // 3. 保存已学卡片
    if (localData.learnedCards && localData.learnedCards.length) {
      const stmt = db.prepare('INSERT OR IGNORE INTO learned_cards (id, user_id, card_id) VALUES (?, ?, ?)');
      localData.learnedCards.forEach(cardId => {
        stmt.run(generateId(), userId, cardId);
      });
      stmt.finalize();
    }

    // 4. 保存徽章
    if (localData.badges && localData.badges.length) {
      const stmt = db.prepare('INSERT OR IGNORE INTO badges (id, user_id, badge_id, unlocked_at) VALUES (?, ?, ?, ?)');
      localData.badges.forEach(badgeId => {
        stmt.run(generateId(), userId, badgeId, syncTime);
      });
      stmt.finalize();
    }

    // 5. 保存学习事件
    if (localData.events && localData.events.length) {
      const stmt = db.prepare(`
        INSERT OR REPLACE INTO learning_events
        (id, user_id, type, target_id, unit, dimension, result, data, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      localData.events.forEach(e => {
        stmt.run(e.id, userId, e.type, e.targetId, e.unit, e.dimension, e.result, JSON.stringify(e.data), e.timestamp || e.createdAt);
      });
      stmt.finalize();
    }

    // 6. 返回云端的增量数据 - 转换字段名为前端期望的格式
    db.parallelize(() => {
      const result = {};
      const since = lastSync || '1970-01-01';

      db.all('SELECT * FROM quiz_results WHERE user_id = ? AND created_at > ?', [userId, since], (err, rows) => {
        result.quizResults = (rows || []).map(row => ({
          id: row.id,
          unit: row.unit,
          mode: row.mode,
          score: row.score,
          total: row.total,
          dimensionStats: JSON.parse(row.dimension_stats || '{}'),
          at: row.created_at,
          createdAt: row.created_at
        }));
      });
      db.all('SELECT * FROM wrong_questions WHERE user_id = ? AND created_at > ?', [userId, since], (err, rows) => {
        result.wrongQuestions = (rows || []).map(row => ({
          id: row.id,
          questionId: row.question_id,
          cardId: row.card_id,
          question: row.question,
          selected: row.selected_answer,
          correct: row.correct_answer,
          explanation: row.explanation,
          errorType: row.error_type,
          at: row.created_at,
          createdAt: row.created_at
        }));
      });
      db.all('SELECT DISTINCT card_id FROM learned_cards WHERE user_id = ?', [userId], (err, rows) => {
        result.learnedCards = rows.map(r => r.card_id);
      });
      db.all('SELECT DISTINCT badge_id FROM badges WHERE user_id = ?', [userId], (err, rows) => {
        result.badges = rows.map(r => r.badge_id);
      });

      setTimeout(() => {
        res.json({
          success: true,
          syncTime,
          serverData: result,
          message: '同步成功'
        });
      }, 100);
    });
  });
});

// ==================== 题目管理 API ====================

// 批量导入题目（初始化用）
app.post('/api/admin/questions/import', (req, res) => {
  const questions = req.body;

  if (!Array.isArray(questions)) {
    return res.status(400).json({ error: '题目数据格式错误' });
  }

  db.serialize(() => {
    // 先清空旧数据
    db.run('DELETE FROM questions', (err) => {
      if (err) console.log('清空旧题目数据失败:', err.message);
    });

    const stmt = db.prepare(`
      INSERT OR REPLACE INTO questions
      (id, unit, dimension, question, options, answer, explanation, card_id, page)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    questions.forEach(q => {
      stmt.run(
        q.id,
        q.unit,
        q.dimension,
        q.question,
        JSON.stringify(q.options),
        q.answer,
        q.explanation,
        q.cardId,
        q.page
      );
    });

    stmt.finalize((err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true, count: questions.length, message: `成功导入 ${questions.length} 道题目` });
    });
  });
});

// 获取题目列表（按单元筛选）
app.get('/api/questions', (req, res) => {
  const { unit, mode, limit } = req.query;

  let sql = 'SELECT id, unit, dimension, question, options, answer, explanation, card_id, page FROM questions WHERE 1=1';
  const params = [];

  if (unit && unit !== '综合检测' && unit !== '全部题库') {
    sql += ' AND unit = ?';
    params.push(unit);
  }

  if (limit) {
    sql += ' LIMIT ?';
    params.push(parseInt(limit));
  }

  db.all(sql, params, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });

    const questions = rows.map(row => ({
      id: row.id,
      unit: row.unit,
      dimension: row.dimension,
      question: row.question,
      options: JSON.parse(row.options),
      answer: row.answer,
      explanation: row.explanation,
      cardId: row.card_id,
      page: row.page
    }));

    res.json({ success: true, questions });
  });
});

// ==================== 答题 API ====================

// 提交单题作答
app.post('/api/quiz/answer', (req, res) => {
  const { userId, questionId, selectedAnswer } = req.body;

  if (!userId || !questionId) {
    return res.status(400).json({ error: '缺少必要参数' });
  }

  // 获取题目信息
  db.get('SELECT * FROM questions WHERE id = ?', [questionId], (err, question) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!question) return res.status(404).json({ error: '题目不存在' });

    const isCorrect = selectedAnswer === question.answer;

    // 保存答题记录
    const attemptId = 'att_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6);
    db.run(`
      INSERT INTO quiz_attempts
      (id, user_id, question_id, selected_answer, is_correct, unit, dimension, card_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [attemptId, userId, questionId, selectedAnswer, isCorrect ? 1 : 0, question.unit, question.dimension, question.card_id], (err) => {
      if (err) return res.status(500).json({ error: err.message });

      // 如果答错，自动加入错题本（去重）
      if (!isCorrect) {
        db.get('SELECT id FROM wrong_questions WHERE user_id = ? AND question_id = ?', [userId, questionId], (err, existing) => {
          if (!existing) {
            db.run(`
              INSERT INTO wrong_questions
              (id, user_id, question_id, card_id, question, selected_answer, correct_answer, explanation, error_type)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            `, [
              'wq_' + Date.now(),
              userId,
              questionId,
              question.card_id,
              question.question,
              selectedAnswer,
              question.answer,
              question.explanation,
              '待分析'
            ]);
          }
        });
      }

      res.json({
        success: true,
        isCorrect,
        correctAnswer: question.answer,
        explanation: question.explanation,
        cardId: question.card_id,
        unit: question.unit,
        dimension: question.dimension
      });
    });
  });
});

// 提交整套练习
app.post('/api/quiz/submit', (req, res) => {
  const { userId, unit, mode, answers } = req.body;

  if (!userId || !answers || !answers.length) {
    return res.status(400).json({ error: '缺少必要参数' });
  }

  // 获取所有相关题目
  const questionIds = answers.map(a => a.questionId);
  const placeholders = questionIds.map(() => '?').join(',');

  db.all(`SELECT * FROM questions WHERE id IN (${placeholders})`, questionIds, (err, questions) => {
    if (err) return res.status(500).json({ error: err.message });

    const questionMap = {};
    questions.forEach(q => questionMap[q.id] = q);

    let score = 0;
    const dimensionStats = {};
    const wrongQuestions = [];
    const attemptPromises = [];

    answers.forEach(answer => {
      const question = questionMap[answer.questionId];
      if (!question) return;

      const isCorrect = answer.selectedAnswer === question.answer;
      if (isCorrect) score++;

      // 统计维度
      if (!dimensionStats[question.dimension]) {
        dimensionStats[question.dimension] = { ok: 0, total: 0 };
      }
      dimensionStats[question.dimension].total++;
      if (isCorrect) dimensionStats[question.dimension].ok++;

      // 收集错题
      if (!isCorrect) {
        wrongQuestions.push({
          questionId: question.id,
          cardId: question.card_id,
          question: question.question,
          selected: answer.selectedAnswer,
          correct: question.answer,
          explanation: question.explanation,
          unit: question.unit,
          dimension: question.dimension
        });
      }
    });

    // 保存练习结果
    const resultId = 'qr_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6);
    db.run(`
      INSERT INTO quiz_results
      (id, user_id, unit, mode, score, total, dimension_stats)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [resultId, userId, unit, mode || 'unit', score, answers.length, JSON.stringify(dimensionStats)], (err) => {
      if (err) return res.status(500).json({ error: err.message });

      // 保存错题
      wrongQuestions.forEach(wq => {
        db.get('SELECT id FROM wrong_questions WHERE user_id = ? AND question_id = ?', [userId, wq.questionId], (err, existing) => {
          if (!existing) {
            db.run(`
              INSERT INTO wrong_questions
              (id, user_id, question_id, card_id, question, selected_answer, correct_answer, explanation, error_type)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            `, [
              'wq_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
              userId,
              wq.questionId,
              wq.cardId,
              wq.question,
              wq.selected,
              wq.correct,
              wq.explanation,
              '待分析'
            ]);
          }
        });
      });

      // 记录学习事件
      db.run(`
        INSERT INTO learning_events (id, user_id, type, target_id, unit, result, data, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        'evt_' + Date.now(),
        userId,
        'quiz_submit',
        resultId,
        unit,
        `${score}/${answers.length}`,
        JSON.stringify({ mode, dimensionStats }),
        new Date().toISOString()
      ]);

      res.json({
        success: true,
        resultId,
        score,
        total: answers.length,
        dimensionStats,
        wrongQuestions,
        message: `得分: ${score}/${answers.length} (${Math.round(score / answers.length * 100)}%)`
      });
    });
  });
});

// ==================== 学生画像 API ====================

// 获取学生学习统计数据
app.get('/api/student/:userId/profile', (req, res) => {
  const { userId } = req.params;

  db.parallelize(() => {
    const result = {};

    // 1. 练习统计
    db.get(`
      SELECT
        COUNT(*) as total_quizzes,
        AVG(score * 100.0 / total) as avg_score,
        SUM(score) as total_correct,
        SUM(total) as total_questions,
        MAX(created_at) as last_quiz
      FROM quiz_results
      WHERE user_id = ?
    `, [userId], (err, row) => {
      result.quizStats = row || { total_quizzes: 0, avg_score: 0, total_correct: 0, total_questions: 0 };
    });

    // 2. 维度掌握度（雷达图数据）
    db.all(`
      SELECT
        dimension,
        COUNT(*) as total,
        SUM(is_correct) as correct,
        ROUND(SUM(is_correct) * 100.0 / COUNT(*), 1) as rate
      FROM quiz_attempts
      WHERE user_id = ?
      GROUP BY dimension
      ORDER BY rate DESC
    `, [userId], (err, rows) => {
      result.dimensionMastery = rows || [];
    });

    // 3. 单元掌握度
    db.all(`
      SELECT
        unit,
        COUNT(*) as total,
        SUM(is_correct) as correct,
        ROUND(SUM(is_correct) * 100.0 / COUNT(*), 1) as rate
      FROM quiz_attempts
      WHERE user_id = ?
      GROUP BY unit
      ORDER BY rate ASC
    `, [userId], (err, rows) => {
      result.unitMastery = rows || [];
    });

    // 4. 错题统计
    db.all(`
      SELECT
        card_id,
        COUNT(*) as wrong_count,
        question
      FROM wrong_questions
      WHERE user_id = ?
      GROUP BY card_id
      ORDER BY wrong_count DESC
      LIMIT 5
    `, [userId], (err, rows) => {
      result.weakPoints = rows || [];
    });

    // 5. 学习时间线（最近10次练习）
    db.all(`
      SELECT
        unit,
        score,
        total,
        ROUND(score * 100.0 / total, 1) as rate,
        created_at
      FROM quiz_results
      WHERE user_id = ?
      ORDER BY created_at DESC
      LIMIT 10
    `, [userId], (err, rows) => {
      result.recentQuizzes = rows || [];
    });

    // 6. AI 提问统计
    db.get(`
      SELECT
        COUNT(*) as total_questions,
        COUNT(DISTINCT DATE(created_at)) as active_days
      FROM ai_discussions
      WHERE user_id = ?
    `, [userId], (err, row) => {
      result.aiStats = row || { total_questions: 0, active_days: 0 };
    });

    // 等待所有查询完成
    setTimeout(() => {
      res.json({ success: true, data: result });
    }, 150);
  });
});

// ==================== 教师端 API ====================

// 获取班级学生列表
app.get('/api/teacher/class/:className/students', (req, res) => {
  const { className } = req.params;
  db.all('SELECT id, username, nickname, grade, class, created_at, last_login FROM users WHERE class = ? AND role = "student"', [className], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, students: rows });
  });
});

// 获取班级学情概览
app.get('/api/teacher/class/:className/stats', (req, res) => {
  const { className } = req.params;

  db.all(`
    SELECT
      u.id, u.nickname,
      COUNT(DISTINCT qr.id) as quiz_count,
      ROUND(AVG(qr.score * 100.0 / qr.total), 1) as avg_score,
      COUNT(DISTINCT lc.card_id) as cards_learned,
      COUNT(DISTINCT b.badge_id) as badge_count,
      COUNT(DISTINCT wq.id) as wrong_count,
      MAX(qr.created_at) as last_quiz
    FROM users u
    LEFT JOIN quiz_results qr ON u.id = qr.user_id
    LEFT JOIN learned_cards lc ON u.id = lc.user_id
    LEFT JOIN badges b ON u.id = b.user_id
    LEFT JOIN wrong_questions wq ON u.id = wq.user_id
    WHERE u.class = ? AND u.role = 'student'
    GROUP BY u.id, u.nickname
  `, [className], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });

    // 计算班级整体统计
    const totalStudents = rows.length;
    const avgClassScore = rows.reduce((sum, r) => sum + (r.avg_score || 0), 0) / totalStudents;
    const avgQuizCount = rows.reduce((sum, r) => sum + (r.quiz_count || 0), 0) / totalStudents;

    res.json({
      success: true,
      class: className,
      totalStudents,
      avgClassScore: Math.round(avgClassScore),
      avgQuizCount: Math.round(avgQuizCount * 10) / 10,
      studentStats: rows
    });
  });
});

// 获取班级知识点薄弱排行
app.get('/api/teacher/class/:className/weak-points', (req, res) => {
  const { className } = req.params;
  db.all(`
    SELECT
      wq.card_id,
      COUNT(*) as wrong_count,
      GROUP_CONCAT(DISTINCT u.nickname) as students
    FROM wrong_questions wq
    JOIN users u ON wq.user_id = u.id
    WHERE u.class = ? AND u.role = 'student'
    GROUP BY wq.card_id
    ORDER BY wrong_count DESC
    LIMIT 20
  `, [className], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, weakPoints: rows });
  });
});

// 获取单个学生详情
app.get('/api/teacher/student/:studentId', (req, res) => {
  const { studentId } = req.params;

  db.parallelize(() => {
    const result = {};

    // 学生基本信息
    db.get('SELECT id, username, nickname, grade, class, created_at, last_login FROM users WHERE id = ?', [studentId], (err, row) => {
      result.student = row;
    });

    // 练习历史
    db.all('SELECT * FROM quiz_results WHERE user_id = ? ORDER BY created_at DESC LIMIT 20', [studentId], (err, rows) => {
      result.quizHistory = rows;
    });

    // 错题本
    db.all('SELECT * FROM wrong_questions WHERE user_id = ? ORDER BY created_at DESC LIMIT 30', [studentId], (err, rows) => {
      result.wrongQuestions = rows;
    });

    // 已学卡片
    db.all('SELECT DISTINCT card_id FROM learned_cards WHERE user_id = ?', [studentId], (err, rows) => {
      result.learnedCards = rows.map(r => r.card_id);
    });

    // 徽章
    db.all('SELECT DISTINCT badge_id FROM badges WHERE user_id = ?', [studentId], (err, rows) => {
      result.badges = rows.map(r => r.badge_id);
    });

    setTimeout(() => {
      res.json({ success: true, ...result });
    }, 150);
  });
});

// 获取所有班级列表
app.get('/api/teacher/classes', (req, res) => {
  db.all('SELECT DISTINCT class as name, COUNT(*) as student_count FROM users WHERE role = "student" GROUP BY class', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, classes: rows });
  });
});

// 获取班级学情概览
app.get('/api/teacher/class/:className/stats', (req, res) => {
  const { className } = req.params;

  db.all(`
    SELECT
      u.id, u.nickname,
      COUNT(DISTINCT qr.id) as quiz_count,
      AVG(qr.score * 100.0 / qr.total) as avg_score,
      COUNT(DISTINCT lc.card_id) as cards_learned,
      COUNT(DISTINCT wq.id) as wrong_count,
      COUNT(DISTINCT b.badge_id) as badge_count
    FROM users u
    LEFT JOIN quiz_results qr ON u.id = qr.user_id
    LEFT JOIN learned_cards lc ON u.id = lc.user_id
    LEFT JOIN wrong_questions wq ON u.id = wq.user_id
    LEFT JOIN badges b ON u.id = b.user_id
    WHERE u.class = ? AND u.role = 'student'
    GROUP BY u.id
  `, [className], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// 获取班级知识点薄弱统计
app.get('/api/teacher/class/:className/weak-points', (req, res) => {
  const { className } = req.params;
  db.all(`
    SELECT
      wq.card_id,
      COUNT(*) as wrong_count,
      GROUP_CONCAT(DISTINCT u.nickname) as students
    FROM wrong_questions wq
    JOIN users u ON wq.user_id = u.id
    WHERE u.class = ?
    GROUP BY wq.card_id
    ORDER BY wrong_count DESC
    LIMIT 20
  `, [className], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// ==================== AI 讨论记录 API ====================

// 记录学习事件
app.post('/api/event', (req, res) => {
  const { type, userId, username, data } = req.body;

  if (!type) {
    return res.status(400).json({ error: '缺少事件类型' });
  }

  const eventId = 'evt_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6);

  db.run(`
    INSERT INTO learning_events (id, user_id, type, target_id, unit, dimension, result, data, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    eventId,
    userId || 'anonymous',
    type,
    data?.targetId || null,
    data?.unit || null,
    data?.dimension || null,
    data?.result || null,
    JSON.stringify(data || {}),
    new Date().toISOString()
  ], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, eventId, message: '事件已记录' });
  });
});

// 保存 AI 对话记录
app.post('/api/ai/discussion', (req, res) => {
  const { userId, question, answer, durationSeconds, cardIds, units, startedAt } = req.body;

  if (!userId || !question) {
    return res.status(400).json({ error: '缺少必要参数' });
  }

  const discussionId = 'ai_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6);

  db.run(`
    INSERT INTO ai_discussions
    (id, user_id, question, answer, duration_seconds, card_ids, units, started_at, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    discussionId,
    userId,
    question,
    answer || '',
    durationSeconds || 0,
    JSON.stringify(cardIds || []),
    JSON.stringify(units || []),
    startedAt || new Date().toISOString(),
    new Date().toISOString()
  ], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, discussionId, message: '对话已保存' });
  });
});

// 获取用户 AI 提问统计
app.get('/api/ai/:userId/stats', (req, res) => {
  const { userId } = req.params;
  db.get(`
    SELECT
      COUNT(*) as total_questions,
      COUNT(DISTINCT DATE(created_at)) as active_days,
      SUM(duration_seconds) as total_duration
    FROM ai_discussions
    WHERE user_id = ?
  `, [userId], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, stats: row });
  });
});

// AI 智能问答接口（内置知识库）- 使用 JSON 彻底避免 UTF-8 乱码
app.post('/api/chat', express.json(), (req, res) => {
  const { question } = req.body;
  if (!question) {
    return res.status(400).json({ error: '问题不能为空' });
  }

  // 强制 UTF-8 编码的 JSON 响应，100% 不会出现乱码
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache');

  // 简单的知识库匹配
  const q = String(question).toLowerCase();
  let answer = '';

  if (q.includes('dns') || q.includes('域名') || q.includes('ip')) {
    answer = `**DNS（域名系统）** 和 **IP 地址** 的关系可以这样理解：

**IP 地址** 就像是网络世界中的"门牌号码"，比如 \`192.168.1.1\`，它用来定位网络中的设备。

**域名** 就像是"人名"，比如 \`baidu.com\`，方便人记忆和输入。

**DNS** 就像是"电话簿"，负责把域名翻译成对应的 IP 地址。

**为什么需要 DNS？**
- 域名好记，但计算机只认识 IP 地址
- 网站的 IP 可能会变，但域名可以不变
- 一个域名可以对应多个 IP（负载均衡）

**简单的访问过程：**
1. 你输入 \`baidu.com\`
2. 浏览器问 DNS：baidu.com 的 IP 是什么？
3. DNS 返回 IP 地址：\`220.181.38.148\`
4. 浏览器用这个 IP 去连接百度服务器

可以说，**DNS 是互联网的地址簿！** 📒`;
  } else if (q.includes('https') || q.includes('安全') || q.includes('加密')) {
    answer = `**HTTPS 为什么更安全？** 🔒

HTTPS = HTTP + SSL/TLS（加密层）

**三个关键的安全保障：**

1. **加密传输** 📦
   - 数据在传输过程中被加密
   - 即使被截获，也看不懂内容
   - 保护你的密码、聊天记录等敏感信息

2. **身份验证** ✅
   - 网站需要申请数字证书
   - 证书由可信机构颁发
   - 确保你连接的是真网站，不是钓鱼网站

3. **数据完整性** 🛡️
   - 数据在传输中不能被篡改
   - 如果被改了，浏览器会检测到并警告

**地址栏的小锁图标就是 HTTPS 在工作！**

⚠️ 注意：HTTPS 保护传输过程，但不能保证网站本身是好人。遇到可疑网站还是要保持警惕！`;
  } else if (q.includes('html') || q.includes('css') || q.includes('网页')) {
    answer = `**HTML 和 CSS 的分工** 🏗️ 🎨

可以用"盖房子"来理解：

**HTML = 结构和骨架** 🏗️
- 定义哪里是标题、哪里是段落
- 哪里放图片、哪里放链接
- 相当于房子的梁柱、墙体、门窗
- 例子：\`<h1>\` \`<p>\` \`<img>\` \`<a>\`

**CSS = 样式和装修** 🎨
- 定义颜色、字体、间距
- 控制布局、大小、位置
- 相当于房子的油漆、壁纸、家具摆放
- 例子：\`color: blue\` \`font-size: 16px\`

**为什么要分开？**
1. **职责清晰**：结构归结构，样式归样式
2. **易于维护**：改装修不用拆房子
3. **复用性好**：一套样式可以用在多个页面
4. **适配灵活**：手机和电脑可以用不同样式

**最佳实践：**
- HTML 只关注内容结构
- CSS 完全负责外观表现
- 不要在 HTML 里写样式（不做"毛坯房里刷油漆"）`;
  } else if (q.includes('路由器') || q.includes('局域网') || q.includes('wifi')) {
    answer = `**路由器和局域网** 📡

**路由器是什么？**
路由器是网络的"交通警察"：
- 连接不同的网络（家里的设备 ↔ 互联网）
- 根据 IP 地址转发数据包
- 提供 Wi-Fi 让手机、电脑无线上网

**局域网（LAN）是什么？**
局域网是小范围内的网络：
- 比如家里、教室、办公室
- 设备之间可以直接通信
- 共享打印机、文件等资源

**一个典型的家庭网络：**
\`\`\`
手机 → → → → → → → → → → → → → → → → → → → → → → →
          ↓
电脑 → → Wi-Fi（路由器）→ 光猫 → 互联网
          ↓
平板 → → → → → → → → → → → → → → → → → → → → → → →
\`\`\`

**路由器的主要工作：**
1. 给家里的设备分配内网 IP（如 192.168.1.x）
2. 把内网请求转发到互联网
3. 把外网响应转回给正确的设备
4. 提供防火墙保护

**局域网的特点：**
- 范围小（几十米到几百米）
- 速度快
- 相对安全
- 可以不连互联网独立使用`;
  } else if (q.includes('第一单元') || q.includes('互联网基础')) {
    answer = `**第一单元：探寻互联网新世界** 🌐

**核心概念：**

1. **互联网** = 许许多多网络互相连接形成的全球性网络
   - 不是某一台电脑，也不是某一个网站
   - 是"网络的网络"

2. **万维网（WWW）** = 互联网中的一种服务
   - 通过超链接把网页连起来
   - 只是互联网众多应用中的一个

3. **浏览器** = 访问网页的工具
   - 向服务器发请求
   - 把 HTML/CSS 渲染成可见的页面

**互联网的特点：**
- 🌍 全球性：连得上就能互通
- 📦 分组交换：数据拆成小包传输
- 🤝 开放标准：大家都按协议来
- 🔄 分布式：没有单一的控制中心

**学习建议：**
- 多观察日常上网的过程
- 想想每一步都发生了什么
- 把概念和生活中的例子联系起来`;
  } else if (q.includes('第二单元') || q.includes('网络协议')) {
    answer = `**第二单元：直播网络我来建** 📡

**核心概念：**

1. **TCP/IP 协议栈** = 网络通信的"交通规则"
   - 分层设计，每层负责不同的工作
   - 就像寄快递：打包 → 写地址 → 运输 → 签收

2. **IP 地址** = 网络中的"门牌号码"
   - 公网 IP：互联网上唯一标识
   - 私网 IP：局域网内使用（192.168.x.x）

3. **DNS** = 互联网的"电话簿"
   - 域名 → IP 地址的翻译

4. **路由器** = 网络的"十字路口交警"
   - 连接不同网络
   - 根据地址转发数据包

**建一个简单的直播网络：**
1. 用路由器把电脑连起来（局域网）
2. 给每台电脑设 IP 地址
3. 一台电脑开直播服务
4. 其他电脑用 IP 地址访问

**协议分层的好处：**
- 每层专注自己的事
- 出问题好排查
- 可以单独升级某一层`;
  } else {
    answer = `这是一个很好的问题！让我来帮你梳理一下：

**关于"${question}"**

这是一个很有价值的问题。在学习信息技术时，建议你：

1. **回到课本** 📖 - 先看看相关章节的基础知识
2. **联系生活** 💡 - 想想生活中哪些地方用到了这些概念
3. **动手实践** 🔧 - 能操作的就试一试，印象更深

**可以进一步说明：**
- 你是在做练习时遇到的吗？
- 具体哪个概念不太懂？
- 想要我举生活中的例子吗？

这样我可以给出更有针对性的解答！ 😊

💡 **提示**：可以问我具体的知识点，比如"DNS 是什么"、"HTTPS 为什么安全"、"HTML 和 CSS 有什么区别"等等。`;
  }

  // 用 JSON 返回，浏览器会自动正确处理 UTF-8 编码，彻底杜绝乱码
  res.json({ answer });
});

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`
🚀 小网探险屋后端服务器已启动
📡 服务器地址: http://localhost:${PORT}
📚 API 文档:
   POST /api/register          - 用户注册
   POST /api/login             - 用户登录
   POST /api/sync/events       - 同步学习事件
   POST /api/sync/quiz         - 同步练习结果
   POST /api/sync/wrongs       - 同步错题本
   POST /api/sync/cards        - 同步已学卡片
   POST /api/sync/badges       - 同步徽章
   GET  /api/user/:id/data     - 获取用户学习数据
   GET  /api/health            - 健康检查
  `);
});
