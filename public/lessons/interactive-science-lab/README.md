# 第五课 · 让科学变得触手可及——人机交互与 AI 跨学科实验室

武汉市吴家山中学 AI科学社，高中社团 45 分钟个人选题课。每位学生带走一张个人选题卡，能邀请一位路人在 30 秒内完成一次有反馈的科学体验。

## 上课

1. 将整个文件夹复制到白板电脑。若收到 ZIP，先全部解压。
2. 双击 `启动第五课.bat`。脚本使用 Windows 自带的 PowerShell，在本机回环地址启动静态文件服务，并在默认浏览器打开课件。建议使用 Edge 或 Chrome。上课时保留命令窗口，结束时关闭窗口或按 Ctrl+C。固定地址为 `http://127.0.0.1:8745/`。
3. 点右上角“全屏”。老师可先打开同目录的 `plan.html` 查看或打印教案。投球实验可从首页直接进入。
4. 直接双击 `index.html` 也可使用课件。为持续找回清单，始终使用同一种打开方式、同一个浏览器和浏览器配置。file 模式的本地存储行为取决于浏览器；课堂优先使用 BAT。端口已被其他程序占用时，启动窗口会给出提示。
5. 课件使用系统字体、本地 WebP、原生 JavaScript 和 Canvas。声音由 Web Audio 合成，需手动开启。手势实验可点击“开启摄像头动作识别”。浏览器在本机加载随包的手部关键点模型与 WASM；指尖移动定位，捏合抓取，松开投放。请使用 BAT 的回环地址或 HTTPS。镜头不可用时，鼠标、触屏和按钮仍可完成活动。声音可视化也支持主动开启麦克风。离开实验即停止采集，音视频不会保存或上传。运行课件无需安装 Python、Node 或联网。明确点击“原作/报道”才会前往外部网站，离线时看本地素材即可。

## 个人学习路线

| 时间 | 学生要完成的事 | 页面 |
|---|---|---|
| 0—5 分钟 | 固定初速，比较三个角度的射程与滞空时间 | 首页 → 试一试投球 |
| 5—12 分钟 | 对照遮阳帘与瞳孔的输入、处理、输出，用手势调音量动图解释反馈怎样引起下一次操作 | 技术启发 |
| 12—20 分钟 | 比较钠、铜与水的虚拟现象，体验细胞历险，再浏览 AI 综合案例 | 创意展览、互动实验台 |
| 20—35 分钟 | 个人选择一项科学和一项创意实验，写一条预测与实际观察 | 互动实验台 |
| 35—45 分钟 | 独立投票、填写创意、保存个人卡，试讲 30 秒 | 项目选题 |

仅一块大屏时，几位学生轮流操作，全班同步在纸上独立预测、画分镜、交个人卡。教师可代为逐人录入，或按举手数登记投票。多机情况下各机独立保存；教师收各机导出的文本即可汇总。

## 选题与保存

- 六大学科共 37 项可操作实验。原有 19 个基础方向加上投球、钠的性质与细胞历险；AI 综合内直接显示本馆 3 项基础实验、5 个真实案例和 10 个学生创意方向。每项均设有独立本地图、难度、操作、知识、问题和摊位应用。
- 在“项目选题”先输入个人代号，可建立个人收藏；第一次填写代号时会接收本机尚未署名的临时收藏。详情中的“用它写我的选题”会将资料带入表单。参考选题可选“自己的创意”。
- 输入个人代号、项目名称、学科、互动、科学问题和创意。预测与观察可一并录入或交纸卡。保存后可以编辑，同一代号和项目名重复保存会更新。共用白板换人时输入新的个人代号。
- 个人投票使用代号，同一代号再次投票会更新选择。“自己的创意”可录入文字。教师代录只用于尚未逐人投过的举手票。
- 本机汇总包含该浏览器中所有个人卡。以“导出汇总”保存 UTF-8 文本。浏览器清理站点数据或退出隐私窗口可能清空记录。数据存在本机 localStorage，不会自动发送或同步。

## 系统与人机交互动图

