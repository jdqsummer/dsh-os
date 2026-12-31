# dsh-skill-library

DSH 的「技能库」页：把技能和 MCP 当成可管理的能力资产——看清哪些是随安装包来的**原生技能**、哪些是自己能改的**平台技能**，并且在这里创建、导入、编辑技能包，登记 MCP 服务器。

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

## 原生技能与平台技能

这是这个页面唯一的分档口径，`scanAll()` 用它决定卡片 badge、是否可编辑、能不能删：

| 分档 | 来源（origin） | 目录 | 可写 |
| --- | --- | --- | --- |
| 原生技能 `builtin` | `bundled` / `filesystem` / `dsh-office` / `connector:<名字>` | `$DSH_BUNDLED_SKILL_DIR`、`@deepseek-ai/dsh-agent-preset/skills`、`@deepseek-ai/dsh-skill-office/assets`、`packages/connector/*/skills` | 否 |
| 平台技能 `platform` | `user-dsh` | `$DSH_HOME/skills`（默认 `~/.dsh/skills`） | 是 |
| 平台技能 `platform` | `user-agents` | `$DSH_AGENTS_HOME/skills`（默认 `~/.agents/skills`） | 否，可「复制到平台」 |
| 平台技能 `platform` | `custom` | profile patch 里 `skillRoots` 追加的目录 | 否 |

同 id 冲突时先扫到的胜出，顺序是「平台根 → 内置根」，与 DSH 自己的 registry rank 一致。

原生技能随安装包发布，卡片和抽屉都显示锁标记，底部按钮换成「复制到平台」——复制出来的是 `<id>-copy`（重名继续 `-copy-2`），落在平台目录里、状态是草稿，改完发布即可。

## 数据在哪

- 技能包：`<平台目录>/<id>/SKILL.md`，frontmatter 写 `name` / `description` / `group` / `tags` / `whenToUse`，正文就是 Markdown 内容；
- 版本与草稿态：`<平台目录>/<id>/history.json`，形如 `{"status":"draft","version":"v2","versions":[{"version":"v1","at":"...","note":"..."}]}`，发布一次版本号 +1；
- 资源文件：技能包内 `references/`、`scripts/`、`assets/` 三个目录，抽屉里新增的路径前缀不在其中会被拒绝，`..` 一律拒绝；
- MCP：不落自己的文件，走 `ctx.get('settings').mutate('mcp-manager', …)` 写 profile 的 `cordis.patch.yml` 里 `mcp-manager` 的 `servers.<name>`，所以重启后仍在，且对全局生效。

## HTTP API

宿主半用 `ctx.webServer.register` 挂了一张 `prefix: /api/skill-library`、`auth: 'anonymous'` 的路由表（本机回环使用）：

| 方法 | 路径 | 作用 |
| --- | --- | --- |
| GET | `/api/skill-library/state` | 技能列表 + MCP 列表 + 目录与计数元信息 |
| GET | `/api/skill-library/skill?id=` | 单个技能：正文、whenToUse、版本记录、关联智能体、资源文件 |
| POST | `/api/skill-library/skill/save` | 新建/保存，`mode` 为 `draft` 或 `publish`；带 `files[]` 时一并写资源文件 |
| POST | `/api/skill-library/skill/delete` | 只允许删可编辑（平台目录）的技能 |
| POST | `/api/skill-library/skill/copy` | 原生技能复制到平台目录，返回新 id |
| POST | `/api/skill-library/skill/import` | 从本地目录或单个 `.md` 复制进平台库，重名自动加序号 |
| POST | `/api/skill-library/mcp/save` | 新增/覆盖一个 MCP 服务器（stdio 或 Streamable HTTP） |
| POST | `/api/skill-library/mcp/delete` | 删除一个 MCP 服务器 |

失败一律返回 `{ ok: false, error: 'error.<原因>' }`，前端 `request()` 把 `error.` 前缀的 key 统一翻译成当前语言，调用方直接渲染。

## 页面结构

- **技能 tab**：工具行（搜索 / 刷新 / 导入技能 / 创建技能）→ 筛选行（全部·平台技能·原生技能 分段 / 全部状态 / 目录模式 / 卡片·列表视图切换）→ 卡片网格。卡片左上书本图标、名称用等宽字体、右上 badge 区分原生与平台、描述三行截断、来源小字、底部一段分割线后放只读锁或草稿/已发布状态，右侧箭头进抽屉。
- **技能抽屉**：名称、描述、分组、标签四个字段 + 四个子 tab——技能内容（Markdown / 预览切换）、资源文件（新增/移除/编辑）、版本记录（表格）、关联智能体（反查 `~/.dsh/agent-studio/agents/*.json` 的 `skills.ids`）。底部左边是发布态，右边是删除 / 保存草稿 / 发布新版本。
- **MCP tab**：刷新 + 新增服务器，三列卡片显示名称、已启用胶囊、端点或命令行、连接方式说明、编辑与删除。
- **MCP 抽屉**：服务器名称、连接方式 radio（本地进程 stdio / 远程服务 Streamable HTTP）、启动命令 + 工作目录、启动参数 JSON 数组、环境变量 JSON 对象、超时毫秒；远程模式换成服务地址。JSON 在提交前解析，格式不对就地报错、不发请求。

## 本地化

- 界面文案全部走 `ctx.locale`：`apply` 里 `ctx.locale.register('skillLibrary', { zh, en })`，两份字典内联在 `client.js` 顶部（client 是单文件 bundle，读不到外部 JSON），`main` 槽位注册时声明 `locale: 'skillLibrary'`，组件从 props 拿到 `t(key, params)`；
- 宿主的错误、以及 `list.emptyHint` 这类带目录的文案同样走 key + 参数，前端只负责渲染；
- `locale/zh.json`、`locale/en.json` 是插件市场条目的标题与一句话描述，`docs/DETAIL.md` 是长文档。

## 已知边界

- 「默认模式（原生目录）」这个下拉是按交互稿保留的措辞，语义定为**本次列表读哪些来源目录**：默认只读原生 + 平台目录，第二档加 `~/.agents/skills`，第三档再加自定义根。参考产品的原始语义未拿到，这里按目录范围实现，改口径只需调 `visible` 里的 origin 过滤。
- 「导入技能」填的是本地路径（目录或单个 `.md`），不做操作系统文件夹选择器——浏览器侧拿不到可靠路径，且 dsh web 可能跑在远端。
- 技能以目录内 `SKILL.md` 为准，`name` 缺省时用目录名；单文件 `<id>.md` 也能识别，但视为只读（没有可写的包目录）。
- 平台目录为空时页面给的是空状态与路径提示，不会替你建目录；第一次「创建技能」保存时才 `mkdir`。
- 关联智能体是反向扫描文档得出的，只在打开抽屉时算，智能体改完技能勾选后需要重开抽屉。
- 原生技能的正文来自安装包，随插件升级而变；不要直接在里面写自己的流程，复制到平台目录再改。
