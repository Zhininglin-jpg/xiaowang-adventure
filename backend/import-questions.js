/**
 * 题目导入脚本
 * 从前端 data.js 读取题目数据，导入到 SQLite 数据库
 */

const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, 'database.db');
const db = new sqlite3.Database(dbPath);

// 读取前端 data.js 中的题目数据
// 这里我们直接定义题目数据（从 data.js 复制）
const quizData = [
  // 第一单元 走进互联网
  {
    id: 1,
    unit: '第一单元 走进互联网',
    dimension: '基础知识',
    question: '互联网的核心功能是实现什么？',
    options: ['文件下载', '资源共享和信息传递', '在线游戏', '视频播放'],
    answer: 1,
    explanation: '互联网的核心功能是实现资源共享和信息传递，这是互联网最基本的价值所在。',
    cardId: 'internet',
    page: 5
  },
  {
    id: 2,
    unit: '第一单元 走进互联网',
    dimension: '基础知识',
    question: '以下哪项不是互联网的特点？',
    options: ['全球性', '开放性', '低成本', '完全安全'],
    answer: 3,
    explanation: '互联网具有全球性、开放性、低成本等特点，但并不是完全安全的，存在各种安全风险。',
    cardId: 'internet',
    page: 6
  },
  {
    id: 3,
    unit: '第一单元 走进互联网',
    dimension: '网络协议',
    question: 'TCP/IP 协议共有几层？',
    options: ['3层', '4层', '5层', '7层'],
    answer: 1,
    explanation: 'TCP/IP 协议分为4层：网络接口层、网络层、传输层、应用层。',
    cardId: 'tcpip',
    page: 8
  },
  // 第二单元 探索网络协议
  {
    id: 4,
    unit: '第二单元 探索网络协议',
    dimension: '网络协议',
    question: 'HTTP 协议默认使用哪个端口？',
    options: ['21', '80', '443', '8080'],
    answer: 1,
    explanation: 'HTTP 协议默认使用 80 端口，HTTPS 使用 443 端口，FTP 使用 21 端口。',
    cardId: 'http',
    page: 15
  },
  {
    id: 5,
    unit: '第二单元 探索网络协议',
    dimension: '网络协议',
    question: 'DNS 的主要作用是什么？',
    options: ['加密数据', '域名解析', '文件传输', '邮件发送'],
    answer: 1,
    explanation: 'DNS（域名系统）的主要作用是将域名解析为对应的 IP 地址。',
    cardId: 'dns',
    page: 18
  },
  {
    id: 6,
    unit: '第二单元 探索网络协议',
    dimension: '网络协议',
    question: '在 TCP 三次握手中，第一次握手发送的标志位是？',
    options: ['ACK', 'SYN', 'FIN', 'PSH'],
    answer: 1,
    explanation: 'TCP 三次握手：客户端发送 SYN，服务器返回 SYN+ACK，客户端发送 ACK。',
    cardId: 'tcp',
    page: 20
  },
  // 第三单元 网络安全
  {
    id: 7,
    unit: '第三单元 网络安全',
    dimension: '安全意识',
    question: '以下哪种密码最安全？',
    options: ['123456', 'password', 'Qwe123!@#', 'abcdefg'],
    answer: 2,
    explanation: '强密码应包含大小写字母、数字和特殊字符，长度足够。',
    cardId: 'password',
    page: 25
  },
  {
    id: 8,
    unit: '第三单元 网络安全',
    dimension: '安全意识',
    question: '收到中奖短信，要求点击链接领奖，应该怎么做？',
    options: ['立即点击', '转发给朋友', '不点击，确认来源', '回复短信'],
    answer: 2,
    explanation: '不明链接可能是钓鱼网站或包含恶意软件，应该谨慎确认来源后再决定。',
    cardId: 'phishing',
    page: 28
  },
  {
    id: 9,
    unit: '第三单元 网络安全',
    dimension: '安全意识',
    question: 'HTTPS 相比 HTTP 主要增加了什么？',
    options: ['速度更快', '加密传输', '支持更大文件', '兼容性更好'],
    answer: 1,
    explanation: 'HTTPS 通过 SSL/TLS 加密传输数据，比 HTTP 更安全。',
    cardId: 'https',
    page: 30
  },
  // 第四单元 网页制作基础
  {
    id: 10,
    unit: '第四单元 网页制作基础',
    dimension: '应用能力',
    question: 'HTML 的全称是什么？',
    options: ['高级文本标记语言', '超文本标记语言', '超文本传输语言', '主页制作语言'],
    answer: 1,
    explanation: 'HTML 的全称是 HyperText Markup Language，即超文本标记语言。',
    cardId: 'html',
    page: 35
  },
  {
    id: 11,
    unit: '第四单元 网页制作基础',
    dimension: '应用能力',
    question: '以下哪个是正确的 HTML 标签写法？',
    options: ['<p>内容<p>', '<p>内容</p>', '</p>内容<p>', 'P内容/P'],
    answer: 1,
    explanation: 'HTML 标签通常是成对出现的，开始标签和结束标签包裹内容。',
    cardId: 'html',
    page: 36
  },
  {
    id: 12,
    unit: '第四单元 网页制作基础',
    dimension: '应用能力',
    question: 'CSS 的主要作用是什么？',
    options: ['定义网页结构', '设置网页样式', '实现网页交互', '存储网页数据'],
    answer: 1,
    explanation: 'CSS（层叠样式表）主要用于设置网页的样式，如颜色、字体、布局等。',
    cardId: 'css',
    page: 38
  },
  // 第五单元 数字素养
  {
    id: 13,
    unit: '第五单元 数字素养',
    dimension: '综合判断',
    question: '在网上看到新闻，首先应该做什么？',
    options: ['立即转发', '核实信息来源', '发表评论', '收藏'],
    answer: 1,
    explanation: '面对网络信息，首先要核实信息来源，辨别信息的真伪。',
    cardId: 'media-literacy',
    page: 45
  },
  {
    id: 14,
    unit: '第五单元 数字素养',
    dimension: '综合判断',
    question: '关于个人信息保护，以下做法正确的是？',
    options: ['随意填写个人信息', '在公共电脑保存密码', '定期修改密码', '把密码告诉朋友'],
    answer: 2,
    explanation: '定期修改密码是保护个人信息安全的好习惯。',
    cardId: 'privacy',
    page: 48
  },
  {
    id: 15,
    unit: '第五单元 数字素养',
    dimension: '综合判断',
    question: '使用公共 WiFi 时，以下哪种做法是安全的？',
    options: ['直接连接使用', '不进行敏感操作（如网银）', '分享个人照片', '登录各种账号'],
    answer: 1,
    explanation: '公共 WiFi 可能存在安全风险，避免在上面进行敏感操作。',
    cardId: 'public-wifi',
    page: 50
  }
];

// 导入题目
function importQuestions() {
  console.log('开始导入题目...');
  console.log(`共 ${quizData.length} 道题目`);

  db.serialize(() => {
    // 清空旧数据
    db.run('DELETE FROM questions', (err) => {
      if (err) {
        console.error('清空旧数据失败:', err.message);
      } else {
        console.log('已清空旧题目数据');
      }
    });

    const stmt = db.prepare(`
      INSERT OR REPLACE INTO questions
      (id, unit, dimension, question, options, answer, explanation, card_id, page)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    let imported = 0;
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
        q.page
      );
      imported++;
      console.log(`导入: #${q.id} ${q.question.substring(0, 30)}...`);
    });

    stmt.finalize((err) => {
      if (err) {
        console.error('导入失败:', err.message);
      } else {
        console.log(`✅ 成功导入 ${imported} 道题目！`);
      }
      db.close();
    });
  });
}

importQuestions();
