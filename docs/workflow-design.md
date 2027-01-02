# 工作流（Agent Workflow）设计方案

> 范围：
>
> `dsh-os`
>
>  的第三个自研插件 —— 在「智能体（dsh-agent-studio）」「能力资产（dsh-skill-library）」之后，补上把角色串成一条可交付、可审计、可触发的执行链的能力。
> 本文是设计文档，不含实现。落地顺序见第 9 节。



***

## 1. 结论

**工作流 = 阶段化编排（stage orchestration），不是节点画布（node graph）。**

三句话概括本方案：



1. **节点是已经配置好的智能体，不是「LLM / 工具 / 代码」这类原子节点。** 身份、任务、技能与工具、产物与门禁在智能体上已经配过一次，工作流只负责「谁在什么时候、拿什么输入、按什么判据过关」，避免同一件事在两处配置、然后漂移。

2. **门禁（gate）是一等公民，不是错误处理的分支。** 每个阶段有明确准出判据，判定不过就走阶段内的补救 Loop，而不是把整条流程判失败。

3. **一次执行（Run）是落盘的对象，不是一段会话内存。** 状态机 + 每阶段产物 + 判定明细写进磁盘，才能做到断点续跑、失败重跑、事后审计 —— 这也是本地 harness 相比纯对话式编排唯一的结构性优势。

对应地，本方案**不做**：拖拽连线画布、节点级输入输出 schema 编排器、内置代码节点、独立的任务队列服务。理由见第 4 节。



***

## 2. 现状与差距

现有「工作流」入口（`dsh-sidebar-domains` 的 `WorkflowsPage`）实际是一个**指令模板库**：



| 项  | 现状                                                                 |
| -- | ------------------------------------------------------------------ |
| 数据 | 名称 + 一段指令，存浏览器 `localStorage`（键 `dsh.sidebarDomains.workflows.v1`） |
| 执行 | 「运行」= 把指令塞进新对话，之后完全由主 Agent 自由发挥                                   |
| 多步 | 无。想分阶段只能靠提示词里写「第一步… 第二步…」                                          |
| 判据 | 无。做没做完只能人肉看                                                        |
| 触发 | 只有手动                                                               |
| 记录 | 无。跑过几次、成没成，都不留痕                                                    |

差距不在「能不能多步」，而在 \*\*「做完没做完」没有机器可判的定义 \*\*。行业里把这件事解决掉的产品，走的是两条完全不同的路（见第 4 节），本方案选第二条。



***

## 3. 目标与非目标

**目标**



* 把一个需要多角色协作的任务（例：安全日报 = 采集 → 筛选 → 撰写 → 复核 → 归档）固化成可复用定义，一次配置、反复跑。

* 每阶段有可机器判定的准出条件；不达标自动补救，补救不了才升级给人。

* 每次执行可回看：哪个阶段、用了哪个智能体、产出什么文件、门禁怎么判的、卡在哪。

* 支持手动与定时触发；失败可从失败阶段重跑，不用从头再来。

**非目标（明确不做）**



* 不做通用集成编排器（不替代 n8n / Dify 那种「几百个 SaaS 节点」的定位）。

* 不做多租户调度服务；执行仍在本地 harness 的会话体系内。

* 不做可视化连线编辑（P2 只提供只读拓扑图）。



***

## 4. 行业参考与取舍

### 4.1 两条路线



| 路线         | 代表                                                        | 编排单位                          | 强项                    | 代价                             |
| ---------- | --------------------------------------------------------- | ----------------------------- | --------------------- | ------------------------------ |
| 节点图 / 画布   | Dify Workflow Studio、n8n、Coze                             | 原子节点（LLM、工具、检索、代码、分支、迭代、人工审核） | 集成面广、可视化、单步可调试        | 每个节点都要定义输入输出与变量引用；连线即契约，改一次牵一片 |
| 阶段化 / 角色编排 | Anthropic 的 workflow patterns、多智能体研究系统、LangGraph 的图 + 检查点 | 角色（agent）或阶段                  | 贴近「谁负责哪一段」，判据即验收；配置面小 | 灵活性靠阶段内部提示词，细粒度控制弱             |

Dify 的节点库确实覆盖了从开始（用户消息 / API / 定时触发 / Webhook / 插件事件）、推理与检索、控制流（条件分支、迭代、循环）、执行到**人工审核**的全套能力\["https://dify.ai/zh/workflows"]。n8n 的可靠性则来自三层：节点级 `Retry On Fail` / `On Error`、工作流级的错误工作流、以及执行历史里的重跑\["[https://then8nblog.com/guides/n8n-error-handling](https://then8nblog.com/guides/n8n-error-handling)"]。

