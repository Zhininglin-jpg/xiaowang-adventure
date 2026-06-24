const knowledgeCards = [
  { id:'internet', title:'互联网', category:'网络基础', icon:'🌐', page:'8', summary:'由许多网络互相连接形成的全球性信息网络。', detail:'互联网让不同地区、不同设备之间可以交换信息，是浏览网页、在线学习、即时通信等应用的基础。', example:'用浏览器查资料、用网盘交作业、通过视频会议上课。', mistake:'互联网不等于某一个 App，也不等于单台电脑。', tags:['网络','互联网','应用'] },
  { id:'www', title:'万维网', category:'网络基础', icon:'🕸️', page:'10', summary:'基于超链接组织网页资源的信息服务。', detail:'万维网是互联网中的一种服务，网页通过超链接彼此连接，用户可以用浏览器访问。', example:'学校官网上的栏目、文章和图片可以通过链接互相跳转。', mistake:'万维网是互联网服务之一，不能把它和整个互联网完全画等号。', tags:['网页','浏览器','超链接'] },
  { id:'browser', title:'浏览器', category:'网络基础', icon:'🧭', page:'12', summary:'用来访问和显示网页的软件。', detail:'浏览器会根据网址请求网页资源，并把 HTML、CSS、图片等内容显示成可阅读的页面。', example:'Edge、Chrome、Firefox 都是常见浏览器。', mistake:'浏览器不是搜索引擎，搜索引擎只是浏览器中常用的网站服务。', tags:['浏览器','网页','搜索'] },
  { id:'url', title:'URL', category:'网络基础', icon:'🔗', page:'13', summary:'统一资源定位符，也就是网页资源的地址。', detail:'URL 通常包含协议、域名、路径等部分，帮助浏览器找到具体资源。', example:'https://www.example.com/index.html', mistake:'URL 不只是域名，完整 URL 还可能包含协议和文件路径。', tags:['URL','网址','域名','HTTP'] },
  { id:'server-client', title:'客户端与服务器', category:'网络基础', icon:'🤝', page:'14', summary:'客户端提出请求，服务器提供资源或服务。', detail:'浏览器、手机 App 常常是客户端，网站服务器负责接收请求并返回网页、图片或数据。', example:'你打开网页时，浏览器向服务器请求页面内容。', mistake:'服务器不是只能是一台看得见的电脑，也可能是云上的一组机器。', tags:['客户端','服务器','请求','响应'] },
  { id:'search-engine', title:'搜索引擎', category:'网络基础', icon:'🔎', page:'77', summary:'帮助用户在海量网页中查找信息的互联网服务。', detail:'搜索引擎会收集网页信息，建立索引，再根据关键词返回相关结果。', example:'查找活动资料时，可以输入关键词并比较多个结果。', mistake:'搜索结果排在前面不一定就最正确，要看来源是否可靠。', tags:['搜索','关键词','信息获取'] },
  { id:'keyword-search', title:'关键词检索', category:'网络基础', icon:'🧩', page:'78', summary:'用准确关键词提高查找资料的效率。', detail:'关键词越清楚，搜索结果越接近需求；可以使用多个关键词缩小范围。', example:'搜索“HTTPS 个人信息 安全”比只搜“安全”更准确。', mistake:'关键词不是越长越好，要抓住最重要的概念。', tags:['关键词','搜索','资料'] },
  { id:'http', title:'HTTP', category:'网络协议', icon:'📨', page:'16', summary:'浏览器和服务器之间传输网页内容的协议。', detail:'HTTP 规定了客户端如何请求资源、服务器如何返回网页数据，是网页访问的基础协议之一。', example:'打开网页时，浏览器会向服务器发送 HTTP 请求。', mistake:'HTTP 负责传输规则，不负责保证内容一定安全加密。', tags:['HTTP','协议','网页'] },
  { id:'https', title:'HTTPS', category:'网络安全', icon:'🔒', page:'17', summary:'在 HTTP 基础上加入加密保护的安全协议。', detail:'HTTPS 可以加密传输内容，并通过证书帮助确认网站身份，降低信息被窃听或篡改的风险。', example:'登录账号、网购支付时应优先确认网址以 https:// 开头。', mistake:'HTTPS 更安全，但仍要警惕钓鱼网站和虚假链接。', tags:['HTTPS','加密','证书','安全'] },
  { id:'tcpip', title:'TCP/IP', category:'网络协议', icon:'📦', page:'39', summary:'互联网通信中非常重要的一组协议。', detail:'TCP/IP 规定了数据如何分割、寻址、传输和到达目标设备，是互联网能够互联互通的重要基础。', example:'发送一张图片时，数据会被分成小包在网络中传输。', mistake:'TCP/IP 不是一个单独软件，而是一组通信规则。', tags:['TCP','IP','协议','数据包'] },
  { id:'protocol-layer', title:'协议分层', category:'网络协议', icon:'🥞', page:'39', summary:'把复杂通信任务分成多个层次来完成。', detail:'分层能让每一层专注自己的任务，例如应用层处理具体应用，网络层负责寻址和转发。', example:'寄快递时，写地址、打包、运输、派送可以看成不同环节。', mistake:'分层不是把网络割裂开，而是让合作更有秩序。', tags:['分层','TCP/IP','协议'] },
  { id:'osi', title:'OSI 参考模型', category:'网络协议', icon:'🧱', page:'40', summary:'理解网络通信分层思想的参考模型。', detail:'OSI 模型把网络通信分为多个层次，帮助人们分析数据从应用到网络传输的过程。', example:'排查网络问题时，可以想是应用、地址、传输还是线路出了问题。', mistake:'OSI 是参考模型，不一定和实际网络设备一一完全对应。', tags:['OSI','分层','网络模型'] },
  { id:'ip', title:'IP 地址', category:'网络协议', icon:'🏷️', page:'42', summary:'网络中设备的地址标识。', detail:'IP 地址用于在网络中定位设备，让数据知道应该发往哪里。', example:'家庭路由器会给手机、电脑分配局域网 IP 地址。', mistake:'IP 地址和域名不同，域名更方便人记忆。', tags:['IP','地址','设备','网络'] },
  { id:'public-private-ip', title:'公网地址与私有地址', category:'网络协议', icon:'🏘️', page:'42', summary:'公网地址用于互联网访问，私有地址常用于局域网内部。', detail:'家里多台设备常使用私有地址，通过路由器访问互联网。', example:'192.168 开头的地址通常是局域网中的私有地址。', mistake:'私有地址不能直接代表互联网上唯一的一台设备。', tags:['公网','私有地址','IP','局域网'] },
  { id:'domain', title:'域名', category:'网络协议', icon:'🏠', page:'22', summary:'便于人记忆的网站名称。', detail:'域名通常会通过 DNS 转换成 IP 地址，浏览器再根据 IP 找到服务器。', example:'www.baidu.com 是一个域名。', mistake:'域名不是网站内容本身，它更像访问网站的门牌名。', tags:['域名','DNS','IP','网址'] },
  { id:'dns', title:'DNS', category:'网络协议', icon:'📒', page:'23', summary:'把域名解析成 IP 地址的系统。', detail:'DNS 像网络中的地址簿，帮助用户用容易记忆的域名访问对应服务器。', example:'输入域名后，DNS 会帮助找到服务器的 IP 地址。', mistake:'DNS 解析失败时，可能不是网站没了，而是地址转换出了问题。', tags:['DNS','域名','IP'] },
  { id:'packet', title:'数据包', category:'网络协议', icon:'📮', page:'39', summary:'网络传输中被分成的小块数据。', detail:'较大的数据会被拆成多个数据包，分别在网络中传输，到达后再组合起来。', example:'发送视频或图片时，实际传输的是许多数据包。', mistake:'数据包不一定都走同一条路线，但最终要正确到达和组合。', tags:['数据包','传输','网络'] },
  { id:'router', title:'路由器', category:'网络设备', icon:'📡', page:'25', summary:'连接不同网络并转发数据的设备。', detail:'家庭路由器可以让多台设备共享网络，也会根据目标地址转发数据。', example:'手机连接家里的 Wi-Fi，通常就是连接到无线路由器。', mistake:'路由器和交换机、光猫的作用不完全相同。', tags:['路由器','Wi-Fi','网络设备'] },
  { id:'lan', title:'局域网', category:'网络设备', icon:'🏫', page:'26', summary:'在较小范围内连接设备形成的网络。', detail:'局域网常见于家庭、教室、办公室，范围较小，便于共享资源。', example:'机房中的多台电脑连接在同一个局域网中。', mistake:'局域网不等于互联网，它可以连接互联网，也可以独立存在。', tags:['局域网','网络','共享'] },
  { id:'wifi', title:'无线网络', category:'网络设备', icon:'📶', page:'25', summary:'通过无线信号连接设备的网络方式。', detail:'无线网络让手机、平板、电脑不必插网线也能接入局域网或互联网。', example:'在家连接 Wi-Fi 上网。', mistake:'Wi-Fi 信号强不代表网速一定快，还受带宽、设备、距离影响。', tags:['Wi-Fi','无线','路由器'] },
  { id:'html', title:'HTML', category:'网页制作', icon:'🧱', page:'95', summary:'用来描述网页内容和结构的标记语言。', detail:'HTML 通过标签组织标题、段落、图片、链接等内容，是制作网页的基础。', example:'<h1>标题</h1> 表示一级标题。', mistake:'HTML 主要负责结构，不主要负责复杂样式和交互。', tags:['HTML','网页','标签','结构'] },
  { id:'tag', title:'HTML 标签', category:'网页制作', icon:'🏷️', page:'96', summary:'HTML 中用尖括号表示的结构标记。', detail:'标签告诉浏览器某段内容的含义，例如标题、段落、图片或链接。', example:'<p>这是一段文字</p> 表示段落。', mistake:'开始标签和结束标签要正确配对，嵌套也要清楚。', tags:['标签','HTML','网页结构'] },
  { id:'heading-paragraph', title:'标题与段落', category:'网页制作', icon:'📝', page:'96', summary:'标题突出层次，段落承载正文内容。', detail:'网页中常用标题标签组织结构，用段落标签呈现正文，让内容更清楚。', example:'活动介绍页可以用标题写“活动目标”，下面用段落说明。', mistake:'不要只靠字号变大来冒充结构，合理标签更重要。', tags:['标题','段落','HTML','结构'] },
  { id:'image-media', title:'图片与多媒体', category:'网页制作', icon:'🖼️', page:'96', summary:'图片、音频、视频能让网页表达更丰富。', detail:'网页可以插入图片和多媒体资源，但要注意文件路径、大小和版权。', example:'校园活动网页中插入活动照片。', mistake:'图片越多不一定越好，过大会影响打开速度。', tags:['图片','多媒体','网页'] },
  { id:'link', title:'超链接', category:'网页制作', icon:'🔁', page:'96', summary:'让用户从一个网页跳转到另一个资源。', detail:'超链接是网页互相连接的重要方式，通常用 a 标签实现。', example:'<a href="page.html">查看详情</a>', mistake:'链接文字应清楚表达去向，不要全部写“点击这里”。', tags:['超链接','a标签','网页'] },
  { id:'css', title:'CSS', category:'网页制作', icon:'🎨', page:'97', summary:'控制网页外观样式的语言。', detail:'CSS 可以设置颜色、字体、间距、布局等，让网页更美观、结构更清晰。', example:'color: blue; 可以把文字设为蓝色。', mistake:'CSS 负责样式，HTML 负责结构，两者分工不同。', tags:['CSS','样式','网页制作'] },
  { id:'selector', title:'CSS 选择器', category:'网页制作', icon:'🎯', page:'97', summary:'用来指定哪些网页元素应用某些样式。', detail:'选择器可以选中标签、类名或特定元素，再给它们设置颜色、大小、间距等。', example:'p { color: green; } 会让段落文字变绿。', mistake:'选择器写错时，样式可能完全不会生效。', tags:['CSS','选择器','样式'] },
  { id:'web-layout', title:'网页布局', category:'网页制作', icon:'📐', page:'97', summary:'安排网页中标题、图片、文字和导航的位置。', detail:'良好布局能让页面更清楚，帮助用户快速找到内容。', example:'首页上方放标题，中间放主要内容，下方放学习入口。', mistake:'页面元素堆得越多不代表越好，清晰比拥挤更重要。', tags:['布局','网页','设计'] },
  { id:'markdown', title:'Markdown', category:'网页制作', icon:'✍️', page:'98', summary:'一种轻量、易读易写的标记语言。', detail:'Markdown 可以用简单符号表示标题、列表、链接等内容，适合协作记录和整理资料。', example:'# 标题 表示一级标题，- 项目 表示列表。', mistake:'Markdown 不是复杂排版软件，更适合结构清楚的文本。', tags:['Markdown','协作','标记语言'] },
  { id:'collaboration', title:'网络协同', category:'互联网应用', icon:'👥', page:'98', summary:'多人借助网络共同完成任务。', detail:'网络协同可以让成员分工编辑、共享资料、互相反馈，提高活动组织和网页制作效率。', example:'小组成员一起完善校园活动网页。', mistake:'协同不是每个人随便改，仍需要分工和版本意识。', tags:['协同','共享','小组合作'] },
  { id:'cloud-storage', title:'云存储', category:'互联网应用', icon:'☁️', page:'120', summary:'把文件保存在网络服务器上的存储方式。', detail:'云存储可以让用户在不同设备上访问文件，也便于备份和分享。', example:'把活动照片上传到网盘，回家后还能继续整理。', mistake:'云端不是绝对安全，重要资料仍要注意权限和备份。', tags:['云存储','网盘','备份'] },
  { id:'cloud-computing', title:'云计算', category:'互联网应用', icon:'🌥️', page:'121', summary:'把计算任务交给网络中的服务器完成。', detail:'云计算能利用远程服务器的计算能力，减少本地设备压力，支持许多在线服务。', example:'在线文档、云端图片识别、网络课堂都可能用到云计算。', mistake:'云计算不是天上的云，而是远程服务器提供的计算服务。', tags:['云计算','服务器','在线服务'] },
  { id:'data-backup', title:'数据备份', category:'互联网应用', icon:'💾', page:'120', summary:'把重要数据复制保存，防止丢失。', detail:'备份可以放在本地硬盘、U 盘或云端，重要文件最好有多份。', example:'把网页作品同时保存在电脑和网盘。', mistake:'只保存在一个地方不算可靠备份。', tags:['备份','数据','云存储'] },
  { id:'sharing-permission', title:'分享权限', category:'互联网应用', icon:'🔐', page:'120', summary:'控制别人能不能看、下载或编辑你的文件。', detail:'分享云端文件时，要根据需要设置只读、可编辑、有效期等权限。', example:'给同学发只读链接，避免作品被误改。', mistake:'公开链接可能被转发，不能放敏感资料。', tags:['分享','权限','云盘','安全'] },
  { id:'internet-plus', title:'互联网+', category:'互联网应用', icon:'🚲', page:'27', summary:'互联网与传统行业结合，产生新的服务方式。', detail:'交通、购物、学习、医疗等领域都可以借助互联网提高效率。', example:'共享单车、网上购票、在线学习。', mistake:'互联网+不是简单把业务搬到网上，还要改变流程和体验。', tags:['互联网+','应用','创新'] },
  { id:'smart-transport', title:'智慧交通', category:'互联网应用', icon:'🚦', page:'27', summary:'利用网络和数据让交通管理更高效。', detail:'智慧交通可以通过定位、传感器、数据分析帮助路线规划、拥堵提醒和车辆调度。', example:'导航软件根据路况推荐路线。', mistake:'导航建议也可能受数据更新影响，不能完全不看实际情况。', tags:['智慧交通','定位','数据'] },
  { id:'data-info', title:'数据与信息', category:'数字素养', icon:'📊', page:'综合', summary:'数据是原始记录，信息是加工后有意义的内容。', detail:'数据经过整理、分析和解释后，才能帮助人们理解问题、做出判断。', example:'一串气温数字是数据，分析出“今天比昨天更热”就是信息。', mistake:'数据和信息不能完全画等号。', tags:['数据','信息','分析'] },
  { id:'digital-footprint', title:'数字足迹', category:'数字素养', icon:'👣', page:'131', summary:'人在网络活动中留下的各种记录。', detail:'登录、搜索、购物、发布照片等行为都可能留下数字足迹。', example:'购物地址、浏览记录、点赞评论都可能成为足迹。', mistake:'删除本地记录不一定代表网络上的痕迹完全消失。', tags:['数字足迹','隐私','记录'] },
  { id:'personal-info', title:'个人信息保护', category:'网络安全', icon:'🪪', page:'130', summary:'保护姓名、电话、位置、账号等隐私信息。', detail:'上网时要谨慎填写个人信息，不随意公开身份证号、家庭住址、验证码等敏感内容。', example:'遇到陌生链接索要验证码时应拒绝。', mistake:'验证码、定位、照片也可能泄露个人信息。', tags:['个人信息','隐私','安全'] },
  { id:'info-leak', title:'个人信息泄露', category:'网络安全', icon:'💧', page:'131', summary:'个人信息被不该知道的人获取或传播。', detail:'信息泄露可能发生在注册、登录、购物、快递、分享链接等多个环节。', example:'快递单上的姓名、电话和地址被随意丢弃。', mistake:'信息泄露不只发生在网上，纸质单据也可能泄露信息。', tags:['泄露','个人信息','隐私'] },
  { id:'password', title:'强密码', category:'网络安全', icon:'🔑', page:'130', summary:'不容易被猜到或破解的密码。', detail:'强密码通常较长，并组合大小写字母、数字和符号，且不同账号不共用同一密码。', example:'把一句话转成包含数字和符号的密码。', mistake:'生日、手机号、123456 都不是安全密码。', tags:['密码','账号','安全'] },
  { id:'verification-code', title:'验证码', category:'网络安全', icon:'🔢', page:'130', summary:'用于确认操作或身份的一次性信息。', detail:'验证码常用于登录、支付、找回密码等场景，不能随便告诉别人。', example:'陌生人说“把短信验证码发给我帮你领奖”，应该拒绝。', mistake:'验证码不是普通数字，它可能代表账号控制权。', tags:['验证码','账号','安全'] },
  { id:'malware', title:'恶意软件', category:'网络安全', icon:'🦠', page:'130', summary:'可能破坏系统、窃取信息或干扰使用的软件。', detail:'恶意软件可能通过盗版软件、陌生链接、可疑附件传播。', example:'不轻易安装陌生人发来的软件。', mistake:'电脑暂时没异常不代表没有安全风险。', tags:['恶意软件','病毒','安全'] },
  { id:'firewall', title:'防火墙', category:'网络安全', icon:'🧱', page:'130', summary:'帮助过滤不安全网络访问的安全措施。', detail:'防火墙可以根据规则控制网络数据进出，降低恶意访问风险。', example:'学校或家庭网络中可能使用防火墙阻止危险连接。', mistake:'防火墙不能解决所有安全问题，仍需良好上网习惯。', tags:['防火墙','网络安全','攻击'] },
  { id:'phishing', title:'钓鱼链接', category:'网络安全', icon:'🎣', page:'130', summary:'伪装成正规网站或消息来骗取信息的链接。', detail:'钓鱼链接常用中奖、账号异常、免费礼物等话术诱导用户填写账号密码。', example:'收到“你的账号被冻结，请点链接验证”的短信要谨慎。', mistake:'页面做得像真的，不代表它就是真的。', tags:['钓鱼','链接','诈骗','安全'] },
  { id:'digital-copyright', title:'数字版权', category:'网络安全', icon:'©️', page:'129', summary:'数字作品也受到版权保护。', detail:'图片、音乐、视频、文章、网页作品等数字内容，未经许可不能随意复制、传播或商用。', example:'做网页时使用图片，应选择允许使用的素材或注明来源。', mistake:'网上能下载不代表可以随便用。', tags:['版权','数字作品','法律'] },
  { id:'network-rumor', title:'网络谣言', category:'网络安全', icon:'📣', page:'129', summary:'在网络上传播的虚假或未经证实的信息。', detail:'网络谣言可能引起误解、恐慌或伤害他人，需要核对来源再转发。', example:'看到惊人消息时，先查权威来源。', mistake:'很多人转发不代表内容一定真实。', tags:['谣言','信息判断','网络文明'] },
  { id:'cyberbullying', title:'网络暴力', category:'网络安全', icon:'🌧️', page:'129', summary:'在网络中用语言或行为伤害他人的现象。', detail:'恶意评论、人身攻击、曝光隐私等都可能造成网络暴力。', example:'不同意别人观点时，也要就事论事，不能辱骂。', mistake:'隔着屏幕发言也要承担责任。', tags:['网络暴力','文明上网','责任'] },
  { id:'digital-citizenship', title:'网络文明', category:'数字素养', icon:'🌱', page:'129', summary:'在网络中遵守规则、尊重他人、理性表达。', detail:'良好的网络生态需要每个人共同维护，既保护自己，也不伤害别人。', example:'发布内容前想一想是否真实、友善、合法。', mistake:'匿名不代表可以随意攻击别人。', tags:['网络文明','责任','规则'] },
  { id:'ai', title:'智能工具', category:'人工智能基础', icon:'✨', page:'62', summary:'能帮助我们识别、推荐、回答或整理信息的工具。', detail:'智能工具可以识别图片、理解语言、推荐内容，也可以帮助学习，但使用时要学会判断。', example:'语音识别、拍照识物、学习软件里的个性化推荐。', mistake:'智能工具不是永远正确，学习时要核对来源和证据。', tags:['人工智能','智能工具','数字素养'] },
  { id:'ai-privacy', title:'智能工具与隐私', category:'人工智能基础', icon:'🤖', page:'130', summary:'使用智能工具时也要注意个人信息保护。', detail:'向智能工具输入信息时，要避免包含真实姓名、电话、住址、账号、验证码等敏感内容。', example:'让工具帮你改作文时，不要写上自己的详细住址和电话。', mistake:'发给工具的内容也可能成为信息风险。', tags:['人工智能','隐私','个人信息'] },
  { id:'algorithm-recommend', title:'算法推荐', category:'人工智能基础', icon:'🧠', page:'综合', summary:'根据用户行为和内容特征推荐信息。', detail:'推荐算法会参考浏览、点击、停留等数据，猜测用户可能感兴趣的内容。', example:'短视频平台不断推荐类似视频。', mistake:'推荐内容不一定全面，可能让人只看到相似观点。', tags:['算法','推荐','信息茧房'] },
  { id:'reliable-source', title:'可靠信息来源', category:'数字素养', icon:'✅', page:'77', summary:'判断信息时要关注来源、证据和时间。', detail:'可靠信息通常来自权威机构、教材、正规媒体或有明确证据的资料。', example:'查网络安全知识时优先看学校、政府、正规科普网站。', mistake:'截图、转发消息和短视频不一定可靠。', tags:['信息判断','来源','证据'] },
  { id:'online-learning', title:'在线学习', category:'互联网应用', icon:'🎓', page:'综合', summary:'借助互联网获取课程、资料和学习交流。', detail:'在线学习可以突破时间和地点限制，但也需要自律和辨别信息质量。', example:'观看微课后做在线练习。', mistake:'只收藏资料不等于真正学会，还要理解和练习。', tags:['在线学习','互联网应用','自学'] }
];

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

