# dsh-skill-library

DSH 的「技能库」页：把技能和 MCP 当成可管理的能力资产——看清哪些是随安装包来的**原生技能**、哪些是自己能改能删的**自定义技能**，并且在这里创建、导入、编辑、删除技能包，登记与删除自定义 MCP 服务器；内置 MCP 与插件注册的技能只给说明和去插件页的入口，不在这里编辑。

界面按交互稿落地：页头「能力资产」+ 两个 tab（技能 / MCP）。**没有「指令规范」tab**——指令规范属于智能体编辑页的职责，技能库里只保留能被引用和被执行的东西。

## 装法

在 dsh profile（如 `~/.dsh/profiles/web/`）的 `package.json` 里加链接依赖，并把包名加进 `dsh.profile.bundles`：

```json
{
  "dependencies": {
    "@local/dsh-skill-library": "link:D:/project/dhsEDR/dsh-os/dsh-skill-library"
  },
  "dsh": {
    "profile": {
      "bundles": ["dsh-base", "dsh-web-app", "...", "@local/dsh-skill-library"]
    }
  }
}
```

装完重启 `dsh web`（新增 bundle 与 `inject` 变更不走 `patchReload: live`）。

## 入口

页面注册在 `main` slot 的两个 key 上：

- `domains.skills`，priority `-1` —— 覆盖 `@local/dsh-sidebar-domains` 那个只读技能列表，所以侧栏「技能库」直接打开这个页面，不改任何配置；
- `skills.library`，priority `0` —— 没装 sidebar 插件时的直达 key，自定义侧栏条目把 target 填 `skills.library` 也能进来。

## 原生技能与自定义技能

这是这个页面唯一的分档口径，`scanAll()` 用它决定卡片 badge、是否可编辑、能不能删：

| 分档 | 来源（origin） | 目录 | 可写 |
| --- | --- | --- | --- |
| 原生技能 `builtin` | `bundled` / `filesystem` / `dsh-office` | `$DSH_BUNDLED_SKILL_DIR`、`@deepseek-ai/dsh-agent-preset/skills`、`@deepseek-ai/dsh-skill-office/assets` | 否 |
| 自定义技能 `platform` | `user-dsh` | `$DSH_HOME/skills`（默认 `~/.dsh/skills`） | 是，可增删改 |

自定义技能只有 `$DSH_HOME/skills` 一个来源：`~/.agents/skills` 与 profile patch 里的 `skillRoots` 都不再读取，`platformRoots()` 无参、返回单元素数组。同 id 冲突时先扫到的胜出，顺序是「自定义根 → 内置根」，与 DSH 自己的 registry rank 一致。

连接器包（`packages/connector/*`）**不算内置技能**：其中的 Notion / Linear / 腾讯文档 注册的是一个 MCP 服务，只出现在 MCP 页的内置组；飞书 / 钉钉 / 企业微信 / 腾讯会议 注册的是 CLI 账号加一个入口技能，那个技能走下面的「插件注册技能」。

卡片上的来源小字由 `originLabel()` 翻译：`user-dsh` → 「自定义目录」，`filesystem` → 「内置」，`dsh-office` → 「Office 插件」，不把内部根名直接抛给用户。

原生技能随安装包发布，卡片和抽屉都显示锁标记，底部按钮换成「复制到自定义目录」——复制出来的是 `<id>-copy`（重名继续 `-copy-2`），落在自定义目录里、状态是草稿，改完发布即可。

## 插件注册技能（第三类，不进卡片网格）

有一类技能不在任何目录里：插件在运行时通过 `ctx.skills.registerProvider()` 注册，`ctx.skills.list()` 里 `provider` 不是 `filesystem` / `runtime` 的条目就是它们——`dsh-cua`、`dsh-official-plugins`、`dsh-personalized-pages`、`dsh-windows-acl`，以及装了 CLI 之后才出现的连接器入口技能（`feishu`、`dingtalk`、`wecom`、`tencent-meeting`）。

判据与呈现：

