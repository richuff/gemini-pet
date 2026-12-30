#!/usr/bin/env node
/**
 * main.mjs — Gemini-chan Q版桌宠 Antigravity 插件 Sidecar
 *
 * 功能：
 *   1. 使用宿主注入的 ANTIGRAVITY_LS_ADDRESS / ANTIGRAVITY_CSRF_TOKEN（仅限本机回环地址）
 *      调用 ConnectRPC RetrieveUserQuotaSummary / GetUserStatus 获取实时「五小时额度」与「周额度」
 *   2. 监听 DevToolsActivePort，向主窗口注入 pet_ui.js（含版本自愈与热更新）
 *   3. 通过 CDP Runtime.addBinding('__geminiPetBridge') 接收 UI 点击刷新请求，即时推送最新额度
 */

import { readFileSync, writeFileSync, mkdirSync, renameSync, existsSync, statSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import http from 'node:http';
import https from 'node:https';
import net from 'node:net';
import { homedir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UI_SCRIPT_PATH = path.join(__dirname, 'pet_ui.js');
const PACKS_DIR = path.join(__dirname, 'packs');
const PLUGIN_JSON_PATH = path.resolve(__dirname, '..', '..', 'plugin.json');
const DATA_DIR = path.join(homedir(), '.gemini', 'antigravity', 'sidecar_data', 'gemini-pet', 'gemini-pet', 'data');
const STATE_FILE = path.join(DATA_DIR, 'state.json');
const STATE_BAK_FILE = path.join(DATA_DIR, 'state.json.bak');
const ALLOWED_STATE_KEYS = new Set(['prefs', 'lang', 'bond', 'memo', 'stats', 'qhist', 'quotes', 'weather']);
const MAX_STATE_BYTES = 512 * 1024;
const UPDATE_CHECK_INTERVAL_MS = 24 * 3_600_000;

function mergeBondObjects(prev, next) {
  if (!prev || typeof prev !== 'object') return next;
  if (!next || typeof next !== 'object') return prev;
  const maxNum = (k) => Math.max(Number(prev[k]) || 0, Number(next[k]) || 0);
  const pf = typeof prev.firstDay === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(prev.firstDay) ? prev.firstDay : '';
  const nf = typeof next.firstDay === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(next.firstDay) ? next.firstDay : '';
  const firstDay = (pf && nf) ? (pf <= nf ? pf : nf) : (pf || nf);
  const pl = typeof prev.lastActiveDay === 'string' ? prev.lastActiveDay : '';
  const nl = typeof next.lastActiveDay === 'string' ? next.lastActiveDay : '';
  const dayGap = (a, b) => {
    const ta = Date.parse(`${a}T00:00:00`);
    const tb = Date.parse(`${b}T00:00:00`);
    return Number.isFinite(ta) && Number.isFinite(tb) ? Math.round((tb - ta) / 86_400_000) : 0;
  };
  let lastActiveDay = pl >= nl ? pl : nl;
  const pStreak = Number(prev.streak) || 1;
  const nStreak = Number(next.streak) || 1;
  let streak = pl === nl
    ? maxNum('streak')
    : (pl > nl
      ? (dayGap(nl, pl) === 1 ? Math.max(pStreak, nStreak + 1) : pStreak)
      : (dayGap(pl, nl) === 1 ? Math.max(nStreak, pStreak + 1) : nStreak));
  if (streak < 1) streak = 1;
  const outfitsSeen = Array.from(new Set([
    ...(Array.isArray(prev.outfitsSeen) ? prev.outfitsSeen.filter((x) => typeof x === 'string') : []),
    ...(Array.isArray(next.outfitsSeen) ? next.outfitsSeen.filter((x) => typeof x === 'string') : []),
  ]));
  const outfitCounts = { ...(prev.outfitCounts && typeof prev.outfitCounts === 'object' ? prev.outfitCounts : {}) };
  if (next.outfitCounts && typeof next.outfitCounts === 'object') {
    for (const [ok, ov] of Object.entries(next.outfitCounts)) {
      outfitCounts[ok] = Math.max(Number(outfitCounts[ok]) || 0, Number(ov) || 0);
    }
  }
  const pickLaterStr = (k) => {
    const a = typeof prev[k] === 'string' ? prev[k] : '';
    const b = typeof next[k] === 'string' ? next[k] : '';
    return a >= b ? a : b;
  };
  const ph = typeof prev.latestCodingHour === 'number' ? prev.latestCodingHour : -1;
  const nh = typeof next.latestCodingHour === 'number' ? next.latestCodingHour : -1;
  const hourRank = (h) => (h < 0 ? -1 : (h <= 4 ? 24 + h : h));
  const latestCodingHour = hourRank(ph) >= hourRank(nh) ? ph : nh;
  const pDay = typeof prev.dailyOutfitDay === 'string' ? prev.dailyOutfitDay : '';
  const nDay = typeof next.dailyOutfitDay === 'string' ? next.dailyOutfitDay : '';
  return {
    ...prev,
    ...next,
    firstDay: firstDay || next.firstDay || prev.firstDay,
    xp: maxNum('xp'),
    pats: maxNum('pats'),
    feeds: maxNum('feeds'),
    checks: maxNum('checks'),
    stars: maxNum('stars'),
    fortunes: maxNum('fortunes'),
    totalSent: maxNum('totalSent'),
    totalDone: maxNum('totalDone'),
    totalFocusMin: maxNum('totalFocusMin'),
    totalFed: maxNum('totalFed'),
    starGameBest: maxNum('starGameBest'),
    streak,
    lastActiveDay,
    nightSeen: Boolean(prev.nightSeen || next.nightSeen),
    outfitsSeen,
    outfitCounts,
    fortuneDay: pickLaterStr('fortuneDay'),
    lastCelebratedKey: pickLaterStr('lastCelebratedKey'),
    bedtimeHintDay: pickLaterStr('bedtimeHintDay'),
    morningRecapDay: pickLaterStr('morningRecapDay'),
    dailyOutfitDay: pDay >= nDay ? pDay : nDay,
    dailyOutfit: pDay === nDay ? (next.dailyOutfit || prev.dailyOutfit || '') : (pDay > nDay ? (prev.dailyOutfit || '') : (next.dailyOutfit || '')),
    latestCodingHour,
  };
}

function mergeQHistObjects(prev, next) {
  if (!prev || typeof prev !== 'object') return next;
  if (!next || typeof next !== 'object') return prev;
  const out = { ...prev };
  for (const [k, v] of Object.entries(next)) {
    if (k === '_daily' || k === '_ref') continue;
    if (Array.isArray(v) && Array.isArray(prev[k])) {
      const byT = new Map();
      for (const pt of prev[k]) {
        if (pt && typeof pt.t === 'number' && typeof pt.p === 'number') byT.set(pt.t, pt);
      }
      for (const pt of v) {
        if (pt && typeof pt.t === 'number' && typeof pt.p === 'number') byT.set(pt.t, pt);
      }
      const merged = Array.from(byT.values()).sort((a, b) => a.t - b.t);
      out[k] = merged.length > 120 ? merged.slice(-120) : merged;
    } else {
      out[k] = v;
    }
  }
  const daily = { ...(prev._daily && typeof prev._daily === 'object' ? prev._daily : {}) };
  if (next._daily && typeof next._daily === 'object') {
    for (const [dk, dv] of Object.entries(next._daily)) {
      daily[dk] = Math.max(Number(daily[dk]) || 0, Number(dv) || 0);
    }
  }
  const keys = Object.keys(daily).sort();
  while (keys.length > 14) delete daily[keys.shift()];
  out._daily = daily;
  if (prev._ref || next._ref) {
    out._ref = {
      ...(prev._ref && typeof prev._ref === 'object' ? prev._ref : {}),
      ...(next._ref && typeof next._ref === 'object' ? next._ref : {}),
    };
  }
  return out;
}

function readStateFile(filePath) {
  if (!existsSync(filePath)) return null;
  const raw = readFileSync(filePath, 'utf8');
  const parsed = JSON.parse(raw);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
  const out = {};
  for (const k of Object.keys(parsed)) {
    if (ALLOWED_STATE_KEYS.has(k)) out[k] = parsed[k];
  }
  return Object.keys(out).length ? out : null;
}

function loadSavedState() {
  try {
    const primary = readStateFile(STATE_FILE);
    if (primary) return primary;
  } catch (err) {
    LOG('[State] Failed to read state.json, trying backup:', err.message);
  }
  try {
    const bak = readStateFile(STATE_BAK_FILE);
    if (bak) {
      LOG('[State] Recovered state from state.json.bak');
      return bak;
    }
  } catch (err) {
    LOG('[State] Failed to read state.json.bak:', err.message);
  }
  return {};
}

let savedState = loadSavedState();
let stateSaveTimer = null;

function flushSavedState() {
  if (stateSaveTimer) {
    clearTimeout(stateSaveTimer);
    stateSaveTimer = null;
  }
  try {
    const json = JSON.stringify(savedState);
    if (Buffer.byteLength(json) > MAX_STATE_BYTES) {
      LOG('[State] Refusing to write oversized state.json');
      return;
    }
    mkdirSync(DATA_DIR, { recursive: true });
    if (existsSync(STATE_FILE)) {
      try {
        const curRaw = readFileSync(STATE_FILE, 'utf8');
        const curParsed = JSON.parse(curRaw);
        if (curParsed && typeof curParsed === 'object' && Object.keys(curParsed).length > 0) {
          const bakTmp = `${STATE_BAK_FILE}.tmp`;
          writeFileSync(bakTmp, curRaw, 'utf8');
          renameSync(bakTmp, STATE_BAK_FILE);
        }
      } catch (_) {}
    }
    const tmp = `${STATE_FILE}.tmp`;
    writeFileSync(tmp, json, 'utf8');
    renameSync(tmp, STATE_FILE);
  } catch (err) {
    LOG('[State] Failed to write state.json:', err.message);
  }
}

function applyStatePatch(rawJson) {
  if (!rawJson || Buffer.byteLength(rawJson) > MAX_STATE_BYTES) return false;
  let patch;
  try {
    patch = JSON.parse(rawJson);
  } catch {
    return false;
  }
  if (!patch || typeof patch !== 'object' || Array.isArray(patch)) return false;
  const forceBond = Boolean(patch._forceBond);
  const nextState = { ...savedState };
  let changed = false;
  for (const [k, v] of Object.entries(patch)) {
    if (!ALLOWED_STATE_KEYS.has(k)) continue;
    if (k === 'bond' && v && typeof v === 'object' && !forceBond) {
      nextState.bond = mergeBondObjects(nextState.bond, v);
    } else if (k === 'qhist' && v && typeof v === 'object' && !forceBond) {
      nextState.qhist = mergeQHistObjects(nextState.qhist, v);
    } else if (k === 'prefs' && v && typeof v === 'object' && !forceBond && nextState.prefs && typeof nextState.prefs === 'object') {
      nextState.prefs = { ...nextState.prefs, ...v };
    } else {
      nextState[k] = v;
    }
    changed = true;
  }
  if (!changed) return false;
  if (Buffer.byteLength(JSON.stringify(nextState)) > MAX_STATE_BYTES) {
    LOG('[State] Refusing oversized state patch (combined > MAX_STATE_BYTES)');
    return false;
  }
  savedState = nextState;
  if (stateSaveTimer) clearTimeout(stateSaveTimer);
  stateSaveTimer = setTimeout(flushSavedState, 120);
  return true;
}
process.on('exit', () => {
  if (stateSaveTimer) flushSavedState();
});
process.on('SIGTERM', () => { flushSavedState(); process.exit(0); });
process.on('SIGINT', () => { flushSavedState(); process.exit(0); });
const LOCK_PORT = 58129;
const POLL_QUOTA_MS = 60_000;
const REFRESH_MIN_GAP_MS = 2_500;

const LOG = (...args) => console.log(`[gemini-pet ${new Date().toISOString()}]`, ...args);

function isLoopbackHost(host) {
  if (!host) return false;
  const h = host.toLowerCase().replace(/^\[|\]$/g, '');
  return h === '127.0.0.1' || h === 'localhost' || h === '::1';
}

function parseLsEndpoint() {
  const rawAddr = (process.env.ANTIGRAVITY_LS_ADDRESS || '').trim();
  const csrf = (process.env.ANTIGRAVITY_CSRF_TOKEN || '').trim();
  if (!rawAddr || !csrf) return null;

  const hasScheme = /^https?:\/\//i.test(rawAddr);
  const candidateUrls = hasScheme
    ? [rawAddr]
    : [`http://${rawAddr}`, `https://${rawAddr}`];

  const valid = [];
  for (const str of candidateUrls) {
    try {
      const u = new URL(str);
      if (isLoopbackHost(u.hostname)) {
        valid.push(u);
      }
    } catch {
      /* ignore */
    }
  }
  if (!valid.length) return null;
  return { urls: valid, csrf };
}

function rpcPost(baseUrl, rpcPath, csrf, bodyObj = {}) {
  return new Promise((resolve, reject) => {
    const isHttps = baseUrl.protocol === 'https:';
    const lib = isHttps ? https : http;
    const payload = JSON.stringify(bodyObj);
    const req = lib.request(
      {
        hostname: baseUrl.hostname.replace(/^\[|\]$/g, ''),
        port: Number(baseUrl.port) || (isHttps ? 443 : 80),
        path: rpcPath,
        method: 'POST',
        timeout: 6000,
        rejectUnauthorized: false, // 仅限已校验的 loopback 自签名证书
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(payload),
          'Connect-Protocol-Version': '1',
          'x-codeium-csrf-token': csrf,
        },
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => {
          if (data.length < 1_000_000) data += chunk;
        });
        res.on('end', () => {
          if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300) {
            try {
              resolve(JSON.parse(data || '{}'));
            } catch (err) {
              reject(new Error(`invalid JSON from ${rpcPath}`));
            }
          } else {
            reject(new Error(`HTTP ${res.statusCode} from ${rpcPath}: ${data.slice(0, 180)}`));
          }
        });
        res.on('error', reject);
      }
    );
    req.on('timeout', () => req.destroy(new Error(`timeout calling ${rpcPath}`)));
    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

function toPct(obj) {
  if (!obj || typeof obj !== 'object') return null;
  if (typeof obj.remainingFraction === 'number' && Number.isFinite(obj.remainingFraction)) {
    return Math.max(0, Math.min(100, Math.round(obj.remainingFraction * 1000) / 10));
  }
  if (typeof obj.remaining_fraction === 'number' && Number.isFinite(obj.remaining_fraction)) {
    return Math.max(0, Math.min(100, Math.round(obj.remaining_fraction * 1000) / 10));
  }
  if (typeof obj.remainingPercentage === 'number' && Number.isFinite(obj.remainingPercentage)) {
    return Math.max(0, Math.min(100, Math.round(obj.remainingPercentage * 10) / 10));
  }
  if (typeof obj.usedFraction === 'number' && Number.isFinite(obj.usedFraction)) {
    return Math.max(0, Math.min(100, Math.round((1 - obj.usedFraction) * 1000) / 10));
  }
  if (typeof obj.used_fraction === 'number' && Number.isFinite(obj.used_fraction)) {
    return Math.max(0, Math.min(100, Math.round((1 - obj.used_fraction) * 1000) / 10));
  }
  return null;
}

function extractResetTime(obj) {
  if (!obj || typeof obj !== 'object') return null;
  return obj.resetTime || obj.reset_time || obj.refreshTime || obj.windowResetTime || null;
}

function classifyWindow(text) {
  const s = String(text || '').toLowerCase();
  if (/week|7d|7\s*day|weekly|周/.test(s)) return 'weekly';
  if (/5h|5\s*h|5\s*hour|five|5\s*小时|五小时|short/.test(s)) return 'fiveHour';
  return null;
}

function inferWindowFromReset(resetTime) {
  if (!resetTime) return null;
  const ts = Date.parse(resetTime);
  if (!Number.isFinite(ts)) return null;
  const diffHours = (ts - Date.now()) / 3_600_000;
  if (diffHours <= -1) return null;
  if (diffHours <= 6.5) return 'fiveHour';
  if (diffHours <= 24 * 8.5) return 'weekly';
  return null;
}

function classifyPool(label) {
  const s = String(label || '').toLowerCase();
  if (/gemini|neon|carbon|hydrogen|helium|argon|flash|google/.test(s)) return { id: 'gemini', label: 'Gemini' };
  if (/3p|third|claude|anthropic|gpt|openai|oss|partner/.test(s)) return { id: '3p', label: 'Claude / GPT' };
  if (s.trim()) return { id: s.replace(/[^a-z0-9]+/g, '-').slice(0, 20) || 'default', label: String(label).slice(0, 24) };
  return { id: 'default', label: '当前模型池' };
}

function sanitizeSchemaHint(obj, depth = 0) {
  if (depth > 3 || obj == null) return typeof obj;
  if (Array.isArray(obj)) {
    return obj.length ? [`len=${obj.length}`, sanitizeSchemaHint(obj[0], depth + 1)] : [];
  }
  if (typeof obj === 'object') {
    const out = {};
    for (const k of Object.keys(obj).slice(0, 24)) {
      if (/email|token|csrf|secret|key|name|photo|avatar|url|auth|id$/i.test(k) && !/bucket|group|pool|window|plan/i.test(k)) {
        out[k] = '<redacted>';
      } else if (typeof obj[k] === 'string' && obj[k].length > 48) {
        out[k] = `<str:${obj[k].length}>`;
      } else {
        out[k] = sanitizeSchemaHint(obj[k], depth + 1);
      }
    }
    return out;
  }
  return typeof obj === 'number' || typeof obj === 'boolean' ? obj : `<${typeof obj}>`;
}

function normalizeFromSummary(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const root = raw.response || raw.summary || raw.userQuotaSummary || raw.quotaSummary || raw;
  const candidates = [];

  const collect = (container, parentLabel = '') => {
    if (!container || typeof container !== 'object') return;
    const entries = Array.isArray(container)
      ? container.map((item) => ['', item])
      : Object.entries(container);
    for (const [entryKey, item] of entries) {
      if (!item || typeof item !== 'object') continue;
      const itemLabel = item.displayName || item.label || item.name || item.bucketId || item.groupId || item.id || entryKey || parentLabel || '';
      const pct = toPct(item.quotaInfo || item);
      if (pct !== null) {
        const resetTime = extractResetTime(item.quotaInfo || item);
        const winHint = classifyWindow(`${entryKey} ${itemLabel} ${item.window || ''} ${item.windowType || ''} ${item.period || ''} ${item.description || ''}`)
          || inferWindowFromReset(resetTime);
        candidates.push({
          rawLabel: itemLabel,
          poolHint: `${parentLabel} ${entryKey} ${itemLabel} ${item.modelGroup || ''} ${item.group || ''} ${item.description || ''}`,
          win: winHint || 'unknown',
          pct,
          resetTime,
          unused: pct >= 99.9 && !!resetTime,
        });
      }
      // 递归展开嵌套 buckets / windows / quotas / items（兼容 Array 与 Object Map）
      for (const k of ['buckets', 'quotaBuckets', 'windows', 'quotas', 'entries', 'items', 'models']) {
        if (item[k] && typeof item[k] === 'object') collect(item[k], itemLabel || parentLabel);
      }
      if (item.quotaInfo && typeof item.quotaInfo === 'object') {
        for (const k of ['buckets', 'windows']) {
          if (item.quotaInfo[k] && typeof item.quotaInfo[k] === 'object') collect(item.quotaInfo[k], itemLabel || parentLabel);
        }
      }
      for (const [k, winKey] of [
        ['fiveHour', 'fiveHour'],
        ['five_hour', 'fiveHour'],
        ['shortTerm', 'fiveHour'],
        ['weekly', 'weekly'],
        ['sevenDay', 'weekly'],
      ]) {
        const sub = item[k];
        if (sub && typeof sub === 'object') {
          const sp = toPct(sub);
          if (sp !== null) {
            const srt = extractResetTime(sub);
            candidates.push({
              rawLabel: `${itemLabel} ${k}`,
              poolHint: `${parentLabel} ${itemLabel}`,
              win: winKey,
              pct: sp,
              resetTime: srt,
              unused: sp >= 99.9 && !!srt,
            });
          }
        }
      }
    }
  };

  for (const key of ['groups', 'quotaGroups', 'buckets', 'quotaBuckets', 'pools', 'quotas', 'windows', 'entries', 'items']) {
    if (root[key] && typeof root[key] === 'object') collect(root[key], '');
  }

  if (!candidates.length) return null;

  const poolMap = new Map();
  for (const c of candidates) {
    const pInfo = classifyPool(c.poolHint);
    if (!poolMap.has(pInfo.id)) {
      poolMap.set(pInfo.id, { id: pInfo.id, label: pInfo.label, fiveHour: null, weekly: null, extra: [] });
    }
    const pool = poolMap.get(pInfo.id);
    const entry = {
      remainingPct: c.pct,
      resetTime: c.resetTime,
      unused: c.unused,
      label: c.rawLabel ? String(c.rawLabel).slice(0, 32) : undefined,
    };
    if (c.win === 'fiveHour') {
      if (!pool.fiveHour || entry.remainingPct < pool.fiveHour.remainingPct) pool.fiveHour = entry;
    } else if (c.win === 'weekly') {
      if (!pool.weekly || entry.remainingPct < pool.weekly.remainingPct) pool.weekly = entry;
    } else {
      pool.extra.push(entry);
    }
  }

  // 如果某 pool 同时没标 5h/weekly，但有 2 个 extra 且 resetTime 可区分，按远近分
  for (const pool of poolMap.values()) {
    if (!pool.fiveHour && !pool.weekly && pool.extra.length > 0) {
      const sorted = [...pool.extra].sort((a, b) => (Date.parse(a.resetTime || '') || 0) - (Date.parse(b.resetTime || '') || 0));
      pool.fiveHour = sorted[0];
      if (sorted.length > 1) pool.weekly = sorted[sorted.length - 1];
      pool.extra = [];
    } else if (pool.extra.length > 0) {
      // 保留最紧的那个作为缺失窗兜底或直接清理
      pool.extra = pool.extra.slice(0, 2);
    }
  }

  const pools = Array.from(poolMap.values()).filter((p) => p.fiveHour || p.weekly || (p.extra && p.extra.length));
  if (!pools.length) return null;

  // 把 Gemini 排最前
  pools.sort((a, b) => (a.id === 'gemini' ? -1 : b.id === 'gemini' ? 1 : a.id.localeCompare(b.id)));
  const plan = root.planName || root.plan_name || root.tierName || null;
  return {
    ok: true,
    source: 'RetrieveUserQuotaSummary',
    plan: typeof plan === 'string' ? plan : null,
    updatedAt: Date.now(),
    pools,
    error: null,
  };
}

function normalizeFromUserStatus(raw) {
  const us = raw?.userStatus || raw;
  if (!us || typeof us !== 'object') return null;
  const plan = us.planStatus?.planInfo?.planName
    || us.planStatus?.planInfo?.teamsTier
    || us.userTier?.name
    || us.planName
    || null;

  const configs = us.cascadeModelConfigData?.clientModelConfigs
    || us.modelConfigs
    || [];
  const poolMap = new Map();
  if (Array.isArray(configs)) {
    for (const cfg of configs) {
      const qi = cfg?.quotaInfo;
      const pct = toPct(qi);
      if (pct === null) continue;
      const modelLabel = cfg.label || cfg.modelOrAlias?.model || '';
      const pInfo = classifyPool(modelLabel);
      if (!poolMap.has(pInfo.id)) {
        poolMap.set(pInfo.id, { id: pInfo.id, label: pInfo.label, fiveHour: null, weekly: null, modelCount: 0 });
      }
      const pool = poolMap.get(pInfo.id);
      pool.modelCount += 1;
      const resetTime = extractResetTime(qi);
      const win = inferWindowFromReset(resetTime) || 'fiveHour';
      const entry = {
        remainingPct: pct,
        resetTime,
        unused: pct >= 99.9 && !!resetTime,
      };
      if (win === 'weekly') {
        if (!pool.weekly || entry.remainingPct < pool.weekly.remainingPct) pool.weekly = entry;
      } else {
        if (!pool.fiveHour || entry.remainingPct < pool.fiveHour.remainingPct) pool.fiveHour = entry;
      }
    }
  }

  const pools = Array.from(poolMap.values()).filter((p) => p.fiveHour || p.weekly);
  pools.sort((a, b) => (a.id === 'gemini' ? -1 : b.id === 'gemini' ? 1 : a.id.localeCompare(b.id)));
  if (!pools.length) return null;

  const promptCredits = us.planStatus?.availablePromptCredits;
  return {
    ok: true,
    source: 'GetUserStatus',
    plan: typeof plan === 'string' ? plan : null,
    promptCredits: typeof promptCredits === 'number' ? promptCredits : null,
    updatedAt: Date.now(),
    pools,
    error: null,
  };
}

let loggedSchema = false;
let lastQuotaPayload = {
  ok: false,
  source: 'init',
  plan: null,
  updatedAt: Date.now(),
  pools: [],
  error: '等待同步额度…',
};
let lastFetchAt = 0;
let workingLsBase = null;

async function fetchQuotaNow(force = false) {
  const now = Date.now();
  if (!force && now - lastFetchAt < REFRESH_MIN_GAP_MS) {
    return lastQuotaPayload;
  }
  lastFetchAt = now;

  const ep = parseLsEndpoint();
  if (!ep) {
    lastQuotaPayload = {
      ok: false,
      source: 'none',
      plan: null,
      updatedAt: now,
      pools: [],
      error: '未检测到宿主 LS 连接环境变量',
    };
    return lastQuotaPayload;
  }

  const orderedUrls = workingLsBase
    ? [workingLsBase, ...ep.urls.filter((u) => u.href !== workingLsBase.href)]
    : ep.urls;

  let summaryData = null;
  let statusData = null;
  let lastErr = null;

  for (const base of orderedUrls) {
    try {
      summaryData = await rpcPost(
        base,
        '/exa.language_server_pb.LanguageServerService/RetrieveUserQuotaSummary',
        ep.csrf,
        {}
      );
      workingLsBase = base;
      break;
    } catch (err) {
      lastErr = err;
    }
  }

  // 即使 summary 成功，也尝试拿一次 plan 名（如果 summary 里没有）
  if (!summaryData || !normalizeFromSummary(summaryData)?.plan) {
    for (const base of (workingLsBase ? [workingLsBase, ...orderedUrls.filter((u) => u.href !== workingLsBase.href)] : orderedUrls)) {
      try {
        statusData = await rpcPost(
          base,
          '/exa.language_server_pb.LanguageServerService/GetUserStatus',
          ep.csrf,
          { metadata: { ideName: 'antigravity' } }
        );
        workingLsBase = base;
        break;
      } catch (err) {
        if (!lastErr) lastErr = err;
      }
    }
  }

  if (!loggedSchema && (summaryData || statusData)) {
    loggedSchema = true;
    if (summaryData) {
      const resp = summaryData.response || summaryData;
      const groupInfo = Array.isArray(resp.groups)
        ? resp.groups.map((g) => ({
            displayName: g.displayName || g.name || '',
            keys: Object.keys(g),
            buckets: Array.isArray(g.buckets)
              ? g.buckets.map((b) => ({
                  keys: Object.keys(b),
                  id: b.bucketId || b.id || '',
                  displayName: b.displayName || b.label || b.name || '',
                  window: b.window || b.windowType || b.period || '',
                  pct: toPct(b.quotaInfo || b),
                  resetTime: extractResetTime(b.quotaInfo || b),
                }))
              : g.buckets && typeof g.buckets === 'object'
                ? Object.fromEntries(Object.entries(g.buckets).map(([bk, bv]) => [bk, sanitizeSchemaHint(bv, 0)]))
                : typeof g.buckets,
          }))
        : sanitizeSchemaHint(summaryData);
      LOG('[Schema] RetrieveUserQuotaSummary groups:', JSON.stringify(groupInfo));
    }
  }

  const fromSummary = summaryData ? normalizeFromSummary(summaryData) : null;
  const fromStatus = statusData ? normalizeFromUserStatus(statusData) : null;

  if (fromSummary) {
    if (!fromSummary.plan && fromStatus?.plan) fromSummary.plan = fromStatus.plan;
    if (fromStatus?.promptCredits != null) fromSummary.promptCredits = fromStatus.promptCredits;
    // 如果 summary 只给了一个窗，而 status 恰好有另一个窗，补充合并
    if (fromStatus) {
      for (const sp of fromStatus.pools) {
        const match = fromSummary.pools.find((p) => p.id === sp.id);
        if (match) {
          if (!match.fiveHour && sp.fiveHour) match.fiveHour = sp.fiveHour;
          if (!match.weekly && sp.weekly) match.weekly = sp.weekly;
        }
      }
    }
    lastQuotaPayload = fromSummary;
    LOG('[Quota] Summary OK:', JSON.stringify(fromSummary.pools.map((p) => ({ id: p.id, h5: p.fiveHour?.remainingPct, wk: p.weekly?.remainingPct }))));
    return lastQuotaPayload;
  }

  if (fromStatus) {
    lastQuotaPayload = fromStatus;
    return lastQuotaPayload;
  }

  lastQuotaPayload = {
    ok: false,
    source: 'error',
    plan: null,
    updatedAt: now,
    pools: [],
    error: lastErr ? String(lastErr.message).slice(0, 120) : '暂未读取到额度桶数据',
  };
  LOG('[Quota] Fetch failed or empty:', lastQuotaPayload.error);
  return lastQuotaPayload;
}

/* ---------------- DevTools & CDP 管理 ---------------- */

function getDevToolsPort() {
  const home = homedir();
  let portFile;
  if (process.platform === 'win32') {
    const appdata = process.env.APPDATA || path.join(home, 'AppData', 'Roaming');
    portFile = path.join(appdata, 'Antigravity', 'DevToolsActivePort');
  } else if (process.platform === 'darwin') {
    portFile = path.join(home, 'Library', 'Application Support', 'Antigravity', 'DevToolsActivePort');
  } else {
    portFile = path.join(home, '.config', 'Antigravity', 'DevToolsActivePort');
  }
  if (!existsSync(portFile)) return null;
  try {
    const port = Number(readFileSync(portFile, 'utf8').trim().split(/\r?\n/)[0]);
    return Number.isInteger(port) && port > 0 ? port : null;
  } catch {
    return null;
  }
}

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    const req = http.get(url, { timeout: 3000 }, (res) => {
      let data = '';
      res.on('data', (c) => (data += c));
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (err) {
          reject(err);
        }
      });
      res.on('error', reject);
    });
    req.on('timeout', () => req.destroy(new Error('timeout')));
    req.on('error', reject);
  });
}

