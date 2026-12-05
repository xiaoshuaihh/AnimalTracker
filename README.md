# 神奇动物在哪里 · Campus Wildlife

2026 AI Vibe Coding 大赛<br>
主办单位｜香港中文大学（深圳）人文社科学院跨文化交流学科部

2026 AI Vibe Coding Competition<br>
Presented by the Division of Intercultural Communication<br>
School of Humanities and Social Science<br>
The Chinese University of Hong Kong, Shenzhen

[中文](#中文) · [English](#english)

## 中文

### 为谁解决什么问题

「神奇动物在哪里」面向香港中文大学（深圳）的师生。校园动物的目击照片、地点和时间容易散落在相册和聊天里，之后很难查到在哪里见过某种动物，或判断多次目击是否属于同一个体。平台把日常观察集中到校园地图和个体档案，也为鸟撞、车辆碰撞等疑似受伤事件提供单独的登记和授权查看入口。

### 使用方法

| 要做的事 | 操作 |
| --- | --- |
| 找动物 | 在「首页」按动物类别和标签筛选，点地图标记查看对应地点的记录。「发现」按时间展示观察动态，右上角搜索可按动物名称、标签、地点或备注查找。 |
| 发布观察 | 先在「我的」注册或登录，再点首页「我要记录神奇动物」或底部「＋」里的「记录观察」。选择文字、照片、视频或录音，填时间与地点，再选择类别和标签。可以手动选地点或自填，也可以授权浏览器定位并确认它建议的校园点位。视频和录音单文件上限为 25 MB。 |
| 关联个体 | 不确定个体时直接保存观察。认识这只动物时选择已有档案，第一次见到尚无档案的个体时可以随记录新建。也可从「动物档案」直接新增个体。档案展示标签、外观、性别、健康状况等，以及已有观察。足迹虚线按时间连接同一个体有已知坐标的目击点。 |
| 回看与纠错 | 在「我的」查看关联过或收藏的动物、成就墙、昵称、头像和设备权限。在观察详情可直接修改本人记录，或就他人的记录提交修改申请，由管理员审核。 |
| 登记特殊事件 | 从底部「＋」选「记录特殊事件」，填写鸟撞、车辆碰撞或其他疑似受伤情况。「发现 → 特殊事件」可查看有权限的记录。提交事件不会通知救援人员，急需帮助时请联系校园安保或相关管理人员。 |

特殊事件的详情和照片仅向提交者、审核通过的账号以及管理员开放。选填的联系方式目前随事件详情一起返回给能查看该事件的账号，请按需填写。动物保护协会成员和校级相关管理人员可填写所属组织和校内邮箱申请权限。管理员可审核权限申请和修改申请，管理不当的观察与事件记录。核心管理员还可管理用户角色。

### AI 工具与分工

- **Codex** 仅用于生成项目初版代码。
- **VS Code 中的 Cline 插件与 DeepSeek API** 用于全部后续代码迭代。团队提出功能需求与交互调整，将试用反馈整理为修改任务，由 Cline 调用 DeepSeek API 实现。
- **ImageGen** 用于生成内置示例动物图片。示例记录为虚构数据，界面有示例标记。
- 当前版本由用户手动选择类别、标签和关联个体。早期试验的 AI 图片识别已从本分支移除。

### 真实用户反馈与改进

以下为两位试用者的匿名反馈。

| 试用者 | 试用任务与反馈 | 对应改进 |
| --- | --- | --- |
| 试用者 1 | 试用注册登录、上传观察及查看动物轨迹地图。反馈原地图固定、交互不灵活，部分校园点位定位不准。希望能缩小地图查看更大范围，并将上园、中园、下园分成三张地图。 | 接入 OpenFreeMap 与 MapLibre GL JS，地图支持拖动和缩放，团队手动校准了校园地点坐标。受技术限制，三个独立地图未实现。当前仍使用一张地图标注三个校园区域。 |
| 试用者 2 | 试用注册登录、上传和查看观察记录、浏览「发现」。反馈原「物种」栏里校园里的猫都归为「家猫」，难以区分，希望按「白猫」「狸花猫」等特征标记。 | 日常观察和动物档案改用按动物类别组织的「标签」。可选择多个预设标签，也可新增自定义标签。首页可按类别和标签筛选观察。 |

## English

### Who it is for and what problem it solves

Campus Wildlife is for students and staff at The Chinese University of Hong Kong, Shenzhen. Sighting photos, locations, and times often end up scattered across camera rolls and chats, making it hard to find earlier sightings or tell which ones involved the same animal. The platform combines everyday sightings on a campus map and in individual animal profiles. It also lets users report incidents such as bird-window strikes and vehicle collisions through a restricted section.

### How to use it

| Task | Steps |
| --- | --- |
| Find sightings | Open **首页 (Home)**, filter by animal category and tag, and tap a map marker to see records for that location. **发现 (Discover)** lists recent sightings. Use the search icon to look for an animal name, tag, place, or observation note. |
| Log a sighting | Register or sign in under **我的 (My account)**. Select **我要记录神奇动物 (Log a sighting)** on Home, or choose **记录观察 (Log a sighting)** from the bottom **＋** menu. Pick text, photo, video, or audio, then add the time, location, category, and optional tags. Select or type a location, or allow browser location to suggest a campus spot for you to confirm. Video and audio files are limited to 25 MB each. |
| Link an animal | Save the sighting on its own if you are unsure which animal you saw. If you recognize it, link an existing profile or create one for an animal that does not have a profile yet. **动物档案 (Animal profiles)** also lets you create a standalone profile. Profiles show traits, sex, health, tags, and past observations. Dashed lines join confirmed sighting locations for the same individual in time order. |
| Revisit and correct records | **我的 (My account)** shows animals you observed or bookmarked, the achievement wall, nickname and avatar controls, and device permissions. Open a sighting to edit your own record or request a correction to another user's record for admin review. |
| Report an incident | Select **记录特殊事件 (Report an incident)** from the bottom **＋** menu. Find reports you can access under **发现 → 特殊事件 (Discover → Special incidents)**. Filing a report does not dispatch help. Contact campus security or the appropriate campus staff for urgent situations. |

Incident details and photos are available to the submitter, approved accounts, and administrators. Optional contact details are currently included in the incident details for anyone with access to the report. Animal Protection Association members and relevant university staff can apply with their affiliation and campus email. Administrators can review incident access and correction requests and moderate observation and incident records. Core administrators can also manage user roles.

### AI tools and team contributions

- **Codex** was used only to generate the initial codebase.
- **The Cline extension for VS Code and the DeepSeek API** were used for all subsequent code iterations. The team defined feature and interaction changes and turned tester feedback into revision tasks. Cline called the DeepSeek API to implement them.
- **ImageGen** generated the sample animal photos. The sample sightings are fictional and labeled in the interface.
- In the current version, users supply animal categories, tags, and individual matches. The early AI image-identification experiment was removed from this branch.

### Real user feedback and changes

The feedback below comes from two anonymized testers.

| Tester | Tasks and feedback | Changes made |
| --- | --- | --- |
| Tester 1 | Registered and signed in, uploaded sightings, and viewed animal tracks. They found the original fixed map inflexible and some campus locations inaccurate. They asked to zoom out for a broader view and wanted separate maps for the Upper, Middle, and Lower Campus. | We integrated OpenFreeMap and MapLibre GL JS so users can pan and zoom, and manually calibrated campus location coordinates. Technical constraints prevented the three-map design. The current map labels all three areas on a single view. |
| Tester 2 | Registered and signed in, uploaded and viewed sightings, and browsed Discover. They found that the original **Species** field grouped campus cats under **Domestic cat**, making it hard to tell them apart. They suggested tags based on visible traits, such as **white cat** or **brown tabby**. | Everyday sightings and animal profiles now use category-specific tags. Users can select multiple preset tags or add their own. Home can filter sightings by category and tag. |

## 本地运行 / Run locally

需要 Node.js 24 或更新版本。/ Requires Node.js 24 or later.

```bash
npm ci
npm run dev
```

默认访问 `http://127.0.0.1:4173`。首次启动会在 `.local/` 创建 SQLite 数据库和媒体目录，并自动运行迁移。底图使用 MapLibre GL JS 和 OpenFreeMap 的 OpenStreetMap 矢量瓦片，无需地图 API Key。浏览器需要支持 WebGL 并能访问瓦片服务。对外部署时使用 HTTPS 以支持浏览器定位、相机和麦克风权限。

Open `http://127.0.0.1:4173` by default. On first start, the app creates the SQLite database and media directory under `.local/` and applies migrations. The map uses MapLibre GL JS and OpenFreeMap vector tiles based on OpenStreetMap. It requires WebGL and access to the tile service, and uses no map API key. Serve via HTTPS outside loopback to support browser location, camera, and microphone permissions.

## 自托管 / Self-hosting

- 用 `npm start` 启动。Linux 可用 [systemd 示例](deploy/animaltracker.service)，通过 [环境变量示例](.env.example) 配置数据目录、核心管理员用户名（`EVENT_ADMIN_USERNAMES`）和示例数据开关（`WILDLIFE_DEMO_DATA=0`）。使用 HTTPS 反向代理时转发 `Host` 和 `X-Forwarded-Proto`。
- 媒体默认存放在数据目录的 `images/` 下。启用腾讯云 COS 时，配置 `WILDLIFE_STORAGE=cos` 及相应的 `WILDLIFE_COS_*` 变量。媒体仍从应用的 `/media/` 路由读取。已有文件可用 [迁移脚本](scripts/migrate-media.mjs) 的 `upload`、`verify`、`pull` 模式迁移、核对或回迁。
- 可选安装 FFmpeg，支持视频转码和封面生成。升级前备份 SQLite 和媒体。可用 `npm run check` 检查代码语法，`npm run build` 生成托管构建产物。

- Start with `npm start`. On Linux, see the [systemd template](deploy/animaltracker.service). Use the [example environment file](.env.example) to configure the data directory, core admin usernames (`EVENT_ADMIN_USERNAMES`), and demo data (`WILDLIFE_DEMO_DATA=0` to disable). An HTTPS reverse proxy should forward `Host` and `X-Forwarded-Proto`.
- Media is stored in `images/` under the data directory by default. To use Tencent Cloud COS, set `WILDLIFE_STORAGE=cos` and the relevant `WILDLIFE_COS_*` variables. The app still serves files through its `/media/` route. See the [migration script](scripts/migrate-media.mjs) for `upload`, `verify`, and `pull` modes.
- FFmpeg is optional and enables video transcoding and cover generation. Back up SQLite and media before updating. Run `npm run check` for syntax checks and `npm run build` for the hosted build artifact.

猫咪档案可通过 `CAT_FUNDRAISERS_JSON` 配置已核实的义卖商品，包含名称、价格及 HTTPS 购买链接。默认不展示商品。/ Cat profiles can display verified fundraiser items from `CAT_FUNDRAISERS_JSON`, including a title, price, and HTTPS purchase link. The catalog is empty by default.
