# 个人主题网站 · 星尘档案（Stardust Portfolio）

> **声明：本项目由空目录创建。** 从空白文件夹开始，按「先规划、后生成、再审查」的人机协同流程逐步搭建，未使用任何整站模板、开源主题或他人项目；站点全部内容均为本人真实信息。

| 项目 | 内容 |
| --- | --- |
| 站点名称 | 星尘档案 · Stardust Portfolio |
| 作者 | 黎维盛 |
| 学号 | 2024103021110 |
| 班级 | 24HCIP卓越网络工程师1班 |
| 学校 / 专业 | 广东科技学院 · 网络工程 |
| 所在城市 | 广东 · 东莞 |
| 课程 | 《AI 编程》课程大作业 |
| 完成时间 | 2026 年 12 月 |
| 技术栈 | 原生 HTML5 + CSS3 + JavaScript（ES6），零框架、零第三方依赖 |

---

## 一、建设清单（四区块）

| 区块 | 锚点 | 主要内容 | 对应评分点 |
| --- | --- | --- | --- |
| ① 首页 | `#home` | 姓名与学号的显著展示、身份标签、站点介绍、数据概览（作品数 / 技能数 / 兴趣标签数）、行动按钮 | 首页与站点介绍 5 分 |
| ② 个人档案 | `#profile` | 个人简介、基本信息（姓名 / 学号 / 班级 / 学校专业 / 城市 / 星座）、技能与专长（自评进度条 + 标签）、兴趣清单 | 技能／兴趣标签与专长 4 分 |
| ③ 主题内容展示 | `#works` | 成果卡片（网站、摄影集、课程实训与实验）、成长经历时间线、12 张摄影作品（分类筛选 + 灯箱查看） | 经历与内容时间线 4 分；成果与内容展示 5 分 |
| ④ 联系反馈 | `#contact` | 联系表单（姓名 / 邮箱 / 主题 / 留言，含前端校验与错误提示）、邮箱 / 电话 / QQ、位置信息 | 联系表单及校验 5 分；社交链接与位置信息 2 分 |

此外还实现了：响应式布局（最窄 **320px** 正常显示）、深色／浅色主题切换（记忆用户选择）、平滑过渡与滚动入场动画、摄影灯箱（键盘 / 滚轮 / 触摸滑动）、语义化标签、全站图片 `alt`、统一命名规范、`prefers-reduced-motion` 降级。

---

## 二、文件结构规划

```text
个人主题网站/
├── index.html                 # 唯一页面：四区块单页结构
├── css/
│   └── style.css              # 设计变量、主题、布局、组件、响应式
├── js/
│   ├── main.js                # 导航、主题切换、滚动入场、返回顶部
│   ├── gallery.js             # 作品分类筛选与灯箱
│   └── form.js                # 联系表单校验与反馈
├── images/
│   ├── favicon.svg            # 站点图标（手写 SVG）
│   └── photos/
│       └── photo-01.webp … photo-12.webp   # 本人摄影作品（WebP 压缩）
├── docs/                      # 过程证据与文档
│   ├── 开发过程记录.md         # 提示词、生成结果、重构与调试记录
│   ├── 项目开发说明.md         # 一页版建设清单、AI 标注、真实性说明、版权声明
│   ├── 项目开发说明.docx       # 同上，Word 版
│   ├── console/               # 调试前后的 Console 输出记录
│   └── screenshots/           # 桌面端、移动端、深色／浅色等截图
├── tools/
│   └── build-photos.py        # 一次性图片处理脚本（统一 WebP 与命名）
├── README.md                  # 本文件
└── .gitignore
```

### 命名规范

- 目录与文件统一 **小写 + 连字符（kebab-case）**：`build-photos.py`、`photo-01.webp`。
- 图片按「语义 + 两位序号」命名：`photo-01.webp` … `photo-12.webp`，不使用空格、中文、括号等字符。
- CSS 类名使用 BEM 风格（`hero__title`、`skill-card__bar`），状态类以 `is-` / `has-` 前缀（`is-active`、`is-open`）。
- 元素 `id` 使用驼峰或语义短横线（`themeToggle`、`photoGrid`），与 JS 变量保持一致。

---

## 三、本地运行

方式一（推荐，等同 Live Server）：