function loadUiScript() {
  try {
    const code = readFileSync(UI_SCRIPT_PATH, 'utf8');
    const st = statSync(UI_SCRIPT_PATH);
    const embedded = code.match(/const PET_HASH\s*=\s*["']([0-9a-z_-]+)["']/i);
    const hash = embedded ? embedded[1] : createHash('sha256').update(code).digest('hex').slice(0, 12);
    return { code, hash, mtimeMs: st.mtimeMs };
  } catch (err) {
    LOG('[UI] Failed to read pet_ui.js:', err.message);
    return null;
  }
}

function getCurrentVersion() {
  try {
    const manifest = JSON.parse(readFileSync(PLUGIN_JSON_PATH, 'utf8'));
    return typeof manifest.version === 'string' ? manifest.version : '0.0.0';
  } catch {
    return '0.0.0';
  }
}

function compareSemver(a, b) {
  const pa = String(a || '').replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  const pb = String(b || '').replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < 3; i++) {
    if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) - (pb[i] || 0);
  }
  return 0;
}

let lastUpdateInfo = null;
let lastUpdateCheckAt = 0;
let lastWeatherInfo = (savedState.weather && savedState.weather.kind && !savedState.weather.error) ? savedState.weather : null;
let lastWeatherKey = (lastWeatherInfo && typeof savedState.prefs?.weatherCity === 'string') ? savedState.prefs.weatherCity.trim().toLowerCase() : '';
let lastWeatherCheckAt = (lastWeatherInfo && typeof lastWeatherInfo.updatedAt === 'number') ? lastWeatherInfo.updatedAt : 0;

