/**
 * Host half of the agent studio bundle.
 *
 * Owns the agent documents (one JSON file per agent), turns each document into a real
 * `@deepseek-ai/dsh-agent-preset` declaration, and serves the studio's small HTTP API.
 * A save writes the document, exports the chosen skill pack, and re-registers the preset
 * through `ctx.agentPresets.register()`, so a saved agent is selectable for new sessions
 * without restarting the Host. The registry keeps no write-back interface of its own:
 * deletion unregisters the declaration and the document, nothing more.
 */

'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const NS = 'agent-studio';
const API_PREFIX = '/api/agent-studio';
const DOC_VERSION = 1;

/** Row identities taken from the shipped standard preset; a row name that is not a real
 * package fails the mount, so this table is the only place tool rows are spelled out. */
const TOOL_ROWS = {
  pwsh: { id: 'tool-pwsh', name: '@deepseek-ai/dsh-tool-pwsh', label: 'PowerShell', platforms: ['win32'] },
  bash: { id: 'tool-bash', name: '@deepseek-ai/dsh-tool-bash', label: 'Bash', platforms: ['linux', 'darwin'] },
  fs: { id: 'tool-fs', name: '@deepseek-ai/dsh-tool-fs', label: 'tool.fs' },
  fsSearch: { id: 'tool-fs-search', name: '@deepseek-ai/dsh-tool-fs-search', label: 'tool.fsSearch', config: { sampleOverCapGlobResults: false } },
  jobs: { id: 'tool-jobs', name: '@deepseek-ai/dsh-tool-jobs', label: 'tool.jobs' },
  schedule: { id: 'tool-schedule', name: '@deepseek-ai/dsh-tool-schedule', label: 'tool.schedule' },
  todo: { id: 'tool-todo', name: '@deepseek-ai/dsh-tool-todo', label: 'tool.todo', config: { allowParallelInProgress: true } },
  web: { id: 'tool-web', name: '@deepseek-ai/dsh-tool-web', label: 'tool.web', config: { fetch: true, searchTimeoutMs: 60000 } },
  document: { id: 'tool-document', name: '@deepseek-ai/dsh-tool-document', label: 'tool.document' },
  cordis: { id: 'tool-cordis', name: '@deepseek-ai/dsh-tool-cordis', label: 'tool.cordis' },
  present: { id: 'present', name: '@deepseek-ai/dsh-tool-present', label: 'tool.present' },
  askUser: { id: 'tool-ask-user', name: '@deepseek-ai/dsh-tool-ask-user', label: 'tool.askUser' },
  subagent: {
    id: 'tool-subagent',
    name: '@deepseek-ai/dsh-tool-subagent',
    label: 'tool.subagent',
    config: { provider: 'spawn', toolName: 'subagent', modelSelection: true, modelDiscovery: true },
  },
  subagentFork: {
    id: 'tool-subagent-fork',
    name: '@deepseek-ai/dsh-tool-subagent',
    label: 'tool.subagentFork',
    config: { provider: 'fork', toolName: 'subagent_fork' },
  },
  subagentControl: { id: 'tool-subagent-control', name: '@deepseek-ai/dsh-tool-subagent-control', label: 'tool.subagentControl', config: { interrupt: false } },
};

const DEFAULT_TOOLS = ['pwsh', 'fs', 'fsSearch', 'web', 'document', 'present', 'askUser', 'jobs', 'subagent'];

/** Plan-mode section copied from the standard preset: it is what actually keeps the agent
 * non-mutating, so it travels with the row instead of being referenced. */
const PLAN_SECTION = [
  'You are in plan mode. Stay in plan mode until the user approves your plan through exit_plan_mode or switches the session mode.',
  'Explore first. Use non-mutating reads, searches and checks to ground the plan; do not edit files, run formatters or carry out the plan.',
  'Resolve discoverable facts by inspection; use ask_user_question only for user-owned choices inspection cannot answer.',
  'Make the plan decision-complete: goal and success criteria, changes grouped by area, edge cases, and acceptance criteria.',
  'When ready, call exit_plan_mode with the complete plan markdown as the only and final tool call of that response.',
].join(' ');

const PERMISSION_PRESETS = ['read-only', 'workspace-write', 'danger-full-access'];

function dshHome() {
  return process.env.DSH_HOME || path.join(os.homedir(), '.dsh');
}

function storeRoot() {
  return path.join(dshHome(), 'agent-studio');
}

function docsDir() {
  return path.join(storeRoot(), 'agents');
}

function packRoot() {
  return path.join(dshHome(), 'skill-packs');
}

function packDirOf(id) {
  return path.join(packRoot(), String(id || 'unnamed'));
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

/** Recreating a directory immediately after deleting it is not reliable on Windows: the removal is
 * still being finalised, or an anti-virus scan is holding the name, and `mkdir` answers EPERM/EBUSY.
 * The skill pack is deleted and rebuilt on every save, so it walks straight into that race. */
function ensureDirRetry(dir) {
  const wait = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
  let last;
  for (let attempt = 0; attempt < 6; attempt += 1) {
    try {
      ensureDir(dir);
      return;
    } catch (error) {
      last = error;
      if (error && error.code !== 'EPERM' && error.code !== 'EBUSY' && error.code !== 'EACCES') throw error;
      wait(120 * (attempt + 1));
    }
  }
  throw last;
}

function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return fallback;
  }
}

