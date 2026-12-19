[English](README.md) | 简体中文

# Gemini-chan Pet (`gemini-pet`)

在 Google Antigravity 输入栏右上角驻留、可自由漫步与交互的 **Q 版 Gemini娘（哈基米猫娘）** 桌宠插件：点击查看实时 **五小时额度** 与 **周额度**，并自带 **春樱 / 夏草 / 秋叶 / 冬雪冰封** 四季输入框主题特效。

![冬雪冰封输入框与 Gemini娘 坐姿](docs/winter-frost.png)

![点击展开实时额度气泡](docs/winter-bubble.png)

## 特性一览

### 1. 8 帧原版神韵 Q 版桌宠与细腻动画
- 基于中文社区经典 Gemini娘（蓝紫→青粉渐变长发、粉/金异色瞳、单弯钩呆毛、虹彩四角星发卡、猫耳猫尾、分离广袖与堆堆袜厚底鞋）二创制作的 8 帧高清透明 WebP 精灵，按**脸部中心与统一头比例**切片对齐，浅/深色背景零绿边：
  - `sit_idle`（常驻坐姿，双脚自然垂入聊天栏上沿内侧）
  - `sit_blink`（坐姿俏皮眨眼 + `:3` 摇尾）
  - `sit_happy`（点击捧星笑脸跃起 + 星尘特效）
  - `sit_sleep`（闲置 35s 后抱尾巴蜷坐打盹 + 漂浮 `z/Z`）
  - `walk_right` / `walk_left`（左右独立朝向小跑，**绝不镜像反转异色瞳和发卡**）
  - `sit_pout`（低额度 `<20%` 或被提起时的飞机耳委屈/惊讶表情）
  - `wave`（起身挥手打招呼）
- **提起 & 落下物理动画**：按住可上下左右自由提起，随拖拽速度产生钟摆摇荡；松手后按真实重力下落，落回聊天栏上沿时触发压扁回弹动画，并在裙底扬起对应季节的雪沫、花瓣、落叶或草光。

![8 帧切片总览（浅色 / 深色背景）](assets/preview_sheet.png)

### 2. 实时「五小时额度」与「周额度」看板
- Sidecar 仅使用 Antigravity 宿主注入的本机回环环境变量 `ANTIGRAVITY_LS_ADDRESS` 与 `ANTIGRAVITY_CSRF_TOKEN`，调用 `RetrieveUserQuotaSummary`（失败时回退 `GetUserStatus`）实时获取各模型池（如 `Gemini`、`Claude / GPT`）的 **五小时滚动额度** 与 **周额度**、剩余百分比及刷新倒计时。
- 通过 CDP `Runtime.addBinding` 与页面双向通信，点开气泡或点 `↻ 刷新` 即时同步最新数据，无额外监听端口；余量低于 `25%` 时自动亮起百分比小角标。

### 3. 四季输入框主题与框内落雪特效
默认按系统当前月份自动匹配季节，也可以在气泡底部点季节按钮循环切换 **`自动 / 春 / 夏 / 秋 / 冬 / 关`**：
- **冬雪（12–2 月）**：双层立体积雪毯 + 紫围巾迷你小雪人 + 四角冰晶霜花 + 顶沿迷你冰棱 + 聚焦态柔和冰蓝呼吸光晕 + **雪花穿透飘入输入框内部并柔和融化**。
- **春樱（3–5 月）**：嫩绿弧形春草 + 五瓣缺口樱花角饰 + 樱花瓣打旋飘散。
- **夏草（6–8 月）**：薄荷草坪 + 三叶草与高对比小雏菊 + 萤火光斑柔光浮游。
- **秋叶（9–11 月）**：暖琥珀光晕边框 + 雕刻五裂枫叶与扇形银杏叶 + 落叶飘落。
- 全部装饰层均为 `pointer-events: none`、`data-ag-no-i18n="1"`，支持浅色 / 深色双主题与 `prefers-reduced-motion`；切换为 `关` 或停用插件时 100% 还原原生输入框。