function fetchHttpsJson(hostname, reqPath, timeoutMs = 8000) {
  return new Promise((resolve) => {
    const req = https.get(
      { hostname, path: reqPath, headers: { 'User-Agent': 'gemini-pet-sidecar', Accept: 'application/json' }, timeout: timeoutMs },
      (res) => {
        let body = '';
        res.on('data', (c) => { body += c; if (body.length > 65_536) req.destroy(); });
        res.on('end', () => {
          if (res.statusCode !== 200) {
            LOG(`[Weather] HTTP ${res.statusCode} from ${hostname}${reqPath}`);
            resolve(null);
            return;
          }
          try { resolve(JSON.parse(body)); } catch (e) {
            LOG(`[Weather] JSON error from ${hostname}: ${e.message}`);
            resolve(null);
          }
        });
        res.on('error', (e) => { LOG(`[Weather] Res error from ${hostname}: ${e.message}`); resolve(null); });
      },
    );
    req.on('timeout', () => { LOG(`[Weather] Timeout (${timeoutMs}ms) from ${hostname}`); req.destroy(); resolve(null); });
    req.on('error', (e) => { LOG(`[Weather] Net error from ${hostname}: ${e.code || ''} ${e.message}`); resolve(null); });
  });
}

function mapWmoToKind(code) {
  if (code == null || !Number.isFinite(Number(code))) return 'clear';
  const c = Number(code);
  if ((c >= 71 && c <= 77) || c === 85 || c === 86) return 'snow';
  if ((c >= 51 && c <= 67) || (c >= 80 && c <= 82) || c >= 95) return 'rain';
  if (c === 0 || c === 1) return 'clear';
  return 'cloudy';
}