function writeJson(file, value) {
  ensureDir(path.dirname(file));
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
  fs.renameSync(tmp, file);
}

function nowIso() {
  return new Date().toISOString();
}

function asString(value, fallback = '') {
  return typeof value === 'string' ? value : fallback;
}

function asBool(value, fallback = false) {
  return typeof value === 'boolean' ? value : fallback;
}

function asArray(value) {
  return Array.isArray(value) ? value.filter(item => typeof item === 'string') : [];
}

function asNumber(value, fallback) {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function oneLine(value) {
  return String(value || '').replace(/\s+/g, ' ').trim();
}

/* ────────────────────────── document ────────────────────────── */

function emptyAgent(overrides = {}) {
  const stamp = nowIso();
  return {
    version: DOC_VERSION,
    id: 'agent',
    name: '',
    description: '',
    category: 'code',
    tags: [],
    order: 10,
    identity: {
      prefix: '',
      suffix: '',
      complete: false,
      goal: '',
      criteria: [],
    },
    model: {
      fixed: false,
      provider: 'deepseek-account',
      model: 'deepseek-flash',
      reasoningEffort: 'inherit',
    },
    skills: {
      enabled: true,
      mode: 'pack',
      ids: [],
    },
    mcp: {
      mode: 'shared',
      ids: [],
    },
    tools: DEFAULT_TOOLS.slice(),
    delivery: {
      notes: '',
      showDiff: true,
    },
    git: {
      enabled: false,
      repo: '',
      remote: '',
      branch: 'main',
      subdir: 'agents/{{id}}/',
      commitTemplate: 'chore(deliverable): {{agent}} {{date}} {{summary}}',
      push: 'push',
      trigger: 'round',
      credentials: 'manager',
    },
    gates: {
      permission: 'workspace-write',
      approval: 'ask',
      planMode: true,
      todo: true,
      goalDriver: false,
      guard: true,
      compaction: true,
      thresholdChars: 8192,
      progress: true,
    },
    createdAt: stamp,
    updatedAt: stamp,
    ...overrides,
  };
}

/** Coerce a document read from disk into the current shape without trusting any field. */
function normalizeAgent(raw) {
  const base = emptyAgent();
  if (!raw || typeof raw !== 'object') return base;
  const identity = raw.identity && typeof raw.identity === 'object' ? raw.identity : {};
  const model = raw.model && typeof raw.model === 'object' ? raw.model : {};
  const skills = raw.skills && typeof raw.skills === 'object' ? raw.skills : {};
  const mcp = raw.mcp && typeof raw.mcp === 'object' ? raw.mcp : {};
  const delivery = raw.delivery && typeof raw.delivery === 'object' ? raw.delivery : {};
  const git = raw.git && typeof raw.git === 'object' ? raw.git : {};
  const gates = raw.gates && typeof raw.gates === 'object' ? raw.gates : {};
  const tools = asArray(raw.tools).filter(key => Object.hasOwn(TOOL_ROWS, key));
  return {
    version: DOC_VERSION,
    id: asString(raw.id, base.id),
    name: asString(raw.name),
    description: asString(raw.description),
    category: asString(raw.category, base.category),
    tags: asArray(raw.tags),
    order: asNumber(raw.order, base.order),
    identity: {
      prefix: asString(identity.prefix),
      suffix: asString(identity.suffix),
      complete: asBool(identity.complete),
      goal: asString(identity.goal),
      criteria: asArray(identity.criteria),
    },
    model: {
      fixed: asBool(model.fixed),
      provider: asString(model.provider, base.model.provider),
      model: asString(model.model, base.model.model),
      reasoningEffort: asString(model.reasoningEffort, 'inherit'),
    },
    skills: {
      enabled: asBool(skills.enabled, true),
      mode: skills.mode === 'all' ? 'all' : 'pack',
      // Only custom skill ids are meaningful here. Shipped skills are mounted as a root on their own
      // and never copied, so `builtinRoots` (and the older `includeDefaultRoots`) has no user-facing
      // meaning any more: old documents are read for their pick list only, and nothing is lost.
      ids: asArray(skills.ids),
    },
    mcp: {
      mode: mcp.mode === 'dedicated' ? 'dedicated' : 'shared',
      ids: asArray(mcp.ids),
    },
    tools: Array.isArray(raw.tools) ? tools : base.tools,
    delivery: {
      notes: asString(delivery.notes),
      showDiff: asBool(delivery.showDiff, true),
    },
    git: {
      enabled: asBool(git.enabled),
      repo: asString(git.repo),
      remote: asString(git.remote),
      branch: asString(git.branch, 'main'),
      subdir: asString(git.subdir, 'agents/{{id}}/'),
      commitTemplate: asString(git.commitTemplate, base.git.commitTemplate),
      push: git.push === 'commit' ? 'commit' : 'push',
      trigger: git.trigger === 'deliver' ? 'deliver' : 'round',
      credentials: asString(git.credentials, 'manager'),
    },
    gates: {
      permission: PERMISSION_PRESETS.includes(gates.permission) ? gates.permission : base.gates.permission,
      approval: gates.approval === 'never' ? 'never' : 'ask',
      planMode: asBool(gates.planMode, true),
      todo: asBool(gates.todo, true),
      goalDriver: asBool(gates.goalDriver, false),
      guard: asBool(gates.guard, true),
      compaction: asBool(gates.compaction, true),
      thresholdChars: asNumber(gates.thresholdChars, 8192),
      progress: asBool(gates.progress, true),
    },
    createdAt: asString(raw.createdAt, base.createdAt),
    updatedAt: asString(raw.updatedAt, base.updatedAt),
  };
}

/* ────────────────────────── validation ────────────────────────── */

const TAB_OF = {
  name: 'identity',
  id: 'identity',
  prefix: 'identity',
  model: 'identity',
  goal: 'task',
  criteria: 'task',
  tools: 'caps',
  skills: 'caps',
  mcp: 'caps',
  delivery: 'out',
  git: 'out',
  gates: 'out',
};

function check(agent, otherIds) {
  const issues = [];
  const add = (level, text, key, params) => issues.push({ level, text, key, params, tab: TAB_OF[key] || 'out' });

  if (!agent.name.trim()) add('error', 'verdict.nameMissing', 'name');
  if (!/^[a-z][a-z0-9-]*$/.test(agent.id)) add('error', 'verdict.idFormat', 'id');
  if (Array.isArray(otherIds) && otherIds.some(other => other === agent.id)) add('error', 'verdict.idTaken', 'id');
  if (!agent.identity.prefix.trim()) add('error', 'verdict.roleMissing', 'prefix');

  const criteria = agent.identity.criteria.map(oneLine).filter(Boolean);
  if (criteria.length === 0) add('error', 'verdict.criteriaMissing', 'criteria');
  if (agent.tools.length === 0) add('error', 'verdict.toolsMissing', 'tools');

  if (!agent.delivery.notes.trim()) add('warn', 'verdict.deliveryMissing', 'delivery');
  if (!agent.tools.includes('present') && agent.delivery.notes.trim()) add('warn', 'verdict.presentOff', 'delivery');
  // Built-in skills come along on their own, so an empty pick list is a statement about custom
  // skills only. Say that instead of implying the agent has no skills at all.
  if (agent.skills.enabled && agent.skills.mode === 'pack' && agent.skills.ids.length === 0) add('info', 'verdict.skillPackEmpty', 'skills');
  if (agent.skills.enabled && agent.skills.mode === 'all' && agent.skills.ids.length > 0) {
    add('info', 'verdict.allIgnoresPicks', 'skills', { n: agent.skills.ids.length });
  }
  if (!agent.skills.enabled && agent.skills.ids.length > 0) add('warn', 'verdict.skillOffButRefs', 'skills', { n: agent.skills.ids.length });
  if (agent.mcp.mode === 'dedicated' && agent.mcp.ids.length === 0) add('info', 'verdict.mcpEmpty', 'mcp');
  if (agent.git.enabled && !agent.git.repo.trim()) add('error', 'verdict.gitRepoEmpty', 'git');
  if (agent.git.enabled && agent.git.push === 'push' && !agent.git.remote.trim()) add('warn', 'verdict.gitRemoteEmpty', 'git');
  if (agent.git.enabled && agent.git.trigger === 'deliver' && !agent.tools.includes('present')) add('warn', 'verdict.triggerNeedsPresent', 'git');
  if (!agent.git.enabled) add('info', 'verdict.gitOff', 'git');
  if (agent.model.fixed && !agent.model.model.trim()) add('warn', 'verdict.modelEmpty', 'model');
  if (agent.identity.complete) add('warn', 'verdict.completeWarn', 'prefix');
  if (agent.gates.permission === 'danger-full-access' && agent.gates.approval === 'never') add('warn', 'verdict.dangerNever', 'gates');
  if (!agent.gates.planMode && !agent.gates.guard) add('warn', 'verdict.noGate', 'gates');

  // A library mount has every library skill available, so it counts as capability even with no
  // picks at all; otherwise the agent would look empty while it can actually use the whole library.
  const skillCount = !agent.skills.enabled
    ? 0
    : agent.skills.mode === 'all' ? Math.max(agent.skills.ids.length, 1) : agent.skills.ids.length;
  const capabilityCount = agent.tools.length + skillCount;
  const min = [
    { key: 'field.name', sub: agent.name ? '' : 'min.required', ok: Boolean(agent.name), tab: 'identity' },
    { key: 'field.role', sub: agent.identity.prefix.trim() ? '' : 'min.required', ok: Boolean(agent.identity.prefix.trim()), tab: 'identity' },
    { key: 'field.criteria', sub: criteria.length ? 'min.criteriaCount' : 'min.required', subParams: criteria.length ? { n: criteria.length } : undefined, ok: criteria.length > 0, tab: 'task' },
    { key: 'field.model', sub: agent.model.fixed ? agent.model.model || 'min.modelEmpty' : 'min.inherit', ok: !agent.model.fixed || Boolean(agent.model.model), tab: 'identity' },
    {
      key: 'min.capability',
      sub: !agent.skills.enabled ? 'min.toolsOnly' : agent.skills.mode === 'all' ? 'min.capsCountAll' : 'min.capsCount',
      subParams: agent.skills.enabled && agent.skills.mode !== 'all'
        ? { skills: agent.skills.ids.length, tools: agent.tools.length }
        : { tools: agent.tools.length },
      ok: capabilityCount > 0,
      tab: 'caps',
    },
    { key: 'field.delivery', sub: agent.delivery.notes.trim() ? '' : 'min.required', ok: Boolean(agent.delivery.notes.trim()), tab: 'out' },
  ];
  const errors = issues.filter(issue => issue.level === 'error');
  return { issues, errors, min, ready: errors.length === 0 && min.every(item => item.ok) };
}

/* ────────────────────────── preset rows ────────────────────────── */

function personaPrefix(agent) {
  const parts = [agent.identity.prefix.trim()];
  const goal = oneLine(agent.identity.goal);
  if (goal) parts.push(`本次任务目标：${goal}`);
  const criteria = agent.identity.criteria.map(oneLine).filter(Boolean);
  if (criteria.length > 0) {
    parts.push(['交付前必须逐条自查，未满足就继续做，不要宣布完成：', ...criteria.map(item => `- ${item}`)].join('\n'));
  }
  const notes = agent.delivery.notes.trim();
  if (notes) parts.push(`交付方式：${notes}`);
  return parts.filter(Boolean).join('\n\n');
}

function toolRow(key) {
  const row = TOOL_ROWS[key];
  if (!row) return undefined;
  if (row.platforms && !row.platforms.includes(process.platform)) return undefined;
  const entry = { id: row.id, name: row.name };
  if (row.config) entry.config = { ...row.config };
  return entry;
}

function skillDirsFor(agent) {
  // `customSkillDirs` is the only knob that expresses "these directories and nothing else": a pack
  // mounts its own snapshot, a library mount points at the custom root.
  //
  // The shipped roots are always appended — never gated on a user switch. Mounting them through
  // `includeDefaultRoots` would also drag the project and user roots back in and cancel the trimming,
  // and a dedicated switch asked the user to reason about a plugin-level detail they cannot observe:
  // either way the agent ends up with skills it did not ask for, or silently misses the ones it did.
  // Three read-only skills cost a few directory lines per session, which is the cheaper mistake.
  const dirs = [agent.skills.mode === 'pack' ? packDirOf(agent.id) : path.join(dshHome(), 'skills')];
  for (const root of builtinSkillRoots()) dirs.push(root.dir);
  return dirs;
}

/** Drop shipped-skill ids from a pick list. They are mounted as a root anyway, so keeping them in
 * `skills.ids` would claim a copy that never happens and inflate the capability count. */
function withCustomPicks(agent, builtinIds) {
  const ids = agent.skills.ids;
  if (!Array.isArray(builtinIds) || builtinIds.length === 0 || ids.length === 0) return agent;
  const kept = ids.filter(id => !builtinIds.includes(id));
  if (kept.length === ids.length) return agent;
  return { ...agent, skills: { ...agent.skills, ids: kept } };
}

function mcpEntryOf(manager, name) {
  const servers = manager && manager.config && manager.config.servers;
  const table = servers && typeof servers.get === 'function' ? servers.get() : servers;
  return table && typeof table === 'object' ? table[name] : undefined;
}

function mcpRow(manager, name) {
  const entry = mcpEntryOf(manager, name);
  if (!entry || typeof entry !== 'object') return undefined;
  const config = { serverName: name };
  const transport = asString(entry.transport, '');
  if (transport) config.transport = transport;
  if (entry.url) config.url = entry.url;
  if (entry.command) config.command = entry.command;
  if (Array.isArray(entry.args) && entry.args.length > 0) config.args = entry.args.slice();
  if (entry.env && typeof entry.env === 'object') config.env = { ...entry.env };
  if (entry.cwd) config.cwd = entry.cwd;
  return { id: `mcp-${name}`, name: '@deepseek-ai/dsh-mcp-client', config };
}

/** Build the preset declaration a saved agent stands for. */
function buildDefinition(agent, manager) {
  const plugins = [];
  const prefix = personaPrefix(agent);
  const persona = { prefix };
  if (agent.identity.suffix.trim()) persona.suffix = agent.identity.suffix.trim();
  if (agent.identity.complete) persona.complete = true;
  plugins.push({ id: 'persona', name: '@deepseek-ai/dsh-persona', config: persona });

  if (agent.gates.progress) plugins.push({ id: 'progress-updates', name: '@deepseek-ai/dsh-progress-updates' });
  plugins.push({ id: 'agent-instructions', name: '@deepseek-ai/dsh-agent-instructions', config: { maxBytes: 65536 } });
  plugins.push({ id: 'time-context', name: '@deepseek-ai/dsh-time-context' });

  if (agent.model.fixed) {
    const config = { provider: agent.model.provider };
    if (agent.model.model) config.model = agent.model.model;
    if (agent.model.reasoningEffort && agent.model.reasoningEffort !== 'inherit') config.reasoningEffort = agent.model.reasoningEffort;
    plugins.push({ id: 'model', name: '@deepseek-ai/dsh-agent-default-model', config });
  }

  for (const key of agent.tools) {
    const row = toolRow(key);
    if (row) plugins.push(row);
  }

  if (agent.skills.enabled) {
    plugins.push({
      id: 'skill-filesystem',
      name: '@deepseek-ai/dsh-skill-filesystem',
      config: {
        customSkillDirs: skillDirsFor(agent),
        // Always false: the shipped roots ride in `customSkillDirs` so the agent sees exactly the
        // directories listed there. Turning this on would re-add the project and user roots and
        // make a pack impossible to trim.
        includeDefaultRoots: false,
      },
    });
    plugins.push({ id: 'tool-skill', name: '@deepseek-ai/dsh-tool-skill' });
  }

  if (agent.mcp.mode === 'dedicated') {
    for (const name of agent.mcp.ids) {
      const row = mcpRow(manager, name);
      if (row) plugins.push(row);
    }
  }

  plugins.push({ id: 'command-goal', name: '@deepseek-ai/dsh-command-goal' });
  plugins.push({ id: 'tool-goal', name: '@deepseek-ai/dsh-tool-goal' });

  if (agent.gates.planMode) {
    plugins.push({
      id: 'planning',
      name: 'cordis:group',
      group: true,
      isolate: { planMode: true },
      config: [{ id: 'plan-mode', name: '@deepseek-ai/dsh-plan-mode', config: { section: PLAN_SECTION } }],
    });
  }

  if (agent.gates.compaction) {
    plugins.push({
      id: 'compaction',
      name: 'cordis:group',
      group: true,
      isolate: { compaction: true, toolResultPruner: true },
      config: [
        { id: 'compaction-basic', name: '@deepseek-ai/dsh-compaction-basic' },
        { id: 'command-compact', name: '@deepseek-ai/dsh-command-compact' },
        {
          id: 'tool-result-pruner',
          name: '@deepseek-ai/dsh-compaction-tool-result-pruner',
          config: { thresholdChars: agent.gates.thresholdChars, headChars: 4096, tailChars: 1024 },
        },
      ],
    });
  }

  return {
    id: agent.id,
    name: agent.name || agent.id,
    description: oneLine(agent.description) || undefined,
    order: agent.order,
    plugins,
  };
}

/* ────────────────────────── skill library ────────────────────────── */

function parseFrontmatter(text) {
  const match = /^---\n([\s\S]*?)\n---/.exec(text);
  const meta = {};
  if (!match) return meta;
  for (const line of match[1].split('\n')) {
    const found = /^([a-zA-Z_]+):\s*(.+?)\s*$/.exec(line);
    if (found) meta[found[1]] = found[2].replace(/^["']|["']$/g, '');
  }
  return meta;
}

/** Roots that ship with the installation, mirrored from the skill library so both pages agree on
 * what counts as built-in. Every entry is an existence check: a missing root is skipped. */
function builtinSkillRoots() {
  const roots = [];
  const push = (dir, origin) => {
    if (!dir || typeof dir !== 'string') return;
    let resolved;
    try {
      resolved = path.resolve(dir);
    } catch {
      return;
    }
    if (!fs.existsSync(resolved)) return;
    if (roots.some(root => root.dir === resolved)) return;
    roots.push({ dir: resolved, origin, kind: 'builtin' });
  };

  push(process.env.DSH_BUNDLED_SKILL_DIR, 'bundled');

  const resolvePkg = (id) => {
    try {
      return path.dirname(require.resolve(`${id}/package.json`));
    } catch {
      return undefined;
    }
  };
  const presetPkg = resolvePkg('@deepseek-ai/dsh-agent-preset');
  if (presetPkg) push(path.join(presetPkg, 'skills'), 'filesystem');
  const officePkg = resolvePkg('@deepseek-ai/dsh-skill-office');
  if (officePkg) push(path.join(officePkg, 'assets'), 'dsh-office');

  // A source checkout exposes the same packages under `packages/`; walk up from the running entry
  // point so a development install still sees its bundled skills.
  let cursor = path.dirname(process.argv[1] || process.execPath);
  for (let depth = 0; depth < 6; depth += 1) {
    const candidate = path.join(cursor, 'packages');
    if (fs.existsSync(candidate)) {
      push(path.join(candidate, 'preset', 'agent-preset', 'skills'), 'filesystem');
      push(path.join(candidate, 'skill', 'skill-office', 'assets'), 'dsh-office');
      break;
    }
    const parent = path.dirname(cursor);
    if (parent === cursor) break;
    cursor = parent;
  }
  return roots;
}

/** The custom directory first (it wins on a duplicate id), then the shipped roots. Custom skills
 * live in exactly one place — `$DSH_HOME/skills`, the same root the library page writes. */
function skillRoots(extra) {
  const roots = [
    { dir: path.resolve(path.join(dshHome(), 'skills')), origin: 'user-dsh', kind: 'platform' },
    ...builtinSkillRoots(),
  ];
  for (const dir of extra || []) {
    if (typeof dir !== 'string' || !dir.trim()) continue;
    roots.push({ dir: path.resolve(dir.trim()), origin: 'custom-root', kind: 'platform' });
  }
  const seen = new Set();
  return roots.filter((root) => {
    if (seen.has(root.dir)) return false;
    seen.add(root.dir);
    return fs.existsSync(root.dir);
  });
}

/** Scan the same roots the skill-filesystem plugin reads: `<root>/<name>/SKILL.md`, else `<root>/<name>.md`. */
function scanSkills(extraRoots) {
  const found = [];
  for (const root of skillRoots(extraRoots)) {
    let entries = [];
    try {
      entries = fs.readdirSync(root.dir, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      if (entry.name.startsWith('.')) continue;
      const full = path.join(root.dir, entry.name);
      if (entry.isDirectory()) {
        const file = path.join(full, 'SKILL.md');
        if (!fs.existsSync(file)) continue;
        const meta = parseFrontmatter(readFileText(file));
        found.push({
          id: entry.name,
          name: meta.name || entry.name,
          description: meta.description || '',
          path: full,
          file,
          origin: root.origin,
          source: root.kind === 'builtin' ? 'builtin' : 'platform',
        });
      } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.md')) {
        const meta = parseFrontmatter(readFileText(full));
        const id = entry.name.replace(/\.md$/i, '');
        found.push({
          id,
          name: meta.name || id,
          description: meta.description || '',
          path: full,
          file: full,
          origin: root.origin,
          source: root.kind === 'builtin' ? 'builtin' : 'platform',
          single: true,
        });
      }
    }
  }
  const seen = new Set();
  return found.filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  }).map(({ file, ...rest }) => rest);
}

function readFileText(file) {
  try {
    return fs.readFileSync(file, 'utf8');
  } catch {
    return '';
  }
}

/** Materialise the chosen skills into this agent's skill pack so `customSkillDirs` can point at it.
 * Shipped skills are never copied: they stay read-only in their install roots and are always mounted
 * as extra custom roots, so a pack never grows a stale duplicate. */
function exportSkillPack(agent, library) {
  if (!agent.skills.enabled || agent.skills.mode !== 'pack') return { exported: 0, dir: undefined, builtin: [] };
  const dir = packDirOf(agent.id);
  fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  ensureDirRetry(dir);
  let exported = 0;
  const missing = [];
  const builtin = [];
  for (const id of agent.skills.ids) {
    const skill = library.find(item => item.id === id);
    if (!skill) {
      missing.push(id);
      continue;
    }
    if (skill.source === 'builtin') {
      builtin.push(id);
      continue;
    }
    try {
      if (skill.single) fs.copyFileSync(skill.path, path.join(dir, `${id}.md`));
      else fs.cpSync(skill.path, path.join(dir, id), { recursive: true });
      exported += 1;
    } catch (error) {
      missing.push(id);
    }
  }
  return { exported, dir, missing, builtin };
}

/* ────────────────────────── store ────────────────────────── */

function docFile(id) {
  return path.join(docsDir(), `${id}.json`);
}

function listDocs() {
  let names = [];
  try {
    names = fs.readdirSync(docsDir());
  } catch {
    return [];
  }
  const agents = [];
  for (const name of names) {
    if (!name.toLowerCase().endsWith('.json')) continue;
    const doc = readJson(path.join(docsDir(), name), undefined);
    if (doc) agents.push(normalizeAgent(doc));
  }
  return agents.sort((left, right) => left.order - right.order || left.id.localeCompare(right.id));
}

function saveDoc(agent) {
  writeJson(docFile(agent.id), agent);
}

function deleteDoc(id) {
  try {
    fs.rmSync(docFile(id), { force: true });
  } catch {
    // The document may already be gone; the unregister below is what matters.
  }
}

/* ────────────────────────── http ────────────────────────── */

function readBody(req, limit = 512 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > limit) {
        reject(new Error('error.bodyTooLarge'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      const text = Buffer.concat(chunks).toString('utf8');
      if (!text) return resolve({});
      try {
        resolve(JSON.parse(text));
      } catch {
        reject(new Error('error.bodyNotJson'));
      }
    });
    req.on('error', reject);
  });
}

