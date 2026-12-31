/**
 * Host half of the skill library bundle.
 *
 * Owns two capability assets that already exist in DSH but had no management surface:
 * skills (SKILL.md packages) and MCP servers. Skills are only ever *read* from the roots
 * that DSH itself scans, so the page shows exactly what an agent would see:
 *
 *  - built-in (`builtin`): shipped with the installation — the standard preset's `skills`,
 *    `dsh-skill-office`'s assets, connector skill packs and `$DSH_BUNDLED_SKILL_DIR`.
 *  - custom (`platform` internally,「自定义技能」on the page): written by a person into
 *    `$DSH_HOME/skills`, which is the `user-dsh` root every agent already reads. This is the
 *    only custom source — `~/.agents/skills` and patch-level `skillRoots` are no longer
 *    scanned. Only these are editable/deletable here.
 *
 * Writes stay inside the custom root; a built-in skill can be copied into it, never
 * edited in place. MCP entries are read from `mcp-manager`'s `list()`: rows that only exist
 * in its `registrations` (`configured === false`) are plugin-registered built-ins and are
 * read-only, while rows configured in the profile patch (`configured === true`) are the
 * custom servers this page can add, edit and delete.
 */

'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const NS = 'skill-library';
const API_PREFIX = '/api/skill-library';
const PLATFORM_ORIGIN = 'user-dsh';

/** id accepted for a new skill: one or more lowercase segments joined by single hyphens. */
const SKILL_ID = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
/** directory inside a skill package that holds files a skill body refers to. */
const RESOURCE_DIRS = ['references', 'scripts', 'assets'];

function dshHome() {
  return process.env.DSH_HOME || path.join(os.homedir(), '.dsh');
}

function platformRoot() {
  return path.join(dshHome(), 'skills');
}