在“技术启发”先比较同一束光在电子系统和生物系统中的响应，再沿着“手掌高度 → 音量状态 → 屏显 → 再操作”走一遍反馈回路。两处都可以播放、暂停、逐步推进和复位。动画按教学节奏分段呈现，时间间隔与生理反应速度无关。减少动态效果的设备保留逐步图示和文字说明。瞳孔反射只画出与光照响应有关的主要环节。[OpenStax 对光反射](https://openstax.org/books/anatomy-and-physiology-2e/pages/16-3-the-cranial-nerve-exam)

## 三项重点实验与动作输入

| 实验 | 怎样操作 | 课堂核对 |
|---|---|---|
| 投球轨迹 | 固定初速 12 m/s，分别按 30°、45°、60° 投球；镜头模式捏合瞄准、抬高或降低手、松手投球 | 水平地面、起落等高、忽略空气阻力时，射程依次约 12.71、14.68、12.71 m。两条互余角轨迹滞空时间不同。 [OpenStax 抛体运动](https://openstax.org/books/physics/pages/5-3-projectile-motion) |
| 钠的性质 | 镜头前捏取钠或铜并移到水杯松开；先后改变样品或指示剂，区分气泡和溶液颜色两类证据 | 模型演示钠浮、游动、熔成小球并生成氢气与氢氧化钠。铜作为常温水中的对照样品。 [RSC 钠](https://edu.rsc.org/download?ac=11162) |
| 细胞历险 | 鼠标、触屏、方向键或真实指尖引导觅食。金色是当前可吞食目标，接触棕红色捕食者会损失能量 | 每 4 点能量解锁一档虚构形态，12 点完成挑战。食物与能量是游戏机制；种群演化发生在多个世代。 |

手势依赖存放在 `vendor/hand/`，含 @mediapipe/tasks-vision 0.10.14、SIMD 与非 SIMD 两套 WASM，以及 Google 手部模型 float16/1。模型 SHA-256 为 `fbc2a30080c3c557093b5ddfc334698132eb341044ccee322ccf8bcf3607cde1`。[MediaPipe 官方说明](https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker/web_js) · [软件许可](vendor/hand/LICENSE.txt)

## 内容与科学核对

| 实验 | 模型与检查点 |
|---|---|
| 反射与折射 | 光从空气以 45° 入射 n=1.500 的玻璃，折射角约 28.1°。反向临界角约 41.8°。箭头表示传播，角度以法线为基准。 [OpenStax 光的折射](https://openstax.org/books/college-physics-2e/pages/25-3-the-law-of-refraction) |
| 指示剂 | 石蕊约 pH 4.5—8.3 转色。酚酞约 pH 8.2—10 由无色变粉红，强碱中可褪色。紫甘蓝仅示范围，其颜色依制备条件而异。 [指示剂范围](https://glaserr.missouri.edu/vitpub/teaching/CHINA2016/SP16_N04_Paragraphs.pdf) · [强碱端变化](https://chemistry.ucdavis.edu/sites/g/files/dgvnsk196/files/inline-files/CHE%202A%20SLM%202024SS%20v1.pdf) · [紫甘蓝](https://www.iit.edu/stemexpo/pastpresentations) |
| 分子积木 | H₂O 为弯曲形、CO₂ 直线形、CH₄ 四面体构型。数量仅在预设例子中匹配，不由分子式普遍推断唯一结构。 [OpenStax 分子构型](https://openstax.org/books/chemistry-2e/pages/7-6-molecular-structure-and-polarity) |
| 进入细胞 | 动物与植物细胞均有细胞膜、细胞核及线粒体的典型示例。叶肉例示叶绿体、大型中央液泡与细胞壁。 [OpenStax 真核细胞](https://openstax.org/books/biology-2e/pages/4-3-eukaryotic-cells) |
| 太阳系 | 水、金、地、火、木、土、天王、海王。使用近似公转周期，同一模拟时钟；距离与天体大小独立缩放，轨道简化为共面圆。 [NASA 行星资料](https://science.nasa.gov/solar-system/planets/) · [行星参数表](https://nssdc.gsfc.nasa.gov/planetary/factsheet/) |
| 函数魔术师 | 等距直角坐标，直线 y=bx+c 与抛物线 y=ax²+bx+c。a=0 时降次，b=0 的一次函数族退化为常数。 |
| 手部关键点与评分 | 预设手部展示腕点及五指共 21 点。模仿评分比较模拟双臂四段的方向角，分母 180°；同一骨架与零偏差应得 100。 [Google Hand Landmarker](https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker) |

展品的科普边界写在知识说明或实验“教学模拟”段中。例如磁感线在磁体外从 N 极指向 S 极，动脉按血流方向命名，DNA 中 A—T、C—G 互补，月球轨道倾斜使每次新月未必发生日食。封面是帮助辨认选题的概念图；定量读数来自可操作实验。

## 教师选片在课件里的位置

八条原作链接配有本地文字观察任务，按主题出现在教学环节，也可从相关实验的详情找到。访客主动点击才会在新标签页打开抖音。

| 放映位置 | 教师提供的原作 |
|---|---|
| 技术启发 · 摄像头与动作识别 | [手势交互陶间](https://v.douyin.com/7pwTg4VujlE/)（连续塑形与换釉） · [将代码把海藏在现实中](https://v.douyin.com/hn9j5MNWEzU/)（手势与图层） |
| 跨学科创意展览 | [AI 手势交互的各科课件](https://v.douyin.com/q3baadg6xj0/)（AR 科学可视化） |
| AI 综合 · 从真实作品找玩法 | [吉他和弦小工具](https://v.douyin.com/9s2xzBQZSMs/) · [让花在指尖绽放](https://v.douyin.com/C3rQZbAiDFw/) · [用代码把自己置身水中](https://v.douyin.com/UQfXmUY41UE/) · [hi.jessie 的手势表情包](https://v.douyin.com/n-EPLSGBGeY/) |
| AI 综合 · 从创意到产品 | [千万不要让美术生用上 Codex](https://v.douyin.com/v20g53AEnkQ/)（主题、视觉提示、分镜） |

## 五件案例与本地素材

| 课堂展名 | 实际参考与课堂改编 |
|---|---|
| 手势表情包生成器 | hi.jessie 的动作匹配、自定义绑定与多人玩法。 [抖音原作](https://www.douyin.com/video/7658075658585345393) · [新榜报道](https://cp.newrank.cn/article/detail/34670) · [原作者识别引擎](https://github.com/jiaxiwangau-star/gesto-engine) |
| 隔空粒子控制 | 视频演示手掌张合与粒子扩散。课堂用短按、长按、双击演示不同事件。 [B站作品](https://www.bilibili.com/video/BV1bv27BLEYn/) |
| 隔空触摸海洋 | 希彼赫的原作是用 Loot 模拟手势水波。“隔空触摸海洋”是课堂展名，鱼群与引导任务为改编。 [抖音原作](https://www.douyin.com/video/7643352316838257216) |
| 世界上最爽的哈基米模拟器 | 马克杯 MarkCup 的点按音画作品，课堂分析重复点击、声音反馈和节拍。 [B站原作](https://www.bilibili.com/video/av116951305164019/) |
| 手势控制花朵 | 两指距离控制花开进度的作者项目，附另一则花开交互影像。 [作者仓库](https://github.com/mouadox-san/flower-bloom-gesture-controller) · [数字艺术实验室的B站作品](https://www.bilibili.com/video/BV1zhU6BPEMp/) |

`art/gesto-panel.webp` 为原作者开放的 Gesture Trainer 训练面板实机截图，截图裁取上传图、命名、录制手势的控件区。本地随附原作者完整许可与署名 [GESTO-NOTICE.txt](art/GESTO-NOTICE.txt)。其余案例原片和平台封面的再分发许可未确认，课堂使用自制动态示意和原作链接。

34 张项目概念图使用内置 ImageGen 制作并存入 `art/`。首页主图复用官网木质实验室插画，新增三张实验图从真实 Canvas 运行画面截取。原有项目图分成四张九宫格图版生成，逐格切出与选题对应的 WebP。科学读数、模型结构图、原创五段案例机制动画、表情包与电子宠物均由本地代码绘制。

## 官网接入与前四课衔接

以 [官网](https://sherlock-ccnu.github.io/ai-science-club/) 和 [GitHub 仓库](https://github.com/sherlock-ccnu/ai-science-club) 为基线。官网使用 React 19、Vite 6、CSS、Tabler 图标和局部 Three.js，GitHub Pages 通过项目子路径发布。首页以象牙白、森林绿和暖木色组织社团介绍、项目探索、学习资源与课前准备，课程卡进入独立 HTML。第五课首页卡沿用现有样式；课件沿用象牙白纸色、森林绿、宋体标题和木质实验室插画。

第一课认识 LLM 到智能体；第二课制作和实测截图工具；第三课比较提示词、学习网页事件与状态并调试 3D 银河；第四课把天气 API 接入穿衣和校园农场应用。第五课把“输入—判断—反馈—测试”迁移到校内真实观众的 30 秒摊位体验。

官网源码位置为 `public/lessons/interactive-science-lab/`，首页入口在 `src/App.jsx`。静态课件也可整目录复制给学生。复测记录见同目录的《离线测试结果.md》。
