# dsh-agent-studio

在 DSH 里按「业务智能体」的方式新建和管理智能体（agent preset）：填身份、任务、技能与工具、产物与门禁，保存后立刻成为可用的 preset，可以直接开会话跑起来。

界面来自 `agent-preset-editor.html` 第五版原型：卡片列表 + 四个 tab 的编辑页，校验统一收到「保存」动作上。

## 装法

在 dsh profile（如 `~/.dsh/profiles/web/`）的 `package.json` 里加链接依赖，并把包名加进 `dsh.profile.bundles`：

```json
{
  "dependencies": {
    "@local/dsh-agent-studio": "link:D:/project/dhsEDR/dsh-os/dsh-agent-studio"
  },
  "dsh": {
    "profile": {
      "bundles": ["dsh-base", "dsh-web-app", "...", "@local/dsh-agent-studio"]
    }
  }
}
```

装完重启 `dsh web`（`patchReload: live` 只热重载 patch 层，新增依赖仍需重启）。

## 入口

页面注册在 `main` slot 的 panel key `agents.studio` 上，另外以 priority `-1` 覆盖了 `domains.agents`——所以装了 `@local/dsh-sidebar-domains` 时，侧栏「能力编排 → 智能体」直接就是这个卡片页，不用改任何配置。想在自定义侧栏里单独加一条入口时，把目标（target）填 `agents.studio` 即可；未填 target 的条目会显示为「未绑定」，点进去没有页面。

也可以直接在浏览器里访问 `http://127.0.0.1:<port>/api/agent-studio/state` 确认宿主半已挂载。

## 数据在哪

- 智能体文档：`~/.dsh/agent-studio/agents/<id>.json`（原子写：先写 `.tmp` 再 rename）
- 技能集：`~/.dsh/skill-packs/<id>/`（保存时把勾选的**自定义技能**复制进来，Windows 下不做符号链接；内置技能不复制）
- 运行时注册：保存即调用 `ctx.agentPresets.register(definition)`，删除即反注册；进程启动时把已存盘的智能体全部重新声明一次

## 技能与 MCP 的来源口径

与 `@local/dsh-skill-library` 完全同源，页面不另造一份清单：

- **自定义技能**：只扫 `$DSH_HOME/skills`（默认 `~/.dsh/skills`），origin `user-dsh`，可改可删；按技能集引用时，保存把勾选的复制进本智能体的技能集目录
- **内置技能**：随安装提供，只读。根依次为 `$DSH_BUNDLED_SKILL_DIR`、`@deepseek-ai/dsh-agent-preset/skills`、`@deepseek-ai/dsh-skill-office/assets`，源码 checkout 下再补 `packages/preset/agent-preset/skills`、`packages/skill/skill-office/assets`；每个根都做存在性检查。它们**不复制进技能集**，而是**无条件**拼进 `customSkillDirs` 作为只读根：编辑器只展示、不给勾选，也没有任何开关——挂载与否不由用户决定
- **插件装的能力不进这里**：插件运行时注册的技能（`dsh-cua`、连接器入口技能等）与连接器 MCP 都随插件全局生效，编辑器既不列也不挂；要装、要授权就去插件页
- **自定义 MCP**：`mcp-manager` 的 `configured: true` 条目，可以在「仅本智能体」模式下用 `mcp-client` 行单独挂载
- **插件提供的 MCP 已从本页移除**：代码里仍是 `kind: 'builtin'`（`configured: false` 的插件注册项），但编辑器不渲染任何行，也不再有跳插件页的入口卡——连接器授权后对所有智能体全局可见，智能体里没有可配的东西。宿主仍保留名单校验：专属模式下若历史文档里残留这些名字，保存直接拒绝（`error.mcpBuiltinDedicated`），不会静默存成一份更短的清单

### 两种引用方式

- **按技能集引用**（`mode: 'pack'`，默认）：`customSkillDirs = [~/.dsh/skill-packs/<id>, …内置根]`。勾选的自定义技能在保存时复制进去，智能体只看到这个目录里的技能加随安装提供的内置技能——这是按智能体裁剪能力的唯一路径
- **整库挂载**（`mode: 'all'`）：`customSkillDirs = [$DSH_HOME/skills, …内置根]`，实时读库本体。勾选名单不参与挂载：页面把卡片置灰并说明「勾选不生效」，保存时仍保留名单，方便以后切回技能集
- 两种模式在 preset 里都写 `includeDefaultRoots: false`。那个字段会同时把工作区项目根、`$DSH_HOME/skills`、`~/.agents/skills` 挂回来，等于取消裁剪；内置根改走 `customSkillDirs` 追加，一个字段只表达一件事
- 为什么内置技能不做成可配：唯一能给内置根单独开口子的手段就是 `includeDefaultRoots`，可它连库一起挂回来，裁剪当场失效；关掉又让智能体丢掉安装自带的能力，而用户在界面上看不出差别。三个只读技能的目录条目成本远低于一个讲不清的开关
- 技能集是派生物：每次保存整目录重建，手写改动会丢；库里的技能更新也不会自动进技能集，要重新保存才同步

配置里仍保留可选的 `skillRoots`（额外根，origin 标 `custom-root`），但不硬编码任何目录。

## HTTP API

宿主半用 `ctx.webServer.register` 挂了一张 `prefix: /api/agent-studio`、`auth: 'anonymous'` 的路由表（本机回环使用），客户端走 `fetch`：