这两套的重心是**集成与吞吐**。而本产品的用户场景是「几个已经配好的智能体按工序交付一份东西」，重心是**验收与可追溯**。

### 4.2 Anthropic 的五种 workflow pattern 是本方案的骨架

Anthropic 把 workflow 与 agent 分开：workflow 是「预定义代码路径编排 LLM 与工具」，agent 是「自己决定流程」；并给出五种可复用形态 —— prompt chaining（固定串行，中间可插程序化 gate）、routing（按输入分类分流）、parallelization（分段并行 / 多次投票）、orchestrator-workers（运行时决定子任务）、evaluator-optimizer（生成 - 评审循环，直到达标或触顶）\["[https://www.anthropic.com/engineering/building-effective-agents?id=19](https://www.anthropic.com/engineering/building-effective-agents?id=19)"]。

其中两点直接决定了本方案的形态：



* **chaining 里的 gate 是普通代码**（长度、schema、必填字段），不是再调一次模型\["[https://www.certsafari.com/anthropic/claude-architect-professional/learn/augmented-llm-workflows-or-agents-choosing-the-base-pattern](https://www.certsafari.com/anthropic/claude-architect-professional/learn/augmented-llm-workflows-or-agents-choosing-the-base-pattern)"]。所以门禁要能表达「文件存在 + 字数下限 + frontmatter 必需键」这类确定性检查，只在需要判断质量时才引入评审智能体。

* **evaluator-optimizer 必须有停止条件**，否则会在「评审总能挑出小毛病」的循环里烧钱\["[https://claude.com/resources/articles/common-workflow-patterns-for-ai-agents-and-when-to-use-them?afsrc=1\&irgwc=1](https://claude.com/resources/articles/common-workflow-patterns-for-ai-agents-and-when-to-use-them?afsrc=1\&irgwc=1)"]。所以阶段的 Loop 必须带次数与预算上限，这是硬约束而不是可选项。

### 4.3 持久执行与人工介入：借 LangGraph 的语义，不借它的实现

LangGraph 的可恢复执行靠两层：每个 super-step 存 checkpoint、`interrupt()` 暂停并把待决内容抛给调用方，恢复时用 `Command` 把值送回\["[https://docs.langchain.com/oss/javascript/langgraph/interrupts](https://docs.langchain.com/oss/javascript/langgraph/interrupts)"]；要真正扛住重启，检查点必须落到持久存储，纯内存 checkpointer 一重启就没了\["[https://docs.langchain.com/oss/python/langgraph/checkpointers](https://docs.langchain.com/oss/python/langgraph/checkpointers)"]。

这正好对应本方案的两个设计点：**Run 状态每阶段落盘**（不是为了断点续跑的炫技，是为了失败重跑只重跑失败段）、**人工确认是状态而不是弹窗**（`waiting_approval` 是 Run 的合法状态，人可以隔天再放行）。

### 4.4 映射表：行业概念 → 本方案落点 → 复用的 DSH 原语



| 行业概念                                 | 本方案                                                   | 复用的既有原语（已存在于 harness）                                                  |
| ------------------------------------ | ----------------------------------------------------- | ---------------------------------------------------------------------- |
| prompt chaining + gate               | 阶段串行 + 阶段门禁                                           | `ctx.subagents`（子智能体）、会话事件流                                            |
| routing                              | 入口阶段的「输入分流」（P1）                                       | 智能体自身 + 阶段 `when` 条件                                                   |
| parallelization（sectioning / voting） | 阶段 `mode: fanout / vote`（P1）                          | `ctx.subagents` 多 provider、`ctx.jobs` 长任务追踪                            |
| orchestrator-workers                 | 调度阶段（一个智能体拆任务，扇出给 worker 智能体）                         | `ctx.agentTeams` 的任务 DAG 与变更等待                                         |
| evaluator-optimizer                  | 阶段门禁里的「评审智能体」+ 次数上限                                   | 子智能体 + 阶段 `budget`                                                     |
| 触发器（定时 / 事件 / Webhook）               | `trigger.schedule` / `trigger.event`                  | `ctx.schedule`（once /interval/daily /weekly/cron /rrule，可投递到新 Session） |
| human review / interrupt             | `waiting_approval` 状态 + 阶段 `gate.approval`            | `ctx.approval`、`ctx.userQuestions`、`ctx.actionCards`                   |
| 错误三层（节点重试 / 错误分支 / 执行重跑）             | 阶段 `onFail`（retry /fallback/abort /continue）+ Run 级重跑 | `ctx.jobs`（取消、完成监听）                                                    |
| checkpoint / 时间旅行                    | `run.json` 每阶段落盘 + 从失败阶段重跑                            | 文件存储（沿用 agent-studio 的 store 目录模式）                                     |
| 子工作流                                 | 阶段执行者可指向另一个工作流（P2）                                    | —                                                                      |