async function geocodeCity(name, lang) {
  const geo = await fetchHttpsJson(
    'geocoding-api.open-meteo.com',
    `/v1/search?name=${encodeURIComponent(name)}&count=1&language=${lang}&format=json`,
  );
  if (!geo) return { netError: true, first: null };
  return { netError: false, first: geo?.results?.[0] || null };
}

async function fetchWeatherByCity(rawCity) {
  const city = String(rawCity || '').trim().slice(0, 48);
  if (!city) return null;
  const now = Date.now();
  if (lastWeatherInfo && !lastWeatherInfo.error && lastWeatherKey === city.toLowerCase() && now - lastWeatherCheckAt < 30 * 60_000) {
    return lastWeatherInfo;
  }
  const hasCjk = /[\u4e00-\u9fff]/.test(city);
  const langs = hasCjk ? ['zh', 'en'] : ['en', 'zh'];
  const names = [city];
  const stripped = city.replace(/(市|省|区|县|特别行政区)$/u, '').trim();
  if (stripped && stripped !== city) names.push(stripped);

  let first = null;
  let sawNetErr = false;
  for (const nm of names) {
    for (const lg of langs) {
      const r = await geocodeCity(nm, lg);
      if (r.first && typeof r.first.latitude === 'number' && typeof r.first.longitude === 'number') {
        first = r.first;
        break;
      }
      if (r.netError) sawNetErr = true;
    }
    if (first) break;
  }
  if (!first) {
    LOG(`[Weather] Not found or offline for "${city}" (netErr=${sawNetErr})`);
    if (lastWeatherKey !== city.toLowerCase()) {
      lastWeatherInfo = null;
      lastWeatherKey = '';
      lastWeatherCheckAt = 0;
    }
    return { city, error: sawNetErr ? 'network' : 'not_found', updatedAt: now };
  }
  const fc = await fetchHttpsJson('api.open-meteo.com', `/v1/forecast?latitude=${first.latitude}&longitude=${first.longitude}&current=weather_code,temperature_2m`);
  if (!fc || !fc.current) {
    LOG(`[Weather] Forecast failed for "${city}"`);
    return { city: first.name || city, error: 'network', updatedAt: now };
  }
  const code = fc.current.weather_code;
  const tempC = typeof fc.current.temperature_2m === 'number' ? Math.round(fc.current.temperature_2m) : null;
  const info = { city: first.name || city, kind: mapWmoToKind(code), tempC, code: Number(code) || 0, updatedAt: now };
  lastWeatherInfo = info;
  lastWeatherKey = city.toLowerCase();
  lastWeatherCheckAt = now;
  applyStatePatch(JSON.stringify({ weather: info }));
  LOG(`[Weather] ${info.city}: ${info.kind} (${info.tempC}°C)`);
  return info;
}