const misconceptionRules = [
  { words:['数据','信息','一样'], tip:'💡 提示：数据和信息不同。数据是原始记录，信息是经过加工后有意义的内容。' },
  { words:['互联网','万维网','一样'], tip:'💡 提示：万维网是互联网中的一种服务，二者不能完全画等号。' },
  { words:['域名','IP','一样'], tip:'💡 提示：域名便于人记忆，IP 地址用于网络定位，二者可通过 DNS 对应。' },
  { words:['HTML','样式'], tip:'💡 提示：HTML 主要描述结构，CSS 更侧重样式。' },
  { words:['HTTPS','绝对安全'], tip:'💡 提示：HTTPS 能提升传输安全，但仍要警惕钓鱼网站和泄露隐私。' }
];

function findCardsByText(text, limit = 2) {
  const lower = String(text).toLowerCase();
  return knowledgeCards
    .map(card => {
      const score = [card.title, ...card.tags].reduce((sum, token) => sum + (lower.includes(String(token).toLowerCase()) ? 1 : 0), 0);
      return { card, score };
    })
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(item => item.card);
}

function recommendQuestion(text) {
  const cards = findCardsByText(text, 1);
  if (!cards.length) return quizData[0];
  return quizData.find(q => q.cardId === cards[0].id) || quizData[0];
}