一句话：**harness 已经把「多智能体、后台任务、定时、审批、目标」这些原语做完了，工作流插件要做的是编排与判据，不是再造运行时。** 这是本方案不引入独立引擎的根本理由。



***

## 5. 数据模型

### 5.1 工作流定义 `workflow.json`

存放：`$DSH_HOME/workflows/<id>.json`（默认 `C:\Users\SXF-Admin\.dsh\workflows`）。



```
{
  "schema": "dsh.workflow/1",
  "id": "wf-security-daily",
  "name": "安全日报",
  "description": "每日采集安全资讯，出带 frontmatter 的日报并归档",
  "status": "enabled",              // enabled | paused
  "version": 3,                    // 每次保存 +1，Run 记录里固化引用

  "trigger": {
    "manual": true,
    "schedule": { "kind": "cron", "expr": "0 8 * * *", "timezone": "Asia/Shanghai", "deliver": "newSession" },
    "event": null                  // P1: { "kind": "file", "glob": "inbox/*.md" }
  },

  "input": {
    "fields": [
      { "key": "date", "type": "date", "required": true, "default": "today" },
      { "key": "sources", "type": "list", "required": false }
    ]
  },

  "stages": [
    {
      "id": "collect",
      "name": "采集",
      "agent": { "id": "freebuf", "version": "latest" },   // 引用 agent-studio 的智能体
      "instruction": "抓取当日安全牛 / FreeBuf / 安全客更新，落 raw 文件。",
      "inputs": ["trigger.payload"],                        // 变量引用
      "mode": "single",                                     // single | fanout | vote（P1）
      "gate": {
        "require": [
          { "kind": "file", "path": "daily/{{date}}-raw.md", "minBytes": 2000 },
          { "kind": "check", "id": "frontmatter-required", "args": { "keys": ["title", "date", "sources"] } }
        ],
        "approval": "none",                                 // none | human | humanOnFail
        "onFail": "retry"                                   // retry | fallback | abort | continue
      },
      "budget": { "maxAttempts": 2, "maxMinutes": 10, "maxTurns": 12 },
      "outputs": ["stages.collect.raw"]                     // 供下游引用的具名产物
    },
    { "id": "write",  "name": "撰写", "agent": { "id": "freebuf" }, "dependsOn": ["collect"], "...": "..." },
    { "id": "review", "name": "复核", "agent": { "id": "reviewer" }, "dependsOn": ["write"], "...": "..." },
    { "id": "archive","name": "归档", "agent": { "id": "freebuf" }, "dependsOn": ["review"], "...": "..." }
  ],

  "acceptance": {
    "require": ["deliverable: daily/{{date}}-report.md"],
    "approval": "human"                 // 全局验收是否要人签字
  },
  "notify": { "onSuccess": "session", "onFail": "session" },
  "git": { "enabled": true, "repo": "git@github.com:jdqsummer/security-daily.git", "branch": "main", "path": "daily/" }
}
```

字段设计要点：



* `agent`**&#x20;是引用不是内联。** 智能体被改（换模型、改门禁）时，工作流不自动跟着变 ——`version` 固化在 Run 里，事后能说清「那次跑的是哪一版」。

* `gate.require`**&#x20;全是确定性检查**：`file`（存在 / 最小字节 / 必须匹配 glob）、`check`（内置检查器：frontmatter 键、必需小节、引用链接数、JSON schema）、`agent`（评审智能体，返回 pass/fail + 理由）。前两类便宜且稳，第三类才花 token。

* `budget`**&#x20;是硬停**，不是提示词里的「请注意不要超过」。触顶即按 `onFail` 处理。

* `dependsOn`**&#x20;让阶段可以并行**（P1），P0 只允许线性。

### 5.2 执行记录 `run.json`

存放：`$DSH_HOME/workflows/runs/<workflowId>/<runId>.json`，产物在 Run 的 `artifactRoot` 下。



