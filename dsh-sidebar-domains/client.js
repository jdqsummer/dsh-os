window.__ModuleLoader__.load({
  id: '@local/dsh-sidebar-domains',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const {
      useCallback, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore,
    } = React;

    const NS = 'sidebarDomains';
    const CONFIG_KEY = 'dsh.sidebarDomains.config.v2';
    const LEGACY_CONFIG_KEY = 'dsh.sidebarDomains.config.v1';
    const TASKS_KEY = 'dsh.sidebarDomains.tasks.v1';
    const WORKFLOWS_KEY = 'dsh.sidebarDomains.workflows.v1';

    /** 一级概览页共用的 main slot key：具体展示哪个域由 store.activeDomain 决定。 */
    const OVERVIEW_KEY = 'domains.overview';

    /** 「自定义侧边栏」自身也是一个可绑定的目标，这个入口不允许删除。 */
    const CUSTOMIZE_TARGET = 'customize';

    /** 一级目录可选图标：只允许这些名字，避免把不存在的图标写进配置。 */
    const ICON_CHOICES = ['grid', 'layers', 'shield', 'plug', 'cube', 'spark', 'flow', 'folder'];

    /** 首次安装与「恢复默认」使用的目录种子；之后一切结构以 config 为准。 */
    const DOMAIN_SEEDS = [
      { id: 'workbench', icon: 'grid', children: ['chat', 'tasks', 'schedules', 'insights'] },
      { id: 'orchestrate', icon: 'spark', children: ['agents', 'skills', 'workflows'] },
      { id: 'resources', icon: 'plug', children: ['plugins', 'customize'] },
    ];

    /** 种子二级入口：target 是 main slot 的 key，native 表示页面由 DSH 原生提供。 */
    const CHILD_SEEDS = {
      chat: { target: 'domains.chat', native: false },
      tasks: { target: 'domains.tasks', native: false },
      schedules: { target: 'schedules', native: true },
      insights: { target: 'domains.insights', native: false },
      agents: { target: 'domains.agents', native: false },
      skills: { target: 'domains.skills', native: false },
      workflows: { target: 'domains.workflows', native: false },
      plugins: { target: 'plugins', native: true },
      customize: { target: CUSTOMIZE_TARGET, native: false },
    };

    /** 编辑面板「目标」下拉里的可选页面；插件自注册的页面走「自定义 key」。 */
    const TARGET_CATALOG = [
      { target: 'domains.chat', labelKey: 'child.chat.title', source: 'builtin' },
      { target: 'domains.tasks', labelKey: 'child.tasks.title', source: 'builtin' },
      { target: 'schedules', labelKey: 'child.schedules.title', source: 'native' },
      { target: 'domains.insights', labelKey: 'child.insights.title', source: 'builtin' },
      { target: 'domains.agents', labelKey: 'child.agents.title', source: 'builtin' },
      { target: 'domains.skills', labelKey: 'child.skills.title', source: 'builtin' },
      { target: 'domains.workflows', labelKey: 'child.workflows.title', source: 'builtin' },
      { target: 'plugins', labelKey: 'child.plugins.title', source: 'native' },
      { target: CUSTOMIZE_TARGET, labelKey: 'child.customize.title', source: 'builtin' },
    ];

    /** 目标页面 → 侧栏二级入口图标。 */
    const CHILD_ICON_BY_TARGET = {
      'domains.chat': 'chat',
      'domains.tasks': 'tasks',
      schedules: 'schedules',
      'domains.insights': 'insights',
      'domains.agents': 'agents',
      'domains.skills': 'skills',
      'domains.workflows': 'workflows',
      plugins: 'plugins',
      customize: 'customize',
    };

    /** 每个种子入口的一句话说明，概览页卡片直接复用。 */
    const CHILD_DESC_BY_TARGET = {
      'domains.chat': 'child.chat.description',
      'domains.tasks': 'child.tasks.description',
      schedules: 'child.schedules.description',
      'domains.insights': 'child.insights.description',
      'domains.agents': 'child.agents.description',
      'domains.skills': 'child.skills.description',
      'domains.workflows': 'child.workflows.description',
      plugins: 'child.plugins.description',
      customize: 'child.customize.description',
    };

    const zh = {
      'nav.label': '侧边栏域导航',
      'nav.eyebrow': '域导航',
      'conv.nav': '会话导航',
      'conv.history': '历史会话',
      'conv.new': '新建对话',
      'customize.short': '自定义',
      'customize.open': '自定义侧边栏',
      'customize.title': '自定义侧边栏',
      'customize.desc': '增删一级与二级目录、改名称和图标，并把二级目录绑定到目标页面；页面内容仍由各自插件提供。',
      'customize.domainsTitle': '一级域',
      'customize.done': '完成',
      'customize.reset': '恢复默认',
      'customize.autoSave': '自动保存',
      'customize.autoSaveFailed': '当前浏览器不支持本地存储，更改仅在本次会话生效。',
      'customize.toggleDomain': '在侧边栏显示域「{name}」',
      'customize.toggleChild': '在侧边栏显示入口「{name}」',
      'customize.moveDomainUp': '上移域「{name}」',
      'customize.moveDomainDown': '下移域「{name}」',
      'customize.moveChildUp': '上移入口「{name}」',
      'customize.moveChildDown': '下移入口「{name}」',
      'customize.close': '关闭自定义',
      'domain.count': '{count} 个入口',
      'domain.openLabel': '打开域概览：{name}',
      'domain.expand': '展开域：{name}',
      'domain.collapse': '收起域：{name}',
      'domain.hiddenAllTitle': '所有域都已隐藏',
      'domain.hiddenAllDesc': '使用自定义重新显示需要的域。',
      'domain.number': '域 {index}',
      'domain.workbench.title': '工作台',
      'domain.workbench.kicker': '推进今天的工作',
      'domain.workbench.description': '围绕当前工作展开：对话、任务、自动化与上下文洞察。',
      'domain.orchestrate.title': '能力编排',
      'domain.orchestrate.kicker': '让能力各就各位',
      'domain.orchestrate.description': '配置和调度能力的入口：智能体、能力资产与工作流。',
      'domain.resources.title': '资源与工具',
      'domain.resources.kicker': '按需扩展工具面',
      'domain.resources.description': '扩展和连接你的工作环境，从插件广场开始。',
      'child.chat.title': '对话',
      'child.chat.description': '开始一个新的对话；历史会话可随时从顶部重新打开。',
      'child.tasks.title': '任务看板',
      'child.tasks.description': '用看板记录要推进的事，按待处理、进行中、已完成整理。',
      'child.schedules.title': '自动化任务',
      'child.schedules.description': '创建、编辑和运行定时任务，让工作按计划发生。',
      'child.insights.title': '上下文洞察',
      'child.insights.description': '从会话、工作区和任务的整体视角查看当前工作状态。',
      'child.agents.title': '智能体',
      'child.agents.description': '查看可用智能体，并用合适的智能体开始一段新对话。',
      'child.skills.title': '能力资产',
      'child.skills.description': '管理智能体可用的能力资产：技能、MCP 服务器，以及提供它们的插件。',
      'child.workflows.title': '工作流',
      'child.workflows.description': '把常用指令保存为工作流模板，需要时一键启动。',
      'child.plugins.title': '插件广场',
      'child.plugins.description': '浏览、安装和管理插件，按需扩展 DSH 的能力。',
      'child.customize.title': '自定义侧边栏',
      'child.customize.description': '增删改一级与二级目录，并把入口绑定到目标页面。',
      'customize.editHint': '这里只定义目录结构与「入口 → 页面」的绑定。页面本身由各自插件注册，未注册的 key 点开会自动退回当前域概览。',
      'customize.addDomain': '新建一级目录',
      'customize.addChild': '添加二级入口',
      'customize.newDomain': '新目录',
      'customize.newChild': '新入口',
      'customize.domainName': '一级目录名称',
      'customize.childName': '二级入口名称',
      'customize.icon': '一级目录图标',
      'customize.icon.grid': '四宫格',
      'customize.icon.layers': '分层',
      'customize.icon.shield': '盾牌',
      'customize.icon.plug': '插头',
      'customize.icon.cube': '立方体',
      'customize.icon.spark': '星芒',
      'customize.icon.flow': '流程',
      'customize.icon.folder': '文件夹',
      'customize.target': '目标页面',
      'customize.targetNone': '未绑定',
      'customize.targetCustom': '自定义 key',
      'customize.targetCustomHint': '如 plugin.xxx',
      'customize.source.builtin': '内置',
      'customize.source.native': '原生',
      'customize.source.plugin': '插件',
      'customize.source.empty': '未绑定',
      'customize.removeDomain': '删除这一级目录',
      'customize.removeChild': '删除这个二级入口',
      'customize.confirmRemoveDomain': '删除一级目录会连同其下所有二级入口一起移除，确认删除？',
      'customize.confirmRemoveChild': '确认删除这个二级入口？',
      'customize.locked': '「自定义侧边栏」入口不可删除',
      'customize.noChild': '还没有二级入口，添加一个并绑定目标页面。',
      'customize.footNote': '改动即时生效并保存在当前浏览器。',
      'customize.invalidTitle': '还有不满足规则的地方',
      'customize.invalidFoot': '修正后即可保存结构；当前改动仍然生效。',
      'customize.invalid.noDomain': '至少保留 1 个一级目录。',
      'customize.invalid.maxDomains': '一级目录最多 8 个。',
      'customize.invalid.noVisible': '至少保留 1 个显示中的一级目录。',
      'customize.invalid.nameEmpty': '存在未命名的目录。',
      'customize.invalid.nameLong': '「{name}」超过 12 个字。',
      'customize.invalid.nameDup': '同一层目录重名：「{name}」。',
      'customize.invalid.childNameEmpty': '存在未命名的二级入口。',
      'customize.invalid.maxChildren': '「{name}」下的二级入口超过 10 个。',
      'customize.invalid.targetDup': '目标页面被重复绑定：「{name}」。',
      'customize.invalid.customizeMissing': '「自定义侧边栏」入口必须保留，否则无法再进入这里。',
      'customize.invalid.reserved': '「{name}」不能绑定到框架保留的页面。',
      'domain.custom.title': '自定义目录',
      'domain.custom.kicker': '自定义目录',
      'domain.custom.description': '这个一级目录由你定义，二级入口绑定到各插件注册的页面。',
      'overview.customEntryDesc': '由插件注册的页面。',
      'tag.native': '原生页面',
      'tag.builtin': '内置页面',
      'tag.plugin': '插件页面',
      'overview.childrenTitle': '域内入口',
      'overview.childrenDesc': '选择一个入口继续。',
      'overview.emptyDomain': '这个域暂时没有可见入口。',
      'overview.tipTitle': '域是一级入口',
      'overview.tipDesc': '点击一级域打开概览，再从二级入口进入具体页面。',
      'overview.customize': '自定义域导航',
      'overview.openChild': '打开入口：{name}',
      'stats.sessions': '会话',
      'stats.running': '运行中',
      'stats.workspaces': '工作区',
      'stats.openTasks': '未完成任务',
      'stats.workflows': '工作流',
      'stats.entries': '可见入口',
      'stats.native': '原生页面',
      'chat.title': '历史会话',
      'chat.desc': '按最近更新时间浏览历史对话，点击即可继续或新建对话。',
      'chat.new': '新建对话',
      'chat.search': '搜索对话',
      'chat.searchPlaceholder': '按标题、工作区或 ID 搜索',
      'chat.loading': '正在读取对话…',
      'chat.emptyTitle': '还没有对话',
      'chat.emptyDesc': '开始一段新对话，它会出现在这里。',
      'chat.count': '{count} 个对话',
      'chat.open': '打开对话：{name}',
      'chat.running': '运行中',
      'chat.noMatches': '没有匹配的对话。',
      'tasks.title': '任务看板',
      'tasks.desc': '记录想推进的事情，并在待处理、进行中和已完成之间移动。',
      'tasks.addPlaceholder': '添加一个任务…',
      'tasks.add': '添加',
      'tasks.inputLabel': '新任务',
      'tasks.column.todo': '待处理',
      'tasks.column.doing': '进行中',
      'tasks.column.done': '已完成',
      'tasks.emptyColumn': '暂无任务',
      'tasks.statusLabel': '任务「{name}」的状态',
      'tasks.delete': '删除任务：{name}',
      'tasks.note': '任务只保存在当前浏览器。',
      'insights.title': '上下文洞察',
      'insights.desc': '从整体看当前工作：会话、工作区和任务的状态。',
      'insights.allSessions': '全部会话',
      'insights.runningNow': '正在运行',
      'insights.workspaces': '工作区',
      'insights.openTasks': '未完成任务',
      'insights.recent': '最近活跃的对话',
      'insights.noRecent': '暂时没有活跃对话。',
      'insights.byWorkspace': '会话分布',
      'insights.noWorkspace': '暂无工作区数据。',
      'insights.openChat': '历史会话',
      'insights.newChat': '新建对话',
      'agents.title': '智能体',
      'agents.desc': '从可用智能体中选择一个开始新对话。',
      'agents.loading': '正在读取智能体…',
      'agents.loadFailed': '无法读取智能体列表。',
      'agents.retry': '重试',
      'agents.empty': '当前环境没有可用的智能体。',
      'agents.use': '用此智能体新建对话',
      'skills.title': '能力资产',
      'skills.desc': '查看当前工作区最新对话可用的技能。',
      'skills.loading': '正在读取技能…',
      'skills.loadFailed': '无法读取技能列表。',
      'skills.retry': '重试',
      'skills.empty': '当前对话没有可用技能。',
      'skills.noSession': '先开始一段对话，才能发现可用技能。',
      'skills.use': '在新的对话中使用',
      'skills.modelInvocable': '模型可调用',
      'skills.userOnly': '仅用户可调用',
      'skills.basis': '基于最近对话：{name}',
      'workflows.title': '工作流',
      'workflows.desc': '保存常用指令为模板，在新对话中一键启动。',
      'workflows.nameLabel': '工作流名称',
      'workflows.promptLabel': '工作流指令',
      'workflows.namePlaceholder': '例如：代码评审',
      'workflows.promptPlaceholder': '写下每次启动时要交给智能体的指令…',
      'workflows.add': '保存工作流',
      'workflows.emptyTitle': '还没有工作流',
      'workflows.emptyDesc': '保存一个常用指令，下次直接启动。',
      'workflows.run': '运行',
      'workflows.delete': '删除工作流：{name}',
      'workflows.note': '工作流模板只保存在当前浏览器。',
      'common.loading': '正在读取…',
    };

    const en = {
      'nav.label': 'Sidebar domains',
      'nav.eyebrow': 'Domains',
      'conv.nav': 'Conversation navigation',
      'conv.history': 'History',
      'conv.new': 'New chat',
      'customize.short': 'Customize',
      'customize.open': 'Customize sidebar',
      'customize.title': 'Customize sidebar',
      'customize.desc': 'Add, remove and rename domains and entries, and bind each entry to a target page; page content still comes from its plugin.',
      'customize.domainsTitle': 'Domains',
      'customize.done': 'Done',
      'customize.reset': 'Reset to defaults',
      'customize.autoSave': 'Saved automatically',
      'customize.autoSaveFailed': 'This browser blocks local storage, so changes last for this session only.',
      'customize.toggleDomain': 'Show domain {name} in the sidebar',
      'customize.toggleChild': 'Show entry {name} in the sidebar',
      'customize.moveDomainUp': 'Move domain {name} up',
      'customize.moveDomainDown': 'Move domain {name} down',
      'customize.moveChildUp': 'Move entry {name} up',
      'customize.moveChildDown': 'Move entry {name} down',
      'customize.close': 'Close customization',
      'domain.count': '{count} entries',
      'domain.openLabel': 'Open domain overview: {name}',
      'domain.expand': 'Expand domain: {name}',
      'domain.collapse': 'Collapse domain: {name}',
      'domain.hiddenAllTitle': 'All domains are hidden',
      'domain.hiddenAllDesc': 'Use Customize to show the domains you need.',
      'domain.number': 'Domain {index}',
      'domain.workbench.title': 'Workbench',
      'domain.workbench.kicker': 'Move today forward',
      'domain.workbench.description': 'Your current work in one place: conversations, tasks, automation, and context insights.',
      'domain.orchestrate.title': 'Orchestration',
      'domain.orchestrate.kicker': 'Put capabilities to work',
      'domain.orchestrate.description': 'Configure and direct capabilities: agents, skills, and workflows.',
      'domain.resources.title': 'Resources and tools',
      'domain.resources.kicker': 'Extend the tool surface',
      'domain.resources.description': 'Extend and connect your working environment, starting with the plugin marketplace.',
      'child.chat.title': 'Conversations',
      'child.chat.description': 'Start a new conversation; reopen conversation history from the top bar at any time.',
      'child.tasks.title': 'Task board',
      'child.tasks.description': 'Track what you want to move forward across todo, doing, and done.',
      'child.schedules.title': 'Automation tasks',
      'child.schedules.description': 'Create, edit, and run scheduled tasks so work happens on plan.',
      'child.insights.title': 'Context insights',
      'child.insights.description': 'See current work across conversations, workspaces, and tasks.',
      'child.agents.title': 'Agents',
      'child.agents.description': 'Review available agents and start a new conversation with the right one.',
      'child.skills.title': 'Capability assets',
      'child.skills.description': 'Manage the capability assets an agent can use: skills, MCP servers, and the plugins that bring them in.',
      'child.workflows.title': 'Workflows',
      'child.workflows.description': 'Save recurring instructions as workflow templates and start them in one click.',
      'child.plugins.title': 'Plugin marketplace',
      'child.plugins.description': 'Browse, install, and manage plugins to extend DSH.',
      'child.customize.title': 'Customize sidebar',
      'child.customize.description': 'Add, remove and rename domains and entries, and bind each entry to a page.',
      'customize.editHint': 'Only the structure and the entry-to-page binding live here. Pages are registered by their own plugins; an unregistered key opens this domain overview instead.',
      'customize.addDomain': 'New domain',
      'customize.addChild': 'Add entry',
      'customize.newDomain': 'New domain',
      'customize.newChild': 'New entry',
      'customize.domainName': 'Domain name',
      'customize.childName': 'Entry name',
      'customize.icon': 'Domain icon',
      'customize.icon.grid': 'Grid',
      'customize.icon.layers': 'Layers',
      'customize.icon.shield': 'Shield',
      'customize.icon.plug': 'Plug',
      'customize.icon.cube': 'Cube',
      'customize.icon.spark': 'Spark',
      'customize.icon.flow': 'Flow',
      'customize.icon.folder': 'Folder',
      'customize.target': 'Target page',
      'customize.targetNone': 'Unbound',
      'customize.targetCustom': 'Custom key',
      'customize.targetCustomHint': 'e.g. plugin.xxx',
      'customize.source.builtin': 'Built-in',
      'customize.source.native': 'Native',
      'customize.source.plugin': 'Plugin',
      'customize.source.empty': 'Unbound',
      'customize.removeDomain': 'Remove this domain',
      'customize.removeChild': 'Remove this entry',
      'customize.confirmRemoveDomain': 'Removing a domain also removes every entry under it. Continue?',
      'customize.confirmRemoveChild': 'Remove this entry?',
      'customize.locked': 'The customize entry cannot be removed',
      'customize.noChild': 'No entries yet. Add one and bind a target page.',
      'customize.footNote': 'Changes apply immediately and are saved in this browser.',
      'customize.invalidTitle': 'Some rules are not satisfied yet',
      'customize.invalidFoot': 'Fix them to keep the structure tidy; changes already apply.',
      'customize.invalid.noDomain': 'Keep at least one domain.',
      'customize.invalid.maxDomains': 'At most 8 domains.',
      'customize.invalid.noVisible': 'Keep at least one visible domain.',
      'customize.invalid.nameEmpty': 'A name is empty.',
      'customize.invalid.nameLong': '"{name}" is longer than 12 characters.',
      'customize.invalid.nameDup': 'Duplicate name at the same level: "{name}".',
      'customize.invalid.childNameEmpty': 'An entry has no name.',
      'customize.invalid.maxChildren': '"{name}" has more than 10 entries.',
      'customize.invalid.targetDup': 'Target page is bound twice: "{name}".',
      'customize.invalid.customizeMissing': 'The customize entry must stay, otherwise you cannot get back here.',
      'customize.invalid.reserved': '"{name}" cannot be bound to a framework-reserved page.',
      'domain.custom.title': 'Custom domain',
      'domain.custom.kicker': 'Custom domain',
      'domain.custom.description': 'This domain is yours; each entry is bound to a page registered by a plugin.',
      'overview.customEntryDesc': 'A page registered by a plugin.',
      'tag.native': 'Native page',
      'tag.builtin': 'Built-in page',
      'tag.plugin': 'Plugin page',
      'overview.childrenTitle': 'Entries in this domain',
      'overview.childrenDesc': 'Choose an entry to continue.',
      'overview.emptyDomain': 'No visible entries in this domain.',
      'overview.tipTitle': 'Domains come first',
      'overview.tipDesc': 'Open a domain for its overview, then choose a second-level entry.',
      'overview.customize': 'Customize domain navigation',
      'overview.openChild': 'Open entry: {name}',
      'stats.sessions': 'Conversations',
      'stats.running': 'Running',
      'stats.workspaces': 'Workspaces',
      'stats.openTasks': 'Open tasks',
      'stats.workflows': 'Workflows',
      'stats.entries': 'Visible entries',
      'stats.native': 'Native pages',
      'chat.title': 'Conversation history',
      'chat.desc': 'Browse past conversations by recent activity, continue one, or start a new one.',
      'chat.new': 'New conversation',
      'chat.search': 'Search conversations',
      'chat.searchPlaceholder': 'Search by title, workspace, or ID',
      'chat.loading': 'Loading conversations…',
      'chat.emptyTitle': 'No conversations yet',
      'chat.emptyDesc': 'Start a new conversation and it will appear here.',
      'chat.count': '{count} conversations',
      'chat.open': 'Open conversation: {name}',
      'chat.running': 'Running',
      'chat.noMatches': 'No matching conversations.',
      'tasks.title': 'Task board',
      'tasks.desc': 'Track what you want to move forward across todo, doing, and done.',
      'tasks.addPlaceholder': 'Add a task…',
      'tasks.add': 'Add',
      'tasks.inputLabel': 'New task',
      'tasks.column.todo': 'Todo',
      'tasks.column.doing': 'In progress',
      'tasks.column.done': 'Done',
      'tasks.emptyColumn': 'No tasks',
      'tasks.statusLabel': 'Status of task {name}',
      'tasks.delete': 'Delete task: {name}',
      'tasks.note': 'Tasks are stored in this browser only.',
      'insights.title': 'Context insights',
      'insights.desc': 'See the whole picture: conversations, workspaces, and task state.',
      'insights.allSessions': 'All conversations',
      'insights.runningNow': 'Running now',
      'insights.workspaces': 'Workspaces',
      'insights.openTasks': 'Open tasks',
      'insights.recent': 'Recently active conversations',
      'insights.noRecent': 'No active conversations yet.',
      'insights.byWorkspace': 'Conversation distribution',
      'insights.noWorkspace': 'No workspace data yet.',
      'insights.openChat': 'Conversation history',
      'insights.newChat': 'New conversation',
      'agents.title': 'Agents',
      'agents.desc': 'Choose an available agent to start a new conversation.',
      'agents.loading': 'Loading agents…',
      'agents.loadFailed': 'The agent list could not be read.',
      'agents.retry': 'Retry',
      'agents.empty': 'No agents are available in this environment.',
      'agents.use': 'Start a new conversation with this agent',
      'skills.title': 'Skill library',
      'skills.desc': 'Review skills available to the latest conversation in the current workspace.',
      'skills.loading': 'Loading skills…',
      'skills.loadFailed': 'The skill list could not be read.',
      'skills.retry': 'Retry',
      'skills.empty': 'This conversation has no available skills.',
      'skills.noSession': 'Start a conversation first to discover available skills.',
      'skills.use': 'Use in a new conversation',
      'skills.modelInvocable': 'Model-invocable',
      'skills.userOnly': 'User-only',
      'skills.basis': 'Based on recent conversation: {name}',
      'workflows.title': 'Workflows',
      'workflows.desc': 'Save recurring instructions as templates and start them in a new conversation.',
      'workflows.nameLabel': 'Workflow name',
      'workflows.promptLabel': 'Workflow instruction',
      'workflows.namePlaceholder': 'For example: Code review',
      'workflows.promptPlaceholder': 'Write the instruction to give the agent each time this workflow starts…',
      'workflows.add': 'Save workflow',
      'workflows.emptyTitle': 'No workflows yet',
      'workflows.emptyDesc': 'Save a recurring instruction and start it next time in one click.',
      'workflows.run': 'Run',
      'workflows.delete': 'Delete workflow: {name}',
      'workflows.note': 'Workflow templates are stored in this browser only.',
      'common.loading': 'Loading…',
    };

    const ICONS = {
      grid: [['path', { d: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z' }]],
      layers: [['path', { d: 'M12 4 3 8.5 12 13l9-4.5L12 4Z M3 12.5 12 17l9-4.5M3 16.5 12 21l9-4.5' }]],
      shield: [['path', { d: 'M12 3l7 3v6c0 4.2-2.9 7.5-7 9-4.1-1.5-7-4.8-7-9V6l7-3Z' }], ['path', { d: 'M9 12l2.2 2.2L15.5 10' }]],
      plug: [['path', { d: 'M9 3v5M15 3v5M7 8h10v3a5 5 0 0 1-10 0V8ZM12 16v5' }]],
      cube: [['path', { d: 'M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3Z' }], ['path', { d: 'M4 7.5 12 12l8-4.5M12 12v9' }]],
      spark: [
        ['path', { d: 'M12 4l1.7 4.9L18.5 10.5l-4.8 1.6L12 17l-1.7-4.9L5.5 10.5l4.8-1.6L12 4Z' }],
        ['path', { d: 'M18.5 15.5l.7 1.9 1.9.7-1.9.7-.7 1.9-.7-1.9-1.9-.7 1.9-.7.7-1.9Z' }],
      ],
      flow: [
        ['path', { d: 'M5 5v14M5 8h6.5a4 4 0 0 1 4 4v0M5 16h10' }],
        ['circle', { cx: 5, cy: 5, r: 1.8 }],
        ['circle', { cx: 18, cy: 18, r: 1.8 }],
        ['circle', { cx: 15.5, cy: 12, r: 1.8 }],
      ],
      folder: [['path', { d: 'M3 6h6l2 2.5h10V19H3V6Z' }]],
      workbench: [['path', { d: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z' }]],
      orchestrate: [
        ['circle', { cx: 12, cy: 12, r: 3.2 }],
        ['path', { d: 'M12 3v5.8M12 15.2V21M3 12h5.8M15.2 12H21' }],
        ['circle', { cx: 4, cy: 4, r: 1.2 }],
        ['circle', { cx: 20, cy: 4, r: 1.2 }],
        ['circle', { cx: 4, cy: 20, r: 1.2 }],
        ['circle', { cx: 20, cy: 20, r: 1.2 }],
      ],
      resources: [['path', { d: 'M12 4 3 8.5 12 13l9-4.5L12 4Z M3 12.5 12 17l9-4.5M3 16.5 12 21l9-4.5' }]],
      chat: [['path', { d: 'M5 5h14v10H9l-4 4V5Z' }], ['path', { d: 'M8.5 9h7M8.5 12h4.5' }]],
      newChat: [
        ['circle', { cx: 12, cy: 12, r: 8.2 }],
        ['path', { d: 'M12 8v8M8 12h8' }],
      ],
      history: [
        ['path', { d: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2' }],
      ],
      tasks: [['path', { d: 'M4 5h4v4H4zM11 7h9M4 15h4v4H4zM11 17h9' }]],
      schedules: [['circle', { cx: 12, cy: 12, r: 8 }], ['path', { d: 'M12 7v5l3.2 2' }]],
      insights: [['path', { d: 'M4 20h16M7 20v-7M12 20V5M17 20v-4' }]],
      plugins: [['path', { d: 'M9 3v5M15 3v5M7 8h10v3a5 5 0 0 1-10 0V8ZM12 16v5' }]],
      agents: [['path', { d: 'M12 3l1.9 5.6L19 10.5l-5.1 1.9L12 18l-1.9-5.6L5 10.5l5.1-1.9L12 3Z' }], ['path', { d: 'M19 16l.7 2.1 2.1.7-2.1.7L19 21.6l-.7-2.1-2.1-.7 2.1-.7L19 16Z' }]],
      skills: [['path', { d: 'M5 4h9a4 4 0 0 1 4 4v12H8a3 3 0 0 1-3-3V4ZM5 17a3 3 0 0 1 3-3h10' }]],
      workflows: [
        ['path', { d: 'M6 5v14M6 8h5.5a4 4 0 0 1 4 4v0M6 16h10' }],
        ['circle', { cx: 6, cy: 5, r: 1.8 }],
        ['circle', { cx: 18, cy: 18, r: 1.8 }],
        ['circle', { cx: 16, cy: 12, r: 1.8 }],
      ],
      customize: [['path', { d: 'M4 7h8M17 7h3M4 17h3M12 17h8M15 4v6M9 14v6' }]],
      close: [['path', { d: 'M6 6l12 12M18 6 6 18' }]],
      up: [['path', { d: 'M6 14l6-6 6 6' }]],
      down: [['path', { d: 'M6 10l6 6 6-6' }]],
      arrow: [['path', { d: 'M5 12h14M13 6l6 6-6 6' }]],
      plus: [['path', { d: 'M12 5v14M5 12h14' }]],
      trash: [['path', { d: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13M10 11v5M14 11v5' }]],
      check: [['path', { d: 'M5 12.5l4.5 4.5L19 7' }]],
      reset: [['path', { d: 'M4 12a8 8 0 1 0 2.4-5.7M4 5v4h4' }]],
    };

    function Icon({ name, size = 16, className }) {
      return h(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.75,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': true,
          focusable: false,
          className,
        },
        ...(ICONS[name] || []).map(([tag, attrs], index) => h(tag, { key: index, ...attrs })),
      );
    }

    function seedTitle(kind, id) {
      return zh[`${kind}.${id}.title`] || id;
    }

    /**
     * 种子入口历史上用过的名字。名称会随用户选择存进 localStorage，改词典不会改已存的配置，
     * 所以这里把已知旧名换回当前词典值；用户自己起的名（不在表里）一律保留。
     */
    const SEED_NAME_ALIASES = {
      skills: ['技能库', 'Skill library', 'Skill Library'],
    };

    function seedAlias(id, rawName) {
      const aliases = SEED_NAME_ALIASES[id];
      const name = typeof rawName === 'string' ? rawName.trim() : '';
      if (!aliases || name === '' || !aliases.includes(name)) return rawName;
      return seedTitle('child', id);
    }

    function defaultConfig() {
      return {
        version: 2,
        domains: DOMAIN_SEEDS.map(seed => ({
          id: seed.id,
          name: seedTitle('domain', seed.id),
          icon: ICON_CHOICES.includes(seed.icon) ? seed.icon : 'folder',
          visible: true,
          children: seed.children.map((childId) => ({
            id: childId,
            name: seedTitle('child', childId),
            target: CHILD_SEEDS[childId].target,
            visible: true,
          })),
        })),
      };
    }

    function clampText(value, fallback) {
      if (typeof value !== 'string') return fallback;
      const trimmed = value.trim();
      if (trimmed === '') return fallback;
      return trimmed.length > 12 ? trimmed.slice(0, 12) : trimmed;
    }

    function normalizeTarget(value) {
      return typeof value === 'string' ? value.trim() : '';
    }

    /** 把任意来源的配置收敛成可用结构：补 id、补名称、校验图标、兜底「自定义侧边栏」入口。 */
    function normalizeConfig(input) {
      const source = input && Array.isArray(input.domains) ? input.domains : [];
      const domains = [];
      const usedDomainIds = new Set();
      for (const item of source) {
        if (!item || typeof item !== 'object') continue;
        const id = typeof item.id === 'string' && item.id.trim() !== '' && !usedDomainIds.has(item.id)
          ? item.id
          : makeId('d');
        usedDomainIds.add(id);
        const rawChildren = Array.isArray(item.children) ? item.children : [];
        const children = [];
        const usedChildIds = new Set();
        for (const child of rawChildren) {
          if (!child || typeof child !== 'object') continue;
          const childId = typeof child.id === 'string' && child.id.trim() !== '' && !usedChildIds.has(child.id)
            ? child.id
            : makeId('c');
          usedChildIds.add(childId);
          children.push({
            id: childId,
            name: clampText(seedAlias(childId, child.name), '未命名'),
            target: normalizeTarget(child.target),
            visible: child.visible !== false,
          });
        }
        domains.push({
          id,
          name: clampText(item.name, seedTitle('domain', id)),
          icon: ICON_CHOICES.includes(item.icon) ? item.icon : 'folder',
          visible: item.visible !== false,
          children,
        });
      }
      if (domains.length === 0) return defaultConfig();
      const hasCustomize = domains.some(domain => domain.children.some(child => child.target === CUSTOMIZE_TARGET));
      if (!hasCustomize) {
        const host = domains[domains.length - 1];
        if (host.children.length < 10) {
          host.children.push({
            id: makeId('c'),
            name: seedTitle('child', 'customize'),
            target: CUSTOMIZE_TARGET,
            visible: true,
          });
        }
      }
      if (!domains.some(domain => domain.visible)) domains[0].visible = true;
      return { version: 2, domains };
    }

    /** 返回结构化错误码列表，文案由词典渲染，便于中英文共用。 */
    function validateConfig(config) {
      const errors = [];
      const domains = config && Array.isArray(config.domains) ? config.domains : [];
      if (domains.length === 0) return [{ code: 'customize.invalid.noDomain' }];
      if (domains.length > 8) errors.push({ code: 'customize.invalid.maxDomains' });
      if (!domains.some(domain => domain.visible)) errors.push({ code: 'customize.invalid.noVisible' });
      const domainNames = new Set();
      const targets = new Set();
      for (const domain of domains) {
        const domainName = typeof domain.name === 'string' ? domain.name.trim() : '';
        if (domainName === '') errors.push({ code: 'customize.invalid.nameEmpty' });
        else if (domainName.length > 12) errors.push({ code: 'customize.invalid.nameLong', params: { name: domainName } });
        if (domainName !== '' && domainNames.has(domainName)) errors.push({ code: 'customize.invalid.nameDup', params: { name: domainName } });
        domainNames.add(domainName);
        if (domain.children.length > 10) errors.push({ code: 'customize.invalid.maxChildren', params: { name: domainName } });
        const childNames = new Set();
        for (const child of domain.children) {
          const childName = typeof child.name === 'string' ? child.name.trim() : '';
          if (childName === '') errors.push({ code: 'customize.invalid.childNameEmpty' });
          else if (childName.length > 12) errors.push({ code: 'customize.invalid.nameLong', params: { name: childName } });
          if (childName !== '' && childNames.has(childName)) errors.push({ code: 'customize.invalid.nameDup', params: { name: childName } });
          if (child.target === '') continue;
          if (child.target === OVERVIEW_KEY || child.target === 'conversation') {
            errors.push({ code: 'customize.invalid.reserved', params: { name: childName || child.target } });
            continue;
          }
          if (targets.has(child.target)) errors.push({ code: 'customize.invalid.targetDup', params: { name: childName || child.target } });
          targets.add(child.target);
        }
      }
      if (!targets.has(CUSTOMIZE_TARGET)) errors.push({ code: 'customize.invalid.customizeMissing' });
      return errors;
    }

    /** v1（只有显隐与排序）→ v2（带名称与目标页面）的迁移。 */
    function migrateLegacyConfig(input) {
      const saved = input && Array.isArray(input.domains) ? input.domains : [];
      const domains = [];
      for (const item of saved) {
        if (!item || typeof item !== 'object' || typeof item.id !== 'string') continue;
        const seed = DOMAIN_SEEDS.find(candidate => candidate.id === item.id);
        const children = [];
        for (const child of (Array.isArray(item.children) ? item.children : [])) {
          const childId = child && child.id;
          const childSeed = childId ? CHILD_SEEDS[childId] : null;
          if (!childSeed) continue;
          children.push({
            id: childId,
            name: seedTitle('child', childId),
            target: childSeed.target,
            visible: child.visible !== false,
          });
        }
        domains.push({
          id: item.id,
          name: seedTitle('domain', item.id),
          icon: seed ? seed.icon : 'folder',
          visible: item.visible !== false,
          children,
        });
      }
      return { version: 2, domains };
    }

    function readConfig() {
      try {
        const storage = globalThis.localStorage;
        if (!storage) return defaultConfig();
        const raw = storage.getItem(CONFIG_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && Array.isArray(parsed.domains)) return normalizeConfig(parsed);
        }
        const legacy = storage.getItem(LEGACY_CONFIG_KEY);
        if (legacy) return normalizeConfig(migrateLegacyConfig(JSON.parse(legacy)));
        return defaultConfig();
      } catch (error) {
        console.warn('[sidebar-domains] saved layout could not be read', error);
        return defaultConfig();
      }
    }

    function writeConfig(config) {
      try {
        if (!globalThis.localStorage) return false;
        globalThis.localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
        // v1 键迁移完成后立刻清掉，避免两份配置互相覆盖。
        globalThis.localStorage.removeItem(LEGACY_CONFIG_KEY);
        return true;
      } catch (error) {
        console.warn('[sidebar-domains] layout could not be saved', error);
        return false;
      }
    }

    function moved(list, index, delta) {
      const target = index + delta;
      if (target < 0 || target >= list.length) return list;
      const next = list.slice();
      const item = next[index];
      next[index] = next[target];
      next[target] = item;
      return next;
    }

    function createConfigStore() {
      const initialConfig = readConfig();
      let state = {
        config: initialConfig,
        activeDomain: initialConfig.domains[0] ? initialConfig.domains[0].id : '',
        open: false,
        persistenceFailed: false,
      };
      const listeners = new Set();
      const emit = () => {
        for (const listener of [...listeners]) listener();
      };
      const setConfig = (nextConfig) => {
        const saved = writeConfig(nextConfig);
        let activeDomain = state.activeDomain;
        if (!nextConfig.domains.some(domain => domain.id === activeDomain)) {
          activeDomain = nextConfig.domains[0] ? nextConfig.domains[0].id : '';
        }
        state = { ...state, config: nextConfig, activeDomain, persistenceFailed: !saved };
        emit();
      };
      const updateDomain = (domainId, mutate) => {
        setConfig({
          version: 2,
          domains: state.config.domains.map(domain => (domain.id === domainId ? mutate(domain) : domain)),
        });
      };
      const updateChild = (domainId, childId, mutate) => {
        updateDomain(domainId, domain => ({
          ...domain,
          children: domain.children.map(child => (child.id === childId ? mutate(child) : child)),
        }));
      };
      return {
        subscribe(listener) {
          listeners.add(listener);
          return () => { listeners.delete(listener); };
        },
        getSnapshot() {
          return state;
        },
        setOpen(open) {
          if (!open) {
            // 关闭面板时把结构收敛一次：空名称、越界数量在这里被纠正后落盘。
            const fixed = normalizeConfig(state.config);
            const saved = writeConfig(fixed);
            state = {
              ...state,
              config: fixed,
              open: false,
              activeDomain: fixed.domains.some(domain => domain.id === state.activeDomain)
                ? state.activeDomain
                : (fixed.domains[0] ? fixed.domains[0].id : ''),
              persistenceFailed: !saved,
            };
            emit();
            return;
          }
          state = { ...state, open: true };
          emit();
        },
        setActiveDomain(domainId) {
          if (state.activeDomain === domainId) return;
          if (!state.config.domains.some(domain => domain.id === domainId)) return;
          state = { ...state, activeDomain: domainId };
          emit();
        },
        reset() {
          setConfig(defaultConfig());
        },
        addDomain() {
          if (state.config.domains.length >= 8) return '';
          const id = makeId('d');
          setConfig({
            version: 2,
            domains: [...state.config.domains, {
              id,
              name: zh['customize.newDomain'],
              icon: 'folder',
              visible: true,
              children: [],
            }],
          });
          return id;
        },
        removeDomain(domainId) {
          const domains = state.config.domains.filter(domain => domain.id !== domainId);
          if (domains.length === 0) return;
          setConfig({ version: 2, domains });
        },
        renameDomain(domainId, name) {
          updateDomain(domainId, domain => ({ ...domain, name }));
        },
        setDomainIcon(domainId, icon) {
          if (!ICON_CHOICES.includes(icon)) return;
          updateDomain(domainId, domain => ({ ...domain, icon }));
        },
        toggleDomain(domainId) {
          updateDomain(domainId, domain => ({ ...domain, visible: !domain.visible }));
        },
        moveDomain(domainId, delta) {
          const index = state.config.domains.findIndex(domain => domain.id === domainId);
          if (index < 0) return;
          const domains = moved(state.config.domains, index, delta);
          if (domains === state.config.domains) return;
          setConfig({ version: 2, domains });
        },
        addChild(domainId) {
          const domain = state.config.domains.find(item => item.id === domainId);
          if (!domain || domain.children.length >= 10) return '';
          const id = makeId('c');
          updateDomain(domainId, item => ({
            ...item,
            children: [...item.children, {
              id,
              name: zh['customize.newChild'],
              target: unusedTarget(state.config),
              visible: true,
            }],
          }));
          return id;
        },
        removeChild(domainId, childId) {
          updateDomain(domainId, domain => ({
            ...domain,
            children: domain.children.filter(child => child.id !== childId),
          }));
        },
        renameChild(domainId, childId, name) {
          updateChild(domainId, childId, child => ({ ...child, name }));
        },
        setChildTarget(domainId, childId, target) {
          updateChild(domainId, childId, child => ({ ...child, target: normalizeTarget(target) }));
        },
        toggleChild(domainId, childId) {
          updateChild(domainId, childId, child => ({ ...child, visible: !child.visible }));
        },
        moveChild(domainId, childId, delta) {
          updateDomain(domainId, domain => {
            const index = domain.children.findIndex(child => child.id === childId);
            if (index < 0) return domain;
            const children = moved(domain.children, index, delta);
            if (children === domain.children) return domain;
            return { ...domain, children };
          });
        },
      };
    }

    function readList(key) {
      try {
        const raw = globalThis.localStorage && globalThis.localStorage.getItem(key);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
      } catch (error) {
        console.warn('[sidebar-domains] stored list could not be read', key, error);
        return [];
      }
    }

    function writeList(key, value) {
      try {
        if (!globalThis.localStorage) return false;
        globalThis.localStorage.setItem(key, JSON.stringify(value));
        return true;
      } catch (error) {
        console.warn('[sidebar-domains] stored list could not be saved', key, error);
        return false;
      }
    }

    function identityList(value) {
      return value;
    }

    function useStoredList(key, normalize = identityList) {
      const [state, setState] = useState(() => ({
        items: normalize(readList(key)),
        persistenceFailed: false,
      }));
      const update = useCallback((next) => {
        setState((current) => {
          const value = normalize(typeof next === 'function' ? next(current.items) : next);
          const saved = writeList(key, value);
          return { items: value, persistenceFailed: !saved };
        });
      }, [key, normalize]);
      return [state.items, update, state.persistenceFailed];
    }

    function makeId(prefix) {
      if (globalThis.crypto && typeof globalThis.crypto.randomUUID === 'function') {
        return `${prefix}-${globalThis.crypto.randomUUID()}`;
      }
      return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    }

    function domainOfTarget(config, target) {
      if (!target) return null;
      for (const domain of config.domains) {
        if (domain.children.some(child => child.target === target)) return domain;
      }
      return null;
    }

    function activeDomainIdOfPanel(config, activePanelId, fallback) {
      const known = config.domains.some(domain => domain.id === fallback) ? fallback : '';
      if (activePanelId === OVERVIEW_KEY) return known || (config.domains[0] ? config.domains[0].id : null);
      const hit = domainOfTarget(config, activePanelId);
      if (hit) return hit.id;
      return known || (config.domains[0] ? config.domains[0].id : null);
    }

    function childIconFor(target) {
      return CHILD_ICON_BY_TARGET[target] || 'folder';
    }

    function childDescKey(target) {
      return CHILD_DESC_BY_TARGET[target] || 'overview.customEntryDesc';
    }

    function isTargetUsed(config, target) {
      return config.domains.some(domain => domain.children.some(child => child.target === target));
    }

    /** 新建二级入口时默认绑一个还没人用的内置页面，省得用户先看到「未绑定」。 */
    function unusedTarget(config) {
      const hit = TARGET_CATALOG.find(item => item.target !== CUSTOMIZE_TARGET && !isTargetUsed(config, item.target));
      return hit ? hit.target : '';
    }

    function formatTime(timestamp) {
      if (!Number.isFinite(timestamp)) return '';
      const date = new Date(timestamp);
      const now = new Date();
      const sameDay = date.getFullYear() === now.getFullYear()
        && date.getMonth() === now.getMonth()
        && date.getDate() === now.getDate();
      if (sameDay) {
        return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
      }
      return `${date.getMonth() + 1}/${date.getDate()}`;
    }

    const TASK_STATUSES = ['todo', 'doing', 'done'];

    function normalizeTasks(value) {
      if (!Array.isArray(value)) return [];
      const result = [];
      for (const item of value) {
        if (!item || typeof item !== 'object') continue;
        if (typeof item.id !== 'string' || typeof item.title !== 'string' || item.title.trim() === '') continue;
        if (!TASK_STATUSES.includes(item.status)) continue;
        result.push({
          id: item.id,
          title: item.title,
          status: item.status,
          createdAt: Number.isFinite(item.createdAt) ? item.createdAt : 0,
        });
      }
      return result;
    }

    function normalizeWorkflows(value) {
      if (!Array.isArray(value)) return [];
      const result = [];
      for (const item of value) {
        if (!item || typeof item !== 'object') continue;
        if (typeof item.id !== 'string' || typeof item.title !== 'string' || typeof item.prompt !== 'string') continue;
        if (item.title.trim() === '' || item.prompt.trim() === '') continue;
        result.push({
          id: item.id,
          title: item.title,
          prompt: item.prompt,
          createdAt: Number.isFinite(item.createdAt) ? item.createdAt : 0,
        });
      }
      return result;
    }

    function rootSessions(list, archivedIds, includeBlank = false) {
      const archived = new Set(Array.isArray(archivedIds) ? archivedIds : []);
      if (!list || !Array.isArray(list.ids) || !list.byId) return [];
      return list.ids
        .map(id => list.byId[id])
        .filter(session => session && !session.parentId && !archived.has(session.id) && (includeBlank || !session.blank))
        .slice()
        .sort((left, right) => (right.updatedAt || 0) - (left.updatedAt || 0));
    }

    function workspaceTitleFor(session, workspaceState) {
      if (!session) return '';
      const items = workspaceState && Array.isArray(workspaceState.items) ? workspaceState.items : [];
      const workspace = items.find(item => Array.isArray(item.sessionIds) && item.sessionIds.includes(session.id));
      if (workspace) return workspace.title || workspace.path || '';
      if (typeof session.cwd === 'string' && session.cwd) {
        const parts = session.cwd.replace(/[\\/]+$/, '').split(/[\\/]/);
        return parts[parts.length - 1] || session.cwd;
      }
      return '';
    }

    function Tag({ children, tone = 'neutral' }) {
      return h('span', { className: `sbd-tag sbd-tag-${tone}` }, children);
    }

    function PageShell({
      t, titleKey, titleText, descKey, descText, kickerKey, kickerText, actions, children, dataPage,
    }) {
      const title = titleText !== undefined ? titleText : (titleKey ? t(titleKey) : '');
      const description = descText !== undefined ? descText : (descKey ? t(descKey) : '');
      const kicker = kickerText !== undefined ? kickerText : (kickerKey ? t(kickerKey) : '');
      return h(
        'section',
        { className: 'sbd-page', 'aria-label': title, 'data-sbd-page': dataPage },
        h(
          'div',
          { className: 'sbd-page-scroll' },
          h(
            'div',
            { className: 'sbd-page-inner' },
            h(
              'header',
              { className: 'sbd-page-head' },
              h(
                'div',
                { className: 'sbd-page-heading' },
                kicker ? h('span', { className: 'sbd-overline' }, kicker) : null,
                h('h1', null, title),
                description ? h('p', null, description) : null,
              ),
              actions ? h('div', { className: 'sbd-page-actions' }, actions) : null,
            ),
            children,
          ),
        ),
      );
    }

    function EmptyState({ icon, title, description, action, alert = false }) {
      return h(
        'div',
        { className: 'sbd-empty', role: alert ? 'alert' : undefined },
        h('span', { className: 'sbd-empty-icon', 'aria-hidden': true }, h(Icon, { name: icon, size: 22 })),
        h('h2', null, title),
        description ? h('p', null, description) : null,
        action || null,
      );
    }

    function ConversationHeaderNav({ t, startConversation, openHistory }) {
      return h(
        'div',
        { className: 'sbd-conv-nav', role: 'navigation', 'aria-label': t('conv.nav') },
        h(
          'button',
          {
            type: 'button',
            className: 'sbd-conv-nav-button',
            title: t('conv.history'),
            'aria-label': t('conv.history'),
            onClick: openHistory,
          },
          h(Icon, { name: 'history', size: 16 }),
          h('span', null, t('conv.history')),
        ),
        h(
          'button',
          {
            type: 'button',
            className: 'sbd-conv-nav-button',
            title: t('conv.new'),
            'aria-label': t('conv.new'),
            onClick: startConversation,
          },
          h(Icon, { name: 'newChat', size: 16 }),
          h('span', null, t('conv.new')),
        ),
      );
    }

    function DomainSidebar({
      wide, t, usePanelInfo, useSectionScroller, store, openTarget, closeDrawer, startConversation,
    }) {
      const activePanelId = usePanelInfo(info => info.activePanelId);
      const state = useSyncExternalStore(store.subscribe, store.getSnapshot);
      const config = state.config;
      const ordered = config.domains.filter(domain => domain.visible);
      const activeTarget = activePanelId === OVERVIEW_KEY ? null : activePanelId;
      const currentDomainId = activeDomainIdOfPanel(config, activePanelId, state.activeDomain);
      const sectionScroller = typeof useSectionScroller === 'function' ? useSectionScroller() : null;

      const navigate = (key) => {
        openTarget(key);
        if (closeDrawer) closeDrawer();
      };
      const openDomain = (domainId) => {
        store.setActiveDomain(domainId);
        navigate(OVERVIEW_KEY);
      };
      const startNewChat = () => {
        startConversation();
        if (closeDrawer) closeDrawer();
      };
      const openChild = (domainId, child) => {
        if (!child.target) return;
        store.setActiveDomain(domainId);
        if (child.target === 'domains.chat') {
          startNewChat();
          return;
        }
        if (child.target === CUSTOMIZE_TARGET) {
          store.setOpen(true);
          if (closeDrawer) closeDrawer();
          return;
        }
        navigate(child.target);
      };

      if (!wide) {
        return h(
          'div',
          { className: 'sbd-sidebar sbd-sidebar-rail', 'aria-label': t('nav.label'), 'data-sbd-sidebar': 'rail' },
          h(
            'nav',
            { className: 'sbd-rail', 'aria-label': t('nav.label') },
            h(
              'button',
              {
                type: 'button',
                className: 'sbd-rail-button sbd-rail-customize',
                title: t('customize.open'),
                'aria-label': t('customize.open'),
                onClick: () => { store.setOpen(true); },
              },
              h(Icon, { name: 'customize', size: 18 }),
            ),
            ordered.map((domain) => {
              const active = currentDomainId === domain.id;
              return h(
                'button',
                {
                  key: domain.id,
                  type: 'button',
                  className: 'sbd-rail-button',
                  title: domain.name,
                  'aria-label': t('domain.openLabel', { name: domain.name }),
                  'data-active': active ? 'true' : undefined,
                  'aria-current': active && activePanelId === OVERVIEW_KEY ? 'page' : undefined,
                  onClick: () => { openDomain(domain.id); },
                },
                h(Icon, { name: domain.icon, size: 19 }),
              );
            }),
          ),
        );
      }

      return h(
        'div',
        { className: 'sbd-sidebar', 'aria-label': t('nav.label'), 'data-sbd-sidebar': 'wide' },
        h(
          'div',
          {
            className: 'sbd-side-scroll',
            ref: sectionScroller ? sectionScroller.bindScrollerRef : undefined,
          },
          ordered.length === 0
            ? h(
              'div',
              { className: 'sbd-side-empty' },
              h('strong', null, t('domain.hiddenAllTitle')),
              h('p', null, t('domain.hiddenAllDesc')),
              h(
                'button',
                {
                  type: 'button',
                  className: 'sbd-button sbd-button-secondary',
                  onClick: () => { store.setOpen(true); },
                },
                t('customize.open'),
              ),
            )
            : h(
              'nav',
              { className: 'sbd-domain-list', 'aria-label': t('nav.label') },
              ordered.map((domain) => {
                const domainActive = currentDomainId === domain.id;
                const children = domain.children.filter(child => child.visible);
                return h(
                  'section',
                  { key: domain.id, className: 'sbd-domain', 'data-active': domainActive ? 'true' : undefined },
                  h(
                    'button',
                    {
                      type: 'button',
                      className: 'sbd-domain-button',
                      'aria-label': t('domain.openLabel', { name: domain.name }),
                      'aria-current': domainActive && activePanelId === OVERVIEW_KEY ? 'page' : undefined,
                      onClick: () => { openDomain(domain.id); },
                    },
                    h('span', { className: 'sbd-domain-icon', 'aria-hidden': true }, h(Icon, { name: domain.icon, size: 15 })),
                    h('span', { className: 'sbd-domain-title' }, domain.name),
                  ),
                  children.length > 0
                    ? h(
                      'div',
                      { className: 'sbd-children' },
                      children.map((child) => {
                        const active = activeTarget !== null && activeTarget === child.target;
                        return h(
                          'button',
                          {
                            key: child.id,
                            type: 'button',
                            className: 'sbd-child-button',
                            'aria-current': active ? 'page' : undefined,
                            'aria-label': t('overview.openChild', { name: child.name }),
                            'data-active': active ? 'true' : undefined,
                            'data-sbd-child': child.target || child.id,
                            disabled: !child.target,
                            onClick: () => { openChild(domain.id, child); },
                          },
                          h('span', { className: 'sbd-child-icon', 'aria-hidden': true }, h(Icon, { name: childIconFor(child.target), size: 16 })),
                          h('span', { className: 'sbd-child-title' }, child.name),
                        );
                      }),
                    )
                    : null,
                );
              }),
            ),
        ),
      );
    }

    function ToggleSwitch({ checked, onChange, label }) {
      return h(
        'button',
        {
          type: 'button',
          role: 'switch',
          'aria-checked': checked,
          'aria-label': label,
          className: 'sbd-switch',
          onClick: () => { onChange(!checked); },
        },
        h('span', { className: 'sbd-switch-knob', 'aria-hidden': true }),
      );
    }

    function OrderButton({ direction, label, disabled, onClick }) {
      return h(
        'button',
        {
          type: 'button',
          className: 'sbd-order-button',
          'aria-label': label,
          title: label,
          disabled,
          onClick,
        },
        h(Icon, { name: direction, size: 14 }),
      );
    }

    function CustomizeOverlay({ t, store }) {
      const state = useSyncExternalStore(store.subscribe, store.getSnapshot);
      const dialogRef = useRef(null);
      const previousFocus = useRef(null);

      useEffect(() => {
        if (!state.open) return undefined;
        previousFocus.current = document.activeElement;
        const dialog = dialogRef.current;
        const frame = requestAnimationFrame(() => {
          const initial = dialog ? dialog.querySelector('[data-sbd-autofocus]') : null;
          if (initial) initial.focus();
          else if (dialog) dialog.focus();
        });
        const onKeyDown = (event) => {
          if (event.key === 'Escape') {
            event.preventDefault();
            store.setOpen(false);
          }
        };
        document.addEventListener('keydown', onKeyDown);
        return () => {
          cancelAnimationFrame(frame);
          document.removeEventListener('keydown', onKeyDown);
          const target = previousFocus.current;
          if (target && typeof target.focus === 'function') target.focus();
        };
      }, [state.open, store]);

      if (!state.open) return null;

      const config = state.config;
      const domains = config.domains;
      const errors = validateConfig(config);

      const confirmRemoveDomain = (domain) => {
        if (typeof window !== 'undefined' && typeof window.confirm === 'function') {
          const message = `${t('customize.confirmRemoveDomain')}\n${domain.name}`;
          if (!window.confirm(message)) return;
        }
        store.removeDomain(domain.id);
      };
      const confirmRemoveChild = (domain, child) => {
        if (typeof window !== 'undefined' && typeof window.confirm === 'function') {
          const message = `${t('customize.confirmRemoveChild')}\n${child.name}`;
          if (!window.confirm(message)) return;
        }
        store.removeChild(domain.id, child.id);
      };

      const renderChild = (domain, child, index) => {
        const catalogEntry = TARGET_CATALOG.find(item => item.target === child.target);
        const custom = child.target !== '' && !catalogEntry;
        const locked = child.target === CUSTOMIZE_TARGET;
        const selectValue = child.target === '' ? '' : (custom ? '__custom' : child.target);
        return h(
          'div',
          {
            key: child.id,
            className: 'sbd-custom-child',
            'data-hidden': child.visible ? undefined : 'true',
            'data-locked': locked ? 'true' : undefined,
          },
          h('span', { className: 'sbd-custom-child-dot', 'aria-hidden': true }),
          h('input', {
            className: 'sbd-name-input sbd-name-input-sm',
            type: 'text',
            value: child.name,
            maxLength: 12,
            'aria-label': t('customize.childName'),
            onChange: (event) => { store.renameChild(domain.id, child.id, event.target.value); },
          }),
          h(
            'select',
            {
              className: 'sbd-target-select',
              value: selectValue,
              disabled: locked,
              'aria-label': t('customize.target'),
              onChange: (event) => {
                const value = event.target.value;
                store.setChildTarget(domain.id, child.id, value === '__custom' ? 'plugin.' : value);
              },
            },
            h('option', { value: '' }, t('customize.targetNone')),
            TARGET_CATALOG.map(item => h(
              'option',
              {
                key: item.target,
                value: item.target,
                disabled: item.target !== child.target && isTargetUsed(config, item.target),
              },
              t(item.labelKey),
            )),
            h('option', { value: '__custom' }, t('customize.targetCustom')),
          ),
          custom
            ? h('input', {
              className: 'sbd-target-key',
              type: 'text',
              value: child.target,
              'aria-label': t('customize.targetCustom'),
              placeholder: t('customize.targetCustomHint'),
              onChange: (event) => { store.setChildTarget(domain.id, child.id, event.target.value); },
            })
            : h(
              'span',
              { className: 'sbd-source-tag', 'data-source': catalogEntry ? catalogEntry.source : 'empty' },
              catalogEntry ? t(`customize.source.${catalogEntry.source}`) : t('customize.source.empty'),
            ),
          h(
            'div',
            { className: 'sbd-custom-controls' },
            h(OrderButton, {
              direction: 'up',
              label: t('customize.moveChildUp', { name: child.name }),
              disabled: index === 0,
              onClick: () => { store.moveChild(domain.id, child.id, -1); },
            }),
            h(OrderButton, {
              direction: 'down',
              label: t('customize.moveChildDown', { name: child.name }),
              disabled: index === domain.children.length - 1,
              onClick: () => { store.moveChild(domain.id, child.id, 1); },
            }),
            h(ToggleSwitch, {
              checked: child.visible,
              label: t('customize.toggleChild', { name: child.name }),
              onChange: () => { store.toggleChild(domain.id, child.id); },
            }),
            h(
              'button',
              {
                type: 'button',
                className: 'sbd-icon-button',
                title: locked ? t('customize.locked') : t('customize.removeChild'),
                'aria-label': locked ? t('customize.locked') : t('customize.removeChild'),
                disabled: locked,
                onClick: () => { confirmRemoveChild(domain, child); },
              },
              h(Icon, { name: 'trash', size: 14 }),
            ),
          ),
        );
      };

      const renderDomain = (domain, index) => h(
        'section',
        {
          key: domain.id,
          className: 'sbd-custom-domain',
          'data-hidden': domain.visible ? undefined : 'true',
        },
        h(
          'div',
          { className: 'sbd-custom-domain-head' },
          h('span', { className: 'sbd-custom-index' }, String(index + 1)),
          h('input', {
            className: 'sbd-name-input',
            type: 'text',
            value: domain.name,
            maxLength: 12,
            'aria-label': t('customize.domainName'),
            'data-sbd-autofocus': index === 0 ? '' : undefined,
            onChange: (event) => { store.renameDomain(domain.id, event.target.value); },
          }),
          h(
            'div',
            { className: 'sbd-icon-picker', role: 'group', 'aria-label': t('customize.icon') },
            ICON_CHOICES.map(name => h(
              'button',
              {
                key: name,
                type: 'button',
                className: 'sbd-icon-choice',
                'data-active': domain.icon === name ? 'true' : undefined,
                title: t(`customize.icon.${name}`),
                'aria-label': t(`customize.icon.${name}`),
                onClick: () => { store.setDomainIcon(domain.id, name); },
              },
              h(Icon, { name, size: 14 }),
            )),
          ),
          h(
            'div',
            { className: 'sbd-custom-controls' },
            h(OrderButton, {
              direction: 'up',
              label: t('customize.moveDomainUp', { name: domain.name }),
              disabled: index === 0,
              onClick: () => { store.moveDomain(domain.id, -1); },
            }),
            h(OrderButton, {
              direction: 'down',
              label: t('customize.moveDomainDown', { name: domain.name }),
              disabled: index === domains.length - 1,
              onClick: () => { store.moveDomain(domain.id, 1); },
            }),
            h(ToggleSwitch, {
              checked: domain.visible,
              label: t('customize.toggleDomain', { name: domain.name }),
              onChange: () => { store.toggleDomain(domain.id); },
            }),
            h(
              'button',
              {
                type: 'button',
                className: 'sbd-icon-button',
                title: t('customize.removeDomain'),
                'aria-label': t('customize.removeDomain'),
                disabled: domains.length <= 1,
                onClick: () => { confirmRemoveDomain(domain); },
              },
              h(Icon, { name: 'trash', size: 14 }),
            ),
          ),
        ),
        h(
          'div',
          { className: 'sbd-custom-children' },
          domain.children.length === 0
            ? h('p', { className: 'sbd-custom-empty' }, t('customize.noChild'))
            : null,
          domain.children.map((child, childIndex) => renderChild(domain, child, childIndex)),
          h(
            'button',
            {
              type: 'button',
              className: 'sbd-add-child',
              disabled: domain.children.length >= 10,
              onClick: () => { store.addChild(domain.id); },
            },
            h(Icon, { name: 'plus', size: 13 }),
            h('span', null, t('customize.addChild')),
          ),
        ),
      );

      return h(
        'div',
        {
          className: 'sbd-modal-backdrop',
          onMouseDown: (event) => { if (event.target === event.currentTarget) store.setOpen(false); },
        },
        h(
          'div',
          {
            className: 'sbd-modal',
            role: 'dialog',
            'aria-modal': 'true',
            'aria-label': t('customize.title'),
            tabIndex: -1,
            ref: dialogRef,
          },
          h(
            'div',
            { className: 'sbd-modal-head' },
            h(
              'div',
              { className: 'sbd-modal-heading' },
              h('span', { className: 'sbd-modal-icon', 'aria-hidden': true }, h(Icon, { name: 'customize', size: 18 })),
              h(
                'div',
                null,
                h('h2', null, t('customize.title')),
                h('p', null, t('customize.desc')),
              ),
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'sbd-modal-close',
                'aria-label': t('customize.close'),
                onClick: () => { store.setOpen(false); },
              },
              h(Icon, { name: 'close', size: 16 }),
            ),
          ),
          h(
            'div',
            { className: 'sbd-modal-body' },
            h('p', { className: 'sbd-edit-hint' }, t('customize.editHint')),
            domains.map((domain, index) => renderDomain(domain, index)),
            h(
              'button',
              {
                type: 'button',
                className: 'sbd-add-domain',
                disabled: domains.length >= 8,
                onClick: () => { store.addDomain(); },
              },
              h(Icon, { name: 'plus', size: 14 }),
              h('span', null, t('customize.addDomain')),
            ),
            errors.length > 0
              ? h(
                'div',
                { className: 'sbd-validate', role: 'alert' },
                h('strong', null, t('customize.invalidTitle')),
                h('ul', null, errors.map((error, errorIndex) => h(
                  'li',
                  { key: errorIndex },
                  t(error.code, error.params),
                ))),
              )
              : null,
          ),
          h(
            'div',
            { className: 'sbd-modal-foot' },
            h(
              'p',
              {
                className: 'sbd-modal-note',
                'data-error': errors.length > 0 ? 'true' : undefined,
              },
              errors.length > 0
                ? t('customize.invalidFoot')
                : (state.persistenceFailed ? t('customize.autoSaveFailed') : t('customize.footNote')),
            ),
            h(
              'div',
              { className: 'sbd-modal-actions' },
              h(
                'button',
                {
                  type: 'button',
                  className: 'sbd-button sbd-button-secondary',
                  onClick: () => { store.reset(); },
                },
                h(Icon, { name: 'reset', size: 14 }),
                h('span', null, t('customize.reset')),
              ),
              h(
                'button',
                {
                  type: 'button',
                  className: 'sbd-button sbd-button-primary',
                  onClick: () => { store.setOpen(false); },
                },
                t('customize.done'),
              ),
            ),
          ),
        ),
      );
    }

    function DomainOverviewPage({
      t, store, openTarget, useSessions, useWorkspaces, startConversation,
    }) {
      const storeState = useSyncExternalStore(store.subscribe, store.getSnapshot);
      const [tasks] = useStoredList(TASKS_KEY, normalizeTasks);
      const [workflows] = useStoredList(WORKFLOWS_KEY, normalizeWorkflows);
      const sessions = useSessions(snapshot => snapshot);
      const workspaceState = useWorkspaces(snapshot => snapshot);
      const config = storeState.config;
      const domain = config.domains.find(item => item.id === storeState.activeDomain) || config.domains[0];
      const domainId = domain ? domain.id : '';
      const children = domain ? domain.children.filter(child => child.visible) : [];
      const seeded = DOMAIN_SEEDS.some(seed => seed.id === domainId);
      const domainSessions = sessions.ids.filter((id) => {
        const item = sessions.byId[id];
        return item && !item.blank && item.origin !== 'subagent' && !workspaceState.archivedSessionIds.includes(id);
      });
      const runningSessions = domainSessions.filter(id => sessions.byId[id] && sessions.byId[id].running);
      const openTasks = tasks.filter(task => task && task.status !== 'done').length;
      const nativeCount = children.filter((child) => {
        const entry = TARGET_CATALOG.find(item => item.target === child.target);
        return entry !== undefined && entry.source === 'native';
      }).length;

      let stats;
      if (domainId === 'workbench') {
        stats = [
          { value: domainSessions.length, label: t('stats.sessions') },
          { value: runningSessions.length, label: t('stats.running') },
          { value: workspaceState.items.length, label: t('stats.workspaces') },
          { value: openTasks, label: t('stats.openTasks') },
        ];
      } else if (domainId === 'orchestrate') {
        stats = [
          { value: workflows.length, label: t('stats.workflows') },
          { value: children.length, label: t('stats.entries') },
        ];
      } else {
        stats = [
          { value: children.length, label: t('stats.entries') },
          { value: nativeCount, label: t('stats.native') },
        ];
      }

      return h(
        PageShell,
        {
          t,
          titleText: domain ? domain.name : t('domain.custom.title'),
          descText: seeded ? t(`domain.${domainId}.description`) : t('domain.custom.description'),
          kickerText: seeded ? t(`domain.${domainId}.kicker`) : t('domain.custom.kicker'),
          dataPage: `domain-${domainId}`,
          actions: h(
            'button',
            {
              type: 'button',
              className: 'sbd-button sbd-button-secondary',
              onClick: () => { store.setOpen(true); },
            },
            h(Icon, { name: 'customize', size: 15 }),
            h('span', null, t('overview.customize')),
          ),
        },
        h(
          'div',
          { className: 'sbd-domain-strip', 'data-domain': domainId },
          h(
            'div',
            { className: 'sbd-domain-mark' },
            h('span', { className: 'sbd-domain-mark-number' }, String(config.domains.indexOf(domain) + 1).padStart(2, '0')),
            h('span', { className: 'sbd-domain-mark-icon', 'aria-hidden': true }, h(Icon, { name: domain ? domain.icon : 'folder', size: 30 })),
          ),
          h(
            'div',
            { className: 'sbd-domain-stats' },
            stats.map(stat => h(
              'div',
              { key: stat.label, className: 'sbd-stat' },
              h('span', { className: 'sbd-stat-value' }, String(stat.value)),
              h('span', { className: 'sbd-stat-label' }, stat.label),
            )),
          ),
        ),
        h(
          'div',
          { className: 'sbd-section-head' },
          h(
            'div',
            null,
            h('h2', null, t('overview.childrenTitle')),
            h('p', null, t('overview.childrenDesc')),
          ),
          h('span', { className: 'sbd-section-count' }, t('domain.count', { count: children.length })),
        ),
        children.length === 0
          ? h(
            EmptyState,
            {
              icon: 'folder',
              title: t('overview.emptyDomain'),
              action: h(
                'button',
                {
                  type: 'button',
                  className: 'sbd-button sbd-button-secondary',
                  onClick: () => { store.setOpen(true); },
                },
                t('customize.open'),
              ),
            },
          )
          : h(
            'div',
            { className: 'sbd-entry-grid' },
            children.map((child, childIndex) => {
              const catalogEntry = TARGET_CATALOG.find(item => item.target === child.target);
              const locked = child.target === '';
              const tone = catalogEntry === undefined
                ? 'plugin'
                : (catalogEntry.source === 'native' ? 'native' : 'neutral');
              const toneKey = catalogEntry === undefined
                ? 'tag.plugin'
                : (catalogEntry.source === 'native' ? 'tag.native' : 'tag.builtin');
              return h(
                'button',
                {
                  key: child.id,
                  type: 'button',
                  className: 'sbd-entry-card',
                  'data-sbd-entry': child.target || child.id,
                  'aria-label': t('overview.openChild', { name: child.name }),
                  disabled: locked,
                  onClick: () => {
                    if (child.target === 'domains.chat') startConversation();
                    else if (child.target === CUSTOMIZE_TARGET) store.setOpen(true);
                    else if (child.target) openTarget(child.target);
                  },
                },
                h(
                  'span',
                  { className: 'sbd-entry-card-head' },
                  h(
                    'span',
                    { className: 'sbd-entry-icon', 'aria-hidden': true },
                    h(Icon, { name: childIconFor(child.target), size: 21 }),
                  ),
                  h(
                    Tag,
                    { tone },
                    t(toneKey),
                  ),
                ),
                h('span', { className: 'sbd-entry-title' }, child.name),
                h('span', { className: 'sbd-entry-desc' }, t(childDescKey(child.target))),
                h(
                  'span',
                  { className: 'sbd-entry-foot' },
                  h('span', { className: 'sbd-entry-number' }, String(childIndex + 1).padStart(2, '0')),
                  h('span', { className: 'sbd-entry-arrow', 'aria-hidden': true }, h(Icon, { name: 'arrow', size: 15 })),
                ),
              );
            }),
          ),
        h(
          'aside',
          { className: 'sbd-tip' },
          h('span', { className: 'sbd-tip-icon', 'aria-hidden': true }, h(Icon, { name: 'workbench', size: 18 })),
          h('div', null, h('strong', null, t('overview.tipTitle')), h('p', null, t('overview.tipDesc'))),
        ),
      );
    }

    function ChatPage({
      t, useSessions, useWorkspaces, openConversation, startConversation,
    }) {
      const sessions = useSessions(snapshot => snapshot);
      const workspaceState = useWorkspaces(snapshot => snapshot);
      const [query, setQuery] = useState('');
      const archived = workspaceState.archivedSessionIds;
      const workspaceBySession = useMemo(() => {
        const map = new Map();
        for (const workspace of workspaceState.items) {
          const name = workspace.title || workspace.path || '';
          for (const sessionId of workspace.sessionIds) {
            if (!map.has(sessionId)) map.set(sessionId, name);
          }
        }
        return map;
      }, [workspaceState.items]);

      const visibleSessions = useMemo(() => {
        const normalized = query.trim().toLowerCase();
        return sessions.ids
          .filter((id) => {
            const item = sessions.byId[id];
            return item && !item.blank && item.origin !== 'subagent' && !archived.includes(id);
          })
          .map(id => sessions.byId[id])
          .filter((item) => {
            if (!normalized) return true;
            const title = (item.displayTitle || '').toLowerCase();
            const cwd = (item.cwd || '').toLowerCase();
            const workspace = (workspaceBySession.get(item.id) || '').toLowerCase();
            return title.includes(normalized)
              || cwd.includes(normalized)
              || workspace.includes(normalized)
              || String(item.id).toLowerCase().includes(normalized);
          })
          .sort((left, right) => (right.updatedAt || 0) - (left.updatedAt || 0));
      }, [archived, query, sessions, workspaceBySession]);

      const newButton = h(
        'button',
        {
          type: 'button',
          className: 'sbd-button sbd-button-primary',
          onClick: () => { startConversation(); },
        },
        h(Icon, { name: 'plus', size: 15 }),
        h('span', null, t('chat.new')),
      );

      return h(
        PageShell,
        {
          t,
          titleKey: 'chat.title',
          descKey: 'chat.desc',
          dataPage: 'chat',
          actions: newButton,
        },
        h(
          'div',
          { className: 'sbd-toolbar' },
          h(
            'label',
            { className: 'sbd-search' },
            h(Icon, { name: 'chat', size: 15 }),
            h('input', {
              type: 'search',
              value: query,
              placeholder: t('chat.searchPlaceholder'),
              'aria-label': t('chat.search'),
              onChange: event => { setQuery(event.target.value); },
            }),
          ),
          h('span', { className: 'sbd-toolbar-count' }, t('chat.count', { count: visibleSessions.length })),
        ),
        sessions.phase === 'pending' && sessions.ids.length === 0
          ? h('div', { className: 'sbd-loading', role: 'status', 'aria-busy': 'true' }, t('chat.loading'))
          : visibleSessions.length === 0
            ? h(
              EmptyState,
              {
                icon: 'chat',
                title: query.trim() ? t('chat.noMatches') : t('chat.emptyTitle'),
                description: query.trim() ? null : t('chat.emptyDesc'),
                action: query.trim() ? null : newButton,
              },
            )
            : h(
              'div',
              { className: 'sbd-chat-list' },
              visibleSessions.map((item) => {
                const title = item.displayTitle || String(item.id);
                const workspace = workspaceBySession.get(item.id) || item.cwd || '';
                return h(
                  'button',
                  {
                    key: item.id,
                    type: 'button',
                    className: 'sbd-chat-row',
                    'aria-label': t('chat.open', { name: title }),
                    onClick: () => { openConversation(item.id); },
                  },
                  h('span', { className: 'sbd-chat-glyph', 'aria-hidden': true }, h(Icon, { name: 'chat', size: 17 })),
                  h(
                    'span',
                    { className: 'sbd-chat-main' },
                    h('span', { className: 'sbd-chat-title' }, title),
                    h(
                      'span',
                      { className: 'sbd-chat-meta' },
                      workspace ? h('span', { className: 'sbd-chat-workspace' }, workspace) : null,
                      h('span', null, formatTime(item.updatedAt)),
                      item.running ? h('span', { className: 'sbd-running-tag' }, h('span', { className: 'sbd-running-dot' }), t('chat.running')) : null,
                    ),
                  ),
                  h('span', { className: 'sbd-chat-arrow', 'aria-hidden': true }, h(Icon, { name: 'arrow', size: 15 })),
                );
              }),
            ),
      );
    }

    function TasksPage({ t }) {
      const [tasks, setTasks, persistenceFailed] = useStoredList(TASKS_KEY, normalizeTasks);
      const [title, setTitle] = useState('');
      const inputId = useId();
      const columns = [
        { id: 'todo', label: t('tasks.column.todo') },
        { id: 'doing', label: t('tasks.column.doing') },
        { id: 'done', label: t('tasks.column.done') },
      ];
      const addTask = (event) => {
        event.preventDefault();
        const trimmed = title.trim();
        if (!trimmed) return;
        setTasks(current => [
          { id: makeId('task'), title: trimmed, status: 'todo', createdAt: Date.now() },
          ...current,
        ]);
        setTitle('');
      };

      return h(
        PageShell,
        { t, titleKey: 'tasks.title', descKey: 'tasks.desc', dataPage: 'tasks' },
        h(
          'form',
          { className: 'sbd-task-form', onSubmit: addTask },
          h('label', { htmlFor: inputId, className: 'sbd-sr' }, t('tasks.inputLabel')),
          h('input', {
            id: inputId,
            type: 'text',
            value: title,
            placeholder: t('tasks.addPlaceholder'),
            onChange: (event) => { setTitle(event.target.value); },
          }),
          h(
            'button',
            { type: 'submit', className: 'sbd-button sbd-button-primary', disabled: !title.trim() },
            h(Icon, { name: 'plus', size: 15 }),
            h('span', null, t('tasks.add')),
          ),
        ),
        h(
          'div',
          { className: 'sbd-kanban' },
          columns.map((column) => {
            const columnTasks = tasks.filter(task => task && task.status === column.id);
            return h(
              'section',
              { key: column.id, className: 'sbd-kanban-column', 'data-status': column.id },
              h(
                'header',
                { className: 'sbd-kanban-head' },
                h('span', { className: 'sbd-kanban-dot', 'aria-hidden': true }),
                h('h2', null, column.label),
                h('span', { className: 'sbd-kanban-count' }, String(columnTasks.length)),
              ),
              columnTasks.length === 0
                ? h('p', { className: 'sbd-column-empty' }, t('tasks.emptyColumn'))
                : columnTasks.map((task) => h(
                  'article',
                  { key: task.id, className: 'sbd-task-card' },
                  h('p', { className: 'sbd-task-title' }, task.title),
                  h(
                    'div',
                    { className: 'sbd-task-actions' },
                    h(
                      'select',
                      {
                        value: task.status,
                        'aria-label': t('tasks.statusLabel', { name: task.title }),
                        onChange: (event) => {
                          setTasks(current => current.map(item => item.id === task.id
                            ? { ...item, status: event.target.value }
                            : item));
                        },
                      },
                      columns.map(option => h('option', { key: option.id, value: option.id }, option.label)),
                    ),
                    h(
                      'button',
                      {
                        type: 'button',
                        className: 'sbd-icon-button',
                        title: t('tasks.delete', { name: task.title }),
                        'aria-label': t('tasks.delete', { name: task.title }),
                        onClick: () => {
                          setTasks(current => current.filter(item => item.id !== task.id));
                        },
                      },
                      h(Icon, { name: 'trash', size: 15 }),
                    ),
                  ),
                )),
            );
          }),
        ),
        h(
          'p',
          {
            className: 'sbd-page-note',
            role: persistenceFailed ? 'alert' : undefined,
            'data-error': persistenceFailed ? 'true' : undefined,
          },
          persistenceFailed ? t('customize.autoSaveFailed') : t('tasks.note'),
        ),
      );
    }

    function InsightsPage({
      t, useSessions, useWorkspaces, openChat, openConversation, startConversation,
    }) {
      const sessions = useSessions(snapshot => snapshot);
      const workspaceState = useWorkspaces(snapshot => snapshot);
      const [tasks] = useStoredList(TASKS_KEY, normalizeTasks);
      const archived = workspaceState.archivedSessionIds;
      const visibleSessions = useMemo(() => sessions.ids
        .map(id => sessions.byId[id])
        .filter(item => item && !item.blank && item.origin !== 'subagent' && !archived.includes(item.id))
        .sort((left, right) => (right.updatedAt || 0) - (left.updatedAt || 0)), [archived, sessions]);
      const recent = visibleSessions.slice(0, 7);
      const openTasks = tasks.filter(task => task && task.status !== 'done').length;
      const distribution = workspaceState.items.map((workspace) => {
        const count = workspace.sessionIds.filter((id) => {
          const item = sessions.byId[id];
          return item && !item.blank && item.origin !== 'subagent' && !archived.includes(id);
        }).length;
        return { id: workspace.workspaceId, name: workspace.title || workspace.path || '', count };
      }).filter(item => item.count > 0).sort((left, right) => right.count - left.count).slice(0, 5);
      const maxCount = distribution.reduce((max, item) => Math.max(max, item.count), 0);

      return h(
        PageShell,
        {
          t,
          titleKey: 'insights.title',
          descKey: 'insights.desc',
          dataPage: 'insights',
          actions: h(
            React.Fragment,
            null,
            h(
              'button',
              { type: 'button', className: 'sbd-button sbd-button-secondary', onClick: openChat },
              t('insights.openChat'),
            ),
            h(
              'button',
              { type: 'button', className: 'sbd-button sbd-button-primary', onClick: () => { startConversation(); } },
              h(Icon, { name: 'plus', size: 15 }),
              h('span', null, t('insights.newChat')),
            ),
          ),
        },
        h(
          'div',
          { className: 'sbd-metric-grid' },
          [
            { value: visibleSessions.length, label: t('insights.allSessions'), icon: 'chat' },
            { value: visibleSessions.filter(item => item.running).length, label: t('insights.runningNow'), icon: 'agents' },
            { value: workspaceState.items.length, label: t('insights.workspaces'), icon: 'resources' },
            { value: openTasks, label: t('insights.openTasks'), icon: 'tasks' },
          ].map(metric => h(
            'div',
            { key: metric.label, className: 'sbd-metric' },
            h('span', { className: 'sbd-metric-icon', 'aria-hidden': true }, h(Icon, { name: metric.icon, size: 18 })),
            h('span', { className: 'sbd-metric-value' }, String(metric.value)),
            h('span', { className: 'sbd-metric-label' }, metric.label),
          )),
        ),
        h(
          'div',
          { className: 'sbd-insight-columns' },
          h(
            'section',
            { className: 'sbd-panel' },
            h('h2', null, t('insights.recent')),
            recent.length === 0
              ? h('p', { className: 'sbd-panel-empty' }, t('insights.noRecent'))
              : h(
                'div',
                { className: 'sbd-recent-list' },
                recent.map(item => h(
                  'button',
                  {
                    key: item.id,
                    type: 'button',
                    className: 'sbd-recent-row',
                    onClick: () => { openConversation(item.id); },
                  },
                  h('span', { className: 'sbd-recent-dot', 'data-running': item.running ? 'true' : undefined, 'aria-hidden': true }),
                  h('span', { className: 'sbd-recent-title' }, item.displayTitle || String(item.id)),
                  h('span', { className: 'sbd-recent-time' }, formatTime(item.updatedAt)),
                )),
              ),
          ),
          h(
            'section',
            { className: 'sbd-panel' },
            h('h2', null, t('insights.byWorkspace')),
            distribution.length === 0
              ? h('p', { className: 'sbd-panel-empty' }, t('insights.noWorkspace'))
              : h(
                'div',
                { className: 'sbd-bars' },
                distribution.map(item => h(
                  'div',
                  { key: item.id, className: 'sbd-bar-row' },
                  h('span', { className: 'sbd-bar-name', title: item.name }, item.name),
                  h(
                    'span',
                    { className: 'sbd-bar-track' },
                    h('span', {
                      className: 'sbd-bar-fill',
                      style: { width: `${maxCount === 0 ? 0 : Math.max(6, Math.round(item.count / maxCount * 100))}%` },
                    }),
                  ),
                  h('span', { className: 'sbd-bar-count' }, String(item.count)),
                )),
              ),
          ),
        ),
      );
    }

    function AgentsPage({ t, loadAgents, startConversation }) {
      const [phase, setPhase] = useState('loading');
      const [agents, setAgents] = useState([]);
      const [attempt, setAttempt] = useState(0);

      useEffect(() => {
        let cancelled = false;
        setPhase('loading');
        Promise.resolve()
          .then(() => loadAgents())
          .then((items) => {
            if (cancelled) return;
            setAgents(Array.isArray(items) ? items : []);
            setPhase('ready');
          })
          .catch((error) => {
            if (cancelled) return;
            console.warn('[sidebar-domains] agents could not be loaded', error);
            setAgents([]);
            setPhase('failed');
          });
        return () => { cancelled = true; };
      }, [attempt, loadAgents]);

      return h(
        PageShell,
        { t, titleKey: 'agents.title', descKey: 'agents.desc', dataPage: 'agents' },
        phase === 'loading'
          ? h('div', { className: 'sbd-loading', role: 'status', 'aria-busy': 'true' }, t('agents.loading'))
          : phase === 'failed'
            ? h(
              EmptyState,
              {
                icon: 'agents',
                title: t('agents.loadFailed'),
                alert: true,
                action: h(
                  'button',
                  { type: 'button', className: 'sbd-button sbd-button-secondary', onClick: () => { setAttempt(value => value + 1); } },
                  t('agents.retry'),
                ),
              },
            )
            : agents.length === 0
              ? h(EmptyState, { icon: 'agents', title: t('agents.empty') })
              : h(
                'div',
                { className: 'sbd-card-grid' },
                agents.map(agent => h(
                  'article',
                  { key: agent.id, className: 'sbd-info-card' },
                  h('span', { className: 'sbd-info-icon', 'aria-hidden': true }, h(Icon, { name: 'agents', size: 21 })),
                  h('h2', null, agent.name || agent.id),
                  h('code', null, agent.id),
                  h(
                    'button',
                    {
                      type: 'button',
                      className: 'sbd-button sbd-button-secondary',
                      'aria-label': `${t('agents.use')}: ${agent.name || agent.id}`,
                      onClick: () => { startConversation({ agentPreset: agent.id }); },
                    },
                    t('agents.use'),
                    h(Icon, { name: 'arrow', size: 14 }),
                  ),
                )),
              ),
      );
    }

    function SkillsPage({
      t, useSessions, useWorkspaces, loadSkills, startConversation,
    }) {
      const sessions = useSessions(snapshot => snapshot);
      const workspaceState = useWorkspaces(snapshot => snapshot);
      const archived = workspaceState.archivedSessionIds;
      const latest = useMemo(() => sessions.ids
        .map(id => sessions.byId[id])
        .filter(item => item && !item.blank && item.origin !== 'subagent' && !archived.includes(item.id))
        .sort((left, right) => (right.updatedAt || 0) - (left.updatedAt || 0))[0], [archived, sessions]);
      const [phase, setPhase] = useState('idle');
      const [skills, setSkills] = useState([]);
      const [attempt, setAttempt] = useState(0);
      const latestId = latest ? latest.id : null;

      useEffect(() => {
        if (latestId === null) {
          setSkills([]);
          setPhase('idle');
          return undefined;
        }
        let cancelled = false;
        const controller = new AbortController();
        setPhase('loading');
        Promise.resolve()
          .then(() => loadSkills(latestId, controller.signal))
          .then((items) => {
            if (cancelled) return;
            setSkills(Array.isArray(items) ? items : []);
            setPhase('ready');
          })
          .catch((error) => {
            if (cancelled) return;
            console.warn('[sidebar-domains] skills could not be loaded', error);
          setSkills([]);
          setPhase('failed');
        });
        return () => {
          cancelled = true;
          controller.abort();
        };
      }, [attempt, latestId, loadSkills]);

      let content;
      if (!latest) {
        content = h(EmptyState, { icon: 'skills', title: t('skills.noSession') });
      } else if (phase === 'loading') {
        content = h('div', { className: 'sbd-loading', role: 'status', 'aria-busy': 'true' }, t('skills.loading'));
      } else if (phase === 'failed') {
        content = h(
          EmptyState,
          {
            icon: 'skills',
            title: t('skills.loadFailed'),
            alert: true,
            action: h(
              'button',
              { type: 'button', className: 'sbd-button sbd-button-secondary', onClick: () => { setAttempt(value => value + 1); } },
              t('skills.retry'),
            ),
          },
        );
      } else if (skills.length === 0) {
        content = h(EmptyState, { icon: 'skills', title: t('skills.empty') });
      } else {
        content = h(
          'div',
          { className: 'sbd-skill-list' },
          skills.map(skill => h(
            'article',
            { key: skill.name, className: 'sbd-skill-card' },
            h(
              'div',
              { className: 'sbd-skill-head' },
              h('code', null, `/${skill.name}`),
              h(Tag, { tone: skill.modelInvocable ? 'native' : 'plugin' }, t(skill.modelInvocable ? 'skills.modelInvocable' : 'skills.userOnly')),
            ),
            h('p', null, skill.description),
            skill.whenToUse ? h('p', { className: 'sbd-skill-when' }, skill.whenToUse) : null,
            h(
              'button',
              {
                type: 'button',
                className: 'sbd-button sbd-button-secondary',
                onClick: () => { startConversation({ prompt: `/${skill.name} `, whenDraftExists: 'append' }); },
              },
              t('skills.use'),
              h(Icon, { name: 'arrow', size: 14 }),
            ),
          )),
        );
      }

      return h(
        PageShell,
        {
          t,
          titleKey: 'skills.title',
          descKey: 'skills.desc',
          dataPage: 'skills',
        },
        latest ? h('p', { className: 'sbd-basis' }, t('skills.basis', { name: latest.displayTitle || String(latest.id) })) : null,
        content,
      );
    }

    function WorkflowsPage({ t, startConversation }) {
      const [workflows, setWorkflows, persistenceFailed] = useStoredList(WORKFLOWS_KEY, normalizeWorkflows);
      const [title, setTitle] = useState('');
      const [prompt, setPrompt] = useState('');
      const prefix = useId();
      const nameId = `${prefix}-name`;
      const promptId = `${prefix}-prompt`;
      const addWorkflow = (event) => {
        event.preventDefault();
        const cleanTitle = title.trim();
        const cleanPrompt = prompt.trim();
        if (!cleanTitle || !cleanPrompt) return;
        setWorkflows(current => [
          { id: makeId('workflow'), title: cleanTitle, prompt: cleanPrompt, createdAt: Date.now() },
          ...current,
        ]);
        setTitle('');
        setPrompt('');
      };

      return h(
        PageShell,
        { t, titleKey: 'workflows.title', descKey: 'workflows.desc', dataPage: 'workflows' },
        h(
          'form',
          { className: 'sbd-workflow-form', onSubmit: addWorkflow },
          h(
            'div',
            { className: 'sbd-field' },
            h('label', { htmlFor: nameId }, t('workflows.nameLabel')),
            h('input', {
              id: nameId,
              type: 'text',
              value: title,
              placeholder: t('workflows.namePlaceholder'),
              onChange: (event) => { setTitle(event.target.value); },
            }),
          ),
          h(
            'div',
            { className: 'sbd-field' },
            h('label', { htmlFor: promptId }, t('workflows.promptLabel')),
            h('textarea', {
              id: promptId,
              rows: 4,
              value: prompt,
              placeholder: t('workflows.promptPlaceholder'),
              onChange: (event) => { setPrompt(event.target.value); },
            }),
          ),
          h(
            'div',
            { className: 'sbd-form-actions' },
            h(
              'button',
              { type: 'submit', className: 'sbd-button sbd-button-primary', disabled: !title.trim() || !prompt.trim() },
              h(Icon, { name: 'plus', size: 15 }),
              h('span', null, t('workflows.add')),
            ),
          ),
        ),
        workflows.length === 0
          ? h(EmptyState, { icon: 'workflows', title: t('workflows.emptyTitle'), description: t('workflows.emptyDesc') })
          : h(
            'div',
            { className: 'sbd-workflow-list' },
            workflows.map(workflow => h(
              'article',
              { key: workflow.id, className: 'sbd-workflow-card' },
              h('div', { className: 'sbd-workflow-head' }, h('h2', null, workflow.title)),
              h('p', { className: 'sbd-workflow-prompt' }, workflow.prompt),
              h(
                'div',
                { className: 'sbd-workflow-actions' },
                h(
                  'button',
                  {
                    type: 'button',
                    className: 'sbd-button sbd-button-primary',
                    onClick: () => { startConversation({ prompt: workflow.prompt, whenDraftExists: 'append' }); },
                  },
                  h(Icon, { name: 'arrow', size: 14 }),
                  h('span', null, t('workflows.run')),
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    className: 'sbd-icon-button',
                    title: t('workflows.delete', { name: workflow.title }),
                    'aria-label': t('workflows.delete', { name: workflow.title }),
                    onClick: () => {
                      setWorkflows(current => current.filter(item => item.id !== workflow.id));
                    },
                  },
                  h(Icon, { name: 'trash', size: 15 }),
                ),
              ),
            )),
          ),
        h(
          'p',
          {
            className: 'sbd-page-note',
            role: persistenceFailed ? 'alert' : undefined,
            'data-error': persistenceFailed ? 'true' : undefined,
          },
          persistenceFailed ? t('customize.autoSaveFailed') : t('workflows.note'),
        ),
      );
    }

    const CSS = `
nav:has(~ * [data-slot='sidebar.workspaces'] [data-sbd-sidebar]) {
  display: none !important;
}
.sbd-sidebar {
  flex: 1;
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  padding: 0 8px 14px;
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  line-height: 1.5;
}
.sbd-sidebar-rail {
  align-items: center;
  overflow: visible;
  padding: 0 0 14px;
}
.sbd-side-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 9px 4px 6px 10px;
}
.sbd-side-eyebrow {
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}
.sbd-customize-button {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 26px;
  padding: 0 8px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}
.sbd-domain-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.sbd-domain {
  min-width: 0;
  border-radius: 12px;
  padding: 2px 0 4px;
}
.sbd-domain-row {
  display: flex;
  align-items: stretch;
  gap: 2px;
}
.sbd-domain-button {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 6px 7px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.sbd-domain[data-active='true'] .sbd-domain-button {
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 6%, transparent);
  color: var(--dsw-alias-label-primary);
}
.sbd-domain-icon {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 9px;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-secondary);
}
.sbd-domain[data-active='true'] .sbd-domain-icon {
  border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 30%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 16%, transparent);
  color: var(--dsw-alias-brand-primary);
}
.sbd-domain-copy {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
}
.sbd-domain-title {
  overflow: hidden;
  font-size: 13px;
  font-weight: 600;
  line-height: 18px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.sbd-domain-count {
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  line-height: 15px;
}
.sbd-domain-chevron {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  padding: 0;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
}
.sbd-domain-chevron svg {
  transition: transform 160ms ease;
}
.sbd-chevron-closed {
  transform: rotate(-90deg);
}
.sbd-children {
  display: flex;
  flex-direction: column;
  gap: 1px;
  margin: 1px 6px 2px 34px;
  padding-left: 9px;
  border-left: 1px solid var(--dsw-alias-border-l1);
}
.sbd-child-button {
  display: flex;
  align-items: center;
  gap: 7px;
  min-height: 29px;
  padding: 4px 8px 4px 9px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 13px;
  text-align: left;
  cursor: pointer;
}
.sbd-child-button[data-active='true'] {
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent);
  color: var(--dsw-alias-label-primary);
  font-weight: 600;
}
.sbd-child-title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.sbd-child-mark {
  flex: none;
  display: inline-flex;
  color: var(--dsw-alias-brand-primary);
}
.sbd-child-spine {
  display: none;
}
.sbd-side-hint {
  margin: 14px 5px 0;
  padding: 10px 11px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 10px;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  line-height: 17px;
}
.sbd-side-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  margin: 12px 4px;
  padding: 22px 14px;
  border: 1px dashed var(--dsw-alias-border-l2);
  border-radius: 12px;
  background: var(--dsw-alias-bg-layer-1);
  text-align: center;
}
.sbd-side-empty-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 11%, transparent);
  color: var(--dsw-alias-brand-primary);
}
.sbd-side-empty strong {
  font-size: 13px;
  font-weight: 600;
}
.sbd-side-empty p {
  margin: 0 0 4px;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  line-height: 17px;
}
.sbd-rail {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding-top: 4px;
}
.sbd-rail-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  padding: 0;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
}
.sbd-rail-button[data-active='true'] {
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 13%, transparent);
  color: var(--dsw-alias-brand-primary);
}
.sbd-rail-customize {
  margin-bottom: 2px;
}
.sbd-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 32px;
  padding: 0 12px;
  border: 1px solid transparent;
  border-radius: 9px;
  font: inherit;
  font-size: 13px;
  font-weight: 500;
  line-height: 20px;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 140ms ease, border-color 140ms ease, filter 140ms ease, transform 140ms ease;
}
.sbd-button-primary {
  background: var(--dsw-alias-brand-primary);
  color: var(--dsw-alias-bg-base);
}
.sbd-button-secondary {
  border-color: var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
}
.sbd-button:disabled {
  opacity: 0.48;
  cursor: not-allowed;
}
.sbd-icon-button,
.sbd-order-button,
.sbd-modal-close {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  padding: 0;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
}
.sbd-order-button {
  width: 26px;
  height: 26px;
}
.sbd-order-button:disabled {
  opacity: 0.28;
  cursor: not-allowed;
}
.sbd-page {
  display: flex;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font-size: 14px;
  line-height: 1.6;
}
.sbd-page-scroll {
  flex: 1;
  min-width: 0;
  min-height: 0;
  overflow: auto;
  scrollbar-gutter: stable;
  --dsh-scrollbar-width: 9px;
  --dsh-scrollbar-thumb-border: 2px;
}
.sbd-page-inner {
  max-width: 1040px;
  margin: 0 auto;
  padding: 0 clamp(24px, 4vw, 48px) 64px;
}
.sbd-page-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 26px;
  padding-top: 28px;
}
[data-platform='darwin'] .sbd-page-head {
  padding-top: calc(28px + var(--dsh-frame-top-clearance, 0px));
}
.sbd-page-heading {
  max-width: 720px;
  min-width: 0;
}
.sbd-overline {
  display: block;
  margin-bottom: 6px;
  color: var(--dsw-alias-brand-primary);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}
.sbd-page-heading h1 {
  margin: 0;
  font-size: 28px;
  line-height: 36px;
  font-weight: 600;
  letter-spacing: -0.02em;
}
.sbd-page-heading p {
  margin: 8px 0 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 14px;
  line-height: 22px;
}
.sbd-page-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding-top: 4px;
}
.sbd-domain-strip {
  display: flex;
  align-items: stretch;
  gap: 18px;
  margin-bottom: 28px;
  padding: 16px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 16px;
  background: var(--dsw-alias-bg-layer-1);
}
.sbd-domain-mark {
  display: flex;
  flex: none;
  flex-direction: column;
  justify-content: space-between;
  width: 126px;
  min-height: 104px;
  padding: 13px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 20%, transparent);
  border-radius: 12px;
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 11%, var(--dsw-alias-bg-layer-1));
  color: var(--dsw-alias-brand-primary);
}
.sbd-domain-mark-number {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.1em;
  opacity: 0.8;
}
.sbd-domain-mark-icon {
  display: inline-flex;
  align-self: flex-end;
}
.sbd-domain-stats {
  flex: 1;
  min-width: 0;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
  align-items: center;
  gap: 8px;
}
.sbd-stat {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 8px 12px;
  border-left: 1px solid var(--dsw-alias-border-l1);
}
.sbd-stat-value {
  font-size: 24px;
  font-weight: 600;
  line-height: 30px;
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;
}
.sbd-stat-label {
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
}
.sbd-section-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 14px;
}
.sbd-section-head h2 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  line-height: 23px;
}
.sbd-section-head p {
  margin: 3px 0 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
}
.sbd-section-count {
  flex: none;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  white-space: nowrap;
}
.sbd-entry-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
  gap: 12px;
}
.sbd-entry-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  min-height: 196px;
  padding: 16px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 14px;
  background: var(--dsw-alias-bg-layer-1);
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: transform 160ms ease, border-color 160ms ease, box-shadow 160ms ease;
}
.sbd-entry-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}
.sbd-entry-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border-radius: 11px;
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 11%, transparent);
  color: var(--dsw-alias-brand-primary);
}
.sbd-tag {
  display: inline-flex;
  align-items: center;
  height: 22px;
  padding: 0 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
}
.sbd-tag-neutral {
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-secondary);
}
.sbd-tag-native {
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 13%, transparent);
  color: var(--dsw-alias-state-success-primary);
}
.sbd-tag-plugin {
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent);
  color: var(--dsw-alias-brand-primary);
}
.sbd-entry-title {
  margin-top: 2px;
  font-size: 15px;
  font-weight: 600;
  line-height: 22px;
}
.sbd-entry-desc {
  flex: 1;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 19px;
}
.sbd-entry-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  margin-top: 3px;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
}
.sbd-entry-number {
  letter-spacing: 0.08em;
  font-variant-numeric: tabular-nums;
}
.sbd-entry-arrow {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-secondary);
  transition: background-color 160ms ease, color 160ms ease;
}
.sbd-tip {
  display: flex;
  align-items: flex-start;
  gap: 11px;
  margin-top: 26px;
  padding: 14px 16px;
  border: 1px dashed var(--dsw-alias-border-l2);
  border-radius: 13px;
  background: var(--dsw-alias-bg-layer-1);
}
.sbd-tip-icon {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 9px;
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 11%, transparent);
  color: var(--dsw-alias-brand-primary);
}
.sbd-tip strong {
  display: block;
  font-size: 12px;
  font-weight: 600;
}
.sbd-tip p {
  margin: 2px 0 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
}
.sbd-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 40px 20px;
  border: 1px dashed var(--dsw-alias-border-l2);
  border-radius: 14px;
  background: var(--dsw-alias-bg-layer-1);
  text-align: center;
}
.sbd-empty-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 11%, transparent);
  color: var(--dsw-alias-brand-primary);
}
.sbd-empty h2 {
  margin: 2px 0 0;
  font-size: 15px;
  font-weight: 600;
  line-height: 22px;
}
.sbd-empty p {
  max-width: 420px;
  margin: 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 19px;
}
.sbd-empty .sbd-button {
  margin-top: 6px;
}
.sbd-loading {
  padding: 38px 20px;
  border: 1px dashed var(--dsw-alias-border-l2);
  border-radius: 14px;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  text-align: center;
}
.sbd-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}
.sbd-search {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  height: 36px;
  padding: 0 11px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 10px;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-secondary);
}
.sbd-search:focus-within {
  border-color: var(--dsw-alias-brand-primary);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-brand-primary) 16%, transparent);
}
.sbd-search input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
}
.sbd-search input::placeholder {
  color: var(--dsw-alias-label-secondary);
  opacity: 0.75;
}
.sbd-toolbar-count {
  flex: none;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  white-space: nowrap;
}
.sbd-chat-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.sbd-chat-row {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 10px 12px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 12px;
  background: var(--dsw-alias-bg-layer-1);
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: transform 140ms ease, border-color 140ms ease, box-shadow 140ms ease;
}
.sbd-chat-glyph {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-secondary);
}
.sbd-chat-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.sbd-chat-title {
  overflow: hidden;
  font-size: 13px;
  font-weight: 600;
  line-height: 19px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.sbd-chat-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 2px 10px;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  line-height: 16px;
}
.sbd-chat-workspace {
  max-width: 280px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.sbd-running-tag {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--dsw-alias-state-success-primary);
}
.sbd-running-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--dsw-alias-state-success-primary);
}
.sbd-chat-arrow {
  flex: none;
  display: inline-flex;
  color: var(--dsw-alias-label-secondary);
}
.sbd-task-form {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 18px;
}
.sbd-task-form input {
  flex: 1;
  min-width: 200px;
  height: 36px;
  padding: 0 12px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 9px;
  outline: none;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
}
.sbd-task-form input:focus,
.sbd-field input:focus,
.sbd-field textarea:focus {
  border-color: var(--dsw-alias-brand-primary);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-brand-primary) 16%, transparent);
}
.sbd-kanban {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  align-items: start;
  gap: 12px;
}
.sbd-kanban-column {
  min-width: 0;
  min-height: 210px;
  padding: 11px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 13px;
  background: var(--dsw-alias-bg-layer-1);
}
.sbd-kanban-head {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 10px;
}
.sbd-kanban-dot {
  width: 8px;
  height: 8px;
  flex: none;
  border-radius: 50%;
  background: var(--dsw-alias-state-idle-primary);
}
.sbd-kanban-column[data-status='doing'] .sbd-kanban-dot {
  background: var(--dsw-alias-brand-primary);
}
.sbd-kanban-column[data-status='done'] .sbd-kanban-dot {
  background: var(--dsw-alias-state-success-primary);
}
.sbd-kanban-head h2 {
  flex: 1;
  margin: 0;
  font-size: 13px;
  font-weight: 600;
  line-height: 19px;
}
.sbd-kanban-count {
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}
.sbd-column-empty {
  margin: 0;
  padding: 18px 4px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  text-align: center;
}
.sbd-task-card {
  margin-top: 8px;
  padding: 10px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 9px;
  background: var(--dsw-alias-bg-base);
}
.sbd-task-title {
  margin: 0 0 10px;
  font-size: 13px;
  line-height: 19px;
  overflow-wrap: anywhere;
}
.sbd-task-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.sbd-task-actions select {
  flex: 1;
  min-width: 0;
  height: 28px;
  padding: 0 6px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 7px;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 12px;
}
.sbd-page-note {
  margin: 18px 2px 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
}
.sbd-page-note[data-error='true'] {
  color: var(--dsw-alias-state-error-primary);
}
.sbd-metric-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 20px;
}
.sbd-metric {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
  padding: 14px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 13px;
  background: var(--dsw-alias-bg-layer-1);
}
.sbd-metric-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 9px;
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, transparent);
  color: var(--dsw-alias-brand-primary);
}
.sbd-metric-value {
  margin-top: 3px;
  font-size: 26px;
  font-weight: 600;
  line-height: 32px;
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;
}
.sbd-metric-label {
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
}
.sbd-insight-columns {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
  align-items: start;
  gap: 14px;
}
.sbd-panel {
  min-width: 0;
  padding: 16px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 14px;
  background: var(--dsw-alias-bg-layer-1);
}
.sbd-panel h2 {
  margin: 0 0 12px;
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
}
.sbd-panel-empty {
  margin: 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
}
.sbd-recent-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.sbd-recent-row {
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  min-height: 34px;
  padding: 5px 7px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.sbd-recent-dot {
  flex: none;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--dsw-alias-state-idle-primary);
}
.sbd-recent-dot[data-running='true'] {
  background: var(--dsw-alias-state-success-primary);
}
.sbd-recent-title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  font-size: 12px;
  line-height: 18px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.sbd-recent-time {
  flex: none;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
}
.sbd-bars {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.sbd-bar-row {
  display: flex;
  align-items: center;
  gap: 8px;
}
.sbd-bar-name {
  flex: none;
  width: 88px;
  overflow: hidden;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.sbd-bar-track {
  flex: 1;
  height: 8px;
  overflow: hidden;
  border-radius: 999px;
  background: var(--dsw-alias-bg-layer-2);
}
.sbd-bar-fill {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: var(--dsw-alias-brand-primary);
}
.sbd-bar-count {
  flex: none;
  width: 24px;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  text-align: right;
}
.sbd-card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 12px;
}
.sbd-info-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  min-width: 0;
  padding: 16px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 14px;
  background: var(--dsw-alias-bg-layer-1);
}
.sbd-info-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 11%, transparent);
  color: var(--dsw-alias-brand-primary);
}
.sbd-info-card h2 {
  margin: 2px 0 0;
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
}
.sbd-info-card code {
  max-width: 100%;
  padding: 2px 6px;
  border-radius: 5px;
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  overflow-wrap: anywhere;
}
.sbd-info-card .sbd-button {
  margin-top: 6px;
}
.sbd-basis {
  margin: 0 0 14px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
}
.sbd-skill-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.sbd-skill-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  padding: 14px 16px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 13px;
  background: var(--dsw-alias-bg-layer-1);
}
.sbd-skill-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.sbd-skill-head code {
  font-size: 13px;
  font-weight: 600;
}
.sbd-skill-card p {
  margin: 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 19px;
}
.sbd-skill-card .sbd-skill-when {
  opacity: 0.85;
}
.sbd-workflow-form {
  display: grid;
  gap: 12px;
  margin-bottom: 20px;
  padding: 16px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 14px;
  background: var(--dsw-alias-bg-layer-1);
}
.sbd-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.sbd-field label {
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  font-weight: 600;
  line-height: 18px;
}
.sbd-field input,
.sbd-field textarea {
  box-sizing: border-box;
  width: 100%;
  padding: 9px 11px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 9px;
  outline: none;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  resize: vertical;
}
.sbd-form-actions {
  display: flex;
  justify-content: flex-end;
}
.sbd-workflow-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.sbd-workflow-card {
  padding: 16px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 13px;
  background: var(--dsw-alias-bg-layer-1);
}
.sbd-workflow-head h2 {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
}
.sbd-workflow-prompt {
  margin: 8px 0 14px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 20px;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.sbd-workflow-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.sbd-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 28%, transparent);
  backdrop-filter: blur(2px);
}
.sbd-modal {
  display: flex;
  flex-direction: column;
  width: min(720px, 100%);
  max-height: min(84vh, 880px);
  overflow: hidden;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 18px;
  background: var(--dsw-alias-bg-overlay);
  color: var(--dsw-alias-label-primary);
  box-shadow: 0 24px 70px color-mix(in srgb, var(--dsw-alias-label-primary) 24%, transparent);
  outline: none;
}
.sbd-modal-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 20px 22px 16px;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
}
.sbd-modal-heading {
  display: flex;
  gap: 12px;
  min-width: 0;
}
.sbd-modal-icon {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent);
  color: var(--dsw-alias-brand-primary);
}
.sbd-modal-head h2 {
  margin: 0;
  font-size: 17px;
  font-weight: 600;
  line-height: 24px;
}
.sbd-modal-head p {
  max-width: 520px;
  margin: 4px 0 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
}
.sbd-modal-body {
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding: 14px 22px 18px;
  overscroll-behavior: contain;
}
.sbd-modal-section-label {
  margin: 2px 0 8px;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}
.sbd-custom-domain {
  margin-bottom: 10px;
  padding: 10px 12px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 12px;
  background: var(--dsw-alias-bg-layer-1);
}
.sbd-custom-domain[data-hidden='true'] {
  opacity: 0.64;
}
.sbd-custom-domain-head {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 32px;
}
.sbd-custom-index {
  flex: none;
  width: 20px;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}
.sbd-custom-domain-name {
  flex: 1;
  min-width: 0;
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
}
.sbd-custom-controls {
  display: flex;
  flex: none;
  align-items: center;
  gap: 4px;
}
.sbd-switch {
  position: relative;
  flex: none;
  width: 34px;
  height: 20px;
  padding: 2px;
  border: 0;
  border-radius: 999px;
  background: var(--dsw-alias-state-idle-primary);
  cursor: pointer;
  transition: background-color 150ms ease;
}
.sbd-switch[aria-checked='true'] {
  background: var(--dsw-alias-brand-primary);
}
.sbd-switch-knob {
  display: block;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--dsw-alias-bg-base);
  transition: transform 150ms ease;
}
.sbd-switch[aria-checked='true'] .sbd-switch-knob {
  transform: translateX(14px);
}
.sbd-custom-children {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin-top: 6px;
  padding-top: 6px;
  border-top: 1px solid var(--dsw-alias-border-l1);
}
.sbd-custom-child {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 30px;
  padding-left: 22px;
}
.sbd-custom-child-dot {
  flex: none;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--dsw-alias-label-secondary);
  opacity: 0.55;
}
.sbd-custom-child-name {
  flex: 1;
  min-width: 0;
  font-size: 13px;
  line-height: 18px;
}
.sbd-custom-child[data-hidden='true'] .sbd-custom-child-name {
  color: var(--dsw-alias-label-secondary);
  text-decoration: line-through;
}
.sbd-modal-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 22px;
  border-top: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-base);
}
.sbd-modal-note {
  max-width: 420px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
}
.sbd-modal-note[data-error='true'] {
  color: var(--dsw-alias-state-error-primary);
}
.sbd-modal-actions {
  display: flex;
  flex: none;
  flex-wrap: wrap;
  gap: 8px;
}
.sbd-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
.sbd-sidebar button:focus-visible,
.sbd-page button:focus-visible,
.sbd-page input:focus-visible,
.sbd-page textarea:focus-visible,
.sbd-page select:focus-visible,
.sbd-modal button:focus-visible,
.sbd-modal input:focus-visible,
.sbd-modal textarea:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 2px;
}
@media (hover: hover) {
  .sbd-customize-button:hover,
  .sbd-domain-chevron:hover,
  .sbd-child-button:hover,
  .sbd-domain-button:hover,
  .sbd-order-button:hover:not(:disabled),
  .sbd-icon-button:hover,
  .sbd-modal-close:hover,
  .sbd-recent-row:hover,
  .sbd-rail-button:hover {
    background: color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent);
    color: var(--dsw-alias-label-primary);
  }
  .sbd-entry-card:hover {
    transform: translateY(-2px);
    border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 38%, var(--dsw-alias-border-l1));
    box-shadow: 0 10px 26px color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent);
  }
  .sbd-entry-card:hover .sbd-entry-arrow {
    background: var(--dsw-alias-brand-primary);
    color: var(--dsw-alias-bg-base);
  }
  .sbd-chat-row:hover {
    transform: translateY(-1px);
    border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 34%, var(--dsw-alias-border-l1));
    box-shadow: 0 8px 22px color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent);
  }
  .sbd-button-primary:hover:not(:disabled) {
    filter: brightness(1.06);
  }
  .sbd-button-secondary:hover:not(:disabled) {
    background: var(--dsw-alias-bg-layer-2);
  }
  .sbd-switch:hover {
    filter: brightness(1.06);
  }
}
@media (max-width: 880px) {
  .sbd-insight-columns {
    grid-template-columns: 1fr;
  }
  .sbd-metric-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .sbd-domain-strip {
    flex-direction: column;
  }
  .sbd-domain-mark {
    flex-direction: row;
    align-items: center;
    width: 100%;
    min-height: 76px;
  }
}
@media (max-width: 720px) {
  .sbd-page-inner {
    padding-inline: 20px;
  }
  .sbd-kanban {
    grid-template-columns: 1fr;
  }
  .sbd-entry-grid {
    grid-template-columns: 1fr;
  }
  .sbd-modal-backdrop {
    padding: 12px;
  }
  .sbd-modal {
    max-height: calc(100vh - 24px);
  }
  .sbd-modal-head,
  .sbd-modal-body,
  .sbd-modal-foot {
    padding-inline: 16px;
  }
  .sbd-custom-child {
    padding-left: 0;
  }
  .sbd-custom-domain-head,
  .sbd-custom-child {
    flex-wrap: wrap;
  }
  .sbd-custom-controls {
    margin-left: auto;
  }
  .sbd-domain-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .sbd-stat {
    padding-left: 0;
    border-left: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .sbd-sidebar *,
  .sbd-page *,
  .sbd-modal * {
    transition: none !important;
    animation: none !important;
  }
}
div:has(> [data-slot='sidebar.session.action']) {
  display: none !important;
}
.sbd-sidebar:not(.sbd-sidebar-rail) {
  height: 100cqh;
  max-height: 100cqh;
  overflow: hidden;
  padding: 0 8px 10px;
}
.sbd-side-scroll {
  flex: 1;
  min-height: 0;
  overflow-x: hidden;
  overflow-y: auto;
  padding: 2px 0 8px;
  scrollbar-width: thin;
}
.sbd-domain-list {
  gap: 14px;
  padding: 2px 0 4px;
}
.sbd-domain {
  padding: 0;
  border-radius: 0;
}
.sbd-domain-button {
  display: block;
  width: 100%;
  padding: 4px 10px 5px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 12px;
  font-weight: 500;
  line-height: 18px;
  text-align: left;
  cursor: pointer;
}
.sbd-domain-button:hover {
  color: var(--dsw-alias-label-primary);
}
.sbd-domain[data-active='true'] .sbd-domain-button {
  background: transparent;
  color: var(--dsw-alias-brand-primary);
  font-weight: 600;
}
.sbd-children {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin: 0;
  padding: 0;
  border-left: 0;
}
.sbd-child-button {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  min-height: 36px;
  padding: 7px 10px;
  border: 1px solid transparent;
  border-radius: 10px;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  text-align: left;
  cursor: pointer;
  transition: background 140ms ease, border-color 140ms ease, color 140ms ease;
}
.sbd-child-button:hover {
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent);
}
.sbd-child-button[data-active='true'] {
  background: var(--dsw-alias-bg-layer-2);
  border-color: var(--dsw-alias-border-l2);
  color: var(--dsw-alias-label-primary);
  font-weight: 600;
}
.sbd-child-icon {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  color: var(--dsw-alias-label-secondary);
}
.sbd-child-button[data-active='true'] .sbd-child-icon {
  color: var(--dsw-alias-label-primary);
}
.sbd-conv-nav {
  display: flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
}
.sbd-conv-nav-button {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 30px;
  padding: 0 8px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
}
.sbd-conv-nav-button:hover {
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent);
  color: var(--dsw-alias-label-primary);
}

/* —— 自定义侧边栏：两级目录编辑器 —— */
.sbd-domain-button {
  display: flex;
  align-items: center;
  gap: 8px;
}
.sbd-domain-icon {
  flex: none;
  display: inline-flex;
  align-items: center;
  color: var(--dsw-alias-label-secondary);
}
.sbd-edit-hint {
  margin: 0 0 12px;
  padding: 8px 10px;
  border: 1px dashed var(--dsw-alias-border-l2);
  border-radius: 10px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
}
.sbd-custom-domain-head {
  flex-wrap: wrap;
}
.sbd-name-input {
  flex: 1 1 140px;
  min-width: 110px;
  height: 28px;
  padding: 0 8px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 8px;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  line-height: 26px;
}
.sbd-name-input:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 1px;
}
.sbd-name-input-sm {
  flex: 1 1 110px;
  min-width: 92px;
  height: 26px;
  font-size: 12px;
}
.sbd-icon-picker {
  display: flex;
  flex: none;
  gap: 2px;
  padding: 2px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 8px;
  background: var(--dsw-alias-bg-base);
}
.sbd-icon-choice {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  padding: 0;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
}
.sbd-icon-choice:hover {
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent);
  color: var(--dsw-alias-label-primary);
}
.sbd-icon-choice[data-active='true'] {
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, transparent);
  color: var(--dsw-alias-brand-primary);
}
.sbd-icon-button {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
}
.sbd-icon-button:hover:not(:disabled) {
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 12%, transparent);
  color: var(--dsw-alias-state-error-primary);
}
.sbd-icon-button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.sbd-target-select {
  flex: none;
  max-width: 180px;
  height: 26px;
  padding: 0 6px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 7px;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 12px;
}
.sbd-target-key {
  flex: 0 1 150px;
  min-width: 110px;
  height: 26px;
  padding: 0 7px;
  border: 1px dashed var(--dsw-alias-border-l2);
  border-radius: 7px;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 12px;
}
.sbd-source-tag {
  flex: none;
  padding: 1px 7px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent);
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  line-height: 16px;
  white-space: nowrap;
}
.sbd-source-tag[data-source='native'] {
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent);
  color: var(--dsw-alias-brand-primary);
}
.sbd-source-tag[data-source='empty'] {
  background: transparent;
  border: 1px dashed var(--dsw-alias-border-l2);
}
.sbd-custom-child {
  flex-wrap: wrap;
  padding-top: 2px;
  padding-bottom: 2px;
}
.sbd-custom-child[data-locked='true'] {
  opacity: 0.9;
}
.sbd-custom-empty {
  margin: 2px 0 4px 22px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
}
.sbd-add-child,
.sbd-add-domain {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  border: 1px dashed var(--dsw-alias-border-l2);
  border-radius: 8px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  cursor: pointer;
}
.sbd-add-child {
  height: 26px;
  margin: 4px 0 0 22px;
  padding: 0 9px;
  font-size: 12px;
}
.sbd-add-domain {
  width: 100%;
  height: 34px;
  margin-top: 2px;
  font-size: 13px;
}
.sbd-add-child:hover:not(:disabled),
.sbd-add-domain:hover:not(:disabled) {
  border-color: var(--dsw-alias-brand-primary);
  color: var(--dsw-alias-brand-primary);
}
.sbd-add-child:disabled,
.sbd-add-domain:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.sbd-validate {
  margin-top: 12px;
  padding: 9px 11px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 40%, transparent);
  border-radius: 10px;
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 8%, transparent);
  color: var(--dsw-alias-state-error-primary);
  font-size: 12px;
  line-height: 18px;
}
.sbd-validate strong {
  display: block;
  margin-bottom: 4px;
  font-weight: 600;
}
.sbd-validate ul {
  margin: 0;
  padding-left: 16px;
}
`;

    const inject = ['slots', 'locale', 'layout', 'uiWorkspace', 'remote', 'remote:agentPresets', 'remote:skills'];

    function apply(ctx) {
      const store = createConfigStore();
      ctx.effect(
        () => ctx.locale.register(NS, { zh, en, ja: en, es: en, fr: en, de: en, ru: en, pt: en }),
        'sidebar-domains: dictionaries',
      );
      ctx.effect(() => {
        const style = document.createElement('style');
        style.setAttribute('data-sidebar-domains-style', '');
        style.textContent = CSS;
        document.head.appendChild(style);
        return () => { style.remove(); };
      }, 'sidebar-domains: styles');

      const openTarget = (key) => {
        if (!key) {
          try {
            ctx.layout.selectPanel(OVERVIEW_KEY);
          } catch (error) {
            console.warn('[sidebar-domains] overview panel is unavailable', error);
          }
          return;
        }
        try {
          ctx.layout.selectPanel(key);
        } catch (error) {
          // 插件页没注册时 selectPanel 会抛错，这里退回当前域的概览页，避免整块侧栏点不动。
          console.warn(`[sidebar-domains] panel "${key}" is not registered`, error);
          try {
            ctx.layout.selectPanel(OVERVIEW_KEY);
          } catch (fallbackError) {
            console.warn('[sidebar-domains] overview panel is unavailable', fallbackError);
          }
        }
      };

      const closeDrawer = () => {
        if (typeof window === 'undefined') return;
        if (window.innerWidth >= 768) return;
        if (document.documentElement.hasAttribute('data-windows-titlebar')) return;
        ctx.layout.toggleSidebar();
      };

      // 先退出插件面板再开会话。selectPanel 会 abort 当前待进行的导航；若放在 startSession
      // 之后，它会把刚刚发起、还在 await 的这次会话导航一起取消，表现为「点新建对话没反应」。
      const startConversation = (options) => {
        try {
          ctx.layout.selectPanel(null);
        } catch (error) {
          console.warn('[sidebar-domains] the main panel could not be cleared', error);
        }
        try {
          if (options === undefined) ctx.uiWorkspace.startSession();
          else ctx.uiWorkspace.startSession(undefined, options);
        } catch (error) {
          console.warn('[sidebar-domains] a conversation could not be started', error);
        }
      };

      const openConversation = (sessionId) => {
        try {
          ctx.uiWorkspace.openSession(sessionId);
          ctx.layout.selectPanel(null);
        } catch (error) {
          console.warn('[sidebar-domains] a conversation could not be opened', error);
        }
      };

      const loadAgents = async () => {
        const remote = ctx.get('remote');
        if (!remote || !remote.agentPresets || typeof remote.agentPresets.list !== 'function') {
          throw new Error('agent presets remote is unavailable');
        }
        const result = await remote.agentPresets.list();
        if (!result || result.ok !== true) {
          throw new Error(result && result.error && result.error.message ? result.error.message : 'agent presets list failed');
        }
        const presets = result.value && Array.isArray(result.value.presets) ? result.value.presets : [];
        return presets
          .filter(preset => preset && !preset.broken)
          .map(preset => ({ id: preset.id, name: preset.name || preset.id }));
      };

      const loadSkills = async (sessionId, signal) => {
        const remote = ctx.get('remote');
        if (!remote || !remote.skills || typeof remote.skills.list !== 'function') {
          throw new Error('skills remote is unavailable');
        }
        const result = await remote.skills.list({ sessionId }, signal);
        if (!result || result.ok !== true) {
          throw new Error(result && result.error && result.error.message ? result.error.message : 'skills list failed');
        }
        return result.value && Array.isArray(result.value.skills) ? result.value.skills : [];
      };

      const sidebarInject = {
        store,
        openTarget,
        closeDrawer,
        startConversation,
      };

      ctx.slots.inject('sidebar.workspaces', () => ctx.slots.register({
        name: 'sidebar.workspaces',
        priority: -10,
        locale: NS,
        inject: () => sidebarInject,
      }, DomainSidebar));

      ctx.slots.inject('shell.overlay', () => ctx.slots.register({
        name: 'shell.overlay',
        id: 'sidebar-domains.customize',
        locale: NS,
        inject: () => ({ store }),
      }, CustomizeOverlay));

      ctx.slots.inject('conversation.header.leading', () => ctx.slots.register({
        name: 'conversation.header.leading',
        priority: -10,
        locale: NS,
        inject: () => ({
          startConversation,
          openHistory: () => { openTarget('domains.chat'); },
        }),
      }, ConversationHeaderNav));

      const registerPage = (key, Component, pageInject) => {
        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key,
          locale: NS,
          inject: () => pageInject,
        }, Component));
      };

      // 所有一级目录共用同一个概览面板 key，具体展示哪个域由 store.activeDomain 决定；
      // 这样用户新建目录不需要预先注册一个 slot key。
      registerPage(OVERVIEW_KEY, DomainOverviewPage, {
        store,
        openTarget,
        startConversation,
      });
      registerPage('domains.chat', ChatPage, { openConversation, startConversation });
      registerPage('domains.tasks', TasksPage, {});
      registerPage('domains.insights', InsightsPage, {
        openChat: () => { openTarget('domains.chat'); },
        openConversation,
        startConversation,
      });
      registerPage('domains.agents', AgentsPage, { loadAgents, startConversation });
      registerPage('domains.skills', SkillsPage, { loadSkills, startConversation });
      registerPage('domains.workflows', WorkflowsPage, { startConversation });
    }

    return { inject, apply };
  },
});
