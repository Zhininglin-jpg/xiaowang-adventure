/**
 * 完整题目导入脚本
 * 从前端 data.js 读取所有 85 道题目，导入到 SQLite 数据库
 */

const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'database.db');
const db = new sqlite3.Database(dbPath);

// 完整题目数据（从 data.js 复制，共 85 道）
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
  {id:20, unit:'综合应用', dimension:'综合应用', cardId:'url', page:'13', question:'一个完整 URL 中通常可能包含？', options:['协议、域名和路径','饭卡余额','鼠标型号','教室座位号'], answer:0, explanation:'URL 是资源地址，常包含协议、域名、路径等部分。'},
  {id:21, unit:'互联网应用', dimension:'网络原理', cardId:'internet-plus', page:'27', question:'“互联网+”更准确的理解是？', options:['把任何内容放到网上就行','互联网与传统行业结合，改变服务流程和体验','只是在网页上加一个加号','只能用于购物'], answer:1, explanation:'互联网+强调互联网与传统行业融合，带来新的服务方式和体验。'},
  {id:22, unit:'互联网应用', dimension:'网络原理', cardId:'smart-transport', page:'27', question:'导航软件根据实时路况推荐路线，体现了互联网在哪方面的应用？', options:['智慧交通','网页排版','强密码','域名解析'], answer:0, explanation:'导航利用定位、网络和数据分析提供路线建议，是智慧交通的典型应用。'},
  {id:23, unit:'网络协议', dimension:'网络原理', cardId:'protocol-layer', page:'39', question:'网络协议分层的主要好处是？', options:['让每一层分工合作，降低复杂度','让电脑不用联网','让密码更短','让网页只能显示文字'], answer:0, explanation:'分层让复杂通信任务拆成多个层次，每层专注自己的任务。'},
  {id:24, unit:'网络协议', dimension:'网络原理', cardId:'dns', page:'23', question:'输入域名访问网站时，DNS 主要负责什么？', options:['把域名转换成 IP 地址','给网页添加颜色','保存聊天记录','阻止所有病毒'], answer:0, explanation:'DNS 像网络地址簿，负责把便于记忆的域名解析为 IP 地址。'},
  {id:25, unit:'互联网基础', dimension:'网络原理', cardId:'server-client', page:'14', question:'浏览器访问网页时，浏览器和网站服务器通常是什么关系？', options:['浏览器是客户端，服务器提供资源','浏览器是服务器，网页是客户端','二者没有关系','服务器只负责显示图片'], answer:0, explanation:'浏览器作为客户端发出请求，服务器接收请求并返回网页资源。'},
  {id:26, unit:'数字素养', dimension:'数字素养', cardId:'search-engine', page:'77', question:'使用搜索引擎时，下面哪种做法更可靠？', options:['只看第一个结果','比较多个来源并看是否权威','只相信短视频截图','看到多人转发就直接相信'], answer:1, explanation:'搜索结果需要结合来源、证据和时间判断，不能只看排名。'},
  {id:27, unit:'网页制作', dimension:'网页制作', cardId:'selector', page:'97', question:'CSS 选择器的作用是？', options:['指定哪些元素应用样式','把域名变成 IP','提高 Wi-Fi 信号','加密验证码'], answer:0, explanation:'CSS 选择器用于选中网页元素，再设置颜色、字体、间距等样式。'},
  {id:28, unit:'网页制作', dimension:'网页制作', cardId:'web-layout', page:'97', question:'网页布局最主要解决什么问题？', options:['安排标题、图片、文字和导航的位置','查找服务器 IP','生成验证码','判断网络谣言'], answer:0, explanation:'网页布局用于组织页面元素，让用户更容易阅读和操作。'},
  {id:29, unit:'互联网应用', dimension:'网络原理', cardId:'cloud-storage', page:'120', question:'关于云存储，下面说法正确的是？', options:['文件放到云端就绝对安全','云存储便于多设备访问，但仍要注意权限和备份','云存储不需要网络','云存储只能保存图片'], answer:1, explanation:'云存储方便访问和备份，但分享权限、隐私和多份备份仍然重要。'},
  {id:30, unit:'数字素养', dimension:'数字素养', cardId:'online-learning', page:'综合', question:'在线学习时，下面哪种做法更能真正学会？', options:['只收藏资料','看完课程后理解并完成练习','只看标题','把答案直接复制'], answer:1, explanation:'在线学习需要理解、练习和反馈，只收藏资料不等于掌握。'},
  {id:31, unit:'人工智能', dimension:'数字素养', cardId:'algorithm-recommend', page:'综合', question:'算法推荐可能带来的问题是？', options:['只能推荐天气','可能让人反复看到相似内容，视野变窄','一定保证信息全面正确','不能用于短视频'], answer:1, explanation:'算法推荐会根据行为推测兴趣，可能造成信息范围变窄。'},
  {id:32, unit:'网络安全', dimension:'网络安全', cardId:'verification-code', page:'130', question:'陌生人索要短信验证码时，正确做法是？', options:['发给他帮忙验证','拒绝提供并核实情况','发到公开群里','截图给对方'], answer:1, explanation:'验证码可能代表账号控制权，不能随便告诉别人。'},
  {id:33, unit:'数字素养', dimension:'数字素养', cardId:'digital-copyright', page:'129', question:'制作网页时使用网上图片，正确做法是？', options:['网上能下载就随便用','选择允许使用的素材或注明来源','把水印裁掉就可以','只要不告诉别人就没事'], answer:1, explanation:'数字作品也受版权保护，使用素材要注意授权和来源。'},
  {id:34, unit:'数字素养', dimension:'数字素养', cardId:'network-rumor', page:'129', question:'看到一条很惊人的网络消息，转发前最好先做什么？', options:['立刻转发','核对来源、证据和时间','只看评论数量','只看标题'], answer:1, explanation:'判断信息可靠性要看来源、证据、时间，并尽量多方核对。'},
  {id:35, unit:'人工智能', dimension:'数字素养', cardId:'ai-privacy', page:'130', question:'使用智能工具时，下面哪种信息不应该随便输入？', options:['真实住址、电话、验证码','普通学习问题','HTML 是什么','云存储的作用'], answer:0, explanation:'向智能工具输入内容时也要保护个人隐私，避免敏感信息泄露。'},
  {id:36, unit:'网络安全', dimension:'网络安全', cardId:'phishing', page:'130', question:'识别钓鱼链接时，下面哪项最需要警惕？', options:['中奖、账号异常等话术诱导填写账号密码','正规学校官网通知','自己保存的课堂笔记','本地 HTML 文件'], answer:0, explanation:'钓鱼链接常伪装成中奖、账号异常、免费礼物等内容诱导填写敏感信息。'},
  {id:37, unit:'互联网基础', dimension:'网络原理', cardId:'internet', page:'8', question:'下面哪种说法更符合“互联网”的含义？', options:['只是一款聊天软件','由许多网络互相连接形成的全球性网络','只能用来浏览网页','一台大型服务器'], answer:1, explanation:'互联网是许多网络互联形成的全球性信息网络，不等于某一个软件或网页。'},
  {id:38, unit:'互联网应用', dimension:'网络原理', cardId:'internet-plus', page:'27', question:'共享单车、网上购票、在线问诊等应用共同体现了什么？', options:['互联网与生活服务融合','只能离线使用软件','网页标签嵌套','局域网布线'], answer:0, explanation:'这些应用体现了互联网与传统服务结合，改变生活服务流程。'},
  {id:39, unit:'数字素养', dimension:'数字素养', cardId:'reliable-source', page:'77', question:'判断一条网络信息是否可靠，最应该关注什么？', options:['标题是否夸张','来源、证据和发布时间','转发人数是否很多','图片是否好看'], answer:1, explanation:'可靠信息通常要看来源是否权威、证据是否充分、时间是否有效。'},
  {id:40, unit:'互联网应用', dimension:'网络原理', cardId:'smart-transport', page:'27', question:'智慧交通通常会利用哪些信息帮助用户规划路线？', options:['实时路况和定位数据','网页背景颜色','验证码长度','HTML 标签数量'], answer:0, explanation:'智慧交通会利用定位、传感器和实时路况数据提供路线建议。'},
  {id:41, unit:'网络协议', dimension:'网络原理', cardId:'tcpip', page:'39', question:'TCP/IP 更准确地说是？', options:['一种图片格式','互联网通信中重要的一组协议','一个浏览器插件','一种网页颜色'], answer:1, explanation:'TCP/IP 是互联网通信的重要协议族，规定数据如何寻址、传输和到达。'},
  {id:42, unit:'网络协议', dimension:'网络原理', cardId:'packet', page:'39', question:'较大的数据在网络中传输时，通常会怎样处理？', options:['拆成多个数据包传输','必须一次完整发送','只能手写复制','变成网页标题'], answer:0, explanation:'较大的数据常被拆成多个数据包，在到达后再组合。'},
  {id:43, unit:'网络设备', dimension:'网络原理', cardId:'router', page:'25', question:'路由器在网络中的作用更接近于？', options:['根据目标地址转发数据','专门制作网页动画','只负责显示字体','保存所有密码'], answer:0, explanation:'路由器连接不同网络，并根据目标地址转发数据。'},
  {id:44, unit:'网络协议', dimension:'网络原理', cardId:'public-private-ip', page:'42', question:'192.168 开头的地址通常属于哪类地址？', options:['局域网中的私有地址','全球唯一公网地址','域名','验证码'], answer:0, explanation:'192.168 开头的地址通常是局域网内部使用的私有地址。'},
  {id:45, unit:'互联网基础', dimension:'网络原理', cardId:'www', page:'10', question:'万维网和互联网的关系可以理解为？', options:['万维网是互联网中的一种服务','互联网是万维网中的一个网页','二者完全没有关系','万维网只能离线使用'], answer:0, explanation:'万维网依托互联网运行，是互联网提供的信息服务之一。'},
  {id:46, unit:'互联网基础', dimension:'网络原理', cardId:'url', page:'13', question:'完整 URL 中通常不一定只包含域名，还可能包含什么？', options:['协议和路径','验证码和住址','电池容量','键盘型号'], answer:0, explanation:'URL 通常包含协议、域名、路径等，用于定位具体网络资源。'},
  {id:47, unit:'网络协议', dimension:'网络原理', cardId:'http', page:'16', question:'浏览器向服务器请求网页资源时，HTTP 主要规定了什么？', options:['请求和响应的规则','图片版权归属','密码复杂度','键盘输入法'], answer:0, explanation:'HTTP 规定浏览器和服务器之间传输网页内容时的请求与响应规则。'},
  {id:48, unit:'数字素养', dimension:'数字素养', cardId:'keyword-search', page:'78', question:'想更准确地搜索“HTTPS 为什么安全”，关键词应该怎样选？', options:['只搜“安全”','使用“HTTPS 加密 证书 安全”等关键概念','搜一整段无关句子','只搜一个表情'], answer:1, explanation:'关键词应抓住核心概念，多个关键词可以缩小搜索范围。'},
  {id:49, unit:'网页制作', dimension:'网页制作', cardId:'heading-paragraph', page:'96', question:'网页中标题和段落的合理作用是？', options:['标题组织层次，段落承载正文','标题只能装饰颜色','段落不能放文字','二者没有区别'], answer:0, explanation:'标题帮助组织网页层次，段落用于呈现正文内容。'},
  {id:50, unit:'网页制作', dimension:'网页制作', cardId:'image-media', page:'96', question:'网页插入图片时，下面哪项最需要注意？', options:['文件路径、大小和版权','图片越多越好','图片一定不能压缩','图片必须放在桌面'], answer:0, explanation:'图片路径错误会导致无法显示，图片过大影响加载，素材还要注意版权。'},
  {id:51, unit:'网页制作', dimension:'网页制作', cardId:'markdown', page:'98', question:'Markdown 更适合用来做什么？', options:['用简单符号整理结构化文本','解析域名为 IP','检测网络病毒','设置路由器密码'], answer:0, explanation:'Markdown 用简单符号表示标题、列表、链接等，适合协作记录和整理资料。'},
  {id:52, unit:'互联网应用', dimension:'网络原理', cardId:'collaboration', page:'98', question:'多人协同制作网页时，比较合理的做法是？', options:['明确分工并注意版本和权限','所有人随便覆盖文件','只让一个人复制全部内容','公开所有隐私资料'], answer:0, explanation:'协同制作需要分工、共享、反馈和版本意识。'},
  {id:53, unit:'互联网应用', dimension:'网络原理', cardId:'cloud-computing', page:'121', question:'云计算中的“云”主要指什么？', options:['远程服务器提供的计算服务','天空中的云','本地键盘','网页背景图'], answer:0, explanation:'云计算是把计算任务交给网络中的服务器完成。'},
  {id:54, unit:'互联网应用', dimension:'网络原理', cardId:'sharing-permission', page:'120', question:'分享云端文件时，哪种做法更安全？', options:['根据需要设置只读、可编辑和有效期','把编辑权限公开给所有人','把验证码写进文件名','永远不设权限'], answer:0, explanation:'分享文件要根据需求设置权限，避免作品或隐私被误改、泄露。'},
  {id:55, unit:'互联网应用', dimension:'网络原理', cardId:'data-backup', page:'120', question:'重要网页作品只保存在一个地方，可能有什么风险？', options:['设备损坏或误删时容易丢失','一定更安全','能自动防病毒','会提升网速'], answer:0, explanation:'重要文件最好本地和云端都有备份，降低丢失风险。'},
  {id:56, unit:'人工智能', dimension:'数字素养', cardId:'ai', page:'62', question:'使用智能工具辅助学习时，正确态度是？', options:['它说什么都一定对','把它作为辅助，并结合教材和可靠来源核对','不用看题目直接复制','只问和学习无关的问题'], answer:1, explanation:'智能工具可以辅助学习，但结果仍要核对，不能直接当标准答案。'},
  {id:57, unit:'数字素养', dimension:'数字素养', cardId:'digital-footprint', page:'131', question:'下面哪项可能成为数字足迹？', options:['浏览记录、点赞评论、发布照片','没有联网的空白纸','铅笔长度','水杯颜色'], answer:0, explanation:'人在网络活动中的搜索、浏览、评论、发布内容等都可能留下数字足迹。'},
  {id:58, unit:'网络安全', dimension:'网络安全', cardId:'info-leak', page:'131', question:'个人信息泄露可能发生在哪些场景？', options:['注册、快递单、陌生链接、公开分享','只会发生在电脑关机时','只会发生在纸质课本里','完全不可能发生在线下'], answer:0, explanation:'个人信息泄露可能发生在线上和线下多个环节。'},
  {id:59, unit:'网络安全', dimension:'网络安全', cardId:'malware', page:'130', question:'为了减少恶意软件风险，下面哪种做法更合适？', options:['不随意安装陌生来源的软件','随便打开陌生附件','关闭所有安全提醒','把验证码告诉别人'], answer:0, explanation:'恶意软件可能通过可疑链接、附件和盗版软件传播，应谨慎安装。'},
  {id:60, unit:'数字素养', dimension:'数字素养', cardId:'digital-citizenship', page:'129', question:'网络文明要求我们在网上表达时做到什么？', options:['真实、友善、合法、负责任','匿名就可以随便攻击','只转发不核对','公开他人隐私'], answer:0, explanation:'网络表达也要遵守规则、尊重他人并承担责任。'},
  {id:61, unit:'网络原理', dimension:'网络原理', cardId:'internet-development', page:'综合', question:'互联网发展过程中，哪类因素持续推动它变得更开放、更互联？', options:['协议标准、网络结构和应用创新','只更换电脑外壳','减少网络连接','只改变字体颜色'], answer:0, explanation:'互联网发展离不开协议标准化、网络结构优化和应用创新。'},
  {id:62, unit:'网络原理', dimension:'网络原理', cardId:'internet-features', page:'综合', question:'在线协作文档体现了互联网应用的哪种特征？', options:['多人连接与协同共享','完全离线工作','只能单人编辑','与网络无关'], answer:0, explanation:'在线协作文档体现了互联网的连接、共享和协同特征。'},
  {id:63, unit:'网络原理', dimension:'网络原理', cardId:'internet-impact', page:'综合', question:'互联网对学习的影响更准确的是？', options:['提供在线资源和协作方式，但也需要自律和判断','让人不用理解知识','只能娱乐不能学习','一定让所有信息都正确'], answer:0, explanation:'互联网支持在线学习和协作，但学习者仍需要理解、练习和判断信息质量。'},
  {id:64, unit:'互联网基础', dimension:'网络原理', cardId:'internet', page:'8', question:'为什么不能把互联网理解成某一个网站？', options:['互联网是许多网络互联形成的基础设施，网站只是其中的服务内容','网站一定比互联网大','互联网只能在本地使用','网站和网络完全无关'], answer:0, explanation:'互联网是底层网络基础，网站和网页服务只是依托互联网运行的一部分。'},
  {id:65, unit:'网络原理', dimension:'网络原理', cardId:'internet-development', page:'综合', question:'互联网发展中，IPv6 的推广主要是为了解决什么问题？', options:['地址资源不足和网络发展需要','让网页字体更漂亮','让电脑不用浏览器','让图片自动压缩'], answer:0, explanation:'IPv6 提供更大的地址空间，适应互联网设备和应用持续增长。'},
  {id:66, unit:'网络原理', dimension:'网络原理', cardId:'internet-features', page:'综合', question:'短视频平台可以让用户发布、评论、转发内容，这体现了互联网应用的什么特点？', options:['互动与共享','只能单向接收','不能传播信息','只用于本地保存'], answer:0, explanation:'用户能发布、互动和传播内容，体现了互联网应用的互动与共享特征。'},
  {id:67, unit:'网络原理', dimension:'网络原理', cardId:'internet-impact', page:'综合', question:'下面哪项最能体现互联网对行业服务方式的影响？', options:['医院开通线上挂号和问诊','用纸质字典查字','关闭网络设备','只在黑板上写通知'], answer:0, explanation:'线上挂号和问诊说明互联网改变了传统行业的服务流程。'},
  {id:68, unit:'互联网基础', dimension:'网络原理', cardId:'internet', page:'8', question:'理解互联网时，下面哪个关键词最重要？', options:['互联互通','单机运行','只能娱乐','没有规则'], answer:0, explanation:'互联网的核心在于大量网络和设备按照规则实现互联互通。'},
  {id:69, unit:'网络协议', dimension:'网络原理', cardId:'protocol-layer', page:'39', question:'把网络通信任务分层处理，体现了哪种思想？', options:['分解复杂问题、分工协作','把所有任务混在一起','只看网页颜色','取消通信规则'], answer:0, explanation:'协议分层把复杂通信拆成多个层次，每层负责不同任务。'},
  {id:70, unit:'网络协议', dimension:'网络原理', cardId:'ip', page:'42', question:'如果网络数据要到达指定设备，最需要依靠哪类地址进行定位？', options:['IP 地址','网页标题','图片名称','字体大小'], answer:0, explanation:'IP 地址用于在网络中定位设备，让数据知道应该发往哪里。'},
  {id:71, unit:'网络设备', dimension:'网络原理', cardId:'lan', page:'26', question:'学校机房多台电脑互相连接并共享资源，通常属于什么网络？', options:['局域网','万维网','单机系统','验证码系统'], answer:0, explanation:'局域网常见于教室、家庭、办公室等较小范围。'},
  {id:72, unit:'互联网基础', dimension:'网络原理', cardId:'www', page:'10', question:'万维网中把网页资源连接起来的重要方式是？', options:['超链接','验证码','强密码','路由器外壳'], answer:0, explanation:'万维网通过超链接组织网页、图片等资源。'},
  {id:73, unit:'网络协议', dimension:'网络安全', cardId:'https', page:'17', question:'HTTPS 中证书的一个重要作用是？', options:['帮助确认网站身份','让图片变大','减少网页文字','关闭浏览器'], answer:0, explanation:'HTTPS 的证书机制可以帮助确认网站身份，降低伪装风险。'},
  {id:74, unit:'数字素养', dimension:'数字素养', cardId:'search-engine', page:'77', question:'搜索引擎返回结果前，通常会先对网页信息进行什么处理？', options:['收集信息并建立索引','删除所有网页','只保存图片','关闭服务器'], answer:0, explanation:'搜索引擎会收集网页信息、建立索引，再根据关键词返回结果。'},
  {id:75, unit:'互联网基础', dimension:'网络原理', cardId:'server-client', page:'14', question:'“请求—响应”模式中，服务器主要负责什么？', options:['接收请求并返回资源或服务','只输入网址','只显示键盘','负责学生作业评分'], answer:0, explanation:'服务器接收客户端请求，并返回网页、图片或数据等资源。'},
  {id:76, unit:'网页制作', dimension:'网页制作', cardId:'html', page:'95', question:'制作网页时，先写 HTML 结构再写 CSS 样式的原因是？', options:['先确定内容结构，再美化外观','CSS 不能使用','HTML 负责加密','浏览器不能显示 HTML'], answer:0, explanation:'HTML 负责网页结构，CSS 负责外观表现，先结构后样式更清楚。'},
  {id:77, unit:'网页制作', dimension:'网页制作', cardId:'tag', page:'96', question:'HTML 标签嵌套混乱可能导致什么问题？', options:['页面结构显示异常','DNS 解析失败','路由器损坏','验证码泄露'], answer:0, explanation:'标签嵌套和闭合不正确会影响浏览器解析网页结构。'},
  {id:78, unit:'网页制作', dimension:'网页制作', cardId:'link', page:'96', question:'超链接文字最好怎样写？', options:['清楚表达跳转去向','全部写“点击这里”','写得越模糊越好','不能写中文'], answer:0, explanation:'清楚的链接文字能帮助用户理解点击后会去哪里。'},
  {id:79, unit:'网页制作', dimension:'网页制作', cardId:'css', page:'97', question:'如果网页样式没有生效，优先检查哪几项？', options:['CSS 文件路径、选择器和引入位置','DNS 服务器根域名','短信验证码','网购地址'], answer:0, explanation:'样式不生效常见原因是路径错误、选择器不匹配或没有正确引入 CSS。'},
  {id:80, unit:'互联网应用', dimension:'网络原理', cardId:'collaboration', page:'98', question:'小组协作制作网站时，版本意识主要是为了避免什么？', options:['互相覆盖或误改作品','网页颜色太少','无法使用标题标签','不能连接 Wi-Fi'], answer:0, explanation:'版本意识能减少协作时文件被覆盖、误改和难以回退的问题。'},
  {id:81, unit:'数字素养', dimension:'数字素养', cardId:'online-learning', page:'综合', question:'在线学习中，判断学习资源是否适合自己，应该关注什么？', options:['内容来源、难度和是否能帮助理解','封面是否最花哨','评论越多越一定正确','只看视频时长'], answer:0, explanation:'选择在线学习资源要看来源、难度、质量和是否满足学习需要。'},
  {id:82, unit:'互联网应用', dimension:'网络原理', cardId:'cloud-computing', page:'121', question:'在线文档多人同时编辑，背后可能依托了什么能力？', options:['云端计算与同步服务','单机断网运行','只使用纸质文件','关闭分享权限'], answer:0, explanation:'在线协作通常依托云端计算、存储和同步能力。'},
  {id:83, unit:'人工智能', dimension:'数字素养', cardId:'algorithm-recommend', page:'综合', question:'为了避免被推荐内容限制视野，比较好的做法是？', options:['主动搜索不同来源和不同观点的信息','只看平台一直推的内容','不核对任何信息','关闭所有学习资料'], answer:0, explanation:'主动拓展信息来源有助于避免只看到相似内容。'},
  {id:84, unit:'网络安全', dimension:'网络安全', cardId:'password', page:'130', question:'下面哪种密码更安全？', options:['较长，并混合字母、数字和符号','123456','自己的生日','手机号后六位'], answer:0, explanation:'强密码应较长、复杂，且不同账号尽量不共用。'},
  {id:85, unit:'数字素养', dimension:'数字素养', cardId:'cyberbullying', page:'129', question:'在网上看到不同意见时，符合网络文明的做法是？', options:['就事论事、理性表达','辱骂对方','公开对方隐私','组织他人攻击'], answer:0, explanation:'网络交流应尊重他人，理性表达，不能进行网络暴力。'}
];

