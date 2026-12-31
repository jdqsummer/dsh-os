window.__ModuleLoader__.load({
  id: '@local/dsh-skill-library',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useCallback, useEffect, useMemo, useRef, useState } = React;

    const NS = 'skillLibrary';
    const API = '/api/skill-library';
    const PAGE_KEY = 'domains.skills';

    /**
     * Dictionaries for the `skillLibrary` namespace. The client ships as one file, so the copy
     * lives here; `ctx.locale.register` publishes it and every render reads the `t` seat below.
     */
    const DICT = {
      zh: {
        'page.title': '能力资产',
        'page.hint': '技能与 MCP 都从这里进：技能引用即可，MCP 连接一处登记、处处可用。',
        'tab.skills': '技能',
        'tab.mcp': 'MCP',
        'common.refresh': '刷新',
        'common.import': '导入技能',
        'common.create': '创建技能',
        'common.close': '关闭',
        'common.cancel': '取消',
        'common.save': '保存',
        'common.delete': '删除',
        'common.edit': '编辑',
        'common.loading': '正在读取…',
        'common.retry': '重试',
        'common.open': '打开',
        'common.copy': '复制到自定义目录',
        'common.optional': '可选',
        'filter.all': '全部',
        'filter.platform': '自定义技能',
        'filter.builtin': '原生技能',
        'filter.statusAll': '全部状态',
        'filter.statusDraft': '草稿',
        'filter.statusPublished': '已发布',
        'search.ph': '搜索技能名称或描述',
        'view.card': '卡片视图',
        'view.list': '列表视图',
        'list.empty': '技能库还没有技能',
        'list.emptyHint': '把技能放在 {dir}（<name>/SKILL.md），或点「创建技能」。',
        'list.filtered': '没有符合条件的技能',
        'list.filteredHint': '换个关键词，或把筛选调回「全部」。',
        'list.failed': '技能库读取失败',
        'badge.builtin': '原生技能',
        'badge.platform': '自定义技能',
        'badge.readonly': '只读',
        'badge.draft': '草稿',
        'badge.published': '已发布',
        'stat.all': '{n} 个技能',
        'stat.builtin': '原生 {n}',
        'stat.platform': '自定义 {n}',
        'stat.plugin': '插件注册 {n}',
        'stat.mcp': 'MCP {n}',
        'stat.mcpSplit': '自定义 {custom} · 内置 {builtin}',
        'connector.title': '插件注册技能',
        'connector.desc': '已就绪 {n} 个：{names}。这些技能由插件在运行时注册，文件不在自定义目录里，也不会被复制进技能集；飞书、钉钉、企业微信、腾讯会议这类连接器的入口技能属于这一类。',
        'connector.empty': '当前没有插件注册的技能。装好飞书、钉钉、企业微信、腾讯会议这类连接器后，它们的入口技能会在这里列出；安装、授权与卸载都在插件页。',
        'connector.action': '去插件页',
        'origin.user': '自定义目录',
        'origin.filesystem': '内置',
        'origin.office': 'Office 插件',
        'origin.connector': '{name} 插件',
        'card.agents': '被 {n} 个智能体引用',
        'card.resources': '{n} 个资源文件',
        'foot.dir': '自定义技能目录：{dir}',
        'foot.builtin': '原生目录 {n} 个',
        'field.name': '名称',
        'field.namePh': '例如 ips-rule-review',
        'field.nameHint': '小写字母、数字和单个短横线，例如 ips-rule-review；保存后名称固定。',
        'field.description': '描述',
        'field.descriptionPh': '例如：审查 IPS 规则变更，判断误报与性能风险',
        'field.descriptionHint': '说明何时使用、能做什么。DSH 先展示此描述，匹配后按需加载完整内容。',
        'field.group': '分组',
        'field.groupPh': '例如 网络安全',
        'field.tags': '标签（逗号分隔）',
        'field.tagsPh': '例如 ids, soc, tuning',
        'edit.create': '创建技能',
        'edit.edit': '编辑技能：{name}',
        'edit.read': '查看技能：{name}',
        'edit.content': '技能内容',
        'edit.files': '资源文件',
        'edit.versions': '版本记录',
        'edit.agents': '关联智能体',
        'edit.contentPh': '用 Markdown 编写流程、输入、产物和核验要求；相对路径指向技能包的 references、scripts、assets。',
        'edit.markdown': 'Markdown',
        'edit.preview': '预览',
        'edit.previewEmpty': '内容还没有写。',
        'edit.draft': '未发布',
        'edit.published': '已发布 {version}',
        'edit.shipped': '随安装包提供',
        'edit.saveDraft': '保存草稿',
        'edit.publish': '发布新版本',
        'edit.dirty': '有未保存的修改',
        'edit.deleteConfirm': '删除技能 {name}？技能包目录会被整个移除，无法恢复。',
        'edit.readonlyHint': '原生技能随安装包提供，只读；要改就先复制到自定义目录。',
        'files.empty': '还没有资源文件。',
        'files.add': '新增文件',
        'files.pathPh': 'references/rule-spec.md',
        'files.remove': '移除',
        'files.hint': '保存后写入技能包目录，路径只能是 references、scripts、assets 之下。',
        'versions.empty': '还没有版本，发布一次会生成 v1。',
        'versions.colVersion': '版本',
        'versions.colAt': '时间',
        'versions.colNote': '备注',
        'versions.draft': '当前是草稿，尚未发布。',
        'agents.empty': '还没有智能体引用这个技能。',
        'agents.hint': '智能体在「技能与工具」里勾选这个技能后，就会出现在这里。',
        'mcp.refresh': '刷新',
        'mcp.add': '新增服务器',
        'mcp.edit': '编辑',
        'mcp.enabled': '已启用',
        'mcp.disabled': '未启用',
        'mcp.empty': '还没有 MCP 服务器',
        'mcp.emptyHint': '点「新增服务器」登记一个 stdio 命令或 Streamable HTTP 端点，登记后所有智能体都能引用。',
        'mcp.groupCustom': '自定义 MCP',
        'mcp.groupBuiltin': '内置 MCP',
        'mcp.customEmpty': '还没有自定义 MCP 服务器',
        'mcp.customEmptyHint': '点「新增服务器」登记一个 stdio 命令或 Streamable HTTP 端点，保存后写进 profile 配置，所有智能体都能引用。',
        'mcp.builtinEmpty': '当前没有插件注册的内置 MCP 服务器',
        'mcp.builtinEmptyHint': '插件通过 ctx.mcpManager.register() 注册的托管 MCP 服务会出现在这里，例如 Notion、Linear、腾讯文档这类走 OAuth 的连接器。',
        'mcp.builtinNote': '内置 MCP 由插件注册、随插件启停，配置与授权都在插件页；这里不逐条列出。',
        'mcp.builtinEntryTitle': '内置 MCP 由连接器插件提供',
        'mcp.builtinEntryDesc': '已登记 {n} 个内置服务：{names}。授权、启停、账号都在插件页的「连接器」分组里完成。',
        'mcp.builtinEntryEmpty': '本机还没有插件注册内置 MCP。到插件页的「连接器」分组安装 Notion、腾讯文档这类连接器并完成授权即可。',
        'mcp.builtinEntryAction': '去插件页配置',
        'mcp.builtinReadonly': '内置 MCP 由插件注册，不能在这里修改或删除；要停用请到插件页操作。',
        'mcp.failed': 'MCP 列表读取失败',
        'mcp.stdio': '本地进程（stdio）',
        'mcp.http': '远程服务（Streamable HTTP）',
        'mcp.titleCreate': '新增 MCP 服务器',
        'mcp.titleEdit': '编辑 MCP 服务器：{name}',
        'mcp.titleView': 'MCP 服务器：{name}',
        'mcp.fieldName': '服务器名称',
        'mcp.nameHint': '使用 1-32 位英文字母、数字、下划线或连字符；名称决定工具命名空间。',
        'mcp.transport': '连接方式',
        'mcp.command': '启动命令',
        'mcp.cwd': '工作目录（可选）',
        'mcp.args': '启动参数（JSON 字符串数组）',
        'mcp.env': '环境变量（JSON 对象）',
        'mcp.timeout': '工具调用超时（毫秒）',
        'mcp.url': '服务地址',
        'mcp.readonlyHint': '当前环境没有配置服务，这里只能查看。',
        'mcp.deleteConfirm': '删除 {name}？会立刻从 profile 配置里移除。',
        'mcp.statusReady': '已连接',
        'mcp.statusConnecting': '连接中',
        'mcp.statusFailed': '连接失败',
        'mcp.statusDisabled': '已停用',
        'mcp.statusUnknown': '未探测',
        'import.title': '导入技能',
        'import.path': '技能来源目录',
        'import.pathPh': '例如 D:\\skills\\ips-rule-review',
        'import.hint': '填一个含 SKILL.md 的目录，或一个 .md 文件；会复制进自定义技能目录，同名时自动加序号。',
        'import.do': '导入',
        'toast.saved': '已保存 · {time}',
        'toast.published': '已发布 {version}',
        'toast.deleted': '已删除',
        'toast.copied': '已复制为 {id}',
        'toast.imported': '已导入为 {id}',
        'toast.failed': '失败：{message}',
        'error.skillId': '名称只能用小写字母、数字和单个短横线，并以字母开头',
        'error.skillDesc': '描述不能为空，DSH 靠它决定何时加载这个技能',
        'error.skillIdTaken': '这个名称已经被占用，换一个',
        'error.builtinReadonly': '原生技能只读，先复制到自定义目录再改',
        'error.skillNotFound': '找不到这个技能，刷新一次列表',
        'error.skillWrite': '写入技能包失败：{message}',
        'error.importMissing': '这个路径下没有 SKILL.md',
        'error.mcpName': '服务器名称用 1-32 位英文字母、数字、下划线或连字符',
        'error.mcpUrl': '远程服务需要填写服务地址',
        'error.mcpCommand': '本地进程需要填写启动命令',
        'error.mcpWrite': '写入 MCP 配置失败：{message}',
        'error.mcpBuiltin': '内置 MCP 由插件注册，不能在这里修改或删除',
        'error.mcpArgs': '启动参数必须是 JSON 字符串数组',
        'error.mcpEnv': '环境变量必须是 JSON 对象',
        'error.settingsUnavailable': '当前环境没有配置服务，MCP 只能查看',
        'error.bodyTooLarge': '请求体过大',
        'error.bodyNotJson': '请求体不是合法 JSON',
        'error.onlyGet': '这个接口只支持 GET',
        'error.onlyPost': '这个接口只支持 POST',
        'error.missingId': '缺参数',
        'error.unknownRoute': '未知接口：{route}',
        'error.internal': '内部错误：{message}',
        'error.nonJson': '服务返回了非 JSON 内容',
        'empty.title': '技能库',
      },
      en: {
        'page.title': 'Capability assets',
        'page.hint': 'Skills and MCP start here: skills are referenced, MCP is registered once and visible everywhere.',
        'tab.skills': 'Skills',
        'tab.mcp': 'MCP',
        'common.refresh': 'Refresh',
        'common.import': 'Import skill',
        'common.create': 'Create skill',
        'common.close': 'Close',
        'common.cancel': 'Cancel',
        'common.save': 'Save',
        'common.delete': 'Delete',
        'common.edit': 'Edit',
        'common.loading': 'Loading…',
        'common.retry': 'Retry',
        'common.open': 'Open',
        'common.copy': 'Copy to custom directory',
        'common.optional': 'optional',
        'filter.all': 'All',
        'filter.platform': 'Custom skills',
        'filter.builtin': 'Built-in skills',
        'filter.statusAll': 'All statuses',
        'filter.statusDraft': 'Draft',
        'filter.statusPublished': 'Published',
        'search.ph': 'Search skill name or description',
        'view.card': 'Card view',
        'view.list': 'List view',
        'list.empty': 'The skill library has no skills yet',
        'list.emptyHint': 'Put skills under {dir} (<name>/SKILL.md), or use Create skill.',
        'list.filtered': 'No skill matches these filters',
        'list.filteredHint': 'Change the keyword, or reset the filters to All.',
        'list.failed': 'The skill library could not be loaded',
        'badge.builtin': 'Built-in',
        'badge.platform': 'Custom',
        'badge.readonly': 'Read-only',
        'badge.draft': 'Draft',
        'badge.published': 'Published',
        'stat.all': '{n} skills',
        'stat.builtin': 'built-in {n}',
        'stat.platform': 'custom {n}',
        'stat.plugin': 'plugin-registered {n}',
        'stat.mcp': 'MCP {n}',
        'stat.mcpSplit': 'custom {custom} · built-in {builtin}',
        'connector.title': 'Plugin-registered skills',
        'connector.desc': '{n} ready: {names}. These skills are registered by plugins at runtime; their files never enter the custom directory or a skill pack. The entry skills of connectors such as Feishu, DingTalk, WeCom and Tencent Meeting belong here.',
        'connector.empty': 'No plugin has registered a skill right now. Install a connector such as Feishu, DingTalk, WeCom or Tencent Meeting and its entry skill is listed here; install, authorize and remove it on the Plugins page.',
        'connector.action': 'Open the Plugins page',
        'origin.user': 'Custom dir',
        'origin.filesystem': 'Bundled',
        'origin.office': 'Office plugin',
        'origin.connector': '{name} plugin',
        'card.agents': 'used by {n} agents',
        'card.resources': '{n} resource files',
        'foot.dir': 'Custom skill directory: {dir}',
        'foot.builtin': '{n} built-in roots',
        'field.name': 'Name',
        'field.namePh': 'e.g. ips-rule-review',
        'field.nameHint': 'Lowercase letters, digits and single hyphens, e.g. ips-rule-review; the name is fixed after saving.',
        'field.description': 'Description',
        'field.descriptionPh': 'e.g. review IPS rule changes for false positives and performance risk',
        'field.descriptionHint': 'Say when to use it and what it does. DSH shows this first and loads the full content only when it matches.',
        'field.group': 'Group',
        'field.groupPh': 'e.g. Network security',
        'field.tags': 'Tags (comma separated)',
        'field.tagsPh': 'e.g. ids, soc, tuning',
        'edit.create': 'Create skill',
        'edit.edit': 'Edit skill: {name}',
        'edit.read': 'View skill: {name}',
        'edit.content': 'Skill content',
        'edit.files': 'Resources',
        'edit.versions': 'Version history',
        'edit.agents': 'Related agents',
        'edit.contentPh': 'Write the flow, inputs, outputs and checks in Markdown; relative paths point at the package\'s references, scripts and assets.',
        'edit.markdown': 'Markdown',
        'edit.preview': 'Preview',
        'edit.previewEmpty': 'Nothing written yet.',
        'edit.draft': 'Not published',
        'edit.published': 'Published {version}',
        'edit.shipped': 'Ships with the installation',
        'edit.saveDraft': 'Save draft',
        'edit.publish': 'Publish new version',
        'edit.dirty': 'Unsaved changes',
        'edit.deleteConfirm': 'Delete skill {name}? The whole package directory is removed and cannot be restored.',
        'edit.readonlyHint': 'Built-in skills ship with the installation and are read-only; copy one to the custom directory to change it.',
        'files.empty': 'No resource files yet.',
        'files.add': 'New file',
        'files.pathPh': 'references/rule-spec.md',
        'files.remove': 'Remove',
        'files.hint': 'Written into the skill package on save; paths must stay inside references, scripts or assets.',
        'versions.empty': 'No versions yet; publishing once creates v1.',
        'versions.colVersion': 'Version',
        'versions.colAt': 'Time',
        'versions.colNote': 'Note',
        'versions.draft': 'This skill is a draft and has not been published.',
        'agents.empty': 'No agent references this skill yet.',
        'agents.hint': 'An agent shows up here once it checks this skill in Skills and tools.',
        'mcp.refresh': 'Refresh',
        'mcp.add': 'New server',
        'mcp.edit': 'Edit',
        'mcp.enabled': 'Enabled',
        'mcp.disabled': 'Disabled',
        'mcp.empty': 'No MCP server yet',
        'mcp.emptyHint': 'Use New server to register a stdio command or a Streamable HTTP endpoint; every agent can then reference it.',
        'mcp.groupCustom': 'Custom MCP',
        'mcp.groupBuiltin': 'Built-in MCP',
        'mcp.customEmpty': 'No custom MCP server yet',
        'mcp.customEmptyHint': 'Use New server to register a stdio command or a Streamable HTTP endpoint; it is written to the profile configuration and every agent can reference it.',
        'mcp.builtinEmpty': 'No built-in MCP server registered by a plugin',
        'mcp.builtinEmptyHint': 'Hosted MCP servers that plugins register through ctx.mcpManager.register() show up here, for example OAuth-based connectors such as Notion, Linear and Tencent Docs.',
        'mcp.builtinNote': 'Built-in MCP services are registered by plugins and follow the plugin lifetime; configuration and authorization live on the Plugins page, so they are not listed here.',
        'mcp.builtinEntryTitle': 'Built-in MCP comes from connector plugins',
        'mcp.builtinEntryDesc': '{n} built-in services registered: {names}. Authorization, enablement and accounts are handled in the Connectors group on the Plugins page.',
        'mcp.builtinEntryEmpty': 'No plugin has registered a built-in MCP server on this machine. Install a connector such as Notion or Tencent Docs from the Connectors group on the Plugins page and authorize it there.',
        'mcp.builtinEntryAction': 'Open the Plugins page',
        'mcp.builtinReadonly': 'Built-in MCP is registered by a plugin and cannot be changed or deleted here; disable it from the plugin page.',
        'mcp.failed': 'The MCP list could not be loaded',
        'mcp.stdio': 'Local process (stdio)',
        'mcp.http': 'Remote service (Streamable HTTP)',
        'mcp.titleCreate': 'New MCP server',
        'mcp.titleEdit': 'Edit MCP server: {name}',
        'mcp.titleView': 'MCP server: {name}',
        'mcp.fieldName': 'Server name',
        'mcp.nameHint': 'Use 1-32 letters, digits, underscores or hyphens; the name decides the tool namespace.',
        'mcp.transport': 'Transport',
        'mcp.command': 'Command',
        'mcp.cwd': 'Working directory (optional)',
        'mcp.args': 'Arguments (JSON string array)',
        'mcp.env': 'Environment (JSON object)',
        'mcp.timeout': 'Tool call timeout (ms)',
        'mcp.url': 'Endpoint',
        'mcp.readonlyHint': 'This environment has no settings service, so MCP is read-only here.',
        'mcp.deleteConfirm': 'Delete {name}? It is removed from the profile configuration immediately.',
        'mcp.statusReady': 'Connected',
        'mcp.statusConnecting': 'Connecting',
        'mcp.statusFailed': 'Failed',
        'mcp.statusDisabled': 'Disabled',
        'mcp.statusUnknown': 'Not probed',
        'import.title': 'Import skill',
        'import.path': 'Source directory',
        'import.pathPh': 'e.g. D:\\skills\\ips-rule-review',
        'import.hint': 'A directory containing SKILL.md, or a single .md file; it is copied into the custom skill directory and renamed when the name is taken.',
        'import.do': 'Import',
        'toast.saved': 'Saved · {time}',
        'toast.published': 'Published {version}',
        'toast.deleted': 'Deleted',
        'toast.copied': 'Copied as {id}',
        'toast.imported': 'Imported as {id}',
        'toast.failed': 'Failed: {message}',
        'error.skillId': 'The name may only use lowercase letters, digits and single hyphens, and must start with a letter',
        'error.skillDesc': 'The description is required: DSH uses it to decide when to load the skill',
        'error.skillIdTaken': 'That name is taken; pick another',
        'error.builtinReadonly': 'Built-in skills are read-only; copy one to the custom directory first',
        'error.skillNotFound': 'This skill no longer exists; refresh the list',
        'error.skillWrite': 'Writing the skill package failed: {message}',
        'error.importMissing': 'No SKILL.md under that path',
        'error.mcpName': 'Use 1-32 letters, digits, underscores or hyphens for the server name',
        'error.mcpUrl': 'A remote service needs an endpoint',
        'error.mcpCommand': 'A local process needs a command',
        'error.mcpWrite': 'Writing the MCP configuration failed: {message}',
        'error.mcpBuiltin': 'Built-in MCP is registered by a plugin and cannot be changed or deleted here',
        'error.mcpArgs': 'Arguments must be a JSON string array',
        'error.mcpEnv': 'Environment must be a JSON object',
        'error.settingsUnavailable': 'This environment has no settings service, so MCP is read-only',
        'error.bodyTooLarge': 'The request body is too large',
        'error.bodyNotJson': 'The request body is not valid JSON',
        'error.onlyGet': 'This endpoint only accepts GET',
        'error.onlyPost': 'This endpoint only accepts POST',
        'error.missingId': 'A parameter is missing',
        'error.unknownRoute': 'Unknown endpoint: {route}',
        'error.internal': 'Internal error: {message}',
        'error.nonJson': 'The service returned non-JSON content',
        'empty.title': 'Skill library',
      },
    };

    /** Translate seat: rebound to the framework `t` of the rendered page. */
    let t = (key) => key;

    /* ───────────── api ───────────── */

    async function request(path, init) {
      const response = await fetch(`${API}${path}`, {
        headers: { accept: 'application/json', ...(init && init.body ? { 'content-type': 'application/json' } : {}) },
        credentials: 'same-origin',
        ...init,
      });
      const payload = await response.json().catch(() => ({ ok: false, error: 'error.nonJson' }));
      // The host answers failures with dictionary keys; translate once here so every caller
      // can render `payload.error` as-is.
      if (payload && typeof payload.error === 'string' && /^error\./.test(payload.error)) {
        payload.error = t(payload.error, payload.params);
      }
      return payload;
    }

    const api = {
      state: () => request('/state'),
      skill: id => request(`/skill?id=${encodeURIComponent(id)}`),
      save: (skill) => request('/skill/save', { method: 'POST', body: JSON.stringify({ skill }) }),
      remove: id => request('/skill/delete', { method: 'POST', body: JSON.stringify({ id }) }),
      copy: id => request('/skill/copy', { method: 'POST', body: JSON.stringify({ id }) }),
      importSkill: p => request('/skill/import', { method: 'POST', body: JSON.stringify({ path: p }) }),
      saveMcp: server => request('/mcp/save', { method: 'POST', body: JSON.stringify({ server }) }),
      removeMcp: name => request('/mcp/delete', { method: 'POST', body: JSON.stringify({ name }) }),
    };

    /* ───────────── icons ───────────── */

    const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' };

    function Icon({ name, size = 16 }) {
      const paths = {
        book: h('g', stroke, [
          h('path', { key: 'a', d: 'M3 4.5A1.5 1.5 0 0 1 4.5 3H9v14H4.5A1.5 1.5 0 0 0 3 18.5z' }),
          h('path', { key: 'b', d: 'M13 3h4.5A1.5 1.5 0 0 1 19 4.5v14a1.5 1.5 0 0 0-1.5-1.5H13z' }),
          h('path', { key: 'c', d: 'M11 3v14' }),
        ]),
        assets: h('g', stroke, [
          h('rect', { key: 'a', x: 3, y: 3, width: 6.5, height: 6.5, rx: 1.6 }),
          h('rect', { key: 'b', x: 3, y: 12.5, width: 6.5, height: 6.5, rx: 1.6 }),
          h('rect', { key: 'c', x: 12.5, y: 3, width: 6.5, height: 6.5, rx: 1.6 }),
          h('path', { key: 'd', d: 'M15.7 12.6v6.2M12.6 15.7h6.2' }),
        ]),
        chain: h('g', stroke, [
          h('path', { key: 'a', d: 'M9.5 12.5 14.5 7.5' }),
          h('path', { key: 'b', d: 'M11.2 6.4l1.6-1.6a3.4 3.4 0 0 1 4.8 4.8l-1.6 1.6' }),
          h('path', { key: 'c', d: 'M8.8 11.6 7.2 13.2a3.4 3.4 0 0 0 4.8 4.8l1.6-1.6' }),
        ]),
        globe: h('g', stroke, [
          h('circle', { key: 'a', cx: 11, cy: 11, r: 7.5 }),
          h('path', { key: 'b', d: 'M3.5 11h15' }),
          h('path', { key: 'c', d: 'M11 3.5c2.2 2.4 3.3 4.9 3.3 7.5S13.2 16.1 11 18.5c-2.2-2.4-3.3-4.9-3.3-7.5S8.8 5.9 11 3.5z' }),
        ]),
        search: h('g', stroke, [
          h('circle', { key: 'a', cx: 9.2, cy: 9.2, r: 5.6 }),
          h('path', { key: 'b', d: 'M13.4 13.4 18 18' }),
        ]),
        refresh: h('g', stroke, [
          h('path', { key: 'a', d: 'M17 9a6.2 6.2 0 1 0-.6 4.4' }),
          h('path', { key: 'b', d: 'M17.4 4.4V9h-4.6' }),
        ]),
        download: h('g', stroke, [
          h('path', { key: 'a', d: 'M11 3.5v9' }),
          h('path', { key: 'b', d: 'M7.2 9.2 11 13l3.8-3.8' }),
          h('path', { key: 'c', d: 'M4 15.6v1.4a1.5 1.5 0 0 0 1.5 1.5h11a1.5 1.5 0 0 0 1.5-1.5v-1.4' }),
        ]),
        plus: h('g', stroke, [h('path', { key: 'a', d: 'M11 4.5v13M4.5 11h13' })]),
        lock: h('g', stroke, [
          h('rect', { key: 'a', x: 4.8, y: 9.4, width: 12.4, height: 8.2, rx: 2 }),
          h('path', { key: 'b', d: 'M7.6 9.4V7.2a3.4 3.4 0 0 1 6.8 0v2.2' }),
        ]),
        grid: h('g', stroke, [
          h('rect', { key: 'a', x: 3.6, y: 3.6, width: 6, height: 6, rx: 1.4 }),
          h('rect', { key: 'b', x: 12.4, y: 3.6, width: 6, height: 6, rx: 1.4 }),
          h('rect', { key: 'c', x: 3.6, y: 12.4, width: 6, height: 6, rx: 1.4 }),
          h('rect', { key: 'd', x: 12.4, y: 12.4, width: 6, height: 6, rx: 1.4 }),
        ]),
        rows: h('g', stroke, [
          h('path', { key: 'a', d: 'M3.6 6h14.8M3.6 11h14.8M3.6 16h14.8' }),
        ]),
        pen: h('g', stroke, [
          h('path', { key: 'a', d: 'M13.4 4.6l3 3-8.2 8.2H5.2v-3z' }),
          h('path', { key: 'b', d: 'M4 19h14' }),
        ]),
        trash: h('g', stroke, [
          h('path', { key: 'a', d: 'M4.5 6.5h13' }),
          h('path', { key: 'b', d: 'M8.5 6.5V4.8h5v1.7' }),
          h('path', { key: 'c', d: 'M6.6 6.5 7.4 18h7.2l.8-11.5' }),
        ]),
        close: h('g', stroke, [h('path', { key: 'a', d: 'M5.5 5.5l11 11M16.5 5.5l-11 11' })]),
        arrow: h('g', stroke, [h('path', { key: 'a', d: 'M4.5 11h13M13 6.5l4.5 4.5-4.5 4.5' })]),
      }[name];
      return h('svg', {
        width: size, height: size, viewBox: '0 0 22 22', 'aria-hidden': true, focusable: 'false',
      }, paths || null);
    }

    /* ───────────── small pieces ───────────── */

    function Field({ label, hint, children, action }) {
      return h(
        'div',
        { className: 'sl-field' },
        h(
          'div',
          { className: 'sl-label' },
          h('span', null, label),
          action ? h('span', { className: 'sl-label-action' }, action) : null,
        ),
        children,
        hint ? h('div', { className: 'sl-hint' }, hint) : null,
      );
    }

    function Badge({ kind, children }) {
      return h('span', { className: 'sl-badge', 'data-kind': kind }, children);
    }

    /** origin → 用户可读的来源标签，避免把内部根名（user-dsh / connector:xxx）直接抛给用户。 */
    function originLabel(origin) {
      const raw = String(origin || 'filesystem');
      if (raw === 'user-dsh') return t('origin.user');
      if (raw === 'filesystem') return t('origin.filesystem');
      if (raw === 'dsh-office') return t('origin.office');
      if (raw.startsWith('connector:')) return t('origin.connector', { name: raw.slice('connector:'.length) });
      return raw;
    }

    function StatusNote({ scope }) {
      if (scope === 'builtin') return h('span', { className: 'sl-lock' }, h(Icon, { name: 'lock', size: 13 }), t('badge.readonly'));
      return null;
    }

    /* ───────────── skill card ───────────── */

    function SourceTag({ row }) {
      return h('div', { className: 'sl-card-source' }, originLabel(row.origin));
    }

    function SkillCard({ row, onOpen }) {
      const builtin = row.source === 'builtin';
      return h(
        'article',
        {
          className: 'sl-card',
          role: 'button',
          tabIndex: 0,
          onClick: () => onOpen(row.id),
          onKeyDown: (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onOpen(row.id); } },
        },
        h(
          'div',
          { className: 'sl-card-top' },
          h('span', { className: 'sl-card-icon' }, h(Icon, { name: 'book', size: 17 })),
          h('span', { className: 'sl-card-name' }, row.name || row.id),
          h(Badge, { kind: builtin ? 'builtin' : 'platform' }, builtin ? t('badge.builtin') : t('badge.platform')),
        ),
        h('p', { className: 'sl-card-desc' }, row.description || t('edit.previewEmpty')),
        h(
          'div',
          { className: 'sl-card-meta' },
          h(SourceTag, { row }),
          row.group ? h('span', { className: 'sl-card-group' }, row.group) : null,
        ),
        h('div', { className: 'sl-card-divider' }),
        h(
          'div',
          { className: 'sl-card-foot' },
          row.editable === false
            ? h('span', { className: 'sl-lock' }, h(Icon, { name: 'lock', size: 13 }), t('badge.readonly'))
            : h('span', { className: 'sl-lock' }, row.status === 'published' ? t('badge.published') : t('badge.draft')),
          h('span', { className: 'sl-card-grow' }),
          row.agents.length > 0 ? h('span', { className: 'sl-card-count' }, t('card.agents', { n: row.agents.length })) : null,
          h('span', { className: 'sl-foot-icon' }, h(Icon, { name: 'arrow', size: 15 })),
        ),
      );
    }

    function SkillRow({ row, onOpen }) {
      const builtin = row.source === 'builtin';
      return h(
        'div',
        {
          className: 'sl-row',
          role: 'button',
          tabIndex: 0,
          onClick: () => onOpen(row.id),
          onKeyDown: (event) => { if (event.key === 'Enter') { event.preventDefault(); onOpen(row.id); } },
        },
        h('span', { className: 'sl-card-icon sl-row-icon' }, h(Icon, { name: 'book', size: 15 })),
        h('span', { className: 'sl-row-name' }, row.name || row.id),
        h('span', { className: 'sl-row-desc' }, row.description || t('edit.previewEmpty')),
        h('span', { className: 'sl-row-source' }, originLabel(row.origin)),
        h(Badge, { kind: builtin ? 'builtin' : 'platform' }, builtin ? t('badge.builtin') : t('badge.platform')),
      );
    }

    /* ───────────── skill drawer ───────────── */

    const EMPTY_SKILL = {
      id: '', name: '', description: '', group: '', tags: '', body: '', files: [], source: 'platform',
      editable: true, status: 'draft', version: '', resources: [], agents: [], history: { versions: [] },
    };

    function SkillDrawer({ id, mode, onClose, onSaved }) {
      // `mode`: 'create' | 'edit' | 'view'
      const [draft, setDraft] = useState(EMPTY_SKILL);
      const [phase, setPhase] = useState(mode === 'create' ? 'ready' : 'loading');
      const [tab, setTab] = useState('content');
      const [preview, setPreview] = useState(false);
      const [error, setError] = useState('');
      const [busy, setBusy] = useState(false);
      const [dirty, setDirty] = useState(false);
      const originalId = useRef('');

      useEffect(() => {
        if (mode === 'create' || !id) return undefined;
        let cancelled = false;
        setPhase('loading');
        api.skill(id).then((payload) => {
          if (cancelled) return;
          if (!payload || payload.ok === false) {
            setError(payload && payload.error ? payload.error : t('error.skillNotFound'));
            setPhase('failed');
            return;
          }
          const skill = payload.skill;
          originalId.current = skill.id;
          setDraft({
            ...EMPTY_SKILL,
            ...skill,
            tags: (skill.tags || []).join(', '),
            body: skill.body || '',
            files: [],
            history: skill.history || { versions: [] },
          });
          setPhase('ready');
        }).catch(() => {
          if (cancelled) return;
          setError(t('error.skillNotFound'));
          setPhase('failed');
        });
        return () => { cancelled = true; };
      }, [id, mode]);

      const readonly = mode === 'view' || draft.source === 'builtin' || draft.editable === false;
      const patch = (next) => { setDraft(prev => ({ ...prev, ...next })); setDirty(true); };

      const submit = async (publish) => {
        if (readonly) return;
        setBusy(true);
        setError('');
        const payload = await api.save({
          id: String(draft.id || '').trim(),
          originalId: originalId.current || String(draft.id || '').trim(),
          name: String(draft.name || '').trim(),
          description: draft.description,
          group: draft.group,
          tags: draft.tags,
          body: draft.body,
          files: (draft.files || []).filter(file => file.path || file.remove),
          mode: publish ? 'publish' : 'draft',
        }).catch(err => ({ ok: false, error: String(err && err.message || err) }));
        setBusy(false);
        if (!payload || payload.ok === false) {
          setError(payload && payload.error ? payload.error : t('toast.failed', { message: '' }));
          return;
        }
        setDirty(false);
        if (publish && payload.history && payload.history.version) {
          onSaved(t('toast.published', { version: payload.history.version }));
        } else {
          onSaved(t('toast.saved', { time: new Date().toLocaleTimeString() }));
        }
      };

      const remove = async () => {
        if (readonly) return;
        if (!window.confirm(t('edit.deleteConfirm', { name: draft.id }))) return;
        setBusy(true);
        const payload = await api.remove(draft.id).catch(err => ({ ok: false, error: String(err && err.message || err) }));
        setBusy(false);
        if (!payload || payload.ok === false) {
          setError(payload && payload.error ? payload.error : t('toast.failed', { message: '' }));
          return;
        }
        onSaved(t('toast.deleted'));
      };

      const copy = async () => {
        setBusy(true);
        const payload = await api.copy(draft.id).catch(err => ({ ok: false, error: String(err && err.message || err) }));
        setBusy(false);
        if (!payload || payload.ok === false) {
          setError(payload && payload.error ? payload.error : t('toast.failed', { message: '' }));
          return;
        }
        onSaved(t('toast.copied', { id: payload.id }));
      };

      const files = draft.files || [];
      const history = draft.history || { versions: [] };

      let body;
      if (phase === 'loading') body = h('div', { className: 'sl-drawer-loading' }, t('common.loading'));
      else if (phase === 'failed') body = h('div', { className: 'sl-drawer-error', role: 'alert' }, error || t('error.skillNotFound'));
      else {
        body = h(
          React.Fragment,
          null,
          error ? h('div', { className: 'sl-banner', role: 'alert' }, error) : null,
          readonly ? h('div', { className: 'sl-readonly-note' }, t('edit.readonlyHint')) : null,
          h(
            'div',
            { className: 'sl-drawer-body' },
            h(Field, {
              label: t('field.name'),
              hint: t('field.nameHint'),
            }, h('input', {
              className: 'sl-input sl-mono',
              value: draft.id || '',
              disabled: readonly || mode === 'edit',
              placeholder: t('field.namePh'),
              onChange: event => patch({ id: event.target.value }),
            })),
            h(Field, {
              label: t('field.description'),
              hint: t('field.descriptionHint'),
            }, h('textarea', {
              className: 'sl-input',
              rows: 3,
              value: draft.description || '',
              disabled: readonly,
              placeholder: t('field.descriptionPh'),
              onChange: event => patch({ description: event.target.value }),
            })),
            h(
              'div',
              { className: 'sl-inline' },
              h(Field, { label: t('field.group') }, h('input', {
                className: 'sl-input',
                value: draft.group || '',
                disabled: readonly,
                placeholder: t('field.groupPh'),
                onChange: event => patch({ group: event.target.value }),
              })),
              h(Field, { label: t('field.tags') }, h('input', {
                className: 'sl-input',
                value: draft.tags || '',
                disabled: readonly,
                placeholder: t('field.tagsPh'),
                onChange: event => patch({ tags: event.target.value }),
              })),
            ),
            h(
              'nav',
              { className: 'sl-subtabs', role: 'tablist' },
              ...[['content', t('edit.content')], ['files', t('edit.files')], ['versions', t('edit.versions')], ['agents', t('edit.agents')]].map(([key, label]) => h(
                'button',
                {
                  key,
                  type: 'button',
                  role: 'tab',
                  'data-on': tab === key ? 'true' : 'false',
                  onClick: () => setTab(key),
                },
                label,
              )),
            ),
            tab === 'content'
              ? h(
                'div',
                { className: 'sl-pane' },
                h(
                  'div',
                  { className: 'sl-pane-head' },
                  h('h3', null, t('edit.content')),
                  h('span', { className: 'sl-grow' }),
                  h(
                    'span',
                    { className: 'sl-seg sl-seg-sm' },
                    h('button', { type: 'button', 'data-on': preview ? 'false' : 'true', onClick: () => setPreview(false) }, t('edit.markdown')),
                    h('button', { type: 'button', 'data-on': preview ? 'true' : 'false', onClick: () => setPreview(true) }, t('edit.preview')),
                  ),
                ),
                preview
                  ? h('pre', { className: 'sl-preview' }, draft.body || t('edit.previewEmpty'))
                  : h('textarea', {
                    className: 'sl-input sl-mono sl-editor',
                    rows: 14,
                    value: draft.body || '',
                    disabled: readonly,
                    placeholder: t('edit.contentPh'),
                    onChange: event => patch({ body: event.target.value }),
                  }),
              )
              : tab === 'files'
                ? h(
                  'div',
                  { className: 'sl-pane' },
                  h('h3', null, t('edit.files')),
                  files.length === 0 && (draft.resources || []).length === 0
                    ? h('p', { className: 'sl-muted' }, t('files.empty'))
                    : null,
                  (draft.resources || []).map(item => h('div', { key: `ex-${item}`, className: 'sl-file-row' }, h('span', { className: 'sl-mono' }, item))),
                  files.map((file, index) => h(
                    'div',
                    { key: `new-${index}`, className: 'sl-file-edit' },
                    h('input', {
                      className: 'sl-input sl-mono',
                      value: file.path || '',
                      disabled: readonly,
                      placeholder: t('files.pathPh'),
                      onChange: (event) => {
                        const next = files.slice();
                        next[index] = { ...next[index], path: event.target.value };
                        setDraft(prev => ({ ...prev, files: next }));
                        setDirty(true);
                      },
                    }),
                    h('textarea', {
                      className: 'sl-input sl-mono',
                      rows: 3,
                      value: file.content || '',
                      disabled: readonly,
                      onChange: (event) => {
                        const next = files.slice();
                        next[index] = { ...next[index], content: event.target.value };
                        setDraft(prev => ({ ...prev, files: next }));
                        setDirty(true);
                      },
                    }),
                    h('button', {
                      type: 'button',
                      className: 'sl-btn sl-btn-ghost',
                      onClick: () => {
                        setDraft(prev => ({ ...prev, files: (prev.files || []).filter((_, i) => i !== index) }));
                        setDirty(true);
                      },
                    }, t('files.remove')),
                  )),
                  readonly ? null : h('button', {
                    type: 'button',
                    className: 'sl-btn sl-btn-secondary',
                    onClick: () => {
                      setDraft(prev => ({ ...prev, files: [...(prev.files || []), { path: '', content: '' }] }));
                      setDirty(true);
                    },
                  }, t('files.add')),
                  h('p', { className: 'sl-hint' }, t('files.hint')),
                )
                : tab === 'versions'
                  ? h(
                    'div',
                    { className: 'sl-pane' },
                    h('h3', null, t('edit.versions')),
                    history.versions.length === 0
                      ? h('p', { className: 'sl-muted' }, t('versions.empty'))
                      : h(
                        'table',
                        { className: 'sl-table' },
                        h('thead', null, h('tr', null,
                          h('th', null, t('versions.colVersion')),
                          h('th', null, t('versions.colAt')),
                          h('th', null, t('versions.colNote')),
                        )),
                        h('tbody', null, ...history.versions.slice().reverse().map(item => h(
                          'tr',
                          { key: item.version },
                          h('td', { className: 'sl-mono' }, item.version),
                          h('td', null, String(item.at || '').slice(0, 19).replace('T', ' ')),
                          h('td', null, item.note || ''),
                        ))),
                      ),
                    draft.status !== 'published' ? h('p', { className: 'sl-muted' }, t('versions.draft')) : null,
                  )
                  : h(
                    'div',
                    { className: 'sl-pane' },
                    h('h3', null, t('edit.agents')),
                    (draft.agents || []).length === 0
                      ? h('p', { className: 'sl-muted' }, t('agents.empty'))
                      : h('ul', { className: 'sl-list' }, ...draft.agents.map(name => h('li', { key: name }, name))),
                    h('p', { className: 'sl-hint' }, t('agents.hint')),
                  ),
          ),
        );
      }

      return h(
        'div',
        { className: 'sl-overlay', role: 'dialog', 'aria-modal': 'true', 'aria-label': mode === 'create' ? t('edit.create') : readonly ? t('edit.read', { name: draft.name || draft.id }) : t('edit.edit', { name: draft.name || draft.id }) },
        h(
          'div',
          { className: 'sl-drawer' },
          h(
            'header',
            { className: 'sl-drawer-head' },
            h('span', { className: 'sl-drawer-icon' }, h(Icon, { name: 'book', size: 18 })),
            h('h2', null, mode === 'create' ? t('edit.create') : readonly ? t('edit.read', { name: draft.name || draft.id }) : t('edit.edit', { name: draft.name || draft.id })),
            h('span', { className: 'sl-grow' }),
            h('button', { type: 'button', className: 'sl-icon-btn', 'aria-label': t('common.close'), onClick: onClose }, h(Icon, { name: 'close' })),
          ),
          body,
          phase === 'ready'
            ? h(
              'footer',
              { className: 'sl-drawer-foot' },
              h('span', { className: 'sl-foot-state' }, draft.source === 'builtin' ? t('edit.shipped') : draft.status === 'published' ? t('edit.published', { version: draft.version || 'v1' }) : t('edit.draft')),
              h('span', { className: 'sl-grow' }),
              dirty ? h('span', { className: 'sl-dirty' }, t('edit.dirty')) : null,
              readonly
                ? h(React.Fragment, null,
                  h('button', { type: 'button', className: 'sl-btn sl-btn-secondary', disabled: busy, onClick: copy }, t('common.copy')),
                  h('button', { type: 'button', className: 'sl-btn sl-btn-primary', onClick: onClose }, t('common.close')))
                : h(React.Fragment, null,
                  mode === 'create' ? null : h('button', { type: 'button', className: 'sl-btn sl-btn-danger', disabled: busy, onClick: remove }, t('common.delete')),
                  h('button', { type: 'button', className: 'sl-btn sl-btn-secondary', disabled: busy, onClick: () => submit(false) }, t('edit.saveDraft')),
                  h('button', { type: 'button', className: 'sl-btn sl-btn-primary', disabled: busy, onClick: () => submit(true) }, t('edit.publish'))),
            )
            : null,
        ),
      );
    }

    /* ───────────── mcp ───────────── */

    const EMPTY_MCP = {
      name: '', transport: 'stdio', command: '', cwd: '', args: '[]', env: '{}', url: '', timeoutMs: 60000,
    };

    function McpStatus({ status }) {
      const map = {
        ready: ['ready', 'mcp.statusReady'],
        online: ['ready', 'mcp.statusReady'],
        connecting: ['pending', 'mcp.statusConnecting'],
        failed: ['broken', 'mcp.statusFailed'],
        disabled: ['draft', 'mcp.statusDisabled'],
      };
      const [kind, key] = map[status] || ['draft', 'mcp.statusUnknown'];
      return h(Badge, { kind }, t(key));
    }

    // Built-in MCP is not a list to browse: every entry belongs to a connector plugin and is
    // authorized, toggled and signed in on the Plugins page (`panel` key `plugins`). One entry
    // card that jumps there beats N rows nobody can act on here.
    function BuiltinMcpEntry({ rows, onOpen }) {
      const names = rows.map(row => row.name);
      return h(
        'div',
        { className: 'sl-connector-entry' },
        h(
          'div',
          { className: 'sl-connector-body' },
          h('h3', null, t('mcp.builtinEntryTitle')),
          h('p', null, names.length === 0
            ? t('mcp.builtinEntryEmpty')
            : t('mcp.builtinEntryDesc', { n: names.length, names: names.join(' · ') })),
        ),
        h('button', {
          type: 'button',
          className: 'sl-btn sl-btn-primary sl-connector-action',
          onClick: () => onOpen(),
        }, h(Icon, { name: 'arrow', size: 14 }), ' ', t('mcp.builtinEntryAction')),
      );
    }

    function McpCard({ row, onEdit, onDelete }) {
      const transport = row.transport === 'streamable-http' || row.transport === 'http' ? 'http' : 'stdio';
      const builtin = row.kind === 'builtin';
      return h(
        'article',
        { className: 'sl-mcp-card', 'data-kind': builtin ? 'builtin' : 'custom' },
        h(
          'div',
          { className: 'sl-card-top' },
          h('span', { className: 'sl-card-icon' }, h(Icon, { name: 'globe', size: 17 })),
          h('span', { className: 'sl-card-name' }, row.name),
          h(Badge, { kind: builtin ? 'builtin' : 'platform' }, builtin ? t('mcp.groupBuiltin') : t('mcp.groupCustom')),
        ),
        h('p', { className: 'sl-mcp-endpoint sl-mono' }, transport === 'http' ? (row.url || '—') : [row.command, ...(row.args || [])].filter(Boolean).join(' ') || '—'),
        h('p', { className: 'sl-mcp-transport' }, transport === 'http' ? t('mcp.http') : t('mcp.stdio')),
        builtin
          ? h(
            'div',
            { className: 'sl-mcp-actions' },
            h(McpStatus, { status: row.status }),
            h('span', { className: 'sl-grow' }),
            h('span', { className: 'sl-lock' }, h(Icon, { name: 'lock', size: 13 }), t('badge.readonly')),
          )
          : h(
            'div',
            { className: 'sl-mcp-actions' },
            h(McpStatus, { status: row.status }),
            h('span', { className: 'sl-grow' }),
            h('button', { type: 'button', className: 'sl-btn sl-btn-secondary', onClick: () => onEdit(row) }, h(Icon, { name: 'pen', size: 14 }), ' ', t('mcp.edit')),
            h('button', { type: 'button', className: 'sl-btn sl-btn-ghost', onClick: () => onDelete(row) }, h(Icon, { name: 'trash', size: 14 }), ' ', t('common.delete')),
          ),
      );
    }

    function McpDrawer({ row, writable, onClose, onSaved }) {
      const editing = Boolean(row && row.name);
      const [draft, setDraft] = useState(() => (editing
        ? {
          name: row.name,
          transport: row.transport === 'streamable-http' || row.transport === 'http' ? 'http' : 'stdio',
          command: row.command || '',
          cwd: row.cwd || '',
          args: JSON.stringify(row.args || [], null, 0),
          env: JSON.stringify(row.env || {}, null, 0),
          url: row.url || '',
          timeoutMs: row.timeoutMs || 60000,
        }
        : EMPTY_MCP));
      const [error, setError] = useState('');
      const [busy, setBusy] = useState(false);
      const patch = next => setDraft(prev => ({ ...prev, ...next }));

      const submit = async () => {
        setBusy(true);
        setError('');
        let args = [];
        let env = {};
        if (draft.transport === 'stdio') {
          try {
            const parsed = JSON.parse(draft.args || '[]');
            if (!Array.isArray(parsed) || parsed.some(item => typeof item !== 'string')) throw new Error('args');
            args = parsed;
          } catch {
            setBusy(false);
            setError(t('error.mcpArgs'));
            return;
          }
          try {
            const parsed = JSON.parse(draft.env || '{}');
            if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('env');
            env = parsed;
          } catch {
            setBusy(false);
            setError(t('error.mcpEnv'));
            return;
          }
        }
        const payload = await api.saveMcp({
          name: draft.name,
          transport: draft.transport === 'http' ? 'streamable-http' : 'stdio',
          command: draft.command,
          cwd: draft.cwd,
          args,
          env,
          url: draft.url,
          timeoutMs: Number(draft.timeoutMs) || 60000,
        }).catch(err => ({ ok: false, error: String(err && err.message || err) }));
        setBusy(false);
        if (!payload || payload.ok === false) {
          setError(payload && payload.error ? payload.error : t('toast.failed', { message: '' }));
          return;
        }
        onSaved(t('toast.saved', { time: new Date().toLocaleTimeString() }));
      };

      return h(
        'div',
        { className: 'sl-overlay', role: 'dialog', 'aria-modal': 'true' },
        h(
          'div',
          { className: 'sl-drawer sl-drawer-narrow' },
          h(
            'header',
            { className: 'sl-drawer-head' },
            h('h2', null, editing ? t(writable ? 'mcp.titleEdit' : 'mcp.titleView', { name: draft.name }) : t('mcp.titleCreate')),
            h('span', { className: 'sl-grow' }),
            h('button', { type: 'button', className: 'sl-icon-btn', 'aria-label': t('common.close'), onClick: onClose }, h(Icon, { name: 'close' })),
          ),
          h(
            'div',
            { className: 'sl-drawer-body' },
            error ? h('div', { className: 'sl-banner', role: 'alert' }, error) : null,
            writable ? null : h('div', { className: 'sl-readonly-note' }, t(editing && row.kind === 'builtin' ? 'mcp.builtinReadonly' : 'mcp.readonlyHint')),
            h(Field, { label: t('mcp.fieldName'), hint: t('mcp.nameHint') },
              h('input', {
                className: 'sl-input',
                value: draft.name,
                disabled: editing || !writable,
                onChange: event => patch({ name: event.target.value }),
              })),
            h(
              'div',
              { className: 'sl-radio-group', role: 'radiogroup', 'aria-label': t('mcp.transport') },
              ...[['stdio', t('mcp.stdio')], ['http', t('mcp.http')]].map(([value, label]) => h(
                'label',
                { key: value, className: 'sl-radio' },
                h('input', {
                  type: 'radio',
                  name: 'sl-mcp-transport',
                  value,
                  checked: draft.transport === value,
                  disabled: !writable,
                  onChange: () => patch({ transport: value }),
                }),
                h('span', null, label),
              )),
            ),
            draft.transport === 'http'
              ? h(Field, { label: t('mcp.url') }, h('input', {
                className: 'sl-input sl-mono',
                value: draft.url,
                disabled: !writable,
                placeholder: 'https://example.com/mcp',
                onChange: event => patch({ url: event.target.value }),
              }))
              : h(React.Fragment, null,
                h('div', { className: 'sl-inline' },
                  h(Field, { label: t('mcp.command') }, h('input', {
                    className: 'sl-input sl-mono',
                    value: draft.command,
                    disabled: !writable,
                    placeholder: 'npx',
                    onChange: event => patch({ command: event.target.value }),
                  })),
                  h(Field, { label: t('mcp.cwd') }, h('input', {
                    className: 'sl-input sl-mono',
                    value: draft.cwd,
                    disabled: !writable,
                    onChange: event => patch({ cwd: event.target.value }),
                  }))),
                h('div', { className: 'sl-inline' },
                  h(Field, { label: t('mcp.args') }, h('textarea', {
                    className: 'sl-input sl-mono',
                    rows: 4,
                    value: draft.args,
                    disabled: !writable,
                    onChange: event => patch({ args: event.target.value }),
                  })),
                  h(Field, { label: t('mcp.env') }, h('textarea', {
                    className: 'sl-input sl-mono',
                    rows: 4,
                    value: draft.env,
                    disabled: !writable,
                    onChange: event => patch({ env: event.target.value }),
                  }))),
                h(Field, { label: t('mcp.timeout') }, h('input', {
                  className: 'sl-input sl-mono',
                  type: 'number',
                  min: 1000,
                  value: draft.timeoutMs,
                  disabled: !writable,
                  onChange: event => patch({ timeoutMs: event.target.value }),
                }))),
          ),
          h(
            'footer',
            { className: 'sl-drawer-foot' },
            h('span', { className: 'sl-grow' }),
            h('button', { type: 'button', className: 'sl-btn sl-btn-secondary', onClick: onClose }, t('common.cancel')),
            h('button', { type: 'button', className: 'sl-btn sl-btn-primary', disabled: busy || !writable, onClick: submit }, t('common.save')),
          ),
        ),
      );
    }

    /* ───────────── page ───────────── */

    function SkillLibraryPage({ t: translate, openPlugins }) {
      if (translate) t = translate;
      const [data, setData] = useState({ skills: [], mcps: [], meta: null });
      const [phase, setPhase] = useState('loading');
      const [error, setError] = useState('');
      const [tab, setTab] = useState('skills');
      const [scope, setScope] = useState('all');
      const [status, setStatus] = useState('all');
      const [view, setView] = useState('card');
      const [query, setQuery] = useState('');
      const [toast, setToast] = useState('');
      const [editor, setEditor] = useState(null); // { mode, id }
      const [importOpen, setImportOpen] = useState(false);
      const [importPath, setImportPath] = useState('');
      const [mcpEditor, setMcpEditor] = useState(null); // { row }
      const [busy, setBusy] = useState(false);

      const load = useCallback(async () => {
        setPhase('loading');
        setError('');
        const payload = await api.state().catch(err => ({ ok: false, error: String(err && err.message || err) }));
        if (!payload || payload.ok === false) {
          setError(payload && payload.error ? payload.error : t('list.failed'));
          setPhase('failed');
          return;
        }
        setData({ skills: payload.skills || [], mcps: payload.mcps || [], meta: payload.meta || null });
        setPhase('ready');
      }, []);

      useEffect(() => { load().catch(() => undefined); }, [load]);

      useEffect(() => {
        if (!toast) return undefined;
        const timer = setTimeout(() => setToast(''), 2600);
        return () => clearTimeout(timer);
      }, [toast]);

      const afterSave = (message) => {
        setToast(message);
        setEditor(null);
        setMcpEditor(null);
        load().catch(() => undefined);
      };

      const skills = data.skills || [];
      const mcps = data.mcps || [];

      const visible = useMemo(() => {
        const needle = query.trim().toLowerCase();
        return skills.filter((row) => {
          // Two sources only: custom skills from the custom directory and built-in ones from the
          // installation. The segmented control is the whole scope switch.
          if (scope === 'platform' && row.source !== 'platform') return false;
          if (scope === 'builtin' && row.source !== 'builtin') return false;
          if (status !== 'all' && row.status !== status) return false;
          if (!needle) return true;
          return [row.name, row.id, row.description, (row.tags || []).join(' '), row.origin]
            .join(' ').toLowerCase().includes(needle);
        });
      }, [skills, scope, status, query]);

      const counts = data.meta && data.meta.counts
        ? data.meta.counts
        : { all: skills.length, platform: 0, builtin: 0, mcp: mcps.length, mcpCustom: mcps.length, mcpBuiltin: 0 };
      const writableMcp = Boolean(data.meta && data.meta.settingsWritable);
      const customMcps = mcps.filter(row => row.kind !== 'builtin');
      const builtinMcps = mcps.filter(row => row.kind === 'builtin');
      const connectors = (data.meta && data.meta.pluginSkills) || [];

      const deleteMcp = async (row) => {
        if (!writableMcp || row.kind === 'builtin') return;
        const ok = window.confirm(t('mcp.deleteConfirm', { name: row.name }));
        if (!ok) return;
        setBusy(true);
        const payload = await api.removeMcp(row.name).catch(err => ({ ok: false, error: String(err && err.message || err) }));
        setBusy(false);
        if (!payload || payload.ok === false) {
          setToast(t('toast.failed', { message: payload && payload.error ? payload.error : '' }));
          return;
        }
        afterSave(t('toast.deleted'));
      };

      const doImport = async () => {
        setBusy(true);
        const payload = await api.importSkill(importPath).catch(err => ({ ok: false, error: String(err && err.message || err) }));
        setBusy(false);
        if (!payload || payload.ok === false) {
          setToast(t('toast.failed', { message: payload && payload.error ? payload.error : '' }));
          return;
        }
        setImportOpen(false);
        setImportPath('');
        afterSave(t('toast.imported', { id: payload.id }));
      };

      let list;
      if (phase === 'loading') list = h('div', { className: 'sl-empty', role: 'status' }, t('common.loading'));
      else if (phase === 'failed') {
        list = h('div', { className: 'sl-empty', role: 'alert' },
          h('div', null, error || t('list.failed')),
          h('button', { type: 'button', className: 'sl-btn sl-btn-secondary', onClick: () => { load().catch(() => undefined); } }, t('common.retry')));
      } else if (visible.length === 0) {
        list = h('div', { className: 'sl-empty-tile' },
          h('h2', null, skills.length === 0 ? t('list.empty') : t('list.filtered')),
          h('p', null, skills.length === 0
            ? t('list.emptyHint', { dir: (data.meta && data.meta.platformDir) || '~/.dsh/skills' })
            : t('list.filteredHint')),
          h('button', { type: 'button', className: 'sl-btn sl-btn-primary', onClick: () => setEditor({ mode: 'create' }) }, t('common.create')));
      } else if (view === 'card') {
        list = h('div', { className: 'sl-grid' }, ...visible.map(row => h(SkillCard, { key: row.id, row, onOpen: id => setEditor({ mode: row.editable ? 'edit' : 'view', id }) })));
      } else {
        list = h('div', { className: 'sl-rows' }, ...visible.map(row => h(SkillRow, { key: row.id, row, onOpen: id => setEditor({ mode: row.editable ? 'edit' : 'view', id }) })));
      }

      return h(
        React.Fragment,
        null,
        h(
          'section',
          { className: 'sl-page', 'aria-label': t('page.title') },
          h(
            'div',
            { className: 'sl-scroll' },
            h(
              'div',
              { className: 'sl-inner' },
              h(
                'header',
                { className: 'sl-head' },
                h('span', { className: 'sl-head-icon' }, h(Icon, { name: 'assets', size: 17 })),
                h('h1', null, t('page.title')),
              ),
              h(
                'nav',
                { className: 'sl-tabs', role: 'tablist' },
                h('button', {
                  type: 'button', role: 'tab', 'data-on': tab === 'skills' ? 'true' : 'false', onClick: () => setTab('skills'),
                }, h(Icon, { name: 'book', size: 15 }), h('span', null, t('tab.skills'))),
                h('button', {
                  type: 'button', role: 'tab', 'data-on': tab === 'mcp' ? 'true' : 'false', onClick: () => setTab('mcp'),
                }, h(Icon, { name: 'chain', size: 15 }), h('span', null, t('tab.mcp'))),
              ),
              tab === 'skills'
                ? h(
                  React.Fragment,
                  null,
                  h(
                    'div',
                    { className: 'sl-toolbar' },
                    h('div', { className: 'sl-search' },
                      h(Icon, { name: 'search', size: 15 }),
                      h('input', {
                        value: query,
                        placeholder: t('search.ph'),
                        'aria-label': t('search.ph'),
                        onChange: event => setQuery(event.target.value),
                      })),
                    h('span', { className: 'sl-grow' }),
                    h('button', {
                      type: 'button', className: 'sl-icon-btn sl-icon-btn-lg', 'aria-label': t('common.refresh'),
                      onClick: () => { load().catch(() => undefined); },
                    }, h(Icon, { name: 'refresh', size: 16 })),
                    h('button', {
                      type: 'button', className: 'sl-btn sl-btn-secondary', onClick: () => setImportOpen(true),
                    }, h(Icon, { name: 'download', size: 15 }), ' ', t('common.import')),
                    h('button', {
                      type: 'button', className: 'sl-btn sl-btn-primary', onClick: () => setEditor({ mode: 'create' }),
                    }, h(Icon, { name: 'plus', size: 15 }), ' ', t('common.create')),
                  ),
                  h(
                    'div',
                    { className: 'sl-filters' },
                    h(
                      'span',
                      { className: 'sl-seg' },
                      h('button', { type: 'button', 'data-on': scope === 'all' ? 'true' : 'false', onClick: () => setScope('all') }, t('filter.all')),
                      h('button', { type: 'button', 'data-on': scope === 'platform' ? 'true' : 'false', onClick: () => setScope('platform') }, t('filter.platform')),
                      h('button', { type: 'button', 'data-on': scope === 'builtin' ? 'true' : 'false', onClick: () => setScope('builtin') }, t('filter.builtin')),
                    ),
                    h(
                      'select',
                      { className: 'sl-select', value: status, 'aria-label': t('filter.statusAll'), onChange: event => setStatus(event.target.value) },
                      h('option', { value: 'all' }, t('filter.statusAll')),
                      h('option', { value: 'published' }, t('filter.statusPublished')),
                      h('option', { value: 'draft' }, t('filter.statusDraft')),
                    ),
                    h('span', { className: 'sl-grow' }),
                    h(
                      'span',
                      { className: 'sl-view-toggle' },
                      h('button', {
                        type: 'button', 'data-on': view === 'card' ? 'true' : 'false', 'aria-label': t('view.card'), title: t('view.card'),
                        onClick: () => setView('card'),
                      }, h(Icon, { name: 'grid', size: 15 })),
                      h('button', {
                        type: 'button', 'data-on': view === 'list' ? 'true' : 'false', 'aria-label': t('view.list'), title: t('view.list'),
                        onClick: () => setView('list'),
                      }, h(Icon, { name: 'rows', size: 15 })),
                    ),
                  ),
                  list,
                  h(
                    'div',
                    { className: 'sl-connector-strip' },
                    h(
                      'div',
                      { className: 'sl-connector-body' },
                      h('h3', null, t('connector.title')),
                      h('p', null, (connectors.length === 0
                        ? t('connector.empty')
                        : t('connector.desc', { n: connectors.length, names: connectors.map(row => `${row.provider ? `${row.provider} · ` : ''}${row.name}`).join(' / ') }))),
                    ),
                    h('button', {
                      type: 'button',
                      className: 'sl-btn sl-btn-secondary sl-connector-action',
                      onClick: () => openPlugins(),
                    }, t('connector.action')),
                  ),
                  h(
                    'p',
                    { className: 'sl-foot' },
                    t('foot.dir', { dir: (data.meta && data.meta.platformDir) || '~/.dsh/skills' }),
                    ' · ',
                    t('stat.all', { n: counts.all || 0 }),
                    ' · ',
                    t('stat.platform', { n: counts.platform || 0 }),
                    ' · ',
                    t('stat.builtin', { n: counts.builtin || 0 }),
                    counts.plugin ? h(React.Fragment, null, ' · ', t('stat.plugin', { n: counts.plugin })) : null,
                  ),
                )
                : h(
                  React.Fragment,
                  null,
                  h(
                    'div',
                    { className: 'sl-toolbar' },
                    h('button', {
                      type: 'button', className: 'sl-btn sl-btn-secondary', onClick: () => { load().catch(() => undefined); },
                    }, h(Icon, { name: 'refresh', size: 15 }), ' ', t('common.refresh')),
                    h('button', {
                      type: 'button', className: 'sl-btn sl-btn-primary', disabled: !writableMcp, onClick: () => setMcpEditor({ row: null }),
                    }, h(Icon, { name: 'plus', size: 15 }), ' ', t('mcp.add')),
                    h('span', { className: 'sl-grow' }),
                    h('span', { className: 'sl-foot-count' }, t('stat.mcpSplit', { custom: counts.mcpCustom || 0, builtin: counts.mcpBuiltin || 0 })),
                  ),
                  phase === 'failed'
                    ? h('div', { className: 'sl-empty', role: 'alert' }, error || t('mcp.failed'))
                    : h(
                      React.Fragment,
                      null,
                      h(
                        'section',
                        { className: 'sl-mcp-group', 'aria-label': t('mcp.groupCustom') },
                        h(
                          'div',
                          { className: 'sl-group-head' },
                          h('h2', null, t('mcp.groupCustom')),
                          h('span', { className: 'sl-group-count' }, customMcps.length),
                        ),
                        customMcps.length === 0
                          ? h('div', { className: 'sl-empty-tile sl-empty-tight' },
                            h('h2', null, t('mcp.customEmpty')),
                            h('p', null, t('mcp.customEmptyHint')))
                          : h('div', { className: 'sl-mcp-grid' }, ...customMcps.map(row => h(McpCard, {
                            key: row.name,
                            row,
                            onEdit: item => setMcpEditor({ row: item }),
                            onDelete: item => { deleteMcp(item).catch(() => undefined); },
                          }))),
                      ),
                      h(
                        'section',
                        { className: 'sl-mcp-group', 'aria-label': t('mcp.groupBuiltin') },
                        h(
                          'div',
                          { className: 'sl-group-head' },
                          h('h2', null, t('mcp.groupBuiltin')),
                          h('span', { className: 'sl-group-count' }, builtinMcps.length),
                          h('span', { className: 'sl-group-note' }, t('mcp.builtinNote')),
                        ),
                        h(BuiltinMcpEntry, { rows: builtinMcps, onOpen: openPlugins }),
                      ),
                    ),
                  h('p', { className: 'sl-foot' }, t('page.hint')),
                ),
            ),
          ),
        ),
        editor ? h(SkillDrawer, {
          id: editor.id,
          mode: editor.mode,
          onClose: () => setEditor(null),
          onSaved: afterSave,
        }) : null,
        mcpEditor ? h(McpDrawer, {
          row: mcpEditor.row,
          writable: writableMcp && (!mcpEditor.row || mcpEditor.row.kind !== 'builtin'),
          onClose: () => setMcpEditor(null),
          onSaved: afterSave,
        }) : null,
        importOpen
          ? h(
            'div',
            { className: 'sl-overlay', role: 'dialog', 'aria-modal': 'true' },
            h(
              'div',
              { className: 'sl-drawer sl-drawer-narrow' },
              h('header', { className: 'sl-drawer-head' },
                h('h2', null, t('import.title')),
                h('span', { className: 'sl-grow' }),
                h('button', { type: 'button', className: 'sl-icon-btn', 'aria-label': t('common.close'), onClick: () => setImportOpen(false) }, h(Icon, { name: 'close' }))),
              h('div', { className: 'sl-drawer-body' },
                h(Field, { label: t('import.path'), hint: t('import.hint') },
                  h('input', {
                    className: 'sl-input sl-mono',
                    value: importPath,
                    placeholder: t('import.pathPh'),
                    onChange: event => setImportPath(event.target.value),
                  }))),
              h('footer', { className: 'sl-drawer-foot' },
                h('span', { className: 'sl-grow' }),
                h('button', { type: 'button', className: 'sl-btn sl-btn-secondary', onClick: () => setImportOpen(false) }, t('common.cancel')),
                h('button', { type: 'button', className: 'sl-btn sl-btn-primary', disabled: busy || !importPath.trim(), onClick: doImport }, t('import.do'))),
            ),
          )
          : null,
        toast ? h('div', { className: 'sl-toast', role: 'status' }, toast) : null,
      );
    }

    /* ───────────── styles ───────────── */

    const CSS = `
.sl-page { display: flex; width: 100%; height: 100%; min-width: 0; min-height: 0; overflow: hidden; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); }
.sl-scroll { flex: 1; min-width: 0; min-height: 0; overflow: auto; scrollbar-gutter: stable; }
.sl-inner { max-width: 1160px; margin: 0 auto; padding: 22px clamp(16px, 3vw, 36px) 64px; }

.sl-head { display: flex; align-items: center; gap: 12px; padding-bottom: 16px; border-bottom: 1px solid var(--dsw-alias-border-l2); }
.sl-head-icon { width: 32px; height: 32px; border-radius: 9px; display: flex; align-items: center; justify-content: center; border: 1px solid var(--dsw-alias-border-l3); background: var(--dsw-alias-button-ghost-active-fill); color: var(--dsw-alias-label-secondary); }
.sl-head h1 { font-size: 21px; font-weight: 650; letter-spacing: .3px; margin: 0; }

.sl-tabs { display: flex; align-items: center; gap: 26px; border-bottom: 1px solid var(--dsw-alias-border-l2); margin-bottom: 16px; }
.sl-tabs > button { display: flex; align-items: center; gap: 7px; height: 44px; padding: 0; border: 0; background: none; color: var(--dsw-alias-label-secondary); font-size: 13.5px; font-family: inherit; cursor: pointer; position: relative; white-space: nowrap; }
.sl-tabs > button:hover { color: var(--dsw-alias-label-primary); }
.sl-tabs > button[data-on="true"] { color: var(--dsw-alias-label-primary); font-weight: 600; }
.sl-tabs > button[data-on="true"]::after { content: ""; position: absolute; left: 0; right: 0; bottom: -1px; height: 2px; border-radius: 2px; background: var(--dsw-alias-label-primary); }

.sl-toolbar { display: flex; align-items: center; gap: 10px; margin: 4px 0 14px; flex-wrap: wrap; }
.sl-grow { flex: 1; }
.sl-search { display: flex; align-items: center; gap: 8px; flex: 1; min-width: 200px; max-width: 420px; height: 36px; padding: 0 11px; border-radius: 9px; border: 1px solid var(--dsw-alias-border-l3); background: var(--dsw-alias-button-ghost-active-fill); color: var(--dsw-alias-label-secondary); }
.sl-search input { flex: 1; min-width: 0; border: 0; background: none; color: var(--dsw-alias-label-primary); font-size: 12.5px; font-family: inherit; }
.sl-search input::placeholder { color: var(--dsw-alias-label-secondary); opacity: .8; }
.sl-search input:focus { outline: none; }
.sl-search:focus-within { border-color: var(--dsw-alias-brand-primary); }

.sl-btn { display: inline-flex; align-items: center; gap: 6px; height: 34px; padding: 0 13px; border-radius: 9px; font-size: 12.5px; font-family: inherit; cursor: pointer; white-space: nowrap; border: 1px solid var(--dsw-alias-border-l3); background: var(--dsw-alias-button-ghost-active-fill); color: var(--dsw-alias-label-primary); }
.sl-btn:hover { border-color: var(--dsw-alias-border-l2); }
.sl-btn-primary { border-color: var(--dsw-alias-label-primary); background: var(--dsw-alias-label-primary); color: var(--dsw-alias-bg-base); font-weight: 600; }
.sl-btn-primary:hover { opacity: .92; }
.sl-btn-primary:disabled { opacity: .45; cursor: not-allowed; }
.sl-btn-secondary { background: var(--dsw-alias-bg-layer-2); }
.sl-btn-ghost { border-color: transparent; background: transparent; color: var(--dsw-alias-label-secondary); }
.sl-btn-danger { border-color: color-mix(in srgb, var(--dsw-static-red-400) 42%, transparent); color: var(--dsw-static-red-400); background: color-mix(in srgb, var(--dsw-static-red-400) 10%, transparent); }
.sl-icon-btn { display: inline-flex; align-items: center; justify-content: center; width: 34px; height: 34px; border-radius: 9px; border: 1px solid var(--dsw-alias-border-l3); background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); cursor: pointer; }
.sl-icon-btn:hover { color: var(--dsw-alias-label-primary); }
.sl-icon-btn-lg { border-radius: 50%; }

.sl-filters { display: flex; align-items: center; gap: 10px; margin-bottom: 16px; flex-wrap: wrap; }
.sl-seg { display: inline-flex; align-items: center; gap: 2px; padding: 3px; border-radius: 10px; border: 1px solid var(--dsw-alias-border-l3); background: var(--dsw-alias-bg-layer-2); }
.sl-seg > button { height: 28px; padding: 0 12px; border: 0; border-radius: 7px; background: none; color: var(--dsw-alias-label-secondary); font-size: 12.5px; font-family: inherit; cursor: pointer; white-space: nowrap; }
.sl-seg > button[data-on="true"] { background: var(--dsw-alias-label-primary); color: var(--dsw-alias-bg-base); font-weight: 600; }
.sl-seg-sm > button { height: 24px; padding: 0 9px; font-size: 11.5px; }
.sl-view-toggle { display: inline-flex; gap: 2px; padding: 3px; border-radius: 10px; border: 1px solid var(--dsw-alias-border-l3); background: var(--dsw-alias-bg-layer-2); }
.sl-view-toggle > button { width: 30px; height: 28px; display: inline-flex; align-items: center; justify-content: center; border: 0; border-radius: 7px; background: none; color: var(--dsw-alias-label-secondary); cursor: pointer; }
.sl-view-toggle > button[data-on="true"] { background: var(--dsw-alias-label-primary); color: var(--dsw-alias-bg-base); }
.sl-select { height: 34px; padding: 0 28px 0 11px; border-radius: 9px; border: 1px solid var(--dsw-alias-border-l3); background: var(--dsw-alias-button-ghost-active-fill); color: var(--dsw-alias-label-primary); font-size: 12.5px; font-family: inherit; appearance: none;
  background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='10' height='6'><path d='M1 1l4 4 4-4' stroke='%23888' stroke-width='1.4' fill='none'/></svg>");
  background-repeat: no-repeat; background-position: right 10px center; }
.sl-select-wide { max-width: 240px; }
.sl-select:focus { outline: none; border-color: var(--dsw-alias-brand-primary); }

.sl-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 14px; }
.sl-card { display: flex; flex-direction: column; padding: 16px 18px 0; border: 1px solid var(--dsw-alias-border-l2); border-radius: 14px; background: var(--dsw-alias-bg-layer-1); cursor: pointer; transition: border-color .16s, background .16s; }
.sl-card:hover { border-color: var(--dsw-alias-border-l3); background: var(--dsw-alias-interactive-bg-hover); }
.sl-card-top { display: flex; align-items: center; gap: 10px; margin-bottom: 14px; }
.sl-card-icon { display: inline-flex; align-items: center; justify-content: center; width: 34px; height: 34px; flex: none; border-radius: 10px; border: 1px solid var(--dsw-alias-border-l3); background: var(--dsw-alias-button-ghost-active-fill); color: var(--dsw-alias-label-secondary); }
.sl-card-name { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 14.5px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sl-card .sl-badge { margin-left: auto; }
.sl-card-desc { font-size: 12.5px; line-height: 1.65; color: var(--dsw-alias-label-secondary); margin: 0; min-height: 42px; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.sl-card-meta { display: flex; align-items: center; gap: 10px; margin-top: 12px; }
.sl-card-source { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11.5px; color: var(--dsw-alias-label-secondary); }
.sl-card-group { font-size: 11.5px; color: var(--dsw-alias-label-secondary); opacity: .85; }
.sl-card-divider { height: 1px; background: var(--dsw-alias-border-l2); margin: 14px -18px 0; }
.sl-card-foot { display: flex; align-items: center; gap: 8px; height: 46px; }
.sl-card-grow { flex: 1; }
.sl-card-count { font-size: 11.5px; color: var(--dsw-alias-label-secondary); }
.sl-lock { display: inline-flex; align-items: center; gap: 5px; font-size: 11.5px; color: var(--dsw-alias-label-secondary); }
.sl-foot-icon { display: inline-flex; color: var(--dsw-alias-label-secondary); }

.sl-badge { font-size: 11px; padding: 2px 8px; border-radius: 6px; border: 1px solid transparent; white-space: nowrap; }
.sl-badge[data-kind="builtin"] { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-button-ghost-active-fill); border-color: var(--dsw-alias-border-l3); }
.sl-badge[data-kind="platform"] { color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent); border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 26%, transparent); }
.sl-badge[data-kind="ready"] { color: var(--dsw-alias-state-success-primary); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 14%, transparent); border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 30%, transparent); }
.sl-badge[data-kind="pending"] { color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent); border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 26%, transparent); }
.sl-badge[data-kind="draft"] { color: var(--dsw-alias-label-secondary); background: var(--dsw-alias-button-ghost-active-fill); border-color: var(--dsw-alias-border-l3); }
.sl-badge[data-kind="broken"] { color: var(--dsw-static-red-400); background: color-mix(in srgb, var(--dsw-static-red-400) 14%, transparent); border-color: color-mix(in srgb, var(--dsw-static-red-400) 32%, transparent); }

.sl-rows { display: flex; flex-direction: column; gap: 6px; }
.sl-row { display: flex; align-items: center; gap: 12px; padding: 10px 12px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 10px; background: var(--dsw-alias-bg-layer-1); cursor: pointer; }
.sl-row:hover { border-color: var(--dsw-alias-border-l3); background: var(--dsw-alias-interactive-bg-hover); }
.sl-row-icon { width: 28px; height: 28px; border-radius: 8px; }
.sl-row-name { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12.5px; font-weight: 600; min-width: 130px; }
.sl-row-desc { flex: 1; min-width: 0; font-size: 12px; color: var(--dsw-alias-label-secondary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sl-row-source { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11px; color: var(--dsw-alias-label-secondary); }

.sl-empty, .sl-empty-tile { padding: 40px 18px; text-align: center; color: var(--dsw-alias-label-secondary); font-size: 13px; }
.sl-empty-tile { border: 1px dashed var(--dsw-alias-border-l3); border-radius: 14px; background: var(--dsw-alias-bg-layer-1); }
.sl-empty-tile h2 { margin: 0 0 8px; font-size: 15px; color: var(--dsw-alias-label-primary); }
.sl-empty-tile p { margin: 0 auto 16px; max-width: 520px; line-height: 1.7; }
.sl-foot { margin: 18px 0 0; font-size: 11.5px; color: var(--dsw-alias-label-secondary); line-height: 1.7; }
.sl-foot-count { font-size: 11.5px; color: var(--dsw-alias-label-secondary); }

.sl-mcp-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 14px; }
.sl-mcp-card { display: flex; flex-direction: column; padding: 16px 18px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 14px; background: var(--dsw-alias-bg-layer-1); }
.sl-mcp-endpoint { font-size: 12px; line-height: 1.6; color: var(--dsw-alias-label-primary); margin: 0 0 8px; word-break: break-all; }
.sl-mcp-transport { font-size: 11.5px; color: var(--dsw-alias-label-secondary); margin: 0 0 14px; }
.sl-mcp-actions { display: flex; align-items: center; gap: 8px; margin-top: auto; padding-top: 12px; border-top: 1px solid var(--dsw-alias-border-l2); }
.sl-mcp-group { margin-bottom: 26px; }
.sl-group-head { display: flex; align-items: baseline; gap: 10px; margin: 4px 0 12px; flex-wrap: wrap; }
.sl-group-head h2 { margin: 0; font-size: 13.5px; font-weight: 650; }
.sl-group-count { font-size: 11.5px; padding: 1px 7px; border-radius: 20px; border: 1px solid var(--dsw-alias-border-l3); background: var(--dsw-alias-button-ghost-active-fill); color: var(--dsw-alias-label-secondary); }
.sl-group-note { font-size: 11.5px; color: var(--dsw-alias-label-secondary); line-height: 1.6; }
.sl-empty-tight { padding: 22px 16px; }
.sl-empty-tight h2 { font-size: 13.5px; }
.sl-empty-tight p { margin-bottom: 0; font-size: 12px; }
.sl-mcp-card[data-kind="builtin"] { background: var(--dsw-alias-bg-layer-2); }

/* Built-in MCP entry: one surface that points at the Plugins page instead of listing rows. */
.sl-connector-entry { display: flex; align-items: center; gap: 18px; flex-wrap: wrap; padding: 16px 18px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 14px; background: var(--dsw-alias-bg-layer-1); }
.sl-connector-body { flex: 1 1 320px; min-width: 0; }
.sl-connector-body h3 { margin: 0 0 6px; font-size: 13px; font-weight: 650; color: var(--dsw-alias-label-primary); }
.sl-connector-body p { margin: 0; font-size: 12px; line-height: 1.65; color: var(--dsw-alias-label-secondary); }
.sl-connector-action { flex: 0 0 auto; }

/* Connector skills strip: read from the live registry, never copied, so it stays out of the card grid. */
.sl-connector-strip { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; margin-top: 18px; padding: 14px 16px; border-radius: 12px; border: 1px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-layer-1); }
.sl-connector-strip .sl-connector-body { flex: 1 1 320px; min-width: 0; }
.sl-connector-strip .sl-connector-body h3 { margin: 0 0 5px; font-size: 12.5px; font-weight: 650; color: var(--dsw-alias-label-primary); }
.sl-connector-strip .sl-connector-body p { margin: 0; font-size: 11.5px; line-height: 1.65; color: var(--dsw-alias-label-secondary); }

.sl-overlay { position: fixed; inset: 0; z-index: 40; display: flex; justify-content: flex-end; background: rgba(0,0,0,.42); }
.sl-drawer { display: flex; flex-direction: column; width: min(760px, 100%); height: 100%; background: var(--dsw-alias-bg-base); border-left: 1px solid var(--dsw-alias-border-l2); }
.sl-drawer-narrow { width: min(560px, 100%); }
.sl-drawer-head { display: flex; align-items: center; gap: 10px; padding: 16px 20px; border-bottom: 1px solid var(--dsw-alias-border-l2); }
.sl-drawer-icon { display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 32px; border-radius: 9px; border: 1px solid var(--dsw-alias-border-l3); background: var(--dsw-alias-button-ghost-active-fill); color: var(--dsw-alias-label-secondary); }
.sl-drawer-head h2 { margin: 0; font-size: 16px; font-weight: 650; }
.sl-drawer-body { flex: 1; min-height: 0; overflow: auto; padding: 18px 20px 24px; }
.sl-drawer-loading { padding: 40px 20px; color: var(--dsw-alias-label-secondary); font-size: 13px; }
.sl-drawer-error { padding: 40px 20px; color: var(--dsw-static-red-400); font-size: 13px; }
.sl-drawer-foot { display: flex; align-items: center; gap: 10px; padding: 12px 20px; border-top: 1px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-layer-1); }
.sl-foot-state { font-size: 12px; color: var(--dsw-alias-label-secondary); }
.sl-dirty { font-size: 11.5px; color: var(--dsw-alias-state-warn-primary, #d68a1c); }

.sl-field { margin-bottom: 16px; }
.sl-label { display: flex; align-items: center; gap: 8px; font-size: 12.5px; font-weight: 600; margin-bottom: 7px; color: var(--dsw-alias-label-primary); }
.sl-label-action { margin-left: auto; font-weight: 400; }
.sl-hint { margin-top: 7px; font-size: 11.5px; line-height: 1.65; color: var(--dsw-alias-label-secondary); }
.sl-input { width: 100%; box-sizing: border-box; padding: 8px 11px; border-radius: 9px; border: 1px solid var(--dsw-alias-border-l3); background: var(--dsw-alias-button-ghost-active-fill); color: var(--dsw-alias-label-primary); font-size: 12.5px; font-family: inherit; line-height: 1.6; resize: vertical; }
.sl-input:focus { outline: none; border-color: var(--dsw-alias-brand-primary); }
.sl-input:disabled { opacity: .72; cursor: default; }
.sl-mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
.sl-editor { min-height: 220px; }
.sl-inline { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.sl-preview { margin: 0; padding: 12px; min-height: 220px; border-radius: 9px; border: 1px solid var(--dsw-alias-border-l3); background: var(--dsw-alias-bg-layer-2); font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; line-height: 1.7; white-space: pre-wrap; color: var(--dsw-alias-label-primary); }
.sl-muted { font-size: 12.5px; color: var(--dsw-alias-label-secondary); }
.sl-list { margin: 0; padding-left: 18px; font-size: 12.5px; line-height: 1.9; }

.sl-subtabs { display: flex; align-items: center; gap: 22px; border-bottom: 1px solid var(--dsw-alias-border-l2); margin: 20px 0 16px; flex-wrap: wrap; }
.sl-subtabs > button { height: 38px; padding: 0; border: 0; background: none; color: var(--dsw-alias-label-secondary); font-size: 12.5px; font-family: inherit; cursor: pointer; position: relative; white-space: nowrap; }
.sl-subtabs > button[data-on="true"] { color: var(--dsw-alias-label-primary); font-weight: 600; }
.sl-subtabs > button[data-on="true"]::after { content: ""; position: absolute; left: 0; right: 0; bottom: -1px; height: 2px; border-radius: 2px; background: var(--dsw-alias-label-primary); }
.sl-pane { min-height: 180px; }
.sl-pane h3 { font-size: 13px; font-weight: 600; margin: 0 0 12px; }
.sl-pane-head { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; }
.sl-pane-head h3 { margin: 0; }
.sl-table { width: 100%; border-collapse: collapse; font-size: 12px; }
.sl-table th, .sl-table td { text-align: left; padding: 8px 10px; border-bottom: 1px solid var(--dsw-alias-border-l2); }
.sl-table th { color: var(--dsw-alias-label-secondary); font-weight: 600; }
.sl-file-row { padding: 6px 0; font-size: 12px; color: var(--dsw-alias-label-secondary); }
.sl-file-edit { display: flex; flex-direction: column; gap: 6px; margin-bottom: 12px; }

.sl-readonly-note { margin-bottom: 16px; padding: 9px 12px; border-radius: 9px; border: 1px solid var(--dsw-alias-border-l3); background: var(--dsw-alias-bg-layer-2); font-size: 12px; color: var(--dsw-alias-label-secondary); }
.sl-banner { margin-bottom: 16px; padding: 9px 12px; border-radius: 9px; font-size: 12px; color: var(--dsw-static-red-400); background: color-mix(in srgb, var(--dsw-static-red-400) 12%, transparent); border: 1px solid color-mix(in srgb, var(--dsw-static-red-400) 32%, transparent); }
.sl-radio-group { display: flex; gap: 22px; margin-bottom: 18px; flex-wrap: wrap; }
.sl-radio { display: inline-flex; align-items: center; gap: 8px; font-size: 12.5px; cursor: pointer; }
.sl-radio input { accent-color: var(--dsw-alias-brand-primary); }
.sl-toast { position: fixed; left: 50%; bottom: 28px; transform: translateX(-50%); padding: 8px 15px; border-radius: 10px; background: var(--dsw-alias-label-primary); color: var(--dsw-alias-bg-base); font-size: 12.5px; z-index: 60; max-width: 70vw; box-shadow: 0 10px 24px rgba(0,0,0,.28); }

@media (max-width: 720px) {
  .sl-inline { grid-template-columns: 1fr; }
  .sl-grid, .sl-mcp-grid { grid-template-columns: 1fr; }
  .sl-drawer { width: 100%; border-left: 0; }
}
`;

    /* ───────────── plugin ───────────── */

    const inject = ['slots', 'layout', 'locale'];

    function apply(ctx) {
      ctx.effect(() => {
        const style = document.createElement('style');
        style.setAttribute('data-skill-library-style', '');
        style.textContent = CSS;
        document.head.appendChild(style);
        return () => { style.remove(); };
      }, 'skill-library: styles');

      ctx.effect(() => ctx.locale.register(NS, DICT), 'skill-library: dictionaries');

      // Built-in MCP rows are owned by connector plugins, so the only useful action here is a jump
      // to the Plugins page (`panel` key `plugins`), where each connector exposes its account card.
      const openPlugins = () => {
        try {
          ctx.layout.selectPanel('plugins');
        } catch (error) {
          console.warn('[skill-library] the plugins page could not be opened', error);
        }
      };

      // `domains.skills` is the sidebar entry for the skill library; a lower priority renders
      // inside that key's cell, so this page replaces the read-only list shipped by
      // @local/dsh-sidebar-domains. `skills.library` stays as a direct key for profiles without it.
      const registerPage = (key, priority) => ctx.slots.inject('main', () => ctx.slots.register({
        name: 'main',
        key,
        priority,
        locale: NS,
        inject: () => ({ openPlugins }),
      }, SkillLibraryPage));
      registerPage(PAGE_KEY, -1);
      registerPage('skills.library', 0);
    }

    return { inject, apply, NS, PAGE_KEY };
  },
});