- 数据源是 `ctx.skills.list()`，不是目录扫描；`asString(item.provider)` 落在本地集合外的才算，同名只留一条。
- 与目录扫描结果按 id 去重：目录里有同名技能时以目录行（资产）为准，`office` 就属于这种情况，不会重复出现。
- 不进 `counts.all` / `platform` / `builtin`，单独计 `counts.plugin`；技能 tab 底部一条只读横条列出「已就绪 n 个：provider · 名称」，右侧「去插件页」（`ctx.layout.selectPanel('plugins')`）。
- 不给编辑、删除、复制、勾选：它们的文件在插件自己的下载缓存里、随 CLI 卸载消失，也从不复制进技能集。

## 内置 MCP 与自定义 MCP

MCP 列表按 `mcp-manager` 的两种来源分两组，判据是 `list()` 返回的 `configured` 字段：

| 分档 | 判据 | 来源 | 可写 |
| --- | --- | --- | --- |
| 内置 MCP `builtin` | `configured === false`，只存在于 `registrations` | 插件在 `apply` 里调 `ctx.mcpManager.register()` 注册的托管服务（如走 OAuth 的 Notion、腾讯文档） | 否，不逐条列出，只给一张入口卡跳插件页的「连接器」分组 |
| 自定义 MCP `custom` | `configured === true` | profile 的 `cordis.patch.yml` 里 `mcp-manager.config.servers.<name>`（本页新增的，或手工写的） | 是，可增删改 |

内置 MCP 的 `saveMcp` / `removeMcp` 在宿主侧被直接拒绝（返回 `error.mcpBuiltin`），不是靠前端藏按钮；前端只是不渲染编辑/删除，避免点了才报错。内置组也不渲染逐条卡片：这些条目的授权、启停、账号都在插件页的「连接器」分组，页面只给一张入口卡和「去插件页配置」按钮（`ctx.layout.selectPanel('plugins')`），卡片文案带上已登记的服务名与数量。


## 数据在哪

- 技能包：`<自定义目录>/<id>/SKILL.md`，frontmatter 写 `name` / `description` / `group` / `tags` / `whenToUse`，正文就是 Markdown 内容；
- 版本与草稿态：`<自定义目录>/<id>/history.json`，形如 `{"status":"draft","version":"v2","versions":[{"version":"v1","at":"...","note":"..."}]}`，发布一次版本号 +1；
- 资源文件：技能包内 `references/`、`scripts/`、`assets/` 三个目录，抽屉里新增的路径前缀不在其中会被拒绝，`..` 一律拒绝；
- MCP：不落自己的文件，走 `ctx.get('settings').mutate('mcp-manager', …)` 写 profile 的 `cordis.patch.yml` 里 `mcp-manager` 的 `servers.<name>`，所以重启后仍在，且对全局生效。

## HTTP API

宿主半用 `ctx.webServer.register` 挂了一张 `prefix: /api/skill-library`、`auth: 'anonymous'` 的路由表（本机回环使用）：

| 方法 | 路径 | 作用 |
| --- | --- | --- |
| GET | `/api/skill-library/state` | 技能列表 + MCP 列表 + 目录与计数元信息 |
| GET | `/api/skill-library/skill?id=` | 单个技能：正文、whenToUse、版本记录、关联智能体、资源文件 |
| POST | `/api/skill-library/skill/save` | 新建/保存，`mode` 为 `draft` 或 `publish`；带 `files[]` 时一并写资源文件 |
| POST | `/api/skill-library/skill/delete` | 只允许删可编辑（自定义目录）的技能 |
| POST | `/api/skill-library/skill/copy` | 原生技能复制到自定义目录，返回新 id |
| POST | `/api/skill-library/skill/import` | 从本地目录或单个 `.md` 复制进自定义库，重名自动加序号 |
| POST | `/api/skill-library/mcp/save` | 新增/覆盖一个自定义 MCP 服务器（stdio 或 Streamable HTTP）；内置注册拒绝写入 |
| POST | `/api/skill-library/mcp/delete` | 删除一个自定义 MCP 服务器；内置注册拒绝删除 |