```
{
  "runId": "run-20270101-0800-a1b2",
  "workflowId": "wf-security-daily",
  "workflowVersion": 3,
  "trigger": { "kind": "schedule", "scheduleId": "sch-…" },
  "status": "waiting_approval",     // running | waiting_approval | passed | failed | aborted
  "startedAt": "…", "updatedAt": "…", "finishedAt": null,
  "sessionId": "…",                 // 主调度会话，便于回看对话
  "artifactRoot": "…/runs/run-20270101-0800-a1b2/",
  "stages": [
    {
      "id": "write", "attempt": 1,
      "status": "passed",           // pending | running | waiting_approval | passed | failed | skipped
      "startedAt": "…", "endedAt": "…", "sessionId": "…",
      "outputs": [{ "kind": "file", "path": "daily/2027-01-01-report.md", "bytes": 8123 }],
      "gate": {
        "verdict": "passed",
        "checks": [
          { "id": "file", "ok": true, "detail": "8123 bytes ≥ 2000" },
          { "id": "frontmatter-required", "ok": true, "detail": "3/3 keys" }
        ]
      },
      "usage": { "turns": 7, "minutes": 3.2 }
    }
  ],
  "events": [ { "at": "…", "type": "stage.retry", "stageId": "collect", "reason": "raw 文件 0 字节" } ]
}
```

状态机（每个阶段）：



```
pending ──► running ──► passed
               │  ▲
               │  └── retry（门禁不过且 onFail=retry，attempt < maxAttempts）
               ├──► waiting_approval ──► passed | failed
               └──► failed ──► (fallback 阶段) | abort（整条 Run 失败）
```

Run 级终态由所有阶段 + `acceptance` 共同决定；`aborted` 保留给人工中止与预算超限。



***

## 6. 执行语义

### 6.1 谁在跑



| 场景       | 执行方式                                                                                 | 说明                                   |
| -------- | ------------------------------------------------------------------------------------ | ------------------------------------ |
| 阶段单执行者   | `ctx.subagents` 起子智能体（provider 可配：进程内 spawn /fork 父会话前缀 / ACP / Claude Code / Codex） | 阶段之间靠产物文件与具名输出传递，不靠对话上下文 —— 上下文会被压缩掉 |
| 阶段扇出（P1） | 多个子智能体并行 + `ctx.jobs` 登记与取消                                                          | 扇出上限与并发度在阶段 `budget` 里写死             |
| 超长阶段     | 后台 job                                                                               | 关闭页面不中断                              |
| 定时触发     | `ctx.schedule` 投递 prompt 到新 Session，该 Session 调 `workflow_run`                       | 复用已有定时基础设施，不自建 cron                  |

**调度者是谁**：Run 有一个「主调度会话」，负责按序下发阶段、收门禁结果、写 `run.json`。阶段本身跑在子智能体里，主调度会话只保留编排逻辑 —— 这样单阶段的长上下文不会污染整条链。

### 6.2 门禁怎么判

三段式，从便宜到贵，任一不过即停在该段：



1. **结构检查**（0 成本）：文件存在、字节下限、必需键、必须包含的引用链接。

2. **语义评审**（一次子智能体调用）：把本阶段产物 + `instruction` 里的验收口径交给评审智能体，要求结构化返回 `{verdict, reasons[], fixHints[]}`。`fixHints` 会拼进重试提示词 —— 这是 evaluator-optimizer 能收敛的关键。

3. **人工确认**（`gate.approval = human`）：Run 进入 `waiting_approval`，在会话里发一张动作卡（通过 / 打回并附意见 / 中止）。

判定结果连同 `detail` 一起写进 `run.json`，不做「黑箱通过」。

### 6.3 失败与 Loop



| `onFail`   | 行为                                                          |
| ---------- | ----------------------------------------------------------- |
| `retry`    | 同阶段带 `fixHints` 重跑，`attempt += 1`，受 `maxAttempts` / 预算约束    |
| `fallback` | 跳到指定的补救阶段（如「降低要求重写」），补救阶段自身也有门禁                             |
| `continue` | 记录为 `skipped(降级)`，继续下游，但 Run 终态最多只能是 `passed_with_gaps`（P1） |
| `abort`    | 整条 Run 失败，触发 `notify.onFail`                                |

`abort` 之后的重跑：从失败阶段起，已 `passed` 的阶段直接复用其产物（**不重跑**），这是 `run.json` 落盘换来的唯一实用价值。

### 6.4 变量与产物传递



* 变量命名空间：`trigger.*`（触发载荷）、`input.*`（运行参数）、`stages.<id>.<outputName>`（具名输出）。

