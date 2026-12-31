window.__ModuleLoader__.load({
  id: '@local/dsh-agent-studio',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useCallback, useEffect, useMemo, useRef, useState } = React;

    const NS = 'agentStudio';
    const API = '/api/agent-studio';
    const MAIN_KEY = 'agents.studio';
    const SHADOW_KEY = 'domains.agents';

    const CATEGORIES = ['编程', '投研', '内容', '办公'];
    const PERMISSIONS = [
      { value: 'read-only', label: 'read-only' },
      { value: 'workspace-write', label: 'workspace-write' },
      { value: 'danger-full-access', label: 'danger-full-access' },
    ];

    /** Role templates: prefilled responsibility and delivery examples, never plugins or skills. */
    const ROLE_TEMPLATES = [
      
    ];

    const TAB_LABELS = [
      { key: 'identity', label: '身份' },
      { key: 'task', label: '任务' },
      { key: 'caps', label: '技能与工具' },
      { key: 'out', label: '产物与门禁' },
    ];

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
        category: '编程',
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

    function verdictOf(agent, otherIds) {
      const issues = [];
      const add = (level, text, key) => issues.push({ level, text, tab: TAB_OF_ISSUE[key] || 'out' });
      const criteria = (agent.identity.criteria || []).map(item => String(item || '').trim()).filter(Boolean);

      if (!String(agent.name || '').trim()) add('error', '名称还没填', 'name');
      if (!/^[a-z][a-z0-9-]*$/.test(agent.id || '')) add('error', '标识 id 需小写字母开头，只能含小写字母、数字、连字符', 'id');
      if (Array.isArray(otherIds) && otherIds.includes(agent.id)) add('error', '标识 id 与其他智能体重复', 'id');
      if (!String(agent.identity.prefix || '').trim()) add('error', '角色与边界为空，它不知道自己要做什么', 'prefix');
      if (criteria.length === 0) add('error', '完成判据为空，模型会自己宣布完成', 'criteria');
      if (!agent.tools || agent.tools.length === 0) add('error', '没有勾选任何内置工具', 'tools');

      if (!String(agent.delivery.notes || '').trim()) add('warn', '交付说明为空，产物会散落在对话里', 'delivery');
      if (!(agent.tools || []).includes('present') && String(agent.delivery.notes || '').trim()) add('warn', '写了交付说明但没开「交付卡片」', 'delivery');
      if (agent.skills.enabled && agent.skills.mode === 'pack' && agent.skills.ids.length === 0) add('warn', '按技能集引用但一个技能都没选', 'skills');
      if (!agent.skills.enabled && agent.skills.ids.length > 0) add('warn', `已关闭技能调用，但还引用着 ${agent.skills.ids.length} 个技能`, 'skills');
      if (agent.mcp.mode === 'dedicated' && agent.mcp.ids.length === 0) add('info', '选了「仅本智能体」但没选 MCP 服务', 'mcp');
      if (agent.git.enabled && !String(agent.git.repo || '').trim()) add('error', '已启用 Git 归档但仓库本地路径为空', 'git');
      if (agent.git.enabled && agent.git.push === 'push' && !String(agent.git.remote || '').trim()) add('warn', '推送策略是「提交并推送」但远端地址为空', 'git');
      if (!agent.git.enabled) add('info', '未启用 Git 归档，产物只留在本地工作区', 'git');
      if (agent.model.fixed && !String(agent.model.model || '').trim()) add('warn', '已开启固定模型但 model 为空', 'model');
      if (agent.identity.complete) add('warn', '完全接管系统提示词会抑制补充约束与其他指导', 'prefix');
      if (agent.gates.permission === 'danger-full-access' && agent.gates.approval === 'never') add('warn', '全权限 + 不审批，只适合一次性任务', 'gates');
      if (!agent.gates.planMode && !agent.gates.guard) add('warn', '既没有计划审批也没有循环卫生', 'gates');

      const capability = (agent.tools || []).length + (agent.skills.enabled ? agent.skills.ids.length : 0);
      const min = [
        { key: '名称', label: '名称', ok: Boolean(String(agent.name || '').trim()), tab: 'identity' },
        { key: '角色与边界', label: '角色与边界', ok: Boolean(String(agent.identity.prefix || '').trim()), tab: 'identity' },
        { key: '完成判据', label: '完成判据', ok: criteria.length > 0, tab: 'task' },
        { key: '模型', label: '模型', ok: !agent.model.fixed || Boolean(String(agent.model.model || '').trim()), tab: 'identity' },
        { key: '能力', label: '能力', ok: capability > 0, tab: 'caps' },
        { key: '交付说明', label: '交付说明', ok: Boolean(String(agent.delivery.notes || '').trim()), tab: 'out' },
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
      const payload = await response.json().catch(() => ({ ok: false, error: '服务端返回了非 JSON 内容' }));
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
          optional ? h('span', { className: 'ags-tag-opt' }, '可选') : null,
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
        h('button', { type: 'button', className: 'ags-banner-x', 'aria-label': '关闭', onClick: onClose }, '×'),
      );
    }

    function Guide({ min, onJump }) {
      return h(
        'div',
        { className: 'ags-guide' },
        h('span', { className: 'ags-guide-title' }, '补齐这 6 项才算能交付：'),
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
        return h('span', { className: 'ags-badge', 'data-kind': 'broken', title: agent.preset.broken }, '装配失败');
      }
      if (agent.ready && agent.declared) return h('span', { className: 'ags-badge', 'data-kind': 'ready' }, '可交付');
      if (agent.ready) {
        return h('span', {
          className: 'ags-badge',
          'data-kind': 'pending',
          title: agent.declarationError
            ? `未注册为 preset：${agent.declarationError}`
            : '已就绪，但还没注册为 preset：打开它点一次「保存」即可，之后就能在预设选择器里选到',
        }, '未注册');
      }
      return h('span', { className: 'ags-badge', 'data-kind': 'draft' }, '草稿');
    }

    function AgentCard({ agent, onOpen, onUse }) {
      const icon = agent.category === '安全' ? '⛨' : agent.category === '投研' ? '◧' : agent.category === '内容' ? '✎' : '⌘';
      const tags = (agent.tags || []).slice(0, 5);
      return h(
        'article',
        { className: 'ags-card' },
        h(
          'div',
          { className: 'ags-card-top' },
          h('span', { className: 'ags-card-icon', 'aria-hidden': true }, icon),
          h(StatusBadge, { agent }),
        ),
        h('h3', { className: 'ags-card-name' }, agent.name || '未命名智能体'),
        h('p', { className: 'ags-card-desc' }, agent.description || '还没写用途说明。'),
        h(
          'div',
          { className: 'ags-card-tags' },
          tags.length > 0
            ? tags.map(tag => h('span', { key: tag, className: 'ags-card-tag' }, tag))
            : h('span', { className: 'ags-card-tag' }, '未打标签'),
        ),
        h('div', { className: 'ags-card-divider' }),
        h(
          'div',
          { className: 'ags-card-meta' },
          h('span', null, h('b', null, String(agent.skills.enabled ? agent.skills.ids.length : 0)), ' 技能'),
          h('span', null, h('b', null, String((agent.tools || []).length)), ' 工具'),
          agent.git.enabled ? h('span', null, 'Git 归档') : null,
          agent.preset && !agent.preset.broken ? h('span', null, 'preset 已注册') : null,
        ),
        h('div', { className: 'ags-card-version' }, `${agent.id}  ·  ${String(agent.updatedAt || '').slice(0, 16).replace('T', ' ')}`),
        h(
          'div',
          { className: 'ags-card-actions' },
          h('button', { type: 'button', className: 'ags-card-open', onClick: () => onOpen(agent) }, '查看智能体 →'),
          h('button', { type: 'button', className: 'ags-card-use', title: '用这个智能体开始一个新任务', disabled: !agent.ready, onClick: () => onUse(agent) }, '用它开始'),
        ),
      );
    }

    function ListView({ data, phase, error, query, setQuery, status, setStatus, category, setCategory, onOpen, onCreate, onUse, onReload }) {
      const agents = (data && data.agents) || [];
      const filtered = agents.filter((agent) => {
        if (status === 'ready' && !(agent.ready && agent.declared && !(agent.preset && agent.preset.broken))) return false;
        if (status === 'draft' && agent.ready) return false;
        if (category !== 'all' && agent.category !== category) return false;
        const needle = query.trim().toLowerCase();
        if (!needle) return true;
        return [agent.name, agent.description, agent.id, agent.category, (agent.tags || []).join(' ')]
          .join(' ').toLowerCase().includes(needle);
      });

      return h(
        'section',
        { className: 'ags-page', 'aria-label': '智能体' },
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
              h('h1', null, '智能体'),
              h('div', { className: 'ags-head-spacer' }),
              h('button', { type: 'button', className: 'ags-btn ags-btn-primary', onClick: onCreate }, '新建智能体'),
            ),
            h(
              'div',
              { className: 'ags-toolbar' },
              h('h2', null, '业务智能体'),
              h(
                'div',
                { className: 'ags-search' },
                h('input', {
                  value: query,
                  placeholder: '搜索名称、分类、负责人或标签',
                  'aria-label': '搜索智能体',
                  onChange: event => setQuery(event.target.value),
                }),
              ),
              h('div', { className: 'ags-toolbar-grow' }),
              h(
                'select',
                { className: 'ags-select', value: status, 'aria-label': '按状态筛选', onChange: event => setStatus(event.target.value) },
                h('option', { value: 'all' }, '全部状态'),
                h('option', { value: 'ready' }, '可交付'),
                h('option', { value: 'draft' }, '草稿'),
              ),
              h(
                'select',
                { className: 'ags-select', value: category, 'aria-label': '按类别筛选', onChange: event => setCategory(event.target.value) },
                h('option', { value: 'all' }, '全部类别'),
                ...CATEGORIES.map(item => h('option', { key: item, value: item }, item)),
              ),
            ),
            phase === 'loading'
              ? h('div', { className: 'ags-empty', role: 'status' }, error || '正在读取智能体…')
              : phase === 'failed'
                ? h(
                  'div',
                  { className: 'ags-empty', role: 'alert' },
                  h('div', null, error || '智能体列表读取失败'),
                  h('button', { type: 'button', className: 'ags-btn', onClick: onReload }, '重试'),
                )
                : filtered.length === 0
                  ? h(
                    'div',
                    { className: 'ags-empty-tile' },
                    h('h2', null, agents.length === 0 ? '还没有智能体' : '没有匹配的智能体'),
                    h('p', null, agents.length === 0
                      ? '新建一个：写清身份、完成判据和交付说明，保存后它就是一个可直接开任务的 preset。'
                      : '清空搜索条件，或换个筛选。'),
                    h('button', { type: 'button', className: 'ags-btn ags-btn-primary', onClick: onCreate }, '新建智能体'),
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
                `文档目录：${data.meta.storeDir}`,
                data.meta.skills.length > 0 ? ` · 技能库 ${data.meta.skills.length} 个` : ' · 技能库为空',
                data.meta.mcps.length > 0 ? ` · MCP ${data.meta.mcps.length} 个` : ' · 未登记 MCP',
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
            placeholder: '能看到的东西，例如：报告含 A/B/C 三节且每条事实带来源',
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
              'aria-label': '删除这条判据',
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
          '+ 增加一条',
        ),
      );
    }

    function EditorView({
      draft, setDraft, meta, others, savedAt, busy, banner, onCloseBanner, tab, setTab, onBack, onSave,
      onDelete, onDuplicate, onUse, menuOpen, setMenuOpen, presetNote,
    }) {
      const verdict = verdictOf(draft, others);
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
          ? { text: banner.text, items: verdict.errors.map(issue => issue.text), issues: verdict.errors }
          : null)
        : banner;

      const patch = (next) => setDraft(prev => ({ ...prev, ...next }));
      const patchSection = (section, next) => setDraft(prev => ({ ...prev, [section]: { ...prev[section], ...next } }));

      const skills = (meta && meta.skills) || [];
      const mcps = (meta && meta.mcps) || [];
      const tools = (meta && meta.tools) || [];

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
        { className: 'ags-page', 'aria-label': '新建智能体' },
        h(
          'div',
          { className: 'ags-scroll' },
          h(
            'div',
            { className: 'ags-inner ags-inner-edit' },
            h(
              'div',
              { className: 'ags-edit-top' },
              h('button', { type: 'button', className: 'ags-link', onClick: onBack }, '← 返回列表'),
              h('div', { className: 'ags-edit-top-right' }, savedAt ? h('span', { className: 'ags-saved' }, savedAt) : null),
            ),
            h(
              'div',
              { className: 'ags-title-row' },
              h('h1', null, draft.name ? `编辑智能体：${draft.name}` : '新建智能体'),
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
                  '更多操作',
                ),
                menuOpen
                  ? h(
                    'div',
                    { className: 'ags-menu' },
                    h('button', { type: 'button', onClick: () => { setMenuOpen(false); onDuplicate(); } }, '复制这个智能体'),
                    h('button', {
                      type: 'button',
                      disabled: !verdict.ready,
                      onClick: () => { setMenuOpen(false); onUse(); },
                    }, '用它开始任务'),
                    h('div', { className: 'ags-menu-sep' }),
                    h('button', {
                      type: 'button',
                      className: 'ags-menu-danger',
                      onClick: () => { setMenuOpen(false); onDelete(); },
                    }, '删除'),
                  )
                  : null,
              ),
              h('button', {
                type: 'button',
                className: 'ags-btn ags-btn-primary',
                disabled: busy,
                onClick: onSave,
              }, busy ? '保存中…' : '保存'),
            ),
            shownBanner ? h(Banner, { text: shownBanner.text, items: shownBanner.items, onClose: onCloseBanner }) : null,
            h(
              'nav',
              { className: 'ags-tabs', role: 'tablist' },
              ...TAB_LABELS.map(item => h(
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
                h('span', null, '最小可交付集'),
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
                h('p', { className: 'ags-lead' }, '名称与一句话职责，其他按需补充。'),
                h(
                  'div',
                  { className: 'ags-panel ags-panel-dashed' },
                  h('h3', null, '从常见角色开始'),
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
                      template.name,
                      h('span', { className: 'ags-role-arrow', 'aria-hidden': true }, '↗'),
                    )),
                  ),
                  h('div', { className: 'ags-role-note' }, '填入可编辑的职责与交付示例，技能和工具需自行选择。'),
                ),
                h(
                  'div',
                  { className: 'ags-panel' },
                  h(
                    'div',
                    { className: 'ags-inline' },
                    h(
                      Field,
                      { label: '名称', required: true },
                      h('input', {
                        className: 'ags-input',
                        value: draft.name,
                        placeholder: '例如：漏洞情报分析员',
                        'data-invalid': !String(draft.name || '').trim() && banner ? 'true' : undefined,
                        onChange: event => patch({ name: event.target.value }),
                      }),
                    ),
                    h(
                      Field,
                      {
                        label: '标识 id',
                        required: true,
                        hint: h('span', null, '小写字母开头，注册为 preset 后就是它的身份，创建后不要改。'),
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
                    { label: '用途说明' },
                    h('textarea', {
                      className: 'ags-input',
                      rows: 2,
                      value: draft.description,
                      placeholder: '一句话说明这个智能体负责什么',
                      onChange: event => patch({ description: event.target.value }),
                    }),
                  ),
                  h(
                    'div',
                    { className: 'ags-inline' },
                    h(
                      Field,
                      { label: '类别' },
                      h(
                        'select',
                        {
                          className: 'ags-input',
                          value: draft.category,
                          onChange: event => patch({ category: event.target.value }),
                        },
                        ...CATEGORIES.map(item => h('option', { key: item, value: item }, item)),
                      ),
                    ),
                    h(
                      Field,
                      { label: '业务标签', optional: true, hint: '用逗号分隔，显示在卡片上，也用于搜索。' },
                      h('input', {
                        className: 'ags-input ags-mono',
                        value: (draft.tags || []).join(', '),
                        placeholder: '规则库发布, IPS, 灰度运营',
                        onChange: event => patch({
                          tags: event.target.value.split(/[,，]/).map(item => item.trim()).filter(Boolean),
                        }),
                      }),
                    ),
                  ),
                  h(
                    Field,
                    {
                      label: '角色与边界',
                      required: true,
                      hint: h('span', null, '写进 persona.prefix，是唯一能改掉「它怎么理解任务」的地方。'),
                      action: h('button', {
                        type: 'button',
                        className: 'ags-btn ags-btn-tiny',
                        onClick: () => patchSection('identity', {
                          prefix: '你是<角色>，负责<边界>，语言中文。\n交付前必须满足：<可验证的完成判据>。\n交付物形态：<文件/文档/报告>，落点<路径>。\n约束：<不做什么>。遇到审批被拒、工具超时、同一操作失败两次，停下来说明卡点并给替代方案，不要自行绕过。',
                        }),
                      }, '插入模板'),
                    },
                    h('textarea', {
                      className: 'ags-input ags-mono',
                      rows: 8,
                      value: draft.identity.prefix,
                      placeholder: '你是谁、负责什么、不做什么、语言与口吻',
                      'data-invalid': !String(draft.identity.prefix || '').trim() && banner ? 'true' : undefined,
                      onChange: event => patchSection('identity', { prefix: event.target.value }),
                    }),
                  ),
                  h(
                    Field,
                    { label: '补充约束', optional: true, hint: '写进 persona.suffix，渲染在主要指导之后。' },
                    h('textarea', {
                      className: 'ags-input',
                      rows: 2,
                      value: draft.identity.suffix,
                      placeholder: '输出格式、命名规范、必须引用的资料',
                      onChange: event => patchSection('identity', { suffix: event.target.value }),
                    }),
                  ),
                  h(SwitchRow, {
                    checked: draft.identity.complete,
                    onChange: value => patchSection('identity', { complete: value }),
                    title: '完全接管系统提示词',
                    hint: '开启后 prefix 成为整段系统提示词，补充约束与其他指导全部被抑制。',
                  }),
                ),
                h(
                  'div',
                  { className: 'ags-panel' },
                  h('h3', null, '运行配置'),
                  h('div', { className: 'ags-panel-hint' }, '模型固定与否，决定成本与稳定性。'),
                  h(SwitchRow, {
                    checked: draft.model.fixed,
                    onChange: value => patchSection('model', { fixed: value }),
                    title: '为这个智能体固定模型',
                    hint: '关闭则跟随 profile 默认模型，换了默认它也跟着换。',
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
                          h('option', { value: 'inherit' }, '继承'),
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
                h('p', { className: 'ags-lead' }, '先写清「做完的样子」，再谈怎么跑。'),
                h(
                  'div',
                  { className: 'ags-panel' },
                  h(
                    Field,
                    {
                      label: '目标陈述',
                      optional: true,
                      hint: '配合 tool-goal 长期留存，重启或恢复会话后目标不丢。',
                    },
                    h('textarea', {
                      className: 'ags-input',
                      rows: 2,
                      value: draft.identity.goal,
                      placeholder: '例如：每天 09:00 汇总安全牛/FreeBuf 最新文章，输出趋势判断',
                      onChange: event => patchSection('identity', { goal: event.target.value }),
                    }),
                  ),
                  h(
                    Field,
                    {
                      label: '完成判据',
                      required: true,
                      hint: '判据会被写进系统提示词并要求逐条自查；判据为空时模型会自己宣布完成。',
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
                  h('h3', null, '执行方式'),
                  h('div', { className: 'ags-panel-hint' }, '决定它怎么一步步推进，而不是怎么想。'),
                  h(SwitchRow, {
                    checked: draft.gates.planMode,
                    onChange: value => patchSection('gates', { planMode: value }),
                    title: '先计划、经批准再执行',
                    hint: '插入 plan-mode：计划经 exit_plan_mode 提交，批准前不动文件。',
                  }),
                  h(SwitchRow, {
                    checked: draft.gates.todo,
                    onChange: value => patchSection('gates', { todo: value }),
                    title: '任务清单',
                    hint: 'tool-todo，长任务可见进度。',
                  }),
                  h(SwitchRow, {
                    checked: draft.gates.goalDriver,
                    onChange: value => patchSection('gates', { goalDriver: value }),
                    title: '目标未完成时提醒续行',
                    hint: '记入文档，由你在会话里决定是否追加上下文；不会自动多跑轮次。',
                  }),
                ),
              )
              : null,

            tab === 'caps'
              ? h(
                'div',
                { className: 'ags-pane' },
                h('p', { className: 'ags-lead' }, '技能与 MCP 都从技能库引用，这里不新建。'),
                h(
                  'div',
                  { className: 'ags-panel' },
                  h(SwitchRow, {
                    checked: draft.skills.enabled,
                    onChange: value => patchSection('skills', { enabled: value }),
                    title: '允许调用技能',
                    hint: 'skill-filesystem + tool-skill。关闭则技能整块不挂载。',
                  }),
                  draft.skills.enabled
                    ? h(
                      'div',
                      null,
                      h(
                        Field,
                        { label: '引用方式', hint: draft.skills.mode === 'pack'
                          ? '只挂技能库导出到本智能体的技能集目录，看不到库里其他技能；保存时会把选中的技能复制过去。'
                          : '直接挂技能库根目录，库里所有技能都可见，无法按智能体裁剪。' },
                        h(Seg, {
                          options: [
                            { value: 'pack', label: '按技能集引用' },
                            { value: 'all', label: '整库挂载' },
                          ],
                          value: draft.skills.mode,
                          onChange: value => patchSection('skills', { mode: value }),
                        }),
                      ),
                      h(
                        Field,
                        {
                          label: '从技能库引用',
                          optional: true,
                          hint: skills.length === 0
                            ? '技能库为空：把技能放进 ~/.dsh/skills 或 ~/.agents/skills（<name>/SKILL.md）后刷新。'
                            : undefined,
                          action: h(
                            'span',
                            { className: 'ags-label-links' },
                            h('button', {
                              type: 'button',
                              className: 'ags-label-link',
                              onClick: () => patchSection('skills', { ids: skills.map(item => item.id) }),
                            }, '全选'),
                            h('button', {
                              type: 'button',
                              className: 'ags-label-link',
                              onClick: () => patchSection('skills', { ids: [] }),
                            }, '清空'),
                          ),
                        },
                        h(
                          'div',
                          { className: 'ags-picklist' },
                          ...(skills.length === 0
                            ? [h('div', { key: 'none', className: 'ags-pick-empty' }, '技能库还没有技能。')]
                            : skills.map(skill => h(
                              'button',
                              {
                                key: skill.id,
                                type: 'button',
                                className: 'ags-pick',
                                'data-on': draft.skills.ids.includes(skill.id) ? 'true' : 'false',
                                onClick: () => skillToggle(skill.id),
                              },
                              h('span', { className: 'ags-pick-check', 'aria-hidden': true }, draft.skills.ids.includes(skill.id) ? '✓' : ''),
                              h(
                                'span',
                                { className: 'ags-pick-body' },
                                h('span', { className: 'ags-pick-name' }, skill.name, h('span', { className: 'ags-pick-code' }, skill.id)),
                                h('span', { className: 'ags-pick-desc' }, skill.description || '（无描述）'),
                              ),
                            ))),
                        ),
                      ),
                      draft.skills.mode === 'pack'
                        ? h(
                          Field,
                          {
                            label: '技能集目录（保存时生成）',
                            hint: meta && meta.packRoot
                              ? `导出的技能会复制到 ${meta.packRoot}\\${draft.id || '<id>'}，preset 的 customSkillDirs 指向它。`
                              : undefined,
                          },
                          h('div', { className: 'ags-path' }, `${(meta && meta.packRoot) || '~/.dsh/skill-packs'}\\${draft.id || '<id>'}`),
                        )
                        : null,
                      h(SwitchRow, {
                        checked: draft.skills.includeDefaultRoots,
                        onChange: value => patchSection('skills', { includeDefaultRoots: value }),
                        title: '同时扫描用户/项目根与内置技能',
                        hint: '开着能用到 ~/.dsh/skills、项目内与内置技能，但技能集就不是唯一来源。',
                      }),
                    )
                    : null,
                ),
                h(
                  'div',
                  { className: 'ags-panel' },
                  h('h3', null, 'MCP 连接'),
                  h('div', { className: 'ags-panel-hint' }, '引用 mcp-manager 已登记的服务，不在这里配命令和密钥。'),
                  h(
                    'div',
                    { className: 'ags-picklist' },
                    ...(mcps.length === 0
                      ? [h('div', { key: 'none', className: 'ags-pick-empty' }, 'mcp-manager 里还没有登记服务器。')]
                      : mcps.map(server => h(
                        'button',
                        {
                          key: server.name,
                          type: 'button',
                          className: 'ags-pick',
                          'data-on': draft.mcp.ids.includes(server.name) ? 'true' : 'false',
                          onClick: () => patchSection('mcp', {
                            ids: draft.mcp.ids.includes(server.name)
                              ? draft.mcp.ids.filter(item => item !== server.name)
                              : [...draft.mcp.ids, server.name],
                          }),
                        },
                        h('span', { className: 'ags-pick-check', 'aria-hidden': true }, draft.mcp.ids.includes(server.name) ? '✓' : ''),
                        h(
                          'span',
                          { className: 'ags-pick-body' },
                          h('span', { className: 'ags-pick-name' }, server.name, server.transport ? h('span', { className: 'ags-pick-code' }, server.transport) : null),
                          h('span', { className: 'ags-pick-desc' }, `状态 ${server.status}${server.configured ? ' · 已配置' : ''}`),
                        ),
                      ))),
                  ),
                  h(
                    Field,
                    { label: '挂载方式', hint: draft.mcp.mode === 'shared'
                      ? '走 mcp-manager 全局挂载：不重复建连接，但工具对所有智能体可见。'
                      : '在 preset 内单独放 mcp-client 行：只给这个智能体，代价是各自建连接。' },
                    h(Seg, {
                      options: [
                        { value: 'shared', label: '共享全局' },
                        { value: 'dedicated', label: '仅本智能体' },
                      ],
                      value: draft.mcp.mode,
                      onChange: value => patchSection('mcp', { mode: value }),
                    }),
                  ),
                ),
                h(
                  'div',
                  { className: 'ags-panel' },
                  h('h3', null, '内置工具'),
                  h('div', { className: 'ags-panel-hint' }, '勾选即插入对应插件行。pwsh/bash 按当前平台互斥。'),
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
                        title: tool.usable ? undefined : '当前平台不适用',
                        onClick: () => patch({
                          tools: draft.tools.includes(tool.key)
                            ? draft.tools.filter(item => item !== tool.key)
                            : [...draft.tools, tool.key],
                        }),
                      },
                      tool.label,
                    )),
                  ),
                ),
              )
              : null,

            tab === 'out'
              ? h(
                'div',
                { className: 'ags-pane' },
                h('p', { className: 'ags-lead' }, '产物怎么交、交到哪、出事时谁来兜底。'),
                h(
                  'div',
                  { className: 'ags-panel' },
                  h('h3', null, '交付'),
                  h('div', { className: 'ags-panel-hint' }, '不写清楚，结果只留在对话里。'),
                  h(
                    Field,
                    {
                      label: '交付说明',
                      required: true,
                      hint: '这段会写进系统提示词的「交付方式」段。',
                    },
                    h('textarea', {
                      className: 'ags-input',
                      rows: 3,
                      value: draft.delivery.notes,
                      placeholder: '例如：结论写成 markdown 放 workspace，正文给结论与可执行动作；完成后用交付卡片给出来',
                      'data-invalid': !String(draft.delivery.notes || '').trim() && banner ? 'true' : undefined,
                      onChange: event => patchSection('delivery', { notes: event.target.value }),
                    }),
                  ),
                  h(SwitchRow, {
                    checked: draft.delivery.showDiff,
                    onChange: value => patchSection('delivery', { showDiff: value }),
                    title: '改动留痕',
                    hint: '每个顶层轮次改了哪些文件可对比；由宿主提供，preset 内只做声明。',
                  }),
                ),
                h(
                  'div',
                  { className: 'ags-panel' },
                  h('h3', null, '归档'),
                  h('div', { className: 'ags-panel-hint' }, '不开归档，产物只留在本地工作区。'),
                  h(SwitchRow, {
                    checked: draft.git.enabled,
                    onChange: value => patchSection('git', { enabled: value }),
                    title: '启用 Git 归档',
                    hint: '交付物提交到指定仓库，换机器或清理会话后仍能拿回。',
                  }),
                  draft.git.enabled
                    ? h(
                      'div',
                      null,
                      h(
                        Field,
                        { label: '仓库本地路径', required: true, hint: '已 clone 的工作副本；归档走这个副本。' },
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
                        { label: '远端地址', optional: true },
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
                          { label: '分支' },
                          h('input', {
                            className: 'ags-input ags-mono',
                            value: draft.git.branch,
                            onChange: event => patchSection('git', { branch: event.target.value }),
                          }),
                        ),
                        h(
                          Field,
                          { label: '产物子目录' },
                          h('input', {
                            className: 'ags-input ags-mono',
                            value: draft.git.subdir,
                            onChange: event => patchSection('git', { subdir: event.target.value }),
                          }),
                        ),
                      ),
                      h(
                        Field,
                        { label: '提交信息模板', hint: '支持 {{agent}} {{date}} {{summary}} {{round}} 占位。' },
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
                          { label: '推送策略' },
                          h(
                            'select',
                            {
                              className: 'ags-input',
                              value: draft.git.push,
                              onChange: event => patchSection('git', { push: event.target.value }),
                            },
                            h('option', { value: 'push' }, '提交并推送'),
                            h('option', { value: 'commit' }, '只提交，不推送'),
                          ),
                        ),
                        h(
                          Field,
                          { label: '触发时机' },
                          h(
                            'select',
                            {
                              className: 'ags-input',
                              value: draft.git.trigger,
                              onChange: event => patchSection('git', { trigger: event.target.value }),
                            },
                            h('option', { value: 'round' }, '每个顶层轮次结束'),
                            h('option', { value: 'deliver' }, '调用交付卡片时'),
                          ),
                        ),
                      ),
                      h(
                        'div',
                        { className: 'ags-warn-box' },
                        '这张表先落在智能体文档里，还不会自动生成插件行：DSH 没有内置 git 工具包，归档需要一个额外的归档插件（archive_deliverable 工具 + 轮次结束钩子）。在它落地前，归档只能降级为 pwsh 命令 + 人设指令，没有幂等与门禁保护。',
                      ),
                    )
                    : null,
                ),
                h(
                  'div',
                  { className: 'ags-panel' },
                  h('h3', null, '门禁'),
                  h('div', { className: 'ags-panel-hint' }, '权限、审批、循环卫生与上下文预算。'),
                  h(
                    Field,
                    { label: '权限档', required: true, hint: '对应 profile 的 permission-presets 三档；preset 内不覆盖，避免与全局策略打架。' },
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
                      { label: '审批' },
                      h(
                        'select',
                        {
                          className: 'ags-input',
                          value: draft.gates.approval,
                          onChange: event => patchSection('gates', { approval: event.target.value }),
                        },
                        h('option', { value: 'ask' }, 'ask（每次询问）'),
                        h('option', { value: 'never' }, 'never（不询问）'),
                      ),
                    ),
                    h(
                      Field,
                      { label: '压缩阈值 thresholdChars' },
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
                    title: '循环卫生',
                    hint: '重复调用提醒与超时策略由宿主提供；勾选表示这个智能体必须带它。',
                  }),
                  h(SwitchRow, {
                    checked: draft.gates.compaction,
                    onChange: value => patchSection('gates', { compaction: value }),
                    title: '上下文压缩',
                    hint: '长任务不在 token 上限处崩，靠它把旧结果收窄。',
                  }),
                  h(SwitchRow, {
                    checked: draft.gates.progress,
                    onChange: value => patchSection('gates', { progress: value }),
                    title: '进度可见',
                    hint: '用户能看到它卡在哪一步。',
                  }),
                ),
              )
              : null,
          ),
        ),
      );
    }

    /* ───────────── page ───────────── */

    /** Survives remounts of the page so a tab switch never flashes「正在读取」. */
    const cache = { data: null };

    function AgentStudioPage({ startConversation }) {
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
          if (!payload || payload.ok !== true) throw new Error((payload && payload.error) || '读取失败');
          setData(payload);
          cache.data = payload;
          setError('');
          setPhase('ready');
        } catch (failure) {
          const message = failure instanceof TypeError ? '连不上本地服务，正在重试' : (failure instanceof Error ? failure.message : String(failure));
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
              text: payload.error || '保存失败',
              items: (payload.issues || []).filter(issue => issue.level === 'error').map(issue => issue.text),
              issues: payload.issues || [],
            });
            if (payload.tab) setTab(payload.tab);
            notify('先补齐必填项');
            return;
          }
          setBanner(null);
          setData({ agents: payload.agents || [], meta: payload.meta || meta });
          cache.data = { agents: payload.agents || [], meta: payload.meta || meta };
          setDraft(JSON.parse(JSON.stringify(payload.agent)));
          setSavedAt(`已保存 · ${new Date().toLocaleTimeString('zh-CN', { hour12: false })}`);
          if (payload.declaration && payload.declaration.declared === false) {
            notify(`已保存，但未注册为 preset：${payload.declaration.reason}`);
          } else if (payload.pack && payload.pack.missing && payload.pack.missing.length > 0) {
            notify(`已保存，但 ${payload.pack.missing.length} 个技能没找到源目录`);
          } else {
            notify('已保存并注册为 preset，新会话可直接选用');
          }
        } catch (failure) {
          setBanner({ text: `保存失败：${failure instanceof Error ? failure.message : String(failure)}`, items: [] });
        } finally {
          setBusy(false);
        }
      };

      const remove = async () => {
        if (!draft) return;
        if (!window.confirm(`删除「${draft.name || draft.id}」？文档、技能集和 preset 声明都会移除。`)) return;
        const payload = await api.remove(draft.id);
        if (payload.ok !== true) {
          notify(payload.error || '删除失败');
          return;
        }
        setData({ agents: payload.agents || [], meta: payload.meta || meta });
        cache.data = { agents: payload.agents || [], meta: payload.meta || meta };
        setMode('list');
        notify('已删除');
      };

      const duplicate = async () => {
        if (!draft) return;
        const payload = await api.duplicate(draft.id);
        if (payload.ok !== true) {
          notify(payload.error || '复制失败');
          return;
        }
        setData({ agents: payload.agents || [], meta: payload.meta || meta });
        cache.data = { agents: payload.agents || [], meta: payload.meta || meta };
        setDraft(JSON.parse(JSON.stringify(payload.agent)));
        setSavedAt('');
        notify('已复制为新智能体，改完再保存');
      };

      const useAgent = (agent) => {
        if (!agent.ready) {
          notify('还有必填项没完成，先保存');
          return;
        }
        if (typeof startConversation !== 'function') {
          notify('当前环境不支持直接开新会话');
          return;
        }
        try {
          startConversation({ agentPreset: agent.id });
          notify(`已用「${agent.name || agent.id}」开新会话`);
        } catch (failure) {
          notify('开新会话失败，请从新会话入口手动选择这个智能体');
        }
      };

      if (mode === 'edit' && draft) {
        const presetNote = (() => {
          const known = agents.find(agent => agent.id === draft.id);
          if (known && known.preset && known.preset.broken) {
            return { kind: 'broken', text: 'preset 装配失败', detail: known.preset.broken };
          }
          if (known && known.preset) return { kind: 'ok', text: 'preset 已注册' };
          if (known && known.declarationError) {
            return { kind: 'broken', text: '未注册', detail: `未注册为 preset：${known.declarationError}` };
          }
          return { kind: 'muted', text: '尚未注册为 preset', detail: '点一次「保存」，它会注册成 preset 并出现在预设选择器里' };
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

.ags-tabs { display: flex; align-items: center; gap: 22px; border-bottom: 1px solid var(--dsw-alias-border-l2); }
.ags-tabs > button { height: 42px; padding: 0; border: 0; background: none; color: var(--dsw-alias-label-secondary); font-size: 13.5px; font-family: inherit; cursor: pointer; position: relative; display: flex; align-items: center; gap: 5px; }
.ags-tabs > button:hover { color: var(--dsw-alias-label-primary); }
.ags-tabs > button[data-on="true"] { color: var(--dsw-alias-label-primary); font-weight: 600; }
.ags-tabs > button[data-on="true"]::after { content: ""; position: absolute; left: 0; right: 0; bottom: -1px; height: 2px; border-radius: 2px; background: var(--dsw-alias-label-primary); }
.ags-tab-dot { width: 5px; height: 5px; border-radius: 50%; background: var(--dsw-static-red-400); display: none; }
.ags-tabs > button[data-err="true"] .ags-tab-dot { display: block; }
.ags-progress { margin-left: auto; display: flex; align-items: center; gap: 8px; font-size: 11.5px; color: var(--dsw-alias-label-secondary); }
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
.ags-seg button[data-on="true"] { background: var(--dsw-alias-appearance-selected-fill); color: var(--dsw-alias-label-primary); font-weight: 600; }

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

    const inject = ['slots', 'layout', 'uiWorkspace'];

    function apply(ctx) {
      ctx.effect(() => {
        const style = document.createElement('style');
        style.setAttribute('data-agent-studio-style', '');
        style.textContent = CSS;
        document.head.appendChild(style);
        return () => { style.remove(); };
      }, 'agent-studio: styles');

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

      // Two panel keys, one component. `domains.agents` shadows the read-only preset browser
      // shipped by @local/dsh-sidebar-domains (lower priority renders inside a keyed cell), so
      // the sidebar entry「智能体」lands on this page; `agents.studio` stays as a direct key for
      // profiles without that plugin.
      const registerPage = (key, priority) => ctx.slots.inject('main', () => ctx.slots.register({
        name: 'main',
        key,
        priority,
        inject: () => ({ startConversation }),
      }, AgentStudioPage));
      registerPage(SHADOW_KEY, -1);
      registerPage(MAIN_KEY, 0);
    }

    return { inject, apply, NS, MAIN_KEY };
  },
});