function agentDocDir() {
  return path.join(dshHome(), 'agent-studio', 'agents');
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function readText(file) {
  try {
    return fs.readFileSync(file, 'utf8');
  } catch {
    return '';
  }
}

/** Minimal YAML frontmatter reader: `key: value` and a `- item` list, enough for SKILL.md. */
function parseFrontmatter(text) {
  const meta = {};
  if (!text.startsWith('---')) return meta;
  const end = text.indexOf('\n---', 3);
  if (end < 0) return meta;
  let currentKey = null;
  for (const rawLine of text.slice(3, end).split(/\r?\n/)) {
    const line = rawLine.replace(/\s+$/, '');
    if (!line.trim()) continue;
    const listItem = /^\s*-\s+(.*)$/.exec(line);
    if (listItem && currentKey) {
      if (!Array.isArray(meta[currentKey])) meta[currentKey] = [];
      meta[currentKey].push(unquote(listItem[1]));
      continue;
    }
    const pair = /^([A-Za-z0-9_.-]+)\s*:\s*(.*)$/.exec(line);
    if (!pair) continue;
    currentKey = pair[1];
    const value = pair[2].trim();
    if (!value) {
      meta[currentKey] = [];
      continue;
    }
    meta[currentKey] = unquote(value);
  }
  return meta;
}

function unquote(value) {
  return String(value).replace(/^["']|["']$/g, '').trim();
}

function bodyOf(text) {
  if (!text.startsWith('---')) return text;
  const end = text.indexOf('\n---', 3);
  if (end < 0) return text;
  const tail = text.slice(end + 4);
  return tail.startsWith('\n') ? tail.slice(1) : tail;
}

function frontmatterOf(text) {
  if (text.startsWith('---')) {
    const end = text.indexOf('\n---', 3);
    if (end > 0) return text.slice(0, end + 4);
  }
  return '---\n';
}

function listOf(value) {
  if (Array.isArray(value)) return value.map(item => String(item).trim()).filter(Boolean);
  if (typeof value === 'string') return value.split(/[,，]/).map(item => item.trim()).filter(Boolean);
  return [];
}

function asString(value, fallback = '') {
  return typeof value === 'string' ? value : fallback;
}

/* ────────────────────────── discovery ────────────────────────── */

/** Roots that ship with the installation. Every entry is a guess-free existence check: a
 * missing root is skipped, and the page lists what was actually found. */
function builtinRoots() {
  const roots = [];
  const push = (dir, origin) => {
    if (!dir || typeof dir !== 'string') return;
    const resolved = path.resolve(dir);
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

  // A source checkout exposes the same packages under `packages/`; walk up from the running
  // entry point so a development install still shows its bundled skills. Connector packages are
  // deliberately not listed here: they ship an MCP server registration, so they surface in the
  // built-in MCP group below instead of masquerading as shipped skills.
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

/** Custom-skill roots: exactly one directory, the one this page writes. */
function platformRoots() {
  return [{ dir: platformRoot(), origin: PLATFORM_ORIGIN, editable: true, kind: 'platform' }];
}

/** Read one `<root>/<id>/SKILL.md` package (or a single `<root>/<id>.md`). */
function readSkill(root, entry) {
  const full = path.join(root.dir, entry.name);
  const single = entry.isFile();
  const file = single ? full : path.join(full, 'SKILL.md');
  if (!single && !fs.existsSync(file)) return undefined;
  if (single && !entry.name.toLowerCase().endsWith('.md')) return undefined;
  const text = readText(file);
  if (!text) return undefined;
  const meta = parseFrontmatter(text);
  const id = single ? entry.name.replace(/\.md$/i, '') : entry.name;
  // Two sides only: what ships with the installation is read-only "builtin"; everything under the
  // custom directory is "platform" (the page's own name for custom skills).
  const kind = root.kind || (root.editable ? 'platform' : 'builtin');
  return {
    id,
    name: asString(meta.name, id),
    description: asString(meta.description, ''),
    group: asString(meta.group, ''),
    tags: listOf(meta.tags),
    dir: single ? path.dirname(full) : full,
    file,
    single,
    source: kind === 'builtin' ? 'builtin' : 'platform',
    origin: root.origin,
    editable: Boolean(root.editable) && !single,
    whenToUse: asString(meta.whenToUse, ''),
    body: bodyOf(text),
    text,
  };
}

/** Walk every root, first writer wins on a duplicate id, exactly like the registry ranks. */
function scanAll() {
  const seen = new Map();
  const order = [...platformRoots(), ...builtinRoots()];
  for (const root of order) {
    let entries = [];
    try {
      entries = fs.readdirSync(root.dir, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      if (entry.name.startsWith('.')) continue;
      if (!entry.isDirectory() && !entry.isFile()) continue;
      const skill = readSkill(root, entry);
      if (!skill) continue;
      if (seen.has(skill.id)) continue;
      seen.set(skill.id, skill);
    }
  }
  return [...seen.values()];
}

/** Version history kept next to the skill so a draft/publish state survives a restart. */
function historyOf(dir) {
  const file = path.join(dir, 'history.json');
  try {
    const parsed = JSON.parse(readText(file) || '{}');
    const versions = Array.isArray(parsed.versions) ? parsed.versions : [];
    return {
      status: parsed.status === 'published' ? 'published' : 'draft',
      version: asString(parsed.version, versions.length > 0 ? versions[versions.length - 1].version : ''),
      versions: versions.map(item => ({
        version: asString(item.version, ''),
        at: asString(item.at, ''),
        note: asString(item.note, ''),
      })),
    };
  } catch {
    return { status: 'draft', version: '', versions: [] };
  }
}

function writeHistory(dir, history) {
  ensureDir(dir);
  fs.writeFileSync(path.join(dir, 'history.json'), `${JSON.stringify(history, null, 2)}\n`, 'utf8');
}

/** Referenced resources, so the editor can show what a body points at. */
function resourcesOf(dir, single) {
  if (single) return [];
  const out = [];
  for (const resourceDir of RESOURCE_DIRS) {
    const full = path.join(dir, resourceDir);
    if (!fs.existsSync(full)) continue;
    const walk = (current, prefix) => {
      for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
        if (entry.name.startsWith('.')) continue;
        const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
        if (entry.isDirectory()) walk(path.join(current, entry.name), rel);
        else out.push(`${resourceDir}/${rel}`);
      }
    };
    walk(full, '');
  }
  return out;
}

/** Which agents reference this skill, read from the agent-studio documents. */
function agentRefs(skillId) {
  const dir = agentDocDir();
  if (!fs.existsSync(dir)) return [];
  const hits = [];
  for (const name of fs.readdirSync(dir)) {
    if (!name.endsWith('.json')) continue;
    try {
      const doc = JSON.parse(readText(path.join(dir, name)) || '{}');
      const ids = doc && doc.skills && Array.isArray(doc.skills.ids) ? doc.skills.ids : [];
      if (ids.includes(skillId)) hits.push(asString(doc.name, asString(doc.id, name)));
    } catch {
      // A broken document must not break the library listing.
    }
  }
  return hits;
}

function statOf(file) {
  try {
    return fs.statSync(file).mtime.toISOString();
  } catch {
    return '';
  }
}

function skillRow(skill) {
  const history = skill.editable ? historyOf(skill.dir) : { status: 'published', version: '', versions: [] };
  return {
    id: skill.id,
    name: skill.name,
    description: skill.description,
    group: skill.group,
    tags: skill.tags,
    source: skill.source,
    origin: skill.origin,
    editable: skill.editable,
    status: history.status,
    version: history.version,
    dir: skill.dir,
    file: skill.file,
    updatedAt: statOf(skill.file),
    agents: agentRefs(skill.id),
    resources: resourcesOf(skill.dir, skill.single),
  };
}

/* ────────────────────────── writes ────────────────────────── */

function composeSkill({ name, description, group, tags, body }) {
  const lines = ['---', `name: ${JSON.stringify(name)}`, `description: ${JSON.stringify(String(description || '').replace(/\s+/g, ' ').trim())}`];
  if (group) lines.push(`group: ${JSON.stringify(group)}`);
  if (tags && tags.length > 0) lines.push(`tags: ${JSON.stringify(tags.join(', '))}`);
  lines.push('---', '');
  return `${lines.join('\n')}\n${String(body || '').replace(/^\n+/, '')}`;
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > 4 * 1024 * 1024) {
        reject(new Error('error.bodyTooLarge'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (chunks.length === 0) return resolve({});
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(new Error('error.bodyNotJson'));
      }
    });
    req.on('error', reject);
  });
}

function send(res, status, payload) {
  const text = JSON.stringify(payload);
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  res.end(text);
}

/* ────────────────────────── plugin ────────────────────────── */

const name = 'skill-library';
const inject = [];

function apply(ctx, config = {}) {
  const library = () => scanAll();
  const mcpManager = () => ctx.get('mcpManager');

  function findSkill(id) {
    return library().find(skill => skill.id === id);
  }

  /* ── mcp ── */

  function mcpRows() {
    const manager = mcpManager();
    if (!manager) return [];
    const table = managerEntries(manager);
    let listed = [];
    try {
      listed = typeof manager.list === 'function' ? manager.list() : [];
    } catch {
      listed = [];
    }
    const names = new Set(listed.map(row => row.name));
    const shape = (serverName, entry, configured, status) => ({
      name: serverName,
      // A server the manager only holds as a plugin registration (`configured: false`) is a
      // built-in MCP service: connectors contribute theirs through `ctx.mcpManager.register`.
      // Everything present in the configuration document is custom and writable here.
      kind: configured ? 'custom' : 'builtin',
      editable: configured,
      configured,
      status,
      transport: asString(entry.transport, ''),
      url: asString(entry.url, ''),
      command: asString(entry.command, ''),
      args: Array.isArray(entry.args) ? entry.args : [],
      env: entry.env && typeof entry.env === 'object' ? entry.env : {},
      cwd: asString(entry.cwd, ''),
      timeoutMs: typeof entry.timeoutMs === 'number' ? entry.timeoutMs : 60000,
    });

    const rows = listed.map((row) => shape(
      row.name,
      table[row.name] || {},
      Boolean(row.configured),
      row.status ? asString(row.status.kind || row.status, 'unknown') : 'unknown',
    ));
    for (const [serverName, entry] of Object.entries(table)) {
      if (names.has(serverName)) continue;
      rows.push(shape(serverName, entry, true, 'unknown'));
    }
    return rows;
  }

  function managerEntries(manager) {
    const servers = manager && manager.config && manager.config.servers;
    const table = servers && typeof servers.get === 'function' ? servers.get() : servers;
    return table && typeof table === 'object' ? table : {};
  }

  /** MCP writes go through the settings service, so the value lands in the profile patch and
   * `mcp-manager` reconciles it live. Nothing is invented: an unavailable service fails loudly. */
  async function writeMcp(ops) {
    const settings = ctx.get('settings');
    if (!settings || typeof settings.mutate !== 'function') throw new Error('error.settingsUnavailable');
    await settings.mutate('mcp-manager', ops);
  }

  async function saveMcp(server) {
    const serverName = asString(server && server.name, '').trim();
    if (!/^[A-Za-z0-9_-]{1,32}$/.test(serverName)) return { ok: false, error: 'error.mcpName' };
    if (!Object.hasOwn(managerEntries(mcpManager()), serverName)) {
      const registrations = mcpRows().some(row => row.name === serverName && row.kind === 'builtin');
      if (registrations) return { ok: false, error: 'error.mcpBuiltin' };
    }
    const remote = server.transport === 'http' || server.transport === 'streamable-http';
    const entry = remote
      ? { transport: 'streamable-http', url: asString(server.url, '').trim() }
      : { transport: 'stdio', command: asString(server.command, '').trim() };
    if (remote && !entry.url) return { ok: false, error: 'error.mcpUrl' };
    if (!remote && !entry.command) return { ok: false, error: 'error.mcpCommand' };
    if (!remote) {
      const args = Array.isArray(server.args) ? server.args.map(item => String(item)) : [];
      const env = server.env && typeof server.env === 'object' ? server.env : {};
      if (args.length > 0) entry.args = args;
      if (Object.keys(env).length > 0) entry.env = env;
      if (asString(server.cwd, '').trim()) entry.cwd = server.cwd.trim();
    }
    if (Number.isFinite(server.timeoutMs) && server.timeoutMs > 0) entry.timeoutMs = Number(server.timeoutMs);
    try {
      await writeMcp([{ op: 'set', path: ['servers', serverName], value: entry }]);
      return { ok: true, name: serverName };
    } catch (error) {
      return { ok: false, error: 'error.mcpWrite', params: { message: error instanceof Error ? error.message : String(error) } };
    }
  }

  async function removeMcp(serverName) {
    if (!serverName) return { ok: false, error: 'error.missingId' };
    if (!Object.hasOwn(managerEntries(mcpManager()), serverName)) {
      // Plugin registrations are withdrawn by the plugin that contributed them.
      return { ok: false, error: 'error.mcpBuiltin' };
    }
    try {
      await writeMcp([{ op: 'unset', path: ['servers', serverName] }]);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: 'error.mcpWrite', params: { message: error instanceof Error ? error.message : String(error) } };
    }
  }

  /* ── skills ── */

  async function saveSkill(skill) {
    const id = asString(skill && skill.id, '').trim();
    if (!SKILL_ID.test(id)) return { ok: false, error: 'error.skillId' };
    if (skill.source === 'builtin') return { ok: false, error: 'error.builtinReadonly' };
    if (!asString(skill.description, '').trim()) return { ok: false, error: 'error.skillDesc' };

    const dir = path.join(platformRoot(), id);
    const existing = fs.existsSync(path.join(dir, 'SKILL.md'));
    if (!existing && id !== asString(skill.originalId, id)) return { ok: false, error: 'error.skillIdTaken' };
    if (!existing && findSkill(id) && findSkill(id).source === 'builtin') {
      return { ok: false, error: 'error.skillIdTaken' };
    }

    try {
      ensureDir(dir);
      const name_ = asString(skill.name, '').trim() || id;
      fs.writeFileSync(path.join(dir, 'SKILL.md'), composeSkill({
        name: name_,
        description: skill.description,
        group: asString(skill.group, '').trim(),
        tags: listOf(skill.tags),
        body: asString(skill.body, ''),
      }), 'utf8');

      const files = Array.isArray(skill.files) ? skill.files : [];
      for (const file of files) {
        const rel = asString(file && file.path, '').replace(/\\/g, '/').replace(/^\/+/, '');
        if (!rel || rel.includes('..')) continue;
        const first = rel.split('/')[0];
        if (!RESOURCE_DIRS.includes(first)) continue;
        const target = path.join(dir, rel);
        if (!target.startsWith(dir)) continue;
        if (file.remove === true) {
          try {
            fs.rmSync(target, { force: true });
          } catch {
            // Already gone.
          }
          continue;
        }
        ensureDir(path.dirname(target));
        fs.writeFileSync(target, asString(file.content, ''), 'utf8');
      }

      const history = historyOf(dir);
      const publish = skill.mode === 'publish';
      if (publish) {
        const next = history.versions.length + 1;
        const version = `v${next}`;
        history.status = 'published';
        history.version = version;
        history.versions.push({ version, at: new Date().toISOString(), note: asString(skill.note, '') });
      } else {
        history.status = 'draft';
      }
      writeHistory(dir, history);
      return { ok: true, id, history };
    } catch (error) {
      return { ok: false, error: 'error.skillWrite', params: { message: error instanceof Error ? error.message : String(error) } };
    }
  }

  async function deleteSkill(id) {
    const skill = findSkill(id);
    if (!skill) return { ok: false, error: 'error.skillNotFound' };
    if (!skill.editable) return { ok: false, error: 'error.builtinReadonly' };
    try {
      fs.rmSync(skill.dir, { recursive: true, force: true });
      return { ok: true };
    } catch (error) {
      return { ok: false, error: 'error.skillWrite', params: { message: error instanceof Error ? error.message : String(error) } };
    }
  }

  /** Copy a built-in skill into the platform root under a free id, so nobody edits a shipped
   * package in place. */
  async function copySkill(id) {
    const skill = findSkill(id);
    if (!skill) return { ok: false, error: 'error.skillNotFound' };
    let target = `${skill.id}-copy`;
    let n = 2;
    while (findSkill(target)) {
      target = `${skill.id}-copy-${n}`;
      n += 1;
    }
    try {
      const dir = ensureDir(path.join(platformRoot(), target));
      fs.writeFileSync(path.join(dir, 'SKILL.md'), composeSkill({
        name: target,
        description: skill.description,
        group: skill.group,
        tags: skill.tags,
        body: skill.body,
      }), 'utf8');
      if (!skill.single) {
        for (const resourceDir of RESOURCE_DIRS) {
          const from = path.join(skill.dir, resourceDir);
          if (!fs.existsSync(from)) continue;
          fs.cpSync(from, path.join(dir, resourceDir), { recursive: true });
        }
      }
      writeHistory(dir, { status: 'draft', version: '', versions: [] });
      return { ok: true, id: target };
    } catch (error) {
      return { ok: false, error: 'error.skillWrite', params: { message: error instanceof Error ? error.message : String(error) } };
    }
  }

  /** Import a skill package from a local directory (or a single .md) into the platform root.
   * The id is derived from the source name and freed up when it is already taken. */
  async function importSkill(sourcePath) {
    const source = asString(sourcePath, '').trim();
    if (!source) return { ok: false, error: 'error.missingId' };
    const resolved = path.resolve(source);
    if (!fs.existsSync(resolved)) return { ok: false, error: 'error.importMissing' };
    const single = fs.statSync(resolved).isFile();
    const base = single ? path.basename(resolved).replace(/\.md$/i, '') : path.basename(resolved);
    let target = SKILL_ID.test(base) ? base : base.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    if (!SKILL_ID.test(target)) return { ok: false, error: 'error.skillId' };
    if (findSkill(target)) {
      let n = 2;
      const stem = target;
      while (findSkill(target)) {
        target = `${stem}-${n}`;
        n += 1;
      }
    }
    try {
      const dir = ensureDir(path.join(platformRoot(), target));
      if (single) {
        fs.copyFileSync(resolved, path.join(dir, 'SKILL.md'));
      } else {
        const file = path.join(resolved, 'SKILL.md');
        if (!fs.existsSync(file)) return { ok: false, error: 'error.importMissing' };
        fs.cpSync(resolved, dir, { recursive: true, filter: src => !src.includes(`${path.sep}.git`) });
      }
      const history = historyOf(dir);
      if (history.versions.length === 0) writeHistory(dir, { status: 'draft', version: '', versions: [] });
      return { ok: true, id: target };
    } catch (error) {
      return { ok: false, error: 'error.skillWrite', params: { message: error instanceof Error ? error.message : String(error) } };
    }
  }

  /**
   * Providers whose skills this page already scans as directories. Everything else is a skill a plugin contributes
   * through the live registry rather than a folder: `dsh-cua`, `dsh-official-plugins`, `dsh-personalized-pages`,
   * `dsh-windows-acl`, and the connector packages (`feishu`, `dingtalk`, `wecom`, `tencent-meeting`), whose entry
   * skills appear only once their CLI is installed and vanish with the plugin. None of these is an asset this page may
   * edit, copy, or hand to one agent, so they are read from the registry and shown as a read-only strip pointing at the
   * Plugins page.
   */
  const LOCAL_SKILL_PROVIDERS = new Set(['filesystem', 'runtime']);

  async function pluginSkills() {
    const registry = ctx.get('skills');
    if (!registry || typeof registry.list !== 'function') return [];
    let listed;
    try {
      listed = await registry.list();
    } catch (error) {
      ctx.logger?.warn?.(`skill-library: the skill registry could not be listed (${error instanceof Error ? error.message : String(error)})`);
      return [];
    }
    const seen = new Set();
    const rows = [];
    for (const item of Array.isArray(listed) ? listed : []) {
      const provider = asString(item && item.provider);
      const name = asString(item && item.name);
      if (!name || LOCAL_SKILL_PROVIDERS.has(provider) || seen.has(name)) continue;
      seen.add(name);
      rows.push({
        id: name,
        name,
        description: asString(item.description),
        provider,
        source: 'plugin',
      });
    }
    return rows;
  }

  async function state() {
    const skills = library();
    const rows = skills.map(skillRow);
    // A registered skill that a scanned directory already covers keeps the directory row: that one is the asset.
    const taken = new Set(rows.map(row => row.id));
    const plugins = (await pluginSkills()).filter(row => !taken.has(row.id));
    const mcps = mcpRows();
    return {
      skills: rows,
      mcps,
      meta: {
        platformDir: platformRoot(),
        builtinDirs: builtinRoots().map(root => ({ dir: root.dir, origin: root.origin })),
        pluginSkills: plugins,
        counts: {
          all: rows.length,
          platform: rows.filter(row => row.source === 'platform').length,
          builtin: rows.filter(row => row.source === 'builtin').length,
          plugin: plugins.length,
          mcp: mcps.length,
          mcpCustom: mcps.filter(row => row.kind === 'custom').length,
          mcpBuiltin: mcps.filter(row => row.kind === 'builtin').length,
        },
        settingsWritable: Boolean(ctx.get('settings') && typeof ctx.get('settings').mutate === 'function'),
      },
    };
  }

  ctx.inject(['webServer'], (child) => {
    child.effect(() => child.webServer.register({
      kind: 'prefix',
      path: API_PREFIX,
      auth: 'anonymous',
      handler: async (req, res) => {
        const url = new URL(req.url || '/', 'http://localhost');
        const route = url.pathname.slice(API_PREFIX.length) || '/';
        try {
          if (route === '/state' || route === '/') {
            if (req.method !== 'GET') return send(res, 405, { ok: false, error: 'error.onlyGet' });
            return send(res, 200, { ok: true, ...(await state()) });
          }
          if (route === '/skill' && req.method === 'GET') {
            const id = url.searchParams.get('id') || '';
            const skill = findSkill(id);
            if (!skill) return send(res, 404, { ok: false, error: 'error.skillNotFound' });
            const history = skill.editable ? historyOf(skill.dir) : { status: 'published', version: '', versions: [] };
            return send(res, 200, {
              ok: true,
              skill: { ...skillRow(skill), body: skill.body, whenToUse: skill.whenToUse, history },
            });
          }
          if (req.method !== 'POST') return send(res, 405, { ok: false, error: 'error.onlyPost' });
          const body = await readBody(req);
          if (route === '/skill/save') {
            const result = await saveSkill(body && body.skill ? body.skill : body);
            return send(res, result.ok ? 200 : 422, result);
          }
          if (route === '/skill/delete') {
            const result = await deleteSkill(asString(body && body.id, ''));
            return send(res, result.ok ? 200 : 422, result);
          }
          if (route === '/skill/copy') {
            const result = await copySkill(asString(body && body.id, ''));
            return send(res, result.ok ? 200 : 422, result);
          }
          if (route === '/skill/import') {
            const result = await importSkill(asString(body && body.path, ''));
            return send(res, result.ok ? 200 : 422, result);
          }
          if (route === '/mcp/save') {
            const result = await saveMcp(body && body.server ? body.server : body);
            return send(res, result.ok ? 200 : 422, result);
          }
          if (route === '/mcp/delete') {
            const result = await removeMcp(asString(body && body.name, ''));
            return send(res, result.ok ? 200 : 422, result);
          }
          return send(res, 404, { ok: false, error: 'error.unknownRoute', params: { route } });
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error);
          ctx.logger?.warn?.(`[skill-library] ${route} failed: ${message}`);
          if (/^error\./.test(message)) return send(res, 422, { ok: false, error: message });
          return send(res, 500, { ok: false, error: 'error.internal', params: { message } });
        }
      },
    }), 'skill-library: api');
  });
}

exports.name = name;
exports.inject = inject;
exports.apply = apply;
exports.NS = NS;
exports.scanAll = scanAll;
exports.platformRoot = platformRoot;
exports.builtinRoots = builtinRoots;