失败一律返回 `{ ok: false, error: 'error.<原因>' }`，前端 `request()` 把 `error.` 前缀的 key 统一翻译成当前语言，调用方直接渲染。

## 页面结构

- **技能 tab**：工具行（搜索 / 刷新 / 导入技能 / 创建技能）→ 筛选行（全部·自定义技能·原生技能 分段 / 全部状态 / 卡片·列表视图切换）→ 卡片网格。卡片左上书本图标、名称用等宽字体、右上 badge 区分原生与自定义、描述三行截断、来源小字、底部一段分割线后放只读锁或草稿/已发布状态，右侧箭头进抽屉。页脚给出自定义技能目录、技能总数与两档计数。
- **技能抽屉**：名称、描述、分组、标签四个字段 + 四个子 tab——技能内容（Markdown / 预览切换）、资源文件（新增/移除/编辑）、版本记录（表格）、关联智能体（反查 `~/.dsh/agent-studio/agents/*.json` 的 `skills.ids`）。底部左边是发布态，右边是删除 / 保存草稿 / 发布新版本。
- **MCP tab**：工具行（刷新 / 新增服务器 + 「自定义 n · 内置 n」计数）→ 两个分组 section：自定义 MCP（卡片带编辑、删除）、内置 MCP（标题旁一句来源说明 + 一张入口卡：已登记的服务名与「去插件页配置」按钮）。空态按组分别给文案，自定义组引导去新增、内置组指向插件页的连接器分组。
- **MCP 抽屉**：服务器名称、连接方式 radio（本地进程 stdio / 远程服务 Streamable HTTP）、启动命令 + 工作目录、启动参数 JSON 数组、环境变量 JSON 对象、超时毫秒；远程模式换成服务地址。JSON 在提交前解析，格式不对就地报错、不发请求。内置 MCP 打开时标题是「MCP 服务器：<名字>」、顶部提示由插件注册不可改，不给保存。

## 本地化

- 界面文案全部走 `ctx.locale`：`apply` 里 `ctx.locale.register('skillLibrary', { zh, en })`，两份字典内联在 `client.js` 顶部（client 是单文件 bundle，读不到外部 JSON），`main` 槽位注册时声明 `locale: 'skillLibrary'`，组件从 props 拿到 `t(key, params)`；
- 宿主的错误、以及 `list.emptyHint` 这类带目录的文案同样走 key + 参数，前端只负责渲染；
- `locale/zh.json`、`locale/en.json` 是插件市场条目的标题与一句话描述，`docs/DETAIL.md` 是长文档。

## 已知边界

- 「目录模式」下拉已下线：自定义技能只有 `$DSH_HOME/skills` 一个来源，再做来源范围切换没有意义，筛选行只留「全部 / 自定义技能 / 原生技能」。要换口径改 `platformRoots()`。
- 「导入技能」填的是本地路径（目录或单个 `.md`），不做操作系统文件夹选择器——浏览器侧拿不到可靠路径，且 dsh web 可能跑在远端。
- 技能以目录内 `SKILL.md` 为准，`name` 缺省时用目录名；单文件 `<id>.md` 也能识别，但视为只读（没有可写的包目录）。
- 自定义目录为空时页面给的是空状态与路径提示，不会替你建目录；第一次「创建技能」保存时才 `mkdir`。
- 关联智能体是反向扫描文档得出的，只在打开抽屉时算，智能体改完技能勾选后需要重开抽屉。
- 原生技能的正文来自安装包，随插件升级而变；不要直接在里面写自己的流程，复制到自定义目录再改。
- 内置 MCP 需要装了走 `ctx.mcpManager` 的连接器（Notion、腾讯文档这类）才会出现；本机若一个都没有，内置组只显示入口卡的空态文案，属正常。入口卡的跳转依赖主面板 `plugins` 这个 panel key，没有插件页的 profile 里点击只会打一条 warn。
- MCP 的状态字段来自 `list()`，未探测/未连接时显示「未探测」，不代表配置无效。