```bash
# 任选其一，在项目根目录执行
python -m http.server 5500
npx serve .
```

然后浏览器访问 <http://localhost:5500>。VS Code 中也可直接右键 `index.html` → **Open with Live Server**。

方式二：双击 `index.html` 直接打开（已对 `file://` 协议做兼容处理，主题切换与表单校验均可使用）。

> 说明：本站为纯静态站点，无后端。联系表单只在本地完成校验与提示，不会上传任何数据；提交后可生成一封邮件草稿，由本人手动确认发送。

---

## 四、AI 辅助情况与人工审查

- AI 参与环节：项目结构生成、HTML 骨架与文案初稿、CSS 主题变量与响应式断点、JS 交互逻辑初稿、README 与开发文档初稿。
- 人工审查修改点（详见 `docs/开发过程记录.md`）：英文 `lang` 修正为 `zh-CN`、移除 Google Fonts 外链改用系统字体、补齐图片 `alt` 与 `width/height`、修复控制台报错、修正 320px 下的横向溢出、把占位文案替换为本人真实信息等。
- 全部 AI 生成内容均已逐行阅读、修改与验证，页面功能与内容由本人负责。

第三方素材：**无**。页面所有照片为本人使用手机（REDMI K90）拍摄，图标为手写 SVG，星空与光晕背景为纯 CSS 绘制，字体使用操作系统自带字体，不引入任何第三方图片、字体或图标库。详见 `docs/项目开发说明.md` 的版权声明。

---

## 五、预览截图

| 截图 | 说明 |
| --- | --- |
| [desktop-dark.jpg](docs/screenshots/desktop-dark.jpg) | 桌面端 1440px · 深色模式整页 |
| [desktop-light.jpg](docs/screenshots/desktop-light.jpg) | 桌面端 1440px · 浅色模式整页 |
| [mobile-dark.jpg](docs/screenshots/mobile-dark.jpg) | 移动端 390px · 深色模式整页 |
| [mobile-light.jpg](docs/screenshots/mobile-light.jpg) | 移动端 390px · 浅色模式整页 |
| [mobile-320-hero.png](docs/screenshots/mobile-320-hero.png) | 极窄屏 320px · 首屏 |
| [mobile-320-profile.png](docs/screenshots/mobile-320-profile.png) | 极窄屏 320px · 个人档案 |
| [lightbox.jpg](docs/screenshots/lightbox.jpg) | 作品灯箱（深链接 `#photo-03` 直达） |
| [console-errors.png](docs/screenshots/console-errors.png) | 调试前后的 Console 对照 |
| [git-log.png](docs/screenshots/git-log.png) | Git 提交历史与全局配置 |

---

## 六、版本历史

```text
1. 6f2cfaf  初始化项目结构
            —— 空目录创建；index.html 骨架、css/、js/、images/、docs/ 与 README、.gitignore
2. d50bb05  feat: 实现深浅色切换、作品灯箱与联系表单校验
            —— 四区块完整页面与样式、三个 JS 模块、12 张 WebP 作品
3. 2210fbd  fix: 修复分享按钮报错、hidden 失效与 320px 横向溢出
            —— 按 Console 报错逐条修复，补充 docs/console 证据与截图
4. 34a8e22  docs: 补充开发过程记录与一页式项目开发说明
            —— 开发过程记录、项目开发说明（md + docx）、README 完善
5. （本次） chore: 归档最终的提交历史截图
            —— 用最终哈希重新导出 docs/screenshots/git-log.png
```

提交信息采用「类型: 说明」规范（`feat` / `fix` / `docs`），首次提交为规定的「初始化项目结构」，其后每次提交只做一类改动。

---

## 七、调试记录

调试在 Live Server（本地 `http.server` 等效环境）中进行，使用浏览器开发者工具观察 Console 与 Network。完整原文见：

- `docs/console/before-fix.txt` —— 修复前的 Console 原始输出
- `docs/console/after-fix.txt` —— 修复后的复测结果（0 报错、0 个 4xx/5xx）
- `docs/开发过程记录.md` —— 报错原因、定位过程与修复代码

修复后的复测结论：在 320px / 390px / 1440px 三种宽度下，`scrollWidth` 与视口宽度一致，无横向溢出；14 张图片全部加载成功；Console 无异常与错误日志。
