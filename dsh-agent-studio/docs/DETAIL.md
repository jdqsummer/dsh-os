# 智能体工作室

在 DSH 里新建和管理**业务智能体**：每个智能体是一份 JSON 文档，保存时被翻译成真正的 `@deepseek-ai/dsh-agent-preset` 声明，立即出现在新会话的预设选择器里，不需要重启 Host。

它解决的是同一个模型"干什么都像同一个助手"的问题：把角色、判据、工具、技能、交付方式和门禁写成一套可复用的配置，让一个智能体每次开工都从同样的约束出发。

## 界面

### 列表页

卡片列表，每张卡片是一个智能体：

- 名称、用途说明、类别、业务标签、标识 id 与最近更新时间；
- 技能数与工具数；
- 「用它开始」直接以这个智能体开一个新会话；「查看智能体」进入编辑页。

徽标就是可用性判据，四种状态：

| 徽标 | 含义 |
| --- | --- |
| 可交付 | 校验通过（无 error，最小可交付集 6 项全绿）且 preset 已注册 |
| 未注册 | preset 注册失败，悬停看失败原因；宿主日志同步 `warn` |
| 装配失败 | preset 已注册但 registry 报 `broken`，悬停看诊断 |
| 草稿 | 还有必填项没填 |

顶部有搜索（名称、分类、负责人、标签）、按状态筛选（全部 / 可交付 / 草稿）、按类别筛选。页脚显示文档目录、技能库数量（并拆出自定义/原生各多少）与已登记的 MCP 数量。

### 编辑页

新建与编辑共用一套表单，分四个 tab，右上角「更多操作」放低频动作（复制这个智能体、用它开始任务、删除）。

1. **身份**：名称、标识 id（小写字母开头，只能含小写字母/数字/连字符，保存后作为 preset id）、用途说明、类别、业务标签、角色与边界（写进 `persona.prefix`）、补充约束（写进 `persona.suffix`）、完全接管系统提示词、模型（默认继承会话选择；固定后写 `provider` / `model` / `reasoningEffort`）。
2. **任务**：目标陈述（拼进 persona 前缀的「本次任务目标」）、完成判据（逐条列出，要求模型交付前自查，未满足不能宣布完成）。
3. **技能与工具**：内置工具行（按平台过滤，Windows 上不出现 Bash）、技能引用（关闭 / 按技能集引用 / 整库挂载、是否连同原生技能根一起挂、从技能库勾选，列表分「自定义技能 / 原生技能」两组，后面跟一条只读的「插件注册技能」说明）、技能集目录（保存时生成）、MCP 挂载（共享全局 / 仅本智能体，列表分「自定义 MCP」卡片组与「内置 MCP」入口卡；仅本智能体时按名称生成 `dsh-mcp-client` 行）。
4. **产物与门禁**：交付说明（拼进 persona 的「交付方式」）、改动留痕（启用 diff 呈现）、Git 归档（仓库本地路径、远端、分支、产物子目录、提交信息模板、推送策略、触发时机、凭据来源）、门禁（权限档、审批、计划模式、任务清单、目标驱动、循环卫生、上下文压缩与阈值、进度可见）。

页顶有「最小可交付集 N/6」引导条，tab 行尾常驻同一个计数。**校验不随打字触发，统一收到保存动作**：保存时若有 error，直接跳到第一个出错项所在 tab 并高亮该字段；warn 与 info 不阻断，只作为提示列出。

最小可交付集六项：名称、角色与边界、完成判据、模型（继承或已填）、能力（至少一个技能或工具）、交付说明。

## 保存流水线

`POST /api/agent-studio/save` 依次做四件事，任一步失败都会体现在返回值里：

1. `normalizeAgent()` 把提交上来的文档按当前结构收拢，不信任任何字段（类型不对就退回默认值，未知工具 key 直接丢弃）。
2. `check()` 校验；有 error 返回 422，附带 `issues`、`min` 与首个出错项所在 `tab`，**此时不写盘、不注册**。
3. 写文档到 `~/.dsh/agent-studio/agents/<id>.json`（先写临时文件再 rename，避免半截文件）。
4. 导出技能集 → 重新声明 preset → 返回最新 `state()`，所以保存后页面立刻拿到新的徽标与注册状态。

重新保存已存在的 id 会先 dispose 旧的声明再注册新的，因此改配置不需要重启，也不会留下两份 preset。

## preset 是怎么生成的

`buildDefinition()` 把文档翻译成 preset 的插件行，顺序固定：