const unitLearningGoals = [
  { unit:'互联网基础', goal:'理解互联网、万维网、浏览器、URL、客户端与服务器等基础概念，能说清上网访问资源的基本过程。', cardIds:['internet','www','browser','url','server-client'] },
  { unit:'网络协议', goal:'认识 HTTP/HTTPS、TCP/IP、协议分层、IP 地址、域名和 DNS，能解释“输入网址后发生了什么”。', cardIds:['http','https','tcpip','protocol-layer','ip','domain','dns'] },
  { unit:'网络设备', goal:'了解路由器、局域网、无线网络等设备和环境，能判断生活中的网络连接方式。', cardIds:['router','lan','wifi'] },
  { unit:'网页制作', goal:'掌握 HTML 标签、标题段落、图片媒体、超链接、CSS 和布局的基础作用，能读懂简单网页结构。', cardIds:['html','tag','heading-paragraph','image-media','link','css','web-layout'] },
  { unit:'互联网应用', goal:'认识网络协同、云存储、云计算、数据备份、分享权限和“互联网+”应用，理解网络服务如何支持学习生活。', cardIds:['collaboration','cloud-storage','cloud-computing','data-backup','sharing-permission','internet-plus'] },
  { unit:'网络安全', goal:'掌握个人信息保护、强密码、验证码、防火墙、钓鱼链接等安全常识，能识别常见风险。', cardIds:['personal-info','info-leak','password','verification-code','firewall','phishing'] },
  { unit:'数字素养', goal:'区分数据与信息，判断可靠来源，理解数字足迹、网络版权、网络谣言和网络文明。', cardIds:['data-info','digital-footprint','digital-copyright','network-rumor','digital-citizenship','reliable-source'] },
  { unit:'人工智能', goal:'了解智能工具、算法推荐及其隐私风险，能在使用智能工具时保持核对和保护意识。', cardIds:['ai','ai-privacy','algorithm-recommend'] },
  { unit:'综合应用', goal:'能把网络基础、网页制作、安全规范和信息判断结合起来，解决真实学习生活中的问题。', cardIds:['online-learning','reliable-source','sharing-permission','web-layout'] }
];