function parseReleaseNotes(rawBody) {
  if (typeof rawBody !== 'string' || !rawBody) return [];
  const out = [];
  for (const line of rawBody.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!/^[-*]\s+/.test(trimmed)) continue;
    const clean = trimmed
      .replace(/^[-*]\s+/, '')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 110);
    if (clean) out.push(clean);
    if (out.length >= 3) break;
  }
  return out;
}

function fetchLatestRelease() {
  return new Promise((resolve) => {
    const req = https.get(
      {
        hostname: 'api.github.com',
        path: '/repos/richuff/gemini-pet/releases/latest',
        headers: { 'User-Agent': 'gemini-pet-sidecar', Accept: 'application/vnd.github+json' },
        timeout: 5000,
      },
      (res) => {
        let body = '';
        res.on('data', (c) => { body += c; if (body.length > 65_536) req.destroy(); });
        res.on('end', () => {
          if (res.statusCode !== 200) { resolve(null); return; }
          try {
            const json = JSON.parse(body);
            const latest = String(json.tag_name || '').replace(/^v/i, '');
            const current = getCurrentVersion();
            if (!latest) { resolve(null); return; }
            const url = typeof json.html_url === 'string' && json.html_url.startsWith('https://github.com/richuff/gemini-pet/')
              ? json.html_url
              : 'https://github.com/richuff/gemini-pet/releases';
            const notes = parseReleaseNotes(json.body);
            resolve({ current, latest, hasUpdate: compareSemver(latest, current) > 0, url, notes });
          } catch {
            resolve(null);
          }
        });
        res.on('error', () => resolve(null));
      },
    );
    req.on('timeout', () => { req.destroy(); resolve(null); });
    req.on('error', () => resolve(null));
  });
}