![秋叶主题预览](docs/autumn-leaves.png)

## 交互速查
| 操作 | 效果 |
| :--- | :--- |
| **单击角色** | 展开/收起额度气泡，同时触发捧星开心动画 |
| **按住拖拽** | 自由提起（飞机耳 + 物理摆荡），松手重力下落弹跳并记住新位置 |
| **双击角色** | 快速切换「漫步中 / 已固定」 |
| **气泡底部按钮** | 切换四季地板（`❄ 冬`）、切换漫步、立即刷新额度（`↻ 刷新`） |
| **`Esc` / 点击外部** | 关闭额度气泡 |

## 安装与使用

### 前置要求
- Node.js >= 20（Sidecar 运行时）
- Antigravity 开启本地 CDP 调试端口（例如已搭配 AgyTheme 启动方式，具备 `%APPDATA%\Antigravity\DevToolsActivePort`）

### 方式一：下载 Release 压缩包安装
1. 前往 [Releases](https://github.com/richuff/gemini-pet/releases) 下载 `gemini-pet-1.0.0.zip`。
2. 解压至插件目录（Windows：`%USERPROFILE%\.gemini\config\plugins\gemini-pet`；macOS / Linux：`~/.gemini/config/plugins/gemini-pet`）。
3. 启用插件：
   ```bash
   agy plugin enable gemini-pet
   ```

### 方式二：从源码构建与部署
```powershell
# 1.（可选）修改精灵原图后重新抠图并对齐头比例
python scripts/slice_sprites.py `
  --sheet "assets/sheets/sheet_sit.png:2:2:sit_idle,sit_blink,sit_happy,sit_sleep" `
  --sheet "assets/sheets/sheet_action.png:2:2:walk_right,walk_left,sit_pout,wave" `
  --scales "sit_idle=1.00,sit_blink=1.00,sit_happy=1.00,sit_sleep=0.98,walk_right=1.12,walk_left=1.14,sit_pout=1.14,wave=1.10" `
  --size 224 --out-dir assets

# 2. 将 sprites.json 内嵌打包生成 sidecars/gemini-pet/pet_ui.js
node scripts/build_pet_ui.mjs

# 3. 校验插件并打包发布包
agy plugin validate .
powershell -ExecutionPolicy Bypass -File scripts/package-release.ps1
```

## 目录结构
```text
gemini-pet/
├── plugin.json                        # Antigravity 插件清单
├── assets/
│   ├── logo.png                       # 插件图标
│   ├── preview_sheet.png              # 8 帧浅/深色背景抠图验收图
│   ├── sprites.json                   # 内嵌 WebP Base64 精灵图集
│   ├── frames/                        # 8 帧单张透明 PNG 切片
│   └── sheets/                        # 2×2 绿幕源图
├── docs/                              # README 展示截图
├── scripts/
│   ├── slice_sprites.py               # 绿幕抠图、去溢色、脸中心对齐与等头缩放
│   ├── build_pet_ui.mjs               # 打包生成带版本哈希的 pet_ui.js
│   └── package-release.ps1            # 校验并生成可发布 ZIP 包
└── sidecars/gemini-pet/
    ├── sidecar.json                   # Sidecar 启动配置
    ├── main.mjs                       # ConnectRPC 额度拉取 + CDP 注入与热重载
    ├── pet_ui.template.js             # 桌宠动画、物理与四季特效源码
    └── pet_ui.js                      # 打包产物（内嵌精灵图）
```

## 致谢与版权说明
- 角色设定参考中文社区广受喜爱的 **Gemini娘** 拟人形象，原版设定来自画师 **ZipZipPipe（胖次狐）**，相关公开设定索引参考开源仓库 [shuaizenge/ai-girls](https://github.com/shuaizenge/ai-girls)。本仓库仅用于个人学习与非商业同人二次创作展示，不包含原作者未公开商业素材。
- 代码部分采用 [MIT License](LICENSE) 开源。