const difficultyAnalysisData = [
  {
    unit:'互联网基础',
    title:'互联网、万维网和浏览器的关系',
    keyPoints:['互联网是许多网络互相连接形成的全球性网络。','万维网是互联网中的一种网页信息服务。','浏览器是访问和显示网页的软件。'],
    difficultPoints:['学生日常说“上网”时常常就是浏览网页，所以容易把互联网和万维网画等号。','URL、浏览器、服务器这些概念都出现在一次访问网页的过程中，容易混在一起。'],
    commonMistakes:['把互联网和万维网当成完全相同的概念。','把浏览器误认为搜索引擎。','认为 URL 只有域名，没有协议和路径。'],
    breakthroughs:['用“道路系统”和“网页服务”类比：互联网像道路和交通网络，万维网像运行在道路上的一种服务。','用一次访问网页的流程串联：打开浏览器 → 输入 URL → 请求服务器 → 显示网页。'],
    cardIds:['internet','www','browser','url','server-client'],
    quizIds:[1,2,3,20]
  },
  {
    unit:'网络协议',
    title:'域名、DNS、IP 地址与网页访问流程',
    keyPoints:['IP 地址用于在网络中定位设备。','域名便于人记忆，通常要通过 DNS 转换成 IP 地址。','HTTP 规定网页请求和响应规则，HTTPS 在此基础上加入加密和身份验证。'],
    difficultPoints:['IP、域名、URL、DNS 都和“网址”有关，但作用不同。','协议分层和 TCP/IP 较抽象，学生不容易直接看见数据包传输过程。'],
    commonMistakes:['把域名当成 IP 地址。','认为 DNS 是某个网站内容本身。','认为 HTTPS 有小锁就绝对安全。','把 TCP/IP 理解成一个软件。'],
    breakthroughs:['用“人名—通讯录—门牌号”类比：域名像人名，DNS 像通讯录，IP 地址像门牌号。','用流程图理解：输入域名 → DNS 解析 → 得到 IP → 发起 HTTP/HTTPS 请求 → 服务器响应。','强调 HTTPS 保护传输过程，但不能替代辨别钓鱼网站。'],
    cardIds:['url','domain','dns','ip','http','https','tcpip','packet'],
    quizIds:[4,5,6,7,8,9]
  },
  {
    unit:'网络设备',
    title:'路由器、局域网和无线网络',
    keyPoints:['路由器连接不同网络并转发数据。','局域网是在较小范围内连接设备形成的网络。','无线网络通过无线信号让设备接入网络。'],
    difficultPoints:['家庭网络里路由器、Wi-Fi、局域网常一起出现，学生容易把设备、信号和网络范围混为一谈。'],
    commonMistakes:['认为 Wi-Fi 信号强就一定网速快。','把局域网直接等同于互联网。','不清楚路由器的“转发数据”作用。'],
    breakthroughs:['用教室机房、家庭 Wi-Fi 场景分析设备如何连接。','区分“设备”“连接方式”“网络范围”：路由器是设备，Wi-Fi 是无线连接方式，局域网是范围。'],
    cardIds:['router','lan','wifi'],
    quizIds:[10,11]
  },
  {
    unit:'网页制作',
    title:'HTML 结构、标签、超链接与 CSS 分工',
    keyPoints:['HTML 用标签描述网页内容和结构。','标题、段落、图片、超链接承担不同结构作用。','CSS 控制颜色、字体、间距和布局等样式。'],
    difficultPoints:['标签需要成对、嵌套和层次清楚，初学者容易漏写结束标签。','学生容易把“结构”和“样式”混为一谈。','链接和图片需要正确路径，路径错误会导致资源打不开。'],
    commonMistakes:['把 HTML 当成美化网页的主要工具。','标签嵌套混乱或忘记闭合。','超链接文字只写“点击这里”，不能表达去向。','图片路径错误却以为是浏览器坏了。'],
    breakthroughs:['用“骨架和衣服”类比：HTML 是骨架，CSS 是衣服。','用错误示例展示：少一个结束标签或路径写错会造成什么结果。','制作小网页时先写结构，再调样式。'],
    cardIds:['html','tag','heading-paragraph','image-media','link','css','selector','web-layout'],
    quizIds:[12,13,14,15]
  },
  {
    unit:'互联网应用',
    title:'云服务、协同和分享权限',
    keyPoints:['云存储把文件保存在网络服务器上。','云计算把计算任务交给网络中的服务器完成。','分享权限决定别人能否查看、下载或编辑文件。'],
    difficultPoints:['“云”不是天上的云，而是远程服务器提供的存储和计算服务。','分享链接很方便，但权限设置不当会带来安全风险。'],
    commonMistakes:['认为文件上传到云端就绝对安全。','公开分享包含个人信息或作品原文件。','只保存一份云端文件，不做备份。'],
    breakthroughs:['用网盘、在线文档、小组协作场景说明云服务。','用“只读、可编辑、有效期、公开/私密”四个维度检查分享链接。'],
    cardIds:['collaboration','cloud-storage','cloud-computing','data-backup','sharing-permission'],
    quizIds:[]
  },
  {
    unit:'网络安全',
    title:'个人信息保护和常见网络风险',
    keyPoints:['姓名、电话、地址、验证码、定位和照片都可能涉及个人信息。','强密码应较长、复杂，不同账号尽量不共用。','钓鱼链接会伪装成正规网站骗取账号和验证码。'],
    difficultPoints:['学生容易只关注“密码”，忽视验证码、定位、照片、快递单等信息。','安全措施不是单一工具，防火墙、强密码、谨慎点击都只是多层防护的一部分。'],
    commonMistakes:['把验证码当成普通数字告诉别人。','认为安装防火墙或杀毒软件就万事大吉。','看到 HTTPS 和小锁就放松对钓鱼网站的判断。'],
    breakthroughs:['用真实生活场景判断：陌生链接领奖、账号异常短信、索要验证码、公开分享照片。','把安全方法分成“少泄露、强密码、慎点击、会核对、能求助”。'],
    cardIds:['personal-info','info-leak','password','verification-code','malware','firewall','phishing','https'],
    quizIds:[5,16,17,18]
  },
  {
    unit:'数字素养',
    title:'数据、信息和可靠判断',
    keyPoints:['数据是原始记录，信息是加工后有意义的内容。','判断信息要看来源、证据和时间。','网络文明要求真实、友善、合法、负责任地表达。'],
    difficultPoints:['学生容易把看到的数字、截图、短视频都当成可靠信息。','网络谣言常利用情绪化标题和大量转发制造可信错觉。'],
    commonMistakes:['认为转发多就一定真实。','只看一个搜索结果就下结论。','忽视数字足迹和版权问题。'],
    breakthroughs:['用“来源—证据—时间—多方核对”四步判断信息。','把数据加工成结论的过程可视化，区分数据和信息。'],
    cardIds:['data-info','reliable-source','network-rumor','digital-footprint','digital-copyright','digital-citizenship'],
    quizIds:[19]
  },
  {
    unit:'人工智能',
    title:'智能工具、算法推荐和隐私',
    keyPoints:['智能工具可以辅助识别、推荐、回答和整理信息。','算法推荐会根据行为数据推测兴趣。','向智能工具输入内容时仍要保护隐私。'],
    difficultPoints:['学生容易把智能工具的回答当成标准答案。','推荐内容越看越相似，可能造成视野变窄。'],
    commonMistakes:['不核对来源，直接复制智能工具回答。','把真实姓名、住址、电话、验证码输入到智能工具中。','认为推荐给自己的内容就是全部事实。'],
    breakthroughs:['使用智能工具后必须回到教材、可靠来源或练习题核对。','提问前先检查是否包含个人敏感信息。'],
    cardIds:['ai','ai-privacy','algorithm-recommend','reliable-source'],
    quizIds:[19]
  }
];