async function checkUpdateIfDue(force = false) {
  const now = Date.now();
  if (!force && lastUpdateInfo && now - lastUpdateCheckAt < UPDATE_CHECK_INTERVAL_MS) return lastUpdateInfo;
  lastUpdateCheckAt = now;
  const info = await fetchLatestRelease();
  if (info) {
    lastUpdateInfo = info;
    if (info.hasUpdate) LOG(`[Update] New version available: v${info.latest} (current v${info.current})`);
  }
  return lastUpdateInfo;
}

function scanCustomPacks() {
  if (!existsSync(PACKS_DIR)) return [];
  const builtIns = {
    santa: { icon: '🎄', name: 'Santa', nameZh: '圣诞' },
    cny: { icon: '🏮', name: 'CNY', nameZh: '新年' },
    moon: { icon: '🌕', name: 'Mid-Autumn', nameZh: '中秋' },
    witch: { icon: '🎃', name: 'Witch', nameZh: '万圣' },
    jk: { icon: '🏫', name: 'JK Sailor', nameZh: '水手服' },
    lolita: { icon: '🎀', name: 'Lolita', nameZh: '洛丽塔' },
  };
  const list = [];
  try {
    for (const file of readdirSync(PACKS_DIR)) {
      if (!/^[a-z0-9_-]+\.json$/i.test(file)) continue;
      const outfit = file.slice(0, -5);
      if (!/^[a-z0-9_-]+$/.test(outfit)) continue;
      try {
        const parsed = JSON.parse(readFileSync(path.join(PACKS_DIR, file), 'utf8'));
        const frames = parsed?.frames || {};
        if (!frames[`${outfit}_sit_idle`] && !frames.sit_idle) continue;
        const meta = builtIns[outfit] || {};
        list.push({
          id: outfit,
          icon: typeof parsed.icon === 'string' ? parsed.icon.slice(0, 4) : (meta.icon || '🎀'),
          name: typeof parsed.name === 'string' ? parsed.name.slice(0, 20) : (meta.name || outfit),
          nameZh: typeof parsed.nameZh === 'string' ? parsed.nameZh.slice(0, 16) : (meta.nameZh || meta.name || outfit),
          autoDates: Array.isArray(parsed.autoDates) ? parsed.autoDates.slice(0, 6) : null,
          custom: !builtIns[outfit],
        });
      } catch {
        /* skip malformed pack */
      }
    }
  } catch {
    /* ignore */
  }
  return list;
}

