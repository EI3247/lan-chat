# LAN Chat (局域网即时通讯与私有文件网盘)

**中文说明文档** | [English](README_EN.md)

> **作者**: [@EI3247](https://github.com/EI3247)  
> **开源地址**: [https://github.com/EI3247/lan-chat](https://github.com/EI3247/lan-chat)  
> **开源协议**: [MIT License](LICENSE)

专为局域网环境设计的轻量级即时通讯、私人网盘与 WebRTC P2P 大文件直传系统。  
后端采用 **FastAPI + SQLite** 单文件架构，前端使用 **原生 HTML5 / CSS3 / JavaScript** 构建，无额外 Node.js 编译构建链。支持单 Docker 容器一键交付，也支持宿主机免容器直接运行。适用于家庭 NAS、工作室、小团队及实验室内部协同。

> 💡 **访问优化建议**：若配合反代将局域网 IP 映射为自定义短域名（如 `http://chat.lan` 或 `http://l.com`），局域网内所有手机、电脑、平板打开浏览器即可直达，无需记忆IP。

---

## 📸 界面预览

### 💬 即时通讯

![聊天主界面](docs/shot-chat.jpg)

**发送消息实时动图演示：**

![发送消息演示](docs/demo-send.gif)

### 🔍 全局搜索（关键词 + 按时间双模式）

![全局搜索](docs/shot-search.jpg)

### 📁 双模式网盘（公开 / 私人 + Quick Drop）

![网盘页面](docs/shot-files.jpg)

### 🛡️ 管理后台（暗号进入，消息/用户/文件/配置全量管理）

![管理后台](docs/shot-admin.jpg)

### 📱 移动端适配

<div align="center">
  <img src="docs/shot-mobile.jpg" width="320" alt="移动端">
</div>

---

## ✨ 核心能力与功能实现

### 1. 账号体系与身份码机制 (`id_code`)
* **零门槛即开即用**：首次访问只需填写昵称并选择头像，无需复杂的账号密码注册。
* **唯一身份码生成**：首次进入系统自动分配一个 6 位唯一随机身份码。用户可在个人设置页随时将其修改为自定义身份码。
* **个人密码加固**：身份码默认作为唯一凭据；用户亦可选择性设置个人密码增加私密性。
* **跨设备与跨浏览器身份恢复**：更换设备、切换浏览器或清除浏览器缓存后，在登录页输入「身份码（+密码）」，即可立即继承原账号所有数据（头像、私人消息、个人文件）。
* **无感数据合并**：若在恢复原身份前已在临时会话中发送过消息或文件，在完成身份绑定时系统会自动将当前临时数据完整合并挂载至目标账户下，避免数据丢失。

### 2. 即时通讯系统
* **高并发实时通讯**：基于 WebSocket 连接池实现全双工消息广播与定向推送，支持文字、表情、图片、音视频与任意格式文件附件。
* **消息生命周期控制**：
  * **在线编辑**：消息发出后支持二次编辑修改。
  * **撤回与恢复**：用户可撤回自身消息，亦可主动恢复撤回内容；管理员在后台具备全量消息还原与审计能力。
  * **可见性动态切换**：支持将群聊消息一键设为私人可见（或反向公开），切换后消息自动刷新时间戳并重新置顶于时间线。
* **长文本与排版自适应**：超长文本消息自动折叠并提供渐变展开交互；输入框（Composer）采用悬浮胶囊设计，支持随内容实时自适应撑开高度（限制最大屏高，避免遮挡视口）。
* **用户资料与在线状态检测**：点击头像呼出名片面板，展示加入时间、活跃记录、来源 IP 及历史发言，并具备实时在线状态探测。

* **拖放式文件上传（桌面端）**：在 PC 上可将文件直接拖入消息输入框，自动加入待发送队列，确认后再发送；拖入文件夹会被自动忽略。

### 3. WebRTC P2P 大文件高速直传
* **点对点直连传输**：两台局域网设备间直接建立 WebRTC 数据通道（RTCDataChannel），数据流全程仅在客户端之间传输，**不经过服务端中转、不消耗服务器存储空间与网络带宽**。
* **单连接多文件队列**：支持批量勾选多个文件一次性发送。接收端仅需点击一次确认，系统自动复用同一条数据通道按队列分片传输所有文件。
* **传输控制与流量调节**：支持单文件最大 5GB，采用 64KB 分片机制与动态流量控制（缓冲区监控），两端实时同步文件索引与进度百分比，支持在等待确认及传输阶段随时单方取消。
* **局域网连接约束**：当前默认采用无 STUN/TURN 的纯内网直连架构，适用于同一局域网拓扑；若经由公网穿透访问，P2P 通道可能受限于 NAT 穿透而退回普通上传。

### 4. 双模式网盘与 Quick Drop 快捷投递
* **公私双模式网盘 (`/files`)**：
  * **公开网盘**：集中呈现聊天室中所有公开共享的历史文件。
  * **私人网盘**：切换私人视角，专属管理与查看用户标记为私人的文件。
  * **「我的上传」独立过滤**：支持按当前登录用户精准筛选所有上传记录。
  * **文件管理交互**：支持快捷设为私人/公开、撤回文件、下载与链接复制。
  * **原始文件名落盘**：上传文件在 `data/uploads/` 中直接使用原始文件名（同名自动追加 ` (1)`、` (2)`），在 NAS 目录里可直接按名字找到，无需对照数据库查 UUID。
  * **纯文本在线编辑**：支持文本格式文件在线免解压读取预览，所有者支持直接在线编辑并保存更新。
* **Quick Drop（免入库目录投递）**：
  * 面向 NAS 用户设计的免上传通道：直接将任意文件拷贝或移动至宿主机 `./data/quick_drop/` 文件夹中。
  * 网盘页面在请求时**实时扫描目录动态呈现**，无需通过浏览器上传，不写入 SQLite 数据库，文件标注为「快捷分享」。
* **响应式瀑布流布局**：
  * 网盘采用多列自适应瀑布流布局，移动端保持 2 列紧凑排布，宽屏 PC 自动扩展至 5 列。
  * 图片与视频自动生成缩略图，并对列表底部遮罩进行了精细化透视调优，保证滚动到底部时卡片文字清晰可读。

* **文件类型图标识别**：
  * 内置 **18 个手绘 SVG 类型图标**（APK 安卓机器人、EXE 四格窗、压缩包拉链、PDF/DOC/XLS/PPT 文档、代码、图片/视频/音频、字体、数据库、光盘镜像、密钥等），按扩展名自动匹配，未知类型回落到通用页面图标。
  * 网盘列表、聊天附件卡片、文件详情弹窗与搜索结果统一展示，26px 小尺寸下也能靠形状与配色区分类型。

### 5. 隐蔽管理入口与后台运维 (`/admin`)
* **暗号式后台登录**：前端界面完全隐藏管理后台入口与按钮。管理员只需在**主聊天输入框内输入「自定义暗号」并直接发送**，系统自动完成鉴权并无缝跳转至 `/admin` 管理控制台。
* **全量数据审计与管理**：
  * **用户管理**：服务端分页检索全部用户基础信息、来源 IP 及最近活动时间。
  * **消息审计**：全量检索历史消息，支持强制编辑、物理删除与撤回恢复。
  * **文件管理**：集中管理存储文件，支持缩略图预览、强制删除与类型筛选。
  * **配置热更新**：动态配置站点标题、欢迎提示语、普通访问密码、超级管理密码及上传文件大小上限（MB，输入 0 为不限制）。
  * **系统运行时信息**：以 Tab 形式集成版本与运行环境数据（Python 版本、运行时主机名、真实数据路径等）。

### 6. 全端适配与轻量 WebView 兼容
* 深度适配桌面端、平板与移动端各种尺寸屏幕。
* **轻量内核兼容方案**：针对安卓低版本内核、X 浏览器及各类 App 内置 WebView 做了多层兼容保障：
  * 对不支持 HTML5 原生 `<dialog>` 的环境提供自动 CSS / JS 模态层降级。
  * 全量移除可选链操作符等现代 ES 语法，采用兼容语法避免解析中断。
  * 针对部分 WebView 在 WebSocket 连接时不携带 Cookie 的情况，内置 `/api/ws-token` 鉴权补偿机制。

* **可添加到桌面 / 主屏（PWA）**：内置 Web App Manifest 与多尺寸应用图标，Android Chrome、iOS Safari 与桌面浏览器均可将其安装为独立图标，全屏无浏览器界面运行。

---

## 🚀 快速启动与部署方式

本项目提供两种部署方式：**Docker 容器部署（推荐）** 与 **宿主机原生直接运行（免 Docker）**。

### 方式一：使用 Docker Compose（推荐，容器隔离）

```bash
# 在项目目录下执行：会装好 lan-chat 命令行工具并启动容器
sudo bash install.sh
```
默认配置下服务将运行在 `http://你的局域网IP:1111`。

装好之后，宿主机**任意目录**都可以直接使用 `lan-chat` 管理服务（更新 / 状态 / 日志 / 备份）。

> 密码等配置推荐复制 `.env.example` 为 `.env` 后修改（Compose 会自动读取）：
> `cp .env.example .env && vi .env`，改完执行 `docker compose up -d` 生效。
> 密码项留空即免密登录。

> 只想手动跑容器也可以：`docker compose up -d --build`，之后再单独执行
> `sudo install -m 755 lan-chat /usr/local/bin/lan-chat` 把命令行工具装进系统。

#### `docker-compose.yml` 配置说明
```yaml
services:
  lan-chat:
    build:
      context: ./app
      args:
        # apt 换国内源加速；海外服务器可在 .env 中设 APT_MIRROR=（留空）跳过
        APT_MIRROR: "${APT_MIRROR-mirrors.aliyun.com}"
    container_name: lan-chat
    restart: unless-stopped
    ports:
      # 对外端口，可通过 .env 的 PORT 调整（容器内固定 1111）
      - "${PORT:-1111}:1111"
    command: ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "1111", "--proxy-headers", "--forwarded-allow-ips", "*"]
    environment:
      # 以下各项均可在项目目录的 .env 文件中覆盖（参考 .env.example）
      LANCHAT_ACCESS_PASSWORD: "${LANCHAT_ACCESS_PASSWORD-change_this_access_password}"
      LANCHAT_ADMIN_PASSWORD: "${LANCHAT_ADMIN_PASSWORD-change_this_admin_password}"
      LANCHAT_ADMIN_MAGIC_CODE: "${LANCHAT_ADMIN_MAGIC_CODE-change_this_magic_code}"
      LANCHAT_SECRET_KEY: "${LANCHAT_SECRET_KEY-change-this-secret-lan-chat-key}"
      LANCHAT_DATA_DIR: "/data"
      LANCHAT_SITE_TITLE: "${LANCHAT_SITE_TITLE-LAN Chat}"
      LANCHAT_WELCOME: "${LANCHAT_WELCOME-局域网聊天室}"
      LANCHAT_FILES_TITLE: "${LANCHAT_FILES_TITLE-文件目录}"
    volumes:
      - ./data:/data
```

---

### 方式二：宿主机原生运行（免 Docker，支持真实局域网 IP 审计）

适合没有 Docker 的 Linux、macOS、Windows 主机、树莓派或老旧小主机：

#### 1. Linux / macOS
```bash
# 赋予执行权限并直接启动（脚本会自动创建 Python 虚拟环境并安装依赖）
chmod +x start.sh
./start.sh
```

#### 2. Windows
直接双击运行仓库根目录下的 **`run.bat`** 即可。

> 💡 **宿主机运行优势**：可直接透传真实局域网 IP（如 `192.168.1.x`），便于后台审计与管理。可选安装 `ffmpeg` 以支持视频缩略图生成。

---

## 🔄 更新升级

更新只替换 `app/` 目录，`data/`（数据库与上传文件）和 `docker-compose.yml`（密码、端口等配置）不会被改动。

```bash
lan-chat update
```

脚本会自动比对 GitHub 最新版本、备份当前版本、重建容器，并在健康检查失败时回滚到更新前的版本。

登录后台也可以在「版本」页点「检查更新」，检测到新版本时会直接给出更新命令。

> 从旧版本升级：旧版本上传的文件在 `data/uploads/` 里是 UUID 命名。升级后执行一次改名脚本即可改回原始文件名（不改数据库以外的任何内容，重名自动追加序号）：
>
> ```bash
> docker exec lan-chat python /app/scripts/rename_uploads.py
> ```

没装命令行工具时（例如手动 `docker compose up` 部署的），也可以直接跑脚本：

```bash
cd <项目目录>
sudo bash update.sh      # 更新
sudo bash install.sh     # 顺带把 lan-chat 命令装进系统
```

### 命令行工具

部署时执行过 `install.sh` 就已经装好了，宿主机任意目录可用：

```bash
lan-chat update      # 检查并更新到最新版本
lan-chat status      # 查看项目目录、当前版本、容器状态与数据量
lan-chat logs [N]    # 查看最近日志
lan-chat restart     # 重启容器
lan-chat backup      # 手动备份当前版本
lan-chat up          # 原地重建并启动容器
```

## 📁 目录结构与数据持久化

项目根目录：

```
├── app/                # 后端源码与前端静态资源
│   └── scripts/        # 维护脚本（容器内执行）：backfill_video_previews.py 重新生成缺失的视频预览图；rename_uploads.py 把旧版本的 UUID 文件名改回原始文件名
├── data/               # 持久化数据（见下）
├── docker-compose.yml  # 容器编排
├── install.sh          # 一键部署：装命令行工具 + 构建启动容器
├── update.sh           # 一键更新：备份 → 拉取最新版 → 重建 → 失败回滚
├── lan-chat            # 命令行工具源码（部署时装入系统）
├── start.sh / run.bat  # 宿主机原生模式启动脚本（Linux·macOS / Windows）
└── .env.example        # 环境变量模板（复制为 .env 后修改）
```

容器会将数据持久化在挂载的 `./data` 目录下：

```
data/
├── chat.db          # SQLite 数据库（用户信息、消息、文件索引）
├── uploads/         # 用户上传的文件存储（文件名为原始文件名，同名追加序号）
├── quick_drop/      # 快捷投递目录（直接扔进该目录的文件自动在网盘展示，不写库）
├── previews/        # 视频/图片自动生成的缩略图
├── avatars/         # 用户自定义头像
└── tmp_uploads/     # 大文件分片上传临时缓存
```

---

## ⚠️ 已知限制

- **P2P 直传仅在局域网可用**：默认不配置 STUN/TURN，公网穿透后通常无法建立直连（界面会提示对方离线）。
- **Docker bridge 模式下拿不到客户端真实 IP**：后台「来源 IP」显示的是容器网桥地址。需要真实 IP 审计请改用宿主机原生模式（`start.sh`）。
- **无端到端加密**：消息与文件在服务端明文存储，请勿直接暴露到公网；确需外网访问建议套 HTTPS 反向代理并做好访问控制。
- **无离线消息推送**：页面关闭后收不到通知。
- **PWA 完整安装依赖 HTTPS**：通过 `http://内网IP` 访问时，Android / 桌面 Chrome 只提供「添加到主屏幕」的快捷方式，不提供完整安装；iOS Safari 不受影响。
- **更新检查需要外网**：后台「检查更新」与 `lan-chat update` 需要能访问 github.com，纯内网环境会失败（不影响其他功能）。

## 🛠️ 技术栈

- **后端**：Python 3.11, FastAPI, Uvicorn, SQLite3, ffmpeg
- **前端**：原生 HTML5 / CSS3 / JavaScript (无额外 Node.js 构建链，轻量高效)
- **协议通信**：WebSocket (Hub 连接池) + WebRTC (RTCDataChannel)

---

## 📄 开源协议

本项目基于 [MIT License](LICENSE) 开源。

---

## ⚠️ 免责声明 / Disclaimer

1. **用途限制**：本项目仅供**个人学习、局域网家庭娱乐、科研与团队内部办公**等合法场景使用。
2. **严禁非法用途**：请在遵守当地法律法规的前提下使用本项目。**严禁将本项目用于任何形式的电信网络诈骗、网络赌博、传播违法违规/侵权内容、侵犯他人隐私或从事其他违法犯罪活动**。
3. **责任界定**：任何单位或个人由于违反法律法规或非合规使用本项目而导致的任何直接或间接法律责任与损失，均由**使用者本人独立承担**，项目作者及贡献者不承担任何连带责任。