const conceptGraphGroups = [
  { title:'互联网基础链', category:'网络基础', desc:'从网络整体到网页访问工具，建立“互联网不等于万维网”的认识。', steps:[
    { cardId:'internet', relation:'承载服务' },
    { cardId:'www', relation:'通过网页呈现' },
    { cardId:'browser', relation:'输入地址' },
    { cardId:'url' }
  ] },
  { title:'访问网页链', category:'网络协议', desc:'说明浏览器如何按规则向服务器请求网页资源。', steps:[
    { cardId:'browser', relation:'发送请求' },
    { cardId:'url', relation:'确定资源' },
    { cardId:'http', relation:'规定请求/响应' },
    { cardId:'server-client' }
  ] },
  { title:'安全访问链', category:'网络安全', desc:'理解 HTTPS 的作用边界：保护传输，但仍要辨别网站真假。', steps:[
    { cardId:'http', relation:'加入加密和证书' },
    { cardId:'https', relation:'保护传输' },
    { cardId:'personal-info', relation:'仍需防范' },
    { cardId:'phishing' }
  ] },
  { title:'地址解析链', category:'网络协议', desc:'把“看得懂的网址”转换为网络中可定位的地址。', steps:[
    { cardId:'domain', relation:'交给 DNS' },
    { cardId:'dns', relation:'解析为' },
    { cardId:'ip', relation:'定位设备' },
    { cardId:'router', relation:'转发数据' },
    { cardId:'packet' }
  ] },
  { title:'协议分层链', category:'网络协议', desc:'用分层思想理解复杂通信为什么可以有序完成。', steps:[
    { cardId:'tcpip', relation:'体现' },
    { cardId:'protocol-layer', relation:'参考模型' },
    { cardId:'osi', relation:'帮助分析' },
    { cardId:'packet' }
  ] },
  { title:'网页结构链', category:'网页制作', desc:'网页先有清楚结构，再加入内容和跳转。', steps:[
    { cardId:'html', relation:'由标签组成' },
    { cardId:'tag', relation:'组织' },
    { cardId:'heading-paragraph', relation:'插入' },
    { cardId:'image-media', relation:'连接' },
    { cardId:'link' }
  ] },
  { title:'样式布局链', category:'网页制作', desc:'区分 HTML 负责结构、CSS 负责表现。', steps:[
    { cardId:'html', relation:'提供结构' },
    { cardId:'css', relation:'通过选择器作用于' },
    { cardId:'selector', relation:'控制' },
    { cardId:'web-layout' }
  ] },
  { title:'云服务应用链', category:'互联网应用', desc:'理解在线协同、云端存储计算与权限设置的联系。', steps:[
    { cardId:'collaboration', relation:'依托' },
    { cardId:'cloud-storage', relation:'需要' },
    { cardId:'sharing-permission', relation:'配合' },
    { cardId:'data-backup', relation:'保障' },
    { cardId:'cloud-computing' }
  ] },
  { title:'个人信息保护链', category:'网络安全', desc:'从信息泄露风险出发，选择合适的防护措施。', steps:[
    { cardId:'personal-info', relation:'泄露会造成' },
    { cardId:'info-leak', relation:'可通过' },
    { cardId:'password', relation:'和' },
    { cardId:'verification-code', relation:'共同保护' },
    { cardId:'firewall' }
  ] },
  { title:'信息判断链', category:'数字素养', desc:'从原始数据到可靠信息，需要加工、判断和文明传播。', steps:[
    { cardId:'data-info', relation:'需要核对' },
    { cardId:'reliable-source', relation:'防止' },
    { cardId:'network-rumor', relation:'遵守' },
    { cardId:'digital-citizenship' }
  ] },
  { title:'智能工具使用链', category:'人工智能基础', desc:'智能工具能辅助学习，但要保护隐私并核对结果。', steps:[
    { cardId:'ai', relation:'可能基于' },
    { cardId:'algorithm-recommend', relation:'使用时注意' },
    { cardId:'ai-privacy', relation:'并核对' },
    { cardId:'reliable-source' }
  ] }
];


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
  internet: 'u1', 'internet-development': 'u1', 'internet-features': 'u1', 'internet-impact': 'u1',
  www: 'u3', browser: 'u3', url: 'u3', 'server-client': 'u3', 'search-engine': 'u3', 'keyword-search': 'u3', http: 'u3', https: 'u3',
  tcpip: 'u2', 'protocol-layer': 'u2', osi: 'u2', ip: 'u2', 'public-private-ip': 'u2', domain: 'u2', dns: 'u2', packet: 'u2', router: 'u2', lan: 'u2', wifi: 'u2',
  html: 'u4', tag: 'u4', 'heading-paragraph': 'u4', 'image-media': 'u4', link: 'u4', css: 'u4', selector: 'u4', 'web-layout': 'u4', markdown: 'u4', collaboration: 'u4',
  'cloud-storage': 'u5', 'cloud-computing': 'u5', 'data-backup': 'u5', 'sharing-permission': 'u5', 'internet-plus': 'u5', 'smart-transport': 'u5', 'online-learning': 'u5', ai: 'u5', 'algorithm-recommend': 'u5',
  'data-info': 'u6', 'digital-footprint': 'u6', 'personal-info': 'u6', 'info-leak': 'u6', password: 'u6', 'verification-code': 'u6', malware: 'u6', firewall: 'u6', phishing: 'u6', 'digital-copyright': 'u6', 'network-rumor': 'u6', cyberbullying: 'u6', 'digital-citizenship': 'u6', 'ai-privacy': 'u6', 'reliable-source': 'u6'
};

