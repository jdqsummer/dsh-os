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

页面注册在 `main` slot 的 panel key `agents.studio` 上。侧栏条目由 `@local/dsh-sidebar-domains` 管，所以在它的「自定义侧栏」里给智能体目录新增/修改一个条目，把目标（target）填成 `agents.studio` 即可；未填 target 的条目会显示为「未绑定」，点进去没有页面。

也可以直接在浏览器里访问 `http://127.0.0.1:<port>/api/agent-studio/state` 确认宿主半已挂载。

## 数据在哪

- 智能体文档：`~/.dsh/agent-studio/agents/<id>.json`（原子写：先写 `.tmp` 再 rename）
- 技能集：`~/.dsh/skill-packs/<id>/`（保存时把勾选的技能目录复制进来，Windows 下不做符号链接）
- 运行时注册：保存即调用 `ctx.agentPresets.register(definition)`，删除即反注册；进程启动时把已存盘的智能体全部重新声明一次

## HTTP API

宿主半用 `ctx.webServer.register` 挂了一张 `prefix: /api/agent-studio`、`auth: 'anonymous'` 的路由表（本机回环使用），客户端走 `fetch`：

| 方法 | 路径 | 作用 |
| --- | --- | --- |
| GET | `/api/agent-studio/state` | 智能体列表 + 技能库 + 工具清单 + 已注册 preset |
| GET | `/api/agent-studio/agent?id=` | 单个智能体 + 校验结果 |
| POST | `/api/agent-studio/save` | 保存、导出技能集、注册 preset；有 error 级问题时返回 422 并带 `tab` 供前端跳到出错的 tab |
| POST | `/api/agent-studio/delete` | 删除文档并反注册 |
| POST | `/api/agent-studio/duplicate` | 复制成 `<id>-copy` |

## 四个 tab 与落到 preset 的方式

`buildDefinition()` 把文档翻译成 preset 的插件行，用的是标准 preset 里真实存在的包名（`dsh-persona`、`dsh-tool-fs`、`dsh-skill-filesystem`、`planning`、`compaction` 等）。

- **身份**：名称、标识、用途说明、类别、标签 + 角色与边界（`dsh-persona.prefix`）、拒绝边界（`suffix`）
- **任务**：任务目标、完成判据、交付说明。**判据和交付说明会被编进 `persona.prefix`**——preset 定义里没有单独的"门禁"字段，写进 persona 是让判据真正约束运行的唯一可靠位置
- **技能与工具**：技能从技能库引用（`skill-filesystem.customSkillDirs` 指向本智能体的技能集目录，`includeDefaultRoots` 可关）；MCP 分「共享全局 / 仅本智能体」；工具勾选按当前平台过滤（Windows 下 `dsh-tool-bash` 会被丢掉）
- **产物与门禁**：交付目录、Git 归档（repo/分支/子目录/提交时机）、人工确认门禁、权限档位

## 校验口径

`check()` 与前端 `verdictOf()` 同口径，输出 `error / warn / info` 三级，带 `tab` 和 `field`，前端据此点红标、红框并自动跳到出错的 tab。error 阻断保存；warn（如勾了 Git 但没配远端）只提示。

最小 6 项（名称、标识、用途说明、角色与边界、任务目标、完成判据）做成编辑页顶部的引导条，进度 `N/6` 常驻 tab 行尾。

## 已知边界

- preset 注册成功不等于装配成功：`register()` 内部会 catch 挂载失败并置 `broken`，所以保存后回读 `list()` 的 `broken` 判断是否真的可用
- 注册表没有 YAML 写回接口，本插件只在运行时注册，不改 `cordis.patch.yml`
- 技能集是复制而非引用，技能库更新后需要重新保存一次智能体才会同步
- 「产物与门禁」里的 Git 归档目前只落文档与 persona 说明，独立归档插件 `@local/dsh-deliverable-git` 尚未实现
- `dsh web` 刚加载的那几秒里前端任何 `/api` 请求都会失败（DSH 自己的 `agentPresets/list` 也会报 `Failed to fetch`），所以列表用 0.7s→6s 的退避重试
- 「用它开始」会真正带着这个智能体开会话，前提是**先退出插件面板再 `startSession`**：`ctx.layout.selectPanel(null)` 会中止所有待进行的导航，如果放在 `startSession` 之后调用，会把刚发起、仍在 await 的那次会话导航一起取消，表现为「点了没反应」且没有任何提示