// 按照教材单元名称重新映射题目
const bookUnitMap = {
  u1: '第一单元 探寻互联网新世界',
  u2: '第二单元 直播网络我来建',
  u3: '第三单元 便捷的互联网服务',
  u4: '第四单元 校园活动线上展',
  u5: '第五单元 互联网创新应用',
  u6: '第六单元 共同守护互联网'
};

const cardUnitMap = {
  internet: 'u1', 'internet-development': 'u1', 'internet-features': 'u1', 'internet-impact': 'u1',
  www: 'u3', browser: 'u3', url: 'u3', 'server-client': 'u3', 'search-engine': 'u3', 'keyword-search': 'u3', http: 'u3', https: 'u3',
  tcpip: 'u2', 'protocol-layer': 'u2', osi: 'u2', ip: 'u2', 'public-private-ip': 'u2', domain: 'u2', dns: 'u2', packet: 'u2', router: 'u2', lan: 'u2', wifi: 'u2',
  html: 'u4', tag: 'u4', 'heading-paragraph': 'u4', 'image-media': 'u4', link: 'u4', css: 'u4', selector: 'u4', 'web-layout': 'u4', markdown: 'u4', collaboration: 'u4',
  'cloud-storage': 'u5', 'cloud-computing': 'u5', 'data-backup': 'u5', 'sharing-permission': 'u5', 'internet-plus': 'u5', 'smart-transport': 'u5', 'online-learning': 'u5', ai: 'u5', 'algorithm-recommend': 'u5',
  'personal-info': 'u6', 'info-leak': 'u6', password: 'u6', 'verification-code': 'u6', malware: 'u6', firewall: 'u6', phishing: 'u6', 'digital-copyright': 'u6', 'network-rumor': 'u6', cyberbullying: 'u6', 'digital-citizenship': 'u6', 'digital-footprint': 'u6', 'ai-privacy': 'u6', 'data-info': 'u6', 'reliable-source': 'u6'
};

function unitKeyForCard(cardId) {
  return cardUnitMap[cardId] || 'u1';
}

function unitNameByKey(key) {
  return bookUnitMap[key] || '综合应用';
}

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
      const unitKey = unitKeyForCard(q.cardId);
      const unitName = unitNameByKey(unitKey);
      stmt.run(
        q.id,
        unitName,
        unitName, // dimension 和 unit 保持一致，便于统计
        q.question,
        JSON.stringify(q.options),
        q.answer,
        q.explanation,
        q.cardId,
        q.page
      );
      imported++;
    });

    stmt.finalize((err) => {
      if (err) {
        console.error('导入失败:', err.message);
      } else {
        console.log(`✅ 成功导入 ${imported} 道题目！`);

        // 验证导入结果
        db.all('SELECT unit, COUNT(*) as count FROM questions GROUP BY unit', [], (err, rows) => {
          if (err) {
            console.error('统计失败:', err.message);
          } else {
            console.log('\n📊 各单元题目数量:');
            rows.forEach(row => {
              console.log(`  ${row.unit}: ${row.count} 题`);
            });
          }
          db.close();
        });
      }
    });
  });
}

importQuestions();
