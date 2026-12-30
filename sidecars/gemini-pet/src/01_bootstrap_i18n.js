/**
 * pet_ui.template.js — Q版 Gemini娘（哈基米猫娘）输入栏右上角桌宠
 * 构建脚本会自动把 assets/sprites.json 与哈希注入占位符。
 */
(function () {
  const PET_HASH = /*__PET_HASH__*/ 'dev';
  const SPRITES = /*__SPRITES_JSON__*/ null;

  if (window.__geminiPetHash === PET_HASH && document.getElementById('gemini-pet-layer')) {
    return;
  }
  if (typeof window.__geminiPetCleanup === 'function') {
    try { window.__geminiPetCleanup(); } catch (_) {}
  }

  const STORAGE_KEY = '__gemini_pet_prefs_v1';
  const BOND_STORAGE_KEY = '__gemini_pet_bond_v1';
  const QHIST_STORAGE_KEY = '__gemini_pet_qhist_v1';
  const MEMO_STORAGE_KEY = '__gemini_pet_memo_v1';
  const STATS_STORAGE_KEY = '__gemini_pet_stats_v1';
  const LANG_STORAGE_KEY = 'gemini-pet:lang';
  const QUOTES_STORAGE_KEY = '__gemini_pet_quotes_v1';

  // 从 sidecar 磁盘 state.json 恢复持久化状态（解决 Antigravity 重启更换随机 localhost 端口导致 localStorage 丢失的问题）
  const DISK_KEY_MAP = {
    prefs: STORAGE_KEY,
    lang: LANG_STORAGE_KEY,
    bond: BOND_STORAGE_KEY,
    memo: MEMO_STORAGE_KEY,
    stats: STATS_STORAGE_KEY,
    qhist: QHIST_STORAGE_KEY,
    quotes: QUOTES_STORAGE_KEY,
  };
  const mergeBondObjects = (prev, next) => {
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
    const lastActiveDay = pl >= nl ? pl : nl;
    const pStreak = Number(prev.streak) || 1;
    const nStreak = Number(next.streak) || 1;
    const streak = Math.max(1, pl === nl
      ? maxNum('streak')
      : (pl > nl
        ? (dayGap(nl, pl) === 1 ? Math.max(pStreak, nStreak + 1) : pStreak)
        : (dayGap(pl, nl) === 1 ? Math.max(nStreak, pStreak + 1) : nStreak)));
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
      latestCodingHour: hourRank(ph) >= hourRank(nh) ? ph : nh,
    };
  };
  const mergeQHistObjects = (prev, next) => {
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
  };
  let _diskHadData = false;
  let _diskHadBond = false;
  try {
    const _ds = window.__geminiPetSavedState;
    if (_ds && typeof _ds === 'object' && !Array.isArray(_ds)) {
      for (const [field, lsKey] of Object.entries(DISK_KEY_MAP)) {
        if (!Object.prototype.hasOwnProperty.call(_ds, field) || _ds[field] == null) continue;
        _diskHadData = true;
        if (field === 'bond' && typeof _ds.bond === 'object') {
          _diskHadBond = true;
          let localBond = null;
          try { const lr = localStorage.getItem(lsKey); if (lr) localBond = JSON.parse(lr); } catch (_) {}
          localStorage.setItem(lsKey, JSON.stringify(mergeBondObjects(localBond, _ds.bond)));
        } else if (field === 'qhist' && typeof _ds.qhist === 'object') {
          let localQ = null;
          try { const lr = localStorage.getItem(lsKey); if (lr) localQ = JSON.parse(lr); } catch (_) {}
          localStorage.setItem(lsKey, JSON.stringify(mergeQHistObjects(localQ, _ds.qhist)));
        } else {
          const val = field === 'lang' ? String(_ds[field]) : JSON.stringify(_ds[field]);
          localStorage.setItem(lsKey, val);
        }
      }
    }
    // 清理启动快照，避免后续热重载误用过期的 __geminiPetSavedState 覆盖新好感度
    delete window.__geminiPetSavedState;
  } catch (_) {}

  let _diskPatch = {};
  let _diskFlushTimer = 0;
  const flushDiskState = () => {
    if (_diskFlushTimer) {
      window.clearTimeout(_diskFlushTimer);
      _diskFlushTimer = 0;
    }
    if (!Object.keys(_diskPatch).length) return;
    const payload = _diskPatch;
    _diskPatch = {};
    try {
      if (typeof window.__geminiPetBridge === 'function') {
        window.__geminiPetBridge(`saveState:${JSON.stringify(payload)}`);
      }
    } catch (_) {}
  };
  const queueDiskSave = (field, value) => {
    _diskPatch[field] = value;
    if (_diskFlushTimer) window.clearTimeout(_diskFlushTimer);
    _diskFlushTimer = window.setTimeout(flushDiskState, 180);
  };

  const loadTodayStats = () => {
    const today = localDateStr();
    try {
      const raw = localStorage.getItem(STATS_STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && p.day === today) {
          return { day: today, sent: Number(p.sent) || 0, done: Number(p.done) || 0, focusMin: Number(p.focusMin) || 0, fed: Number(p.fed) || 0 };
        }
        if (p && p.day && p.day < today && ((Number(p.sent) || 0) > 0 || (Number(p.focusMin) || 0) > 0 || (Number(p.done) || 0) > 0)) {
          window.__geminiPetPrevDayStats = { day: String(p.day), sent: Number(p.sent) || 0, done: Number(p.done) || 0, focusMin: Number(p.focusMin) || 0, fed: Number(p.fed) || 0 };
        }
      }
    } catch (_) {}
    return { day: today, sent: 0, done: 0, focusMin: 0, fed: 0 };
  };
  const saveTodayStats = (s) => {
    try { localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(s)); } catch (_) {}
    queueDiskSave('stats', s);
  };
  const SEASON_ORDER = ['auto', 'spring', 'summer', 'autumn', 'winter', 'off'];
  const OUTFIT_ORDER = ['auto', 'default', 'santa', 'cny', 'moon', 'witch', 'jk', 'lolita'];
  const OUTFIT_ICONS = { default: '✦', santa: '🎄', cny: '🏮', moon: '🌕', witch: '🎃', jk: '🏫', lolita: '🎀' };
  const OUTFIT_SHORT_NAMES = {
    en: { auto: 'Auto', default: 'Base', santa: 'Santa', cny: 'CNY', moon: 'Moon', witch: 'Witch', jk: 'JK', lolita: 'Lolita' },
    zh: { auto: '自动', default: '常服', santa: '圣诞', cny: '新年', moon: '中秋', witch: '万圣', jk: 'JK', lolita: '洛丽塔' },
  };
  const SEASON_SHORT_NAMES = {
    en: { auto: 'Auto', spring: 'Spr', summer: 'Sum', autumn: 'Aut', winter: 'Win', off: 'Off' },
    zh: { auto: '自动', spring: '春', summer: '夏', autumn: '秋', winter: '冬', off: '关' },
  };
  const GP_SVG_PATHS = {
    palette: '<circle cx="13.5" cy="6.5" r=".6" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".6" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".6" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".6" fill="currentColor"/><path d="M12 2a10 10 0 0 0 0 20c1.4 0 2.2-.9 2.2-2 0-.6-.2-1.1-.5-1.5-.3-.4-.5-.8-.5-1.3 0-1.1.9-2 2-2h2.3A4.5 4.5 0 0 0 22 10.7C22 5.9 17.5 2 12 2Z"/>',
    sparkles: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    volume: '<path d="M11 5L6 9H3v6h3l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 6a8.5 8.5 0 0 1 0 12"/>',
    volumeOff: '<path d="M11 5L6 9H3v6h3l5 4V5Z"/><path d="M22 9l-6 6"/><path d="M16 9l6 6"/>',
    sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M2 14h4M10 8h4M18 16h4"/>',
    hanger: '<path d="M12 6a2 2 0 1 0-2-2"/><path d="M12 6v2l8 5.5a1.5 1.5 0 0 1-.8 2.7H4.8a1.5 1.5 0 0 1-.8-2.7L12 8Z"/>',
    leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10Z"/><path d="M2 21c0-3 1.9-5.5 5.1-6.7"/>',
    gamepad: '<rect x="2" y="6" width="20" height="12" rx="4"/><path d="M6 12h4M8 10v4"/><circle cx="16.5" cy="10.5" r=".7" fill="currentColor"/><circle cx="18.5" cy="13.5" r=".7" fill="currentColor"/>',
    toggle: '<rect x="2" y="6" width="20" height="12" rx="6"/><circle cx="16" cy="12" r="3"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
    star: '<polygon points="12 3 14.9 8.9 21.4 9.8 16.7 14.4 17.8 20.9 12 17.8 6.2 20.9 7.3 14.4 2.6 9.8 9.1 8.9 12 3"/>',
    disc: '<circle cx="12" cy="12" r="9"/><path d="M5 9c4 2 10 2 14 0M5 15c4-2 10-2 14 0M12 3c2 4 2 14 0 18"/>',
    flame: '<path d="M12 3c2 3 5 5.3 5 9.5a5 5 0 0 1-10 0C7 9.4 9.2 6.8 10.6 5.4c.2 1.6 1 2.6 1.9 3.1C12.1 6.3 11.9 4.6 12 3Z"/>',
    hand: '<path d="M18 11V6a1.5 1.5 0 0 0-3 0v4"/><path d="M15 10V4.5a1.5 1.5 0 0 0-3 0V10"/><path d="M12 10V5.5a1.5 1.5 0 0 0-3 0V12"/><path d="M9 12v-1.5a1.5 1.5 0 0 0-3 0V15a6 6 0 0 0 12 0v-4Z"/>',
    ticket: '<path d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3a2 2 0 0 0 0-4V7Z"/><path d="M12 8v8"/>',
    move: '<path d="M5 9l-3 3 3 3M9 5l3-3 3 3M15 19l-3 3-3-3M19 9l3 3-3 3M2 12h20M12 2v20"/>',
    minimize: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M13 13h5v4h-5z"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-2.6-6.4L21 8"/><path d="M21 3v5h-5"/>',
    eyeOff: '<path d="M17.9 17.9A10.1 10.1 0 0 1 12 20c-7 0-10-8-10-8a18.5 18.5 0 0 1 5.1-5.9"/><path d="M9.9 4.2A9.1 9.1 0 0 1 12 4c7 0 10 8 10 8a18.5 18.5 0 0 1-2.2 3.2"/><path d="M2 2l20 20"/>',
    chevRight: '<path d="M9 6l6 6-6 6"/>',
    chevLeft: '<path d="M15 6l-6 6 6 6"/>',
  };
  const gpSvg = (name, size = 14) => `<svg class="gp-svg-ico" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${GP_SVG_PATHS[name] || ''}</svg>`;
  const OUTFIT_PARTICLES = {
    santa: { glyphs: ['❄', '🔔', '✦', '⋆'], colors: ['#fef08a', '#f87171', '#e0f2fe', '#ffffff'] },
    cny: { glyphs: ['🏮', '✦', '💰', '⋆'], colors: ['#facc15', '#ef4444', '#fb923c', '#fde047'] },
    moon: { glyphs: ['🌕', '✦', '🌼', '⋆'], colors: ['#fef08a', '#e9d5ff', '#fcd34d', '#ffffff'] },
    witch: { glyphs: ['🦇', '🎃', '✦', '⋆'], colors: ['#a855f7', '#fb923c', '#c084fc', '#fde047'] },
    jk: { glyphs: ['✦', '⋆', '♪', '🌸'], colors: ['#a78bfa', '#60a5fa', '#f9a8d4', '#fef08a'] },
    lolita: { glyphs: ['🎀', '♡', '✦', '⋆'], colors: ['#f9a8d4', '#fbcfe8', '#c4b5fd', '#fef08a'] },
  };
  const CUSTOM_PACK_META = {}; // populated dynamically by sidecar __geminiPetSetPackManifest
  const loadMemos = () => {
    try {
      const raw = localStorage.getItem(MEMO_STORAGE_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) {
          return arr.filter((x) => x && typeof x.text === 'string').slice(0, 3).map((x) => ({
            id: String(x.id || Date.now()),
            text: x.text.slice(0, 48),
            done: Boolean(x.done),
          }));
        }
      }
    } catch (_) {}
    return [];
  };
  const saveMemos = (arr) => {
    const trimmed = arr.slice(0, 3);
    try { localStorage.setItem(MEMO_STORAGE_KEY, JSON.stringify(trimmed)); } catch (_) {}
    queueDiskSave('memo', trimmed);
  };
  const POMO_ORDER = [0, 25, 45, 60];
  const SCALE_OPTIONS = [0.85, 1, 1.18];
  const IDLE_SLEEP_MS = 300_000;
  const loadQHist = () => {
    try {
      const raw = localStorage.getItem(QHIST_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch (_) {}
    return {};
  };
  const saveQHist = (h) => {
    try { localStorage.setItem(QHIST_STORAGE_KEY, JSON.stringify(h)); } catch (_) {}
    queueDiskSave('qhist', h);
  };
  const getWinPct = (w) => {
    if (!w) return null;
    if (typeof w.remainingPct === 'number') return w.remainingPct;
    if (typeof w.pct === 'number') return w.pct;
    return null;
  };
  const recordQuotaSamples = (hist, payload) => {
    if (!payload || !payload.ok || !Array.isArray(payload.pools)) return;
    const now = Date.now();
    const cutoff = now - 7 * 86_400_000;
    let changed = false;
    payload.pools.forEach((p) => {
      // 仅使用 5 小时窗口记录 5h 曲线与每日消耗（绝不拿周额度混入 5h 桶造成虚假暴跌）
      const pct = getWinPct(p.fiveHour);
      if (pct != null && Number.isFinite(pct)) {
        const arr = Array.isArray(hist[p.id]) ? hist[p.id].filter((x) => x && x.t >= cutoff && typeof x.p === 'number') : [];
        const last = arr[arr.length - 1];
        if (!hist._ref || typeof hist._ref !== 'object') hist._ref = {};
        const prevRef = typeof hist._ref[p.id] === 'number' ? hist._ref[p.id] : (last ? last.p : null);
        if (prevRef != null) {
          if (pct > prevRef + 0.5) {
            hist._ref[p.id] = pct;
            changed = true;
          } else if (prevRef - pct >= 0.2) {
            const drop = Math.round((prevRef - pct) * 10) / 10;
            const dk = localDateStr();
            if (!hist._daily || typeof hist._daily !== 'object') hist._daily = {};
            hist._daily[dk] = Math.round(((hist._daily[dk] || 0) + drop) * 10) / 10;
            const keys = Object.keys(hist._daily).sort();
            while (keys.length > 14) delete hist._daily[keys.shift()];
            hist._ref[p.id] = pct;
            changed = true;
          }
        } else {
          hist._ref[p.id] = pct;
          changed = true;
        }
        if (!last || now - last.t >= 180_000 || Math.abs(last.p - pct) >= 0.4) {
          arr.push({ t: now, p: Math.round(pct * 10) / 10 });
          if (arr.length > 120) arr.splice(0, arr.length - 120);
          hist[p.id] = arr;
          changed = true;
        }
      }
      // 同步记录周额度采样序列（仅用于周瓶颈折线与 ETA，不重复计入 _daily）
      const wkPct = getWinPct(p.weekly);
      if (wkPct != null && Number.isFinite(wkPct)) {
        const wkKey = `${p.id}_wk`;
        const wkArr = Array.isArray(hist[wkKey]) ? hist[wkKey].filter((x) => x && x.t >= cutoff && typeof x.p === 'number') : [];
        const wkLast = wkArr[wkArr.length - 1];
        if (!wkLast || now - wkLast.t >= 300_000 || Math.abs(wkLast.p - wkPct) >= 0.3) {
          wkArr.push({ t: now, p: Math.round(wkPct * 10) / 10 });
          if (wkArr.length > 120) wkArr.splice(0, wkArr.length - 120);
          hist[wkKey] = wkArr;
          changed = true;
        }
      }
    });
    if (changed) saveQHist(hist);
  };
  const buildDailyBarHtml = (hist, isZh) => {
    const daily = (hist && hist._daily && typeof hist._daily === 'object') ? hist._daily : {};
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86_400_000);
      const key = localDateStr(d);
      days.push({
        key,
        lbl: isZh ? ['日', '一', '二', '三', '四', '五', '六'][d.getDay()] : ['S', 'M', 'T', 'W', 'T', 'F', 'S'][d.getDay()],
        val: Math.round((Number(daily[key]) || 0) * 10) / 10,
      });
    }
    const maxVal = Math.max(10, ...days.map((d) => d.val));
    const total = Math.round(days.reduce((s, d) => s + d.val, 0) * 10) / 10;
    const bars = days.map((d, idx) => {
      const h = d.val > 0 ? Math.max(12, Math.round((d.val / maxVal) * 100)) : 6;
      const isToday = idx === 6;
      return `<div class="gp-dbar-col${isToday ? ' is-today' : ''}" title="${d.key}: ${d.val}%"><div class="gp-dbar-fill" style="height:${h}%"></div><span class="gp-dbar-lbl">${d.lbl}</span></div>`;
    }).join('');
    return `<div class="gp-daily-card"><div class="gp-daily-head"><span>${isZh ? '7 日消耗趋势' : '7-Day Burn'}</span><span class="gp-daily-sum">${total > 0 ? `-${total}%` : (isZh ? '采集中' : 'Tracking')}</span></div><div class="gp-dbar-row">${bars}</div></div>`;
  };
  const buildSparklineSvg = (points, is3p) => {
    const w = 78;
    const h = 15;
    const color = is3p ? '#60a5fa' : '#a855f7';
    if (!Array.isArray(points) || points.length === 0) return '';
    if (points.length === 1) {
      const y = h - 2 - (Math.max(0, Math.min(100, points[0].p)) / 100) * (h - 4);
      return `<svg class="gp-spark" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><line x1="2" y1="${y.toFixed(1)}" x2="${w - 4}" y2="${y.toFixed(1)}" stroke="${color}" stroke-width="1.2" stroke-dasharray="2 3" opacity="0.45"/><circle cx="${w - 3}" cy="${y.toFixed(1)}" r="2" fill="${color}"/></svg>`;
    }
    const recent = points.slice(-24);
    const tMin = recent[0].t;
    const tSpan = Math.max(1, recent[recent.length - 1].t - tMin);
    const coords = recent.map((pt) => {
      const x = recent.length > 1 ? 2 + ((pt.t - tMin) / tSpan) * (w - 6) : w - 3;
      const y = h - 2 - (Math.max(0, Math.min(100, pt.p)) / 100) * (h - 4);
      return [x, y];
    });
    const d = coords.map((c, i) => `${i === 0 ? 'M' : 'L'}${c[0].toFixed(1)} ${c[1].toFixed(1)}`).join(' ');
    const area = `${d} L${coords[coords.length - 1][0].toFixed(1)} ${h} L${coords[0][0].toFixed(1)} ${h} Z`;
    const last = coords[coords.length - 1];
    return `<svg class="gp-spark" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><path d="${area}" fill="${color}" opacity="0.14"/><path d="${d}" fill="none" stroke="${color}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="2" fill="${color}"/></svg>`;
  };
  const estimateBurnEta = (points, win, isWeekly = false) => {
    const winPct = getWinPct(win);
    if (!Array.isArray(points) || points.length < 2 || winPct == null) return null;
    const cur = points[points.length - 1];
    const now = cur.t;
    const maxLookbackMs = isWeekly ? 48 * 3_600_000 : 9_000_000;
    const minRate = isWeekly ? 0.15 : 1.0;
    const maxEtaMs = isWeekly ? 168 * 3_600_000 : 48 * 3_600_000;
    let start = null;
    for (let i = points.length - 2; i >= 0; i--) {
      const pt = points[i];
      if (now - pt.t > maxLookbackMs) break;
      if (pt.p + 1.5 < cur.p) break;
      if (pt.p > cur.p) start = pt;
    }
    if (!start) return null;
    const drop = start.p - cur.p;
    const dtHours = (cur.t - start.t) / 3_600_000;
    if (drop < (isWeekly ? 0.4 : 1.2) || dtHours < 0.03) return null;
    const rate = drop / dtHours;
    if (rate < minRate) return null;
    const etaMs = (winPct / rate) * 3_600_000;
    if (!Number.isFinite(etaMs) || etaMs <= 0 || etaMs > maxEtaMs) return null;
    const resetMs = win.resetTime ? Date.parse(win.resetTime) - Date.now() : Infinity;
    return { etaMs, warn: Number.isFinite(resetMs) && resetMs > 0 && etaMs < resetMs };
  };
  const fmtEtaShort = (ms) => {
    const mins = Math.max(1, Math.round(ms / 60_000));
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };
  const fmtMmSs = (ms) => {
    const s = Math.max(0, Math.ceil(ms / 1000));
    const mm = String(Math.floor(s / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  };
  const localDateStr = (d = new Date()) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };
  const dateDiffDays = (a, b) => {
    const ta = Date.parse(`${a}T00:00:00`);
    const tb = Date.parse(`${b}T00:00:00`);
    return Number.isFinite(ta) && Number.isFinite(tb) ? Math.round((tb - ta) / 86_400_000) : 0;
  };
  const isValidMmDd = (v) => {
    const m = /^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.exec(String(v || ''));
    if (!m) return false;
    const mm = Number(m[1]);
    const dd = Number(m[2]);
    // 2024 is a leap year so 02-29 stays accepted while 02-30 / 04-31 are rejected
    const d = new Date(2024, mm - 1, dd);
    return d.getMonth() === mm - 1 && d.getDate() === dd;
  };
  const getTodPeriod = () => {
    const h = new Date().getHours() + new Date().getMinutes() / 60;
    if (h >= 5.5 && h < 8.0) return 'dawn';
    if (h >= 17.0 && h < 19.5) return 'dusk';
    if (h >= 22.0 || h < 5.5) return 'night';
    return 'day';
  };
  const FORTUNES = [
    { tierEn: 'SSR · Great', tierZh: '大吉', color: '#a855f7', cEn: 'Lilac', cZh: '丁香紫', doEn: 'Refactor one messy module', doZh: '重构一段老代码', noEn: 'Friday prod deploys', noZh: '周五强行上线' },
    { tierEn: 'SR · Bright', tierZh: '中吉', color: '#38bdf8', cEn: 'Sky Blue', cZh: '晴空蓝', doEn: 'Ship a clean small PR', doZh: '提一个精致小 PR', noEn: 'Ignoring type warnings', noZh: '忽略类型告警' },
    { tierEn: 'R · Calm', tierZh: '吉', color: '#34d399', cEn: 'Mint', cZh: '薄荷绿', doEn: 'Write two solid tests', doZh: '补两条关键单测', noEn: 'Skipping coffee/water', noZh: '忘喝水久坐' },
    { tierEn: 'SSR · Great', tierZh: '大吉', color: '#f472b6', cEn: 'Sakura', cZh: '樱花粉', doEn: 'Hunt down a stubborn bug', doZh: '顺手干掉陈年 Bug', noEn: 'Magic numbers', noZh: '写神秘魔法数字' },
    { tierEn: 'SR · Bright', tierZh: '中吉', color: '#fbbf24', cEn: 'Starlight', cZh: '星辉金', doEn: 'Tidy docs & comments', doZh: '补全文档与注释', noEn: 'Over-engineering', noZh: '过度设计' },
    { tierEn: 'N · Cozy', tierZh: '小吉', color: '#818cf8', cEn: 'Indigo', cZh: '月光靛', doEn: 'Clean unused imports', doZh: '删掉无用代码', noEn: 'Force-pushing main', noZh: '强推主分支' },
    { tierEn: 'R · Calm', tierZh: '吉', color: '#fb923c', cEn: 'Warm Amber', cZh: '暖琥珀', doEn: 'Take a 5m stretch break', doZh: '起身伸个懒腰', noEn: 'Debugging hungry', noZh: '饿着肚子排错' },
    { tierEn: 'SR · Bright', tierZh: '中吉', color: '#2dd4bf', cEn: 'Seafoam', cZh: '海盐青', doEn: 'Name things clearly', doZh: '起一个好变量名', noEn: 'Copy-pasting blindly', noZh: '盲目复制粘贴' },
    { tierEn: 'SSR · Great', tierZh: '大吉', color: '#c084fc', cEn: 'Iris', cZh: '鸢尾紫', doEn: 'Try a bold prototype', doZh: '大胆验证新想法', noEn: 'Late-night hotfixes', noZh: '半夜拍脑袋热修' },
    { tierEn: 'N · Cozy', tierZh: '小吉', color: '#f9a8d4', cEn: 'Rose Quartz', cZh: '蔷薇粉', doEn: 'Review diffs slowly', doZh: '慢慢看一遍 diff', noEn: 'Skipping backups', noZh: '不备份就改配置' },
  ];
  const getDailyFortune = () => {
    const day = localDateStr();
    let hash = 2166136261;
    for (let i = 0; i < day.length; i++) {
      hash ^= day.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return { day, ...FORTUNES[Math.abs(hash) % FORTUNES.length] };
  };
  const ACHIEVEMENTS = [
    { id: 'first', icon: '✦', en: 'First Meet', zh: '初遇星轨', check: (b) => getBondDays(b.firstDay) >= 1 },
    { id: 'streak7', icon: '🔥', en: '7-Day Streak', zh: '连签 7 天', check: (b) => (b.streak || 1) >= 7 },
    { id: 'pat20', icon: '💕', en: 'Headpat Pro', zh: '摸头大师', check: (b) => (b.pats || 0) >= 20 },
    { id: 'feed10', icon: '🍬', en: 'Candy Chef', zh: '投喂达人', check: (b) => (b.feeds || 0) >= 10 },
    { id: 'star5', icon: '⭐', en: 'Star Chaser', zh: '追星高手', check: (b) => (b.stars || 0) >= 5 },
    { id: 'fortune3', icon: '🎴', en: 'Oracle Fan', zh: '运势达人', check: (b) => (b.fortunes || 0) >= 3 },
    { id: 'night', icon: '🌙', en: 'Night Owl', zh: '深夜肝帝', check: (b) => Boolean(b.nightSeen) },
    { id: 'outfit3', icon: '🎀', en: 'Wardrobe', zh: '换装达人', check: (b) => Array.isArray(b.outfitsSeen) && b.outfitsSeen.length >= 3 },
  ];
  const SEASON_META = {
    spring: { label: '春樱', short: '春', shortEn: 'Spr', icon: '🌸', puff: ['🌸', '❀', '·'], puffColors: ['#f9a8d4', '#fbcfe8', '#fde68a'], fall: ['🌸', '❀', '✿'], fallColors: ['#f9a8d4', '#f472b6', '#fbcfe8'] },
    summer: { label: '夏草', short: '夏', shortEn: 'Sum', icon: '🌿', puff: ['✦', '·', '⋆'], puffColors: ['#6ee7b7', '#fde68a', '#bae6fd'], fall: ['✦', '•', '✧'], fallColors: ['#fde047', '#86efac', '#bae6fd'] },
    autumn: { label: '秋叶', short: '秋', shortEn: 'Aut', icon: '🍁', puff: ['🍁', '🍂', '·'], puffColors: ['#f97316', '#f59e0b', '#fbbf24'], fall: ['🍁', '🍂', '🍃'], fallColors: ['#ea580c', '#f59e0b', '#dc2626'] },
    winter: { label: '冬雪', short: '冬', shortEn: 'Win', icon: '❄', puff: ['❄', '•', '✧'], puffColors: ['#ffffff', '#dbeafe', '#e0e7ff'], fall: ['❄', '•', '✻'], fallColors: ['#ffffff', '#e0e7ff', '#bfdbfe'] },
  };
  const I18N = {
    en: {
      actorTitle: 'Click for 5h / weekly quota · Drag to lift · Double-click to roam/pin',
      hint: '✦ Check quota',
      dialogAria: 'Gemini-chan Quota Panel',
      title: 'Gemini-chan · Quota',
      settingsAria: 'Settings',
      closeAria: 'Close',
      langLabel: 'Language',
      seasonLabel: 'Season',
      seasonAuto: 'Auto',
      seasonOff: 'Off',
      moveLabel: 'Motion',
      roam: 'Roam',
      pin: 'Pin',
      roaming: 'Roaming',
      pinned: 'Pinned',
      refresh: 'Refresh',
      floorOff: 'Floor Off',
      seasonTip: 'Cycle seasonal floor (Auto / Spring / Summer / Autumn / Winter / Off)',
      fiveHour: '5-Hour Quota',
      weekly: 'Weekly Quota',
      noBucket: 'No separate bucket',
      unusedFull: 'Full · Unused',
      unusedIdle: 'Full · Idle',
      resetSoon: 'Resets soon',
      resetDH: (d, h) => `in ${d}d ${h}h`,
      resetHM: (h, m) => `in ${h}h ${m}m`,
      resetM: (m) => `in ${m}m`,
      waitSync: 'Syncing…',
      justNow: 'Just now',
      secAgo: (s) => `${s}s ago`,
      updatedAt: (hm) => `Updated ${hm}`,
      loadingQuota: 'Reading 5-hour and weekly quota…',
      noData: 'Quota data unavailable yet',
      qInit: '“Checking your quota starlight trail ✦”',
      qErr: '“Hmm… couldn’t reach the quota stream yet—try refresh~”',
      qEmpty: '“Connected, but no quota buckets returned yet~”',
      qHigh: '“Plenty of quota left! Ready whenever you are ✦”',
      qMid: '“Full of energy! Let’s keep coding together ♪”',
      qLow: '“Treats are getting low… pace yourself a bit~”',
      qCrit: '“Whoa! Almost empty—take a quick breather!”',
      soundLabel: 'Chime',
      alertsLabel: 'Alerts',
      pomoLabel: 'Focus',
      outfitLabel: 'Outfit',
      menuOutfit: 'Outfit',
      auraLabel: 'Quota Aura',
      on: 'On',
      off: 'Off',
      feedBtn: 'Feed',
      menuFeed: 'Feed Antigravity',
      menuPose: 'Next pose',
      menuPomo: 'Focus timer',
      menuSeason: 'Cycle season',
      menuHide: 'Hide 1 hour',
      menuSettings: 'Settings',
      recallText: '✦ Call Gemini-chan',
      toastLow20: 'Quota dipped below 20% — pace yourself~',
      toastLow10: 'Quota below 10%! Time for a little break!',
      toastReset: 'Quota is refreshed and full again! ✦',
      toastBreak: (m) => `Worked ${m} min! Stretch & drink some water~`,
      toastNight: 'Late night! Don’t forget to rest soon ☽',
      toastFed: 'Yummy! Bond +1 ♥',
      toastLvUp: (lv) => `Bond Level Up → Lv.${lv}! ♥`,
      toastSnow: 'Brr~ sparkly snow shake! ❄',
      toastLantern: 'Make a wish under the sakura! 🌸',
      toastJar: 'Fireflies released into the night! ✦',
      toastTea: 'Warm cozy autumn tea~ ♨',
      bondChip: (lv, d) => `♥ Lv.${lv} · D${d}`,
      pomoMin: (m) => `${m}m`,
      qBondHi: '“We’ve coded together so long! You’re the best ✦”',
      qBondLv5: [
        '“Lv.5 besties forever! No swapping me out, okay? ✦”',
        '“Whenever you type, my tail wags all on its own~ ♪”',
        '“You & me + clean code = unstoppable duo!”',
      ],
      sizeLabel: 'Size',
      sizeS: 'S',
      sizeM: 'M',
      sizeL: 'L',
      dimLabel: 'Idle Dim',
      sfxLabel: 'Mini SFX',
      shortcutsHint: 'Dbl:Roam · R-clk:Menu · Drag · Alt+Shift+P:Hide',
      menuStar: 'Toss golden star',
      menuFortune: 'Daily fortune',
      toastStar: 'Caught the golden star! Bond +1 ♥',
      toastPatCombo: (n) => `Purr~ happy pat combo x${n}! ♥`,
      toastPatShy: 'Hey! You’ll mess up my hair! >_<',
      toastWake: 'Mmm~ welcome back! Ready to code? ✦',
      toastFortuneFirst: (tier) => `Today’s fortune: ${tier} (+5 XP)`,
      bondTitle: 'Bond & Achievements',
      bondStreak: (d) => `Streak ${d}d`,
      bondNext: (cur, need) => `${cur}/${need} XP`,
      bondMax: 'MAX Lv.10',
      perkTrail: 'Lv.3 Rainbow Trail',
      perkCrown: 'Lv.5 Secret Lines',
      fortuneBtn: 'Daily Fortune',
      fortuneDrawn: 'Today’s Luck',
      fortuneDo: 'Do',
      fortuneAvoid: 'Avoid',
      fortuneLucky: 'Lucky',
      activePool: 'ACTIVE',
      etaLeft: (t) => `~${t} left`,
      etaWarn: (t) => `~${t} · runs out early`,
      etaWkLeft: (t) => `Wk ~${t} left`,
      etaWkWarn: (t) => `Wk ~${t} · runs out`,
      etaWkLow: (p) => `Weekly only ${p}% left`,
      pomoStart: 'Start',
      pomoPause: 'Pause',
      pomoReset: 'Reset',
      toastModelGemini: 'Yay~ back to Gemini! ✦',
      toastModel3p: (name) => `Ooh… peeking at ${name}? Hmph~`,
      toastGenDone: 'All done! ✦',
      toastGenStop: 'Paused! Take your time~',
      toastGenErr: 'Oops, hit a snag—let’s try again~',
      toastFocusDone: (m) => `Focus ${m}m complete! Stretch & sip water~`,
      tabQuota: 'Quota',
      tabNotes: 'Daily',
      tabBond: (lv) => `Lv.${lv}`,
      tabSettings: 'Set',
      grpAppearance: 'Appearance',
      grpCompanion: 'Companion',
      grpSystem: 'Audio & Language',
      menuSecPlay: 'Play',
      menuSecQuick: 'Quick',
      menuMotion: 'Motion',
      trendTrack: 'Tracking trend…',
      trendSteady: 'Steady',
      bondDayBadge: (d) => `Day ${d}`,
      pomoOffAria: 'Turn off timer',
      memoTitle: 'Quick Memo',
      memoPlaceholder: 'Add a short note…',
      memoAdd: 'Add',
      memoDoneToast: 'Note checked off! Nice work! +2 XP',
      bellOff: 'Remind on reset',
      bellOn: 'Bell armed',
      birthdayLabel: 'Birthday',
      updatesLabel: 'Updates',
      replayTour: 'Guide',
      updateAvail: (v) => `↑ v${v} available`,
      toastResetBell: 'Your quota is full again! Let’s roll~ ✦',
      toastBirthday: 'Happy Birthday!! Wishing you zero bugs & sweet cake! 🎂✦',
      toastAnniv: (d) => `Happy ${d}-day anniversary together! ♥✦`,
      toastFestXmas: 'Merry Christmas! Snow & warm starlight~ 🎄❄',
      toastFestNY: 'Happy New Year! May every build stay green! 🎆✦',
      toastFestWitch: 'Happy Halloween! Trick or Antigravity candy~ 🎃🍬',
      tourSkip: 'Skip',
      tourSteps: [
        'Click me for 5h / weekly quota & focus timer ✦ (1/3)',
        'Drag me anywhere to lift & bounce! (2/3)',
        'Right-click for treats, stars, fortune & outfits~ (3/3)',
      ],
      statsTitle: 'Today’s Recap',
      statSent: 'Sent',
      statDone: 'Done',
      statFocus: 'Focus',
      statFed: 'Fed',
      menuStarGame: 'Catch stars (15s)',
      gameHud: (sc, best, sec) => `⭐ ${sc}/10 · ${sec}s${best ? ` (Best ${best})` : ''}`,
      gameOver: (sc, best, xp) => `Star Catch: ${sc}/10! Best ${best} (+${xp} XP) ✦`,
      menuYarn: 'Toss yarn ball',
      menuQuiet: 'Quiet mode',
      shareCardBtn: 'Card',
      shareCardDone: 'Polaroid card saved! 📷',
      weatherLabel: 'Weather',
      weatherCityPh: 'City',
      behaviorLabel: 'Style',
      behaviorLively: 'Lively',
      behaviorStill: 'Still',
      quietLabel: 'Quiet',
      quietToastOn: 'Quiet mode on — shhh~ 🔇',
      quietToastOff: 'Quiet mode off! Back to normal ✦',
      menuToy: 'Play with prop',
      toyCampfire: 'Warm & cozy by the fire~ 🔥',
      toyKite: 'Whee~ look how high it flies! 🪁',
      toyPinwheel: 'Cool summer breeze~ 🌀',
      toyLeafpile: 'Crunch crunch! Fall leaves~ 🍂',
      personaLabel: 'Persona',
      personaDefault: 'Def',
      personaTsundere: 'Tsun',
      personaSweet: 'Sweet',
      personaSnarky: 'Snark',
      quotesImport: 'Imp',
      quotesExport: 'Exp',
      quotesImported: 'Custom quotes loaded! ✦',
      quotesInvalid: 'Invalid quotes.json format',
      ambientLabel: 'Ambience',
      ambOff: 'Off',
      ambAuto: 'Auto',
      ambRain: 'Rain',
      ambHearth: 'Hearth',
      ambPurr: 'Purr',
      careLabel: 'Care',
      careToast: 'Sip some water & rest your eyes for 20s~',
      careDoneBtn: 'Done!',
      careDoneToast: 'Good job staying hydrated! +1 XP ♥',
      updNotesToggle: '▸ Notes',
      updNotesHide: '▾ Hide',
      menuMini: 'Mini mode',
      miniAria: 'Mini badge mode',
      trailLabel: 'Spark trail',
      ecoLabel: 'Eco mode',
      ecoOff: 'Off',
      ecoAuto: 'Auto',
      ecoOn: 'On',
      eggWinter: 'Whoa! Not too close—I’m melting! 💦',
      eggSpring: 'Oops, the kite brushed the lantern~ 🌸',
      eggSummer: 'The pinwheel blew the fireflies out! ✦',
      eggAutumn: 'Cozy tea & autumn leaves~ ♨',
      backupLabel: 'Backup',
      backupExp: 'Export',
      backupImp: 'Import',
      backupSaved: 'Backup saved! 💾',
      backupRestored: 'Backup restored! ✦',
      backupInvalid: 'Invalid backup JSON file',
      cardThemes: { polaroid: 'Classic', starlight: 'Stars', frost: 'Frost', sakura: 'Sakura' },
      menuRps: 'Rock-Paper-Scissors',
      rpsPrompt: 'Pick one!',
      rpsWin: (g, s) => `${g} You win! +1 XP${s >= 3 ? ` (🔥×${s} +2 bonus!)` : ' ♥'}`,
      rpsLose: (g) => `${g} Hehe, I win! Rematch? ♪`,
      rpsDraw: (g) => `${g} Tie! Great minds think alike ✦`,
      cdToday: (n) => `🎉 Today is ${n}!`,
      cdDays: (n, d) => `${n} ${d}d`,
      cdBday: 'Birthday',
      cdXmas: 'Christmas',
      cdNY: 'New Year',
      cdWitch: 'Halloween',
      cdMoon: 'Mid-Autumn',
      warnLabel: 'Warn',
      toastLowPct: (p) => `Quota dipped below ${p}% — pace yourself~`,
      toastCritPct: (p) => `Quota below ${p}%! Time for a little break!`,
      morningRecap: (s) => `☀️ Yesterday: ${s.sent} sent · ${s.done} done · ${s.focusMin}m focus · ${s.fed} fed! Ready today? ✦`,
      wardrobeBtn: 'Wardrobe',
      wardrobeTitle: 'Outfit Wardrobe',
      wardrobeDaily: 'Daily random',
      wardrobeImport: '+ Import .json',
      packImported: (id) => `Imported skin pack "${id}"! 🎀`,
      packImportFail: (e) => `Skin import failed (${e})`,
      themeLabel: 'Theme',
      themeNames: { lilac: 'Lilac', sakura: 'Sakura', mint: 'Mint', latte: 'Latte', obsidian: 'Obsidian' },
      recapBtn: 'Recap',
      recapDone: 'Recap poster exported! 📊',
      typingCombo: (n) => `♪ Combo ×${n}!`,
      bedtimeHint: 'Late night already~ Remember to rest your eyes soon 🌙',
      setBack: 'Back',
      hubAppearance: 'Appearance',
      hubAppearanceSub: 'Theme, season & outfit',
      hubCompanion: 'Companion',
      hubCompanionSub: 'Weather, persona & quiet',
      hubFocus: 'Focus & Alerts',
      hubFocusSub: 'Timer, warn line & care',
      hubAudio: 'Audio',
      hubAudioSub: 'Chime, SFX & ambience',
      hubSystem: 'System & Data',
      hubSystemSub: 'Language, updates & backup',
      menuBranchPlay: 'Play',
      menuBranchQuick: 'Quick Controls',
      menuBranchLook: 'Look & Scene',
      menuWardrobe: 'Open Wardrobe',
    },
    zh: {
      actorTitle: '单击查看周额度/五小时额度 · 拖拽提起 · 双击切换漫步/固定',
      hint: '✦ 点我看额度',
      dialogAria: 'Gemini娘额度看板',
      title: 'Gemini娘 · 额度',
      settingsAria: '设置',
      closeAria: '关闭',
      langLabel: '语言',
      seasonLabel: '季节地板',
      seasonAuto: '自动',
      seasonOff: '关',
      moveLabel: '移动模式',
      roam: '漫步',
      pin: '固定',
      roaming: '漫步中',
      pinned: '已固定',
      refresh: '刷新',
      floorOff: '地板关',
      seasonTip: '切换输入栏季节地板（自动 / 春 / 夏 / 秋 / 冬 / 关）',
      fiveHour: '五小时额度',
      weekly: '周额度',
      noBucket: '暂无独立额度桶',
      unusedFull: '满额未使用',
      unusedIdle: '满额 · 待消耗',
      resetSoon: '即将刷新',
      resetDH: (d, h) => `${d}d ${h}h 后刷新`,
      resetHM: (h, m) => `${h}h ${m}m 后刷新`,
      resetM: (m) => `${m}m 后刷新`,
      waitSync: '等待同步…',
      justNow: '刚刚更新',
      secAgo: (s) => `${s}s 前更新`,
      updatedAt: (hm) => `${hm} 更新`,
      loadingQuota: '正在读取五小时额度与周额度…',
      noData: '暂未获取到额度数据',
      qInit: '「哼哼~ 正在帮主人查看额度星轨✦」',
      qErr: '「呜...暂时没抓到额度星轨，点刷新再试试看喵~」',
      qEmpty: '「已连接上星轨，但当前没读到额度桶数据呢~」',
      qHigh: '「哼哼~ 额度超充足！哈基米随时满血待命✦」',
      qMid: '「状态元气满满！继续一起敲代码鸭~♪」',
      qLow: '「唔…小鱼干快见底啦，稍微省着点用嘛~」',
      qCrit: '「呜哇！要哈气了！快休息一下等额度刷新呀！」',
      soundLabel: '提示音',
      alertsLabel: '提醒',
      pomoLabel: '专注番茄',
      outfitLabel: '服饰',
      menuOutfit: '节日服饰',
      auraLabel: '额度光晕',
      on: '开',
      off: '关',
      feedBtn: '投喂',
      menuFeed: '投喂 Antigravity',
      menuPose: '换个动作',
      menuPomo: '专注番茄',
      menuSeason: '切换季节地板',
      menuHide: '隐身 1 小时',
      menuSettings: '打开设置',
      recallText: '✦ 唤回 Gemini娘',
      toastLow20: '额度低于 20% 啦，稍微省着点用哦~',
      toastLow10: '额度不足 10%！快歇口气呀！',
      toastReset: '额度满血恢复啦！继续冲鸭 ✦',
      toastBreak: (m) => `已经专注 ${m} 分钟啦，喝口水伸个懒腰吧~`,
      toastNight: '夜深啦，注意早点休息哦 ☽',
      toastFed: '啊呜好甜！好感度 +1 ♥',
      toastLvUp: (lv) => `好感度升级啦 → Lv.${lv}！♥`,
      toastSnow: '抖抖小雪人，哗啦啦下雪咯~ ❄',
      toastLantern: '樱花灯笼摇一摇，好运满满 🌸',
      toastJar: '萤火虫飞出来陪你写代码啦 ✦',
      toastTea: '喝口热腾腾的秋日暖茶吧~ ♨',
      bondChip: (lv, d) => `♥ Lv.${lv} · 第${d}天`,
      pomoMin: (m) => `${m}分`,
      qBondHi: '「陪主人写了这么久代码，最喜欢你啦 ✦」',
      qBondLv5: [
        '「Lv.5 羁绊拉满！不许偷偷换掉哈基米喵 ✦」',
        '「只要主人一敲键盘，尾巴就会自己摇起来~♪」',
        '「主人＋我＋整洁代码＝无敌组合鸭！」',
      ],
      sizeLabel: '尺寸',
      sizeS: '小',
      sizeM: '中',
      sizeL: '大',
      dimLabel: '静置淡化',
      sfxLabel: '轻音效',
      shortcutsHint: '双击：漫步 · 右键：菜单 · 拖拽：提起 · Alt+Shift+P：隐身',
      menuStar: '丢小金星',
      menuFortune: '今日运势',
      toastStar: '抓住小金星啦！好感度 +1 ♥',
      toastPatCombo: (n) => `舒服到眯眼啦~ 连摸 x${n} ♥`,
      toastPatShy: '唔哇！毛要被揉乱啦 >_<',
      toastWake: '唔姆~ 主人回来啦，继续一起写代码吗？✦',
      toastFortuneFirst: (tier) => `今日签运：${tier}（羁绊 +5）`,
      bondTitle: '羁绊与成就',
      bondStreak: (d) => `连签 ${d} 天`,
      bondNext: (cur, need) => `${cur}/${need} 经验`,
      bondMax: '满级 Lv.10',
      perkTrail: 'Lv.3 彩虹星轨',
      perkCrown: 'Lv.5 隐藏台词',
      fortuneBtn: '抽取今日运势',
      fortuneDrawn: '今日运势',
      fortuneDo: '宜',
      fortuneAvoid: '忌',
      fortuneLucky: '幸运色',
      activePool: '当前',
      etaLeft: (t) => `约还能用 ${t}`,
      etaWarn: (t) => `约 ${t} 后见底`,
      etaWkLeft: (t) => `周额度约可用 ${t}`,
      etaWkWarn: (t) => `周额度约 ${t} 后见底`,
      etaWkLow: (p) => `周额度仅剩 ${p}%`,
      pomoStart: '开始',
      pomoPause: '暂停',
      pomoReset: '重置',
      toastModelGemini: '耶~ 回来找 Gemini娘 啦！✦',
      toastModel3p: (name) => `唔…去偷看 ${name} 啦？哼~`,
      toastGenDone: '搞定啦！✦',
      toastGenStop: '先暂停啦，整理好思路再继续~',
      toastGenErr: '唔…卡住啦，再试一次吧~',
      toastFocusDone: (m) => `专注 ${m} 分钟完成！起来伸个懒腰喝口水~`,
      tabQuota: '额度',
      tabNotes: '日常',
      tabBond: (lv) => `Lv.${lv}`,
      tabSettings: '设置',
      grpAppearance: '外观与装扮',
      grpCompanion: '陪伴与专注',
      grpSystem: '声音与语言',
      menuSecPlay: '互动玩耍',
      menuSecQuick: '快捷切换',
      menuMotion: '移动模式',
      trendTrack: '记录趋势中…',
      trendSteady: '消耗平稳',
      bondDayBadge: (d) => `第 ${d} 天`,
      pomoOffAria: '关闭专注计时',
      memoTitle: '迷你便签',
      memoPlaceholder: '记一句待办…',
      memoAdd: '添加',
      memoDoneToast: '完成一条便签！好耶 +2 经验',
      bellOff: '满血提醒',
      bellOn: '已设提醒',
      birthdayLabel: '我的生日',
      updatesLabel: '检查更新',
      replayTour: '引导',
      updateAvail: (v) => `↑ 发现新版本 v${v}`,
      toastResetBell: '额度满血重置啦！回来继续冲鸭 ✦',
      toastBirthday: '生日快乐！！祝你全年零 Bug，天天开心！🎂✦',
      toastAnniv: (d) => `相伴第 ${d} 天纪念日快乐呀！♥✦`,
      toastFestXmas: '圣诞快乐！雪花和星光都送给你~ 🎄❄',
      toastFestNY: '新年快乐！祝每一次构建都一路绿灯！🎆✦',
      toastFestWitch: '万圣节快乐！不给 Antigravity 糖就捣蛋~ 🎃🍬',
      tourSkip: '跳过',
      tourSteps: [
        '点我看 5h / 周额度与专注番茄 ✦ (1/3)',
        '按住拖动可以把我提起来晃哦！(2/3)',
        '右键可投喂、丢金星、抽运势与换装~(3/3)',
      ],
      statsTitle: '今日战绩',
      statSent: '发消息',
      statDone: '已完成',
      statFocus: '专注分',
      statFed: '投喂',
      menuStarGame: '接星星 (15s)',
      gameHud: (sc, best, sec) => `⭐ ${sc}/10 · ${sec}s${best ? `（最高 ${best}）` : ''}`,
      gameOver: (sc, best, xp) => `接星星得分 ${sc}/10！最高 ${best}（+${xp} 经验）✦`,
      menuYarn: '丢毛线球',
      menuQuiet: '安静模式',
      shareCardBtn: '晒图',
      shareCardDone: '拍立得纪念卡已保存！📷',
      weatherLabel: '天气联动',
      weatherCityPh: '城市名',
      behaviorLabel: '互动风格',
      behaviorLively: '活泼',
      behaviorStill: '安静',
      quietLabel: '会议静音',
      quietToastOn: '已开启安静模式，乖乖陪你~ 🔇',
      quietToastOff: '已恢复活泼状态！✦',
      menuToy: '玩季节道具',
      toyCampfire: '烤火暖呼呼的~ 🔥',
      toyKite: '哇，风筝飞好高呀~ 🪁',
      toyPinwheel: '呼呼转起来好凉快~ 🌀',
      toyLeafpile: '哗啦啦！跳进落叶堆啦~ 🍂',
      personaLabel: '性格台词',
      personaDefault: '默认',
      personaTsundere: '傲娇',
      personaSweet: '甜系',
      personaSnarky: '毒舌',
      quotesImport: '导入',
      quotesExport: '导出',
      quotesImported: '已加载自定义台词包！✦',
      quotesInvalid: 'quotes.json 格式不正确',
      ambientLabel: '环境音',
      ambOff: '关',
      ambAuto: '自动',
      ambRain: '雨声',
      ambHearth: '炉火',
      ambPurr: '呼噜',
      careLabel: '轻关怀',
      careToast: '喝口水、远眺 20 秒放松眼睛吧~',
      careDoneBtn: '喝了！',
      careDoneToast: '乖乖补充水分啦！羁绊 +1 ♥',
      updNotesToggle: '▸ 更新亮点',
      updNotesHide: '▾ 收起',
      menuMini: '迷你态',
      miniAria: '切换迷你角标态',
      trailLabel: '输入星轨',
      ecoLabel: '省电模式',
      ecoOff: '关',
      ecoAuto: '自动',
      ecoOn: '开',
      eggWinter: '别烤太近啦，小雪人要化掉啦！💦',
      eggSpring: '哎呀，风筝擦到樱花灯笼啦~ 🌸',
      eggSummer: '呼呼~ 风车把萤火虫吹出来咯！✦',
      eggAutumn: '落叶配热茶，秋日绝配呀~ ♨',
      backupLabel: '存档备份',
      backupExp: '导出',
      backupImp: '恢复',
      backupSaved: '存档已导出！💾',
      backupRestored: '存档已恢复！✦',
      backupInvalid: '备份 JSON 格式无效',
      cardThemes: { polaroid: '白边', starlight: '星空', frost: '冰晶', sakura: '樱纸' },
      menuRps: '猜拳小游戏',
      rpsPrompt: '来猜拳呀！',
      rpsWin: (g, s) => `${g} 你赢啦！+1 经验${s >= 3 ? `（🔥连胜×${s} 奖励+2！）` : ' ♥'}`,
      rpsLose: (g) => `${g} 嘿嘿我赢啦~ 再来一局？♪`,
      rpsDraw: (g) => `${g} 平局！心有灵犀呀 ✦`,
      cdToday: (n) => `🎉 今天是${n}！`,
      cdDays: (n, d) => `距${n} ${d} 天`,
      cdBday: '生日',
      cdXmas: '圣诞',
      cdNY: '元旦',
      cdWitch: '万圣节',
      cdMoon: '中秋',
      warnLabel: '预警',
      toastLowPct: (p) => `额度低于 ${p}% 啦，稍微省着点用哦~`,
      toastCritPct: (p) => `额度不足 ${p}%！快歇口气呀！`,
      morningRecap: (s) => `☀️ 昨日战绩：发 ${s.sent} · 完成 ${s.done} · 专注 ${s.focusMin}m · 投喂 ${s.fed}，今天继续加油鸭 ✦`,
      wardrobeBtn: '衣橱',
      wardrobeTitle: '换装衣橱',
      wardrobeDaily: '每日随机',
      wardrobeImport: '+ 导入皮肤包',
      packImported: (id) => `已导入皮肤包「${id}」！🎀`,
      packImportFail: (e) => `皮肤包导入失败（${e}）`,
      themeLabel: '主题',
      themeNames: { lilac: '星轨紫', sakura: '樱粉', mint: '薄荷', latte: '拿铁', obsidian: '曜石' },
      recapBtn: '月报',
      recapDone: '陪伴月报海报已导出！📊',
      typingCombo: (n) => `♪ 连击 ×${n}!`,
      bedtimeHint: '夜深啦～记得早点休息，别太熬夜哦 🌙',
      setBack: '返回',
      hubAppearance: '外观与主题',
      hubAppearanceSub: '配色、季节、服饰与尺寸',
      hubCompanion: '互动与天气',
      hubCompanionSub: '天气联动、性格、生日与静音',
      hubFocus: '专注与提醒',
      hubFocusSub: '专注番茄、预警线与轻关怀',
      hubAudio: '声音与环境',
      hubAudioSub: '提示音、轻音效与白噪音',
      hubSystem: '系统与数据',
      hubSystemSub: '语言、检查更新与存档备份',
      menuBranchPlay: '互动玩耍',
      menuBranchQuick: '快捷开关',
      menuBranchLook: '装扮与场景',
      menuWardrobe: '打开衣橱',
    },
  };
  const detectSeason = () => {
    const m = new Date().getMonth() + 1;
    if (m >= 3 && m <= 5) return 'spring';
    if (m >= 6 && m <= 8) return 'summer';
    if (m >= 9 && m <= 11) return 'autumn';
    return 'winter';
  };
  const loadPrefs = () => {
    let savedLang = null;
    try {
      const l = localStorage.getItem(LANG_STORAGE_KEY);
      if (l === 'en' || l === 'zh') savedLang = l;
    } catch (_) {}
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        const lang = savedLang || (p.lang === 'zh' || p.lang === 'en' ? p.lang : 'en');
        return {
          pct: typeof p.pct === 'number' ? Math.max(0.06, Math.min(0.94, p.pct)) : 0.86,
          wander: typeof p.wander === 'boolean' ? p.wander : true,
          season: SEASON_ORDER.includes(p.season) ? p.season : 'auto',
          lang,
          sound: Boolean(p.sound),
          alerts: typeof p.alerts === 'boolean' ? p.alerts : true,
          pomo: POMO_ORDER.includes(p.pomo) ? p.pomo : 0,
          outfit: (OUTFIT_ORDER.includes(p.outfit) || (typeof p.outfit === 'string' && /^[a-z0-9_-]{1,24}$/.test(p.outfit))) ? p.outfit : 'auto',
          aura: typeof p.aura === 'boolean' ? p.aura : true,
          hideUntil: typeof p.hideUntil === 'number' ? p.hideUntil : 0,
          scale: SCALE_OPTIONS.includes(p.scale) ? p.scale : 1,
          dimIdle: Boolean(p.dimIdle),
          sfx: Boolean(p.sfx),
          resetBell: Boolean(p.resetBell),
          birthday: typeof p.birthday === 'string' && isValidMmDd(p.birthday) ? p.birthday : '',
          onboarded: typeof p.onboarded === 'boolean' ? p.onboarded : true,
          checkUpdates: typeof p.checkUpdates === 'boolean' ? p.checkUpdates : true,
          collapsedPools: Array.isArray(p.collapsedPools) ? p.collapsedPools.filter((x) => typeof x === 'string') : [],
          weatherEnabled: Boolean(p.weatherEnabled),
          weatherCity: typeof p.weatherCity === 'string' ? p.weatherCity.slice(0, 48) : '',
          quiet: Boolean(p.quiet),
          stillMode: Boolean(p.stillMode),
          persona: ['default', 'tsundere', 'sweet', 'snarky', 'custom'].includes(p.persona) ? p.persona : 'default',
          ambient: ['off', 'auto', 'rain', 'hearth', 'purr'].includes(p.ambient) ? p.ambient : 'off',
          careMin: [0, 45, 60].includes(p.careMin) ? p.careMin : 0,
          toyPct: typeof p.toyPct === 'number' && Number.isFinite(p.toyPct) ? Math.max(0.03, Math.min(0.88, p.toyPct)) : null,
          miniMode: Boolean(p.miniMode),
          cursorTrail: Boolean(p.cursorTrail),
          cardTheme: ['polaroid', 'starlight', 'frost', 'sakura'].includes(p.cardTheme) ? p.cardTheme : 'polaroid',
          warnPct: [15, 20, 30, 40].includes(Number(p.warnPct)) ? Number(p.warnPct) : 20,
          uiTheme: ['lilac', 'sakura', 'mint', 'latte', 'obsidian'].includes(p.uiTheme) ? p.uiTheme : 'lilac',
          randomDaily: Boolean(p.randomDaily),
          ecoMode: ['off', 'auto', 'on'].includes(p.ecoMode) ? p.ecoMode : 'auto',
        };
      }
    } catch (_) {}
    let hasBondHistory = false;
    try { hasBondHistory = Boolean(localStorage.getItem(BOND_STORAGE_KEY)); } catch (_) {}
    return { pct: 0.86, wander: true, season: 'auto', lang: savedLang || 'en', sound: false, alerts: true, pomo: 0, outfit: 'auto', aura: true, hideUntil: 0, scale: 1, dimIdle: false, sfx: false, resetBell: false, birthday: '', onboarded: hasBondHistory, checkUpdates: true, collapsedPools: [], weatherEnabled: false, weatherCity: '', quiet: false, stillMode: false, persona: 'default', ambient: 'off', careMin: 0, toyPct: null, miniMode: false, cursorTrail: false, cardTheme: 'polaroid', warnPct: 20, uiTheme: 'lilac', randomDaily: false, ecoMode: 'auto' };
  };
  let _bondNeedsDiskSave = false;
  const loadBond = () => {
    const today = localDateStr();
    const hr = new Date().getHours();
    const isNightNow = hr >= 23 || hr < 4;
    let b = null;
    try {
      const raw = localStorage.getItem(BOND_STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        const lastDay = typeof p.lastActiveDay === 'string' ? p.lastActiveDay : today;
        const gap = dateDiffDays(lastDay, today);
        let streak = typeof p.streak === 'number' && p.streak >= 1 ? p.streak : 1;
        if (gap === 1) streak += 1;
        else if (gap > 1) streak = 1;
        if (gap >= 1 || (isNightNow && !p.nightSeen)) _bondNeedsDiskSave = true;
        b = {
          firstDay: typeof p.firstDay === 'string' ? p.firstDay : today,
          xp: typeof p.xp === 'number' ? Math.max(0, p.xp) : 0,
          pats: typeof p.pats === 'number' ? p.pats : 0,
          feeds: typeof p.feeds === 'number' ? p.feeds : 0,
          checks: typeof p.checks === 'number' ? p.checks : 0,
          stars: typeof p.stars === 'number' ? p.stars : 0,
          fortunes: typeof p.fortunes === 'number' ? p.fortunes : 0,
          fortuneDay: typeof p.fortuneDay === 'string' ? p.fortuneDay : '',
          streak,
          lastActiveDay: today,
          nightSeen: Boolean(p.nightSeen) || isNightNow,
          outfitsSeen: Array.isArray(p.outfitsSeen) ? p.outfitsSeen.filter((x) => typeof x === 'string') : [],
          lastCelebratedKey: typeof p.lastCelebratedKey === 'string' ? p.lastCelebratedKey : '',
          starGameBest: typeof p.starGameBest === 'number' ? p.starGameBest : 0,
          totalSent: typeof p.totalSent === 'number' ? p.totalSent : 0,
          totalDone: typeof p.totalDone === 'number' ? p.totalDone : 0,
          totalFocusMin: typeof p.totalFocusMin === 'number' ? p.totalFocusMin : 0,
          totalFed: typeof p.totalFed === 'number' ? p.totalFed : 0,
          outfitCounts: (p.outfitCounts && typeof p.outfitCounts === 'object') ? p.outfitCounts : {},
          latestCodingHour: typeof p.latestCodingHour === 'number' ? p.latestCodingHour : -1,
          bedtimeHintDay: typeof p.bedtimeHintDay === 'string' ? p.bedtimeHintDay : '',
          dailyOutfitDay: typeof p.dailyOutfitDay === 'string' ? p.dailyOutfitDay : '',
          dailyOutfit: typeof p.dailyOutfit === 'string' ? p.dailyOutfit : '',
          morningRecapDay: typeof p.morningRecapDay === 'string' ? p.morningRecapDay : '',
        };
      }
    } catch (_) {}
    if (!b) {
      b = { firstDay: today, xp: 0, pats: 0, feeds: 0, checks: 0, stars: 0, fortunes: 0, fortuneDay: '', streak: 1, lastActiveDay: today, nightSeen: isNightNow, outfitsSeen: [], lastCelebratedKey: '', starGameBest: 0, totalSent: 0, totalDone: 0, totalFocusMin: 0, totalFed: 0, outfitCounts: {}, latestCodingHour: -1, bedtimeHintDay: '', dailyOutfitDay: '', dailyOutfit: '', morningRecapDay: '' };
    }
    try { localStorage.setItem(BOND_STORAGE_KEY, JSON.stringify(b)); } catch (_) {}
    return b;
  };
  const touchBondDay = (b) => {
    if (!b || typeof b !== 'object') return;
    const today = localDateStr();
    if (b.lastActiveDay !== today) {
      const gap = b.lastActiveDay ? dateDiffDays(b.lastActiveDay, today) : 0;
      if (gap === 1) b.streak = (Number(b.streak) || 1) + 1;
      else if (gap > 1) b.streak = 1;
      else if (!b.streak || b.streak < 1) b.streak = 1;
      b.lastActiveDay = today;
    }
  };
  const saveBond = (b) => {
    touchBondDay(b);
    try { localStorage.setItem(BOND_STORAGE_KEY, JSON.stringify(b)); } catch (_) {}
    queueDiskSave('bond', b);
  };
  const getBondLevel = (xp) => Math.min(10, 1 + Math.floor(Math.sqrt(xp / 4)));
  const getBondLevelXp = (lv) => (lv <= 1 ? 0 : (lv - 1) * (lv - 1) * 4);
  const getBondDays = (firstDay) => {
    const ms = Date.now() - Date.parse(firstDay + 'T00:00:00');
    return Number.isFinite(ms) ? Math.max(1, dateDiffDays(firstDay, localDateStr()) + 1) : 1;
  };
  const matchAutoRange = (mmdd, start, end) => {
    if (!start || !end) return false;
    return start <= end ? (mmdd >= start && mmdd <= end) : (mmdd >= start || mmdd <= end);
  };
  const detectFestivalHat = () => {
    const d = new Date();
    const m = d.getMonth() + 1;
    const day = d.getDate();
    const mmdd = `${String(m).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    for (const [id, meta] of Object.entries(CUSTOM_PACK_META)) {
      if (meta && meta.custom && Array.isArray(meta.autoDates)) {
        if (meta.autoDates.some((r) => matchAutoRange(mmdd, r?.start, r?.end))) return id;
      }
    }
    if (m === 12 && day >= 18 && day <= 27) return 'santa';
    if ((m === 1 && day >= 20) || (m === 2 && day <= 20)) return 'cny';
    if ((m === 9 && day >= 10) || (m === 10 && day <= 5)) return 'moon';
    if ((m === 10 && day >= 25) || (m === 11 && day <= 1)) return 'witch';
    return null;
  };
  const savePrefs = (p) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
      localStorage.setItem(LANG_STORAGE_KEY, p.lang || 'en');
    } catch (_) {}
    queueDiskSave('prefs', p);
    queueDiskSave('lang', p.lang || 'en');
  };

  // 自动适配 17 帧（含 8 个基础帧 + 9 个新增交互/情绪/摔落帧），并兼容旧版回退
  const F = SPRITES.frames || {};
  const pickFrame = (...names) => names.find((n) => !!F[n]) || 'idle';
  const FRAMES = {
    sitIdle: pickFrame('sit_idle', 'idle'),
    sitBlink: pickFrame('sit_blink', 'sit_idle', 'idle'),
    sitHappy: pickFrame('sit_happy', 'happy'),
    sitSleep: pickFrame('sit_sleep', 'sit_blink', 'sit_idle', 'idle'),
    sitPout: pickFrame('sit_pout', 'sit_idle', 'idle'),
    wave: pickFrame('wave', 'wave_stand', 'idle'),
    walkRight: pickFrame('walk_right', 'idle'),
    walkLeft: pickFrame('walk_left', 'idle'),
    dangle: pickFrame('dangle', 'sit_pout', 'sit_idle', 'idle'),
    fall: pickFrame('fall', 'dangle', 'sit_pout', 'sit_idle', 'idle'),
    think: pickFrame('think', 'sit_idle', 'idle'),
    nom: pickFrame('nom', 'sit_happy', 'sit_idle', 'idle'),
    stretch: pickFrame('stretch', 'sit_happy', 'sit_idle', 'idle'),
    peek: pickFrame('peek', 'sit_idle', 'idle'),
    shiver: pickFrame('shiver', 'sit_pout', 'sit_idle', 'idle'),
    pat: pickFrame('pat', 'sit_happy', 'sit_idle', 'idle'),
    dizzy: pickFrame('dizzy', 'sit_pout', 'sit_idle', 'idle'),
    typing1: pickFrame('typing_1', 'think', 'sit_idle', 'idle'),
    typing2: pickFrame('typing_2', 'typing_1', 'think', 'sit_idle', 'idle'),
    send1: pickFrame('send_1', 'wave', 'sit_happy', 'sit_idle', 'idle'),
    send2: pickFrame('send_2', 'sit_happy', 'wave', 'sit_idle', 'idle'),
    toyCampfire: pickFrame('toy_campfire', 'sit_happy', 'sit_idle', 'idle'),
    toyKite: pickFrame('toy_kite', 'wave', 'sit_happy', 'sit_idle', 'idle'),
    toyPinwheel: pickFrame('toy_pinwheel', 'sit_happy', 'sit_idle', 'idle'),
    toyLeafpile: pickFrame('toy_leafpile', 'sit_happy', 'wave', 'sit_idle', 'idle'),
  };
  const HAS_DEDICATED_SIT = Boolean(F.sit_idle);

  // 预加载全部高清 WebP 精灵，避免切帧闪烁
  Object.values(SPRITES.frames || {}).forEach((src) => {
    const img = new Image();
    img.src = src;
  });

  const PET_H = 108;
  const PET_W = Math.round((SPRITES.width / SPRITES.height) * PET_H);
  const DEFAULT_MIN_PCT = 0.60;
  const DEFAULT_MAX_PCT = 0.94;

  const STYLE_ID = 'gemini-pet-style';
  const LAYER_ID = 'gemini-pet-layer';
  document.getElementById(STYLE_ID)?.remove();
  document.getElementById(LAYER_ID)?.remove();