* 引用语法沿用 Dify 那套 `{{...}}` 的直觉，但只支持上述三个命名空间，不做任意表达式 —— 避免在 JSON 里长出一门脚本语言。

* 产物默认落 Run 的 `artifactRoot`，`git.enabled` 时在该阶段结束时把声明路径提交到指定仓库分支。



***

## 7. 界面

沿用智能体插件的交互范式（卡片列表 + 四 tab + 保存时统一校验），不引入新范式。

### 7.1 工作流列表（卡片）

每张卡：名称 + 状态（启用 / 暂停）+ 触发方式徽标（手动 / 定时 + 表达式）+ 阶段数 + 最近一次运行（状态徽标 + 相对时间）+ 失败率。操作：运行、编辑、更多（复制 / 导出 JSON / 暂停 / 删除）。

### 7.2 编辑页四个 tab



| tab   | 内容                                               | 保存时校验                                       |
| ----- | ------------------------------------------------ | ------------------------------------------- |
| 基础与触发 | 名称、描述、运行参数（`input.fields`）、触发方式、启用开关、并发与总预算      | 名称非空、至少一种触发、参数 key 唯一                       |
| 阶段    | 阶段卡纵向列表（可拖拽排序）：执行者（选智能体）、指令、输入映射、模式、门禁、失败策略、阶段预算 | 阶段 id 唯一、依赖存在且不成环、每个阶段都选执行者、至少一个阶段、门禁至少一条要求 |
| 验收与交付 | 全局验收要求、是否需要人签、通知、git 归档                          | 验收要求非空或显式勾「不校验」、git 开启时仓库必填                 |
| 运行记录  | Run 列表 → 详情时间线                                   | —                                           |

### 7.3 运行视图（关键）

纵向时间线，每段一个阶段节点：状态色条 + 执行者 + 耗时 + 产物链接 + 门禁明细（可展开看每条 check 的 `detail`）+ 重试次数徽标。失败节点就地给三个动作：**带意见重跑 / 跳过继续 / 中止整条**。

这是与现有「一键开新对话」最直观的差别：跑完之后看到的是**这张时间线**，不是一段无从复核的聊天记录。

### 7.4 入口

新建独立插件 `dsh-workflow`，注册 `workflows.home`（列表）+ `workflows.editor`。`dsh-sidebar-domains` 的「工作流」种子 target 从 `domains.workflows` 改为 `workflows.home`，旧页面保留作 fallback（与「技能库 → 能力资产」迁移同法）。



***

## 8. 与其他插件的关系



| 插件                      | 关系                                                                                                                        |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| dsh-agent-studio（智能体）   | 工作流的节点来源。阶段只能引用已存在的智能体；智能体删除时工作流侧做**软引用**（列表里标「智能体已失效」并在保存 / 运行前拦截），不级联删除                                                 |
| dsh-skill-library（能力资产） | **能力预检**：保存与运行前，检查阶段引用的智能体是否真的具备其指令所需的技能 / MCP（用技能库的同一套判定），缺了就在预检阶段报错，而不是跑到一半空手回来                                         |
| dsh-sidebar-domains（侧栏） | 只改种子 target，结构不变                                                                                                          |
| harness 原生              | `ctx.subagents` 执行、`ctx.jobs` 长任务、`ctx.schedule` 定时、`ctx.approval` / `ctx.userQuestions` 人审、`ctx.agentTeams` 任务 DAG（扇出场景） |

**边界原则**：工作流不复制智能体的身份 / 任务 / 权限 / 产物规范，只引用；不复制技能库的能力清单，只预检。



***

## 9. 落地顺序

### P0（可用的最小闭环）



1. 工作流定义 CRUD + `$DSH_HOME/workflows` 落盘 + 旧 localStorage 模板**迁移为单阶段工作流**（指令 → `stages[0].instruction`，执行者 = 指定默认智能体；迁移后旧键只读，不删）。

2. 线性阶段执行（single，子智能体）+ 主调度会话写 `run.json`。

3. 门禁：`file` / `check(frontmatter-required, min-sections, min-links)` / `human` 三种 + `onFail: retry | abort`。

4. 手动触发 + 从失败阶段重跑。

5. 列表卡片 + 编辑页四 tab + 运行时间线。

6. 保存与运行前的能力预检。

7. 面向模型的四个工具：`workflow_list / workflow_run / workflow_status / workflow_resume`，让 Agent 自己也能起工作流。

**P0 验收判据**（缺一条不算完成）



