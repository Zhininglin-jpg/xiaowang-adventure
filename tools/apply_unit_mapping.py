# -*- coding: utf-8 -*-
from pathlib import Path

p = Path(r'C:/Users/lzz/Desktop/网页设计/网页设计/frontend/js/data.js')
text = p.read_text(encoding='utf-8')
marker = '\n// 六单元整本书体系统一映射'
if marker in text:
    text = text[:text.index(marker)]

block = '''

// 六单元整本书体系统一映射
const bookUnitMap = {
  u1: { unit: '第一单元 探寻互联网新世界', short: '第一单元', goal: '认识互联网的发展过程、应用新特征和社会影响，理解互联网是学习、生活和社会创新的重要基础设施。' },
  u2: { unit: '第二单元 直播网络我来建', short: '第二单元', goal: '理解网络通信、编码、协议、IP 地址、域名、DNS、路由和局域网，能说清网络连接与数据传输的基本过程。' },
  u3: { unit: '第三单元 便捷的互联网服务', short: '第三单元', goal: '认识文件传送、电子邮件、万维网、HTTP/HTTPS、网络搜索和网络实验，理解互联网服务如何工作。' },
  u4: { unit: '第四单元 校园活动线上展', short: '第四单元', goal: '掌握 HTML、标签、图片、超链接、CSS、网页布局、Markdown、协同制作和网站发布的基础方法。' },
  u5: { unit: '第五单元 互联网创新应用', short: '第五单元', goal: '理解移动互联、在线学习、在线生活、在线交流、云计算、云存储、短视频和智能工具等创新应用。' },
  u6: { unit: '第六单元 共同守护互联网', short: '第六单元', goal: '建立个人信息保护、数字版权、网络安全、网络谣言判断、网络文明和自主可控意识。' }
};

const cardUnitMap = {
  internet: 'u1',
  www: 'u3', browser: 'u3', url: 'u3', 'server-client': 'u3', 'search-engine': 'u3', 'keyword-search': 'u3', http: 'u3', https: 'u3',
  tcpip: 'u2', 'protocol-layer': 'u2', osi: 'u2', ip: 'u2', 'public-private-ip': 'u2', domain: 'u2', dns: 'u2', packet: 'u2', router: 'u2', lan: 'u2', wifi: 'u2',
  html: 'u4', tag: 'u4', 'heading-paragraph': 'u4', 'image-media': 'u4', link: 'u4', css: 'u4', selector: 'u4', 'web-layout': 'u4', markdown: 'u4', collaboration: 'u4',
  'cloud-storage': 'u5', 'cloud-computing': 'u5', 'data-backup': 'u5', 'sharing-permission': 'u5', 'internet-plus': 'u5', 'smart-transport': 'u5', 'online-learning': 'u5', ai: 'u5', 'algorithm-recommend': 'u5',
  'data-info': 'u6', 'digital-footprint': 'u6', 'personal-info': 'u6', 'info-leak': 'u6', password: 'u6', 'verification-code': 'u6', malware: 'u6', firewall: 'u6', phishing: 'u6', 'digital-copyright': 'u6', 'network-rumor': 'u6', cyberbullying: 'u6', 'digital-citizenship': 'u6', 'ai-privacy': 'u6', 'reliable-source': 'u6'
};

const unitCardIds = {
  u1: ['internet', 'internet-plus', 'smart-transport'],
  u2: ['tcpip', 'protocol-layer', 'osi', 'ip', 'public-private-ip', 'domain', 'dns', 'packet', 'router', 'lan', 'wifi'],
  u3: ['www', 'browser', 'url', 'server-client', 'http', 'https', 'search-engine', 'keyword-search', 'packet'],
  u4: ['html', 'tag', 'heading-paragraph', 'image-media', 'link', 'css', 'selector', 'web-layout', 'markdown', 'collaboration'],
  u5: ['online-learning', 'cloud-storage', 'cloud-computing', 'data-backup', 'sharing-permission', 'internet-plus', 'smart-transport', 'ai', 'algorithm-recommend'],
  u6: ['personal-info', 'info-leak', 'password', 'verification-code', 'malware', 'firewall', 'phishing', 'digital-copyright', 'network-rumor', 'cyberbullying', 'digital-citizenship', 'digital-footprint', 'ai-privacy', 'data-info', 'reliable-source']
};

function unitNameByKey(key) {
  return bookUnitMap[key]?.unit || '综合应用';
}

function unitKeyForCard(cardId) {
  return cardUnitMap[cardId] || 'u1';
}

knowledgeCards.forEach(card => {
  const key = unitKeyForCard(card.id);
  card.bookUnitKey = key;
  card.bookUnit = unitNameByKey(key);
  card.originalCategory = card.originalCategory || card.category;
  card.category = card.bookUnit;
});

quizData.forEach(question => {
  const key = unitKeyForCard(question.cardId);
  question.bookUnitKey = key;
  question.unit = unitNameByKey(key);
});

unitLearningGoals.length = 0;
Object.entries(bookUnitMap).forEach(([key, value]) => {
  unitLearningGoals.push({ unit: value.unit, goal: value.goal, cardIds: unitCardIds[key] });
});

difficultyAnalysisData.length = 0;
difficultyAnalysisData.push(
  {
    unit: unitNameByKey('u1'),
    title: '互联网发展、应用特征与社会影响',
    keyPoints: ['互联网是连接信息、服务、设备和人的基础设施。', '互联网发展依靠协议标准、网络结构和应用创新。', '互联网改变学习、生活、文化传播和行业服务方式。'],
    difficultPoints: ['容易把互联网理解成某个 App 或某个网站。', '容易只看到便利，忽视信息判断、隐私和责任问题。'],
    commonMistakes: ['把互联网等同于万维网或浏览器。', '认为网上信息越多人转发就越可靠。'],
    breakthroughs: ['用生活场景理解互联网：在线学习、导航、网购、视频会议都依托网络连接。', '从“技术创新—应用变化—社会影响”三个层次梳理本单元。'],
    cardIds: unitCardIds.u1,
    quizIds: quizData.filter(q => q.bookUnitKey === 'u1').map(q => q.id)
  },
  {
    unit: unitNameByKey('u2'),
    title: '网络通信、IP、域名、DNS 与路由',
    keyPoints: ['协议是网络通信要共同遵守的规则。', 'IP 地址用于网络定位，域名方便人记忆，DNS 负责把域名解析为 IP。', '路由器根据地址转发数据，局域网和无线网络是常见连接环境。'],
    difficultPoints: ['IP、域名、DNS、URL 都和“网址访问”有关，容易混淆。', 'TCP/IP 分层和数据包传输比较抽象。'],
    commonMistakes: ['把域名当成 IP 地址。', '把路由器只理解成 Wi-Fi 名称。', '认为局域网就是互联网。'],
    breakthroughs: ['用“人名—通讯录—门牌号”理解域名、DNS 和 IP。', '用“输入网址 → DNS 解析 → 找到 IP → 路由转发 → 服务器响应”串起网络访问流程。'],
    cardIds: unitCardIds.u2,
    quizIds: quizData.filter(q => q.bookUnitKey === 'u2').map(q => q.id)
  },
  {
    unit: unitNameByKey('u3'),
    title: '万维网、HTTP/HTTPS、搜索与网络实验',
    keyPoints: ['万维网是互联网中的一种网页信息服务。', '浏览器和服务器通过请求—响应方式交换网页资源。', 'HTTPS 在 HTTP 基础上加入加密和身份确认，网络搜索需要判断来源可靠性。'],
    difficultPoints: ['容易把互联网和万维网画等号。', '容易认为 HTTPS 有小锁就绝对安全。'],
    commonMistakes: ['把浏览器当成搜索引擎。', '只看搜索结果排名，不核对来源和证据。'],
    breakthroughs: ['用“浏览器 → URL → HTTP/HTTPS → 服务器”理解网页访问。', '把搜索理解为“收集网页—建立索引—匹配关键词—排序展示”。'],
    cardIds: unitCardIds.u3,
    quizIds: quizData.filter(q => q.bookUnitKey === 'u3').map(q => q.id)
  },
  {
    unit: unitNameByKey('u4'),
    title: 'HTML、CSS、协同制作与网站发布',
    keyPoints: ['HTML 用标签描述网页结构，CSS 控制网页外观样式。', '图片、链接和样式文件都需要正确路径。', '多人协同制作网站需要分工、版本意识和版权意识。'],
    difficultPoints: ['容易把结构和样式混在一起。', '路径错误、标签未闭合、选择器写错都会导致页面异常。'],
    commonMistakes: ['把 HTML 当成美化网页的主要工具。', '链接文字不清楚，图片路径写错。', '随意使用网上素材而不考虑版权。'],
    breakthroughs: ['用“骨架和衣服”理解 HTML 与 CSS。', '按“主题规划—结构编写—样式美化—测试修改—发布展示”理解网站制作流程。'],
    cardIds: unitCardIds.u4,
    quizIds: quizData.filter(q => q.bookUnitKey === 'u4').map(q => q.id)
  },
  {
    unit: unitNameByKey('u5'),
    title: '移动互联、在线学习、云服务与智能工具',
    keyPoints: ['互联网创新改变学习、生活、交流和表达方式。', '云存储、云计算和云备份依托远程服务器提供服务。', '智能工具和算法推荐能辅助学习，但需要核对和保护隐私。'],
    difficultPoints: ['容易把“云”理解成抽象概念，不知道背后是服务器。', '容易只看到在线服务便利，忽视权限、备份和数字足迹。'],
    commonMistakes: ['认为文件上传云端就绝对安全。', '只收藏在线资料但不真正理解练习。', '把智能工具回答当标准答案。'],
    breakthroughs: ['用网盘、在线文档、在线课堂和推荐系统理解互联网创新应用。', '从“便利—数据—权限—责任”四个角度分析在线服务。'],
    cardIds: unitCardIds.u5,
    quizIds: quizData.filter(q => q.bookUnitKey === 'u5').map(q => q.id)
  },
  {
    unit: unitNameByKey('u6'),
    title: '个人信息、数字版权、网络安全与网络文明',
    keyPoints: ['姓名、电话、地址、验证码、定位和照片都可能涉及个人信息。', '数字作品也受版权保护，不能随意复制传播。', '判断网络信息要看来源、证据和时间，网络表达要真实、友善、合法。'],
    difficultPoints: ['容易只关注密码，忽略验证码、定位、照片和快递单。', '容易认为网上能下载就可以随便用。', '容易被情绪化信息和大量转发影响判断。'],
    commonMistakes: ['把验证码当成普通数字告诉别人。', '看到 HTTPS 就完全放松警惕。', '未经核实转发消息或使用他人作品。'],
    breakthroughs: ['把安全方法分成“少泄露、强密码、慎点击、会核对、尊重版权”。', '用“来源—证据—时间—多方核对”判断网络信息。'],
    cardIds: unitCardIds.u6,
    quizIds: quizData.filter(q => q.bookUnitKey === 'u6').map(q => q.id)
  }
);

conceptGraphGroups.length = 0;
conceptGraphGroups.push(
  { title:'第一单元学习链', category: unitNameByKey('u1'), desc:'从互联网发展和应用特征理解互联网对社会生活的影响。', steps:[
    { cardId:'internet', relation:'支撑' }, { cardId:'internet-plus', relation:'带来' }, { cardId:'smart-transport', relation:'需要判断' }, { cardId:'reliable-source' }
  ] },
  { title:'第二单元地址通信链', category: unitNameByKey('u2'), desc:'把域名、DNS、IP、路由和数据包连成网络通信流程。', steps:[
    { cardId:'domain', relation:'交给' }, { cardId:'dns', relation:'解析为' }, { cardId:'ip', relation:'定位后经' }, { cardId:'router', relation:'转发' }, { cardId:'packet' }
  ] },
  { title:'第三单元网页服务链', category: unitNameByKey('u3'), desc:'说明浏览器如何访问万维网服务并理解 HTTP/HTTPS。', steps:[
    { cardId:'browser', relation:'输入' }, { cardId:'url', relation:'请求' }, { cardId:'http', relation:'升级为' }, { cardId:'https', relation:'访问' }, { cardId:'server-client' }
  ] },
  { title:'第四单元网页制作链', category: unitNameByKey('u4'), desc:'网页先有结构，再有样式、协作和发布。', steps:[
    { cardId:'html', relation:'由' }, { cardId:'tag', relation:'组织' }, { cardId:'link', relation:'连接资源并用' }, { cardId:'css', relation:'美化布局' }, { cardId:'web-layout' }
  ] },
  { title:'第五单元创新应用链', category: unitNameByKey('u5'), desc:'在线学习、云服务和智能工具共同体现互联网创新。', steps:[
    { cardId:'online-learning', relation:'依托' }, { cardId:'cloud-storage', relation:'和' }, { cardId:'cloud-computing', relation:'结合' }, { cardId:'ai', relation:'可能使用' }, { cardId:'algorithm-recommend' }
  ] },
  { title:'第六单元安全责任链', category: unitNameByKey('u6'), desc:'从个人信息保护到版权、谣言判断和网络文明。', steps:[
    { cardId:'personal-info', relation:'防止' }, { cardId:'info-leak', relation:'需要' }, { cardId:'password', relation:'保护' }, { cardId:'verification-code', relation:'并警惕' }, { cardId:'phishing', relation:'遵守' }, { cardId:'digital-citizenship' }
  ] }
);
'''

p.write_text(text + block, encoding='utf-8')