- `persona`：`prefix` 由「角色与边界 + 本次任务目标 + 交付前自查判据 + 交付方式」拼接，`suffix` 是补充约束，`complete` 对应完全接管。
- `progress-updates`（进度可见）、`agent-instructions`（读 AGENTS.md，上限 64KB）、`time-context`（时间上下文）。
- `model`：仅固定模型时出现。
- 每个勾选的工具一行；platforms 不匹配的行被跳过，因此同一份文档在 Windows 与 Linux 上生成的工具集不同。
- `skill-filesystem` + `tool-skill`：`customSkillDirs` 指向本智能体的技能集目录。
- 仅本智能体的 MCP 各占一行，配置从 `mcpManager` 的 servers 表实时读取（url/command/args/env/cwd/transport）。
- `command-goal` + `tool-goal` 常驻。
- `planning` 组：`plan-mode`，隔离 `planMode`；section 内容与标准预设一致，它才是真正让智能体不改文件的东西。
- `compaction` 组：`compaction-basic`、`command-compact`、`tool-result-pruner`（阈值取门禁里的 `thresholdChars`）。

## 技能与 MCP 的来源口径

和 `@local/dsh-skill-library` 同一套扫描，页面不另造清单：

- **自定义技能**：只扫 `$DSH_HOME/skills`（默认 `~/.dsh/skills`），origin `user-dsh`，可增删改。
- **原生技能**：随安装提供，只读。根依次是 `$DSH_BUNDLED_SKILL_DIR`、`@deepseek-ai/dsh-agent-preset/skills`、`@deepseek-ai/dsh-skill-office/assets`，源码 checkout 下再补 `packages/preset/agent-preset/skills` 与 `packages/skill/skill-office/assets`；每个根做存在性检查，缺了就跳过。
- **插件注册技能**：不落目录、由插件在运行时通过 `ctx.skills.registerProvider()` 提供的技能，数据源是 `ctx.skills.list()` 里 `provider` 不在 `{filesystem, runtime}` 的条目：`dsh-cua`、`dsh-official-plugins`、`dsh-personalized-pages`、`dsh-windows-acl`，以及飞书 / 钉钉 / 企业微信 / 腾讯会议这类连接器的入口技能（装了 CLI 才出现）。与上面两份清单按 id 去重（`office` 同时被目录与 `dsh-office` 提供，只留目录行），页面上是一条只读说明加计数，**没有勾选框**：它们随 CLI 与账号生效、装了就全局可用，不复制进技能集、也无法按智能体挂载。
- **自定义 MCP**：`mcp-manager` 里 `configured: true` 的条目，可在「仅本智能体」模式下单独生成 `dsh-mcp-client` 行。
- **内置 MCP**：`configured: false` 的插件注册项（如连接器包 `register()` 进来的服务）。它没有可复制的客户端配置，所以共享模式下全局可见、专属模式下不可选，宿主保存时按名单拒绝（`error.mcpBuiltinDedicated`），不会静默存成一份更短的清单。编辑器不逐条渲染这些条目——它们的授权、启停和账号都在插件页的「连接器」分组，页面只给一张入口卡和「去插件页配置」按钮，点了走 `ctx.layout.selectPanel('plugins')`。

配置项 `skillRoots` 仍可作为额外根（origin 标 `custom-root`），但不硬编码任何目录。

## 为什么技能是"复制"而不是"引用"

`dsh-skill-filesystem` 只接受目录（`customSkillDirs`），DSH 没有"按技能 id 引用"的清单格式。所以保存时把勾选的自定义技能从技能库**复制**到 `~/.dsh/skill-packs/<id>/`，preset 再指向这个目录。

原生技能永远不复制：它们属于安装目录，复制只会造出一份会过期的副本。勾了原生技能就必须打开 `includeDefaultRoots`，由 `skill-filesystem` 把原生根一起挂上；只勾不打开时校验给 `verdict.builtinNeedsRoots`，不让它悄悄失效。

代价要清楚：技能库里改了自定义技能，已经保存的智能体不会自动跟上，需要回编辑器重新保存一次；删除智能体时技能集目录一并删除。好处是智能体的能力快照是稳定的，不会因为别人动技能库而漂移。

## 文档结构

`~/.dsh/agent-studio/agents/<id>.json`，主要字段：

```json
{
  "version": 1,
  "id": "freebuf",
  "name": "freebuf最新情报",
  "description": "获取 freebuf 最新文章，并总结内容",
  "category": "安全",
  "tags": ["漏洞情报"],
  "order": 10,
  "identity": { "prefix": "", "suffix": "", "complete": false, "goal": "", "criteria": [] },
  "model": { "fixed": false, "provider": "deepseek-account", "model": "deepseek-flash", "reasoningEffort": "inherit" },
  "skills": { "enabled": true, "mode": "pack", "ids": [], "includeDefaultRoots": false },
  "mcp": { "mode": "shared", "ids": [] },
  "tools": ["pwsh", "fs", "fsSearch", "web", "document", "present", "askUser", "jobs", "subagent"],
  "delivery": { "notes": "", "showDiff": true },
  "git": { "enabled": false, "repo": "", "remote": "", "branch": "main", "subdir": "agents/{{id}}/", "push": "push", "trigger": "round", "credentials": "manager" },
  "gates": { "permission": "workspace-write", "approval": "ask", "planMode": true, "todo": true, "guard": true, "compaction": true, "thresholdChars": 8192, "progress": true },
  "createdAt": "...",
  "updatedAt": "..."
}
```