function loadPackJson(outfit) {
  if (!/^[a-z0-9_-]+$/.test(outfit)) return null;
  try {
    const p = path.join(PACKS_DIR, `${outfit}.json`);
    if (!existsSync(p)) return null;
    const raw = readFileSync(p, 'utf8');
    // Normalize unprefixed custom pack frame keys cleanly into <outfit>_<frame>
    const parsed = JSON.parse(raw);
    const frames = parsed?.frames || {};
    const normalized = {};
    for (const [k, v] of Object.entries(frames)) {
      const key = k.startsWith(`${outfit}_`) ? k : `${outfit}_${k}`;
      normalized[key] = v;
    }
    return JSON.stringify({ ...parsed, outfit, frames: normalized });
  } catch (err) {
    LOG(`[Pack] Failed to read ${outfit}:`, err.message);
    return null;
  }
}

const sessions = new Map();
let cachedUi = null;

function refreshUiCache() {
  const next = loadUiScript();
  if (!next) return false;
  if (!cachedUi || cachedUi.hash !== next.hash) {
    cachedUi = next;
    LOG(`[UI] Loaded pet_ui.js hash=${next.hash} bytes=${Buffer.byteLength(next.code)}`);
    return true;
  }
  return false;
}

class PageSession {
  constructor(id, url, wsUrl) {
    this.id = id;
    this.url = url;
    this.wsUrl = wsUrl;
    this.ws = null;
    this.msgId = 100;
    this.closed = false;
    this.timer = null;
    this.busy = false;
    this.pending = new Map();
  }

  send(method, params = {}) {
    if (!this.ws || this.ws.readyState !== 1) return Promise.resolve(null);
    const id = ++this.msgId;
    return new Promise((resolve) => {
      const t = setTimeout(() => {
        this.pending.delete(id);
        resolve(null);
      }, 6000);
      this.pending.set(id, (res) => {
        clearTimeout(t);
        resolve(res);
      });
      try {
        this.ws.send(JSON.stringify({ id, method, params }));
      } catch {
        clearTimeout(t);
        this.pending.delete(id);
        resolve(null);
      }
    });
  }

  async pushQuota(payload = lastQuotaPayload) {
    if (!this.ws || this.ws.readyState !== 1) return;
    await this.send('Runtime.evaluate', {
      expression: `window.__geminiPetSetQuota && window.__geminiPetSetQuota(${JSON.stringify(payload)})`,
      returnByValue: false,
    });
  }

  async pushPackManifest() {
    if (!this.ws || this.ws.readyState !== 1) return;
    const list = scanCustomPacks();
    await this.send('Runtime.evaluate', {
      expression: `window.__geminiPetSetPackManifest && window.__geminiPetSetPackManifest(${JSON.stringify(list)})`,
      returnByValue: false,
    });
  }

  async pushUpdateInfo(info = lastUpdateInfo) {
    if (!info || !this.ws || this.ws.readyState !== 1) return;
    await this.send('Runtime.evaluate', {
      expression: `window.__geminiPetSetUpdate && window.__geminiPetSetUpdate(${JSON.stringify(info)})`,
      returnByValue: false,
    });
  }

  async pushWeather(info = lastWeatherInfo) {
    if (!info || !this.ws || this.ws.readyState !== 1) return;
    await this.send('Runtime.evaluate', {
      expression: `window.__geminiPetSetWeather && window.__geminiPetSetWeather(${JSON.stringify(info)})`,
      returnByValue: false,
    });
  }

  async ensureInjected() {
    if (this.busy || this.closed || !cachedUi) return;
    this.busy = true;
    try {
      const check = await this.send('Runtime.evaluate', {
        expression: `({ ok: window.__geminiPetHash === ${JSON.stringify(cachedUi.hash)}, mounted: !!document.getElementById('gemini-pet-layer') })`,
        returnByValue: true,
      });
      const val = check?.result?.value;
      if (!val || !val.ok || !val.mounted) {
        await this.send('Runtime.addBinding', { name: '__geminiPetBridge' });
        await this.send('Runtime.evaluate', {
          expression: `window.__geminiPetSavedState = ${JSON.stringify(savedState)};`,
          returnByValue: false,
        });
        await this.send('Runtime.evaluate', {
          expression: cachedUi.code,
          returnByValue: false,
        });
        await this.pushPackManifest();
        await this.pushQuota(lastQuotaPayload);
        if (lastUpdateInfo) await this.pushUpdateInfo(lastUpdateInfo);
        if (lastWeatherInfo) await this.pushWeather(lastWeatherInfo);
      }
    } finally {
      this.busy = false;
    }
  }