const unitCardIds = {
  u1: ['internet', 'internet-development', 'internet-features', 'internet-impact', 'internet-plus', 'smart-transport'],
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

knowledgeCards.push(
  { id:'internet-development', title:'互联网发展', category:'网络基础', icon:'🌱', page:'综合', summary:'互联网在协议标准、网络结构和应用创新中不断发展。', detail:'互联网从早期网络逐步发展为全球性信息基础设施，TCP/IP、万维网、IPv6 等创新都推动了它的发展。', example:'从电子邮件、网页浏览到移动互联和在线学习，互联网服务越来越丰富。', mistake:'不要把互联网发展理解成某一个 App 的更新。', tags:['互联网','发展','创新'] },
  { id:'internet-features', title:'互联网应用特征', category:'网络基础', icon:'🧭', page:'综合', summary:'互联网应用具有开放、共享、连接、实时和智能化等特征。', detail:'互联网让用户可以获取信息、发布内容、协同合作，并通过智能工具获得更个性化的服务。', example:'在线协作文档、短视频推荐、实时导航都体现了互联网应用特征。', mistake:'互联网应用便利的同时，也需要注意隐私、版权和信息判断。', tags:['开放','共享','连接','智能'] },
  { id:'internet-impact', title:'互联网影响', category:'网络基础', icon:'🌍', page:'综合', summary:'互联网改变学习、生活、文化传播和行业服务方式。', detail:'在线学习、网上购物、移动支付、智慧交通等都体现了互联网对社会生活的影响。', example:'学生可以在线学习课程，也可以通过网络与同伴协作完成作品。', mistake:'不能只看到便利，还要看到信息安全、数字足迹和网络责任。', tags:['影响','生活','学习','社会'] }
);

knowledgeCards.forEach(card => {
  const key = unitKeyForCard(card.id);
  card.bookUnitKey = key;
  card.bookUnit = unitNameByKey(key);
  card.originalCategory = card.originalCategory || card.category;
  card.category = card.bookUnit;
});

quizData.push(
  {id:61, unit:'网络原理', dimension:'网络原理', cardId:'internet-development', page:'综合', question:'互联网发展过程中，哪类因素持续推动它变得更开放、更互联？', options:['协议标准、网络结构和应用创新','只更换电脑外壳','减少网络连接','只改变字体颜色'], answer:0, explanation:'互联网发展离不开协议标准化、网络结构优化和应用创新。'},
  {id:62, unit:'网络原理', dimension:'网络原理', cardId:'internet-features', page:'综合', question:'在线协作文档体现了互联网应用的哪种特征？', options:['多人连接与协同共享','完全离线工作','只能单人编辑','与网络无关'], answer:0, explanation:'在线协作文档体现了互联网的连接、共享和协同特征。'},
  {id:63, unit:'网络原理', dimension:'网络原理', cardId:'internet-impact', page:'综合', question:'互联网对学习的影响更准确的是？', options:['提供在线资源和协作方式，但也需要自律和判断','让人不用理解知识','只能娱乐不能学习','一定让所有信息都正确'], answer:0, explanation:'互联网支持在线学习和协作，但学习者仍需要理解、练习和判断信息质量。'},
  {id:64, unit:'互联网基础', dimension:'网络原理', cardId:'internet', page:'8', question:'为什么不能把互联网理解成某一个网站？', options:['互联网是许多网络互联形成的基础设施，网站只是其中的服务内容','网站一定比互联网大','互联网只能在本地使用','网站和网络完全无关'], answer:0, explanation:'互联网是底层网络基础，网站和网页服务只是依托互联网运行的一部分。'},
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
);

quizData.forEach(question => {
  const key = unitKeyForCard(question.cardId);
  question.bookUnitKey = key;
  question.unit = unitNameByKey(key);
  question.dimension = question.unit;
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