目录可用环境变量覆盖：`DSH_HOME` 改文档与技能集的根；`DSH_BUNDLED_SKILL_DIR` 指定原生技能的打包根（不配则按包解析结果走）。

## HTTP 接口

宿主在 `/api/agent-studio` 注册 prefix 路由，`auth: 'anonymous'`（页面内 `fetch` 可直接调，不需要令牌）：

| 方法 | 路径 | 作用 |
| --- | --- | --- |
| GET | `/state` | 全部智能体 + 校验结论 + preset 注册状态 + 工具/技能/MCP/目录等 meta |
| GET | `/agent?id=` | 单个文档与它的校验结论 |
| POST | `/save` | 校验、写盘、导出技能集、重新声明 preset |
| POST | `/delete` | 删文档、注销 preset、删技能集目录 |
| POST | `/duplicate` | 复制文档，id 依次尝试 `<id>-copy`、`<id>-copy-2` |

返回码：405 方法不对、422 校验失败或缺参数、404 找不到、500 内部错误（同时 `logger.warn`）。

## 界面多语言

界面文案不硬编码，全部走 DSH 的客户端 locale 服务：

- 插件在 `apply` 里 `ctx.locale.register('agentStudio', DICT)`，`DICT` 是内联在 `client.js` 顶部的 `{ zh, en }` 双语字典。内联而不是放 `locale/*.json`：client 插件由 `__ModuleLoader__` 单文件加载，读不到外部资源。`locale/zh.json`、`locale/en.json` 仍只承担插件市场的标题与描述。
- `main` 槽位注册时声明 `locale: 'agentStudio'`，框架把该命名空间的 `t(key, params)` 注进组件 props；组件首行把它绑到模块级转发器，子树渲染时读到的就是当前语言的 `t`。`{name}` 形式的占位由 `t` 自己替换。
- 模块级常量（tab 标签、类别选项）必须惰性求值（`tabLabels()`、`categoryOptions()`），否则在加载期就被固化成 key。
- 宿主也返回文案：校验 issue、最小集六项、13 个工具行的 label、全部 HTTP 错误都以 key 交付（`verdict.*` / `min.*` / `tool.*` / `error.*`），前端渲染时 `t(issue.key, issue.params)`。`request()` 层会对带这些前缀的 `payload.error` 自动翻译，调用方不必关心。
- 类别存**稳定 slug**（`code`、`research`、`content`、`office`、`security`），标签按当前语言渲染；旧文档若存的是当时语言的文案，前端用两份字典反查出 slug，筛选、下拉、图标都据此判断，切换语言不会失配。
- 三处有意不翻译：拼进系统提示词的人设模板、宿主 `logger.warn` 日志、复制品的「副本」后缀。它们属于提示词或数据，应与交付语言一致而不是跟随界面。

## 页面注册

- `agents.studio`：本插件自己的列表/编辑页，占 `main` slot。
- `domains.agents`：以 priority `-1` 覆盖 `dsh-sidebar-domains` 注册的同名页面，因此侧栏「能力编排 → 智能体」打开的是这里的卡片页而不是只读列表。覆盖只在两个插件同时安装时发生，卸载本插件即回到原页面。

## 限制

- **Git 归档只是配置**：本插件保存仓库路径、模板与推送策略，真正把产物提交上去的归档插件（`@local/dsh-deliverable-git`）还没实现，所以现在填了也不会自动提交。
- 技能集是复制而非引用，见上文；原生技能不复制，靠 `includeDefaultRoots` 生效。
- 内置 MCP 不能按智能体挂载：它由插件注册，配置不在 `mcp-manager` 的 servers 表里，只共享。
- 注册表没有 YAML 写回接口：删除只是注销声明并删文档，不会去改 profile 的配置文件。
- 模型不探测可用列表，`provider` / `model` / `reasoningEffort` 手填，填错要到会话里才会暴露。
- 权限档只记录在文档里，preset 不做覆盖，避免与 profile 的全局策略打架。
- 已开始的会话不接收 preset 切换（DSH 侧约束），所以「用它开始」必须先退出插件面板再 `startSession`，否则会话导航会被 `selectPanel` 中止。