| 方法 | 路径 | 作用 |
| --- | --- | --- |
| GET | `/api/agent-studio/state` | 智能体列表 + 技能（能力资产中的自定义 / 内置）+ 工具清单 + 已注册 preset |
| GET | `/api/agent-studio/agent?id=` | 单个智能体 + 校验结果 |
| POST | `/api/agent-studio/save` | 保存、导出技能集、注册 preset；有 error 级问题时返回 422 并带 `tab` 供前端跳到出错的 tab |
| POST | `/api/agent-studio/delete` | 删除文档并反注册 |
| POST | `/api/agent-studio/duplicate` | 复制成 `<id>-copy` |

## 四个 tab 与落到 preset 的方式

`buildDefinition()` 把文档翻译成 preset 的插件行，用的是标准 preset 里真实存在的包名（`dsh-persona`、`dsh-tool-fs`、`dsh-skill-filesystem`、`planning`、`compaction` 等）。

- **身份**：名称、标识、用途说明、类别、标签 + 角色与边界（`dsh-persona.prefix`）、补充约束（`suffix`）、完全接管、模型（默认继承会话选择）
- **任务**：目标陈述、完成判据。**这两项会被编进 `persona.prefix`**——preset 定义里没有单独的"门禁"字段，写进 persona 是让判据真正约束运行的唯一可靠位置
- **技能与工具**：技能与 MCP 两个 panel 的头各带一个入口链接（`caps.openAssets` / `mcp.openAssets`），点了走 `ctx.layout.selectPanel('skills.library')` 跳到能力资产页——本页只挑不建。技能列表按「自定义技能 / 内置技能」两组呈现，前者可勾选、卡片标注来源目录，后者恒挂载、只作展示不给勾选；MCP 列表只剩「自定义 MCP」一组，插件带来的连接器授权后对所有智能体全局生效，编辑器不列也不要求挂载。工具段注明勾选只插入插件行，MCP 工具要等服务器挂载后才出现。技能走 `skill-filesystem`（`customSkillDirs` 是技能集目录或库根，内置根恒定追加，`includeDefaultRoots` 恒 `false`）；整库挂载时自定义技能卡片置灰并说明勾选不生效；MCP 分「共享全局 / 仅本智能体」；工具勾选按当前平台过滤（Windows 下 `dsh-tool-bash` 会被丢掉）
- **产物与门禁**：交付说明（也进 persona）、改动留痕、Git 归档（repo/分支/子目录/提交模板/推送策略/触发时机）、门禁（权限档、审批、计划模式、任务清单、目标驱动、循环卫生、压缩阈值、进度可见）

## 校验口径

`check()` 与前端 `verdictOf()` 同口径，输出 `error / warn / info` 三级，带 `tab`，前端据此点红标、红框并自动跳到出错的 tab。error 阻断保存；warn（如勾了 Git 但没配远端）只提示。

最小可交付集 6 项：名称、角色与边界、完成判据、模型（继承或已填）、能力（至少一个技能或工具）、交付说明。做成编辑页顶部的引导条，进度 `N/6` 常驻 tab 行尾。

## 本地化与文档

- 界面文案全部走 `ctx.locale`：插件在 `apply` 里 `ctx.locale.register('agentStudio', { zh, en })` 注册命名空间，双语字典内联在 `client.js` 顶部（client 是单文件 bundle，读不到外部 JSON），`main` 槽位注册时声明 `locale: 'agentStudio'`，组件从 props 拿到 `t(key, params)`。
- 宿主也会返回文案：校验 issue、最小集六项、全部 HTTP 错误都以 `agentStudio.*` 的 key 形式交给前端，前端统一 `t()`；`request()` 层会对 `error.` / `verdict.` / `min.` 前缀的 payload 自动翻译，调用方不用关心。
- 分类（`category`）存稳定 slug（`code` / `research` / `content` / `office` / `security`），标签按语言渲染。兼容旧文档：若存的是当时语言的文案（如「内容」/「Content」），前端按两份字典反查成 slug。
- 有意不翻译的三处：写进系统提示词的人设模板（`personaPrefix` 拼的「本次任务目标：」「交付前必须逐条自查…」）、宿主 `logger.warn` 日志、复制品的「副本」后缀——它们属于提示词或数据，不随界面语言变化。
- `locale/zh.json`、`locale/en.json`：插件市场里这个条目的标题与一句话描述，`meta.detail` 指向长文档。
- `docs/DETAIL.md`：长文档，插件页「概述」tab 直接渲染它，`README.md` 的定位是给开发者看装法。

## 已知边界

- preset 注册成功不等于装配成功：`register()` 内部会 catch 挂载失败并置 `broken`，所以保存后回读 `list()` 的 `broken` 判断是否真的可用
- 注册表没有 YAML 写回接口，本插件只在运行时注册，不改 `cordis.patch.yml`
- 技能集是复制而非引用，能力资产页里更新技能后需要重新保存一次智能体才会同步；内置技能永远不复制也不可配，每个智能体都带，不在裁剪范围内
- 「产物与门禁」里的 Git 归档目前只落文档，独立归档插件 `@local/dsh-deliverable-git` 尚未实现，所以填了也不会自动提交
- `dsh web` 刚加载的那几秒里前端任何 `/api` 请求都会失败（DSH 自己的 `agentPresets/list` 也会报 `Failed to fetch`），所以列表用 0.7s→6s 的退避重试
- 「用它开始」会真正带着这个智能体开会话，前提是**先退出插件面板再 `startSession`**：`ctx.layout.selectPanel(null)` 会中止所有待进行的导航，如果放在 `startSession` 之后调用，会把刚发起、仍在 await 的那次会话导航一起取消，表现为「点了没反应」且没有任何提示