function send(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

/* ────────────────────────── plugin ────────────────────────── */

const name = 'agent-studio';
const inject = ['agentPresets'];

function apply(ctx, config = {}) {
  const managers = new Map();
  // Last declaration failure per agent id, surfaced in `state()` so the page can say why a saved
  // agent is missing from the preset picker instead of leaving it silently unregistered.
  const declarationErrors = new Map();
  let disposed = false;

  const registry = () => ctx.get('agentPresets');
  const mcpManager = () => ctx.get('mcpManager');
  const libraryRoots = () => asArray(config.skillRoots);

  function library() {
    return scanSkills(libraryRoots());
  }

  /** Ids of the shipped skills inside an already-scanned library, so a caller can reuse one scan
   * instead of hitting the disk once per agent. */
  function builtinSkillIdsOf(list) {
    return (Array.isArray(list) ? list : []).filter(item => item.source === 'builtin').map(item => item.id);
  }

  function presetRows() {
    const service = registry();
    if (!service || typeof service.list !== 'function') return [];
    return Promise.resolve(service.list()).then(rows => (Array.isArray(rows) ? rows : [])).catch(() => []);
  }

  /** (Re)declare one agent as a live preset. The registry activates eagerly and records a
   * broken diagnostic instead of throwing, so the roster stays readable either way. */
  async function declare(agent) {
    const service = registry();
    if (!service) return { declared: false, reason: 'error.presetsUnavailable' };
    const previous = managers.get(agent.id);
    if (previous) {
      managers.delete(agent.id);
      try {
        await previous();
      } catch {
        // A stale disposer must not block the replacement declaration.
      }
    }
    if (disposed) return { declared: false, reason: 'error.pluginDisposed' };
    try {
      const unregister = await service.register(buildDefinition(agent, mcpManager()));
      if (typeof unregister === 'function') managers.set(agent.id, unregister);
      declarationErrors.delete(agent.id);
      return { declared: true };
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      declarationErrors.set(agent.id, reason);
      ctx.logger?.warn?.(`[agent-studio] preset「${agent.id}」未注册：${reason}`);
      return { declared: false, reason };
    }
  }

  async function undeclare(id) {
    const dispose = managers.get(id);
    if (!dispose) return;
    managers.delete(id);
    declarationErrors.delete(id);
    try {
      await dispose();
    } catch {
      // Already gone.
    }
  }

  async function state() {
    const agents = listDocs();
    const ids = agents.map(agent => agent.id);
    // One scan per state call: the agent verdicts and the picker list must describe the same roots.
    const skills = library();
    const builtinIds = builtinSkillIdsOf(skills);
    const presets = await presetRows();
    const presetById = new Map(presets.map(row => [row.id, row]));
    const items = agents.map((agent) => {
      const clean = withCustomPicks(agent, builtinIds);
      const verdict = check(clean, ids.filter(id => id !== agent.id));
      const preset = presetById.get(agent.id);
      return {
        ...clean,
        ready: verdict.ready,
        issues: verdict.issues,
        min: verdict.min,
        preset: preset ? { id: preset.id, broken: preset.broken || null } : null,
        declared: managers.has(agent.id),
        declarationError: declarationErrors.get(agent.id) || null,
      };
    });
    return {
      agents: items,
      meta: {
        tools: Object.entries(TOOL_ROWS).map(([key, row]) => ({
          key,
          label: row.label,
          usable: !row.platforms || row.platforms.includes(process.platform),
        })),
        skills,
        mcps: mcpList(),
        presets,
        storeDir: docsDir(),
        packRoot: packRoot(),
        skillDirs: {
          custom: path.join(dshHome(), 'skills'),
          builtin: builtinSkillRoots().map(root => ({ dir: root.dir, origin: root.origin })),
        },
        platform: process.platform,
      },
    };
  }

  function mcpList() {
    const manager = mcpManager();
    if (!manager || typeof manager.list !== 'function') return [];
    try {
      const rows = manager.list();
      return (Array.isArray(rows) ? rows : []).map((row) => {
        // A server the manager only holds as a plugin registration (`configured: false`) is a
        // built-in MCP service: it follows the plugin's lifetime and cannot be copied into an
        // agent as its own client row, so it is selectable only in shared mode.
        const kind = row.configured ? 'custom' : 'builtin';
        return {
          name: row.name,
          kind,
          editable: kind === 'custom',
          configured: Boolean(row.configured),
          status: row.status ? String(row.status.kind || row.status) : 'unknown',
          transport: asString((mcpEntryOf(manager, row.name) || {}).transport, ''),
        };
      });
    } catch {
      return [];
    }
  }

  async function save(payload) {
    const skills = library();
    const incoming = withCustomPicks(normalizeAgent(payload && payload.agent ? payload.agent : payload), builtinSkillIdsOf(skills));
    incoming.updatedAt = nowIso();
    if (!incoming.createdAt) incoming.createdAt = incoming.updatedAt;
    const ids = listDocs().map(agent => agent.id).filter(id => id !== incoming.id);
    const verdict = check(incoming, ids);
    if (verdict.errors.length > 0) {
      return { ok: false, error: 'error.minIncomplete', issues: verdict.issues, min: verdict.min, tab: verdict.errors[0].tab };
    }
    // A dedicated row would have to copy the server's own client configuration, which a plugin
    // registration (built-in MCP) does not expose: that server exists only while its plugin runs,
    // so it can be shared, never replicated. Refuse instead of silently saving a shorter list.
    if (incoming.mcp.mode === 'dedicated') {
      const builtinNames = mcpList().filter(row => row.kind === 'builtin').map(row => row.name);
      const picked = incoming.mcp.ids.filter(id => builtinNames.includes(id));
      if (picked.length > 0) {
        return {
          ok: false,
          error: 'error.mcpBuiltinDedicated',
          params: { list: picked.join('、') },
          tab: 'caps',
          issues: [{ level: 'error', key: 'error.mcpBuiltinDedicated', params: { list: picked.join('、') }, tab: 'caps' }],
          min: verdict.min,
        };
      }
    }
    saveDoc(incoming);
    const pack = exportSkillPack(incoming, skills);
    const declaration = await declare(incoming);
    return { ok: true, agent: incoming, pack, declaration, ...(await state()) };
  }

  async function remove(id) {
    deleteDoc(id);
    await undeclare(id);
    try {
      fs.rmSync(packDirOf(id), { recursive: true, force: true });
    } catch {
      // Pack cleanup is best effort.
    }
    return { ok: true, ...(await state()) };
  }

  async function duplicate(id) {
    const source = listDocs().find(item => item.id === id);
    if (!source) return { ok: false, error: 'error.agentNotFound' };
    const taken = new Set(listDocs().map(agent => agent.id));
    let suffix = 2;
    let nextId = `${id}-copy`;
    while (taken.has(nextId)) {
      nextId = `${id}-copy-${suffix}`;
      suffix += 1;
    }
    const copy = normalizeAgent({
      ...source,
      id: nextId,
      name: `${source.name || source.id} 副本`,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    });
    saveDoc(copy);
    return { ok: true, agent: copy, ...(await state()) };
  }

  // Declare every stored agent once the registry exists, so saved agents come back after a restart.
  const booted = (async () => {
    try {
      const agents = listDocs();
      for (const agent of agents) await declare(agent);
    } catch (error) {
      ctx.logger?.warn?.(`[agent-studio] initial declarations failed: ${String(error)}`);
    }
  })();

  ctx.effect(() => () => {
    disposed = true;
    const pending = [...managers.entries()];
    managers.clear();
    for (const [, dispose] of pending) {
      try {
        Promise.resolve(dispose()).catch(() => undefined);
      } catch {
        // Unload must not throw.
      }
    }
  }, 'agent-studio: declarations');

  ctx.inject(['webServer'], (child) => {
    child.effect(() => child.webServer.register({
      kind: 'prefix',
      path: API_PREFIX,
      auth: 'anonymous',
      handler: async (req, res) => {
        const url = new URL(req.url || '/', 'http://localhost');
        const route = url.pathname.slice(API_PREFIX.length) || '/';
        try {
          await booted;
          if (route === '/state' || route === '/') {
            if (req.method !== 'GET') return send(res, 405, { ok: false, error: 'error.onlyGet' });
            return send(res, 200, { ok: true, ...(await state()) });
          }
          if (route === '/agent' && req.method === 'GET') {
            const id = url.searchParams.get('id') || '';
            const agent = listDocs().find(item => item.id === id);
            if (!agent) return send(res, 404, { ok: false, error: 'error.agentNotFound' });
            const ids = listDocs().map(item => item.id).filter(id => id !== agent.id);
            const view = withCustomPicks(agent, builtinSkillIdsOf(library()));
            return send(res, 200, { ok: true, agent: view, ...check(view, ids) });
          }
          if (route === '/save' && req.method === 'POST') {
            const body = await readBody(req);
            const result = await save(body);
            return send(res, result.ok ? 200 : 422, result);
          }
          if (route === '/delete' && req.method === 'POST') {
            const body = await readBody(req);
            if (!body || typeof body.id !== 'string') return send(res, 422, { ok: false, error: 'error.missingId' });
            return send(res, 200, await remove(body.id));
          }
          if (route === '/duplicate' && req.method === 'POST') {
            const body = await readBody(req);
            if (!body || typeof body.id !== 'string') return send(res, 422, { ok: false, error: 'error.missingId' });
            return send(res, 200, await duplicate(body.id));
          }
          return send(res, 404, { ok: false, error: 'error.unknownRoute', params: { route } });
        } catch (error) {
          ctx.logger?.warn?.(`[agent-studio] ${route} failed: ${String(error)}`);
          return send(res, 500, { ok: false, error: error instanceof Error ? error.message : String(error) });
        }
      },
    }), 'agent-studio: api');
  });
}

exports.name = name;
exports.inject = inject;
exports.apply = apply;
exports.NS = NS;
exports.TOOL_ROWS = TOOL_ROWS;
exports.buildDefinition = buildDefinition;
exports.check = check;
exports.normalizeAgent = normalizeAgent;
exports.emptyAgent = emptyAgent;
exports.scanSkills = scanSkills;
