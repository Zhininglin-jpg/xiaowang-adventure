"""没有模型 API Key 时的本地兜底回答。

这里的内容面向学生展示，不能直接返回教材原文。
以后要新增本地模板，只需要在 FALLBACK_TEMPLATES 里增加一组关键词和答案。
"""

NO_KEY_MESSAGE = """老师还没有给小站配置问答钥匙，所以我现在只能先从课本资料里找答案。

如果想让我也能解释课外问题，请先在启动前设置 ZHIPU_API_KEY。"""


FALLBACK_TEMPLATES = [
    {
        "keywords": ["个人信息", "隐私", "泄露", "密码", "验证码"],
        "answer": """保护个人信息，可以记住一句话：少给、会藏、常检查。

① 少给：注册网站或使用软件时，只填写真正需要的信息。像身份证号、家庭住址、验证码、银行卡信息，不要随便告诉别人。

② 会藏：密码要设置得复杂一些，不要用生日、手机号，也不要所有网站都用同一个密码。验证码更不能发给陌生人。

③ 看清楚：遇到陌生链接、免费领奖、要求下载软件的消息，要先停一下，想想它是不是可能在骗你的信息。

④ 常检查：如果发现账号异常登录、收到奇怪短信，要及时改密码，并告诉家长或老师。

你可以这样记：个人信息就像自己的“小钥匙”，不能随便交给别人。""",
    },
    {
        "keywords": ["HTML", "网页", "标签", "超链接", "CSS"],
        "answer": """网页可以想成一本会跳转的电子小书。

① HTML 负责搭骨架：标题、段落、图片、链接这些内容，主要靠 HTML 放到网页里。

② 标签像小纸条：它告诉浏览器“这段是标题”“这段是段落”“这里是一张图片”。

③ 超链接像传送门：点一下，就能从一个页面跳到另一个页面。

你可以这样记：HTML 管内容和结构，CSS 管颜色和样子。""",
    },
    {
        "keywords": ["IP", "域名", "DNS", "网址", "URL"],
        "answer": """访问网站就像寄快递，也需要地址。

① IP 地址像真正的门牌号，网络设备靠它找到服务器。

② 域名像好记的名字，比如我们更容易记住网站名称，而不是一长串数字。

③ DNS 像地址簿，负责把域名翻译成 IP 地址。

你可以这样记：域名给人看，IP 给网络设备找路。""",
    },
    {
        "keywords": ["HTTP", "HTTPS", "安全", "证书"],
        "answer": """HTTP 和 HTTPS 都和网页传输有关，但 HTTPS 更重视安全。

① HTTP 像普通明信片，传输规则清楚，但内容可能被别人看到。

② HTTPS 像加了锁的信封，会对传输内容进行保护。

③ 登录账号、支付、填写个人信息时，要特别留意网址前面是不是 https，以及浏览器有没有小锁标志。

你可以这样记：多了 S，可以理解成多了一层 Safety（安全）。""",
    },
]


def find_template_answer(question: str) -> str:
    """按关键词查找本地模板答案。"""
    for item in FALLBACK_TEMPLATES:
        if any(word in question for word in item["keywords"]):
            return item["answer"]
    return ""


def build_local_answer(question: str, material: str, pages) -> str:
    """生成无 API Key 时的本地学生版回答。"""
    answer = find_template_answer(question.strip())

    if not answer and material.strip():
        short_lines = [line for line in material.splitlines() if len(line) >= 8][:4]
        answer = "这个问题可以先这样理解：\n\n"
        for index, line in enumerate(short_lines, 1):
            answer += f"{index}. {line}\n\n"
        answer += "你可以这样记：先抓住关键词，再回到课本对应页面看看例子。"

    if not answer:
        return NO_KEY_MESSAGE

    pages = [str(page) for page in pages if page]
    if pages:
        answer += f"\n\n---\n📖 课本里可以回到第 {', '.join(dict.fromkeys(pages))} 页再看看"
    return answer