  start() {
    const ws = new WebSocket(this.wsUrl);
    this.ws = ws;

    ws.onopen = async () => {
      if (this.closed) {
        try { ws.close(); } catch {}
        return;
      }
      LOG(`[Target ${this.id}] Connected.`);
      await this.send('Page.enable');
      await this.send('Runtime.enable');
      await this.send('Runtime.addBinding', { name: '__geminiPetBridge' });
      await this.ensureInjected();
      if (!this.closed) this.timer = setInterval(() => this.ensureInjected(), 8000);
    };

    ws.onmessage = async (ev) => {
      let msg;
      try {
        msg = JSON.parse(typeof ev.data === 'string' ? ev.data : String(ev.data));
      } catch {
        return;
      }
      if (msg.id && this.pending.has(msg.id)) {
        const cb = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        cb(msg.result || null);
        return;
      }
      if (msg.method === 'Runtime.bindingCalled' && msg.params?.name === '__geminiPetBridge') {
        const cmd = msg.params?.payload || '';
        if (cmd === 'refresh' || cmd === 'open') {
          const fresh = await fetchQuotaNow(cmd === 'refresh');
          broadcastQuota(fresh);
        } else if (cmd.startsWith('loadPack:')) {
          const outfit = cmd.slice('loadPack:'.length);
          const raw = loadPackJson(outfit);
          if (raw) {
            await this.send('Runtime.evaluate', {
              expression: `window.__geminiPetLoadPack && window.__geminiPetLoadPack(${JSON.stringify(outfit)}, ${raw})`,
              returnByValue: false,
            });
          }
        } else if (cmd === 'refreshPacks') {
          await this.pushPackManifest();
        } else if (cmd === 'checkUpdate') {
          const info = await checkUpdateIfDue(true);
          if (info) await this.pushUpdateInfo(info);
        } else if (cmd.startsWith('weather:')) {
          const city = cmd.slice('weather:'.length);
          const info = await fetchWeatherByCity(city);
          if (info) {
            for (const s of sessions.values()) {
              if (s.ws && s.ws.readyState === 1) await s.pushWeather(info);
            }
          }
        } else if (cmd.startsWith('saveState:')) {
          const rawPatch = cmd.slice('saveState:'.length);
          if (applyStatePatch(rawPatch)) {
            let rawOut = rawPatch;
            try {
              const pObj = JSON.parse(rawPatch);
              if (pObj && typeof pObj === 'object') {
                if (pObj.bond && savedState.bond) pObj.bond = savedState.bond;
                if (pObj.qhist && savedState.qhist) pObj.qhist = savedState.qhist;
                if (pObj.prefs && savedState.prefs && !pObj._forceBond) pObj.prefs = savedState.prefs;
                rawOut = JSON.stringify(pObj);
              }
            } catch (_) {}
            for (const s of sessions.values()) {
              if (s !== this && s.ws && s.ws.readyState === 1) {
                s.send('Runtime.evaluate', {
                  expression: `window.__geminiPetApplyState && window.__geminiPetApplyState(${rawOut})`,
                  returnByValue: false,
                });
              }
            }
          }
        } else if (cmd.startsWith('importPack:')) {
          const rawJson = cmd.slice('importPack:'.length);
          let ok = false;
          let importedId = '';
          let errKey = 'invalid';
          try {
            if (rawJson.length > 3 * 1024 * 1024) {
              errKey = 'size';
            } else {
              const parsed = JSON.parse(rawJson);
              const rawId = String(parsed?.outfit || parsed?.id || '').toLowerCase().trim();
              const sitUri = parsed?.frames?.sit_idle || parsed?.frames?.[`${rawId}_sit_idle`];
              if (!/^[a-z0-9_-]{1,24}$/.test(rawId) || rawId === 'default' || rawId === 'auto') {
                errKey = 'id';
              } else if (!parsed?.frames || typeof parsed.frames !== 'object' || typeof sitUri !== 'string' || !/^data:image\/(webp|png);base64,/i.test(sitUri)) {
                errKey = 'frames';
              } else {
                const cleanFrames = {};
                for (const [fk, fv] of Object.entries(parsed.frames)) {
                  if (/^[a-z0-9_-]{1,40}$/.test(fk) && typeof fv === 'string' && /^data:image\/(webp|png);base64,/i.test(fv)) {
                    const bare = fk.startsWith(`${rawId}_`) ? fk : `${rawId}_${fk}`;
                    cleanFrames[bare] = fv;
                  }
                }
                if (!cleanFrames[`${rawId}_sit_idle`]) {
                  cleanFrames[`${rawId}_sit_idle`] = sitUri;
                }
                const outObj = {
                  outfit: rawId,
                  name: typeof parsed.name === 'string' ? parsed.name.slice(0, 32) : rawId,
                  nameZh: typeof parsed.nameZh === 'string' ? parsed.nameZh.slice(0, 24) : (typeof parsed.name === 'string' ? parsed.name.slice(0, 24) : rawId),
                  icon: typeof parsed.icon === 'string' ? parsed.icon.slice(0, 6) : '🎀',
                  width: Number(parsed.width) || 260,
                  height: Number(parsed.height) || 224,
                  autoDates: Array.isArray(parsed.autoDates) ? parsed.autoDates.slice(0, 6) : [],
                  frames: cleanFrames,
                };
                if (!existsSync(PACKS_DIR)) mkdirSync(PACKS_DIR, { recursive: true });
                const dest = path.join(PACKS_DIR, `${rawId}.json`);
                const tmp = `${dest}.tmp`;
                writeFileSync(tmp, JSON.stringify(outObj), 'utf8');
                renameSync(tmp, dest);
                ok = true;
                importedId = rawId;
              }
            }
          } catch (_) {
            errKey = 'invalid';
          }
          if (ok) {
            for (const s of sessions.values()) {
              await s.pushPackManifest();
            }
          }
          await this.send('Runtime.evaluate', {
            expression: `window.__geminiPetOnPackImported && window.__geminiPetOnPackImported(${JSON.stringify({ ok, id: importedId, err: errKey })})`,
            returnByValue: false,
          });
        }
      }
      if (msg.method === 'Page.frameNavigated' || msg.method === 'Page.loadEventFired') {
        setTimeout(() => this.ensureInjected(), 400);
      }
    };

    ws.onclose = () => this.dispose();
    ws.onerror = () => this.dispose();
  }

  dispose() {
    if (this.closed) return;
    this.closed = true;
    if (this.timer) { clearInterval(this.timer); this.timer = null; }
    if (this.ws) {
      this.ws.onopen = null;
      this.ws.onmessage = null;
      this.ws.onclose = null;
      this.ws.onerror = null;
      try { this.ws.close(); } catch {}
      this.ws = null;
    }
    for (const cb of this.pending.values()) cb(null);
    this.pending.clear();
    sessions.delete(this.id);
  }
}

function broadcastQuota(payload) {
  for (const s of sessions.values()) {
    s.pushQuota(payload);
  }
}

function isMainAntigravityPage(t) {
  if (!t || t.type !== 'page' || !t.webSocketDebuggerUrl) return false;
  const u = String(t.url || '');
  if (!u || u.startsWith('devtools://') || u.startsWith('chrome://') || u.startsWith('plugin://')) return false;
  return /^(https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?|vscode-file:\/\/)/i.test(u);
}

async function scanTargets() {
  const port = getDevToolsPort();
  if (!port) return;
  let targets;
  try {
    targets = await fetchJson(`http://127.0.0.1:${port}/json/list`);
  } catch {
    return;
  }
  if (!Array.isArray(targets)) return;

  const liveIds = new Set();
  for (const t of targets) {
    if (!isMainAntigravityPage(t)) continue;
    liveIds.add(t.id);
    if (!sessions.has(t.id)) {
      const s = new PageSession(t.id, t.url, t.webSocketDebuggerUrl);
      sessions.set(t.id, s);
      s.start();
    }
  }
  for (const [id, s] of sessions) {
    if (!liveIds.has(id)) s.dispose();
  }
}

function acquireLock() {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.once('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        LOG('[Lock] Already running, exiting.');
        process.exit(0);
      }
      resolve(null);
    });
    server.once('listening', () => resolve(server));
    server.listen(LOCK_PORT, '127.0.0.1');
  });
}

async function main() {
  await acquireLock();
  LOG(`Started. LS_ADDR_SET=${Boolean(process.env.ANTIGRAVITY_LS_ADDRESS)} CSRF_SET=${Boolean(process.env.ANTIGRAVITY_CSRF_TOKEN)}`);

  refreshUiCache();
  await fetchQuotaNow(true);
  await scanTargets();
  setTimeout(async () => {
    const info = await checkUpdateIfDue(false);
    if (info) {
      for (const s of sessions.values()) s.pushUpdateInfo(info);
    }
  }, 6000);

  setInterval(async () => {
    const changed = refreshUiCache();
    if (changed) {
      for (const s of sessions.values()) s.ensureInjected();
    }
    await scanTargets();
  }, 8000);

  setInterval(async () => {
    const q = await fetchQuotaNow(true);
    broadcastQuota(q);
  }, POLL_QUOTA_MS);
}

main().catch((err) => {
  LOG('[Fatal]', err);
  process.exit(1);
});
