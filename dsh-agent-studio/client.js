window.__ModuleLoader__.load({
  id: '@local/dsh-agent-studio',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useCallback, useEffect, useMemo, useRef, useState } = React;

    const NS = 'agentStudio';
    const API = '/api/agent-studio';
    const MAIN_KEY = 'agents.studio';
    /**
     * Dictionaries for the `agentStudio` namespace. The client ships as one file, so the strings
     * live here and `ctx.locale.register` publishes them; `t` below is the seat every render reads.
     */
    const DICT = {
      zh: {
      "badge.broken": "装配失败",
      "badge.draft": "草稿",
      "badge.presetOk": "preset 已注册",
      "badge.ready": "可交付",
      "badge.readyNotRegistered": "已就绪，但还没注册为 preset：打开它点一次「保存」即可，之后就能在预设选择器里选到",
      "badge.unregistered": "未注册",
      "badge.unregisteredWhy": "未注册为 preset：{reason}",
      "cat.code": "编程",
      "cat.content": "内容",
      "cat.office": "办公",
      "cat.research": "投研",
      "cat.security": "安全",
      "common.delete": "删除",
      "common.newAgent": "新建智能体",
      "common.off": "关闭",
      "common.optional": "可选",
      "common.retry": "重试",
      "common.save": "保存",
      "common.saving": "保存中…",
      "confirm.delete": "删除「{name}」？文档、技能集和 preset 声明都会移除。",
      "criteria.add": "+ 增加一条",
      "criteria.remove": "删除这条判据",
      "edit.back": "← 返回列表",
      "edit.duplicate": "复制这个智能体",
      "edit.more": "更多操作",
      "edit.title": "编辑智能体：{name}",
      "edit.use": "用它开始任务",
      "error.deleteFailed": "删除失败",
      "error.duplicateFailed": "复制失败",
      "error.loadFailed": "读取失败",
      "error.minIncomplete": "先补齐必填项",
      "error.mcpBuiltinDedicated": "这些内置 MCP 由插件注册，不支持挂到单个智能体：{list}。改成「共享全局」，或只勾自定义 MCP。",
      "error.noSessionSupport": "当前环境不支持直接开新会话",
      "error.nonJson": "服务端返回了非 JSON 内容",
      "error.notReadyForUse": "还有必填项没完成，先保存",
      "error.offline": "连不上本地服务，正在重试",
      "error.saveFailed": "保存失败",
      "error.sessionStartFailed": "开新会话失败，请从新会话入口手动选择这个智能体",
      "field.approval": "审批",
      "field.category": "类别",
      "field.compaction": "上下文压缩",
      "field.compactionHint": "长任务不在 token 上限处崩，靠它把旧结果收窄。",
      "field.compactionThreshold": "压缩阈值（thresholdChars）",
      "field.complete": "完全接管系统提示词",
      "field.completeHint": "开启后 prefix 成为整段系统提示词，补充约束与其他指导全部被抑制。",
      "field.criteria": "完成判据",
      "field.criteriaHint": "能看到的东西，例如：报告含 A/B/C 三节且每条事实带来源",
      "field.criteriaHint2": "判据会被写进系统提示词并要求逐条自查；判据为空时模型会自己宣布完成。",
      "field.delivery": "交付说明",
      "field.deliveryHint": "这段会写进系统提示词的「交付方式」段。",
      "field.deliveryPh": "例如：结论写成 markdown 放 workspace，正文给结论与可执行动作；完成后用交付卡片给出来",
      "field.description": "用途说明",
      "field.descriptionPh": "一句话说明这个智能体负责什么",
      "field.gitBranch": "分支",
      "field.gitCommit": "提交信息模板",
      "field.gitCommitHint": "支持 {{agent}} {{date}} {{summary}} {{round}} 占位。",
      "field.gitEnabled": "启用 Git 归档",
      "field.gitEnabledHint": "交付物提交到指定仓库，换机器或清理会话后仍能拿回。",
      "field.gitPush": "推送策略",
      "field.gitRemote": "远端地址",
      "field.gitRepo": "仓库本地路径",
      "field.gitRepoHint": "已 clone 的工作副本；归档走这个副本。",
      "field.gitSubdir": "产物子目录",
      "field.gitTrigger": "触发时机",
      "field.goal": "目标陈述",
      "field.goalDriver": "目标未完成时提醒续行",
      "field.goalDriverHint": "记入文档，由你在会话里决定是否追加上下文；不会自动多跑轮次。",
      "field.goalHint": "配合 tool-goal 长期留存，重启或恢复会话后目标不丢。",
      "field.goalPh": "例如：每天 09:00 汇总安全牛/FreeBuf 最新文章，输出趋势判断",
      "field.guard": "循环卫生",
      "field.guardHint": "重复调用提醒与超时策略由宿主提供；勾选表示这个智能体必须带它。",
      "field.id": "标识 id",
      "field.idHint": "小写字母开头，注册为 preset 后就是它的身份，创建后不要改。",
      "field.includeDefaultRoots": "包含内置技能目录",
      "field.includeDefaultRootsHint": "开着才能用到随安装提供的内置技能；关掉则只挂本智能体的技能集。",
      "field.mcpMode": "挂载方式",
      "field.model": "模型",
      "field.modelFixed": "为这个智能体固定模型",
      "field.modelFixedHint": "关闭则跟随 profile 默认模型，换了默认它也跟着换。",
      "field.name": "名称",
      "field.packDir": "技能集目录（保存时生成）",
      "field.packDirHint": "导出的技能会复制到 {path}，preset 的 customSkillDirs 指向它。",
      "field.permission": "权限档",
      "field.permissionHint": "对应 profile 的 permission-presets 三档；preset 内不覆盖，避免与全局策略打架。",
      "field.planMode": "先计划、经批准再执行",
      "field.planModeHint": "插入 plan-mode：计划经 exit_plan_mode 提交，批准前不动文件。",
      "field.progress": "进度可见",
      "field.progressHint": "用户能看到它卡在哪一步。",
      "field.role": "角色与边界",
      "field.roleHint": "写进 persona.prefix，是唯一能改掉「它怎么理解任务」的地方。",
      "field.rolePh": "你是谁、负责什么、不做什么、语言与口吻",
      "field.roleTemplate": "你是<角色>，负责<边界>，语言中文。\n交付前必须满足：<可验证的完成判据>。\n交付物形态：<文件/文档/报告>，落点<路径>。\n约束：<不做什么>。遇到审批被拒、工具超时、同一操作失败两次，停下来说明卡点并给替代方案，不要自行绕过。",
      "field.roleTemplateInsert": "插入模板",
      "field.showDiff": "改动留痕",
      "field.showDiffHint": "每个顶层轮次改了哪些文件可对比；由宿主提供，preset 内只做声明。",
      "field.skillMode": "引用方式",
      "field.skillsEnabled": "允许调用技能",
      "field.skillsEnabledHint": "skill-filesystem + tool-skill。关闭则技能整块不挂载。",
      "field.suffix": "补充约束",
      "field.suffixHint": "写进 persona.suffix，渲染在主要指导之后。",
      "field.suffixPh": "输出格式、命名规范、必须引用的资料",
      "field.tags": "业务标签",
      "field.tagsHint": "用逗号分隔，显示在卡片上，也用于搜索。",
      "field.tagsPh": "规则库发布, IPS, 灰度运营",
      "field.todo": "任务清单",
      "field.todoHint": "tool-todo，长任务可见进度。",
      "foot.mcps": " · MCP {n} 个",
      "foot.mcpsEmpty": " · 未登记 MCP",
      "foot.skills": " · 能力资产 {n} 个",
      "foot.skillsEmpty": " · 能力资产为空",
      "foot.skillsSplit": " · 自定义 {custom} / 内置 {builtin}",
      "foot.storeDir": "文档目录：{dir}",
      "git.wall": "这张表先落在智能体文档里，还不会自动生成插件行：DSH 没有内置 git 工具包，归档需要一个额外的归档插件（archive_deliverable 工具 + 轮次结束钩子）。在它落地前，归档只能降级为 pwsh 命令 + 人设指令，没有幂等与门禁保护。",
      "identity.lead": "名称与一句话职责，其他按需补充。",
      "identity.namePh": "例如：漏洞情报分析员",
      "identity.templates": "从常见角色开始",
      "identity.templatesHint": "填入可编辑的职责与交付示例，技能和工具需自行选择。",
      "list.emptyFiltered": "没有匹配的智能体",
      "list.emptyFilteredHint": "清空搜索条件，或换个筛选。",
      "list.emptyNone": "还没有智能体",
      "list.emptyNoneHint": "新建一个：写清身份、完成判据和交付说明，保存后它就是一个可直接开任务的 preset。",
      "list.filterCatAll": "全部类别",
      "list.filterCatLabel": "按类别筛选",
      "list.filterStatusAll": "全部状态",
      "list.filterStatusLabel": "按状态筛选",
      "list.gitBadge": "Git 归档",
      "list.loadFailed": "智能体列表读取失败",
      "list.loading": "正在读取智能体…",
      "list.noDescription": "还没写用途说明。",
      "list.noTags": "未打标签",
      "list.search": "搜索智能体",
      "list.searchHint": "搜索名称、分类、负责人或标签",
      "list.section": "业务智能体",
      "list.untitled": "未命名智能体",
      "list.use": "用它开始",
      "list.useTitle": "用这个智能体开始一个新任务",
      "list.view": "查看智能体 →",
      "mcp.configured": " · 已配置",
      "mcp.empty": "mcp-manager 里还没有登记服务器。",
      "mcp.groupBuiltin": "插件提供的 MCP",
      "mcp.groupCustom": "自定义 MCP",
      "mcp.builtinNote": "由连接器插件注册，配置、授权与启停都在插件页完成；本页只给入口，不逐条列出。",
      "mcp.builtinEntryTitle": "插件带来的 MCP 在插件页配置",
      "mcp.builtinEntryDesc": "已登记 {n} 个内置服务：{names}。授权、启停与账号统一在插件页的「连接器」分组里完成，本页不提供单独挂载。",
      "mcp.builtinEntryEmpty": "本机还没有插件注册内置 MCP。到插件页的「连接器」分组安装 Notion、腾讯文档这类连接器并完成授权即可。",
      "mcp.builtinEntryAction": "去插件页配置",
      "mcp.badgeBuiltin": "内置",
      "mcp.builtinLocked": "内置 MCP 归属插件，不能单独挂到本智能体",
      "mcp.customEmpty": "自定义 MCP 还没有登记。",
      "mcp.customEmptyHint": "到能力资产的 MCP 页新建一个，这里会同步出现。",
      "mcp.openAssets": "去能力资产配置",
      "mcp.sharedNoPick": "共享全局时沿用 mcp-manager 的挂载，下面的选择只在「仅本智能体」时生效。",
      "mcp.status": "状态 {status}{configured}",
      "min.capability": "能力",
      "min.guide": "补齐这 6 项才算能交付：",
      "min.title": "最小可交付集",
      "notice.broken": "preset 装配失败",
      "notice.notRegistered": "尚未注册为 preset",
      "notice.notRegisteredHint": "点一次「保存」，它会注册成 preset 并出现在预设选择器里",
      "notice.unregisteredWith": "未注册为 preset：{reason}",
      "opt.approvalAsk": "ask（每次询问）",
      "opt.approvalNever": "never（不询问）",
      "opt.commitOnly": "只提交，不推送",
      "opt.inherit": "继承",
      "opt.mcpDedicated": "仅本智能体",
      "opt.mcpDedicatedHint": "在 preset 内单独放 mcp-client 行：只给这个智能体，代价是各自建连接。",
      "opt.mcpShared": "共享全局",
      "opt.mcpSharedHint": "走 mcp-manager 全局挂载：不重复建连接，但工具对所有智能体可见。",
      "opt.push": "提交并推送",
      "opt.skillAll": "整库挂载",
      "opt.skillAllHint": "直接挂能力资产的自定义根目录，库里所有技能都可见，无法按智能体裁剪。",
      "opt.skillPack": "按技能集引用",
      "opt.skillPackHint": "只挂能力资产导出到本智能体的技能集目录，看不到库里其他技能；保存时把选中的自定义技能复制过去，内置技能只引用不复制。",
      "opt.triggerDeliver": "调用交付卡片时",
      "opt.triggerRound": "每个顶层轮次结束",
      "origin.builtin": "安装内置",
      "origin.customRoot": "额外目录",
      "origin.office": "Office 插件",
      "origin.plugin": "{name} 插件",
      "origin.userDsh": "自定义目录",
      "page.title": "智能体",
      "section.archive": "归档",
      "section.archiveHint": "不开归档，产物只留在本地工作区。",
      "section.caps": "技能与 MCP 都从能力资产引用：技能分自定义与内置，MCP 分自定义与插件提供，这里只挑不建。",
      "caps.openAssets": "去能力资产管理",
      "caps.skillsTitle": "技能",
      "caps.skillsHint": "自定义技能可改可删；内置技能随安装提供、只读，勾选后仍需打开「包含内置技能目录」才生效。",
      "section.delivery": "交付",
      "section.deliveryHint": "不写清楚，结果只留在对话里。",
      "section.exec": "执行方式",
      "section.execHint": "决定它怎么一步步推进，而不是怎么想。",
      "section.gates": "门禁",
      "section.gatesHint": "权限、审批、循环卫生与上下文预算。",
      "section.mcp": "MCP 连接",
      "section.mcpHint": "自定义 MCP 在能力资产登记，插件带来的 MCP 在插件页配置；这里只挑已登记的。",
      "section.out": "产物怎么交、交到哪、出事时谁来兜底。",
      "section.runtime": "运行配置",
      "section.runtimeHint": "模型固定与否，决定成本与稳定性。",
      "section.skillPick": "从能力资产引用",
      "section.task": "先写清「做完的样子」，再谈怎么跑。",
      "section.tools": "内置工具",
      "section.toolsHint": "勾选即插入对应插件行。pwsh/bash 按当前平台互斥；MCP 服务器挂载后，它带的工具才会出现在会话里。",
      "skills.clear": "清空",
      "skills.empty": "能力资产里还没有技能。",
      "skills.emptyHint": "能力资产为空：在 {dir} 下建 <name>/SKILL.md，或在能力资产里新建一个。",
      "skills.noDesc": "（无描述）",
      "skills.selectAll": "全选",
      "skills.customNote": "自定义技能写在自定义目录里，可改可删；保存时按勾选复制进本智能体的技能集。",
      "skills.groupCustom": "自定义技能",
      "skills.groupBuiltin": "内置技能",
      "skills.builtinNote": "内置技能随安装提供、只读；保存时不复制，勾了还需要打开「包含内置技能目录」才生效。",
      "skills.builtinEmpty": "这版安装没有检测到内置技能目录。",
      "skills.customEmpty": "自定义目录里还没有技能。",
      "skills.badgeBuiltin": "内置",
      "skills.badgeReadonly": "只读",
      "stat.skills": " 技能",
      "stat.tools": " 工具",
      "tab.caps": "技能与工具",
      "tab.identity": "身份",
      "tab.out": "产物与门禁",
      "tab.task": "任务",
      "toast.deleted": "已删除",
      "toast.duplicated": "已复制为新智能体，改完再保存",
      "toast.saveError": "保存失败：{message}",
      "toast.saved": "已保存 · {time}",
      "toast.savedMissingSkills": "已保存，但 {n} 个技能没找到源目录",
      "toast.savedOk": "已保存并注册为 preset，新会话可直接选用",
      "toast.savedUnregistered": "已保存，但未注册为 preset：{reason}",
      "toast.sessionStarted": "已用「{name}」开新会话",
      "tools.platformNA": "当前平台不适用",
      "verdict.builtinNeedsRoots": "勾了 {n} 个内置技能，但没开「包含内置技能目录」，它们不会生效",
      "verdict.completeWarn": "完全接管系统提示词会抑制补充约束与其他指导",
      "verdict.criteriaMissing": "完成判据为空，模型会自己宣布完成",
      "verdict.dangerNever": "全权限 + 不审批，只适合一次性任务",
      "verdict.deliveryMissing": "交付说明为空，产物会散落在对话里",
      "verdict.gitOff": "未启用 Git 归档，产物只留在本地工作区",
      "verdict.gitRemoteEmpty": "推送策略是「提交并推送」但远端地址为空",
      "verdict.gitRepoEmpty": "已启用 Git 归档但仓库本地路径为空",
      "verdict.idFormat": "标识 id 需小写字母开头，只能含小写字母、数字、连字符",
      "verdict.idTaken": "标识 id 与其他智能体重复",
      "verdict.mcpEmpty": "选了「仅本智能体」但没选 MCP 服务",
      "verdict.modelEmpty": "已开启固定模型但 model 为空",
      "verdict.nameMissing": "名称还没填",
      "verdict.noGate": "既没有计划审批也没有循环卫生",
      "verdict.presentOff": "写了交付说明但没开「交付卡片」",
      "verdict.roleMissing": "角色与边界为空，它不知道自己要做什么",
      "verdict.skillOffButRefs": "已关闭技能调用，但还引用着 {n} 个技能",
      "verdict.skillPackEmpty": "按技能集引用但一个技能都没选",
      "verdict.toolsMissing": "没有勾选任何内置工具",
      "tool.fs": "文件读写",
      "tool.fsSearch": "文件检索",
      "tool.jobs": "后台任务",
      "tool.schedule": "定时任务",
      "tool.todo": "任务清单",
      "tool.web": "联网",
      "tool.document": "文档解析",
      "tool.cordis": "Cordis 自省",
      "tool.present": "交付卡片",
      "tool.askUser": "问用户",
      "tool.subagent": "子智能体",
      "tool.subagentFork": "子智能体·分叉",
      "tool.subagentControl": "子智能体控制",
      "min.required": "必填",
      "min.modelEmpty": "未填",
      "min.inherit": "继承默认",
      "min.criteriaCount": "{n} 条",
      "min.capsCount": "{skills} 技能 · {tools} 工具",
      "min.toolsOnly": "{tools} 工具",
      "verdict.triggerNeedsPresent": "归档时机是「交付时」，但没开交付卡片工具",
      "error.bodyTooLarge": "请求体过大",
      "error.bodyNotJson": "请求体不是合法 JSON",
      "error.presetsUnavailable": "agentPresets 服务不可用",
      "error.pluginDisposed": "插件已卸载",
      "error.onlyGet": "只支持 GET",
      "error.agentNotFound": "找不到这个智能体",
      "error.missingId": "缺少 id",
      "error.unknownRoute": "未知接口：{route}",
      },
      en: {
      "badge.broken": "Assembly failed",
      "badge.draft": "Draft",
      "badge.presetOk": "preset registered",
      "badge.ready": "Deliverable",
      "badge.readyNotRegistered": "Ready but not registered as a preset: open it and press Save once, then it appears in the preset picker",
      "badge.unregistered": "Not registered",
      "badge.unregisteredWhy": "Not registered as a preset: {reason}",
      "cat.code": "Engineering",
      "cat.content": "Content",
      "cat.office": "Office",
      "cat.research": "Investment research",
      "cat.security": "Security",
      "common.delete": "Delete",
      "common.newAgent": "New agent",
      "common.off": "Off",
      "common.optional": "optional",
      "common.retry": "Retry",
      "common.save": "Save",
      "common.saving": "Saving…",
      "confirm.delete": "Delete \"{name}\"? The document, skill pack and preset declaration are all removed.",
      "criteria.add": "+ Add one",
      "criteria.remove": "Remove this criterion",
      "edit.back": "← Back to list",
      "edit.duplicate": "Duplicate this agent",
      "edit.more": "More actions",
      "edit.title": "Edit agent: {name}",
      "edit.use": "Start a task with it",
      "error.deleteFailed": "Delete failed",
      "error.duplicateFailed": "Duplicate failed",
      "error.loadFailed": "Read failed",
      "error.minIncomplete": "Fill the required items first",
      "error.mcpBuiltinDedicated": "These built-in MCPs are registered by plugins and cannot be mounted per agent: {list}. Switch to “shared”, or pick custom MCPs only.",
      "error.noSessionSupport": "This environment cannot start a new session directly",
      "error.nonJson": "The server returned something that is not JSON",
      "error.notReadyForUse": "Required items are still missing, save first",
      "error.offline": "Cannot reach the local service, retrying",
      "error.saveFailed": "Save failed",
      "error.sessionStartFailed": "Could not start a session; pick this agent from the new-session entry instead",
      "field.approval": "Approval",
      "field.category": "Category",
      "field.compaction": "Context compaction",
      "field.compactionHint": "Keeps long tasks from dying at the token limit by narrowing old results.",
      "field.compactionThreshold": "Compaction threshold (thresholdChars)",
      "field.complete": "Take over the system prompt",
      "field.completeHint": "With this on, prefix becomes the whole system prompt and extra constraints plus other guidance are suppressed.",
      "field.criteria": "Done criteria",
      "field.criteriaHint": "Something observable, e.g. the report has sections A/B/C and every fact carries a source",
      "field.criteriaHint2": "Criteria go into the system prompt and are self-checked one by one; with none, the model declares completion on its own.",
      "field.delivery": "Delivery notes",
      "field.deliveryHint": "This paragraph goes into the delivery section of the system prompt.",
      "field.deliveryPh": "e.g. write the conclusion as markdown in the workspace, give conclusions and actionable steps in the reply, and present it with the delivery card when done",
      "field.description": "Purpose",
      "field.descriptionPh": "One line on what this agent owns",
      "field.gitBranch": "Branch",
      "field.gitCommit": "Commit message template",
      "field.gitCommitHint": "Supports the {{agent}} {{date}} {{summary}} {{round}} placeholders.",
      "field.gitEnabled": "Enable Git archiving",
      "field.gitEnabledHint": "Deliverables are committed to a chosen repository, so they come back after switching machines or clearing a session.",
      "field.gitPush": "Push strategy",
      "field.gitRemote": "Remote URL",
      "field.gitRepo": "Local repository path",
      "field.gitRepoHint": "An already cloned working copy; archiving goes through it.",
      "field.gitSubdir": "Deliverable subdirectory",
      "field.gitTrigger": "Trigger",
      "field.goal": "Goal statement",
      "field.goalDriver": "Nudge when the goal is unfinished",
      "field.goalDriverHint": "Recorded in the document; you decide in the conversation whether to add context. It does not add rounds on its own.",
      "field.goalHint": "Kept by tool-goal, so the goal survives a restart or a resumed session.",
      "field.goalPh": "e.g. every day at 09:00 summarise the latest Security Bull and FreeBuf posts and judge the trend",
      "field.guard": "Loop hygiene",
      "field.guardHint": "Repeat-call reminders and timeout policy come from the host; checking means this agent must carry them.",
      "field.id": "id",
      "field.idHint": "Starts with a lowercase letter; it becomes the preset id, so do not change it later.",
      "field.includeDefaultRoots": "Include built-in skill roots",
      "field.includeDefaultRootsHint": "On makes the skills that ship with the install available; off mounts only this agent's skill pack.",
      "field.mcpMode": "Mount mode",
      "field.model": "Model",
      "field.modelFixed": "Fix the model for this agent",
      "field.modelFixedHint": "Off follows the profile default model, and switches when that default changes.",
      "field.name": "Name",
      "field.packDir": "Skill pack directory (created on save)",
      "field.packDirHint": "Exported skills are copied to {path}; the preset customSkillDirs points there.",
      "field.permission": "Permission preset",
      "field.permissionHint": "Maps to the profile permission-presets; the preset does not override them, to avoid fighting the global policy.",
      "field.planMode": "Plan first, execute after approval",
      "field.planModeHint": "Adds plan-mode: the plan is submitted through exit_plan_mode and no file changes before approval.",
      "field.progress": "Visible progress",
      "field.progressHint": "Users can see where it is stuck.",
      "field.role": "Role and boundaries",
      "field.roleHint": "Written into persona.prefix; the only place that changes how it reads the task.",
      "field.rolePh": "Who you are, what you own, what you do not do, language and tone",
      "field.roleTemplate": "You are <role>, responsible for <boundaries>, in Chinese.\\nBefore delivering you must satisfy: <verifiable done criteria>.\\nDeliverable form: <file/document/report>, landing at <path>.\\nConstraints: <what not to do>. When an approval is denied, a tool times out, or the same operation fails twice, stop and explain the blocker with an alternative instead of working around it.",
      "field.roleTemplateInsert": "Insert template",
      "field.showDiff": "Show change trail",
      "field.showDiffHint": "Which files each top-level round changed becomes comparable; the host provides it, the preset only declares it.",
      "field.skillMode": "Reference mode",
      "field.skillsEnabled": "Allow skill calls",
      "field.skillsEnabledHint": "skill-filesystem + tool-skill. Off leaves the whole skill block unmounted.",
      "field.suffix": "Extra constraints",
      "field.suffixHint": "Written into persona.suffix, rendered after the main guidance.",
      "field.suffixPh": "Output format, naming, sources that must be cited",
      "field.tags": "Tags",
      "field.tagsHint": "Comma separated; shown on the card and used by search.",
      "field.tagsPh": "rule release, IPS, staged rollout",
      "field.todo": "Task list",
      "field.todoHint": "tool-todo, so long tasks show progress.",
      "foot.mcps": " · {n} MCPs",
      "foot.mcpsEmpty": " · no MCP registered",
      "foot.skills": " · {n} skills in the library",
      "foot.skillsEmpty": " · capability assets empty",
      "foot.skillsSplit": " · {custom} custom / {builtin} built-in",
      "foot.storeDir": "Document directory: {dir}",
      "git.wall": "This table only lands in the agent document and does not generate plugin rows yet: DSH ships no git tool package, so archiving needs a separate archiving plugin (an archive_deliverable tool plus a round-end hook). Until that exists, archiving degrades to pwsh commands plus persona instructions, without idempotency or gate protection.",
      "identity.lead": "Name plus one-line responsibility; the rest is optional.",
      "identity.namePh": "e.g. Vulnerability intelligence analyst",
      "identity.templates": "Start from a common role",
      "identity.templatesHint": "Fills editable responsibility and delivery examples; skills and tools stay yours to pick.",
      "list.emptyFiltered": "No agent matches",
      "list.emptyFilteredHint": "Clear the search or change the filter.",
      "list.emptyNone": "No agents yet",
      "list.emptyNoneHint": "Create one: write the role, done criteria and delivery notes, then save and it becomes a preset you can start tasks with.",
      "list.filterCatAll": "All categories",
      "list.filterCatLabel": "Filter by category",
      "list.filterStatusAll": "All statuses",
      "list.filterStatusLabel": "Filter by status",
      "list.gitBadge": "Git archive",
      "list.loadFailed": "Could not read the agent list",
      "list.loading": "Reading agents…",
      "list.noDescription": "No purpose written yet.",
      "list.noTags": "No tags",
      "list.search": "Search agents",
      "list.searchHint": "Search name, category, owner or tag",
      "list.section": "Business agents",
      "list.untitled": "Untitled agent",
      "list.use": "Start with it",
      "list.useTitle": "Start a new task with this agent",
      "list.view": "View agent →",
      "mcp.configured": " · configured",
      "mcp.groupBuiltin": "MCP from plugins",
      "mcp.groupCustom": "Custom MCP",
      "mcp.builtinNote": "Registered by connector plugins; configuration, authorization and enablement all happen on the Plugins page, so only the entry is shown here.",
      "mcp.builtinEntryTitle": "MCP from plugins is configured on the Plugins page",
      "mcp.builtinEntryDesc": "{n} built-in services registered: {names}. Authorization, enablement and accounts are handled in the Connectors group on the Plugins page; they cannot be mounted on one agent here.",
      "mcp.builtinEntryEmpty": "No plugin has registered a built-in MCP server on this machine. Install a connector such as Notion or Tencent Docs from the Connectors group on the Plugins page and authorize it there.",
      "mcp.builtinEntryAction": "Open the Plugins page",
      "mcp.badgeBuiltin": "built-in",
      "mcp.builtinLocked": "Built-in MCP belongs to its plugin and cannot be mounted on this agent alone",
      "mcp.customEmpty": "No custom MCP registered yet.",
      "mcp.customEmptyHint": "Create one on the capability assets MCP tab and it shows up here.",
      "mcp.openAssets": "Open capability assets",
      "mcp.sharedNoPick": "Shared mode keeps the mcp-manager mount; the picks below only apply in “this agent only”.",
      "mcp.empty": "mcp-manager has no server registered yet.",
      "mcp.status": "Status {status}{configured}",
      "min.capability": "Capabilities",
      "min.guide": "All six are needed before it can deliver:",
      "min.title": "Minimum deliverable set",
      "notice.broken": "preset assembly failed",
      "notice.notRegistered": "Not registered as a preset",
      "notice.notRegisteredHint": "Press Save once and it registers as a preset that shows up in the preset picker",
      "notice.unregisteredWith": "Not registered as a preset: {reason}",
      "opt.approvalAsk": "ask (every time)",
      "opt.approvalNever": "never (no asking)",
      "opt.commitOnly": "Commit only, no push",
      "opt.inherit": "Inherit",
      "opt.mcpDedicated": "This agent only",
      "opt.mcpDedicatedHint": "Adds mcp-client rows to the preset: only this agent sees them, at the cost of its own connections.",
      "opt.mcpShared": "Share globally",
      "opt.mcpSharedHint": "Uses the global mcp-manager mount: no extra connections, but the tools are visible to every agent.",
      "opt.push": "Commit and push",
      "opt.skillAll": "Mount the whole library",
      "opt.skillAllHint": "Mounts the custom root of capability assets, so every skill is visible and cannot be trimmed per agent.",
      "opt.skillPack": "Reference as a skill pack",
      "opt.skillPackHint": "Mounts only the skill pack exported for this agent, so other library skills stay invisible; saving copies the selected custom skills in and only references built-in ones.",
      "opt.triggerDeliver": "On delivery card",
      "opt.triggerRound": "End of each top-level round",
      "origin.builtin": "shipped with install",
      "origin.customRoot": "extra root",
      "origin.office": "Office plugin",
      "origin.plugin": "{name} plugin",
      "origin.userDsh": "custom directory",
      "page.title": "Agents",
      "section.archive": "Archiving",
      "section.archiveHint": "Off leaves deliverables in the local workspace only.",
      "section.caps": "Skills and MCP are referenced from capability assets: skills are custom or built-in, MCP is custom or plugin-provided. Nothing is created here.",
      "caps.openAssets": "Open capability assets",
      "caps.skillsTitle": "Skills",
      "caps.skillsHint": "Custom skills stay editable; built-in skills ship with the install and stay read-only, and picking one still needs “Include built-in skill roots”.",
      "section.delivery": "Delivery",
      "section.deliveryHint": "Without this, results stay in the conversation.",
      "section.exec": "Execution",
      "section.execHint": "Decides how it advances step by step, not how it thinks.",
      "section.gates": "Gates",
      "section.gatesHint": "Permission, approval, loop hygiene and context budget.",
      "section.mcp": "MCP connections",
      "section.mcpHint": "Custom MCP is registered in capability assets and plugin-provided MCP is configured on the Plugins page; only registered servers are picked here.",
      "section.out": "How deliverables are handed over, where they land, and who catches failures.",
      "section.runtime": "Runtime",
      "section.runtimeHint": "A fixed model decides cost and stability.",
      "section.skillPick": "Pick from capability assets",
      "section.task": "Write down what \"done\" looks like before deciding how to run it.",
      "section.tools": "Built-in tools",
      "section.toolsHint": "Checking a row inserts its plugin line. pwsh and bash are mutually exclusive by platform; an MCP server's tools only appear once that server is mounted.",
      "skills.clear": "Clear",
      "skills.empty": "Capability assets have no skills yet.",
      "skills.emptyHint": "Capability assets are empty: create <name>/SKILL.md under {dir}, or add one there.",
      "skills.noDesc": "(no description)",
      "skills.selectAll": "Select all",
      "skills.customNote": "Custom skills live in the custom directory and stay editable; saving copies the picked ones into this agent's skill pack.",
      "skills.groupCustom": "Custom skills",
      "skills.groupBuiltin": "Built-in skills",
      "skills.builtinNote": "Built-in skills ship with the install and stay read-only; they are never copied, and picking one needs “Include built-in skill roots”.",
      "skills.builtinEmpty": "No built-in skill root was found in this installation.",
      "skills.customEmpty": "The custom directory has no skills yet.",
      "skills.badgeBuiltin": "built-in",
      "skills.badgeReadonly": "read-only",
      "stat.skills": " skills",
      "stat.tools": " tools",
      "tab.caps": "Skills and tools",
      "tab.identity": "Identity",
      "tab.out": "Deliverables and gates",
      "tab.task": "Task",
      "toast.deleted": "Deleted",
      "toast.duplicated": "Duplicated as a new agent; save after editing",
      "toast.saveError": "Save failed: {message}",
      "toast.saved": "Saved · {time}",
      "toast.savedMissingSkills": "Saved, but {n} skills had no source directory",
      "toast.savedOk": "Saved and registered as a preset; new sessions can pick it",
      "toast.savedUnregistered": "Saved but not registered as a preset: {reason}",
      "toast.sessionStarted": "Started a new session with \"{name}\"",
      "tools.platformNA": "Not available on this platform",
      "verdict.builtinNeedsRoots": "{n} built-in skill(s) picked, but “Include built-in skill roots” is off, so they will not load",
      "verdict.completeWarn": "Taking over the whole system prompt suppresses extra constraints and other guidance",
      "verdict.criteriaMissing": "Done criteria are empty, so the model will declare completion itself",
      "verdict.dangerNever": "Full access with no approval suits one-off tasks only",
      "verdict.deliveryMissing": "Delivery notes are empty, so results stay scattered in the conversation",
      "verdict.gitOff": "Git archiving is off, so deliverables stay in the local workspace",
      "verdict.gitRemoteEmpty": "Push strategy is commit and push but the remote URL is empty",
      "verdict.gitRepoEmpty": "Git archiving is on but the local repository path is empty",
      "verdict.idFormat": "The id must start with a lowercase letter and contain only lowercase letters, digits and hyphens",
      "verdict.idTaken": "The id is already used by another agent",
      "verdict.mcpEmpty": "Dedicated MCP is chosen but no server is selected",
      "verdict.modelEmpty": "A fixed model is on but the model name is empty",
      "verdict.nameMissing": "Name is empty",
      "verdict.noGate": "Neither plan approval nor loop hygiene is on",
      "verdict.presentOff": "Delivery notes exist but the delivery card tool is off, so results cannot become cards",
      "verdict.roleMissing": "Role and boundaries are empty, so it does not know what to do",
      "verdict.skillOffButRefs": "Skill calls are off but {n} skills are still referenced",
      "verdict.skillPackEmpty": "Skills are referenced as a pack but none is selected",
      "verdict.toolsMissing": "No built-in tool is selected",
      "tool.fs": "Files",
      "tool.fsSearch": "File search",
      "tool.jobs": "Background jobs",
      "tool.schedule": "Scheduled jobs",
      "tool.todo": "Task list",
      "tool.web": "Web",
      "tool.document": "Document parsing",
      "tool.cordis": "Cordis introspection",
      "tool.present": "Delivery card",
      "tool.askUser": "Ask the user",
      "tool.subagent": "Subagent",
      "tool.subagentFork": "Subagent (fork)",
      "tool.subagentControl": "Subagent control",
      "min.required": "required",
      "min.modelEmpty": "not set",
      "min.inherit": "inherits default",
      "min.criteriaCount": "{n} items",
      "min.capsCount": "{skills} skills · {tools} tools",
      "min.toolsOnly": "{tools} tools",
      "verdict.triggerNeedsPresent": "Archiving triggers on the delivery card, but that tool is off",
      "error.bodyTooLarge": "Request body too large",
      "error.bodyNotJson": "Request body is not valid JSON",
      "error.presetsUnavailable": "The agentPresets service is unavailable",
      "error.pluginDisposed": "The plugin was unloaded",
      "error.onlyGet": "Only GET is supported",
      "error.agentNotFound": "Agent not found",
      "error.missingId": "Missing id",
      "error.unknownRoute": "Unknown endpoint: {route}",
      },
    };

    const SHADOW_KEY = 'domains.agents';

    /** Translate seat: rebound to the framework `t` of the rendered page, key passthrough before that. */
    let t = (key) => key;

    /** Categories are stored as stable slugs, never as a translated label, so switching the UI
     * language neither rewrites a document nor breaks the filter and the select. */
    const CATEGORY_IDS = ['code', 'research', 'content', 'office', 'security'];
    const categoryOptions = () => CATEGORY_IDS.map(id => ({ id, label: t(`cat.${id}`) }));

    /** Resolve a stored category to a known slug; legacy documents kept the label of whichever
     * language was active at save time, so both dictionaries are accepted as aliases. */
    function categoryId(raw) {
      const value = String(raw == null ? '' : raw).trim();
      if (CATEGORY_IDS.includes(value)) return value;
      const hit = CATEGORY_IDS.find(id => DICT.zh[`cat.${id}`] === value || DICT.en[`cat.${id}`] === value);
      return hit || 'code';
    }

    /** Localized label for a stored category value. */
    const categoryLabel = raw => t(`cat.${categoryId(raw)}`);
    const PERMISSIONS = [
      { value: 'read-only', label: 'read-only' },
      { value: 'workspace-write', label: 'workspace-write' },
      { value: 'danger-full-access', label: 'danger-full-access' },
    ];

    /** Role templates: prefilled responsibility and delivery examples, never plugins or skills. */
    const ROLE_TEMPLATES = [
      
    ];

    /** Tab labels are resolved per render, so the row follows the active locale. */
    const TAB_KEYS = ['identity', 'task', 'caps', 'out'];
    const tabLabels = () => TAB_KEYS.map(key => ({ key, label: t(`tab.${key}`) }));

    const TAB_OF_ISSUE = {
      name: 'identity', id: 'identity', prefix: 'identity', model: 'identity',
      goal: 'task', criteria: 'task',
      tools: 'caps', skills: 'caps', mcp: 'caps',
      delivery: 'out', git: 'out', gates: 'out',
    };

    function emptyAgent(id) {
      const stamp = new Date().toISOString();
      return {
        version: 1,
        id,
        name: '',
        description: '',
        category: 'code',
        tags: [],
        order: 10,
        identity: { prefix: '', suffix: '', complete: false, goal: '', criteria: [''] },
        model: { fixed: false, provider: 'deepseek-account', model: 'deepseek-flash', reasoningEffort: 'inherit' },
        skills: { enabled: true, mode: 'pack', ids: [], includeDefaultRoots: false },
        mcp: { mode: 'shared', ids: [] },
        tools: ['pwsh', 'fs', 'fsSearch', 'web', 'document', 'present', 'askUser', 'jobs', 'subagent'],
        delivery: { notes: '', showDiff: true },
        git: {
          enabled: false, repo: '', remote: '', branch: 'main', subdir: 'agents/{{id}}/',
          commitTemplate: 'chore(deliverable): {{agent}} {{date}} {{summary}}',
          push: 'push', trigger: 'round', credentials: 'manager',
        },
        gates: {
          permission: 'workspace-write', approval: 'ask', planMode: true, todo: true, goalDriver: false,
          guard: true, compaction: true, thresholdChars: 8192, progress: true,
        },
        createdAt: stamp,
        updatedAt: stamp,
      };
    }

    /* ───────────── client-side verdict (mirrors the host contract) ───────────── */

    function verdictOf(agent, otherIds, builtinIds) {
      const issues = [];
      const add = (level, key, field, params) => issues.push({ level, key, params, tab: TAB_OF_ISSUE[field] || 'out' });
      const criteria = (agent.identity.criteria || []).map(item => String(item || '').trim()).filter(Boolean);

      if (!String(agent.name || '').trim()) add('error', 'verdict.nameMissing', 'name');
      if (!/^[a-z][a-z0-9-]*$/.test(agent.id || '')) add('error', 'verdict.idFormat', 'id');
      if (Array.isArray(otherIds) && otherIds.includes(agent.id)) add('error', 'verdict.idTaken', 'id');
      if (!String(agent.identity.prefix || '').trim()) add('error', 'verdict.roleMissing', 'prefix');
      if (criteria.length === 0) add('error', 'verdict.criteriaMissing', 'criteria');
      if (!agent.tools || agent.tools.length === 0) add('error', 'verdict.toolsMissing', 'tools');

      if (!String(agent.delivery.notes || '').trim()) add('warn', 'verdict.deliveryMissing', 'delivery');
      if (!(agent.tools || []).includes('present') && String(agent.delivery.notes || '').trim()) add('warn', 'verdict.presentOff', 'delivery');
      if (agent.skills.enabled && agent.skills.mode === 'pack' && agent.skills.ids.length === 0) add('warn', 'verdict.skillPackEmpty', 'skills');
      // Built-in skills are never copied into a pack, so without the default roots they never load.
      if (agent.skills.enabled && agent.skills.mode === 'pack' && !agent.skills.includeDefaultRoots && Array.isArray(builtinIds)) {
        const picked = (agent.skills.ids || []).filter(id => builtinIds.includes(id));
        if (picked.length > 0) add('warn', 'verdict.builtinNeedsRoots', 'skills', { n: picked.length });
      }
      if (!agent.skills.enabled && agent.skills.ids.length > 0) add('warn', 'verdict.skillOffButRefs', 'skills', { n: agent.skills.ids.length });
      if (agent.mcp.mode === 'dedicated' && agent.mcp.ids.length === 0) add('info', 'verdict.mcpEmpty', 'mcp');
      if (agent.git.enabled && !String(agent.git.repo || '').trim()) add('error', 'verdict.gitRepoEmpty', 'git');
      if (agent.git.enabled && agent.git.push === 'push' && !String(agent.git.remote || '').trim()) add('warn', 'verdict.gitRemoteEmpty', 'git');
      if (!agent.git.enabled) add('info', 'verdict.gitOff', 'git');
      if (agent.model.fixed && !String(agent.model.model || '').trim()) add('warn', 'verdict.modelEmpty', 'model');
      if (agent.identity.complete) add('warn', 'verdict.completeWarn', 'prefix');
      if (agent.gates.permission === 'danger-full-access' && agent.gates.approval === 'never') add('warn', 'verdict.dangerNever', 'gates');
      if (!agent.gates.planMode && !agent.gates.guard) add('warn', 'verdict.noGate', 'gates');

      const capability = (agent.tools || []).length + (agent.skills.enabled ? agent.skills.ids.length : 0);
      const min = [
        { key: t('field.name'), label: t('field.name'), ok: Boolean(String(agent.name || '').trim()), tab: 'identity' },
        { key: t('field.role'), label: t('field.role'), ok: Boolean(String(agent.identity.prefix || '').trim()), tab: 'identity' },
        { key: t('field.criteria'), label: t('field.criteria'), ok: criteria.length > 0, tab: 'task' },
        { key: t('field.model'), label: t('field.model'), ok: !agent.model.fixed || Boolean(String(agent.model.model || '').trim()), tab: 'identity' },
        { key: t('min.capability'), label: t('min.capability'), ok: capability > 0, tab: 'caps' },
        { key: t('field.delivery'), label: t('field.delivery'), ok: Boolean(String(agent.delivery.notes || '').trim()), tab: 'out' },
      ];
      const errors = issues.filter(issue => issue.level === 'error');
      return { issues, errors, min, ready: errors.length === 0 && min.every(item => item.ok) };
    }

    /* ───────────── api ───────────── */

    async function request(path, init) {
      const response = await fetch(`${API}${path}`, {
        headers: { accept: 'application/json', ...(init && init.body ? { 'content-type': 'application/json' } : {}) },
        credentials: 'same-origin',
        ...init,
      });
      const payload = await response.json().catch(() => ({ ok: false, error: 'error.nonJson' }));
      // The host answers failures with dictionary keys; translate them once here so every caller
      // can render `payload.error` as-is.
      if (payload && typeof payload.error === 'string' && /^(error|verdict|min)\./.test(payload.error)) {
        payload.error = t(payload.error, payload.params);
      }
      return payload;
    }

    const api = {
      state: () => request('/state'),
      agent: id => request(`/agent?id=${encodeURIComponent(id)}`),
      save: agent => request('/save', { method: 'POST', body: JSON.stringify({ agent }) }),
      remove: id => request('/delete', { method: 'POST', body: JSON.stringify({ id }) }),
      duplicate: id => request('/duplicate', { method: 'POST', body: JSON.stringify({ id }) }),
    };

    /* ───────────── small pieces ───────────── */

    function Field({ label, required, hint, optional, children, action }) {
      return h(
        'div',
        { className: 'ags-field' },
        h(
          'div',
          { className: 'ags-label' },
          h('span', null, label),
          required ? h('span', { className: 'ags-req' }, '*') : null,
          optional ? h('span', { className: 'ags-tag-opt' }, t('common.optional')) : null,
          action ? h('span', { className: 'ags-label-action' }, action) : null,
        ),
        children,
        hint ? h('div', { className: 'ags-hint' }, hint) : null,
      );
    }

    function SwitchRow({ checked, onChange, title, hint }) {
      return h(
        'div',
        { className: 'ags-switch-row' },
        h('button', {
          type: 'button',
          role: 'switch',
          className: 'ags-switch',
          'aria-checked': checked ? 'true' : 'false',
          onClick: () => onChange(!checked),
        }),
        h(
          'div',
          { className: 'ags-switch-text' },
          h('div', { className: 'ags-switch-title' }, title),
          hint ? h('div', { className: 'ags-switch-hint' }, hint) : null,
        ),
      );
    }

    function Seg({ options, value, onChange }) {
      return h(
        'div',
        { className: 'ags-seg' },
        options.map(option => h(
          'button',
          {
            key: option.value,
            type: 'button',
            'data-on': option.value === value ? 'true' : 'false',
            onClick: () => onChange(option.value),
          },
          option.label,
        )),
      );
    }

    function Banner({ text, items, onClose }) {
      return h(
        'div',
        { className: 'ags-banner', role: 'alert' },
        h('span', { className: 'ags-banner-icon', 'aria-hidden': true }, '!'),
        h(
          'div',
          { className: 'ags-banner-body' },
          h('div', null, text),
          items && items.length > 0
            ? h('ul', null, items.map((item, index) => h('li', { key: index }, item)))
            : null,
        ),
        h('button', { type: 'button', className: 'ags-banner-x', 'aria-label': t('common.off'), onClick: onClose }, '×'),
      );
    }

    function Guide({ min, onJump }) {
      return h(
        'div',
        { className: 'ags-guide' },
        h('span', { className: 'ags-guide-title' }, t('min.guide')),
        ...min.map(item => h(
          'button',
          {
            key: item.key,
            type: 'button',
            className: 'ags-guide-item',
            'data-ok': item.ok ? 'true' : 'false',
            onClick: () => onJump(item.tab),
          },
          h('span', { className: 'ags-guide-mark', 'aria-hidden': true }, item.ok ? '✓' : '·'),
          item.label,
        )),
      );
    }

    /* ───────────── list view ───────────── */

    function StatusBadge({ agent }) {
      if (agent.preset && agent.preset.broken) {
        return h('span', { className: 'ags-badge', 'data-kind': 'broken', title: agent.preset.broken }, t('badge.broken'));
      }
      if (agent.ready && agent.declared) return h('span', { className: 'ags-badge', 'data-kind': 'ready' }, t('badge.ready'));
      if (agent.ready) {
        return h('span', {
          className: 'ags-badge',
          'data-kind': 'pending',
          title: agent.declarationError
          ? t('badge.unregisteredWhy', { reason: agent.declarationError })
            : t('badge.readyNotRegistered'),
        }, t('badge.unregistered'));
      }
      return h('span', { className: 'ags-badge', 'data-kind': 'draft' }, t('badge.draft'));
    }

    function AgentCard({ agent, onOpen, onUse }) {
      const cat = categoryId(agent.category);
      const icon = cat === 'security' ? '⛨' : cat === 'research' ? '◧' : cat === 'content' ? '✎' : '⌘';
      const tags = (agent.tags || []).slice(0, 4);
      return h(
        'article',
        { className: 'ags-card' },
        h(
          'div',
          { className: 'ags-card-top' },
          h('span', { className: 'ags-card-icon', 'aria-hidden': true }, icon),
          h(StatusBadge, { agent }),
        ),
        h('h3', { className: 'ags-card-name' }, agent.name || t('list.untitled')),
        h('p', { className: 'ags-card-desc' }, agent.description || t('list.noDescription')),
        h(
          'div',
          { className: 'ags-card-tags' },
          h('span', { className: 'ags-card-tag ags-card-cat' }, categoryLabel(agent.category)),
          tags.length > 0
            ? tags.map(tag => h('span', { key: tag, className: 'ags-card-tag' }, tag))
            : h('span', { className: 'ags-card-tag' }, t('list.noTags')),
        ),
        h('div', { className: 'ags-card-divider' }),
        h(
          'div',
          { className: 'ags-card-meta' },
          h('span', null, h('b', null, String(agent.skills.enabled ? agent.skills.ids.length : 0)), t('stat.skills')),
          h('span', null, h('b', null, String((agent.tools || []).length)), t('stat.tools')),
          agent.git.enabled ? h('span', null, t('list.gitBadge')) : null,
          agent.preset && !agent.preset.broken ? h('span', null, t('badge.presetOk')) : null,
        ),
        h('div', { className: 'ags-card-version' }, `${agent.id}  ·  ${String(agent.updatedAt || '').slice(0, 16).replace('T', ' ')}`),
        h(
          'div',
          { className: 'ags-card-actions' },
          h('button', { type: 'button', className: 'ags-card-open', onClick: () => onOpen(agent) }, t('list.view')),
          h('button', { type: 'button', className: 'ags-card-use', title: t('list.useTitle'), disabled: !agent.ready, onClick: () => onUse(agent) }, t('list.use')),
        ),
      );
    }

    function ListView({ data, phase, error, query, setQuery, status, setStatus, category, setCategory, onOpen, onCreate, onUse, onReload }) {
      const agents = (data && data.agents) || [];
      const filtered = agents.filter((agent) => {
        if (status === 'ready' && !(agent.ready && agent.declared && !(agent.preset && agent.preset.broken))) return false;
        if (status === 'draft' && agent.ready) return false;
        if (category !== 'all' && categoryId(agent.category) !== category) return false;
        const needle = query.trim().toLowerCase();
        if (!needle) return true;
        return [agent.name, agent.description, agent.id, categoryLabel(agent.category), (agent.tags || []).join(' ')]
          .join(' ').toLowerCase().includes(needle);
      });

      return h(
        'section',
        { className: 'ags-page', 'aria-label': t('page.title') },
        h(
          'div',
          { className: 'ags-scroll' },
          h(
            'div',
            { className: 'ags-inner' },
            h(
              'header',
              { className: 'ags-head' },
              h('span', { className: 'ags-head-icon', 'aria-hidden': true }, '▣'),
              h('h1', null, t('page.title')),
              h('div', { className: 'ags-head-spacer' }),
              h('button', { type: 'button', className: 'ags-btn ags-btn-primary', onClick: onCreate }, t('common.newAgent')),
            ),
            h(
              'div',
              { className: 'ags-toolbar' },
              h('h2', null, t('list.section')),
              h(
                'div',
                { className: 'ags-search' },
                h('input', {
                  value: query,
                  placeholder: t('list.searchHint'),
                  'aria-label': t('list.search'),
                  onChange: event => setQuery(event.target.value),
                }),
              ),
              h('div', { className: 'ags-toolbar-grow' }),
              h(
                'select',
                { className: 'ags-select', value: status, 'aria-label': t('list.filterStatusLabel'), onChange: event => setStatus(event.target.value) },
                h('option', { value: 'all' }, t('list.filterStatusAll')),
                h('option', { value: 'ready' }, t('badge.ready')),
                h('option', { value: 'draft' }, t('badge.draft')),
              ),
              h(
                'select',
                { className: 'ags-select', value: category, 'aria-label': t('list.filterCatLabel'), onChange: event => setCategory(event.target.value) },
                h('option', { value: 'all' }, t('list.filterCatAll')),
                ...categoryOptions().map(item => h('option', { key: item.id, value: item.id }, item.label)),
              ),
            ),
            phase === 'loading'
              ? h('div', { className: 'ags-empty', role: 'status' }, error || t('list.loading'))
              : phase === 'failed'
                ? h(
                  'div',
                  { className: 'ags-empty', role: 'alert' },
                  h('div', null, error || t('list.loadFailed')),
                  h('button', { type: 'button', className: 'ags-btn', onClick: onReload }, t('common.retry')),
                )
                : filtered.length === 0
                  ? h(
                    'div',
                    { className: 'ags-empty-tile' },
                    h('h2', null, agents.length === 0 ? t('list.emptyNone') : t('list.emptyFiltered')),
                    h('p', null, agents.length === 0
                      ? t('list.emptyNoneHint')
                      : t('list.emptyFilteredHint')),
                    h('button', { type: 'button', className: 'ags-btn ags-btn-primary', onClick: onCreate }, t('common.newAgent')),
                  )
                  : h(
                    'div',
                    { className: 'ags-grid' },
                    ...filtered.map(agent => h(AgentCard, { key: agent.id, agent, onOpen, onUse })),
                  ),
            data && data.meta
              ? h(
                'p',
                { className: 'ags-foot' },
              t('foot.storeDir', { dir: data.meta.storeDir }),
              data.meta.skills.length > 0 ? t('foot.skills', { n: data.meta.skills.length }) : t('foot.skillsEmpty'),
              data.meta.skills.length > 0
                ? t('foot.skillsSplit', {
                  custom: data.meta.skills.filter(item => item.source !== 'builtin').length,
                  builtin: data.meta.skills.filter(item => item.source === 'builtin').length,
                })
                : '',
              data.meta.mcps.length > 0 ? t('foot.mcps', { n: data.meta.mcps.length }) : t('foot.mcpsEmpty'),
              )
              : null,
          ),
        ),
      );
    }

    /* ───────────── editor ───────────── */

    function CriteriaEditor({ criteria, onChange }) {
      const rows = criteria.length > 0 ? criteria : [''];
      return h(
        'div',
        null,
        ...rows.map((item, index) => h(
          'div',
          { key: index, className: 'ags-crit-row' },
          h('span', { className: 'ags-crit-index' }, String(index + 1)),
          h('input', {
            className: 'ags-input',
            value: item,
            placeholder: t('field.criteriaHint'),
            onChange: event => {
              const next = rows.slice();
              next[index] = event.target.value;
              onChange(next);
            },
          }),
          h(
            'button',
            {
              type: 'button',
              className: 'ags-crit-remove',
              'aria-label': t('criteria.remove'),
              onClick: () => {
                const next = rows.slice();
                next.splice(index, 1);
                onChange(next.length > 0 ? next : ['']);
              },
            },
            '×',
          ),
        )),
        h(
          'button',
          { type: 'button', className: 'ags-btn ags-btn-tiny', onClick: () => onChange([...rows, '']) },
          t('criteria.add'),
        ),
      );
    }

    function EditorView({
      draft, setDraft, meta, others, savedAt, busy, banner, onCloseBanner, tab, setTab, onBack, onSave,
      onDelete, onDuplicate, onUse, menuOpen, setMenuOpen, presetNote, openPlugins, openCapabilities,
    }) {
      const builtinSkillIds = ((meta && meta.skills) || [])
        .filter(item => item.source === 'builtin')
        .map(item => item.id);
      const verdict = verdictOf(draft, others, builtinSkillIds);
      const done = verdict.min.filter(item => item.ok).length;
      const errorTabs = {};
      for (const issue of banner && banner.issues ? banner.issues : []) {
        if (issue.level === 'error') errorTabs[issue.tab] = true;
      }
      if (!banner) for (const issue of verdict.errors) errorTabs[issue.tab] = true;

      // A save-blocked banner lists the errors as they were at save time; recompute against the
      // live draft so a fixed field drops off the list instead of waiting for the next save.
      const shownBanner = banner && banner.issues
        ? (verdict.errors.length > 0
          ? { text: banner.text, items: verdict.errors.map(issue => (issue.key ? t(issue.key, issue.params) : issue.text)), issues: verdict.errors }
          : null)
        : banner;

      const patch = (next) => setDraft(prev => ({ ...prev, ...next }));
      const patchSection = (section, next) => setDraft(prev => ({ ...prev, [section]: { ...prev[section], ...next } }));

      const skills = (meta && meta.skills) || [];
      const mcps = (meta && meta.mcps) || [];
      const tools = (meta && meta.tools) || [];
      // Same split as the skill library: the custom directory is editable, everything else ships
      // with the install and is only referenced.
      const customSkills = skills.filter(item => item.source !== 'builtin');
      const builtinSkills = skills.filter(item => item.source === 'builtin');
      const customMcps = mcps.filter(item => item.kind !== 'builtin');
      const builtinMcps = mcps.filter(item => item.kind === 'builtin');
      const customSkillDir = (meta && meta.skillDirs && meta.skillDirs.custom) || '~/.dsh/skills';
      // Shared mode rides the global mcp-manager mount, so per-agent picks have no effect there.
      const mcpPickable = draft.mcp.mode === 'dedicated';
      const originLabel = (origin) => {
        if (!origin) return '';
        if (origin === 'user-dsh') return t('origin.userDsh');
        if (origin === 'custom-root') return t('origin.customRoot');
        if (origin === 'dsh-office') return t('origin.office');
        if (origin.startsWith('connector:')) return t('origin.plugin', { name: origin.slice('connector:'.length) });
        return t('origin.builtin');
      };

      const pickCard = (item) => h(
        'button',
        {
          key: item.key,
          type: 'button',
          className: 'ags-pick',
          'data-on': item.on ? 'true' : 'false',
          'data-off': item.disabled ? 'true' : 'false',
          disabled: item.disabled ? true : undefined,
          title: item.locked || undefined,
          onClick: item.disabled ? undefined : item.onClick,
        },
        h('span', { className: 'ags-pick-check', 'aria-hidden': true }, item.on ? '✓' : ''),
        h(
          'span',
          { className: 'ags-pick-body' },
          h(
            'span',
            { className: 'ags-pick-name' },
            item.name,
            item.code ? h('span', { className: 'ags-pick-code' }, item.code) : null,
            item.tag ? h('span', { className: 'ags-pick-tag' }, item.tag) : null,
          ),
          h('span', { className: 'ags-pick-desc' }, item.desc),
          item.origin ? h('span', { className: 'ags-pick-origin' }, item.origin) : null,
        ),
      );

      const pickGroup = (key, title, note, items, emptyText, render) => h(
        'section',
        { key, className: 'ags-pick-group' },
        h(
          'div',
          { className: 'ags-group-head' },
          h('span', { className: 'ags-group-title' }, title),
          h('span', { className: 'ags-group-count' }, String(items.length)),
        ),
        note ? h('div', { className: 'ags-group-note' }, note) : null,
        h(
          'div',
          { className: 'ags-picklist' },
          ...(items.length === 0
            ? [h('div', { key: 'none', className: 'ags-pick-empty' }, emptyText)]
            : items.map(render)),
        ),
      );

      const skillToggle = (id) => {
        const ids = draft.skills.ids.includes(id)
          ? draft.skills.ids.filter(item => item !== id)
          : [...draft.skills.ids, id];
        patchSection('skills', { ids });
      };

      const applyTemplate = (template) => {
        setDraft(prev => ({
          ...prev,
          name: template.name,
          description: template.description,
          category: template.category,
          tags: template.tags.split(',').map(item => item.trim()).filter(Boolean),
          identity: {
            ...prev.identity,
            prefix: template.prefix,
            goal: template.goal,
            criteria: template.criteria.slice(),
          },
          delivery: { ...prev.delivery, notes: template.notes },
        }));
      };

      return h(
        'section',
        { className: 'ags-page', 'aria-label': t('common.newAgent') },
        h(
          'div',
          { className: 'ags-scroll' },
          h(
            'div',
            { className: 'ags-inner ags-inner-edit' },
            h(
              'div',
              { className: 'ags-edit-top' },
              h('button', { type: 'button', className: 'ags-link', onClick: onBack }, t('edit.back')),
              h('div', { className: 'ags-edit-top-right' }, savedAt ? h('span', { className: 'ags-saved' }, savedAt) : null),
            ),
            h(
              'div',
              { className: 'ags-title-row' },
                h('h1', null, draft.name ? t('edit.title', { name: draft.name }) : t('common.newAgent')),
              presetNote ? h('span', { className: 'ags-preset-note', 'data-kind': presetNote.kind, title: presetNote.detail || presetNote.text }, presetNote.text) : null,
              h('div', { className: 'ags-head-spacer' }),
              h(
                'div',
                { className: 'ags-menu-wrap' },
                h(
                  'button',
                  {
                    type: 'button',
                    className: 'ags-btn',
                    'aria-expanded': menuOpen ? 'true' : 'false',
                    onClick: (event) => { event.stopPropagation(); setMenuOpen(!menuOpen); },
                  },
                  t('edit.more'),
                ),
                menuOpen
                  ? h(
                    'div',
                    { className: 'ags-menu' },
                    h('button', { type: 'button', onClick: () => { setMenuOpen(false); onDuplicate(); } }, t('edit.duplicate')),
                    h('button', {
                      type: 'button',
                      disabled: !verdict.ready,
                      onClick: () => { setMenuOpen(false); onUse(); },
                    }, t('edit.use')),
                    h('div', { className: 'ags-menu-sep' }),
                    h('button', {
                      type: 'button',
                      className: 'ags-menu-danger',
                      onClick: () => { setMenuOpen(false); onDelete(); },
                    }, t('common.delete')),
                  )
                  : null,
              ),
              h('button', {
                type: 'button',
                className: 'ags-btn ags-btn-primary',
                disabled: busy,
                onClick: onSave,
              }, busy ? t('common.saving') : t('common.save')),
            ),
            shownBanner ? h(Banner, { text: shownBanner.text, items: shownBanner.items, onClose: onCloseBanner }) : null,
            h(
              'nav',
              { className: 'ags-tabs', role: 'tablist' },
              ...tabLabels().map(item => h(
                'button',
                {
                  key: item.key,
                  type: 'button',
                  role: 'tab',
                  'data-on': tab === item.key ? 'true' : 'false',
                  'data-err': errorTabs[item.key] ? 'true' : 'false',
                  onClick: () => setTab(item.key),
                },
                item.label,
                h('span', { className: 'ags-tab-dot', 'aria-hidden': true }),
              )),
              h(
                'div',
                { className: 'ags-progress' },
                h('span', null, t('min.title')),
                h('span', { className: 'ags-progress-track' }, h('i', {
                  style: { width: `${Math.round((done / 6) * 100)}%` },
                  'data-full': done === 6 ? 'true' : 'false',
                })),
                h('span', { className: 'ags-progress-num' }, `${done}/6`),
              ),
            ),

            tab === 'identity'
              ? h(
                'div',
                { className: 'ags-pane' },
                h(Guide, { min: verdict.min, onJump: setTab }),
                h('p', { className: 'ags-lead' }, t('identity.lead')),
                ROLE_TEMPLATES.length > 0
                  ? h(
                    'div',
                    { className: 'ags-panel ags-panel-dashed' },
                    h('h3', null, t('identity.templates')),
                    h(
                      'div',
                      { className: 'ags-role-row' },
                      ...ROLE_TEMPLATES.map(template => h(
                        'button',
                        {
                          key: template.name,
                          type: 'button',
                          className: 'ags-role',
                          onClick: () => applyTemplate(template),
                        },
                        t(template.name),
                        h('span', { className: 'ags-role-arrow', 'aria-hidden': true }, '↗'),
                      )),
                    ),
                    h('div', { className: 'ags-role-note' }, t('identity.templatesHint')),
                  )
                  : null,
                h(
                  'div',
                  { className: 'ags-panel' },
                  h(
                    'div',
                    { className: 'ags-inline' },
                    h(
                      Field,
                      { label: t('field.name'), required: true },
                      h('input', {
                        className: 'ags-input',
                        value: draft.name,
                        placeholder: t('identity.namePh'),
                        'data-invalid': !String(draft.name || '').trim() && banner ? 'true' : undefined,
                        onChange: event => patch({ name: event.target.value }),
                      }),
                    ),
                    h(
                      Field,
                      {
                        label: t('field.id'),
                        required: true,
                        hint: h('span', null, t('field.idHint')),
                      },
                      h('input', {
                        className: 'ags-input ags-mono',
                        value: draft.id,
                        placeholder: 'vuln-analyst',
                        'data-invalid': !/^[a-z][a-z0-9-]*$/.test(draft.id || '') && banner ? 'true' : undefined,
                        onChange: event => patch({ id: event.target.value.trim().toLowerCase() }),
                      }),
                    ),
                  ),
                  h(
                    Field,
                    { label: t('field.description') },
                    h('textarea', {
                      className: 'ags-input',
                      rows: 2,
                      value: draft.description,
                      placeholder: t('field.descriptionPh'),
                      onChange: event => patch({ description: event.target.value }),
                    }),
                  ),
                  h(
                    'div',
                    { className: 'ags-inline' },
                    h(
                      Field,
                      { label: t('field.category') },
                      h(
                        'select',
                        {
                          className: 'ags-input',
                          value: categoryId(draft.category),
                          onChange: event => patch({ category: event.target.value }),
                        },
                        ...categoryOptions().map(item => h('option', { key: item.id, value: item.id }, item.label)),
                      ),
                    ),
                    h(
                      Field,
                      { label: t('field.tags'), optional: true, hint: t('field.tagsHint') },
                      h('input', {
                        className: 'ags-input ags-mono',
                        value: (draft.tags || []).join(', '),
                        placeholder: t('field.tagsPh'),
                        onChange: event => patch({
                          tags: event.target.value.split(/[,，]/).map(item => item.trim()).filter(Boolean),
                        }),
                      }),
                    ),
                  ),
                  h(
                    Field,
                    {
                      label: t('field.role'),
                      required: true,
                      hint: h('span', null, t('field.roleHint')),
                      action: h('button', {
                        type: 'button',
                        className: 'ags-btn ags-btn-tiny',
                        onClick: () => patchSection('identity', {
                          prefix: t('field.roleTemplate'),
                        }),
                      }, t('field.roleTemplateInsert')),
                    },
                    h('textarea', {
                      className: 'ags-input ags-mono',
                      rows: 8,
                      value: draft.identity.prefix,
                      placeholder: t('field.rolePh'),
                      'data-invalid': !String(draft.identity.prefix || '').trim() && banner ? 'true' : undefined,
                      onChange: event => patchSection('identity', { prefix: event.target.value }),
                    }),
                  ),
                  h(
                    Field,
                    { label: t('field.suffix'), optional: true, hint: t('field.suffixHint') },
                    h('textarea', {
                      className: 'ags-input',
                      rows: 2,
                      value: draft.identity.suffix,
                      placeholder: t('field.suffixPh'),
                      onChange: event => patchSection('identity', { suffix: event.target.value }),
                    }),
                  ),
                  h(SwitchRow, {
                    checked: draft.identity.complete,
                    onChange: value => patchSection('identity', { complete: value }),
                    title: t('field.complete'),
                    hint: t('field.completeHint'),
                  }),
                ),
                h(
                  'div',
                  { className: 'ags-panel' },
                  h('h3', null, t('section.runtime')),
                  h('div', { className: 'ags-panel-hint' }, t('section.runtimeHint')),
                  h(SwitchRow, {
                    checked: draft.model.fixed,
                    onChange: value => patchSection('model', { fixed: value }),
                    title: t('field.modelFixed'),
                    hint: t('field.modelFixedHint'),
                  }),
                  draft.model.fixed
                    ? h(
                      'div',
                      { className: 'ags-inline ags-inline-3' },
                      h(
                        Field,
                        { label: 'provider' },
                        h('input', {
                          className: 'ags-input ags-mono',
                          value: draft.model.provider,
                          onChange: event => patchSection('model', { provider: event.target.value }),
                        }),
                      ),
                      h(
                        Field,
                        { label: 'model' },
                        h('input', {
                          className: 'ags-input ags-mono',
                          value: draft.model.model,
                          placeholder: 'deepseek-flash',
                          onChange: event => patchSection('model', { model: event.target.value }),
                        }),
                      ),
                      h(
                        Field,
                        { label: 'reasoningEffort' },
                        h(
                          'select',
                          {
                            className: 'ags-input',
                            value: draft.model.reasoningEffort,
                            onChange: event => patchSection('model', { reasoningEffort: event.target.value }),
                          },
                          h('option', { value: 'inherit' }, t('opt.inherit')),
                          h('option', { value: 'low' }, 'low'),
                          h('option', { value: 'medium' }, 'medium'),
                          h('option', { value: 'high' }, 'high'),
                        ),
                      ),
                    )
                    : null,
                ),
              )
              : null,

            tab === 'task'
              ? h(
                'div',
                { className: 'ags-pane' },
                h('p', { className: 'ags-lead' }, t('section.task')),
                h(
                  'div',
                  { className: 'ags-panel' },
                  h(
                    Field,
                    {
                      label: t('field.goal'),
                      optional: true,
                      hint: t('field.goalHint'),
                    },
                    h('textarea', {
                      className: 'ags-input',
                      rows: 2,
                      value: draft.identity.goal,
                      placeholder: t('field.goalPh'),
                      onChange: event => patchSection('identity', { goal: event.target.value }),
                    }),
                  ),
                  h(
                    Field,
                    {
                      label: t('field.criteria'),
                      required: true,
                      hint: t('field.criteriaHint2'),
                    },
                    h(CriteriaEditor, {
                      criteria: draft.identity.criteria,
                      onChange: next => patchSection('identity', { criteria: next }),
                    }),
                  ),
                ),
                h(
                  'div',
                  { className: 'ags-panel' },
                  h('h3', null, t('section.exec')),
                  h('div', { className: 'ags-panel-hint' }, t('section.execHint')),
                  h(SwitchRow, {
                    checked: draft.gates.planMode,
                    onChange: value => patchSection('gates', { planMode: value }),
                    title: t('field.planMode'),
                    hint: t('field.planModeHint'),
                  }),
                  h(SwitchRow, {
                    checked: draft.gates.todo,
                    onChange: value => patchSection('gates', { todo: value }),
                    title: t('field.todo'),
                    hint: t('field.todoHint'),
                  }),
                  h(SwitchRow, {
                    checked: draft.gates.goalDriver,
                    onChange: value => patchSection('gates', { goalDriver: value }),
                    title: t('field.goalDriver'),
                    hint: t('field.goalDriverHint'),
                  }),
                ),
              )
              : null,

            tab === 'caps'
              ? h(
                'div',
                { className: 'ags-pane' },
                h('p', { className: 'ags-lead' }, t('section.caps')),
                h(
                  'div',
                  { className: 'ags-panel' },
                  h(
                    'div',
                    { className: 'ags-panel-head' },
                    h(
                      'div',
                      null,
                      h('h3', null, t('caps.skillsTitle')),
                      h('div', { className: 'ags-panel-hint' }, t('caps.skillsHint')),
                    ),
                    h(
                      'span',
                      { className: 'ags-label-links' },
                      h('button', {
                        type: 'button',
                        className: 'ags-label-link',
                        onClick: () => { if (typeof openCapabilities === 'function') openCapabilities(); },
                      }, t('caps.openAssets')),
                    ),
                  ),
                  h(SwitchRow, {
                    checked: draft.skills.enabled,
                    onChange: value => patchSection('skills', { enabled: value }),
                    title: t('field.skillsEnabled'),
                    hint: t('field.skillsEnabledHint'),
                  }),
                  draft.skills.enabled
                    ? h(
                      'div',
                      null,
                      h(
                        Field,
                        { label: t('field.skillMode'), hint: draft.skills.mode === 'pack'
                          ? t('opt.skillPackHint')
                          : t('opt.skillAllHint') },
                        h(Seg, {
                          options: [
                            { value: 'pack', label: t('opt.skillPack') },
                            { value: 'all', label: t('opt.skillAll') },
                          ],
                          value: draft.skills.mode,
                          onChange: value => patchSection('skills', { mode: value }),
                        }),
                      ),
                      h(
                        Field,
                        {
                          label: t('section.skillPick'),
                          optional: true,
                          hint: skills.length === 0
                            ? t('skills.emptyHint', { dir: customSkillDir })
                            : undefined,
                          action: h(
                            'span',
                            { className: 'ags-label-links' },
                            h('button', {
                              type: 'button',
                              className: 'ags-label-link',
                              onClick: () => patchSection('skills', { ids: skills.map(item => item.id) }),
                            }, t('skills.selectAll')),
                            h('button', {
                              type: 'button',
                              className: 'ags-label-link',
                              onClick: () => patchSection('skills', { ids: [] }),
                            }, t('skills.clear')),
                          ),
                        },
                        h(
                          'div',
                          { className: 'ags-pick-groups' },
                          pickGroup(
                            'custom',
                            t('skills.groupCustom'),
                            t('skills.customNote'),
                            customSkills,
                            t('skills.customEmpty'),
                            skill => pickCard({
                              key: skill.id,
                              on: draft.skills.ids.includes(skill.id),
                              name: skill.name,
                              code: skill.id,
                              desc: skill.description || t('skills.noDesc'),
                              origin: originLabel(skill.origin),
                              onClick: () => skillToggle(skill.id),
                            }),
                          ),
                          pickGroup(
                            'builtin',
                            t('skills.groupBuiltin'),
                            t('skills.builtinNote'),
                            builtinSkills,
                            t('skills.builtinEmpty'),
                            skill => pickCard({
                              key: skill.id,
                              on: draft.skills.ids.includes(skill.id),
                              name: skill.name,
                              code: skill.id,
                              tag: t('skills.badgeBuiltin'),
                              desc: skill.description || t('skills.noDesc'),
                              origin: originLabel(skill.origin),
                              onClick: () => skillToggle(skill.id),
                            }),
                          ),
                        ),
                      ),
                      draft.skills.mode === 'pack'
                        ? h(
                          Field,
                          {
                            label: t('field.packDir'),
                            hint: meta && meta.packRoot
                      ? t('field.packDirHint', { path: meta.packRoot + '\\\\' + (draft.id || '<id>') })
                              : undefined,
                          },
                          h('div', { className: 'ags-path' }, `${(meta && meta.packRoot) || '~/.dsh/skill-packs'}\\${draft.id || '<id>'}`),
                        )
                        : null,
                      h(SwitchRow, {
                        checked: draft.skills.includeDefaultRoots,
                        onChange: value => patchSection('skills', { includeDefaultRoots: value }),
                        title: t('field.includeDefaultRoots'),
                        hint: t('field.includeDefaultRootsHint'),
                      }),
                    )
                    : null,
                ),
                h(
                  'div',
                  { className: 'ags-panel' },
                  h(
                    'div',
                    { className: 'ags-panel-head' },
                    h(
                      'div',
                      null,
                      h('h3', null, t('section.mcp')),
                      h('div', { className: 'ags-panel-hint' }, t('section.mcpHint')),
                    ),
                    h(
                      'span',
                      { className: 'ags-label-links' },
                      h('button', {
                        type: 'button',
                        className: 'ags-label-link',
                        onClick: () => { if (typeof openCapabilities === 'function') openCapabilities(); },
                      }, t('mcp.openAssets')),
                    ),
                  ),
                  h(
                    Field,
                    { label: t('field.mcpMode'), hint: draft.mcp.mode === 'shared'
                      ? t('opt.mcpSharedHint')
                      : t('opt.mcpDedicatedHint') },
                    h(Seg, {
                      options: [
                        { value: 'shared', label: t('opt.mcpShared') },
                        { value: 'dedicated', label: t('opt.mcpDedicated') },
                      ],
                      value: draft.mcp.mode,
                      onChange: value => patchSection('mcp', { mode: value }),
                    }),
                  ),
                  mcpPickable ? null : h('div', { className: 'ags-inline-note' }, t('mcp.sharedNoPick')),
                  h(
                    'div',
                    { className: 'ags-pick-groups' },
                    pickGroup(
                      'custom',
                      t('mcp.groupCustom'),
                      null,
                      customMcps,
                      customMcps.length === 0
                        ? `${t('mcp.customEmpty')} ${t('mcp.customEmptyHint')}`
                        : null,
                      server => pickCard({
                        key: server.name,
                        on: draft.mcp.ids.includes(server.name),
                        disabled: !mcpPickable,
                        name: server.name,
                        code: server.transport,
                        desc: t('mcp.status', { status: server.status, configured: server.configured ? t('mcp.configured') : '' }),
                        onClick: () => patchSection('mcp', {
                          ids: draft.mcp.ids.includes(server.name)
                            ? draft.mcp.ids.filter(item => item !== server.name)
                            : [...draft.mcp.ids, server.name],
                        }),
                      }),
                    ),
                    h(
                      'section',
                      { key: 'builtin', className: 'ags-pick-group' },
                      h(
                        'div',
                        { className: 'ags-group-head' },
                        h('span', { className: 'ags-group-title' }, t('mcp.groupBuiltin')),
                        h('span', { className: 'ags-group-count' }, String(builtinMcps.length)),
                      ),
                      h('div', { className: 'ags-group-note' }, t('mcp.builtinNote')),
                      h(
                        'div',
                        { className: 'ags-connector-entry' },
                        h(
                          'div',
                          { className: 'ags-connector-body' },
                          h('h4', null, t('mcp.builtinEntryTitle')),
                          h('p', null, builtinMcps.length === 0
                            ? t('mcp.builtinEntryEmpty')
                            : t('mcp.builtinEntryDesc', {
                              n: builtinMcps.length,
                              names: builtinMcps.map(server => server.name).join(' · '),
                            })),
                        ),
                        h('button', {
                          type: 'button',
                          className: 'ags-btn ags-btn-primary ags-connector-action',
                          onClick: () => { if (typeof openPlugins === 'function') openPlugins(); },
                        }, t('mcp.builtinEntryAction')),
                      ),
                    ),
                  ),
                ),
                h(
                  'div',
                  { className: 'ags-panel' },
                  h('h3', null, t('section.tools')),
                  h('div', { className: 'ags-panel-hint' }, t('section.toolsHint')),
                  h(
                    'div',
                    { className: 'ags-chips' },
                    ...tools.map(tool => h(
                      'button',
                      {
                        key: tool.key,
                        type: 'button',
                        className: 'ags-chip',
                        'data-on': draft.tools.includes(tool.key) ? 'true' : 'false',
                        'data-off': tool.usable ? undefined : 'true',
                        title: tool.usable ? undefined : t('tools.platformNA'),
                        onClick: () => patch({
                          tools: draft.tools.includes(tool.key)
                            ? draft.tools.filter(item => item !== tool.key)
                            : [...draft.tools, tool.key],
                        }),
                      },
                      t(tool.label),
                    )),
                  ),
                ),
              )
              : null,

            tab === 'out'
              ? h(
                'div',
                { className: 'ags-pane' },
                h('p', { className: 'ags-lead' }, t('section.out')),
                h(
                  'div',
                  { className: 'ags-panel' },
                  h('h3', null, t('section.delivery')),
                  h('div', { className: 'ags-panel-hint' }, t('section.deliveryHint')),
                  h(
                    Field,
                    {
                      label: t('field.delivery'),
                      required: true,
                      hint: t('field.deliveryHint'),
                    },
                    h('textarea', {
                      className: 'ags-input',
                      rows: 3,
                      value: draft.delivery.notes,
                      placeholder: t('field.deliveryPh'),
                      'data-invalid': !String(draft.delivery.notes || '').trim() && banner ? 'true' : undefined,
                      onChange: event => patchSection('delivery', { notes: event.target.value }),
                    }),
                  ),
                  h(SwitchRow, {
                    checked: draft.delivery.showDiff,
                    onChange: value => patchSection('delivery', { showDiff: value }),
                    title: t('field.showDiff'),
                    hint: t('field.showDiffHint'),
                  }),
                ),
                h(
                  'div',
                  { className: 'ags-panel' },
                  h('h3', null, t('section.archive')),
                  h('div', { className: 'ags-panel-hint' }, t('section.archiveHint')),
                  h(SwitchRow, {
                    checked: draft.git.enabled,
                    onChange: value => patchSection('git', { enabled: value }),
                    title: t('field.gitEnabled'),
                    hint: t('field.gitEnabledHint'),
                  }),
                  draft.git.enabled
                    ? h(
                      'div',
                      null,
                      h(
                        Field,
                        { label: t('field.gitRepo'), required: true, hint: t('field.gitRepoHint') },
                        h('input', {
                          className: 'ags-input ags-mono',
                          value: draft.git.repo,
                          placeholder: 'D:/archive/deliverables',
                          'data-invalid': !String(draft.git.repo || '').trim() && banner ? 'true' : undefined,
                          onChange: event => patchSection('git', { repo: event.target.value }),
                        }),
                      ),
                      h(
                        Field,
                        { label: t('field.gitRemote'), optional: true },
                        h('input', {
                          className: 'ags-input ags-mono',
                          value: draft.git.remote,
                          placeholder: 'https://github.com/<owner>/deliverables.git',
                          onChange: event => patchSection('git', { remote: event.target.value }),
                        }),
                      ),
                      h(
                        'div',
                        { className: 'ags-inline' },
                        h(
                          Field,
                          { label: t('field.gitBranch') },
                          h('input', {
                            className: 'ags-input ags-mono',
                            value: draft.git.branch,
                            onChange: event => patchSection('git', { branch: event.target.value }),
                          }),
                        ),
                        h(
                          Field,
                          { label: t('field.gitSubdir') },
                          h('input', {
                            className: 'ags-input ags-mono',
                            value: draft.git.subdir,
                            onChange: event => patchSection('git', { subdir: event.target.value }),
                          }),
                        ),
                      ),
                      h(
                        Field,
                        { label: t('field.gitCommit'), hint: t('field.gitCommitHint') },
                        h('input', {
                          className: 'ags-input ags-mono',
                          value: draft.git.commitTemplate,
                          onChange: event => patchSection('git', { commitTemplate: event.target.value }),
                        }),
                      ),
                      h(
                        'div',
                        { className: 'ags-inline' },
                        h(
                          Field,
                          { label: t('field.gitPush') },
                          h(
                            'select',
                            {
                              className: 'ags-input',
                              value: draft.git.push,
                              onChange: event => patchSection('git', { push: event.target.value }),
                            },
                            h('option', { value: 'push' }, t('opt.push')),
                            h('option', { value: 'commit' }, t('opt.commitOnly')),
                          ),
                        ),
                        h(
                          Field,
                          { label: t('field.gitTrigger') },
                          h(
                            'select',
                            {
                              className: 'ags-input',
                              value: draft.git.trigger,
                              onChange: event => patchSection('git', { trigger: event.target.value }),
                            },
                            h('option', { value: 'round' }, t('opt.triggerRound')),
                            h('option', { value: 'deliver' }, t('opt.triggerDeliver')),
                          ),
                        ),
                      ),
                      h(
                        'div',
                        { className: 'ags-warn-box' },
                        t('git.wall'),
                      ),
                    )
                    : null,
                ),
                h(
                  'div',
                  { className: 'ags-panel' },
                  h('h3', null, t('section.gates')),
                  h('div', { className: 'ags-panel-hint' }, t('section.gatesHint')),
                  h(
                    Field,
                    { label: t('field.permission'), required: true, hint: t('field.permissionHint') },
                    h(Seg, {
                      options: PERMISSIONS,
                      value: draft.gates.permission,
                      onChange: value => patchSection('gates', { permission: value }),
                    }),
                  ),
                  h(
                    'div',
                    { className: 'ags-inline' },
                    h(
                      Field,
                      { label: t('field.approval') },
                      h(
                        'select',
                        {
                          className: 'ags-input',
                          value: draft.gates.approval,
                          onChange: event => patchSection('gates', { approval: event.target.value }),
                        },
                        h('option', { value: 'ask' }, t('opt.approvalAsk')),
                        h('option', { value: 'never' }, t('opt.approvalNever')),
                      ),
                    ),
                    h(
                      Field,
                      { label: t('field.compactionThreshold') },
                      h('input', {
                        className: 'ags-input ags-mono',
                        value: String(draft.gates.thresholdChars),
                        onChange: event => patchSection('gates', { thresholdChars: Number(event.target.value) || 8192 }),
                      }),
                    ),
                  ),
                  h(SwitchRow, {
                    checked: draft.gates.guard,
                    onChange: value => patchSection('gates', { guard: value }),
                    title: t('field.guard'),
                    hint: t('field.guardHint'),
                  }),
                  h(SwitchRow, {
                    checked: draft.gates.compaction,
                    onChange: value => patchSection('gates', { compaction: value }),
                    title: t('field.compaction'),
                    hint: t('field.compactionHint'),
                  }),
                  h(SwitchRow, {
                    checked: draft.gates.progress,
                    onChange: value => patchSection('gates', { progress: value }),
                    title: t('field.progress'),
                    hint: t('field.progressHint'),
                  }),
                ),
              )
              : null,
          ),
        ),
      );
    }

    /* ───────────── page ───────────── */

    /** Survives remounts of the page so a tab switch never flashes the loading copy. */
    const cache = { data: null };

    function AgentStudioPage({ startConversation, openPlugins, openCapabilities, t: translate }) {
      // The framework seat for the `agentStudio` namespace; rebound on every render so a locale
      // switch re-translates the whole subtree.
      if (translate) t = translate;
      const [data, setData] = useState(() => cache.data);
      const [phase, setPhase] = useState(() => (cache.data ? 'ready' : 'loading'));
      const [error, setError] = useState('');
      const [query, setQuery] = useState('');
      const [status, setStatus] = useState('all');
      const [category, setCategory] = useState('all');
      const [mode, setMode] = useState('list');
      const [draft, setDraft] = useState(null);
      const [tab, setTab] = useState('identity');
      const [banner, setBanner] = useState(null);
      const [busy, setBusy] = useState(false);
      const [savedAt, setSavedAt] = useState('');
      const [menuOpen, setMenuOpen] = useState(false);
      const [toast, setToast] = useState('');
      const toastTimer = useRef(null);

      const notify = useCallback((message) => {
        setToast(message);
        if (toastTimer.current) clearTimeout(toastTimer.current);
        toastTimer.current = setTimeout(() => setToast(''), 2600);
      }, []);

      const load = useCallback(async (attempt = 0) => {
        if (!cache.data) setPhase('loading');
        try {
          const payload = await api.state();
          if (!payload || payload.ok !== true) throw new Error((payload && payload.error) || t('error.loadFailed'));
          setData(payload);
          cache.data = payload;
          setError('');
          setPhase('ready');
        } catch (failure) {
          const message = failure instanceof TypeError ? t('error.offline') : (failure instanceof Error ? failure.message : String(failure));
          const backoff = [700, 1500, 3000, 4500, 6000];
          if (attempt < backoff.length) {
            setError(message);
            setTimeout(() => { load(attempt + 1).catch(() => undefined); }, backoff[attempt]);
            return;
          }
          setError(message);
          setPhase(cache.data ? 'ready' : 'failed');
        }
      }, []);

      useEffect(() => { load().catch(() => undefined); }, [load]);
      useEffect(() => { setMenuOpen(false); }, [tab]);

      const agents = (data && data.agents) || [];
      const meta = (data && data.meta) || { skills: [], mcps: [], tools: [] };

      const openAgent = (agent) => {
        setDraft(JSON.parse(JSON.stringify(agent)));
        setTab('identity');
        setBanner(null);
        setSavedAt('');
        setMode('edit');
      };

      const createAgent = () => {
        const taken = new Set(agents.map(agent => agent.id));
        let index = agents.length + 1;
        let id = `agent-${index}`;
        while (taken.has(id)) {
          index += 1;
          id = `agent-${index}`;
        }
        setDraft(emptyAgent(id));
        setTab('identity');
        setBanner(null);
        setSavedAt('');
        setMode('edit');
      };

      const save = async () => {
        if (!draft || busy) return;
        setBusy(true);
        try {
          const payload = await api.save(draft);
          if (payload.ok !== true) {
            setBanner({
              text: payload.error || t('error.saveFailed'),
              items: (payload.issues || []).filter(issue => issue.level === 'error').map(issue => (issue.key ? t(issue.key, issue.params) : issue.text)),
              issues: payload.issues || [],
            });
            if (payload.tab) setTab(payload.tab);
            notify(t('error.minIncomplete'));
            return;
          }
          setBanner(null);
          setData({ agents: payload.agents || [], meta: payload.meta || meta });
          cache.data = { agents: payload.agents || [], meta: payload.meta || meta };
          setDraft(JSON.parse(JSON.stringify(payload.agent)));
        setSavedAt(t('toast.saved', { time: new Date().toLocaleTimeString(undefined, { hour12: false }) }));
          if (payload.declaration && payload.declaration.declared === false) {
        notify(t('toast.savedUnregistered', { reason: payload.declaration.reason }));
          } else if (payload.pack && payload.pack.missing && payload.pack.missing.length > 0) {
        notify(t('toast.savedMissingSkills', { n: payload.pack.missing.length }));
          } else {
            notify(t('toast.savedOk'));
          }
        } catch (failure) {
        setBanner({ text: t('toast.saveError', { message: failure instanceof Error ? failure.message : String(failure) }), items: [] });
        } finally {
          setBusy(false);
        }
      };

      const remove = async () => {
        if (!draft) return;
        if (!window.confirm(t('confirm.delete', { name: draft.name || draft.id }))) return;
        const payload = await api.remove(draft.id);
        if (payload.ok !== true) {
          notify(payload.error || t('error.deleteFailed'));
          return;
        }
        setData({ agents: payload.agents || [], meta: payload.meta || meta });
        cache.data = { agents: payload.agents || [], meta: payload.meta || meta };
        setMode('list');
        notify(t('toast.deleted'));
      };

      const duplicate = async () => {
        if (!draft) return;
        const payload = await api.duplicate(draft.id);
        if (payload.ok !== true) {
          notify(payload.error || t('error.duplicateFailed'));
          return;
        }
        setData({ agents: payload.agents || [], meta: payload.meta || meta });
        cache.data = { agents: payload.agents || [], meta: payload.meta || meta };
        setDraft(JSON.parse(JSON.stringify(payload.agent)));
        setSavedAt('');
        notify(t('toast.duplicated'));
      };

      const useAgent = (agent) => {
        if (!agent.ready) {
          notify(t('error.notReadyForUse'));
          return;
        }
        if (typeof startConversation !== 'function') {
          notify(t('error.noSessionSupport'));
          return;
        }
        try {
          startConversation({ agentPreset: agent.id });
          notify(t('toast.sessionStarted', { name: agent.name || agent.id }));
        } catch (failure) {
          notify(t('error.sessionStartFailed'));
        }
      };

      if (mode === 'edit' && draft) {
        const presetNote = (() => {
          const known = agents.find(agent => agent.id === draft.id);
          if (known && known.preset && known.preset.broken) {
            return { kind: 'broken', text: t('notice.broken'), detail: known.preset.broken };
          }
          if (known && known.preset) return { kind: 'ok', text: t('badge.presetOk') };
          if (known && known.declarationError) {
          return { kind: 'broken', text: t('badge.unregistered'), detail: t('notice.unregisteredWith', { reason: known.declarationError }) };
          }
          return { kind: 'muted', text: t('notice.notRegistered'), detail: t('notice.notRegisteredHint') };
        })();
        return h(
          React.Fragment,
          null,
          h(EditorView, {
            draft,
            setDraft,
            meta,
            others: agents.filter(agent => agent.id !== draft.id).map(agent => agent.id),
            savedAt,
            busy,
            banner,
            onCloseBanner: () => setBanner(null),
            tab,
            setTab,
            onBack: () => setMode('list'),
            onSave: save,
            onDelete: remove,
            onDuplicate: duplicate,
            onUse: () => useAgent({ id: draft.id, name: draft.name, ready: true }),
            menuOpen,
            setMenuOpen,
            presetNote,
            openPlugins,
            openCapabilities,
          }),
          toast ? h('div', { className: 'ags-toast', role: 'status' }, toast) : null,
        );
      }

      return h(
        React.Fragment,
        null,
        h(ListView, {
          data, phase, error, query, setQuery, status, setStatus, category, setCategory,
          onOpen: openAgent, onCreate: createAgent, onUse: useAgent, onReload: () => { load().catch(() => undefined); },
        }),
        toast ? h('div', { className: 'ags-toast', role: 'status' }, toast) : null,
      );
    }

    /* ───────────── styles ───────────── */

    const CSS = `
.ags-page {
  display: flex;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
}
.ags-scroll { flex: 1; min-width: 0; min-height: 0; overflow: auto; scrollbar-gutter: stable; }
.ags-inner { max-width: 1120px; margin: 0 auto; padding: 24px clamp(20px, 3vw, 40px) 64px; }
.ags-inner-edit { max-width: 940px; }

.ags-head { display: flex; align-items: center; gap: 10px; padding-bottom: 14px; border-bottom: 1px solid var(--dsw-alias-border-l2); }
.ags-head-icon { width: 28px; height: 28px; border-radius: 8px; display: flex; align-items: center; justify-content: center; border: 1px solid var(--dsw-alias-border-l3); background: var(--dsw-alias-button-ghost-active-fill); color: var(--dsw-alias-label-secondary); font-size: 13px; }
.ags-head h1 { font-size: 18px; font-weight: 600; letter-spacing: .3px; margin: 0; }
.ags-head-spacer { flex: 1; }

.ags-toolbar { display: flex; align-items: center; gap: 10px; margin: 18px 0 14px; flex-wrap: wrap; }
.ags-toolbar h2 { font-size: 14px; font-weight: 600; margin: 0; }
.ags-toolbar-grow { flex: 1; }
.ags-search { flex: 1; min-width: 220px; max-width: 480px; }
.ags-search input { width: 100%; box-sizing: border-box; height: 34px; padding: 0 11px; border-radius: 9px; border: 1px solid var(--dsw-alias-border-l3); background: var(--dsw-alias-button-ghost-active-fill); color: var(--dsw-alias-label-primary); font-size: 12.5px; font-family: inherit; }
.ags-search input::placeholder { color: var(--dsw-alias-label-secondary); opacity: .75; }
.ags-search input:focus { outline: none; border-color: var(--dsw-alias-brand-primary); }
.ags-select { height: 34px; padding: 0 28px 0 10px; border-radius: 9px; border: 1px solid var(--dsw-alias-border-l3); background: var(--dsw-alias-button-ghost-active-fill); color: var(--dsw-alias-label-secondary); font-size: 12.5px; font-family: inherit; appearance: none;
  background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='10' height='6'><path d='M1 1l4 4 4-4' stroke='%23555' stroke-width='1.4' fill='none'/></svg>");
  background-repeat: no-repeat; background-position: right 10px center; }
.ags-select:focus { outline: none; border-color: var(--dsw-alias-brand-primary); }

.ags-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(340px, 1fr)); gap: 14px; }
.ags-card { display: flex; flex-direction: column; padding: 18px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 14px; background: var(--dsw-alias-bg-layer-1); transition: border-color .16s, background .16s; }
.ags-card:hover { border-color: var(--dsw-alias-border-l3); background: var(--dsw-alias-interactive-bg-hover); }
.ags-card-top { display: flex; align-items: flex-start; gap: 8px; margin-bottom: 12px; }
.ags-card-icon { width: 34px; height: 34px; border-radius: 10px; display: flex; align-items: center; justify-content: center; background: var(--dsw-alias-button-ghost-active-fill); border: 1px solid var(--dsw-alias-border-l3); color: var(--dsw-alias-label-secondary); font-size: 15px; }
.ags-badge { margin-left: auto; font-size: 11px; padding: 2px 8px; border-radius: 6px; border: 1px solid transparent; white-space: nowrap; }
.ags-badge[data-kind="ready"] { color: var(--dsw-alias-state-success-primary); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 14%, transparent); border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 30%, transparent); }
.ags-badge[data-kind="pending"] { color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent); border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 26%, transparent); }
.ags-badge[data-kind="draft"] { color: var(--dsw-alias-label-secondary); background: var(--dsw-alias-button-ghost-active-fill); border-color: var(--dsw-alias-border-l3); }
.ags-badge[data-kind="broken"] { color: var(--dsw-static-red-400); background: color-mix(in srgb, var(--dsw-static-red-400) 14%, transparent); border-color: color-mix(in srgb, var(--dsw-static-red-400) 32%, transparent); }
.ags-card-name { font-size: 16px; font-weight: 600; margin: 0 0 6px; letter-spacing: .2px; }
.ags-card-desc { font-size: 12.5px; line-height: 1.6; color: var(--dsw-alias-label-secondary); margin: 0; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; min-height: 40px; }
.ags-card-tags { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; }
.ags-card-tag { font-size: 11px; padding: 2px 8px; border-radius: 6px; border: 1px solid var(--dsw-alias-border-l3); background: var(--dsw-alias-button-ghost-active-fill); color: var(--dsw-alias-label-secondary); }
.ags-card-cat { border-color: var(--dsw-alias-border-l2); background: transparent; color: var(--dsw-alias-label-primary); font-weight: 600; }
.ags-card-divider { height: 1px; background: var(--dsw-alias-border-l2); margin: 14px 0 10px; }
.ags-card-meta { display: flex; flex-wrap: wrap; gap: 14px; font-size: 12px; color: var(--dsw-alias-label-secondary); }
.ags-card-meta b { color: var(--dsw-alias-label-primary); font-weight: 600; }
.ags-card-version { font-size: 11.5px; color: var(--dsw-alias-label-secondary); opacity: .8; margin: 6px 0 14px; font-variant-numeric: tabular-nums; }
.ags-card-actions { margin-top: auto; display: flex; gap: 8px; }
.ags-card-open { flex: 1; height: 38px; border-radius: 9px; border: 1px solid var(--dsw-alias-border-l3); background: var(--dsw-alias-button-ghost-active-fill); color: var(--dsw-alias-label-primary); font-size: 12.5px; font-family: inherit; cursor: pointer; }
.ags-card-open:hover { border-color: var(--dsw-alias-border-l3); background: var(--dsw-alias-interactive-bg-hover); }
.ags-card-use { height: 38px; padding: 0 12px; border-radius: 9px; border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 42%, transparent); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 16%, transparent); color: var(--dsw-alias-brand-primary); font-size: 12.5px; font-family: inherit; cursor: pointer; }
.ags-card-use[disabled] { opacity: .45; cursor: not-allowed; }

.ags-empty, .ags-empty-tile { padding: 34px; text-align: center; color: var(--dsw-alias-label-secondary); font-size: 12.5px; }
.ags-empty-tile { border: 1px dashed var(--dsw-alias-border-l3); border-radius: 14px; background: var(--dsw-alias-bg-layer-1); }
.ags-empty-tile h2 { font-size: 15px; margin: 0 0 6px; color: var(--dsw-alias-label-primary); }
.ags-empty-tile p { margin: 0 0 16px; line-height: 1.7; }
.ags-foot { margin-top: 22px; font-size: 11.5px; color: var(--dsw-alias-label-secondary); opacity: .8; word-break: break-all; }

.ags-btn { height: 32px; padding: 0 13px; border-radius: 9px; border: 1px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); font-size: 12.5px; font-family: inherit; cursor: pointer; white-space: nowrap; }
.ags-btn:hover { border-color: var(--dsw-alias-border-l3); background: var(--dsw-alias-button-ghost-active-fill); }
.ags-btn[disabled] { opacity: .5; cursor: not-allowed; }
.ags-btn-primary { background: var(--dsw-alias-brand-primary); color: var(--dsw-alias-bg-base); border-color: var(--dsw-alias-brand-primary); font-weight: 600; box-shadow: 0 1px 3px rgba(0, 0, 0, .22); }
.ags-btn-primary:hover { background: var(--dsw-alias-button-primary-hover); border-color: var(--dsw-alias-button-primary-hover); }
.ags-btn-tiny { height: 26px; padding: 0 9px; font-size: 11.5px; border-radius: 7px; }
.ags-link { background: none; border: 0; padding: 0; color: var(--dsw-alias-label-primary); font-size: 12.5px; font-family: inherit; cursor: pointer; }
.ags-link:hover { color: var(--dsw-alias-label-primary); }

.ags-edit-top { display: flex; align-items: center; gap: 12px; margin-bottom: 14px; }
.ags-edit-top-right { margin-left: auto; }
.ags-saved { font-size: 11.5px; color: var(--dsw-alias-state-success-primary); }
.ags-title-row { display: flex; align-items: center; gap: 10px; margin-bottom: 14px; flex-wrap: wrap; }
.ags-title-row h1 { font-size: 18px; font-weight: 600; margin: 0; letter-spacing: .3px; }
.ags-preset-note { font-size: 11px; padding: 2px 8px; border-radius: 6px; border: 1px solid var(--dsw-alias-border-l3); background: var(--dsw-alias-button-ghost-active-fill); color: var(--dsw-alias-label-secondary); max-width: 168px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ags-preset-note[data-kind="ok"] { color: var(--dsw-alias-state-success-primary); border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 30%, transparent); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 12%, transparent); }
.ags-preset-note[data-kind="broken"] { color: var(--dsw-static-red-400); border-color: color-mix(in srgb, var(--dsw-static-red-400) 32%, transparent); background: color-mix(in srgb, var(--dsw-static-red-400) 14%, transparent); }

.ags-menu-wrap { position: relative; }
.ags-menu { position: absolute; right: 0; top: 38px; min-width: 168px; padding: 5px; border-radius: 10px; border: 1px solid var(--dsw-alias-border-l3); background: var(--dsw-alias-button-floating-fill); box-shadow: 0 12px 30px rgba(0,0,0,.28); z-index: 20; }
.ags-menu button { display: block; width: 100%; text-align: left; padding: 7px 9px; border: 0; border-radius: 7px; background: none; color: var(--dsw-alias-label-primary); font-size: 12.5px; font-family: inherit; cursor: pointer; }
.ags-menu button:hover { background: var(--dsw-alias-button-ghost-active-fill); }
.ags-menu button[disabled] { opacity: .4; cursor: not-allowed; }
.ags-menu-danger:hover { background: color-mix(in srgb, var(--dsw-static-red-400) 14%, transparent) !important; color: var(--dsw-static-red-400); }
.ags-menu-sep { height: 1px; background: var(--dsw-alias-border-l2); margin: 4px 0; }

.ags-banner { display: flex; align-items: flex-start; gap: 9px; padding: 10px 12px; margin-bottom: 14px; border-radius: 10px; border: 1px solid color-mix(in srgb, var(--dsw-static-red-400) 32%, transparent); background: color-mix(in srgb, var(--dsw-static-red-400) 14%, transparent); color: var(--dsw-static-red-400); font-size: 12px; line-height: 1.6; }
.ags-banner-icon { width: 16px; height: 16px; border-radius: 50%; background: color-mix(in srgb, var(--dsw-static-red-400) 26%, transparent); display: flex; align-items: center; justify-content: center; font-size: 10px; flex: none; margin-top: 2px; }
.ags-banner-body ul { margin: 4px 0 0; padding-left: 16px; }
.ags-banner-x { margin-left: auto; background: none; border: 0; color: inherit; font-size: 15px; line-height: 1; cursor: pointer; opacity: .7; }

.ags-tabs { display: flex; align-items: center; gap: 22px; border-bottom: 1px solid var(--dsw-alias-border-l2); flex-wrap: wrap; }
.ags-tabs > button { height: 42px; padding: 0; border: 0; background: none; color: var(--dsw-alias-label-secondary); font-size: 13.5px; font-family: inherit; cursor: pointer; position: relative; display: flex; align-items: center; gap: 5px; white-space: nowrap; flex: 0 0 auto; }
.ags-tabs > button:hover { color: var(--dsw-alias-label-primary); }
.ags-tabs > button[data-on="true"] { color: var(--dsw-alias-label-primary); font-weight: 600; }
.ags-tabs > button[data-on="true"]::after { content: ""; position: absolute; left: 0; right: 0; bottom: -1px; height: 2px; border-radius: 2px; background: var(--dsw-alias-label-primary); }
.ags-tab-dot { width: 5px; height: 5px; border-radius: 50%; background: var(--dsw-static-red-400); display: none; }
.ags-tabs > button[data-err="true"] .ags-tab-dot { display: block; }
.ags-progress { margin-left: auto; display: flex; align-items: center; gap: 8px; font-size: 11.5px; color: var(--dsw-alias-label-secondary); white-space: nowrap; }
.ags-progress-track { width: 84px; height: 4px; border-radius: 2px; background: var(--dsw-alias-button-ghost-active-fill); overflow: hidden; }
.ags-progress-track i { display: block; height: 100%; border-radius: 2px; background: var(--dsw-alias-state-success-primary); transition: width .2s; }
.ags-progress-track i[data-full="false"] { background: #e0a840; }
.ags-progress-num { font-variant-numeric: tabular-nums; }

.ags-pane { padding-top: 18px; }
.ags-lead { margin: 0 0 14px; font-size: 12.5px; color: var(--dsw-alias-label-secondary); }
.ags-guide { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; padding: 9px 12px; margin-bottom: 14px; border: 1px dashed var(--dsw-alias-border-l3); border-radius: 10px; background: var(--dsw-alias-bg-layer-1); }
.ags-guide-title { font-size: 11.5px; color: var(--dsw-alias-label-secondary); }
.ags-guide-item { display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; border-radius: 6px; border: 1px solid var(--dsw-alias-border-l3); background: var(--dsw-alias-button-ghost-active-fill); color: var(--dsw-alias-label-secondary); font-size: 11.5px; font-family: inherit; cursor: pointer; }
.ags-guide-item[data-ok="true"] { color: var(--dsw-alias-state-success-primary); border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 30%, transparent); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 12%, transparent); }

.ags-panel { border: 1px solid var(--dsw-alias-border-l2); border-radius: 14px; background: var(--dsw-alias-bg-layer-1); padding: 16px; margin-bottom: 14px; }
.ags-panel-dashed { border-style: dashed; border-color: var(--dsw-alias-border-l3); }
.ags-panel h3 { font-size: 13px; font-weight: 600; margin: 0 0 4px; }
.ags-panel-hint { font-size: 11.5px; color: var(--dsw-alias-label-secondary); margin-bottom: 10px; }
.ags-panel-head { display: flex; align-items: flex-start; gap: 12px; margin-bottom: 12px; }
.ags-panel-head > div { flex: 1; min-width: 0; }
.ags-panel-head .ags-panel-hint { margin-bottom: 0; }

.ags-field { margin-bottom: 14px; }
.ags-field:last-child { margin-bottom: 0; }
.ags-label { display: flex; align-items: center; gap: 6px; font-size: 12.5px; color: var(--dsw-alias-label-secondary); margin-bottom: 6px; }
.ags-label-action { margin-left: auto; }
.ags-label-links { margin-left: auto; display: inline-flex; gap: 10px; }
.ags-label-link { background: none; border: 0; padding: 0; color: var(--dsw-alias-brand-primary); font-size: 11.5px; font-family: inherit; cursor: pointer; }
.ags-req { color: var(--dsw-static-red-400); }
.ags-tag-opt { font-size: 10px; padding: 0 4px; border-radius: 4px; border: 1px solid var(--dsw-alias-border-l2); color: var(--dsw-alias-label-secondary); }
.ags-hint { font-size: 11.5px; line-height: 1.6; color: var(--dsw-alias-label-secondary); margin-top: 5px; }

.ags-input { width: 100%; box-sizing: border-box; padding: 8px 11px; border-radius: 9px; border: 1px solid var(--dsw-alias-border-l3); background: var(--dsw-alias-button-ghost-active-fill); color: var(--dsw-alias-label-primary); font-size: 12.5px; line-height: 1.6; font-family: inherit; }
.ags-input::placeholder { color: var(--dsw-alias-label-secondary); opacity: .7; }
.ags-input:focus { outline: none; border-color: var(--dsw-alias-brand-primary); }
.ags-input[data-invalid="true"] { border-color: var(--dsw-static-red-400); background: color-mix(in srgb, var(--dsw-static-red-400) 6%, var(--dsw-alias-bg-base)); }
textarea.ags-input { resize: vertical; min-height: 62px; }
.ags-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 12px; }
.ags-inline { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.ags-inline-3 { grid-template-columns: 1fr 1fr 1fr; }
@media (max-width: 720px) { .ags-inline, .ags-inline-3 { grid-template-columns: 1fr; } }

.ags-switch-row { display: flex; align-items: flex-start; gap: 10px; padding: 9px 0; border-bottom: 1px solid var(--dsw-alias-border-l2); }
.ags-switch-row:last-child { border-bottom: 0; padding-bottom: 0; }
.ags-switch { position: relative; width: 32px; height: 18px; border-radius: 9px; border: 1px solid var(--dsw-alias-border-l3); padding: 0; background: color-mix(in srgb, var(--dsw-alias-label-primary) 14%, transparent); cursor: pointer; flex: none; margin-top: 2px; box-sizing: border-box; }
.ags-switch::after { content: ""; position: absolute; top: 1px; left: 1px; width: 14px; height: 14px; border-radius: 50%; background: var(--dsw-alias-label-secondary); box-shadow: 0 1px 2px rgba(0, 0, 0, .25); transition: transform .16s, background .16s; }
.ags-switch[aria-checked="true"] { background: var(--dsw-alias-brand-primary); border-color: var(--dsw-alias-brand-primary); }
.ags-switch[aria-checked="true"]::after { transform: translateX(14px); background: var(--dsw-alias-bg-base); }
.ags-switch-text { min-width: 0; }
.ags-switch-title { font-size: 12.5px; }
.ags-switch-hint { font-size: 11.5px; color: var(--dsw-alias-label-secondary); margin-top: 1px; }

.ags-seg { display: inline-flex; border: 1px solid var(--dsw-alias-border-l3); border-radius: 9px; overflow: hidden; background: var(--dsw-alias-button-ghost-active-fill); }
.ags-seg button { height: 30px; padding: 0 11px; border: 0; border-right: 1px solid var(--dsw-alias-border-l2); background: transparent; color: var(--dsw-alias-label-secondary); font-size: 12px; font-family: inherit; cursor: pointer; }
.ags-seg button:last-child { border-right: 0; }
.ags-seg button[data-on="true"] { background: var(--dsw-alias-brand-primary); color: var(--dsw-alias-bg-base); font-weight: 600; }

.ags-role-row { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 8px; }
.ags-role { display: inline-flex; align-items: center; gap: 7px; height: 36px; padding: 0 12px; border-radius: 9px; border: 1px solid var(--dsw-alias-border-l3); background: var(--dsw-alias-button-ghost-active-fill); color: var(--dsw-alias-label-primary); font-size: 12.5px; font-family: inherit; cursor: pointer; }
.ags-role:hover { border-color: var(--dsw-alias-brand-primary); }
.ags-role-arrow { color: var(--dsw-alias-label-secondary); font-size: 11px; }
.ags-role-note { font-size: 11.5px; color: var(--dsw-alias-label-secondary); }

.ags-crit-row { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
.ags-crit-index { width: 16px; text-align: center; font-size: 11px; color: var(--dsw-alias-label-secondary); font-variant-numeric: tabular-nums; }
.ags-crit-row .ags-input { flex: 1; }
.ags-crit-remove { width: 26px; height: 26px; border: 0; border-radius: 7px; background: transparent; color: var(--dsw-alias-label-secondary); font-size: 15px; line-height: 1; cursor: pointer; flex: none; }
.ags-crit-remove:hover { background: color-mix(in srgb, var(--dsw-static-red-400) 14%, transparent); color: var(--dsw-static-red-400); }

.ags-picklist { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 8px; }
.ags-pick { display: flex; align-items: flex-start; gap: 8px; text-align: left; padding: 9px 10px; border-radius: 9px; border: 1px solid var(--dsw-alias-border-l3); background: var(--dsw-alias-button-ghost-active-fill); color: var(--dsw-alias-label-primary); font-family: inherit; cursor: pointer; }
.ags-pick:hover { border-color: var(--dsw-alias-border-l3); }
.ags-pick[data-on="true"] { border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 45%, transparent); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, var(--dsw-alias-bg-layer-1)); }
.ags-pick-check { width: 14px; height: 14px; flex: none; margin-top: 2px; border-radius: 4px; border: 1px solid var(--dsw-alias-border-l3); background: var(--dsw-alias-bg-base); display: flex; align-items: center; justify-content: center; font-size: 9px; }
.ags-pick[data-on="true"] .ags-pick-check { border-color: var(--dsw-alias-brand-primary); background: var(--dsw-alias-brand-primary); color: var(--dsw-alias-bg-base); }
.ags-pick-body { min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.ags-pick-name { font-size: 12.5px; display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.ags-pick-code { font-size: 10px; padding: 0 5px; border-radius: 4px; background: color-mix(in srgb, var(--dsw-alias-brand-primary) 16%, transparent); color: var(--dsw-alias-brand-primary); font-family: ui-monospace, Menlo, Consolas, monospace; }
.ags-pick-desc { font-size: 11px; color: var(--dsw-alias-label-secondary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ags-pick-empty { grid-column: 1 / -1; padding: 12px; border-radius: 9px; border: 1px dashed var(--dsw-alias-border-l3); font-size: 11.5px; color: var(--dsw-alias-label-secondary); text-align: center; }
.ags-pick-groups { display: flex; flex-direction: column; gap: 14px; }
.ags-pick-group { display: flex; flex-direction: column; gap: 7px; }
.ags-group-head { display: flex; align-items: center; gap: 7px; }
.ags-group-title { font-size: 12px; font-weight: 600; color: var(--dsw-alias-label-primary); }
.ags-group-count { min-width: 18px; padding: 0 6px; height: 17px; display: inline-flex; align-items: center; justify-content: center; border-radius: 9px; border: 1px solid var(--dsw-alias-border-l3); background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); font-size: 10.5px; }
.ags-group-note { font-size: 11px; line-height: 1.6; color: var(--dsw-alias-label-secondary); }
.ags-pick-tag { font-size: 10px; padding: 0 5px; border-radius: 4px; border: 1px solid var(--dsw-alias-border-l3); background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); font-weight: 400; }
.ags-pick-origin { font-size: 10px; color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary)); opacity: .85; }
.ags-pick[data-off="true"] { cursor: not-allowed; opacity: .55; }
.ags-pick[data-off="true"]:hover { border-color: var(--dsw-alias-border-l3); }
.ags-inline-note { margin: 8px 0 10px; padding: 7px 10px; border-radius: 8px; border: 1px solid var(--dsw-alias-border-l3); background: var(--dsw-alias-bg-layer-1); font-size: 11px; line-height: 1.6; color: var(--dsw-alias-label-secondary); }

/* Built-in MCP entry: one surface pointing at the Plugins page instead of read-only rows. */
.ags-connector-entry { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; padding: 12px 14px; border-radius: 10px; border: 1px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-layer-1); }
.ags-connector-body { flex: 1 1 260px; min-width: 0; }
.ags-connector-body h4 { margin: 0 0 4px; font-size: 12px; font-weight: 600; color: var(--dsw-alias-label-primary); }
.ags-connector-body p { margin: 0; font-size: 11px; line-height: 1.65; color: var(--dsw-alias-label-secondary); }
.ags-connector-action { flex: 0 0 auto; }

.ags-path { font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 11.5px; padding: 8px 10px; border-radius: 9px; border: 1px dashed var(--dsw-alias-border-l3); background: var(--dsw-alias-button-ghost-active-fill); color: var(--dsw-alias-label-secondary); word-break: break-all; }

.ags-chips { display: flex; flex-wrap: wrap; gap: 7px; }
.ags-chip { height: 28px; padding: 0 10px; border-radius: 8px; border: 1px solid var(--dsw-alias-border-l3); background: var(--dsw-alias-button-ghost-active-fill); color: var(--dsw-alias-label-secondary); font-size: 12px; font-family: inherit; cursor: pointer; }
.ags-chip:hover { border-color: var(--dsw-alias-border-l3); }
.ags-chip[data-on="true"] { border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 45%, transparent); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, transparent); color: var(--dsw-alias-brand-primary); }
.ags-chip[data-off="true"] { opacity: .35; }

.ags-warn-box { margin-top: 10px; padding: 9px 11px; border-radius: 9px; border: 1px dashed var(--dsw-alias-border-l2); background: color-mix(in srgb, #e0a840 8%, transparent); color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 1.65; }

.ags-toast { position: fixed; left: 50%; bottom: 28px; transform: translateX(-50%); padding: 8px 15px; border-radius: 10px; background: var(--dsw-alias-label-primary); color: var(--dsw-alias-bg-base); font-size: 12.5px; z-index: 50; max-width: 70vw; box-shadow: 0 10px 24px rgba(0,0,0,.28); }
`;

    /* ───────────── plugin ───────────── */

    const inject = ['slots', 'layout', 'uiWorkspace', 'locale'];

    function apply(ctx) {
      ctx.effect(() => {
        const style = document.createElement('style');
        style.setAttribute('data-agent-studio-style', '');
        style.textContent = CSS;
        document.head.appendChild(style);
        return () => { style.remove(); };
      }, 'agent-studio: styles');

      ctx.effect(() => ctx.locale.register(NS, DICT), 'agent-studio: dictionaries');

      const startConversation = (options) => {
        // Clear the plugin panel first: `selectPanel` aborts every pending navigation, so calling it
        // after `startSession` cancels the session request we just made and the click does nothing.
        try {
          ctx.layout.selectPanel(null);
        } catch (error) {
          console.warn('[agent-studio] the main panel could not be cleared', error);
        }
        try {
          // The host applies `agentPreset` only while it connects a session; when a workspace is
          // already connected the draft keeps its preset, so the preset picker is the final say.
          if (options === undefined) ctx.uiWorkspace.startSession();
          else ctx.uiWorkspace.startSession(undefined, options);
        } catch (error) {
          console.warn('[agent-studio] a conversation could not be started', error);
          throw error;
        }
      };

      // Built-in MCP entries belong to connector plugins: they are authorized and toggled on the
      // Plugins page (`panel` key `plugins`), which is also where each connector shows its account
      // card, so the editor points there instead of listing rows it cannot touch.
      const openPlugins = () => {
        try {
          ctx.layout.selectPanel('plugins');
        } catch (error) {
          console.warn('[agent-studio] the plugins page could not be opened', error);
        }
      };

      // Skills and custom MCP are registered on the capability-assets page (`skills.library`).
      // The editor only picks from what is registered there, so it links back instead of
      // offering create/edit controls it does not own.
      const openCapabilities = () => {
        try {
          ctx.layout.selectPanel('skills.library');
        } catch (error) {
          console.warn('[agent-studio] the capability assets page could not be opened', error);
        }
      };

      // Two panel keys, one component. `domains.agents` shadows the read-only preset browser
      // shipped by @local/dsh-sidebar-domains (lower priority renders inside a keyed cell), so
      // the sidebar entry for agents lands on this page; `agents.studio` stays as a direct key for
      // profiles without that plugin.
      const registerPage = (key, priority) => ctx.slots.inject('main', () => ctx.slots.register({
        name: 'main',
        key,
        priority,
        locale: NS,
        inject: () => ({ startConversation, openPlugins, openCapabilities }),
      }, AgentStudioPage));
      registerPage(SHADOW_KEY, -1);
      registerPage(MAIN_KEY, 0);
    }

    return { inject, apply, NS, MAIN_KEY };
  },
});