* 一条 4 阶段工作流能从头跑到尾，中途手动打回一次后能续跑成功。

* 任一阶段门禁不过时，`run.json` 里能看到具体哪条 check 不过、`detail` 是什么。

* 杀掉 harness 进程重启后，`waiting_approval` 的 Run 仍能放行并继续。

* 失败重跑不重跑已 passed 的阶段（用时间戳与 attempt 字段可验证）。

* 阶段引用的智能体被删后，运行前给出明确拦截而不是运行到一半报错。

### P1

阶段 `fanout` / `vote`、条件补救阶段（`fallback`）、`continue` 降级与 `passed_with_gaps`、事件触发（目录轮询）、`ctx.schedule` 定时接线、阶段并行（`dependsOn` 拓扑）。

### P2

只读拓扑图、子工作流（阶段执行者 = 另一个工作流）、提示词版本与通过率对比、跨机执行。

### 上线后的运营闭环



| 观测量               | 用途                        |
| ----------------- | ------------------------- |
| 每阶段门禁不过率 + 主要不过原因 | 判断是指令写不清还是门禁过严            |
| 人工放行率（人推翻机器判定）    | 高于 20% 说明门禁误判，调 `require` |
| 阶段耗时 P50 / P90    | 决定拆分阶段或换更快的模型             |
| `attempt` 分布      | 2 次以上才过，说明指令缺关键上下文        |
| 每 Run 总轮次 / 成本    | 校准 `budget` 默认值           |



***

## 10. 风险与对策



| 风险                      | 对策                                                                                           |
| ----------------------- | -------------------------------------------------------------------------------------------- |
| 阶段内部是概率性的，同一输入两次结果不同    | 门禁只判确定性条件 + 结构化评审；不接受「看起来还行」作为判据                                                             |
| 工作流自动跑高风险动作（写库、推代码、发消息） | 复用 harness 的 permission preset 与 approval seam；`git.enabled` 与外部写操作默认要求阶段级 `approval: human` |
| 定时触发重复起 Run（上一次还没跑完）    | 单工作流并发度 1（可配），新触发进入 `queued` 而非并行；超过等待上限则丢弃并记事件                                              |
| Run 记录与产物堆积             | Run 保留策略（默认 30 天 / 最近 200 条），产物按 `artifactRoot` 整体清理，git 归档的不清                               |
| 配置面太大导致「配不动」            | 四 tab + 保存时校验；每张阶段卡只暴露 6 个字段，高级项折叠                                                           |
| 与 Dify/n8n 类比误导预期       | 文档与界面都不出现「画布」「节点连线」字样，统一用「阶段」                                                                |



***

## 11. 参考



* Anthropic, *Building Effective Agents* — workflow 五模式与 gate 的位置：[https://www.anthropic.com/engineering/building-effective-agents](https://www.anthropic.com/engineering/building-effective-agents)

* Anthropic 官方对五种模式的取舍说明：[https://claude.com/resources/articles/common-workflow-patterns-for-ai-agents-and-when-to-use-them](https://claude.com/resources/articles/common-workflow-patterns-for-ai-agents-and-when-to-use-them)

* Anthropic, *How we built our multi-agent research system* — orchestrator-workers 的实际形态：[https://www.anthropic.com/engineering/built-multi-agent-research-system](https://www.anthropic.com/engineering/built-multi-agent-research-system)

* Dify Workflow Studio — 节点库、触发器、人工审核：[https://dify.ai/zh/workflows](https://dify.ai/zh/workflows)

* Dify 条件分支与变量引用：[https://dify-docs.docs7.io/zh/cloud/use-dify/nodes/ifelse](https://dify-docs.docs7.io/zh/cloud/use-dify/nodes/ifelse)

* n8n 错误处理三层（节点重试 / 错误工作流 / 执行重跑）：[https://then8nblog.com/guides/n8n-error-handling](https://then8nblog.com/guides/n8n-error-handling)

* LangGraph interrupts（可恢复暂停）：[https://docs.langchain.com/oss/javascript/langgraph/interrupts](https://docs.langchain.com/oss/javascript/langgraph/interrupts)

* LangGraph checkpointers（持久化检查点与 replay）：[https://docs.langchain.com/oss/python/langgraph/checkpointers](https://docs.langchain.com/oss/python/langgraph/checkpointers)

* LangGraph durable execution：[https://docs.langchain.com/oss/python/langgraph/durable-execution](https://docs.langchain.com/oss/python/langgraph/durable-execution)