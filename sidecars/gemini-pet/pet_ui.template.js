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
  let _diskHadData = false;
  try {
    const _ds = window.__geminiPetSavedState;
    if (_ds && typeof _ds === 'object' && !Array.isArray(_ds)) {
      for (const [field, lsKey] of Object.entries(DISK_KEY_MAP)) {
        if (!Object.prototype.hasOwnProperty.call(_ds, field) || _ds[field] == null) continue;
        _diskHadData = true;
        const val = field === 'lang' ? String(_ds[field]) : JSON.stringify(_ds[field]);
        localStorage.setItem(lsKey, val);
      }
    }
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
      }
    } catch (_) {}
    return { day: today, sent: 0, done: 0, focusMin: 0, fed: 0 };
  };
  const saveTodayStats = (s) => {
    try { localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(s)); } catch (_) {}
    queueDiskSave('stats', s);
  };
  const SEASON_ORDER = ['auto', 'spring', 'summer', 'autumn', 'winter', 'off'];
  const OUTFIT_ORDER = ['auto', 'default', 'santa', 'cny', 'moon', 'witch'];
  const OUTFIT_ICONS = { default: '✦', santa: '🎄', cny: '🏮', moon: '🌕', witch: '🎃' };
  const OUTFIT_PARTICLES = {
    santa: { glyphs: ['❄', '🔔', '✦', '⋆'], colors: ['#fef08a', '#f87171', '#e0f2fe', '#ffffff'] },
    cny: { glyphs: ['🏮', '✦', '💰', '⋆'], colors: ['#facc15', '#ef4444', '#fb923c', '#fde047'] },
    moon: { glyphs: ['🌕', '✦', '🌼', '⋆'], colors: ['#fef08a', '#e9d5ff', '#fcd34d', '#ffffff'] },
    witch: { glyphs: ['🦇', '🎃', '✦', '⋆'], colors: ['#a855f7', '#fb923c', '#c084fc', '#fde047'] },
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
      const pct = getWinPct(p.fiveHour) ?? getWinPct(p.weekly);
      if (pct == null || !Number.isFinite(pct)) return;
      const arr = Array.isArray(hist[p.id]) ? hist[p.id].filter((x) => x && x.t >= cutoff && typeof x.p === 'number') : [];
      const last = arr[arr.length - 1];
      if (!last || now - last.t >= 180_000 || Math.abs(last.p - pct) >= 0.4) {
        if (last && pct < last.p) {
          const drop = Math.round((last.p - pct) * 10) / 10;
          if (drop >= 0.2) {
            const dk = localDateStr();
            if (!hist._daily || typeof hist._daily !== 'object') hist._daily = {};
            hist._daily[dk] = Math.round(((hist._daily[dk] || 0) + drop) * 10) / 10;
            // keep only last 14 days
            const keys = Object.keys(hist._daily).sort();
            while (keys.length > 14) delete hist._daily[keys.shift()];
          }
        }
        arr.push({ t: now, p: Math.round(pct * 10) / 10 });
        if (arr.length > 120) arr.splice(0, arr.length - 120);
        hist[p.id] = arr;
        changed = true;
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
  const estimateBurnEta = (points, win) => {
    const winPct = getWinPct(win);
    if (!Array.isArray(points) || points.length < 2 || winPct == null) return null;
    const cur = points[points.length - 1];
    const now = cur.t;
    let start = null;
    for (let i = points.length - 2; i >= 0; i--) {
      const pt = points[i];
      if (now - pt.t > 9_000_000) break;
      if (pt.p + 1.5 < cur.p) break;
      if (pt.p > cur.p) start = pt;
    }
    if (!start) return null;
    const drop = start.p - cur.p;
    const dtHours = (cur.t - start.t) / 3_600_000;
    if (drop < 1.2 || dtHours < 0.03) return null;
    const rate = drop / dtHours;
    if (rate < 1.0) return null;
    const etaMs = (winPct / rate) * 3_600_000;
    if (!Number.isFinite(etaMs) || etaMs <= 0 || etaMs > 48 * 3_600_000) return null;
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
      shortcutsHint: 'Dbl-click: Roam · Right-click: Menu · Drag: Lift · Alt+Shift+P: Hide',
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
      personaDefault: 'Default',
      personaTsundere: 'Tsun',
      personaSweet: 'Sweet',
      personaSnarky: 'Snarky',
      quotesImport: 'Import',
      quotesExport: 'Export',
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
      eggWinter: 'Whoa! Not too close—I’m melting! 💦',
      eggSpring: 'Oops, the kite brushed the lantern~ 🌸',
      eggSummer: 'The pinwheel blew the fireflies out! ✦',
      eggAutumn: 'Cozy tea & autumn leaves~ ♨',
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
      eggWinter: '别烤太近啦，小雪人要化掉啦！💦',
      eggSpring: '哎呀，风筝擦到樱花灯笼啦~ 🌸',
      eggSummer: '呼呼~ 风车把萤火虫吹出来咯！✦',
      eggAutumn: '落叶配热茶，秋日绝配呀~ ♨',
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
          birthday: typeof p.birthday === 'string' && /^\d{2}-\d{2}$/.test(p.birthday) ? p.birthday : '',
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
        };
      }
    } catch (_) {}
    let hasBondHistory = false;
    try { hasBondHistory = Boolean(localStorage.getItem(BOND_STORAGE_KEY)); } catch (_) {}
    return { pct: 0.86, wander: true, season: 'auto', lang: savedLang || 'en', sound: false, alerts: true, pomo: 0, outfit: 'auto', aura: true, hideUntil: 0, scale: 1, dimIdle: false, sfx: false, resetBell: false, birthday: '', onboarded: hasBondHistory, checkUpdates: true, collapsedPools: [], weatherEnabled: false, weatherCity: '', quiet: false, stillMode: false, persona: 'default', ambient: 'off', careMin: 0, toyPct: null, miniMode: false, cursorTrail: false };
  };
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
        };
      }
    } catch (_) {}
    if (!b) {
      b = { firstDay: today, xp: 0, pats: 0, feeds: 0, checks: 0, stars: 0, fortunes: 0, fortuneDay: '', streak: 1, lastActiveDay: today, nightSeen: isNightNow, outfitsSeen: [], lastCelebratedKey: '', starGameBest: 0 };
    }
    try { localStorage.setItem(BOND_STORAGE_KEY, JSON.stringify(b)); } catch (_) {}
    return b;
  };
  const saveBond = (b) => {
    try { localStorage.setItem(BOND_STORAGE_KEY, JSON.stringify(b)); } catch (_) {}
    queueDiskSave('bond', b);
  };
  const getBondLevel = (xp) => Math.min(10, 1 + Math.floor(Math.sqrt(xp / 4)));
  const getBondLevelXp = (lv) => (lv <= 1 ? 0 : (lv - 1) * (lv - 1) * 4);
  const getBondDays = (firstDay) => {
    const ms = Date.now() - Date.parse(firstDay + 'T00:00:00');
    return Number.isFinite(ms) ? Math.max(1, Math.floor(ms / 86_400_000) + 1) : 1;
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

  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    #${LAYER_ID} {
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 44;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei UI", sans-serif;
      --gp-bg: rgba(252, 250, 255, 0.92);
      --gp-bg-soft: rgba(242, 236, 255, 0.78);
      --gp-border: rgba(139, 108, 224, 0.28);
      --gp-shadow: 0 14px 36px rgba(72, 48, 130, 0.16), 0 2px 8px rgba(72, 48, 130, 0.08);
      --gp-fg: #2b2144;
      --gp-muted: #6e5f8f;
      --gp-chip-bg: rgba(132, 99, 230, 0.11);
      --gp-chip-fg: #5e3fbf;
      --gp-track: rgba(124, 98, 198, 0.14);
      --gp-pet-shadow: rgba(84, 58, 150, 0.22);
      --gp-btn-hover: rgba(132, 99, 230, 0.16);
    }
    #${LAYER_ID}[data-dark="true"] {
      --gp-bg: rgba(30, 26, 46, 0.92);
      --gp-bg-soft: rgba(46, 40, 72, 0.80);
      --gp-border: rgba(182, 154, 255, 0.28);
      --gp-shadow: 0 16px 40px rgba(8, 6, 18, 0.52), 0 2px 10px rgba(10, 6, 24, 0.36);
      --gp-fg: #f3eeff;
      --gp-muted: #b6a8d9;
      --gp-chip-bg: rgba(176, 148, 255, 0.18);
      --gp-chip-fg: #d6c3ff;
      --gp-track: rgba(190, 168, 255, 0.16);
      --gp-pet-shadow: rgba(0, 0, 0, 0.44);
      --gp-btn-hover: rgba(186, 160, 255, 0.20);
    }

    /* 季节输入框外框微晕（仅通过可逆 data-gp-season 挂载，关季/清理时 100% 还原原生） */
    #antigravity\.agentSidePanelInputBox[data-gp-season="winter"] {
      box-shadow: 0 3px 14px rgba(108, 165, 245, 0.14), 0 0 0 1px rgba(139, 192, 255, 0.40) !important;
      transition: box-shadow 0.3s ease !important;
    }
    #antigravity\.agentSidePanelInputBox[data-gp-season="winter"]:focus-within {
      box-shadow: 0 0 0 2px rgba(125, 196, 255, 0.36), 0 6px 24px rgba(96, 165, 250, 0.30) !important;
    }
    html[data-ag-theme-mode="dark"] #antigravity\.agentSidePanelInputBox[data-gp-season="winter"],
    body.dark #antigravity\.agentSidePanelInputBox[data-gp-season="winter"] {
      box-shadow: 0 4px 18px rgba(56, 139, 253, 0.20), 0 0 0 1px rgba(147, 197, 253, 0.32) !important;
    }
    html[data-ag-theme-mode="dark"] #antigravity\.agentSidePanelInputBox[data-gp-season="winter"]:focus-within,
    body.dark #antigravity\.agentSidePanelInputBox[data-gp-season="winter"]:focus-within {
      box-shadow: 0 0 0 2px rgba(147, 197, 253, 0.38), 0 8px 28px rgba(96, 165, 250, 0.36) !important;
    }

    #antigravity\.agentSidePanelInputBox[data-gp-season="spring"] {
      box-shadow: 0 4px 16px rgba(244, 114, 182, 0.13), 0 0 0 1px rgba(249, 168, 212, 0.44) !important;
      transition: box-shadow 0.35s ease !important;
    }
    #antigravity\.agentSidePanelInputBox[data-gp-season="spring"]:focus-within {
      box-shadow: 0 6px 22px rgba(244, 114, 182, 0.22), 0 0 0 1.25px rgba(244, 114, 182, 0.56) !important;
    }

    #antigravity\.agentSidePanelInputBox[data-gp-season="summer"] {
      box-shadow: 0 4px 16px rgba(52, 211, 153, 0.13), 0 0 0 1px rgba(110, 231, 183, 0.45) !important;
      transition: box-shadow 0.35s ease !important;
    }
    #antigravity\.agentSidePanelInputBox[data-gp-season="summer"]:focus-within {
      box-shadow: 0 6px 22px rgba(52, 211, 153, 0.22), 0 0 0 1.25px rgba(52, 211, 153, 0.56) !important;
    }

    #antigravity\.agentSidePanelInputBox[data-gp-season="autumn"] {
      box-shadow: 0 4px 16px rgba(245, 158, 11, 0.14), 0 0 0 1px rgba(251, 191, 36, 0.46) !important;
      transition: box-shadow 0.35s ease !important;
    }
    #antigravity\.agentSidePanelInputBox[data-gp-season="autumn"]:focus-within {
      box-shadow: 0 6px 22px rgba(234, 88, 12, 0.20), 0 0 0 1.25px rgba(245, 158, 11, 0.58) !important;
    }
    /* 额度偏低 (<15%) 柔暖珊瑚提示光晕（可关闭） */
    #antigravity\.agentSidePanelInputBox[data-gp-low="1"] {
      box-shadow: 0 0 0 1.2px rgba(251, 113, 133, 0.48), 0 4px 18px rgba(244, 63, 94, 0.16) !important;
    }
    #antigravity\.agentSidePanelInputBox[data-gp-low="1"]:focus-within {
      box-shadow: 0 0 0 2px rgba(251, 113, 133, 0.52), 0 6px 22px rgba(244, 63, 94, 0.22) !important;
    }

    /* 贴合输入框圆角的季节装饰覆层（内含霜花/冰棱/角饰 + 框内飘落融化粒子） */
    #gemini-pet-frame {
      position: fixed;
      left: 0;
      top: 0;
      width: 0;
      height: 0;
      z-index: 1;
      border-radius: 13px;
      overflow: hidden;
      pointer-events: none;
      opacity: 0;
      transition: opacity 0.26s ease, box-shadow 0.35s ease;
    }
    #gemini-pet-frame[data-season="winter"] {
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.92),
        inset 0 0 16px rgba(147, 197, 253, 0.20),
        inset 0 2px 10px rgba(186, 230, 253, 0.24);
    }
    #${LAYER_ID}[data-dark="true"] #gemini-pet-frame[data-season="winter"] {
      box-shadow:
        inset 0 1px 0 rgba(224, 242, 254, 0.34),
        inset 0 0 18px rgba(96, 165, 250, 0.16),
        inset 0 2px 10px rgba(147, 197, 253, 0.14);
    }
    #gemini-pet-frame[data-season="winter"].gp-focused {
      animation: gp-frost-breath 3.8s ease-in-out infinite;
    }
    @keyframes gp-frost-breath {
      0%, 100% {
        box-shadow:
          inset 0 1px 0 rgba(255, 255, 255, 0.96),
          inset 0 0 0 1px rgba(125, 196, 255, 0.46),
          inset 0 0 18px rgba(125, 211, 252, 0.28),
          inset 0 2px 12px rgba(167, 139, 250, 0.20);
      }
      50% {
        box-shadow:
          inset 0 1px 0 rgba(255, 255, 255, 1),
          inset 0 0 0 1.2px rgba(96, 178, 255, 0.66),
          inset 0 0 26px rgba(125, 211, 252, 0.42),
          inset 0 2px 16px rgba(196, 181, 253, 0.30);
      }
    }
    #${LAYER_ID}[data-dark="true"] #gemini-pet-frame[data-season="winter"].gp-focused {
      animation: gp-frost-breath-dark 3.8s ease-in-out infinite;
    }
    @keyframes gp-frost-breath-dark {
      0%, 100% {
        box-shadow:
          inset 0 1px 0 rgba(224, 242, 254, 0.36),
          inset 0 0 18px rgba(96, 165, 250, 0.18);
      }
      50% {
        box-shadow:
          inset 0 1px 0 rgba(224, 242, 254, 0.56),
          inset 0 0 26px rgba(147, 197, 253, 0.30);
      }
    }

    #gemini-pet-frame[data-season="spring"] {
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.88),
        inset 0 0 14px rgba(249, 168, 212, 0.16);
    }
    #${LAYER_ID}[data-dark="true"] #gemini-pet-frame[data-season="spring"] {
      box-shadow:
        inset 0 1px 0 rgba(251, 207, 232, 0.24),
        inset 0 0 16px rgba(244, 114, 182, 0.13);
    }
    #gemini-pet-frame[data-season="spring"].gp-focused {
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.94),
        inset 0 0 20px rgba(244, 114, 182, 0.24);
    }

    #gemini-pet-frame[data-season="summer"] {
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.85),
        inset 0 0 14px rgba(110, 231, 183, 0.16);
    }
    #${LAYER_ID}[data-dark="true"] #gemini-pet-frame[data-season="summer"] {
      box-shadow:
        inset 0 1px 0 rgba(167, 243, 208, 0.24),
        inset 0 0 16px rgba(52, 211, 153, 0.14);
    }
    #gemini-pet-frame[data-season="summer"].gp-focused {
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.92),
        inset 0 0 20px rgba(52, 211, 153, 0.23);
    }

    #gemini-pet-frame[data-season="autumn"] {
      box-shadow:
        inset 0 1px 0 rgba(255, 251, 235, 0.90),
        inset 0 0 14px rgba(251, 191, 36, 0.16);
    }
    #${LAYER_ID}[data-dark="true"] #gemini-pet-frame[data-season="autumn"] {
      box-shadow:
        inset 0 1px 0 rgba(253, 230, 138, 0.22),
        inset 0 0 16px rgba(245, 158, 11, 0.14);
    }
    #gemini-pet-frame[data-season="autumn"].gp-focused {
      box-shadow:
        inset 0 1px 0 rgba(255, 251, 235, 0.95),
        inset 0 0 20px rgba(245, 158, 11, 0.24);
    }

    #gemini-pet-frame-art,
    #gemini-pet-in-particles {
      position: absolute;
      inset: 0;
      pointer-events: none;
    }
    #gemini-pet-frame-art svg {
      display: block;
      width: 100%;
      height: 100%;
    }
    .gp-twinkle {
      animation: gp-crystal-twinkle 3.2s ease-in-out infinite;
    }
    .gp-twinkle-b {
      animation: gp-crystal-twinkle 4.1s ease-in-out 1.4s infinite;
    }
    @keyframes gp-crystal-twinkle {
      0%, 100% { opacity: 0.35; }
      50% { opacity: 0.95; }
    }

    /* 飘入输入框内部并柔和融化/消散的季节粒子 */
    .gp-inbox-flake {
      position: absolute;
      top: -6px;
      pointer-events: none;
      line-height: 1;
      will-change: transform, opacity;
      animation: gp-inbox-melt var(--dur, 4.4s) cubic-bezier(0.32, 0.08, 0.45, 1) forwards;
    }
    @keyframes gp-inbox-melt {
      0% {
        opacity: 0;
        transform: translate(0, 0) rotate(0deg) scale(0.75);
      }
      14% {
        opacity: var(--max-op, 0.68);
      }
      68% {
        opacity: var(--max-op, 0.62);
        transform: translate(calc(var(--sway, 16px) * 0.72), calc(var(--drop, 64px) * 0.78)) rotate(calc(var(--rot, 120deg) * 0.8)) scale(0.96);
      }
      84% {
        opacity: calc(var(--max-op, 0.62) * 0.75);
        transform: translate(var(--sway, 16px), var(--drop, 64px)) rotate(var(--rot, 120deg)) scale(1.12, 0.72);
      }
      100% {
        opacity: 0;
        transform: translate(var(--sway, 16px), calc(var(--drop, 64px) + 3px)) rotate(var(--rot, 120deg)) scale(1.38, 0.28);
      }
    }
    .gp-inbox-firefly {
      position: absolute;
      pointer-events: none;
      width: 5px;
      height: 5px;
      border-radius: 50%;
      will-change: transform, opacity;
      animation: gp-firefly-drift var(--dur, 4.2s) ease-in-out forwards;
    }
    @keyframes gp-firefly-drift {
      0% { opacity: 0; transform: translate(0, 0) scale(0.5); }
      25% { opacity: 0.78; transform: translate(calc(var(--sway, 18px) * 0.4), -10px) scale(1.1); }
      65% { opacity: 0.42; transform: translate(calc(var(--sway, 18px) * 0.85), -20px) scale(0.85); }
      100% { opacity: 0; transform: translate(var(--sway, 18px), -28px) scale(0.4); }
    }

    #gemini-pet-floor {
      position: fixed;
      left: 0;
      top: 0;
      width: 0;
      height: 36px;
      z-index: 3;
      pointer-events: none;
      overflow: visible;
      transition: opacity 0.25s ease;
    }
    #gemini-pet-floor svg {
      display: block;
      width: 100%;
      height: 100%;
      overflow: visible;
    }
    .gp-fall-particle {
      position: fixed;
      z-index: 5;
      pointer-events: none;
      line-height: 1;
      will-change: transform, opacity;
      animation: gp-season-fall var(--dur, 4.2s) ease-in-out forwards;
    }
    @keyframes gp-season-fall {
      0% { opacity: 0; transform: translate(0, 0) rotate(0deg) scale(0.75); }
      14% { opacity: 0.92; }
      74% { opacity: 0.86; transform: translate(calc(var(--sway, 18px) * 0.82), calc(var(--drop, 56px) * 0.76)) rotate(var(--rot, 120deg)) scale(1); }
      100% { opacity: 0; transform: translate(var(--sway, 18px), var(--drop, 56px)) rotate(calc(var(--rot, 120deg) * 1.35)) scale(0.72); }
    }

    #gemini-pet-actor {
      position: fixed;
      width: ${PET_W}px;
      height: ${PET_H}px;
      left: 0;
      top: 0;
      z-index: 4;
      pointer-events: auto;
      cursor: pointer;
      user-select: none;
      -webkit-user-select: none;
      touch-action: none;
      transform-origin: center bottom;
      will-change: transform, left, top;
      filter: drop-shadow(0 3px 6px rgba(92, 66, 160, 0.18));
      transition: opacity 0.22s ease, filter 0.2s ease;
    }
    #gemini-pet-actor:hover {
      filter: drop-shadow(0 4px 10px rgba(139, 92, 246, 0.36));
    }
    #gemini-pet-actor.gp-dragging {
      cursor: grabbing;
      filter: drop-shadow(0 14px 22px rgba(100, 68, 200, 0.30));
    }
    #gemini-pet-actor.gp-dragging #gemini-pet-rig {
      transform-origin: center 14%;
    }
    #gemini-pet-actor.gp-falling {
      filter: drop-shadow(0 10px 16px rgba(100, 68, 200, 0.24));
    }
    #gemini-pet-actor.gp-falling #gemini-pet-rig {
      transform-origin: center 48%;
    }

    #gemini-pet-shadow {
      position: absolute;
      left: 50%;
      bottom: 0;
      width: 42%;
      height: 6px;
      transform: translateX(-50%);
      border-radius: 50%;
      background: radial-gradient(ellipse at center, var(--gp-pet-shadow) 0%, transparent 72%);
      pointer-events: none;
      transition: transform 0.15s ease, opacity 0.15s ease;
    }

    #gemini-pet-rig {
      position: relative;
      width: 100%;
      height: 100%;
      transform-origin: center bottom;
      pointer-events: none;
    }

    #gemini-pet-sprite {
      position: relative;
      display: block;
      width: 100%;
      height: 100%;
      object-fit: contain;
      pointer-events: none;
      -webkit-user-drag: none;
    }

    /* 状态呼吸与活泼微动画（作用在 #gemini-pet-rig 上，帽子与头永远严丝合缝一起动！） */
    .gp-anim-idle #gemini-pet-rig {
      animation: gp-breathe 3.2s ease-in-out infinite;
    }
    .gp-anim-sit #gemini-pet-rig {
      animation: gp-sit-sway 4.4s ease-in-out infinite;
    }
    .gp-anim-sleep #gemini-pet-rig {
      animation: gp-sleep-breathe 4.0s ease-in-out infinite;
      filter: saturate(0.88) brightness(0.96);
    }
    .gp-anim-happy #gemini-pet-rig {
      animation: gp-happy-hop 0.78s cubic-bezier(0.28, 1.35, 0.48, 1) 3;
    }
    .gp-anim-hop #gemini-pet-rig {
      animation: gp-quick-hop 0.48s cubic-bezier(0.28, 1.3, 0.48, 1) 1;
    }
    .gp-anim-wave #gemini-pet-rig {
      animation: gp-wave-bob 1.25s ease-in-out 3;
    }
    .gp-anim-worry #gemini-pet-rig,
    .gp-anim-low #gemini-pet-rig {
      animation: gp-worry-wobble 2.3s ease-in-out infinite;
    }
    .gp-anim-land #gemini-pet-rig {
      animation: gp-land-squash 0.68s cubic-bezier(0.22, 1.32, 0.36, 1) 1;
    }
    .gp-anim-land-soft #gemini-pet-rig {
      animation: gp-land-soft 0.42s cubic-bezier(0.22, 1.25, 0.36, 1) 1;
    }
    .gp-anim-land-big #gemini-pet-rig {
      animation: gp-land-big 0.82s cubic-bezier(0.22, 1.38, 0.36, 1) 1;
    }
    @keyframes gp-land-soft {
      0% { transform: translateY(0) scale(1.045, 0.955); }
      45% { transform: translateY(-2.5px) scale(0.985, 1.018); }
      100% { transform: translateY(0) scale(1, 1); }
    }
    @keyframes gp-land-big {
      0% { transform: translateY(0) scale(1.13, 0.86); }
      24% { transform: translateY(-9px) scale(0.945, 1.06); }
      48% { transform: translateY(1.5px) scale(1.06, 0.94); }
      72% { transform: translateY(-3px) scale(0.982, 1.02); }
      100% { transform: translateY(0) scale(1, 1); }
    }
    /* AI 生成思考时的轻柔环绕星芒光晕 */
    .gp-think-halo {
      position: absolute;
      left: 50%;
      top: 12px;
      width: 58px;
      height: 18px;
      margin-left: -29px;
      border-radius: 50%;
      pointer-events: none;
      opacity: 0;
      transition: opacity 0.35s ease;
    }
    .gp-think-halo::before,
    .gp-think-halo::after {
      content: '✦';
      position: absolute;
      font-size: 10px;
      line-height: 1;
      text-shadow: 0 0 6px currentColor;
    }
    .gp-think-halo::before {
      color: #c084fc;
      left: -2px;
      top: 2px;
      animation: gp-halo-orbit-a 2.8s ease-in-out infinite;
    }
    .gp-think-halo::after {
      color: #60a5fa;
      right: -2px;
      top: 4px;
      animation: gp-halo-orbit-b 2.8s ease-in-out infinite;
    }
    #gemini-pet-actor.gp-is-gen-think .gp-think-halo {
      opacity: 0.92;
    }
    @keyframes gp-halo-orbit-a {
      0%, 100% { transform: translate(0, 0) scale(0.85); opacity: 0.55; }
      50% { transform: translate(58px, -5px) scale(1.12); opacity: 1; }
    }
    @keyframes gp-halo-orbit-b {
      0%, 100% { transform: translate(0, 0) scale(0.85); opacity: 0.5; }
      50% { transform: translate(-58px, -4px) scale(1.1); opacity: 0.95; }
    }
    /* 冬天呼出的柔和白气雾团 */
    .gp-breath-puff {
      position: fixed;
      width: 16px;
      height: 11px;
      border-radius: 50%;
      pointer-events: none;
      background: radial-gradient(ellipse at center, rgba(255, 255, 255, 0.92) 0%, rgba(186, 230, 253, 0.65) 55%, rgba(147, 197, 253, 0) 100%);
      box-shadow: 0 0 6px rgba(147, 197, 253, 0.45);
      filter: blur(0.6px);
      animation: gp-breath-rise 1.7s ease-out forwards;
      z-index: 45;
    }
    @keyframes gp-breath-rise {
      0% { opacity: 0; transform: translate(0, 0) scale(0.45); }
      22% { opacity: 0.85; transform: translate(4px, -4px) scale(0.85); }
      100% { opacity: 0; transform: translate(16px, -22px) scale(1.9); }
    }
    @media (prefers-reduced-motion: reduce) {
      .gp-think-halo,
      .gp-breath-puff { display: none !important; }
    }
    .gp-anim-think #gemini-pet-rig {
      animation: gp-think-tilt 3.0s ease-in-out infinite;
    }
    .gp-anim-nom #gemini-pet-rig {
      animation: gp-nom-chomp 0.72s ease-in-out infinite;
    }
    .gp-anim-stretch #gemini-pet-rig {
      animation: gp-stretch-up 2.6s ease-in-out 1;
    }
    .gp-anim-shiver #gemini-pet-rig {
      animation: gp-shiver-shake 0.38s linear infinite;
    }
    .gp-anim-pat #gemini-pet-rig {
      animation: gp-pat-nuzzle 1.15s ease-in-out infinite;
    }
    .gp-anim-dizzy #gemini-pet-rig {
      animation: gp-dizzy-wobble 1.35s ease-in-out infinite;
    }
    .gp-anim-peek #gemini-pet-rig {
      animation: gp-peek-bob 2.2s ease-in-out infinite;
    }
    .gp-anim-typing #gemini-pet-rig {
      animation: gp-typing-tap 0.44s ease-in-out infinite;
    }
    .gp-anim-send #gemini-pet-rig {
      animation: gp-send-toss 0.52s cubic-bezier(0.22, 1.35, 0.36, 1) 1;
    }
    @keyframes gp-typing-tap {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-1.2px); }
    }
    @keyframes gp-send-toss {
      0% { transform: translateY(0) scale(1.03, 0.96); }
      42% { transform: translateY(-7px) scale(0.97, 1.04) rotate(2.2deg); }
      100% { transform: translateY(0) scale(1, 1) rotate(0deg); }
    }
    @keyframes gp-think-tilt {
      0%, 100% { transform: translateY(0) rotate(-1.6deg) scale(1, 1); }
      50% { transform: translateY(-1.8px) rotate(1.8deg) scale(0.994, 1.014); }
    }
    @keyframes gp-nom-chomp {
      0%, 100% { transform: translateY(0) scale(1, 1); }
      35% { transform: translateY(1.4px) scale(1.032, 0.968); }
      68% { transform: translateY(-1.1px) scale(0.985, 1.018); }
    }
    @keyframes gp-stretch-up {
      0% { transform: translateY(0) scale(1.015, 0.98); }
      35% { transform: translateY(-4.5px) scale(0.975, 1.04); }
      68% { transform: translateY(-2.5px) scale(0.986, 1.025); }
      100% { transform: translateY(0) scale(1, 1); }
    }
    @keyframes gp-shiver-shake {
      0%, 100% { transform: translateX(0) translateY(0); }
      25% { transform: translateX(-1.3px) translateY(0.4px); }
      50% { transform: translateX(1.3px) translateY(-0.3px); }
      75% { transform: translateX(-0.9px) translateY(0.3px); }
    }
    @keyframes gp-pat-nuzzle {
      0%, 100% { transform: translateY(0) rotate(-1.8deg) scale(1.01, 0.99); }
      50% { transform: translateY(-1px) rotate(2.4deg) scale(1.018, 0.984); }
    }
    @keyframes gp-dizzy-wobble {
      0%, 100% { transform: translateX(-1.6px) rotate(-3.2deg); }
      50% { transform: translateX(1.6px) rotate(3.2deg); }
    }
    @keyframes gp-peek-bob {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-2.6px); }
    }
    @keyframes gp-land-squash {
      0% { transform: translateY(0) scale(1.09, 0.90); }
      30% { transform: translateY(-6px) scale(0.965, 1.04); }
      56% { transform: translateY(1px) scale(1.04, 0.96); }
      78% { transform: translateY(-2px) scale(0.99, 1.015); }
      100% { transform: translateY(0) scale(1, 1); }
    }

    @keyframes gp-breathe {
      0%, 100% { transform: translateY(0) scale(1, 1) rotate(0deg); }
      35% { transform: translateY(-1.5px) scale(0.99, 1.028) rotate(0.9deg); }
      70% { transform: translateY(-0.5px) scale(1.01, 0.992) rotate(-1.0deg); }
    }
    @keyframes gp-sit-sway {
      0%, 100% { transform: translateY(0) rotate(0deg) scale(1, 1); }
      28% { transform: translateY(-0.6px) rotate(-1.4deg) scale(0.992, 1.018); }
      56% { transform: translateY(0.5px) rotate(1.6deg) scale(1.01, 0.988); }
      82% { transform: translateY(-0.4px) rotate(0.6deg) scale(0.996, 1.012); }
    }
    @keyframes gp-wave-bob {
      0%, 100% { transform: translateY(0) rotate(0deg); }
      25% { transform: translateY(-3px) rotate(-2.5deg) scale(0.985, 1.02); }
      65% { transform: translateY(-2px) rotate(2.5deg) scale(0.99, 1.015); }
    }
    @keyframes gp-sleep-breathe {
      0%, 100% { transform: translateY(2px) scale(1.03, 0.95) rotate(-1.5deg); }
      50% { transform: translateY(3px) scale(1.06, 0.91) rotate(-2.5deg); }
    }
    @keyframes gp-happy-hop {
      0% { transform: translateY(0) scale(1, 1); }
      20% { transform: translateY(2px) scale(1.08, 0.90); }
      52% { transform: translateY(-13px) scale(0.94, 1.08) rotate(3deg); }
      82% { transform: translateY(1px) scale(1.05, 0.94) rotate(-2deg); }
      100% { transform: translateY(0) scale(1, 1) rotate(0deg); }
    }
    @keyframes gp-quick-hop {
      0% { transform: translateY(0) scale(1, 1); }
      30% { transform: translateY(-7px) scale(0.96, 1.05); }
      100% { transform: translateY(0) scale(1, 1); }
    }
    @keyframes gp-worry-wobble {
      0%, 100% { transform: translateY(0) rotate(-1.5deg); }
      50% { transform: translateY(1px) rotate(1.5deg); }
    }

    /* 悬停轻量提示 */
    #gemini-pet-hint {
      position: absolute;
      left: 50%;
      top: -22px;
      z-index: 5;
      transform: translateX(-50%) translateY(4px);
      white-space: nowrap;
      padding: 2px 8px;
      border-radius: 999px;
      font-size: 10.5px;
      font-weight: 600;
      letter-spacing: 0.01em;
      color: var(--gp-chip-fg);
      background: var(--gp-bg);
      border: 1px solid var(--gp-border);
      box-shadow: 0 4px 12px rgba(90, 62, 165, 0.14);
      backdrop-filter: blur(10px);
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.18s ease, transform 0.18s ease;
    }
    #gemini-pet-actor:hover #gemini-pet-hint {
      opacity: 1;
      transform: translateX(-50%) translateY(0);
    }
    #gemini-pet-actor.gp-bubble-open #gemini-pet-hint,
    #gemini-pet-actor.gp-dragging #gemini-pet-hint {
      opacity: 0 !important;
    }

    /* 低额度小角标 */
    #gemini-pet-badge {
      position: absolute;
      right: 16px;
      top: 8px;
      z-index: 4;
      height: 16px;
      padding: 0 5px;
      border-radius: 999px;
      display: none;
      align-items: center;
      justify-content: center;
      font-size: 9.5px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      letter-spacing: -0.02em;
      color: #fff;
      background: linear-gradient(135deg, #f59e0b, #f43f5e);
      border: 1.5px solid rgba(255, 255, 255, 0.92);
      box-shadow: 0 2px 7px rgba(244, 63, 94, 0.34);
      pointer-events: none;
      animation: gp-badge-pulse 2.2s ease-in-out infinite;
    }
    #${LAYER_ID}[data-dark="true"] #gemini-pet-badge {
      border-color: rgba(30, 26, 46, 0.92);
    }
    @keyframes gp-badge-pulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.12); }
    }

    /* 飘浮星尘 / Zzz 粒子 */
    .gp-particle {
      position: fixed;
      pointer-events: none;
      font-weight: 700;
      line-height: 1;
      will-change: transform, opacity;
      animation: gp-float-up var(--dur, 1s) ease-out forwards;
      text-shadow: 0 1px 4px rgba(120, 80, 220, 0.25);
    }
    @keyframes gp-float-up {
      0% { opacity: 0; transform: translate(0, 0) scale(0.5) rotate(0deg); }
      18% { opacity: 1; transform: translate(calc(var(--dx, 0px) * 0.25), -8px) scale(1.08) rotate(12deg); }
      100% { opacity: 0; transform: translate(var(--dx, 0px), var(--dy, -32px)) scale(0.65) rotate(var(--rot, 28deg)); }
    }

    /* 额度对话气泡 */
    #${LAYER_ID} #gemini-pet-bubble {
      position: fixed;
      z-index: 6;
      width: 314px;
      padding: 12px 13px 10px;
      border-radius: 16px;
      color: var(--gp-fg) !important;
      background: var(--gp-bg) !important;
      border: 1px solid var(--gp-border) !important;
      box-shadow: var(--gp-shadow);
      backdrop-filter: blur(20px) saturate(145%);
      -webkit-backdrop-filter: blur(20px) saturate(145%);
      pointer-events: none;
      opacity: 0;
      transform: translateY(8px) scale(0.95);
      transform-origin: bottom right;
      transition: opacity 0.18s ease, transform 0.22s cubic-bezier(0.22, 1.25, 0.36, 1);
      box-sizing: border-box;
    }
    #${LAYER_ID} #gemini-pet-bubble.gp-open {
      pointer-events: auto;
      opacity: 1;
      transform: translateY(0) scale(1);
    }
    #gemini-pet-bubble::after {
      content: "";
      position: absolute;
      bottom: -6px;
      left: var(--gp-tail-x, 220px);
      width: 11px;
      height: 11px;
      transform: translateX(-50%) rotate(45deg);
      background: var(--gp-bg);
      border-right: 1px solid var(--gp-border);
      border-bottom: 1px solid var(--gp-border);
    }

    .gp-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 8px;
    }
    #${LAYER_ID} .gp-tabs {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 2.5px;
      padding: 3px;
      border-radius: 10px;
      background: var(--gp-track) !important;
      margin-bottom: 9px;
    }
    #${LAYER_ID} .gp-tab {
      border: 1px solid transparent;
      border-radius: 7.5px;
      background: transparent !important;
      color: var(--gp-muted) !important;
      font-family: inherit;
      font-size: 10.5px;
      font-weight: 600;
      padding: 4.5px 3px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 3px;
      transition: background 0.15s, color 0.15s, box-shadow 0.15s, border-color 0.15s;
      white-space: nowrap;
    }
    #${LAYER_ID} .gp-tab:hover { color: var(--gp-fg) !important; }
    #${LAYER_ID} .gp-tab.is-active {
      background: var(--gp-bg) !important;
      color: var(--gp-chip-fg) !important;
      border-color: rgba(139, 108, 224, 0.22);
      box-shadow: 0 2px 6px rgba(72, 48, 130, 0.14);
    }
    #${LAYER_ID}[data-dark="true"] .gp-tab.is-active {
      background: rgba(139, 92, 246, 0.34) !important;
      color: #f5f3ff !important;
      border-color: rgba(196, 181, 253, 0.34);
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.28);
    }
    .gp-tab-heart { color: #ec4899; font-size: 10px; }
    .gp-tab-pane { display: none; }
    .gp-tab-pane.is-active { display: block; }
    .gp-title-wrap {
      display: flex;
      align-items: center;
      gap: 6px;
      min-width: 0;
    }
    .gp-star-icon {
      width: 16px;
      height: 16px;
      flex: 0 0 auto;
    }
    .gp-title {
      font-size: 12.5px;
      font-weight: 700;
      letter-spacing: 0.01em;
      background: linear-gradient(90deg, #5e60ce, #9b5de5, #f15bb5);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
      white-space: nowrap;
    }
    #${LAYER_ID}[data-dark="true"] .gp-title {
      background: linear-gradient(90deg, #9bb1ff, #c79bff, #ff99d6);
      -webkit-background-clip: text;
      background-clip: text;
    }
    .gp-plan {
      font-size: 9.5px;
      font-weight: 600;
      padding: 1.5px 6px;
      border-radius: 999px;
      color: var(--gp-chip-fg);
      background: var(--gp-chip-bg);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 110px;
    }
    .gp-close {
      width: 20px;
      height: 20px;
      border: none;
      border-radius: 6px;
      background: transparent;
      color: var(--gp-muted);
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 14px;
      line-height: 1;
      padding: 0;
      transition: background 0.14s, color 0.14s;
    }
    .gp-close:hover {
      background: var(--gp-btn-hover);
      color: var(--gp-fg);
    }

    .gp-quote {
      font-size: 11.5px;
      line-height: 1.4;
      color: var(--gp-muted);
      background: var(--gp-bg-soft);
      border-radius: 10px;
      padding: 6px 9px;
      margin-bottom: 10px;
    }

    .gp-pool {
      padding: 7px 9px;
      border-radius: 11px;
      background: var(--gp-bg-soft);
      margin-bottom: 7px;
      border: 1px solid rgba(139, 108, 224, 0.14);
      transition: border-color 0.2s, box-shadow 0.2s;
    }
    .gp-pool.is-active-pool {
      border-color: rgba(168, 85, 247, 0.48);
      box-shadow: 0 0 0 1px rgba(168, 85, 247, 0.14), 0 4px 12px rgba(139, 92, 246, 0.12);
    }
    .gp-pool.is-active-pool.is-3p {
      border-color: rgba(59, 130, 246, 0.48);
      box-shadow: 0 0 0 1px rgba(59, 130, 246, 0.14), 0 4px 12px rgba(59, 130, 246, 0.12);
    }
    .gp-active-pill {
      font-size: 8.5px;
      font-weight: 800;
      letter-spacing: 0.04em;
      padding: 1px 5px;
      border-radius: 999px;
      background: rgba(168, 85, 247, 0.15);
      color: var(--gp-chip-fg);
      margin-left: 5px;
    }
    .gp-pool.is-3p .gp-active-pill {
      background: rgba(59, 130, 246, 0.15);
      color: #2563eb;
    }
    #${LAYER_ID}[data-dark="true"] .gp-pool.is-3p .gp-active-pill { color: #93c5fd; }
    .gp-trend-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      margin-top: 5px;
      padding-top: 4px;
      border-top: 1px dashed rgba(139, 108, 224, 0.16);
      font-size: 9.5px;
      color: var(--gp-muted);
    }
    .gp-spark { display: block; flex: 0 0 auto; overflow: visible; }
    .gp-eta { font-size: 9.5px; font-weight: 600; white-space: nowrap; }
    .gp-eta.is-warn { color: #e11d48; }
    #${LAYER_ID}[data-dark="true"] .gp-eta.is-warn { color: #fb7185; }
    .gp-pomo-chip {
      font-size: 9.5px;
      font-weight: 700;
      padding: 1.5px 6.5px;
      border-radius: 999px;
      background: rgba(249, 115, 22, 0.12);
      color: #c2410c;
      border: 1px solid rgba(249, 115, 22, 0.28);
      white-space: nowrap;
      cursor: pointer;
      font-family: inherit;
      font-variant-numeric: tabular-nums;
      display: none;
    }
    .gp-pomo-chip.is-visible { display: inline-flex; align-items: center; gap: 3px; }
    .gp-pomo-chip.is-paused { opacity: 0.68; }
    #${LAYER_ID}[data-dark="true"] .gp-pomo-chip {
      background: rgba(251, 146, 60, 0.18);
      color: #fdba74;
      border-color: rgba(251, 146, 60, 0.34);
    }
    .gp-pomo-bar {
      display: none;
      align-items: center;
      gap: 6px;
      margin-bottom: 8px;
      padding: 5px 8px;
      border-radius: 10px;
      background: var(--gp-bg-soft);
      border: 1px solid rgba(249, 115, 22, 0.24);
      font-size: 10px;
    }
    .gp-pomo-bar.is-visible { display: flex; }
    .gp-pomo-track {
      flex: 1;
      height: 5px;
      border-radius: 999px;
      background: var(--gp-track);
      overflow: hidden;
    }
    .gp-pomo-fill {
      height: 100%;
      border-radius: 999px;
      background: linear-gradient(90deg, #fb923c, #f43f5e);
      transition: width 0.4s linear;
    }
    .gp-pomo-time { font-weight: 700; font-variant-numeric: tabular-nums; color: var(--gp-fg); }
    #${LAYER_ID} .gp-pomo-mini-btn {
      border: none;
      border-radius: 6px;
      padding: 2px 6px;
      font-size: 9.5px;
      font-weight: 600;
      font-family: inherit;
      cursor: pointer;
      background: var(--gp-chip-bg) !important;
      color: var(--gp-chip-fg) !important;
    }
    #${LAYER_ID} .gp-pomo-mini-btn:hover { background: var(--gp-btn-hover) !important; }
    .gp-pool:last-of-type { margin-bottom: 0; }
    .gp-pool-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 6px;
      font-size: 11px;
      font-weight: 700;
      color: var(--gp-fg);
      cursor: pointer;
      user-select: none;
    }
    .gp-pool.is-collapsed .gp-pool-head { margin-bottom: 0; }
    .gp-pool-chevron {
      font-size: 9px;
      color: var(--gp-muted);
      margin-left: 4px;
      opacity: 0.72;
    }
    .gp-pool-summary {
      font-size: 10px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      color: var(--gp-muted);
    }
    .gp-pool-tag {
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }
    .gp-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: linear-gradient(135deg, #6366f1, #ec4899);
    }
    .gp-dot.is-3p {
      background: linear-gradient(135deg, #0ea5e9, #a855f7);
    }

    .gp-row { margin-bottom: 7px; }
    .gp-row:last-child { margin-bottom: 0; }
    .gp-row-top {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 6px;
      margin-bottom: 3.5px;
      font-size: 11px;
    }
    .gp-row-label {
      color: var(--gp-muted);
      font-weight: 600;
    }
    .gp-row-val {
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      color: var(--gp-fg);
    }
    .gp-row-reset {
      font-size: 10px;
      color: var(--gp-muted);
      margin-left: 4px;
      font-weight: 500;
    }
    .gp-bar-track {
      height: 6px;
      width: 100%;
      border-radius: 999px;
      background: var(--gp-track);
      overflow: hidden;
    }
    .gp-bar-fill {
      height: 100%;
      border-radius: 999px;
      width: 0%;
      transition: width 0.35s cubic-bezier(0.22, 1, 0.36, 1);
      background: linear-gradient(90deg, #60a5fa, #8b5cf6, #ec4899);
    }
    .gp-bar-fill.is-warn {
      background: linear-gradient(90deg, #f59e0b, #fb7185);
    }
    .gp-bar-fill.is-low {
      background: linear-gradient(90deg, #ef4444, #f43f5e);
    }

    .gp-empty {
      font-size: 11.5px;
      color: var(--gp-muted);
      text-align: center;
      padding: 10px 8px;
      line-height: 1.5;
    }

    .gp-foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      margin-top: 9px;
      padding-top: 7px;
      border-top: 1px solid var(--gp-border);
      font-size: 10px;
      color: var(--gp-muted);
    }
    .gp-actions {
      display: flex;
      align-items: center;
      gap: 4px;
    }
    #${LAYER_ID} .gp-btn {
      border: none;
      border-radius: 7px;
      padding: 3px 7px;
      font-size: 10.5px;
      font-weight: 600;
      color: var(--gp-chip-fg) !important;
      background: var(--gp-chip-bg) !important;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 3px;
      transition: background 0.14s, transform 0.12s;
    }
    #${LAYER_ID} .gp-btn:hover { background: var(--gp-btn-hover) !important; }
    .gp-btn:active { transform: scale(0.96); }
    .gp-spin { display: inline-block; }
    .gp-refreshing .gp-spin { animation: gp-rot 0.7s linear infinite; }
    @keyframes gp-rot { to { transform: rotate(360deg); } }

    .gp-head-btns {
      display: flex;
      align-items: center;
      gap: 2px;
      flex: 0 0 auto;
    }
    .gp-icon-btn {
      width: 21px;
      height: 21px;
      border: none;
      border-radius: 6px;
      background: transparent;
      color: var(--gp-muted);
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 13px;
      line-height: 1;
      padding: 0;
      transition: background 0.14s, color 0.14s, transform 0.14s;
    }
    .gp-icon-btn:hover,
    .gp-icon-btn.is-active {
      background: var(--gp-btn-hover);
      color: var(--gp-chip-fg);
    }
    .gp-settings-panel {
      display: flex;
      flex-direction: column;
      gap: 5px;
      max-height: 528px;
      overflow-y: auto;
      scrollbar-width: thin;
      padding-right: 1px;
    }
    .gp-set-group {
      display: flex;
      flex-direction: column;
      gap: 3px;
      padding: 5.5px 8.5px;
      border-radius: 10px;
      background: var(--gp-bg-soft);
      border: 1px solid rgba(139, 108, 224, 0.15);
    }
    .gp-set-group-title {
      font-size: 9.5px;
      font-weight: 700;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      color: var(--gp-chip-fg);
      opacity: 0.78;
      margin-bottom: 1px;
    }
    .gp-set-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 11px;
      color: var(--gp-fg);
      font-weight: 500;
    }
    .gp-seg {
      display: inline-flex;
      gap: 2px;
      padding: 2px;
      border-radius: 7px;
      background: var(--gp-track);
    }
    .gp-seg button {
      border: none;
      background: transparent;
      color: var(--gp-muted);
      font-family: inherit;
      font-size: 10px;
      font-weight: 600;
      padding: 2.5px 6.5px;
      border-radius: 5px;
      cursor: pointer;
      transition: background 0.14s, color 0.14s;
    }
    .gp-seg button.on {
      background: var(--gp-bg);
      color: var(--gp-chip-fg);
      box-shadow: 0 1px 3px rgba(72, 48, 130, 0.14);
    }
    #${LAYER_ID}[data-dark="true"] .gp-seg button.on {
      background: rgba(139, 92, 246, 0.38) !important;
      color: #ffffff !important;
    }

    /* 羁绊与成就面板 */
    .gp-bond-drawer {
      display: flex;
      flex-direction: column;
      gap: 8px;
      font-size: 10.5px;
      color: var(--gp-fg);
    }
    .gp-bd-hero {
      padding: 9px 10px;
      border-radius: 11px;
      background: var(--gp-bg-soft);
      border: 1px solid rgba(244, 114, 182, 0.24);
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .gp-bd-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }
    .gp-bd-lv {
      font-size: 11.5px;
      font-weight: 800;
      padding: 1.5px 8px;
      border-radius: 999px;
      background: linear-gradient(135deg, rgba(244, 114, 182, 0.2), rgba(168, 85, 247, 0.2));
      color: #db2777;
    }
    #${LAYER_ID}[data-dark="true"] .gp-bd-lv { color: #f9a8d4; }
    .gp-bd-streak {
      font-size: 10px;
      font-weight: 600;
      color: var(--gp-muted);
    }
    .gp-card-btn {
      border: 1px solid rgba(244, 114, 182, 0.36);
      background: rgba(255, 255, 255, 0.72);
      color: #db2777;
      border-radius: 999px;
      padding: 1.5px 7px;
      font-size: 9.5px;
      font-weight: 700;
      font-family: inherit;
      cursor: pointer;
      white-space: nowrap;
    }
    .gp-card-btn:hover { background: rgba(244, 114, 182, 0.16); }
    #${LAYER_ID}[data-dark="true"] .gp-card-btn {
      background: rgba(244, 114, 182, 0.18);
      color: #f9a8d4;
    }

    /* 真实天气细雨丝 & 涟漪 */
    .gp-rain-drop {
      position: fixed;
      width: 1.8px;
      height: 16px;
      border-radius: 2px;
      pointer-events: none;
      z-index: 4;
      background: linear-gradient(180deg, rgba(96, 165, 250, 0), rgba(59, 130, 246, 0.85));
      animation: gp-rain-fall 0.62s linear forwards;
    }
    @keyframes gp-rain-fall {
      0% { transform: translate(0, 0) rotate(12deg); opacity: 0.85; }
      100% { transform: translate(-18px, 86px) rotate(12deg); opacity: 0; }
    }
    .gp-rain-ripple {
      position: fixed;
      width: 12px;
      height: 4px;
      border-radius: 50%;
      border: 1px solid rgba(96, 165, 250, 0.65);
      pointer-events: none;
      z-index: 4;
      transform: translate(-50%, -50%) scale(0.3);
      animation: gp-ripple-out 0.6s ease-out forwards;
    }
    @keyframes gp-ripple-out {
      0% { transform: translate(-50%, -50%) scale(0.3); opacity: 0.85; }
      100% { transform: translate(-50%, -50%) scale(1.8); opacity: 0; }
    }

    /* 可拖拽弹跳毛线球 */
    .gp-yarn {
      position: fixed;
      width: 24px;
      height: 24px;
      transform: translate(-50%, -50%);
      z-index: 7;
      pointer-events: auto;
      cursor: grab;
      user-select: none;
      filter: drop-shadow(0 3px 6px rgba(109, 40, 217, 0.35));
    }
    .gp-yarn:active { cursor: grabbing; }
    .gp-weather-pill {
      font-size: 9px;
      font-weight: 700;
      padding: 1px 4.5px;
      border-radius: 999px;
      background: rgba(56, 189, 248, 0.14);
      color: #0284c7;
      margin-right: 2px;
      white-space: nowrap;
      display: none;
    }
    .gp-weather-pill.is-show { display: inline-block; }
    .gp-weather-pill.is-loading { opacity: 0.72; }
    .gp-weather-pill.is-err { background: rgba(244, 63, 94, 0.14); color: #e11d48; }
    #${LAYER_ID}[data-dark="true"] .gp-weather-pill { color: #7dd3fc; }
    #${LAYER_ID}[data-dark="true"] .gp-weather-pill.is-err { color: #fda4af; }

    /* 四季可互动主道具（冬·篝火 / 春·风筝 / 夏·风车 / 秋·落叶堆） */
    #gemini-pet-toy {
      position: fixed;
      width: 54px;
      height: 52px;
      z-index: 4;
      pointer-events: auto;
      cursor: grab;
      touch-action: none;
      opacity: 0;
      transition: opacity 0.25s ease, transform 0.22s ease;
      transform-origin: center bottom;
      user-select: none;
    }
    #gemini-pet-toy:hover { transform: scale(1.07); }
    #gemini-pet-toy.is-dragging { cursor: grabbing; transform: scale(1.08); }
    #gemini-pet-toy svg { width: 100%; height: 100%; overflow: visible; display: block; }
    #gemini-pet-toy .gp-flame-outer { transform-origin: 28px 39px; animation: gp-flame-dance 0.82s ease-in-out infinite alternate; }
    #gemini-pet-toy .gp-flame-mid { transform-origin: 28px 39px; animation: gp-flame-mid-dance 0.62s ease-in-out 0.14s infinite alternate; }
    #gemini-pet-toy .gp-flame-core { transform-origin: 28px 40px; animation: gp-flame-core-dance 0.48s ease-in-out 0.06s infinite alternate; }
    #gemini-pet-toy .gp-flame-wisp-a { transform-origin: 20px 26px; animation: gp-flame-wisp 1.15s ease-in-out infinite alternate; }
    #gemini-pet-toy .gp-flame-wisp-b { transform-origin: 36px 24px; animation: gp-flame-wisp 0.95s ease-in-out 0.35s infinite alternate; }
    #gemini-pet-toy.is-active .gp-flame-outer { animation: gp-flame-boost 0.32s ease-in-out infinite alternate; }
    #gemini-pet-toy.is-active .gp-flame-mid { animation: gp-flame-mid-dance 0.26s ease-in-out infinite alternate; }
    #gemini-pet-toy.is-active .gp-flame-core { animation-duration: 0.22s; }
    @keyframes gp-flame-dance {
      0% { transform: scale(0.96, 1.03) rotate(-2.4deg) skewX(-1.5deg); }
      50% { transform: scale(1.03, 0.97) rotate(1.2deg) skewX(1.2deg); }
      100% { transform: scale(0.99, 1.05) rotate(2.6deg) skewX(-0.8deg); }
    }
    @keyframes gp-flame-mid-dance {
      0% { transform: scale(1.03, 0.96) rotate(2.5deg); }
      100% { transform: scale(0.95, 1.06) rotate(-2.8deg); }
    }
    @keyframes gp-flame-core-dance {
      0% { transform: scale(0.94, 1.04); opacity: 0.92; }
      100% { transform: scale(1.06, 0.96); opacity: 1; }
    }
    @keyframes gp-flame-wisp {
      0% { transform: translate(0, 0) scale(0.85); opacity: 0.65; }
      100% { transform: translate(1.2px, -3.5px) scale(1.1); opacity: 1; }
    }
    @keyframes gp-flame-boost {
      0% { transform: scale(1.08, 1.16) rotate(-3.5deg); }
      100% { transform: scale(1.16, 1.24) rotate(3.5deg); }
    }
    #gemini-pet-toy .gp-kite-body { transform-origin: 18px 47px; animation: gp-kite-sway 3.2s ease-in-out infinite alternate; }
    #gemini-pet-toy .gp-kite-tail { transform-origin: 31px 29px; animation: gp-kite-tail-wave 1.85s ease-in-out infinite alternate; }
    #gemini-pet-toy.is-active .gp-kite-body { animation: gp-kite-fly 1.65s cubic-bezier(0.22, 1, 0.36, 1); }
    @keyframes gp-kite-sway {
      0% { transform: translate(-1.5px, 1px) rotate(-4.5deg); }
      50% { transform: translate(1.5px, -2.5px) rotate(1.5deg); }
      100% { transform: translate(3.5px, -4.5px) rotate(5.5deg); }
    }
    @keyframes gp-kite-tail-wave {
      0% { transform: rotate(-6deg) skewX(-3deg); }
      100% { transform: rotate(7deg) skewX(4deg); }
    }
    @keyframes gp-kite-fly {
      0% { transform: translate(0, 0) rotate(0deg) scale(1); }
      38% { transform: translate(7px, -19px) rotate(9deg) scale(1.08); }
      68% { transform: translate(3px, -11px) rotate(-3deg) scale(1.03); }
      100% { transform: translate(0, 0) rotate(0deg) scale(1); }
    }
    #gemini-pet-toy .gp-pw-head { transform-origin: 28px 44px; }
    #gemini-pet-toy.is-active .gp-pw-head { animation: gp-pw-breeze 0.55s ease-in-out 4; }
    #gemini-pet-toy .gp-pw-blades { transform-origin: 28px 21px; animation: gp-pw-spin 4.4s linear infinite; }
    #gemini-pet-toy.is-active .gp-pw-blades { animation-duration: 0.42s; }
    @keyframes gp-pw-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    @keyframes gp-pw-breeze {
      0%, 100% { transform: rotate(0deg); }
      35% { transform: rotate(4.2deg); }
      70% { transform: rotate(-2.4deg); }
    }
    #gemini-pet-toy .gp-leaf-mound { transform-origin: 28px 46px; }
    #gemini-pet-toy.is-active .gp-leaf-mound { animation: gp-leaf-pop 0.68s cubic-bezier(0.34, 1.56, 0.64, 1); }
    #gemini-pet-toy .gp-leaf-perk { transform-origin: 28px 34px; }
    #gemini-pet-toy.is-active .gp-leaf-perk { animation: gp-leaf-flutter 0.72s ease-out; }
    @keyframes gp-leaf-pop {
      0% { transform: scale(1, 1) translateY(0); }
      28% { transform: scale(1.18, 0.78) translateY(2px); }
      62% { transform: scale(0.93, 1.12) translateY(-3px); }
      82% { transform: scale(1.04, 0.96) translateY(0); }
      100% { transform: scale(1, 1) translateY(0); }
    }
    @keyframes gp-leaf-flutter {
      0% { transform: translateY(0) rotate(0deg); }
      45% { transform: translateY(-6px) rotate(-11deg); }
      100% { transform: translateY(0) rotate(0deg); }
    }
    .gp-toy-warmglow {
      position: fixed;
      width: 138px;
      height: 62px;
      border-radius: 50%;
      pointer-events: none;
      z-index: 3;
      background: radial-gradient(ellipse at 50% 56%, rgba(251, 146, 60, 0.25) 0%, rgba(253, 186, 116, 0.12) 44%, rgba(254, 240, 138, 0.04) 64%, transparent 78%);
      opacity: 0;
      transition: opacity 0.35s ease;
      animation: gp-glow-breathe 2.6s ease-in-out infinite alternate;
    }
    #${LAYER_ID}[data-dark="true"] .gp-toy-warmglow {
      background: radial-gradient(ellipse at 50% 56%, rgba(251, 146, 60, 0.40) 0%, rgba(245, 158, 11, 0.19) 46%, rgba(251, 191, 36, 0.06) 66%, transparent 78%);
    }
    .gp-toy-warmglow.is-show { opacity: 1; }
    @keyframes gp-glow-breathe {
      0% { transform: scale(0.96, 0.95); }
      100% { transform: scale(1.05, 1.04); }
    }

    /* 昼夜小天象叠加 */
    #gemini-pet-sky {
      position: fixed;
      width: 110px;
      height: 44px;
      pointer-events: none;
      z-index: 1;
      opacity: 0;
      transition: opacity 0.45s ease;
      overflow: visible;
    }
    #gemini-pet-sky svg { width: 100%; height: 100%; overflow: visible; }
    @keyframes gp-star-twinkle { 0%, 100% { opacity: 0.32; } 50% { opacity: 1; } }
    #gemini-pet-sky .gp-tw { animation: gp-star-twinkle 2.4s ease-in-out infinite; }
    #gemini-pet-sky .gp-tw2 { animation: gp-star-twinkle 3.2s ease-in-out 0.9s infinite; }
    @keyframes gp-cloud-drift { 0%, 100% { transform: translateX(-3px); } 50% { transform: translateX(4px); } }
    #gemini-pet-sky .gp-cloud { animation: gp-cloud-drift 7.5s ease-in-out infinite; }
    .gp-shooting-star {
      position: fixed;
      width: 44px;
      height: 1.5px;
      background: linear-gradient(90deg, rgba(254, 240, 138, 0), rgba(254, 249, 195, 0.95));
      border-radius: 2px;
      pointer-events: none;
      z-index: 2;
      transform: rotate(22deg);
      animation: gp-shoot 0.85s ease-out forwards;
    }
    @keyframes gp-shoot {
      0% { opacity: 0; transform: translate(0, 0) rotate(22deg) scaleX(0.4); }
      20% { opacity: 1; }
      100% { opacity: 0; transform: translate(78px, 32px) rotate(22deg) scaleX(1.1); }
    }

    /* 喝水/远眺提醒按钮 & 更新亮点展开 & 台词包小按钮 */
    .gp-care-btn {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      margin-left: 6px;
      padding: 1px 7px;
      border-radius: 999px;
      border: 1px solid rgba(56, 189, 248, 0.45);
      background: rgba(56, 189, 248, 0.16);
      color: #0284c7;
      font-size: 10px;
      font-weight: 700;
      cursor: pointer;
    }
    #${LAYER_ID}[data-dark="true"] .gp-care-btn { color: #7dd3fc; background: rgba(56, 189, 248, 0.22); }
    .gp-upd-wrap { display: none; flex-direction: column; gap: 3px; }
    .gp-upd-wrap.is-show { display: flex; }
    .gp-upd-row { display: flex; align-items: center; gap: 4px; }
    .gp-upd-row .gp-upd-banner { flex: 1; display: block !important; margin: 0; }
    .gp-upd-notes-btn {
      border: 1px solid var(--gp-border);
      background: var(--gp-bg-soft);
      color: var(--gp-chip-fg);
      border-radius: 7px;
      padding: 3px 6px;
      font-size: 9.5px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
    }
    .gp-upd-notes {
      display: none;
      margin: 0;
      padding: 4px 8px 4px 18px;
      border-radius: 7px;
      background: var(--gp-bg-soft);
      border: 1px solid rgba(139, 108, 224, 0.16);
      font-size: 9.5px;
      color: var(--gp-fg);
      line-height: 1.4;
    }
    .gp-upd-notes.is-open { display: block; }
    .gp-mini-link {
      border: 1px solid var(--gp-border);
      background: transparent;
      color: var(--gp-chip-fg);
      border-radius: 5px;
      padding: 1px 4.5px;
      font-size: 9px;
      font-weight: 600;
      cursor: pointer;
    }
    .gp-mini-link:hover { background: var(--gp-btn-hover); }
    #${LAYER_ID} .gp-city-input {
      width: 56px;
      border: 1px solid var(--gp-border);
      border-radius: 6px;
      background-color: #ffffff !important;
      color: #2b2144 !important;
      font-family: inherit;
      font-size: 9.5px;
      padding: 2px 5px;
      outline: none;
    }
    #${LAYER_ID}[data-dark="true"] .gp-city-input {
      background-color: rgba(18, 16, 34, 0.90) !important;
      color: #f3effc !important;
    }
    .gp-bd-xp-row {
      display: flex;
      align-items: center;
      gap: 7px;
    }
    .gp-bd-xp-track {
      flex: 1;
      height: 5px;
      border-radius: 999px;
      background: var(--gp-track);
      overflow: hidden;
    }
    .gp-bd-xp-fill {
      height: 100%;
      border-radius: 999px;
      background: linear-gradient(90deg, #f472b6, #a855f7, #60a5fa);
      transition: width 0.28s ease;
    }
    .gp-bd-xp-txt { font-size: 9.5px; color: var(--gp-muted); white-space: nowrap; }
    .gp-bd-perks {
      display: flex;
      gap: 5px;
      flex-wrap: wrap;
    }
    .gp-perk-pill {
      font-size: 9px;
      font-weight: 600;
      padding: 1.5px 6px;
      border-radius: 999px;
      background: var(--gp-track);
      color: var(--gp-muted);
      opacity: 0.65;
    }
    .gp-perk-pill.is-unlocked {
      background: linear-gradient(135deg, rgba(168,85,247,0.18), rgba(244,114,182,0.18));
      color: var(--gp-chip-fg);
      border: 1px solid rgba(168,85,247,0.28);
      opacity: 1;
    }
    .gp-ach-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 4px;
    }
    .gp-ach {
      display: flex;
      align-items: center;
      gap: 5px;
      padding: 3.5px 6px;
      border-radius: 7px;
      background: var(--gp-bg);
      border: 1px solid rgba(139, 108, 224, 0.10);
      font-size: 9.5px;
      color: var(--gp-muted);
      opacity: 0.58;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .gp-ach.is-earned {
      opacity: 1;
      color: var(--gp-fg);
      border-color: rgba(168, 85, 247, 0.26);
      font-weight: 600;
    }
    .gp-fortune-card {
      padding: 7px 8px;
      border-radius: 9px;
      background: var(--gp-bg);
      border: 1px solid var(--gp-border);
      display: flex;
      flex-direction: column;
      gap: 3px;
      font-size: 10px;
    }
    .gp-fortune-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      font-weight: 700;
    }
    .gp-fortune-tier {
      padding: 1px 6px;
      border-radius: 999px;
      font-size: 9.5px;
      background: linear-gradient(135deg, rgba(168,85,247,0.18), rgba(251,191,36,0.24));
      color: var(--gp-chip-fg);
    }
    .gp-fortune-dot {
      display: inline-block;
      width: 8px;
      height: 8px;
      border-radius: 50%;
      vertical-align: -1px;
      margin-right: 3px;
      border: 1px solid rgba(0,0,0,0.12);
    }
    .gp-fortune-btn {
      width: 100%;
      border: 1px dashed rgba(168, 85, 247, 0.42);
      border-radius: 8px;
      background: var(--gp-bg);
      color: var(--gp-chip-fg);
      font-family: inherit;
      font-size: 10.5px;
      font-weight: 600;
      padding: 5px 8px;
      cursor: pointer;
      transition: background 0.14s, transform 0.12s;
    }
    .gp-fortune-btn:hover { background: var(--gp-btn-hover); transform: translateY(-0.5px); }
    .gp-set-shortcuts {
      margin-top: 2px;
      padding-top: 5px;
      border-top: 1px dashed var(--gp-border);
      font-size: 9.5px;
      line-height: 1.35;
      color: var(--gp-muted);
      opacity: 0.85;
      text-align: center;
    }

    /* 模型切换微色温（Gemini = 星轨紫粉，Claude/GPT = 清澈蔚蓝） */
    #${LAYER_ID}[data-gp-model="3p"] #gemini-pet-bubble {
      border-color: rgba(59, 130, 246, 0.34);
      box-shadow: 0 14px 36px rgba(30, 64, 175, 0.14), 0 2px 8px rgba(30, 64, 175, 0.08);
    }
    #${LAYER_ID}[data-gp-model="3p"] #gemini-pet-frame[data-season] {
      filter: drop-shadow(0 -2px 10px rgba(59, 130, 246, 0.22));
    }
    #${LAYER_ID}[data-gp-outfit="santa"] #gemini-pet-bubble { border-color: rgba(239, 68, 68, 0.32); }
    #${LAYER_ID}[data-gp-outfit="cny"] #gemini-pet-bubble { border-color: rgba(245, 158, 11, 0.36); }
    #${LAYER_ID}[data-gp-outfit="moon"] #gemini-pet-bubble { border-color: rgba(167, 139, 250, 0.42); }
    #${LAYER_ID}[data-gp-outfit="witch"] #gemini-pet-bubble { border-color: rgba(249, 115, 22, 0.36); }

    /* 设置标签更新小红点 */
    .gp-upd-dot {
      display: none;
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #f43f5e;
      box-shadow: 0 0 6px rgba(244, 63, 94, 0.65);
    }
    .gp-upd-dot.is-show { display: inline-block; }
    .gp-upd-banner {
      display: none;
      align-items: center;
      justify-content: center;
      padding: 4px 8px;
      border-radius: 8px;
      background: rgba(244, 63, 94, 0.10);
      border: 1px solid rgba(244, 63, 94, 0.26);
      color: #e11d48;
      font-size: 10px;
      font-weight: 700;
      text-decoration: none;
      cursor: pointer;
    }
    .gp-upd-banner.is-show { display: flex; }
    #${LAYER_ID}[data-dark="true"] .gp-upd-banner { color: #fda4af; }

    /* 7日消耗柱状图 + 重置铃铛 */
    .gp-daily-card {
      margin-top: 0;
      padding: 8px 10px 9px;
      border-radius: 11px;
      background: var(--gp-bg-soft);
      border: 1px solid rgba(139, 108, 224, 0.14);
    }
    .gp-daily-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 9.5px;
      font-weight: 600;
      color: var(--gp-muted);
      margin-bottom: 5px;
    }
    .gp-daily-sum { font-variant-numeric: tabular-nums; color: var(--gp-chip-fg); font-weight: 700; }
    .gp-dbar-row {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: 4px;
      align-items: end;
      height: 30px;
    }
    .gp-dbar-col {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: flex-end;
      height: 100%;
      gap: 2px;
    }
    .gp-dbar-fill {
      width: 100%;
      max-width: 16px;
      border-radius: 3px 3px 2px 2px;
      background: rgba(139, 92, 246, 0.28);
      min-height: 2px;
    }
    .gp-dbar-col.is-today .gp-dbar-fill {
      background: linear-gradient(180deg, #f472b6, #a855f7);
    }
    .gp-dbar-lbl { font-size: 8.5px; color: var(--gp-muted); line-height: 1; }
    .gp-bell-btn {
      border: 1px solid var(--gp-border);
      background: transparent;
      color: var(--gp-muted);
      font-size: 9px;
      font-weight: 600;
      font-family: inherit;
      padding: 1px 6px;
      border-radius: 999px;
      cursor: pointer;
    }
    .gp-bell-btn.is-on {
      background: rgba(245, 158, 11, 0.16);
      border-color: rgba(245, 158, 11, 0.42);
      color: #b45309;
    }
    #${LAYER_ID}[data-dark="true"] .gp-bell-btn.is-on { color: #fcd34d; }

    /* 极简3条待办便利贴 */
    .gp-memo-card {
      margin-top: 7px;
      padding: 6px 8px;
      border-radius: 10px;
      background: var(--gp-bg-soft);
      border: 1px solid rgba(139, 108, 224, 0.14);
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .gp-memo-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 9.5px;
      font-weight: 700;
      color: var(--gp-chip-fg);
    }
    .gp-memo-item {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 10.5px;
      color: var(--gp-fg);
    }
    .gp-memo-item.is-done span { text-decoration: line-through; opacity: 0.52; }
    .gp-memo-check {
      width: 14px;
      height: 14px;
      flex: 0 0 14px;
      border-radius: 4px;
      border: 1px solid var(--gp-border);
      background: var(--gp-bg);
      color: #a855f7;
      font-size: 9.5px;
      line-height: 1;
      padding: 0;
      cursor: pointer;
    }
    .gp-memo-del {
      border: none;
      background: transparent;
      color: var(--gp-muted);
      font-size: 12px;
      padding: 0 2px;
      cursor: pointer;
      opacity: 0.65;
    }
    .gp-memo-del:hover { opacity: 1; color: #f43f5e; }
    .gp-memo-form { display: flex; gap: 4px; margin-top: 1px; }
    /* 今日战绩4格卡片（日常标签页） */
    .gp-stats-card {
      margin-top: 7px;
      padding: 7px 9px;
      border-radius: 10px;
      background: var(--gp-bg-soft);
      border: 1px solid rgba(139, 108, 224, 0.14);
    }
    .gp-stats-head {
      font-size: 9.5px;
      font-weight: 700;
      color: var(--gp-chip-fg);
      margin-bottom: 5px;
    }
    .gp-stats-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 4px;
      text-align: center;
    }
    .gp-stat-cell {
      padding: 4px 2px;
      border-radius: 7px;
      background: var(--gp-bg);
      border: 1px solid rgba(139, 108, 224, 0.10);
    }
    .gp-stat-val {
      font-size: 12px;
      font-weight: 800;
      font-variant-numeric: tabular-nums;
      color: var(--gp-fg);
      line-height: 1.2;
    }
    .gp-stat-lbl {
      font-size: 8.5px;
      color: var(--gp-muted);
      margin-top: 1px;
    }

    /* 15秒接星星小游戏 HUD & 下落金星 */
    #gemini-pet-game-hud {
      position: fixed;
      padding: 4px 10px;
      border-radius: 999px;
      background: var(--gp-bg);
      border: 1px solid rgba(251, 191, 36, 0.55);
      box-shadow: 0 6px 18px rgba(245, 158, 11, 0.22);
      color: var(--gp-fg);
      font-size: 11px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      z-index: 50;
      pointer-events: none;
      display: none;
      transform: translateX(-50%);
    }
    #gemini-pet-game-hud.gp-show { display: block; }
    .gp-game-star {
      position: fixed;
      font-size: 18px;
      line-height: 1;
      pointer-events: none;
      z-index: 47;
      transform: translate(-50%, -50%);
      filter: drop-shadow(0 0 6px rgba(251, 191, 36, 0.9));
    }

    #${LAYER_ID} .gp-memo-input {
      flex: 1;
      min-width: 0;
      border: 1px solid var(--gp-border);
      border-radius: 6px;
      background-color: #ffffff !important;
      background: #ffffff !important;
      color: #2b2144 !important;
      font-family: inherit;
      font-size: 10.5px;
      padding: 2.5px 6px;
      outline: none;
    }
    #${LAYER_ID}[data-dark="true"] .gp-memo-input,
    #${LAYER_ID}[data-dark="true"] .gp-bday-input {
      background-color: rgba(18, 16, 34, 0.90) !important;
      background: rgba(18, 16, 34, 0.90) !important;
      color: #f3effc !important;
    }
    #${LAYER_ID} .gp-memo-input:focus { border-color: #a855f7; }
    #${LAYER_ID} .gp-bday-input {
      width: 66px;
      border: 1px solid var(--gp-border);
      border-radius: 6px;
      background-color: #ffffff !important;
      background: #ffffff !important;
      color: #2b2144 !important;
      font-family: inherit;
      font-size: 10px;
      padding: 2px 5px;
      text-align: center;
      outline: none;
      transition: border-color 0.15s;
    }
    #${LAYER_ID} .gp-bday-input.is-invalid {
      border-color: #f43f5e !important;
      box-shadow: 0 0 0 1px rgba(244, 63, 94, 0.25);
    }
    .gp-tour-skip {
      margin-left: 6px;
      border: none;
      background: transparent;
      color: var(--gp-muted);
      font-size: 9.5px;
      text-decoration: underline;
      cursor: pointer;
      padding: 0;
      font-family: inherit;
    }

    /* 静置柔和半透明（鼠标悬停立刻恢复清晰） */
    #gemini-pet-actor.gp-dim-idle {
      opacity: 0.62 !important;
      transition: opacity 0.35s ease;
    }
    #gemini-pet-actor.gp-dim-idle:hover {
      opacity: 1 !important;
    }

    /* 昼夜微光氛围（叠加在季节环境上，极克制不刺眼） */
    #${LAYER_ID}[data-tod="dawn"] #gemini-pet-frame[data-season] {
      filter: drop-shadow(0 -2px 10px rgba(251, 146, 60, 0.14));
    }
    #${LAYER_ID}[data-tod="dusk"] #gemini-pet-frame[data-season] {
      filter: drop-shadow(0 -2px 12px rgba(245, 158, 11, 0.22));
    }
    #${LAYER_ID}[data-tod="night"] #gemini-pet-frame[data-season] {
      filter: drop-shadow(0 -2px 14px rgba(129, 140, 248, 0.28));
    }
    #${LAYER_ID}[data-tod="night"] #gemini-pet-prop {
      filter: drop-shadow(0 0 8px rgba(253, 224, 71, 0.45));
    }

    /* 行走小脚印（冬雪蓝印 / 秋叶褐印 / 春夏柔印） */
    .gp-footprint {
      position: fixed;
      width: 7px;
      height: 5px;
      border-radius: 50%;
      pointer-events: none;
      z-index: 4;
      transform: translate(-50%, -50%);
      animation: gp-foot-fade 4.8s ease-out forwards;
    }
    @keyframes gp-foot-fade {
      0% { opacity: 0.72; transform: translate(-50%, -50%) scale(1); }
      70% { opacity: 0.42; }
      100% { opacity: 0; transform: translate(-50%, -50%) scale(0.75); }
    }

    /* 投掷的小金星玩具 */
    .gp-treat.gp-star-toy {
      filter: drop-shadow(0 0 8px rgba(251, 191, 36, 0.85));
      animation: gp-star-drop 0.62s cubic-bezier(0.22, 1.45, 0.36, 1) forwards, gp-star-spin 1.6s linear 0.62s infinite;
    }
    @keyframes gp-star-drop {
      0% { transform: translate(-50%, -360%) scale(0.7) rotate(-140deg); opacity: 0; }
      68% { transform: translate(-50%, -92%) scale(1.18, 0.84) rotate(12deg); opacity: 1; }
      100% { transform: translate(-50%, -100%) scale(1) rotate(0deg); opacity: 1; }
    }
    @keyframes gp-star-spin {
      0%, 100% { transform: translate(-50%, -100%) rotate(-8deg) scale(1); }
      50% { transform: translate(-50%, -118%) rotate(8deg) scale(1.1); }
    }

    /* 右侧可点击季节小摆件（冬天雪人 / 春樱灯笼 / 夏萤火瓶 / 秋热茶） */
    #gemini-pet-prop {
      position: fixed;
      width: 34px;
      height: 36px;
      z-index: 5;
      pointer-events: auto;
      cursor: pointer;
      opacity: 0;
      transform-origin: center bottom;
      transition: opacity 0.24s ease, transform 0.18s ease;
      user-select: none;
      -webkit-user-select: none;
    }
    #gemini-pet-prop:hover { transform: scale(1.1); }
    #gemini-pet-prop.gp-prop-bounce { animation: gp-prop-wiggle 0.62s cubic-bezier(0.28, 1.4, 0.48, 1) 1; }
    #gemini-pet-prop.gp-prop-melt { animation: gp-prop-melt-anim 1.4s ease-in-out 1; }
    @keyframes gp-prop-melt-anim {
      0% { transform: scale(1, 1) translateY(0); opacity: 1; }
      28% { transform: scale(1.08, 0.88) translateX(-1.5px) translateY(2px); opacity: 0.92; }
      56% { transform: scale(1.12, 0.82) translateX(1.5px) translateY(3px); opacity: 0.86; }
      100% { transform: scale(1, 1) translateY(0); opacity: 1; }
    }
    /* 迷你头像角标态 */
    #gemini-pet-mini {
      position: fixed;
      z-index: 6;
      display: none;
      align-items: center;
      gap: 5px;
      padding: 3px 9px 3px 4px;
      border-radius: 999px;
      border: 1px solid rgba(139, 108, 224, 0.36);
      background: rgba(255, 252, 255, 0.90);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      color: #4c1d95;
      font-size: 10.5px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      box-shadow: 0 4px 14px rgba(91, 61, 158, 0.16);
      cursor: pointer;
      pointer-events: auto;
      user-select: none;
      transition: transform 0.18s ease, box-shadow 0.18s ease;
    }
    #gemini-pet-mini.is-show { display: inline-flex; }
    #gemini-pet-mini:hover { transform: translateY(-1px) scale(1.04); box-shadow: 0 6px 18px rgba(91, 61, 158, 0.24); }
    #gemini-pet-mini img { width: 20px; height: 20px; border-radius: 50%; object-fit: cover; object-position: center top; background: #ede9fe; }
    #${LAYER_ID}[data-dark="true"] #gemini-pet-mini {
      background: rgba(30, 26, 46, 0.90);
      border-color: rgba(167, 139, 250, 0.34);
      color: #f3effc;
    }
    /* 输入微星光拖尾粒子 */
    .gp-trail-dot {
      position: fixed;
      pointer-events: none;
      z-index: 5;
      font-size: 10px;
      line-height: 1;
      animation: gp-trail-fade 0.72s ease-out forwards;
    }
    @keyframes gp-trail-fade {
      0% { opacity: 0.92; transform: translate(-50%, -50%) scale(1.05); }
      100% { opacity: 0; transform: translate(calc(-50% + var(--tdx, 0px)), calc(-50% + var(--tdy, -14px))) scale(0.35); }
    }
    @keyframes gp-prop-wiggle {
      0%, 100% { transform: rotate(0deg) scale(1); }
      22% { transform: rotate(-11deg) scale(1.12, 0.94) translateY(-3px); }
      52% { transform: rotate(10deg) scale(0.96, 1.08) translateY(-2px); }
      78% { transform: rotate(-4deg) scale(1.03, 0.98); }
    }
    .gp-tea-steam { animation: gp-steam-up 2.2s ease-in-out infinite; transform-origin: center bottom; }
    .gp-tea-steam-b { animation: gp-steam-up 2.2s ease-in-out 0.9s infinite; transform-origin: center bottom; }
    @keyframes gp-steam-up {
      0% { opacity: 0; transform: translateY(2px); }
      35% { opacity: 0.72; }
      100% { opacity: 0; transform: translateY(-7px); }
    }

    /* 统一聊天气泡（所有台词 / 提醒 / 每日运势共用一个可爱对话气泡） */
    #gemini-pet-toast {
      position: fixed;
      max-width: 262px;
      min-width: 88px;
      padding: 7px 12px;
      border-radius: 14px;
      background: var(--gp-bg);
      color: var(--gp-fg);
      border: 1px solid var(--gp-border);
      box-shadow: var(--gp-shadow);
      backdrop-filter: blur(16px) saturate(140%);
      -webkit-backdrop-filter: blur(16px) saturate(140%);
      font-size: 11px;
      font-weight: 600;
      line-height: 1.42;
      z-index: 49;
      pointer-events: none;
      opacity: 0;
      transform: translate(-50%, 6px) scale(0.93);
      transform-origin: center bottom;
      transition: opacity 0.2s ease, transform 0.22s cubic-bezier(0.22, 1.28, 0.36, 1);
      white-space: normal;
      text-align: center;
      box-sizing: border-box;
    }
    #gemini-pet-toast::after {
      content: "";
      position: absolute;
      bottom: -5px;
      left: var(--gp-toast-tail-x, 50%);
      width: 9px;
      height: 9px;
      transform: translateX(-50%) rotate(45deg);
      background: var(--gp-bg);
      border-right: 1px solid var(--gp-border);
      border-bottom: 1px solid var(--gp-border);
    }
    #gemini-pet-toast.gp-show {
      opacity: 1;
      transform: translate(-50%, 0) scale(1);
      pointer-events: auto;
      cursor: pointer;
    }
    #gemini-pet-toast.gp-is-fortune {
      text-align: left;
      min-width: 204px;
      padding: 9px 12px;
      font-weight: 500;
      font-size: 10.5px;
    }
    .gp-tb-ft-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-bottom: 4px;
      font-weight: 700;
      font-size: 11px;
      color: var(--gp-chip-fg);
    }
    .gp-tb-ft-xp {
      margin-top: 4px;
      font-size: 9.5px;
      color: var(--gp-muted);
      text-align: right;
    }

    /* 右键快捷菜单（标准左图标 + 中文字 + 右状态胶囊分组菜单） */
    #gemini-pet-menu {
      position: fixed;
      min-width: 204px;
      padding: 6px;
      border-radius: 13px;
      background: var(--gp-bg);
      border: 1px solid var(--gp-border);
      box-shadow: var(--gp-shadow);
      backdrop-filter: blur(20px) saturate(145%);
      -webkit-backdrop-filter: blur(20px) saturate(145%);
      z-index: 52;
      pointer-events: none;
      opacity: 0;
      transform: scale(0.94);
      transform-origin: bottom right;
      transition: opacity 0.14s ease, transform 0.14s ease;
      box-sizing: border-box;
    }
    #gemini-pet-menu.gp-open {
      opacity: 1;
      transform: scale(1);
      pointer-events: auto;
    }
    .gp-menu-sec {
      padding: 3px 8px 2px;
      font-size: 9px;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: var(--gp-muted);
      opacity: 0.72;
    }
    .gp-menu-item {
      display: flex;
      align-items: center;
      gap: 8px;
      width: 100%;
      padding: 5.5px 8px;
      border: 0;
      border-radius: 8px;
      background: transparent;
      color: var(--gp-fg);
      font-family: inherit;
      font-size: 11.5px;
      font-weight: 500;
      text-align: left;
      cursor: pointer;
      transition: background 0.12s, color 0.12s;
    }
    .gp-menu-item:hover { background: var(--gp-btn-hover); color: var(--gp-chip-fg); }
    .gp-mi-ico {
      width: 16px;
      flex: 0 0 16px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 12.5px;
      line-height: 1;
    }
    .gp-mi-lbl { flex: 1; min-width: 0; white-space: nowrap; }
    .gp-menu-sep { height: 1px; margin: 5px 6px; background: var(--gp-border); opacity: 0.65; }
    .gp-menu-hint {
      font-size: 9.5px;
      font-weight: 600;
      color: var(--gp-muted);
      padding: 1px 6px;
      border-radius: 999px;
      background: var(--gp-track);
      white-space: nowrap;
    }
    .gp-menu-kbd {
      font-size: 9px;
      font-weight: 600;
      color: var(--gp-muted);
      opacity: 0.78;
      white-space: nowrap;
    }

    .gp-mini-ag {
      display: inline-block;
      width: 14px;
      height: 13px;
      vertical-align: -2px;
      background-repeat: no-repeat;
      background-position: center;
      background-size: contain;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 36 34'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='12%25' y1='92%25' x2='88%25' y2='85%25'%3E%3Cstop offset='0%25' stop-color='%2338bdf8'/%3E%3Cstop offset='28%25' stop-color='%2386efac'/%3E%3Cstop offset='48%25' stop-color='%23fde047'/%3E%3Cstop offset='60%25' stop-color='%23fb923c'/%3E%3Cstop offset='72%25' stop-color='%23f87171'/%3E%3Cstop offset='86%25' stop-color='%23818cf8'/%3E%3Cstop offset='100%25' stop-color='%233b82f6'/%3E%3C/linearGradient%3E%3C/defs%3E%3Cpath d='M4.5 29.5 C9.2 26.2 12.2 4.2 18 4.2 C23.8 4.2 26.8 26.2 31.5 29.5 C33.4 30.8 31.8 32.6 29.5 31.2 C25.0 28.4 23.0 20.4 18 20.4 C13.0 20.4 11.0 28.4 6.5 31.2 C4.2 32.6 2.6 30.8 4.5 29.5 Z' fill='url(%23g)' stroke='%234c3575' stroke-width='1.8' stroke-linejoin='round'/%3E%3C/svg%3E");
    }
    /* 投喂的 Antigravity 小糖 */
    .gp-treat {
      position: fixed;
      font-size: 17px;
      line-height: 1;
      z-index: 6;
      pointer-events: none;
      transform: translate(-50%, -100%);
      filter: drop-shadow(0 2px 5px rgba(168, 85, 247, 0.45));
      animation: gp-treat-drop 0.52s cubic-bezier(0.22, 1.45, 0.36, 1) forwards;
    }
    @keyframes gp-treat-drop {
      0% { transform: translate(-50%, -320%) scale(0.75) rotate(-18deg); opacity: 0; }
      70% { transform: translate(-50%, -94%) scale(1.12, 0.88) rotate(6deg); opacity: 1; }
      100% { transform: translate(-50%, -100%) scale(1) rotate(0deg); opacity: 1; }
    }

    /* 隐身后的迷你唤回胶囊 */
    #gemini-pet-recall {
      position: fixed;
      right: 18px;
      bottom: 18px;
      padding: 5px 11px;
      border-radius: 999px;
      background: var(--gp-bg);
      color: var(--gp-chip-fg);
      border: 1px solid var(--gp-border);
      box-shadow: var(--gp-shadow);
      backdrop-filter: blur(12px);
      font-family: inherit;
      font-size: 11px;
      font-weight: 600;
      cursor: pointer;
      pointer-events: auto;
      z-index: 46;
      opacity: 0;
      transform: translateY(8px);
      transition: opacity 0.2s, transform 0.2s;
      display: none;
    }
    #gemini-pet-recall.gp-show {
      display: block;
      opacity: 0.86;
      transform: translateY(0);
    }
    #gemini-pet-recall:hover { opacity: 1; }

    @media (prefers-reduced-motion: reduce) {
      #gemini-pet-rig,
      #gemini-pet-badge,
      #gemini-pet-frame,
      #gemini-pet-prop,
      #gemini-pet-toy,
      #gemini-pet-toy *,
      .gp-toy-warmglow,
      #gemini-pet-sky *,
      .gp-tea-steam,
      .gp-tea-steam-b,
      .gp-treat,
      .gp-footprint,
      .gp-particle,
      .gp-fall-particle,
      .gp-inbox-flake,
      .gp-inbox-firefly,
      .gp-twinkle,
      .gp-twinkle-b {
        animation: none !important;
      }
    }
  `;
  document.head.appendChild(style);

  const layer = document.createElement('div');
  layer.id = LAYER_ID;
  layer.setAttribute('data-ag-no-i18n', '1');
  layer.innerHTML = `
    <div id="gemini-pet-frame" aria-hidden="true">
      <div id="gemini-pet-frame-art"></div>
      <div id="gemini-pet-in-particles"></div>
    </div>
    <div id="gemini-pet-sky" aria-hidden="true" data-ag-no-i18n="1"></div>
    <div id="gemini-pet-floor" aria-hidden="true"></div>
    <div class="gp-toy-warmglow" id="gemini-pet-toy-glow" aria-hidden="true" data-ag-no-i18n="1"></div>
    <div id="gemini-pet-toy" role="button" tabindex="-1" aria-label="Interactive seasonal prop" data-ag-no-i18n="1"></div>
    <div id="gemini-pet-prop" role="button" tabindex="-1" aria-label="Seasonal prop" data-ag-no-i18n="1"></div>
    <button type="button" id="gemini-pet-mini" aria-label="Expand Gemini-chan" data-ag-no-i18n="1"><img id="gp-mini-avatar" alt="" draggable="false" /><span id="gp-mini-txt">Lv.1</span></button>
    <div id="gemini-pet-actor" class="gp-anim-sit" title="Click for 5h / weekly quota · Drag to lift · Double-click to roam/pin">
      <div id="gemini-pet-hint">✦ Check quota</div>
      <div id="gemini-pet-badge">!</div>
      <div class="gp-think-halo" aria-hidden="true" data-ag-no-i18n="1"></div>
      <div id="gemini-pet-shadow"></div>
      <div id="gemini-pet-rig">
        <img id="gemini-pet-sprite" alt="Gemini-chan" draggable="false" />
      </div>
    </div>
    <div id="gemini-pet-toast" role="status" aria-live="polite"></div>
    <div id="gemini-pet-game-hud" aria-live="polite"></div>
    <div id="gemini-pet-menu" role="menu">
      <div class="gp-menu-sec" id="gp-ms-play">Play</div>
      <button type="button" class="gp-menu-item" data-act="feed"><span class="gp-mi-ico"><span class="gp-mini-ag"></span></span><span class="gp-mi-lbl" id="gp-m-feed">Feed Antigravity</span></button>
      <button type="button" class="gp-menu-item" data-act="star"><span class="gp-mi-ico">⭐</span><span class="gp-mi-lbl" id="gp-m-star">Toss golden star</span></button>
      <button type="button" class="gp-menu-item" data-act="yarn"><span class="gp-mi-ico">🧶</span><span class="gp-mi-lbl" id="gp-m-yarn">Toss yarn ball</span></button>
      <button type="button" class="gp-menu-item" data-act="toy"><span class="gp-mi-ico" id="gp-m-toy-ico">🔥</span><span class="gp-mi-lbl" id="gp-m-toy">Play with prop</span></button>
      <button type="button" class="gp-menu-item" data-act="stargame"><span class="gp-mi-ico">🎮</span><span class="gp-mi-lbl" id="gp-m-stargame">Catch stars (15s)</span></button>
      <button type="button" class="gp-menu-item" data-act="fortune"><span class="gp-mi-ico">🎴</span><span class="gp-mi-lbl" id="gp-m-fortune">Daily fortune</span></button>
      <div class="gp-menu-sep"></div>
      <div class="gp-menu-sec" id="gp-ms-quick">Quick</div>
      <button type="button" class="gp-menu-item" data-act="wander"><span class="gp-mi-ico">🐾</span><span class="gp-mi-lbl" id="gp-m-wander">Motion</span><span class="gp-menu-hint" id="gp-m-wander-v">Roam</span></button>
      <button type="button" class="gp-menu-item" data-act="quiet"><span class="gp-mi-ico">🔇</span><span class="gp-mi-lbl" id="gp-m-quiet">Quiet mode</span><span class="gp-menu-hint" id="gp-m-quiet-v">Off</span></button>
      <button type="button" class="gp-menu-item" data-act="mini"><span class="gp-mi-ico">🫧</span><span class="gp-mi-lbl" id="gp-m-mini">Mini mode</span><span class="gp-menu-hint" id="gp-m-mini-v">Off</span></button>
      <button type="button" class="gp-menu-item" data-act="pomo"><span class="gp-mi-ico">🍅</span><span class="gp-mi-lbl" id="gp-m-pomo">Focus timer</span><span class="gp-menu-hint" id="gp-m-pomo-v">Off</span></button>
      <button type="button" class="gp-menu-item" data-act="season"><span class="gp-mi-ico" id="gp-m-season-ico">❄</span><span class="gp-mi-lbl" id="gp-m-season">Season</span><span class="gp-menu-hint" id="gp-m-season-v">Auto</span></button>
      <button type="button" class="gp-menu-item" data-act="outfit"><span class="gp-mi-ico" id="gp-m-outfit-ico">🎄</span><span class="gp-mi-lbl" id="gp-m-outfit">Outfit</span><span class="gp-menu-hint" id="gp-m-outfit-v">Auto</span></button>
      <button type="button" class="gp-menu-item" data-act="pose"><span class="gp-mi-ico">✨</span><span class="gp-mi-lbl" id="gp-m-pose">Next pose</span><span class="gp-menu-hint" id="gp-m-pose-v">↻</span></button>
      <div class="gp-menu-sep"></div>
      <button type="button" class="gp-menu-item" data-act="settings"><span class="gp-mi-ico">⚙</span><span class="gp-mi-lbl" id="gp-m-settings">Settings</span></button>
      <button type="button" class="gp-menu-item" data-act="hide"><span class="gp-mi-ico">☾</span><span class="gp-mi-lbl" id="gp-m-hide">Hide 1 hour</span><span class="gp-menu-kbd">Alt+Shift+P</span></button>
    </div>
    <button type="button" id="gemini-pet-recall">✦ Call Gemini-chan</button>
    <div id="gemini-pet-bubble" role="dialog" aria-label="Gemini-chan Quota Panel">
      <div class="gp-head">
        <div class="gp-title-wrap">
          <svg class="gp-star-icon" viewBox="0 0 24 24" fill="none">
            <defs>
              <linearGradient id="gp-star-g" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#60a5fa"/>
                <stop offset="50%" stop-color="#a855f7"/>
                <stop offset="100%" stop-color="#f472b6"/>
              </linearGradient>
            </defs>
            <path d="M12 1.5C12.8 7.5 16.5 11.2 22.5 12C16.5 12.8 12.8 16.5 12 22.5C11.2 16.5 7.5 12.8 1.5 12C7.5 11.2 11.2 7.5 12 1.5Z" fill="url(#gp-star-g)"/>
          </svg>
          <span class="gp-title" id="gp-title">Gemini-chan</span>
          <span class="gp-plan" id="gp-plan" style="display:none"></span>
        </div>
        <div class="gp-head-btns">
          <button class="gp-icon-btn" id="gp-mini-btn" aria-label="Mini mode" title="Mini mode">◱</button>
          <button class="gp-icon-btn" id="gp-refresh-btn" aria-label="Refresh" title="Refresh"><span class="gp-spin">↻</span></button>
          <button class="gp-close" id="gp-close-btn" aria-label="Close">×</button>
        </div>
      </div>
      <div class="gp-tabs" id="gp-tabs">
        <button type="button" class="gp-tab is-active" data-tab="quota">✦ <span id="gp-t-quota">Quota</span></button>
        <button type="button" class="gp-tab" data-tab="notes">📝 <span id="gp-t-notes">Daily</span></button>
        <button type="button" class="gp-tab" data-tab="bond"><span class="gp-tab-heart">♥</span> <span id="gp-t-bond">Lv.1</span></button>
        <button type="button" class="gp-tab" data-tab="settings">⚙ <span id="gp-t-settings">Set</span><span class="gp-upd-dot" id="gp-upd-dot"></span></button>
      </div>
      <div class="gp-pomo-bar" id="gp-pomo-bar">
        <span>🍅</span>
        <div class="gp-pomo-track"><div class="gp-pomo-fill" id="gp-pomo-fill" style="width:100%"></div></div>
        <span class="gp-pomo-time" id="gp-pomo-time">25:00</span>
        <button type="button" class="gp-pomo-mini-btn" id="gp-pomo-toggle">Pause</button>
        <button type="button" class="gp-pomo-mini-btn" id="gp-pomo-reset" title="Reset">↻</button>
        <button type="button" class="gp-pomo-mini-btn" id="gp-pomo-off" title="Off">×</button>
      </div>
      <div class="gp-tab-pane is-active" id="gp-pane-quota">
        <div class="gp-quote" id="gp-quote"></div>
        <div id="gp-body"></div>
      </div>
      <div class="gp-tab-pane" id="gp-pane-notes">
        <div id="gp-daily-wrap"></div>
        <div id="gp-stats-wrap"></div>
        <div class="gp-memo-card" id="gp-memo-card"></div>
      </div>
      <div class="gp-tab-pane" id="gp-pane-bond">
        <div class="gp-bond-drawer" id="gp-bond-drawer"></div>
      </div>
      <div class="gp-tab-pane" id="gp-pane-settings">
        <div class="gp-settings-panel" id="gp-settings-panel">
          <div class="gp-set-group">
            <div class="gp-set-group-title" id="gp-sg-appearance">Appearance</div>
            <div class="gp-set-row">
              <span id="gp-set-season-lbl">Season</span>
              <div class="gp-seg" id="gp-season-seg">
                <button type="button" data-season="auto" id="gp-ss-auto">Auto</button>
                <button type="button" data-season="spring">🌸</button>
                <button type="button" data-season="summer">🌿</button>
                <button type="button" data-season="autumn">🍁</button>
                <button type="button" data-season="winter">❄</button>
                <button type="button" data-season="off" id="gp-ss-off">Off</button>
              </div>
            </div>
            <div class="gp-set-row">
              <span id="gp-set-outfit-lbl">Outfit</span>
              <div class="gp-seg" id="gp-outfit-seg">
                <button type="button" data-outfit="auto" id="gp-of-auto">Auto</button>
                <button type="button" data-outfit="default">✦</button>
                <button type="button" data-outfit="santa">🎄</button>
                <button type="button" data-outfit="cny">🏮</button>
                <button type="button" data-outfit="moon">🌕</button>
                <button type="button" data-outfit="witch" style="display:none">🎃</button>
              </div>
            </div>
            <div class="gp-set-row">
              <span id="gp-set-size-lbl">Size</span>
              <div class="gp-seg" id="gp-size-seg">
                <button type="button" data-scale="0.85" id="gp-sz-s">S</button>
                <button type="button" data-scale="1" id="gp-sz-m">M</button>
                <button type="button" data-scale="1.18" id="gp-sz-l">L</button>
              </div>
            </div>
            <div class="gp-set-row">
              <span id="gp-set-dim-lbl">Idle Dim</span>
              <div class="gp-seg" id="gp-dim-seg">
                <button type="button" data-val="0" class="gp-lbl-off">Off</button>
                <button type="button" data-val="1" class="gp-lbl-on">On</button>
              </div>
            </div>
            <div class="gp-set-row">
              <span id="gp-set-behav-lbl">Style</span>
              <div class="gp-seg" id="gp-behav-seg">
                <button type="button" data-val="0" id="gp-bh-lively">Lively</button>
                <button type="button" data-val="1" id="gp-bh-still">Still</button>
              </div>
            </div>
            <div class="gp-set-row">
              <span id="gp-set-trail-lbl">Spark trail</span>
              <div class="gp-seg" id="gp-trail-seg">
                <button type="button" data-val="0" class="gp-lbl-off">Off</button>
                <button type="button" data-val="1" class="gp-lbl-on">On</button>
              </div>
            </div>
            <div class="gp-set-row">
              <span style="display:inline-flex;align-items:center;gap:4px;min-width:0;white-space:nowrap"><span id="gp-set-weather-lbl">Weather</span><span class="gp-weather-pill" id="gp-weather-pill"></span></span>
              <div style="display:flex;align-items:center;gap:4px">
                <input type="text" class="gp-city-input" id="gp-city-input" maxlength="40" placeholder="City" />
                <div class="gp-seg" id="gp-weather-seg">
                  <button type="button" data-val="0" class="gp-lbl-off">Off</button>
                  <button type="button" data-val="1" class="gp-lbl-on">On</button>
                </div>
              </div>
            </div>
          </div>
          <div class="gp-set-group">
            <div class="gp-set-group-title" id="gp-sg-companion">Companion</div>
            <div class="gp-set-row">
              <span id="gp-set-pomo-lbl">Focus</span>
              <div class="gp-seg" id="gp-pomo-seg">
                <button type="button" data-val="0" class="gp-lbl-off">Off</button>
                <button type="button" data-val="25">25m</button>
                <button type="button" data-val="45">45m</button>
                <button type="button" data-val="60">60m</button>
              </div>
            </div>
            <div class="gp-set-row">
              <span id="gp-set-alerts-lbl">Alerts</span>
              <div class="gp-seg" id="gp-alerts-seg">
                <button type="button" data-val="0" class="gp-lbl-off">Off</button>
                <button type="button" data-val="1" class="gp-lbl-on">On</button>
              </div>
            </div>
            <div class="gp-set-row">
              <span id="gp-set-aura-lbl">Quota Aura</span>
              <div class="gp-seg" id="gp-aura-seg">
                <button type="button" data-val="0" class="gp-lbl-off">Off</button>
                <button type="button" data-val="1" class="gp-lbl-on">On</button>
              </div>
            </div>
            <div class="gp-set-row">
              <span id="gp-set-bday-lbl">Birthday</span>
              <input type="text" class="gp-bday-input" id="gp-bday-input" maxlength="5" placeholder="MM-DD" />
            </div>
            <div class="gp-set-row">
              <span id="gp-set-quiet-lbl">Quiet</span>
              <div class="gp-seg" id="gp-quiet-seg">
                <button type="button" data-val="0" class="gp-lbl-off">Off</button>
                <button type="button" data-val="1" class="gp-lbl-on">On</button>
              </div>
            </div>
            <div class="gp-set-row">
              <span id="gp-set-care-lbl">Care</span>
              <div class="gp-seg" id="gp-care-seg">
                <button type="button" data-val="0" class="gp-lbl-off">Off</button>
                <button type="button" data-val="45">45m</button>
                <button type="button" data-val="60">60m</button>
              </div>
            </div>
            <div class="gp-set-row">
              <span style="display:inline-flex;align-items:center;gap:4px"><span id="gp-set-persona-lbl">Persona</span><button type="button" class="gp-mini-link" id="gp-quotes-imp">Imp</button><button type="button" class="gp-mini-link" id="gp-quotes-exp">Exp</button><input type="file" id="gp-quotes-file" accept=".json,application/json" style="display:none" /></span>
              <div class="gp-seg" id="gp-persona-seg">
                <button type="button" data-val="default" id="gp-p-def">Default</button>
                <button type="button" data-val="tsundere" id="gp-p-tsun">Tsun</button>
                <button type="button" data-val="sweet" id="gp-p-sweet">Sweet</button>
                <button type="button" data-val="snarky" id="gp-p-snark">Snarky</button>
              </div>
            </div>
          </div>
          <div class="gp-set-group">
            <div class="gp-set-group-title" id="gp-sg-system">Audio & Language</div>
            <div class="gp-set-row">
              <span id="gp-set-lang-lbl">Language</span>
              <div class="gp-seg" id="gp-lang-seg">
                <button type="button" data-lang="en">EN</button>
                <button type="button" data-lang="zh">中文</button>
              </div>
            </div>
            <div class="gp-set-row">
              <span id="gp-set-sound-lbl">Chime</span>
              <div class="gp-seg" id="gp-sound-seg">
                <button type="button" data-val="0" class="gp-lbl-off">Off</button>
                <button type="button" data-val="1" class="gp-lbl-on">On</button>
              </div>
            </div>
            <div class="gp-set-row">
              <span id="gp-set-sfx-lbl">Mini SFX</span>
              <div class="gp-seg" id="gp-sfx-seg">
                <button type="button" data-val="0" class="gp-lbl-off">Off</button>
                <button type="button" data-val="1" class="gp-lbl-on">On</button>
              </div>
            </div>
            <div class="gp-set-row">
              <span id="gp-set-amb-lbl">Ambience</span>
              <div class="gp-seg" id="gp-amb-seg">
                <button type="button" data-val="off" id="gp-amb-off">Off</button>
                <button type="button" data-val="auto" id="gp-amb-auto">Auto</button>
                <button type="button" data-val="rain" id="gp-amb-rain">Rain</button>
                <button type="button" data-val="hearth" id="gp-amb-hearth">Hearth</button>
                <button type="button" data-val="purr" id="gp-amb-purr">Purr</button>
              </div>
            </div>
            <div class="gp-set-row">
              <span id="gp-set-upd-lbl">Updates</span>
              <div class="gp-seg" id="gp-upd-seg">
                <button type="button" data-val="0" class="gp-lbl-off">Off</button>
                <button type="button" data-val="1" class="gp-lbl-on">On</button>
              </div>
            </div>
          </div>
          <div class="gp-upd-wrap" id="gp-upd-wrap">
            <div class="gp-upd-row">
              <a class="gp-upd-banner" id="gp-upd-banner" target="_blank" rel="noopener noreferrer"></a>
              <button type="button" class="gp-upd-notes-btn" id="gp-upd-notes-btn">▸ Notes</button>
            </div>
            <ul class="gp-upd-notes" id="gp-upd-notes"></ul>
          </div>
          <div class="gp-set-shortcuts"><span id="gp-set-shortcuts">Dbl-click: Roam · Right-click: Menu · Drag: Lift · Alt+Shift+P: Hide</span> · <button type="button" class="gp-tour-skip" id="gp-tour-replay">Guide</button></div>
        </div>
      </div>
      <div class="gp-foot">
        <span id="gp-updated">Syncing…</span>
        <div class="gp-actions">
          <button class="gp-btn" id="gp-feed-btn" aria-label="Feed"><span class="gp-mini-ag"></span> <span id="gp-feed-lbl">Feed</span></button>
          <button class="gp-btn" id="gp-season-btn"></button>
          <button class="gp-btn" id="gp-wander-btn"></button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(layer);

  const skyEl = document.getElementById('gemini-pet-sky');
  const toyEl = document.getElementById('gemini-pet-toy');
  const toyGlowEl = document.getElementById('gemini-pet-toy-glow');
  const propEl = document.getElementById('gemini-pet-prop');
  const mToy = document.getElementById('gp-m-toy');
  const mToyIco = document.getElementById('gp-m-toy-ico');
  const setCareLbl = document.getElementById('gp-set-care-lbl');
  const careSeg = document.getElementById('gp-care-seg');
  const setPersonaLbl = document.getElementById('gp-set-persona-lbl');
  const personaSeg = document.getElementById('gp-persona-seg');
  const pDefBtn = document.getElementById('gp-p-def');
  const pTsunBtn = document.getElementById('gp-p-tsun');
  const pSweetBtn = document.getElementById('gp-p-sweet');
  const pSnarkBtn = document.getElementById('gp-p-snark');
  const quotesImpBtn = document.getElementById('gp-quotes-imp');
  const quotesExpBtn = document.getElementById('gp-quotes-exp');
  const quotesFileEl = document.getElementById('gp-quotes-file');
  const setAmbLbl = document.getElementById('gp-set-amb-lbl');
  const ambSeg = document.getElementById('gp-amb-seg');
  const ambOffBtn = document.getElementById('gp-amb-off');
  const ambAutoBtn = document.getElementById('gp-amb-auto');
  const ambRainBtn = document.getElementById('gp-amb-rain');
  const ambHearthBtn = document.getElementById('gp-amb-hearth');
  const ambPurrBtn = document.getElementById('gp-amb-purr');
  const updWrapEl = document.getElementById('gp-upd-wrap');
  const updNotesBtn = document.getElementById('gp-upd-notes-btn');
  const updNotesEl = document.getElementById('gp-upd-notes');
  const toastEl = document.getElementById('gemini-pet-toast');
  const menuEl = document.getElementById('gemini-pet-menu');
  const recallBtn = document.getElementById('gemini-pet-recall');
  const bondDrawerEl = document.getElementById('gp-bond-drawer');
  const tabsEl = document.getElementById('gp-tabs');
  const tQuotaLbl = document.getElementById('gp-t-quota');
  const tNotesLbl = document.getElementById('gp-t-notes');
  const tBondLbl = document.getElementById('gp-t-bond');
  const tSettingsLbl = document.getElementById('gp-t-settings');
  const paneQuota = document.getElementById('gp-pane-quota');
  const paneNotes = document.getElementById('gp-pane-notes');
  const paneBond = document.getElementById('gp-pane-bond');
  const paneSettings = document.getElementById('gp-pane-settings');
  const sgAppearance = document.getElementById('gp-sg-appearance');
  const sgCompanion = document.getElementById('gp-sg-companion');
  const sgSystem = document.getElementById('gp-sg-system');
  const pomoBarEl = document.getElementById('gp-pomo-bar');
  const pomoFillEl = document.getElementById('gp-pomo-fill');
  const pomoTimeEl = document.getElementById('gp-pomo-time');
  const pomoToggleBtn = document.getElementById('gp-pomo-toggle');
  const pomoResetBtn = document.getElementById('gp-pomo-reset');
  const pomoOffBtn = document.getElementById('gp-pomo-off');
  const msPlay = document.getElementById('gp-ms-play');
  const msQuick = document.getElementById('gp-ms-quick');
  const mWander = document.getElementById('gp-m-wander');
  const mWanderV = document.getElementById('gp-m-wander-v');
  const mSeasonIco = document.getElementById('gp-m-season-ico');
  const mOutfitIco = document.getElementById('gp-m-outfit-ico');
  const feedLbl = document.getElementById('gp-feed-lbl');
  const dailyWrapEl = document.getElementById('gp-daily-wrap');
  const statsWrapEl = document.getElementById('gp-stats-wrap');
  const memoCardEl = document.getElementById('gp-memo-card');
  const gameHudEl = document.getElementById('gemini-pet-game-hud');
  const mStarGame = document.getElementById('gp-m-stargame');
  const mYarn = document.getElementById('gp-m-yarn');
  const mQuiet = document.getElementById('gp-m-quiet');
  const mQuietV = document.getElementById('gp-m-quiet-v');
  const mMini = document.getElementById('gp-m-mini');
  const mMiniV = document.getElementById('gp-m-mini-v');
  const miniPillEl = document.getElementById('gemini-pet-mini');
  const miniAvatarEl = document.getElementById('gp-mini-avatar');
  const miniTxtEl = document.getElementById('gp-mini-txt');
  const miniBtn = document.getElementById('gp-mini-btn');
  const setTrailLbl = document.getElementById('gp-set-trail-lbl');
  const trailSeg = document.getElementById('gp-trail-seg');
  const setBehavLbl = document.getElementById('gp-set-behav-lbl');
  const behavSeg = document.getElementById('gp-behav-seg');
  const bhLivelyBtn = document.getElementById('gp-bh-lively');
  const bhStillBtn = document.getElementById('gp-bh-still');
  const setWeatherLbl = document.getElementById('gp-set-weather-lbl');
  const weatherPillEl = document.getElementById('gp-weather-pill');
  const cityInputEl = document.getElementById('gp-city-input');
  const weatherSeg = document.getElementById('gp-weather-seg');
  const setQuietLbl = document.getElementById('gp-set-quiet-lbl');
  const quietSeg = document.getElementById('gp-quiet-seg');
  const updDotEl = document.getElementById('gp-upd-dot');
  const updBannerEl = document.getElementById('gp-upd-banner');
  const setBdayLbl = document.getElementById('gp-set-bday-lbl');
  const bdayInputEl = document.getElementById('gp-bday-input');
  const setUpdLbl = document.getElementById('gp-set-upd-lbl');
  const updSeg = document.getElementById('gp-upd-seg');
  const tourReplayBtn = document.getElementById('gp-tour-replay');
  const setSizeLbl = document.getElementById('gp-set-size-lbl');
  const sizeSeg = document.getElementById('gp-size-seg');
  const szSBtn = document.getElementById('gp-sz-s');
  const szMBtn = document.getElementById('gp-sz-m');
  const szLBtn = document.getElementById('gp-sz-l');
  const setDimLbl = document.getElementById('gp-set-dim-lbl');
  const dimSeg = document.getElementById('gp-dim-seg');
  const setSfxLbl = document.getElementById('gp-set-sfx-lbl');
  const sfxSeg = document.getElementById('gp-sfx-seg');
  const setShortcutsEl = document.getElementById('gp-set-shortcuts');
  const mStar = document.getElementById('gp-m-star');
  const mFortune = document.getElementById('gp-m-fortune');
  const frameEl = document.getElementById('gemini-pet-frame');
  const frameArtEl = document.getElementById('gemini-pet-frame-art');
  const inParticlesEl = document.getElementById('gemini-pet-in-particles');
  const floorEl = document.getElementById('gemini-pet-floor');
  const actor = document.getElementById('gemini-pet-actor');
  const hintEl = document.getElementById('gemini-pet-hint');
  const shadow = document.getElementById('gemini-pet-shadow');
  const rig = document.getElementById('gemini-pet-rig');
  const sprite = document.getElementById('gemini-pet-sprite');
  const badge = document.getElementById('gemini-pet-badge');
  const bubble = document.getElementById('gemini-pet-bubble');
  const titleEl = document.getElementById('gp-title');
  const planEl = document.getElementById('gp-plan');
  const settingsPanel = document.getElementById('gp-settings-panel');
  const setLangLbl = document.getElementById('gp-set-lang-lbl');
  const setSeasonLbl = document.getElementById('gp-set-season-lbl');
  const langSeg = document.getElementById('gp-lang-seg');
  const seasonSeg = document.getElementById('gp-season-seg');
  const soundSeg = document.getElementById('gp-sound-seg');
  const alertsSeg = document.getElementById('gp-alerts-seg');
  const pomoSeg = document.getElementById('gp-pomo-seg');
  const outfitSeg = document.getElementById('gp-outfit-seg');
  const ofAutoBtn = document.getElementById('gp-of-auto');
  const auraSeg = document.getElementById('gp-aura-seg');
  const setSoundLbl = document.getElementById('gp-set-sound-lbl');
  const setAlertsLbl = document.getElementById('gp-set-alerts-lbl');
  const setPomoLbl = document.getElementById('gp-set-pomo-lbl');
  const setOutfitLbl = document.getElementById('gp-set-outfit-lbl');
  const setAuraLbl = document.getElementById('gp-set-aura-lbl');
  const mOutfit = document.getElementById('gp-m-outfit');
  const mOutfitV = document.getElementById('gp-m-outfit-v');
  const mFeed = document.getElementById('gp-m-feed');
  const mPose = document.getElementById('gp-m-pose');
  const mPoseV = document.getElementById('gp-m-pose-v');
  const mPomo = document.getElementById('gp-m-pomo');
  const mPomoV = document.getElementById('gp-m-pomo-v');
  const mSeason = document.getElementById('gp-m-season');
  const mSeasonV = document.getElementById('gp-m-season-v');
  const mSettings = document.getElementById('gp-m-settings');
  const mHide = document.getElementById('gp-m-hide');
  const feedBtn = document.getElementById('gp-feed-btn');
  const ssAutoBtn = document.getElementById('gp-ss-auto');
  const ssOffBtn = document.getElementById('gp-ss-off');
  const quoteEl = document.getElementById('gp-quote');
  const bodyEl = document.getElementById('gp-body');
  const updatedEl = document.getElementById('gp-updated');
  const seasonBtn = document.getElementById('gp-season-btn');
  const wanderBtn = document.getElementById('gp-wander-btn');
  const refreshBtn = document.getElementById('gp-refresh-btn');
  const closeBtn = document.getElementById('gp-close-btn');

  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const state = {
    prefs: loadPrefs(),
    bond: loadBond(),
    qHist: loadQHist(),
    memos: loadMemos(),
    todayStats: loadTodayStats(),
    gameActive: false,
    gameEndsAt: 0,
    gameScore: 0,
    gameSpawned: 0,
    gameNextSpawnAt: 0,
    gameStars: [],
    gameTargetPct: 0.5,
    weatherInfo: null,
    nextWeatherDropAt: 0,
    toyActive: false,
    toyPending: false,
    toyPct: 0.08,
    toySeason: null,
    toyCooldownAt: 0,
    toyWarmUntil: 0,
    nextToyEmberAt: 0,
    nextShootAt: 0,
    careNextAt: 0,
    careShowing: false,
    updNotesOpen: false,
    propEggAt: 0,
    lastTrailAt: 0,
    activeTrails: 0,
    cursorX: null,
    cursorY: null,
    cursorLean: 0,
    typingHits: [],
    nextFlowNoteAt: 0,
    yarn: null,
    updateInfo: null,
    tourStep: -1,
    pct: 0.87,
    targetPct: 0.87,
    curSink: 20, // 平滑插值：坐姿下脚垂入输入框上沿(~20px)，站/走姿脚踩在地面(~5px)
    mode: 'sit', // sit | wink | walk | wave | happy | sleep | drag | fall | land | think | nom | stretch | peek | shiver | pat | dizzy | typing | send1 | send2
    facing: 'idle',
    bubbleOpen: false,
    activeTab: 'quota',
    menuOpen: false,
    quota: null,
    refreshing: false,
    lastInteractAt: Date.now(),
    lastActivityAt: Date.now(),
    sleepStartedAt: 0,
    hovering: false,
    nextActionAt: Date.now() + 2600,
    nextAmbientAt: Date.now() + 4500,
    walkPhase: 0,
    lastSparkleAt: 0,
    happyUntil: 0,
    typingUntil: 0,
    typingBeat: 0,
    typingTilt: 0,
    typingTiltCur: 0,
    typingFrameIdx: 0,
    typingFrameAt: 0,
    sendStageUntil: 0,
    lastGenCheckAt: 0,
    isGenerating: false,
    genStartedAt: 0,
    userCancelledAt: 0,
    lastErrCheckAt: 0,
    lastErrSig: '',
    lastErrToastAt: 0,
    activeModelFamily: null,
    activeModelName: '',
    prevQuotaMin: null,
    alertedLow20: false,
    alertedLow10: false,
    lateNightShown: false,
    pomoStartedAt: Date.now(),
    pomoRunning: false,
    pomoRemainMs: 0,
    pomoLastTickAt: Date.now(),
    pomoUiUpdatedAt: 0,
    toastTimer: 0,
    treatActive: false,
    treatKind: 'candy', // candy | star
    treatPct: 0,
    treatEl: null,
    treatDroppedAt: 0,
    lastFootAt: 0,
    footSide: 1,
    activeFootprints: 0,
    poseCycleIdx: 0,
    patLastX: null,
    patLastDir: 0,
    patFlips: 0,
    patFlipAt: 0,
    patNextHeartAt: 0,
    patCombo: 0,
    patComboAt: 0,
    nextBlinkAt: Date.now() + 4200 + Math.random() * 4000,
    blinkUntil: 0,
    doubleBlinkPending: false,
    nextTwitchAt: Date.now() + 14000 + Math.random() * 8000,
    twitchUntil: 0,
    fireflyTilt: 0,
    catchStageAt: 0,
    boxRect: null,
    dragging: false,
    dragMoved: false,
    dragStartX: 0,
    dragStartY: 0,
    dragStartPct: 0.87,
    dragLiftY: 0, // 相对静止基线的抬起高度（负值=向上提起）
    dragLastX: 0,
    dragLastTs: 0,
    dragTilt: 0,
    dragTargetTilt: 0,
    fallY: 0, // 落下时相对基线的偏移（负值=还在空中）
    fallVy: 0,
    fallFromHigh: false,
    fallLevel: 'low', // low | mid | high
    landUntil: 0,
    minPct: DEFAULT_MIN_PCT,
    maxPct: DEFAULT_MAX_PCT,
  };
  state.pct = state.prefs.pct;
  state.targetPct = state.prefs.pct;

  function syncWanderBoundsAround(centerPct) {
    if (centerPct >= 0.56) {
      state.minPct = DEFAULT_MIN_PCT;
      state.maxPct = DEFAULT_MAX_PCT;
    } else {
      state.minPct = Math.max(0.06, centerPct - 0.16);
      state.maxPct = Math.min(0.94, centerPct + 0.16);
    }
  }
  syncWanderBoundsAround(state.pct);

  const AVAILABLE_OUTFITS = Array.isArray(SPRITES.outfits) ? SPRITES.outfits : [];
  const loadedPacks = new Set(['default']);
  const loadingPacks = new Set();
  const hasOutfitPack = (k) => {
    if (k === 'default') return true;
    return AVAILABLE_OUTFITS.includes(k) || Boolean(F[`${k}_sit_idle`]);
  };
  function ensurePackLoaded(outfit) {
    if (!outfit || outfit === 'default' || loadedPacks.has(outfit) || loadingPacks.has(outfit)) return;
    if (F[`${outfit}_sit_idle`]) { loadedPacks.add(outfit); return; }
    if (!AVAILABLE_OUTFITS.includes(outfit)) return;
    loadingPacks.add(outfit);
    requestBridge(`loadPack:${outfit}`);
    window.setTimeout(() => { if (!loadedPacks.has(outfit)) loadingPacks.delete(outfit); }, 4000);
  }
  const getActiveOutfit = () => {
    const pref = state.prefs.outfit || 'auto';
    const picked = pref === 'auto' ? (detectFestivalHat() || 'default') : pref;
    if (picked !== 'default' && !hasOutfitPack(picked)) return 'default';
    return picked;
  };
  const getPetScale = () => (SCALE_OPTIONS.includes(state.prefs.scale) ? state.prefs.scale : 1);
  const getScaledW = () => Math.round(PET_W * getPetScale());
  const getScaledH = () => Math.round(PET_H * getPetScale());
  function applyActorSize() {
    actor.style.width = `${getScaledW()}px`;
    actor.style.height = `${getScaledH()}px`;
  }
  applyActorSize();
  function recordOutfitSeen(outfit) {
    if (!outfit || outfit === 'default') return;
    if (!Array.isArray(state.bond.outfitsSeen)) state.bond.outfitsSeen = [];
    if (!state.bond.outfitsSeen.includes(outfit)) {
      state.bond.outfitsSeen.push(outfit);
      saveBond(state.bond);
    }
  }
  recordOutfitSeen(getActiveOutfit());

  function setFrame(name) {
    const outfit = getActiveOutfit();
    let src = null;
    if (outfit !== 'default') {
      ensurePackLoaded(outfit);
      src = F[`${outfit}_${name}`]
        || (name === FRAMES.think ? F[`${outfit}_sit_idle`] : null);
    }
    src = src || F[name] || F.idle || F[FRAMES.sitIdle];
    if (src && sprite.getAttribute('src') !== src) {
      sprite.setAttribute('src', src);
    }
    state.facing = name;
  }
  setFrame(FRAMES.sitIdle);

  function getActiveSeason() {
    if (state.prefs.weatherEnabled && state.weatherInfo && state.weatherInfo.kind === 'snow') {
      return 'winter';
    }
    if (state.prefs.season === 'off') return null;
    return state.prefs.season === 'auto' ? detectSeason() : state.prefs.season;
  }

  function seededRand(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function mapleLeafSvg(col, veinCol) {
    return `<path d="M 0 -7 L 1.6 -3.2 L 5.6 -4.6 L 3.8 -1.1 L 7 0.8 L 3.2 2.2 L 3.8 5.4 L 0.7 3.6 L 0 7.2 L -0.7 3.6 L -3.8 5.4 L -3.2 2.2 L -7 0.8 L -3.8 -1.1 L -5.6 -4.6 L -1.6 -3.2 Z" fill="${col}"/><path d="M 0 6.5 L 0 -5.2 M 0 0.5 L 3.6 -1.4 M 0 0.5 L -3.6 -1.4" stroke="${veinCol}" stroke-width="0.55" fill="none" opacity="0.6"/>`;
  }

  function ginkgoLeafSvg(col, veinCol) {
    return `<path d="M 0 5.5 L 0 1.8 C -4.6 1.6 -7.2 -2.2 -5.4 -5.4 C -3.6 -6.6 -1.1 -5.8 -0.3 -3.7 L 0 -5.0 L 0.3 -3.7 C 1.1 -5.8 3.6 -6.6 5.4 -5.4 C 7.2 -2.2 4.6 1.6 0 1.8 Z" fill="${col}"/><path d="M 0 5.6 L 0 -3.2 M 0 1.2 L -3.2 -3.6 M 0 1.2 L 3.2 -3.6" stroke="${veinCol}" stroke-width="0.55" fill="none" opacity="0.55"/>`;
  }

  function sakuraPetalSvg(col) {
    return `<path d="M 0 -4.8 C 2.6 -4.2 3.8 -1.2 2.2 2.2 C 1.1 3.8 0.4 4.4 0 4.8 C -0.4 4.4 -1.1 3.8 -2.2 2.2 C -3.8 -1.2 -2.6 -4.2 0 -4.8 Z M -0.6 -4.6 L 0 -3.2 L 0.6 -4.6" fill="${col}"/>`;
  }

  function sakuraBloomSvg(petCol, coreCol) {
    let p = '';
    for (let i = 0; i < 5; i++) {
      p += `<g transform="rotate(${i * 72}) translate(0, -3.5) scale(0.72)">${sakuraPetalSvg(petCol)}</g>`;
    }
    return `${p}<circle cx="0" cy="0" r="1.4" fill="${coreCol}"/>`;
  }

  function cloverSvg(col) {
    return `
      <circle cx="0" cy="-2.4" r="2.1" fill="${col}"/>
      <circle cx="-2.2" cy="1.1" r="2.1" fill="${col}"/>
      <circle cx="2.2" cy="1.1" r="2.1" fill="${col}"/>
      <path d="M 0 1.4 Q 0.4 4.4 1.6 5.8" stroke="${col}" stroke-width="0.9" fill="none" stroke-linecap="round"/>
    `;
  }

  function frostCornerSvg(strokeA, strokeB, glintCol) {
    return `
      <path d="M 1 28 Q 4 10 22 2 M 1 18 Q 10 10 28 2 M 8 23 Q 14 14 34 3" fill="none" stroke="${strokeA}" stroke-width="1.05" stroke-linecap="round" opacity="0.78"/>
      <path d="M 10 8 L 16 4 M 10 8 L 6 15 M 18 5 L 22 9 M 18 5 L 24 2 M 6 14 L 11 16 M 14 11 L 19 14" fill="none" stroke="${strokeB}" stroke-width="0.9" stroke-linecap="round" opacity="0.72"/>
      <g transform="translate(13, 10) scale(0.82)">
        <path d="M 0 -5 L 0 5 M -4.3 -2.5 L 4.3 2.5 M -4.3 2.5 L 4.3 -2.5" stroke="${strokeA}" stroke-width="0.9" stroke-linecap="round"/>
        <circle cx="0" cy="0" r="1.2" fill="${glintCol}"/>
      </g>
      <path class="gp-twinkle" d="M 27 8 L 28.1 10.6 L 30.7 11.7 L 28.1 12.8 L 27 15.4 L 25.9 12.8 L 23.3 11.7 L 25.9 10.6 Z" fill="${glintCol}" opacity="0.75"/>
    `;
  }

  function buildFrameSvg(season, w, h, isDark) {
    const rng = seededRand(season.charCodeAt(0) * 131 + Math.round(w / 10) * 17 + Math.round(h / 10));
    const defs = [];
    const parts = [];

    if (season === 'winter') {
      const strokeA = isDark ? 'rgba(186, 230, 253, 0.72)' : 'rgba(96, 165, 250, 0.56)';
      const strokeB = isDark ? 'rgba(196, 181, 253, 0.58)' : 'rgba(139, 152, 246, 0.46)';
      const glint = isDark ? '#e0f2fe' : '#93c5fd';
      const mist = isDark ? 'rgba(147, 197, 253, 0.16)' : 'rgba(147, 197, 253, 0.22)';
      const mistB = isDark ? 'rgba(196, 181, 253, 0.12)' : 'rgba(196, 181, 253, 0.18)';

      defs.push(`
        <radialGradient id="gp-f-tl" cx="0" cy="0" r="1"><stop offset="0%" stop-color="${mist}"/><stop offset="100%" stop-color="${mist}" stop-opacity="0"/></radialGradient>
        <radialGradient id="gp-f-tr" cx="1" cy="0" r="1"><stop offset="0%" stop-color="${mistB}"/><stop offset="100%" stop-color="${mistB}" stop-opacity="0"/></radialGradient>
        <linearGradient id="gp-icicle-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${isDark ? 'rgba(224,242,254,0.82)' : 'rgba(186,230,253,0.88)'}"/>
          <stop offset="55%" stop-color="${isDark ? 'rgba(147,197,253,0.48)' : 'rgba(125,211,252,0.52)'}"/>
          <stop offset="100%" stop-color="${isDark ? 'rgba(196,181,253,0.18)' : 'rgba(165,180,252,0.18)'}"/>
        </linearGradient>
      `);
      // 四角极浅冰雾光晕（完全避开中央文字区与按钮区）
      parts.push(`<rect x="0" y="0" width="84" height="36" fill="url(#gp-f-tl)"/>`);
      parts.push(`<rect x="${w - 96}" y="0" width="96" height="38" fill="url(#gp-f-tr)"/>`);
      // 四角精致霜花冰纹：严控在圆角外缘内，左上避开 "A" >=5px，右下避开红色停止钮
      parts.push(`<g transform="translate(1, 1) scale(0.68)">${frostCornerSvg(strokeA, strokeB, glint)}</g>`);
      parts.push(`<g transform="translate(${w - 1}, 1) scale(-0.74, 0.74)">${frostCornerSvg(strokeA, strokeB, glint)}</g>`);
      parts.push(`<g transform="translate(1, ${h - 1}) scale(0.50, -0.50)" opacity="0.48">${frostCornerSvg(strokeA, strokeB, glint)}</g>`);
      parts.push(`<g transform="translate(${w - 1}, ${h - 1}) scale(-0.46, -0.46)" opacity="0.44">${frostCornerSvg(strokeA, strokeB, glint)}</g>`);
      // 顶沿透亮迷你冰棱（严格控制在 y=0..11px 顶部留白带内，绝不挡文字）
      const icicleXs = [];
      const count = Math.max(7, Math.min(13, Math.floor(w / 68)));
      for (let i = 0; i < count; i++) {
        const base = 36 + ((w - 72) * (i + 0.35 + rng() * 0.45)) / count;
        icicleXs.push(base);
      }
      for (let i = 0; i < icicleXs.length; i++) {
        const ix = icicleXs[i];
        const iw = 2.2 + rng() * 2.1;
        const ih = (ix > w * 0.56 ? 6.5 : 4.8) + rng() * 5.2;
        parts.push(`
          <g>
            <path d="M ${(ix - iw).toFixed(1)} 0 Q ${(ix - iw * 0.45).toFixed(1)} ${(ih * 0.55).toFixed(1)} ${ix.toFixed(1)} ${ih.toFixed(1)} Q ${(ix + iw * 0.45).toFixed(1)} ${(ih * 0.55).toFixed(1)} ${(ix + iw).toFixed(1)} 0 Z" fill="url(#gp-icicle-g)" stroke="${strokeA}" stroke-width="0.55"/>
            <line x1="${(ix - iw * 0.22).toFixed(1)}" y1="1" x2="${ix.toFixed(1)}" y2="${(ih * 0.72).toFixed(1)}" stroke="#fff" stroke-width="0.6" opacity="${isDark ? '0.62' : '0.88'}"/>
          </g>
        `);
      }
      // 角落星芒冰晶微闪
      parts.push(`<path class="gp-twinkle-b" d="M ${w - 42} 13 L ${w - 40.8} 15.6 L ${w - 38.2} 16.8 L ${w - 40.8} 18 L ${w - 42} 20.6 L ${w - 43.2} 18 L ${w - 45.8} 16.8 L ${w - 43.2} 15.6 Z" fill="${glint}" opacity="0.65"/>`);
      parts.push(`<circle cx="${w - 18}" cy="${h - 14}" r="1.4" fill="${glint}" opacity="0.45"/>`);
      parts.push(`<circle cx="24" cy="${h - 11}" r="1.2" fill="${glint}" opacity="0.38"/>`);
    } else if (season === 'spring') {
      const mist = isDark ? 'rgba(244, 114, 182, 0.14)' : 'rgba(251, 207, 232, 0.34)';
      defs.push(`<radialGradient id="gp-sp-tl" cx="0" cy="0" r="1"><stop offset="0%" stop-color="${mist}"/><stop offset="100%" stop-color="${mist}" stop-opacity="0"/></radialGradient>`);
      defs.push(`<radialGradient id="gp-sp-br" cx="1" cy="1" r="1"><stop offset="0%" stop-color="${mist}"/><stop offset="100%" stop-color="${mist}" stop-opacity="0"/></radialGradient>`);
      parts.push(`<rect x="0" y="0" width="90" height="40" fill="url(#gp-sp-tl)"/>`);
      parts.push(`<rect x="${w - 90}" y="${h - 38}" width="90" height="38" fill="url(#gp-sp-br)"/>`);
      parts.push(`<g transform="translate(14, 10) scale(0.88)" opacity="${isDark ? '0.76' : '0.86'}">${sakuraBloomSvg('#f9a8d4', '#fde68a')}</g>`);
      parts.push(`<g transform="translate(25, 7) rotate(32) scale(0.62)" opacity="0.72">${sakuraPetalSvg('#f472b6')}</g>`);
      parts.push(`<g transform="translate(${w - 16}, 10) rotate(-22) scale(0.86)" opacity="${isDark ? '0.78' : '0.88'}">${sakuraBloomSvg('#f9a8d4', '#fde047')}</g>`);
      parts.push(`<g transform="translate(${w - 28}, 14) rotate(48) scale(0.64)" opacity="0.74">${sakuraPetalSvg('#f472b6')}</g>`);
    } else if (season === 'summer') {
      const mist = isDark ? 'rgba(52, 211, 153, 0.14)' : 'rgba(167, 243, 208, 0.32)';
      defs.push(`<radialGradient id="gp-su-tl" cx="0" cy="0" r="1"><stop offset="0%" stop-color="${mist}"/><stop offset="100%" stop-color="${mist}" stop-opacity="0"/></radialGradient>`);
      defs.push(`<radialGradient id="gp-su-tr" cx="1" cy="0" r="1"><stop offset="0%" stop-color="${mist}"/><stop offset="100%" stop-color="${mist}" stop-opacity="0"/></radialGradient>`);
      parts.push(`<rect x="0" y="0" width="92" height="40" fill="url(#gp-su-tl)"/>`);
      parts.push(`<rect x="${w - 92}" y="0" width="92" height="40" fill="url(#gp-su-tr)"/>`);
      parts.push(`<g transform="translate(16, 11) rotate(-18) scale(0.95)" opacity="${isDark ? '0.68' : '0.72'}">${cloverSvg(isDark ? '#4ade80' : '#34d399')}</g>`);
      parts.push(`<g transform="translate(${w - 18}, 12) rotate(24) scale(0.85)" opacity="${isDark ? '0.68' : '0.72'}">${cloverSvg(isDark ? '#6ee7b7' : '#10b981')}</g>`);
      parts.push(`<circle class="gp-twinkle" cx="30" cy="10" r="2.2" fill="#fde047" opacity="0.65"/>`);
      parts.push(`<circle class="gp-twinkle-b" cx="${w - 34}" cy="13" r="2.0" fill="#86efac" opacity="0.65"/>`);
    } else if (season === 'autumn') {
      const mist = isDark ? 'rgba(245, 158, 11, 0.15)' : 'rgba(253, 230, 138, 0.36)';
      defs.push(`<radialGradient id="gp-au-tl" cx="0" cy="0" r="1"><stop offset="0%" stop-color="${mist}"/><stop offset="100%" stop-color="${mist}" stop-opacity="0"/></radialGradient>`);
      defs.push(`<radialGradient id="gp-au-tr" cx="1" cy="0" r="1"><stop offset="0%" stop-color="${mist}"/><stop offset="100%" stop-color="${mist}" stop-opacity="0"/></radialGradient>`);
      parts.push(`<rect x="0" y="0" width="94" height="42" fill="url(#gp-au-tl)"/>`);
      parts.push(`<rect x="${w - 94}" y="0" width="94" height="42" fill="url(#gp-au-tr)"/>`);
      parts.push(`<g transform="translate(16, 11) rotate(-26) scale(0.92)" opacity="${isDark ? '0.78' : '0.84'}">${mapleLeafSvg('#ea580c', '#fde68a')}</g>`);
      parts.push(`<g transform="translate(29, 8) rotate(35) scale(0.68)" opacity="0.72">${ginkgoLeafSvg('#f59e0b', '#fef3c7')}</g>`);
      parts.push(`<g transform="translate(${w - 18}, 11) rotate(24) scale(0.86)" opacity="${isDark ? '0.78' : '0.84'}">${ginkgoLeafSvg('#fbbf24', '#fffbeb')}</g>`);
      parts.push(`<g transform="translate(${w - 32}, 13) rotate(-42) scale(0.66)" opacity="0.74">${mapleLeafSvg('#dc2626', '#fde68a')}</g>`);
    }

    return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><defs>${defs.join('')}</defs>${parts.join('')}</svg>`;
  }

  function buildFloorSvg(season, w, isDark) {
    const H = 36;
    const BASE = 24; // 与输入框顶部边缘精准贴合，向下留 12px 给左右肩部垂雪/花藤自然包裹
    const rng = seededRand(season.charCodeAt(0) * 997 + Math.round(w));
    const parts = [];
    const endFade = `
      <defs>
        <linearGradient id="gp-snow-back" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${isDark ? '#c7d2fe' : '#e0ecff'}"/>
          <stop offset="100%" stop-color="${isDark ? '#818cf8' : '#c7d2fe'}"/>
        </linearGradient>
        <linearGradient id="gp-snow-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${isDark ? '#f0f7ff' : '#ffffff'}"/>
          <stop offset="62%" stop-color="${isDark ? '#d2e2fc' : '#eef5ff'}"/>
          <stop offset="100%" stop-color="${isDark ? '#9fb5e6' : '#d2dff9'}"/>
        </linearGradient>
        <linearGradient id="gp-grass-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${isDark ? '#4ade80' : '#86efac'}"/>
          <stop offset="100%" stop-color="${isDark ? '#15803d' : '#22c55e'}"/>
        </linearGradient>
        <linearGradient id="gp-spring-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${isDark ? '#86efac' : '#bbf7d0'}"/>
          <stop offset="100%" stop-color="${isDark ? '#166534' : '#4ade80'}"/>
        </linearGradient>
        <linearGradient id="gp-autumn-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${isDark ? '#d97706' : '#fcd34d'}"/>
          <stop offset="100%" stop-color="${isDark ? '#92400e' : '#d97706'}"/>
        </linearGradient>
        <linearGradient id="gp-fade-l" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#000" stop-opacity="0"/>
          <stop offset="4%" stop-color="#fff" stop-opacity="1"/>
          <stop offset="96%" stop-color="#fff" stop-opacity="1"/>
          <stop offset="100%" stop-color="#000" stop-opacity="0"/>
        </linearGradient>
        <mask id="gp-edge-mask">
          <rect x="0" y="0" width="${w}" height="${H}" fill="url(#gp-fade-l)"/>
        </mask>
      </defs>
    `;

    if (season === 'winter') {
      // 后层冷冰蓝远景雪丘（增强蓬松立体层次）
      let dBack = `M 4 ${BASE + 2} L 4 ${BASE - 3}`;
      const stepB = 46;
      for (let x = 4; x < w - 4; x += stepB) {
        const nx = Math.min(w - 4, x + stepB);
        const mid = (x + nx) / 2;
        const mH = (x > w * 0.55 ? 6.5 : 3.8) + rng() * 5.2;
        dBack += ` Q ${mid.toFixed(1)} ${(BASE - 2 - mH).toFixed(1)} ${nx.toFixed(1)} ${(BASE - 2.5 - rng() * 2).toFixed(1)}`;
      }
      dBack += ` L ${w - 4} ${BASE + 2} Z`;
      parts.push(`<path d="${dBack}" fill="url(#gp-snow-back)" opacity="${isDark ? '0.45' : '0.58'}"/>`);

      // 前层主积雪毯 + 下沿垂挂小雪浪（柔和搭在输入框顶部圆角上）
      let d = `M 2 ${BASE + 4} Q 6 ${BASE - 4} 16 ${BASE - 5}`;
      const step = 32;
      for (let x = 16; x < w - 16; x += step) {
        const nx = Math.min(w - 16, x + step);
        const mid = (x + nx) / 2;
        const mound = (x > w * 0.56 ? 5.2 : 2.6) + rng() * 4.8;
        d += ` Q ${mid.toFixed(1)} ${(BASE - 2.5 - mound).toFixed(1)} ${nx.toFixed(1)} ${(BASE - 2.6 - rng() * 2.1).toFixed(1)}`;
      }
      d += ` Q ${w - 6} ${BASE - 4} ${w - 2} ${BASE + 4}`;
      // 底缘柔和起伏小垂雪瓣
      for (let x = w - 2; x > 2; x -= 44) {
        const nx = Math.max(2, x - 44);
        const mid = (x + nx) / 2;
        const drop = (x < 36 || x > w - 36) ? 6.5 : (2.2 + rng() * 3.0);
        d += ` Q ${mid.toFixed(1)} ${(BASE + drop).toFixed(1)} ${nx.toFixed(1)} ${(BASE + 1.2).toFixed(1)}`;
      }
      d += ` Z`;
      parts.push(`<path d="${d}" fill="url(#gp-snow-g)" stroke="${isDark ? 'rgba(186,230,253,0.42)' : 'rgba(147,197,253,0.52)'}" stroke-width="0.75" opacity="0.97"/>`);

      // 顶面高光雪脊
      let hi = `M 14 ${BASE - 4.2}`;
      for (let x = 14; x < w - 14; x += step) {
        const nx = Math.min(w - 14, x + step);
        const mid = (x + nx) / 2;
        hi += ` Q ${mid.toFixed(1)} ${(BASE - 7.8 - rng() * 2.8).toFixed(1)} ${nx.toFixed(1)} ${(BASE - 4.0 - rng() * 1.4).toFixed(1)}`;
      }
      parts.push(`<path d="${hi}" fill="none" stroke="${isDark ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.98)'}" stroke-width="1.5" stroke-linecap="round"/>`);

      // 细碎雪晶闪烁点（右侧小雪人升级为独立可点击摆件 #gemini-pet-prop）
      const count = Math.max(6, Math.floor(w / 82));
      for (let i = 0; i < count; i++) {
        const sx = 24 + rng() * (w - 58);
        const sy = BASE - 8 + rng() * 8;
        const tw = i % 2 === 0 ? 'gp-twinkle' : 'gp-twinkle-b';
        parts.push(`<path class="${tw}" d="M ${sx.toFixed(1)} ${(sy - 2.3).toFixed(1)} L ${(sx + 0.7).toFixed(1)} ${(sy - 0.7).toFixed(1)} L ${(sx + 2.3).toFixed(1)} ${sy.toFixed(1)} L ${(sx + 0.7).toFixed(1)} ${(sy + 0.7).toFixed(1)} L ${sx.toFixed(1)} ${(sy + 2.3).toFixed(1)} L ${(sx - 0.7).toFixed(1)} ${(sy + 0.7).toFixed(1)} L ${(sx - 2.3).toFixed(1)} ${sy.toFixed(1)} L ${(sx - 0.7).toFixed(1)} ${(sy - 0.7).toFixed(1)} Z" fill="${isDark ? '#e0f2fe' : '#93c5fd'}" opacity="0.82"/>`);
      }
    } else if (season === 'autumn') {
      // 暖金秋径 + 真实雕刻枫叶与银杏叶
      let d = `M 4 ${BASE + 2} L 4 ${BASE - 3}`;
      for (let x = 4; x < w - 4; x += 36) {
        const nx = Math.min(w - 4, x + 36);
        d += ` Q ${((x + nx) / 2).toFixed(1)} ${(BASE - 5.6 - rng() * 2.6).toFixed(1)} ${nx.toFixed(1)} ${BASE - 2.5}`;
      }
      d += ` L ${w - 4} ${BASE + 2} Z`;
      parts.push(`<path d="${d}" fill="url(#gp-autumn-g)" opacity="0.72"/>`);
      const mapleCols = ['#ea580c', '#dc2626', '#c2410c', '#f97316'];
      const ginkgoCols = ['#f59e0b', '#fbbf24', '#eab308'];
      const leafCount = Math.max(11, Math.floor(w / 46));
      for (let i = 0; i < leafCount; i++) {
        const lx = 18 + rng() * (w - 36);
        const ly = BASE - 8 + rng() * 8;
        const rot = Math.round(rng() * 110 - 55);
        const sc = 0.72 + rng() * 0.42;
        const shape = i % 2 === 0
          ? mapleLeafSvg(mapleCols[i % mapleCols.length], '#fde68a')
          : ginkgoLeafSvg(ginkgoCols[i % ginkgoCols.length], '#fef9c3');
        parts.push(`<g transform="translate(${lx.toFixed(1)}, ${ly.toFixed(1)}) rotate(${rot}) scale(${sc.toFixed(2)})" opacity="0.92">${shape}</g>`);
      }
    } else if (season === 'spring') {
      // 嫩绿春草 + 五瓣缺口樱花与飘落花瓣
      let d = `M 4 ${BASE + 2} L 4 ${BASE - 3}`;
      for (let x = 4; x < w - 4; x += 30) {
        const nx = Math.min(w - 4, x + 30);
        d += ` Q ${((x + nx) / 2).toFixed(1)} ${(BASE - 6.0 - rng() * 2.4).toFixed(1)} ${nx.toFixed(1)} ${BASE - 2.6}`;
      }
      d += ` L ${w - 4} ${BASE + 2} Z`;
      parts.push(`<path d="${d}" fill="url(#gp-spring-g)" opacity="0.74"/>`);
      const bladeCount = Math.max(12, Math.floor(w / 44));
      for (let i = 0; i < bladeCount; i++) {
        const gx = 16 + rng() * (w - 32);
        const gh = 5.5 + rng() * 6.5;
        const lean = (rng() > 0.5 ? 1 : -1) * (2.4 + rng() * 3.2);
        const col = isDark ? '#4ade80' : (i % 2 === 0 ? '#22c55e' : '#16a34a');
        parts.push(`<path d="M ${(gx - 1.1).toFixed(1)} ${BASE - 1} Q ${(gx + lean * 0.45).toFixed(1)} ${(BASE - 1 - gh * 0.65).toFixed(1)} ${(gx + lean).toFixed(1)} ${(BASE - 1.5 - gh).toFixed(1)} Q ${(gx + lean * 0.35 + 1.0).toFixed(1)} ${(BASE - 1 - gh * 0.55).toFixed(1)} ${(gx + 1.1).toFixed(1)} ${BASE - 1} Z" fill="${col}" opacity="0.78"/>`);
      }
      const petalColors = ['#fbcfe8', '#f9a8d4', '#fce7f3', '#f472b6'];
      const pCount = Math.max(10, Math.floor(w / 52));
      for (let i = 0; i < pCount; i++) {
        const px = 18 + rng() * (w - 36);
        const py = BASE - 9 + rng() * 8;
        const rot = Math.round(rng() * 160 - 80);
        const shape = i % 3 === 0
          ? sakuraBloomSvg(petalColors[i % petalColors.length], '#fde047')
          : sakuraPetalSvg(petalColors[i % petalColors.length]);
        parts.push(`<g transform="translate(${px.toFixed(1)}, ${py.toFixed(1)}) rotate(${rot}) scale(${(i % 3 === 0 ? 0.74 : 0.92)})" opacity="0.93">${shape}</g>`);
      }
    } else if (season === 'summer') {
      // 清爽薄荷草坪 + 三叶草 + 小雏菊 + 萤火微光点
      let d = `M 4 ${BASE + 2} L 4 ${BASE - 3.5}`;
      for (let x = 4; x < w - 4; x += 28) {
        const nx = Math.min(w - 4, x + 28);
        d += ` Q ${((x + nx) / 2).toFixed(1)} ${(BASE - 6.4 - rng() * 2.6).toFixed(1)} ${nx.toFixed(1)} ${BASE - 3.0}`;
      }
      d += ` L ${w - 4} ${BASE + 2} Z`;
      parts.push(`<path d="${d}" fill="url(#gp-grass-g)" opacity="0.76"/>`);
      const cloverCount = Math.max(5, Math.floor(w / 100));
      for (let i = 0; i < cloverCount; i++) {
        const cx = 24 + rng() * (w - 48);
        const cy = BASE - 7 + rng() * 3;
        parts.push(`<g transform="translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) rotate(${Math.round(rng() * 30 - 15)}) scale(0.85)" opacity="0.86">${cloverSvg(isDark ? '#86efac' : '#16a34a')}</g>`);
      }
      const daisyCount = Math.max(4, Math.floor(w / 115));
      for (let i = 0; i < daisyCount; i++) {
        const dx = 32 + rng() * (w - 64);
        const dy = BASE - 10 + rng() * 3.5;
        const pStroke = isDark ? 'rgba(134, 239, 172, 0.35)' : 'rgba(74, 124, 89, 0.44)';
        parts.push(`
          <g transform="translate(${dx.toFixed(1)}, ${dy.toFixed(1)})">
            <line x1="0" y1="1.5" x2="0" y2="9.5" stroke="#16a34a" stroke-width="1.2"/>
            <circle cx="-2.4" cy="0" r="2.0" fill="#fffdf4" stroke="${pStroke}" stroke-width="0.65"/>
            <circle cx="2.4" cy="0" r="2.0" fill="#fffdf4" stroke="${pStroke}" stroke-width="0.65"/>
            <circle cx="0" cy="-2.4" r="2.0" fill="#fffdf4" stroke="${pStroke}" stroke-width="0.65"/>
            <circle cx="0" cy="2.4" r="2.0" fill="#fffdf4" stroke="${pStroke}" stroke-width="0.65"/>
            <circle cx="0" cy="0" r="1.65" fill="#facc15" stroke="#ca8a04" stroke-width="0.35"/>
          </g>
        `);
      }
    }

    return `<svg viewBox="0 0 ${w} ${H}" preserveAspectRatio="none">${endFade}<g mask="url(#gp-edge-mask)">${parts.join('')}</g></svg>`;
  }

  let lastFloorKey = '';
  let lastFrameKey = '';
  let lastPropKey = '';
  let lastToyKey = '';
  let lastSkyKey = '';

  const PERSONA_QUOTES = {
    tsundere: {
      zh: {
        high: ['「哼，额度还多着呢…才不是特意留给你的！」', '「别太得意啦，写错 Bug 本喵可不管哦~」'],
        mid: ['「勉勉强强陪你继续敲代码好啦…」'],
        low: ['「喂！快没额度了，快去休息一下啦笨蛋！」'],
        toy: { winter: '「才、才没有觉得烤火很舒服呢…暖呼呼的。」', spring: '「哼，风筝飞这么高都是风的功劳！」', summer: '「切，风车吹过来还挺凉快的嘛~」', autumn: '「哇！落叶弄到本喵头发上了啦！」' },
      },
      en: {
        high: ['“Hmph, plenty of quota left… not like I saved it for you!”'],
        mid: ['“F-fine, I guess I can keep coding with you…”'],
        low: ['“Hey! Quota’s getting low—take a break, dummy!”'],
        toy: { winter: '“I-it’s not like this campfire feels cozy or anything!”', spring: '“Hmph, the kite only flew that high because of the wind!”', summer: '“Okay fine, that pinwheel breeze is kinda nice~”', autumn: '“Eek! Leaves got in my hair!”' },
      },
    },
    sweet: {
      zh: {
        high: ['「今天也要和最喜欢的主人一起加油喵~ ♥」', '「能量满满！随时为你点亮星轨 ✦」'],
        mid: ['「写代码辛苦啦，累了就摸摸本喵的头哦~」'],
        low: ['「额度有点少啦，陪我歇一会儿好不好？♥」'],
        toy: { winter: '「和主人一起围着小篝火真幸福呀~ 🔥」', spring: '「春风好温柔，风筝飞到云朵边啦~ 🪁」', summer: '「转转风车，烦恼都吹走咯~ 🌀」', autumn: '「软绵绵的落叶堆，要不要一起跳呀~ 🍂」' },
      },
      en: {
        high: ['“Cheering for my favorite human today~ ♥”'],
        mid: ['“You’re doing great—pat my head whenever you need a boost~”'],
        low: ['“Quota’s getting sleepy… let’s rest together for a bit? ♥”'],
        toy: { winter: '“Sitting by the warm fire with you feels so happy~ 🔥”', spring: '“Such a gentle breeze—our kite touched the clouds~ 🪁”', summer: '“Spin away all the stress with this cool breeze~ 🌀”', autumn: '“Soft crispy leaves—jump in with me! 🍂”' },
      },
    },
    snarky: {
      zh: {
        high: ['「额度管够，就看你今天能造几个新 Bug 咯~」'],
        mid: ['「半管血了，建议先别随便重构祖传代码哦。」'],
        low: ['「额度报警啦！再不休息你的代码都要哭了。」'],
        toy: { winter: '「烤火挺暖，就是别把生产环境也点着了~」', spring: '「风筝线握紧点，别像指针一样跑飞咯。」', summer: '「风车转挺快，比你的构建速度快多了。」', autumn: '「落叶掉这么多，像不像你的 TODO 列表？」' },
      },
      en: {
        high: ['“Plenty of quota left—let’s see how many bugs you ship today~”'],
        mid: ['“Half tank. Maybe don’t refactor legacy code right now.”'],
        low: ['“Quota alarm! Even your linter looks tired.”'],
        toy: { winter: '“Cozy fire—just don’t set prod ablaze too~”', spring: '“Hold that string tight, unlike a dangling pointer.”', summer: '“Still spins faster than your build pipeline.”', autumn: '“So many falling leaves… kinda like your TODO list.”' },
      },
    },
  };
  let customQuotes = null;
  try {
    const rawQ = localStorage.getItem(QUOTES_STORAGE_KEY);
    if (rawQ) {
      const parsed = JSON.parse(rawQ);
      if (parsed && typeof parsed === 'object') customQuotes = parsed;
    }
  } catch (_) {}

  function getPersonaLine(bucket, fallback) {
    const p = state.prefs.persona;
    const isZh = state.prefs.lang === 'zh';
    if (p === 'custom' && customQuotes) {
      const arr = customQuotes[bucket];
      if (Array.isArray(arr) && arr.length > 0) {
        const s = String(arr[Math.floor(Math.random() * arr.length)] || '').trim();
        if (s) return s;
      }
    }
    const preset = PERSONA_QUOTES[p];
    if (preset) {
      const pool = (isZh ? preset.zh : preset.en)?.[bucket];
      if (Array.isArray(pool) && pool.length > 0) {
        return pool[Math.floor(Math.random() * pool.length)];
      }
    }
    return fallback;
  }

  function buildToySvg(season, isDark) {
    if (season === 'winter') {
      const stroke = isDark ? '#42201d' : '#5b312a';
      const stoneA = isDark ? '#64748b' : '#94a3b8';
      const stoneB = isDark ? '#94a3b8' : '#cbd5e1';
      return `<svg viewBox="0 0 56 54" aria-hidden="true">
        <defs>
          <radialGradient id="gp-toy-ember" cx="50%" cy="62%" r="55%">
            <stop offset="0%" stop-color="#fde047" stop-opacity="0.95"/>
            <stop offset="48%" stop-color="#f97316" stop-opacity="0.72"/>
            <stop offset="100%" stop-color="#991b1b" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="gp-toy-log-a" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#b4532a"/>
            <stop offset="55%" stop-color="#8b3a22"/>
            <stop offset="100%" stop-color="#582319"/>
          </linearGradient>
          <linearGradient id="gp-toy-log-b" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#c96a38"/>
            <stop offset="55%" stop-color="#9a4224"/>
            <stop offset="100%" stop-color="#60261b"/>
          </linearGradient>
          <linearGradient id="gp-toy-flame-o" x1="50%" y1="100%" x2="50%" y2="0%">
            <stop offset="0%" stop-color="#ea580c"/>
            <stop offset="46%" stop-color="#fb923c"/>
            <stop offset="100%" stop-color="#fb7185"/>
          </linearGradient>
          <linearGradient id="gp-toy-flame-m" x1="50%" y1="100%" x2="50%" y2="0%">
            <stop offset="0%" stop-color="#f59e0b"/>
            <stop offset="58%" stop-color="#fde047"/>
            <stop offset="100%" stop-color="#fef08a"/>
          </linearGradient>
          <linearGradient id="gp-toy-flame-i" x1="50%" y1="100%" x2="50%" y2="0%">
            <stop offset="0%" stop-color="#fef3c7"/>
            <stop offset="100%" stop-color="#ffffff"/>
          </linearGradient>
          <radialGradient id="gp-toy-stone-l" cx="72%" cy="32%" r="72%">
            <stop offset="0%" stop-color="#fdba74"/>
            <stop offset="46%" stop-color="${stoneB}"/>
            <stop offset="100%" stop-color="${stoneA}"/>
          </radialGradient>
          <radialGradient id="gp-toy-stone-r" cx="28%" cy="32%" r="72%">
            <stop offset="0%" stop-color="#fdba74"/>
            <stop offset="46%" stop-color="${stoneB}"/>
            <stop offset="100%" stop-color="${stoneA}"/>
          </radialGradient>
          <radialGradient id="gp-toy-melt" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="${isDark ? '#93c5fd' : '#bfdbfe'}" stop-opacity="${isDark ? '0.26' : '0.62'}"/>
            <stop offset="68%" stop-color="${isDark ? '#60a5fa' : '#dbeafe'}" stop-opacity="${isDark ? '0.12' : '0.32'}"/>
            <stop offset="100%" stop-color="#dbeafe" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <!-- 微微融化的雪坑边缘（柔边渐变无硬底边） -->
        <ellipse cx="28" cy="46.2" rx="22" ry="4.4" fill="url(#gp-toy-melt)"/>
        <ellipse cx="28" cy="45.6" rx="16.5" ry="2.9" fill="rgba(91, 49, 42, 0.22)"/>
        <!-- 后排小鹅卵石 -->
        <ellipse cx="14.5" cy="42.5" rx="4.2" ry="3" fill="url(#gp-toy-stone-l)" stroke="${stroke}" stroke-width="1.15"/>
        <ellipse cx="41.5" cy="42.5" rx="4.2" ry="3" fill="url(#gp-toy-stone-r)" stroke="${stroke}" stroke-width="1.15"/>
        <!-- 木缝暗红余烬底光 -->
        <ellipse cx="28" cy="42.5" rx="11.5" ry="4.5" fill="url(#gp-toy-ember)"/>
        <!-- 左上至右下交叉原木（带木纹与年轮切面） -->
        <g transform="rotate(-11 28 41)">
          <rect x="11" y="38.2" width="33" height="6.2" rx="3.1" fill="url(#gp-toy-log-a)" stroke="${stroke}" stroke-width="1.25"/>
          <path d="M16 40.3 Q24 39.6 32 40.6" fill="none" stroke="rgba(254, 215, 170, 0.38)" stroke-width="0.9" stroke-linecap="round"/>
          <ellipse cx="42.6" cy="41.3" rx="2.1" ry="2.9" fill="#f3cfa0" stroke="${stroke}" stroke-width="1.1"/>
          <ellipse cx="42.6" cy="41.3" rx="0.9" ry="1.3" fill="none" stroke="#9a4224" stroke-width="0.7"/>
        </g>
        <!-- 右上至左下交叉原木 -->
        <g transform="rotate(11 28 41.5)">
          <rect x="12" y="38.5" width="33" height="6.2" rx="3.1" fill="url(#gp-toy-log-b)" stroke="${stroke}" stroke-width="1.25"/>
          <path d="M21 40.5 Q29 39.8 38 40.8" fill="none" stroke="rgba(255, 237, 213, 0.42)" stroke-width="0.9" stroke-linecap="round"/>
          <ellipse cx="13.4" cy="41.6" rx="2.1" ry="2.9" fill="#f5d5a8" stroke="${stroke}" stroke-width="1.1"/>
          <ellipse cx="13.4" cy="41.6" rx="0.9" ry="1.3" fill="none" stroke="#9a4224" stroke-width="0.7"/>
        </g>
        <!-- 多层手绘错位摇曳火舌 -->
        <g class="gp-flame-outer">
          <path d="M28 10 C34.5 17.5, 40 24.5, 38.2 34.5 C36.8 40.5, 19.2 40.5, 17.8 34.5 C16 25.5, 20.5 21.5, 22.8 17.5 C23.2 21, 25.2 21.2, 26.2 18.2 C27 15.6, 26.8 12.6, 28 10 Z" fill="url(#gp-toy-flame-o)" stroke="${stroke}" stroke-width="1.25" stroke-linejoin="round"/>
        </g>
        <g class="gp-flame-mid">
          <path d="M28.2 17.5 C33 23.2, 35.6 28.5, 34 35.8 C32.6 39.8, 23.4 39.8, 22 35.8 C20.4 29.2, 23.4 24.6, 25.6 21.8 C26.2 23.8, 27.4 23.2, 28.2 17.5 Z" fill="url(#gp-toy-flame-m)"/>
        </g>
        <g class="gp-flame-core">
          <path d="M28 26.2 C30.6 29.8, 31.6 33.4, 30.2 37.2 C29.2 39, 26.8 39, 25.8 37.2 C24.4 33.6, 25.6 29.8, 28 26.2 Z" fill="url(#gp-toy-flame-i)"/>
        </g>
        <!-- 飞溅迷你火苗 -->
        <g class="gp-flame-wisp-a">
          <path d="M18.2 22.5 C19.5 24.2, 19.8 25.8, 18.2 26.6 C16.6 25.8, 16.9 24.2, 18.2 22.5 Z" fill="#fb923c"/>
        </g>
        <g class="gp-flame-wisp-b">
          <path d="M37.8 19.8 C39.1 21.4, 39.4 23, 37.8 23.8 C36.2 23, 36.5 21.4, 37.8 19.8 Z" fill="#fde047"/>
        </g>
        <!-- 前排圆润受光小鹅卵石 -->
        <ellipse cx="19.5" cy="46.2" rx="4.6" ry="3.2" fill="url(#gp-toy-stone-l)" stroke="${stroke}" stroke-width="1.2"/>
        <ellipse cx="28.2" cy="47.2" rx="4.9" ry="3.1" fill="url(#gp-toy-stone-l)" stroke="${stroke}" stroke-width="1.2"/>
        <ellipse cx="36.8" cy="46.1" rx="4.5" ry="3.1" fill="url(#gp-toy-stone-r)" stroke="${stroke}" stroke-width="1.2"/>
        <circle cx="20.6" cy="45.1" r="0.9" fill="rgba(255, 247, 237, 0.72)"/>
        <circle cx="28.2" cy="46.1" r="1" fill="rgba(255, 247, 237, 0.78)"/>
        <circle cx="35.7" cy="45.1" r="0.9" fill="rgba(255, 247, 237, 0.72)"/>
      </svg>`;
    }
    if (season === 'spring') {
      const stroke = isDark ? '#542646' : '#6e3558';
      const strCol = isDark ? 'rgba(249, 168, 212, 0.72)' : 'rgba(157, 78, 122, 0.68)';
      return `<svg viewBox="0 0 56 54" aria-hidden="true">
        <defs>
          <linearGradient id="gp-toy-kite-tr" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#fda4af"/>
            <stop offset="100%" stop-color="#f472b6"/>
          </linearGradient>
          <linearGradient id="gp-toy-kite-tl" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#fff1f5"/>
            <stop offset="100%" stop-color="#fbcfe8"/>
          </linearGradient>
          <linearGradient id="gp-toy-kite-bl" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#f3e8ff"/>
            <stop offset="100%" stop-color="#c4b5fd"/>
          </linearGradient>
          <linearGradient id="gp-toy-kite-br" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#fbcfe8"/>
            <stop offset="100%" stop-color="#e879f9"/>
          </linearGradient>
          <linearGradient id="gp-toy-peg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#e9c496"/>
            <stop offset="100%" stop-color="#b57c4c"/>
          </linearGradient>
        </defs>
        <!-- 草坪小木桩与一朵小樱花 -->
        <ellipse cx="16.5" cy="49.5" rx="7.5" ry="2.2" fill="rgba(16, 185, 129, 0.24)"/>
        <rect x="14.5" y="42.5" width="3.8" height="7.2" rx="1.6" fill="url(#gp-toy-peg)" stroke="${stroke}" stroke-width="1.1"/>
        <g transform="translate(21.2 47.2)">
          <circle cx="0" cy="-2.2" r="1.8" fill="#fbcfe8" stroke="${stroke}" stroke-width="0.65"/>
          <circle cx="2.1" cy="-0.6" r="1.8" fill="#f9a8d4" stroke="${stroke}" stroke-width="0.65"/>
          <circle cx="1.3" cy="1.8" r="1.8" fill="#fbcfe8" stroke="${stroke}" stroke-width="0.65"/>
          <circle cx="-1.3" cy="1.8" r="1.8" fill="#f9a8d4" stroke="${stroke}" stroke-width="0.65"/>
          <circle cx="-2.1" cy="-0.6" r="1.8" fill="#fbcfe8" stroke="${stroke}" stroke-width="0.65"/>
          <circle cx="0" cy="0" r="1.15" fill="#fde047"/>
        </g>
        <!-- 风筝本体 + 弧线 + 飘带 -->
        <g class="gp-kite-body">
          <!-- 优雅弧形细风筝线 -->
          <path d="M16.6 44.6 Q15.5 34, 29.8 18.8" fill="none" stroke="${strCol}" stroke-width="1.1" stroke-linecap="round"/>
          <!-- 双层丝带长尾 -->
          <g class="gp-kite-tail">
            <path d="M31 28.5 C36 31.5, 31.5 36.2, 37.5 39.2 C41 40.8, 39.5 44.5, 43.2 45.8" fill="none" stroke="#f9a8d4" stroke-width="2.1" stroke-linecap="round"/>
            <path d="M31 28.5 C36 31.5, 31.5 36.2, 37.5 39.2 C41 40.8, 39.5 44.5, 43.2 45.8" fill="none" stroke="${stroke}" stroke-width="0.7" stroke-linecap="round" opacity="0.55"/>
            <path d="M31.4 28.2 C38.5 30, 36.5 35.2, 42.5 36.8" fill="none" stroke="${stroke}" stroke-width="2.5" stroke-linecap="round" opacity="0.62"/>
            <path d="M31.4 28.2 C38.5 30, 36.5 35.2, 42.5 36.8" fill="none" stroke="#d8b4fe" stroke-width="1.35" stroke-linecap="round"/>
            <!-- 尾巴小蝴蝶结 -->
            <path d="M33.2 33.4 L31 32 L31.2 34.8 Z M33.2 33.4 L35.5 32.1 L35.2 34.9 Z" fill="#fef08a" stroke="${stroke}" stroke-width="0.7" stroke-linejoin="round"/>
            <path d="M38.2 39.4 L36 38.2 L36.3 40.8 Z M38.2 39.4 L40.5 38.1 L40.2 40.8 Z" fill="#f472b6" stroke="${stroke}" stroke-width="0.7" stroke-linejoin="round"/>
            <path d="M41.8 44.6 L40 43.6 L40.3 45.8 Z M41.8 44.6 L43.8 43.7 L43.4 45.9 Z" fill="#ddd6fe" stroke="${stroke}" stroke-width="0.7" stroke-linejoin="round"/>
          </g>
          <!-- 两侧迷你流苏 -->
          <path d="M16.2 15.8 Q12.8 18.8, 13.8 22.5" fill="none" stroke="#f9a8d4" stroke-width="1.6" stroke-linecap="round"/>
          <path d="M43.8 15.8 Q46.8 18.6, 46 22.2" fill="none" stroke="#c4b5fd" stroke-width="1.6" stroke-linecap="round"/>
          <!-- 四分区立体菱形纸鸢 -->
          <polygon points="30,4.5 44,15.8 30,15.8" fill="url(#gp-toy-kite-tr)"/>
          <polygon points="30,4.5 16,15.8 30,15.8" fill="url(#gp-toy-kite-tl)"/>
          <polygon points="30,15.8 16,15.8 30,29.5" fill="url(#gp-toy-kite-bl)"/>
          <polygon points="30,15.8 44,15.8 30,29.5" fill="url(#gp-toy-kite-br)"/>
          <!-- 纸鸢柔和反光弧与外描边 -->
          <path d="M22 13.6 Q26 10.2, 29.5 8.5" fill="none" stroke="rgba(255, 255, 255, 0.82)" stroke-width="1.4" stroke-linecap="round"/>
          <polygon points="30,4.5 44,15.8 30,29.5 16,15.8" fill="none" stroke="${stroke}" stroke-width="1.35" stroke-linejoin="round"/>
          <!-- 金色竹骨十字与中心星饰 -->
          <line x1="30" y1="5.2" x2="30" y2="28.8" stroke="#eab308" stroke-width="1.25"/>
          <path d="M16.8 15.8 Q30 13.6, 43.2 15.8" fill="none" stroke="#eab308" stroke-width="1.2"/>
          <path d="M30 12.6 L31 14.8 L33.2 15.8 L31 16.8 L30 19 L29 16.8 L26.8 15.8 L29 14.8 Z" fill="#fef08a" stroke="${stroke}" stroke-width="0.8" stroke-linejoin="round"/>
          <!-- 顶角迷你蝴蝶结 -->
          <path d="M30 4.5 L27.3 2.5 L27.8 5.4 Z M30 4.5 L32.7 2.5 L32.2 5.4 Z" fill="#f472b6" stroke="${stroke}" stroke-width="0.75" stroke-linejoin="round"/>
          <circle cx="30" cy="4.5" r="1.15" fill="#fef08a" stroke="${stroke}" stroke-width="0.65"/>
        </g>
      </svg>`;
    }
    if (season === 'summer') {
      const stroke = isDark ? '#3a2d4c' : '#4f3a59';
      const mintA = isDark ? '#4ade80' : '#34d399';
      const mintB = isDark ? '#15803d' : '#059669';
      const skyA = isDark ? '#60a5fa' : '#38bdf8';
      const skyB = isDark ? '#1d4ed8' : '#0284c7';
      const lemA = isDark ? '#facc15' : '#fde047';
      const lemB = isDark ? '#ca8a04' : '#eab308';
      const lilA = isDark ? '#c084fc' : '#d8b4fe';
      const lilB = isDark ? '#7e22ce' : '#9333ea';
      return `<svg viewBox="0 0 56 54" aria-hidden="true">
        <defs>
          <linearGradient id="gp-toy-bam" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#fde68a"/>
            <stop offset="55%" stop-color="#e9b86c"/>
            <stop offset="100%" stop-color="#b9833a"/>
          </linearGradient>
          <linearGradient id="gp-toy-pw-1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#a7f3d0"/>
            <stop offset="100%" stop-color="${mintA}"/>
          </linearGradient>
          <linearGradient id="gp-toy-pw-2" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#bae6fd"/>
            <stop offset="100%" stop-color="${skyA}"/>
          </linearGradient>
          <linearGradient id="gp-toy-pw-3" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#fef9c3"/>
            <stop offset="100%" stop-color="${lemA}"/>
          </linearGradient>
          <linearGradient id="gp-toy-pw-4" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#f3e8ff"/>
            <stop offset="100%" stop-color="${lilA}"/>
          </linearGradient>
        </defs>
        <!-- 草坪小土坡与三叶草簇 -->
        <ellipse cx="28" cy="47.5" rx="13" ry="3.2" fill="rgba(16, 185, 129, 0.25)"/>
        <path d="M18.5 47.2 Q28 41.5, 37.5 47.2 Z" fill="${isDark ? '#166534' : '#4ade80'}" stroke="${stroke}" stroke-width="1.15" stroke-linejoin="round"/>
        <g class="gp-pw-head">
          <!-- 暖蜜细竹棍（带竹节） -->
          <rect x="26.3" y="21" width="3.4" height="24.8" rx="1.7" fill="url(#gp-toy-bam)" stroke="${stroke}" stroke-width="1.15"/>
          <line x1="26.5" y1="31.5" x2="29.5" y2="31.5" stroke="${stroke}" stroke-width="0.95"/>
          <line x1="26.5" y1="39" x2="29.5" y2="39" stroke="${stroke}" stroke-width="0.95"/>
          <!-- 4 片折纸立体折叠风车叶（硬朗折痕 + 折角阴影面） -->
          <g class="gp-pw-blades">
            <!-- 上右：薄荷绿（后立纸面 + 前折角折面） -->
            <g>
              <polygon points="28,21 28,6.5 39.2,13.6 33.8,21" fill="url(#gp-toy-pw-1)" stroke="${stroke}" stroke-width="1.2" stroke-linejoin="round"/>
              <polygon points="28,21 39.2,13.6 33.8,21" fill="${mintB}" opacity="0.62" stroke="${stroke}" stroke-width="0.95" stroke-linejoin="round"/>
              <line x1="28" y1="21" x2="39.2" y2="13.6" stroke="${stroke}" stroke-width="0.9" opacity="0.72"/>
              <line x1="29.6" y1="9.2" x2="36.2" y2="13.3" stroke="rgba(255,255,255,0.72)" stroke-width="1" stroke-linecap="round"/>
            </g>
            <!-- 下右：天青蓝 -->
            <g transform="rotate(90 28 21)">
              <polygon points="28,21 28,6.5 39.2,13.6 33.8,21" fill="url(#gp-toy-pw-2)" stroke="${stroke}" stroke-width="1.2" stroke-linejoin="round"/>
              <polygon points="28,21 39.2,13.6 33.8,21" fill="${skyB}" opacity="0.58" stroke="${stroke}" stroke-width="0.95" stroke-linejoin="round"/>
              <line x1="28" y1="21" x2="39.2" y2="13.6" stroke="${stroke}" stroke-width="0.9" opacity="0.72"/>
              <line x1="29.6" y1="9.2" x2="36.2" y2="13.3" stroke="rgba(255,255,255,0.72)" stroke-width="1" stroke-linecap="round"/>
            </g>
            <!-- 下左：柠檬黄 -->
            <g transform="rotate(180 28 21)">
              <polygon points="28,21 28,6.5 39.2,13.6 33.8,21" fill="url(#gp-toy-pw-3)" stroke="${stroke}" stroke-width="1.2" stroke-linejoin="round"/>
              <polygon points="28,21 39.2,13.6 33.8,21" fill="${lemB}" opacity="0.55" stroke="${stroke}" stroke-width="0.95" stroke-linejoin="round"/>
              <line x1="28" y1="21" x2="39.2" y2="13.6" stroke="${stroke}" stroke-width="0.9" opacity="0.72"/>
              <line x1="29.6" y1="9.2" x2="36.2" y2="13.3" stroke="rgba(255,255,255,0.78)" stroke-width="1" stroke-linecap="round"/>
            </g>
            <!-- 上左：丁香紫 -->
            <g transform="rotate(270 28 21)">
              <polygon points="28,21 28,6.5 39.2,13.6 33.8,21" fill="url(#gp-toy-pw-4)" stroke="${stroke}" stroke-width="1.2" stroke-linejoin="round"/>
              <polygon points="28,21 39.2,13.6 33.8,21" fill="${lilB}" opacity="0.55" stroke="${stroke}" stroke-width="0.95" stroke-linejoin="round"/>
              <line x1="28" y1="21" x2="39.2" y2="13.6" stroke="${stroke}" stroke-width="0.9" opacity="0.72"/>
              <line x1="29.6" y1="9.2" x2="36.2" y2="13.3" stroke="rgba(255,255,255,0.72)" stroke-width="1" stroke-linecap="round"/>
            </g>
          </g>
          <!-- 圆润木质小轴心帽 -->
          <circle cx="28" cy="21" r="3.4" fill="#fff1d6" stroke="${stroke}" stroke-width="1.25"/>
          <circle cx="26.9" cy="19.9" r="1.05" fill="#ffffff"/>
        </g>
        <!-- 前景小三叶草 -->
        <g transform="translate(21.5 45.2)">
          <circle cx="-1.8" cy="0" r="1.9" fill="#34d399" stroke="${stroke}" stroke-width="0.85"/>
          <circle cx="1.8" cy="0" r="1.9" fill="#34d399" stroke="${stroke}" stroke-width="0.85"/>
          <circle cx="0" cy="-1.9" r="1.9" fill="#6ee7b7" stroke="${stroke}" stroke-width="0.85"/>
        </g>
        <g transform="translate(34.5 45.8)">
          <circle cx="-1.5" cy="0" r="1.6" fill="#22c55e" stroke="${stroke}" stroke-width="0.8"/>
          <circle cx="1.5" cy="0" r="1.6" fill="#4ade80" stroke="${stroke}" stroke-width="0.8"/>
          <circle cx="0" cy="-1.6" r="1.6" fill="#86efac" stroke="${stroke}" stroke-width="0.8"/>
        </g>
      </svg>`;
    }
    const stroke = isDark ? '#4a2118' : '#633022';
    const maple = 'M0 -9 L2 -4.2 L7.2 -5.2 L4.4 -0.8 L8.4 2.2 L3.2 3.2 L3.8 6.4 L0 4.6 L-3.8 6.4 L-3.2 3.2 L-8.4 2.2 L-4.4 -0.8 L-7.2 -5.2 L-2 -4.2 Z';
    const ginkgo = 'M0 5.5 C-5.5 3.5, -8.2 -1.2, -6.2 -5.6 C-3.6 -7.2, -1 -5.2, 0 -3.2 C1 -5.2, 3.6 -7.2, 6.2 -5.6 C8.2 -1.2, 5.5 3.5, 0 5.5 Z';
    return `<svg viewBox="0 0 56 54" aria-hidden="true">
      <defs>
        <linearGradient id="gp-toy-lf-red" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#f87171"/>
          <stop offset="100%" stop-color="#c2410c"/>
        </linearGradient>
        <linearGradient id="gp-toy-lf-org" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#fdba74"/>
          <stop offset="100%" stop-color="#ea580c"/>
        </linearGradient>
        <linearGradient id="gp-toy-lf-gld" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#fef08a"/>
          <stop offset="100%" stop-color="#eab308"/>
        </linearGradient>
        <linearGradient id="gp-toy-lf-amb" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#fde047"/>
          <stop offset="100%" stop-color="#d97706"/>
        </linearGradient>
        <radialGradient id="gp-toy-acorn" cx="35%" cy="32%" r="65%">
          <stop offset="0%" stop-color="#e09a5c"/>
          <stop offset="100%" stop-color="#8b4513"/>
        </radialGradient>
      </defs>
      <g class="gp-leaf-mound">
        <!-- 地面柔和落叶投影 -->
        <ellipse cx="28" cy="46.8" rx="22" ry="4" fill="rgba(124, 45, 18, 0.22)"/>
        <!-- 后层大叶片（绯红枫叶 & 琥珀银杏，底部圆润收拢不露尖刺） -->
        <g transform="translate(15.5 39.5) rotate(-26) scale(1.04)">
          <path d="${maple}" fill="url(#gp-toy-lf-red)" stroke="${stroke}" stroke-width="1.15" stroke-linejoin="round"/>
          <path d="M0 -6.2 L0 3.8 M0 -1.5 L-4.5 -3 M0 -1.5 L4.5 -3" fill="none" stroke="rgba(255, 241, 224, 0.45)" stroke-width="0.7" stroke-linecap="round"/>
        </g>
        <g transform="translate(41 39.5) rotate(26) scale(1.04)">
          <path d="${maple}" fill="url(#gp-toy-lf-red)" stroke="${stroke}" stroke-width="1.15" stroke-linejoin="round"/>
          <path d="M0 -6.2 L0 3.8 M0 -1.5 L-4.5 -3 M0 -1.5 L4.5 -3" fill="none" stroke="rgba(255, 241, 224, 0.45)" stroke-width="0.7" stroke-linecap="round"/>
        </g>
        <g transform="translate(23 34.5) rotate(-18) scale(1.12)">
          <path d="${ginkgo}" fill="url(#gp-toy-lf-amb)" stroke="${stroke}" stroke-width="1.1" stroke-linejoin="round"/>
          <path d="M0 4.5 L-3.2 -3.6 M0 4.5 L0 -2.4 M0 4.5 L3.2 -3.6" fill="none" stroke="rgba(120, 53, 15, 0.42)" stroke-width="0.65" stroke-linecap="round"/>
        </g>
        <g transform="translate(34.5 34.2) rotate(22) scale(1.12)">
          <path d="${ginkgo}" fill="url(#gp-toy-lf-gld)" stroke="${stroke}" stroke-width="1.1" stroke-linejoin="round"/>
          <path d="M0 4.5 L-3.2 -3.6 M0 4.5 L0 -2.4 M0 4.5 L3.2 -3.6" fill="none" stroke="rgba(120, 53, 15, 0.42)" stroke-width="0.65" stroke-linecap="round"/>
        </g>
        <!-- 中层交错蓬松枫叶与银杏叶 -->
        <g transform="translate(28.5 31.2) rotate(6) scale(1.05)">
          <path d="${maple}" fill="url(#gp-toy-lf-org)" stroke="${stroke}" stroke-width="1.15" stroke-linejoin="round"/>
          <path d="M0 -6 L0 3.5 M0 -1 L-4.2 -2.6 M0 -1 L4.2 -2.6" fill="none" stroke="rgba(255, 247, 237, 0.52)" stroke-width="0.7" stroke-linecap="round"/>
        </g>
        <g transform="translate(12.2 41.4) rotate(-42) scale(0.92)">
          <path d="${ginkgo}" fill="url(#gp-toy-lf-gld)" stroke="${stroke}" stroke-width="1.15" stroke-linejoin="round"/>
        </g>
        <g transform="translate(44.2 41.4) rotate(42) scale(0.92)">
          <path d="${ginkgo}" fill="url(#gp-toy-lf-amb)" stroke="${stroke}" stroke-width="1.15" stroke-linejoin="round"/>
        </g>
        <!-- 前层高光枫叶与银杏叶（贴底齐整） -->
        <g transform="translate(21 41.2) rotate(-10) scale(1.02)">
          <path d="${maple}" fill="url(#gp-toy-lf-org)" stroke="${stroke}" stroke-width="1.15" stroke-linejoin="round"/>
          <path d="M0 -6 L0 3.5 M0 -1.2 L-4.2 -2.8 M0 -1.2 L4.2 -2.8" fill="none" stroke="rgba(255, 251, 235, 0.62)" stroke-width="0.72" stroke-linecap="round"/>
        </g>
        <g transform="translate(36 41.4) rotate(14) scale(1.04)">
          <path d="${ginkgo}" fill="url(#gp-toy-lf-gld)" stroke="${stroke}" stroke-width="1.15" stroke-linejoin="round"/>
          <path d="M0 4.5 L-3 -3.5 M0 4.5 L0 -2.2 M0 4.5 L3 -3.5" fill="none" stroke="rgba(146, 64, 14, 0.42)" stroke-width="0.68" stroke-linecap="round"/>
        </g>
        <g transform="translate(28.5 41.6) rotate(4) scale(0.96)">
          <path d="${ginkgo}" fill="url(#gp-toy-lf-red)" stroke="${stroke}" stroke-width="1.15" stroke-linejoin="round"/>
          <path d="M0 4.2 L-2.6 -3.2 M0 4.2 L0 -2.2 M0 4.2 L2.6 -3.2" fill="none" stroke="rgba(254, 215, 170, 0.56)" stroke-width="0.68" stroke-linecap="round"/>
        </g>
        <!-- 顶端翘起的小叶子 + 迷你圆润小橡果 -->
        <g class="gp-leaf-perk">
          <g transform="translate(22.2 28.5) rotate(-26) scale(0.74)">
            <path d="${maple}" fill="url(#gp-toy-lf-gld)" stroke="${stroke}" stroke-width="1.25" stroke-linejoin="round"/>
          </g>
          <g transform="translate(34.2 31.2) rotate(22)">
            <path d="M-2.2 0.2 C-2.4 3.4, -1.2 5.2, 0 5.6 C1.2 5.2, 2.4 3.4, 2.2 0.2 Z" fill="url(#gp-toy-acorn)" stroke="${stroke}" stroke-width="0.95" stroke-linejoin="round"/>
            <ellipse cx="0" cy="0.2" rx="3" ry="1.8" fill="#7c2d12" stroke="${stroke}" stroke-width="0.95"/>
            <path d="M0 -1.5 Q0.6 -3, 1.5 -3.2" fill="none" stroke="${stroke}" stroke-width="1" stroke-linecap="round"/>
            <circle cx="-0.8" cy="2.1" r="0.65" fill="rgba(255, 247, 237, 0.72)"/>
          </g>
        </g>
      </g>
    </svg>`;
  }

  function getSkyPeriod() {
    const h = new Date().getHours();
    if (h >= 5 && h < 8) return 'dawn';
    if (h >= 8 && h < 17) return 'day';
    if (h >= 17 && h < 20) return 'dusk';
    return 'night';
  }

  function buildSkySvg(period, isClear) {
    if (period === 'night') {
      return `<svg viewBox="0 0 110 44" aria-hidden="true">
        <path d="M78 12 A10 10 0 1 0 88 26 A7.5 7.5 0 1 1 78 12 Z" fill="#fef08a" opacity="0.92"/>
        <circle class="gp-tw" cx="22" cy="14" r="1.7" fill="#fef9c3"/>
        <circle class="gp-tw2" cx="44" cy="9" r="1.4" fill="#e0e7ff"/>
        <circle class="gp-tw" cx="58" cy="24" r="1.2" fill="#fde68a"/>
        <circle class="gp-tw2" cx="98" cy="10" r="1.5" fill="#f5f3ff"/>
        ${isClear ? '<path class="gp-tw" d="M32 22 L34 18 L36 22 L40 24 L36 26 L34 30 L32 26 L28 24 Z" fill="#fef08a" opacity="0.8"/>' : ''}
      </svg>`;
    }
    if (period === 'dawn' || period === 'dusk') {
      const col = period === 'dawn' ? '#fdba74' : '#fda4af';
      const glow = period === 'dawn' ? '#fef08a' : '#fbbf24';
      return `<svg viewBox="0 0 110 44" aria-hidden="true">
        <defs>
          <radialGradient id="gp-sky-halo" cx="50%" cy="55%" r="50%">
            <stop offset="0%" stop-color="${glow}" stop-opacity="0.45"/>
            <stop offset="48%" stop-color="${col}" stop-opacity="0.20"/>
            <stop offset="100%" stop-color="${col}" stop-opacity="0"/>
          </radialGradient>
          <radialGradient id="gp-sky-sun" cx="50%" cy="40%" r="55%">
            <stop offset="0%" stop-color="#fef9c3" stop-opacity="0.95"/>
            <stop offset="65%" stop-color="${glow}" stop-opacity="0.82"/>
            <stop offset="100%" stop-color="${col}" stop-opacity="0.45"/>
          </radialGradient>
        </defs>
        <ellipse cx="78" cy="24" rx="34" ry="20" fill="url(#gp-sky-halo)"/>
        <circle cx="78" cy="22" r="7.5" fill="url(#gp-sky-sun)"/>
        <path class="gp-cloud" d="M18 24 H44 A6 6 0 0 0 43 14 A8 8 0 0 0 28 13 A6 6 0 0 0 18 24 Z" fill="${col}" opacity="0.22"/>
      </svg>`;
    }
    return `<svg viewBox="0 0 110 44" aria-hidden="true">
      ${isClear ? '<circle cx="88" cy="16" r="9" fill="#fde047" opacity="0.78"/><circle cx="88" cy="16" r="15" fill="#fef08a" opacity="0.24"/>' : ''}
      <path class="gp-cloud" d="M22 28 H54 A7 7 0 0 0 53 16 A9 9 0 0 0 36 14 A6.5 6.5 0 0 0 22 28 Z" fill="rgba(255,255,255,0.72)" stroke="rgba(148,163,184,0.22)" stroke-width="1"/>
    </svg>`;
  }

  /* 零素材纯 Web Audio 环境白噪音引擎（雨声 / 炉火 / 猫呼噜） */
  const ambient = { ctx: null, mode: 'off', src: null, gain: null, crackleTimer: 0 };
  function stopAmbient() {
    if (ambient.crackleTimer) { window.clearInterval(ambient.crackleTimer); ambient.crackleTimer = 0; }
    try { if (ambient.src) ambient.src.stop(); } catch (_) {}
    try { if (ambient.ctx) ambient.ctx.close().catch(() => {}); } catch (_) {}
    ambient.ctx = null;
    ambient.src = null;
    ambient.gain = null;
    ambient.mode = 'off';
  }
  function resolveAmbientMode() {
    if (state.prefs.quiet || state.prefs.hideUntil > Date.now()) return 'off';
    const pref = state.prefs.ambient || 'off';
    if (pref !== 'auto') return pref;
    if (state.prefs.weatherEnabled && state.weatherInfo?.kind === 'rain') return 'rain';
    if (getActiveSeason() === 'winter') return 'hearth';
    if (getSkyPeriod() === 'night') return 'purr';
    return 'off';
  }
  function syncAmbientAudio() {
    const want = resolveAmbientMode();
    if (want === ambient.mode) return;
    stopAmbient();
    if (want === 'off') return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      const bufSize = ctx.sampleRate * 2;
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buf.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufSize; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.04 * white) / 1.04;
        data[i] = want === 'rain' ? white * 0.45 : lastOut * 2.4;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      if (want === 'rain') {
        filter.type = 'bandpass';
        filter.frequency.value = 1100;
        filter.Q.value = 0.65;
        gain.gain.value = 0.032;
      } else if (want === 'hearth') {
        filter.type = 'lowpass';
        filter.frequency.value = 420;
        gain.gain.value = 0.045;
      } else {
        filter.type = 'lowpass';
        filter.frequency.value = 140;
        gain.gain.value = 0.055;
        const lfo = ctx.createOscillator();
        const lfoG = ctx.createGain();
        lfo.frequency.value = 1.15;
        lfoG.gain.value = 0.025;
        lfo.connect(lfoG);
        lfoG.connect(gain.gain);
        lfo.start();
      }
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start();
      ambient.ctx = ctx;
      ambient.src = src;
      ambient.gain = gain;
      ambient.mode = want;
      if (want === 'hearth') {
        ambient.crackleTimer = window.setInterval(() => {
          if (!ambient.ctx || ambient.mode !== 'hearth' || Math.random() > 0.35) return;
          try {
            const osc = ambient.ctx.createOscillator();
            const g = ambient.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.value = 600 + Math.random() * 1400;
            const t0 = ambient.ctx.currentTime;
            g.gain.setValueAtTime(0.018, t0);
            g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.03);
            osc.connect(g);
            g.connect(ambient.ctx.destination);
            osc.start(t0);
            osc.stop(t0 + 0.035);
          } catch (_) {}
        }, 550);
      }
    } catch (_) {
      stopAmbient();
    }
  }
  let lastStyledBox = null;
  let nextSeasonDropAt = Date.now() + 700;
  let activeSeasonParticles = 0;
  const MAX_SEASON_PARTICLES = 22;

  function buildPropSvg(season, isDark) {
    if (season === 'winter') {
      const stroke = isDark ? '#b4c2f0' : '#a5b4fc';
      const snowA = isDark ? '#eef2ff' : '#ffffff';
      const snowB = isDark ? '#c7d2fe' : '#e0f2fe';
      return `<svg viewBox="0 0 34 36" width="34" height="36">
        <defs><linearGradient id="gp-psnow" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${snowA}"/><stop offset="100%" stop-color="${snowB}"/></linearGradient></defs>
        <ellipse cx="17" cy="31" rx="9" ry="2.8" fill="${isDark ? 'rgba(129,140,248,0.32)' : 'rgba(147,197,253,0.45)'}"/>
        <ellipse cx="17" cy="24.5" rx="7.2" ry="6.2" fill="url(#gp-psnow)" stroke="${stroke}" stroke-width="0.9"/>
        <circle cx="17" cy="14.5" r="5.3" fill="url(#gp-psnow)" stroke="${stroke}" stroke-width="0.9"/>
        <path d="M 11.8 18.8 Q 17 21.5 22.2 18.8" fill="none" stroke="#9333ea" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M 20.2 19.6 Q 23.6 21.8 24.4 24.6" fill="none" stroke="#a855f7" stroke-width="1.8" stroke-linecap="round"/>
        <circle cx="15.1" cy="13.5" r="0.85" fill="#312e81"/>
        <circle cx="18.9" cy="13.5" r="0.85" fill="#312e81"/>
        <circle cx="13.6" cy="14.9" r="0.85" fill="#f9a8d4" opacity="0.78"/>
        <circle cx="20.4" cy="14.9" r="0.85" fill="#f9a8d4" opacity="0.78"/>
        <polygon points="17,14.5 21.2,15.5 17,16.4" fill="#fb923c"/>
      </svg>`;
    }
    if (season === 'spring') {
      return `<svg viewBox="0 0 34 36" width="34" height="36">
        <defs><radialGradient id="gp-plnt" cx="50%" cy="45%" r="55%"><stop offset="0%" stop-color="#fff1f2"/><stop offset="65%" stop-color="#f9a8d4"/><stop offset="100%" stop-color="#f472b6"/></radialGradient></defs>
        <ellipse cx="17" cy="31.5" rx="8" ry="2.2" fill="rgba(244,114,182,0.22)"/>
        <path d="M 10 31 L 12 22 L 22 22 L 24 31 Z" fill="#d6b4fc" stroke="#a855f7" stroke-width="0.9" stroke-linejoin="round"/>
        <ellipse cx="17" cy="22" rx="5.5" ry="2.2" fill="#e9d5ff" stroke="#a855f7" stroke-width="0.8"/>
        <rect x="11.5" y="10" width="11" height="12" rx="5.5" fill="url(#gp-plnt)" stroke="#ec4899" stroke-width="0.9"/>
        <line x1="17" y1="6.5" x2="17" y2="10" stroke="#9d174d" stroke-width="1.3"/>
        <circle cx="17" cy="16" r="2.2" fill="#fef08a" opacity="0.9"/>
        <path d="M 17 13.8 L 17.7 15.3 L 19.3 15.5 L 18 16.5 L 18.4 18 L 17 17.2 L 15.6 18 L 16 16.5 L 14.7 15.5 L 16.3 15.3 Z" fill="#f59e0b" opacity="0.85"/>
      </svg>`;
    }
    if (season === 'summer') {
      return `<svg viewBox="0 0 34 36" width="34" height="36">
        <defs><radialGradient id="gp-pjar" cx="50%" cy="60%" r="55%"><stop offset="0%" stop-color="rgba(254,240,138,0.88)"/><stop offset="100%" stop-color="rgba(110,231,183,0.28)"/></radialGradient></defs>
        <ellipse cx="17" cy="31.5" rx="8" ry="2.3" fill="rgba(52,211,153,0.24)"/>
        <rect x="10.5" y="14" width="13" height="16.5" rx="4.5" fill="url(#gp-pjar)" stroke="${isDark ? '#86efac' : '#34d399'}" stroke-width="1.05"/>
        <rect x="12" y="11" width="10" height="3.2" rx="1.2" fill="#d97706" stroke="#92400e" stroke-width="0.7"/>
        <circle class="gp-twinkle" cx="15" cy="21" r="1.9" fill="#fef08a"/>
        <circle class="gp-twinkle-b" cx="19.5" cy="24.5" r="1.4" fill="#fde047"/>
        <circle cx="17.5" cy="18" r="1.1" fill="#ecfccb"/>
        <path d="M 13 17 L 13 26" stroke="rgba(255,255,255,0.65)" stroke-width="1.2" stroke-linecap="round"/>
      </svg>`;
    }
    return `<svg viewBox="0 0 34 36" width="34" height="36">
      <ellipse cx="17" cy="31.5" rx="9" ry="2.3" fill="rgba(217,119,6,0.22)"/>
      <path class="gp-tea-steam" d="M 14 14 Q 12.5 10.5 14.5 7.5" fill="none" stroke="${isDark ? '#fde68a' : '#d97706'}" stroke-width="1.15" stroke-linecap="round" opacity="0.65"/>
      <path class="gp-tea-steam-b" d="M 19 14 Q 20.5 10.5 18.5 7.5" fill="none" stroke="${isDark ? '#fde68a' : '#f59e0b'}" stroke-width="1.15" stroke-linecap="round" opacity="0.65"/>
      <path d="M 10 18 L 24 18 L 22.2 29.5 Q 17 31.8 11.8 29.5 Z" fill="#fef3c7" stroke="#d97706" stroke-width="1.05" stroke-linejoin="round"/>
      <path d="M 23.4 20.5 Q 27.6 21.2 26.8 24.8 Q 26 27.4 22.6 26.8" fill="none" stroke="#d97706" stroke-width="1.25" stroke-linecap="round"/>
      <ellipse cx="17" cy="18.2" rx="6.8" ry="1.8" fill="#b45309"/>
      <path d="M 13.5 23.5 L 17 21.2 L 20.5 23.5 L 17 25.8 Z" fill="#ea580c" opacity="0.82"/>
    </svg>`;
  }

  function clearBoxSeasonAttr() {
    if (lastStyledBox && lastStyledBox.isConnected) {
      lastStyledBox.removeAttribute('data-gp-season');
      lastStyledBox.removeAttribute('data-gp-low');
    }
    const cur = document.getElementById('antigravity.agentSidePanelInputBox');
    if (cur) {
      cur.removeAttribute('data-gp-season');
      cur.removeAttribute('data-gp-low');
    }
    lastStyledBox = null;
  }

  function syncFloor(boxEl, rect, isDark, hide) {
    const season = getActiveSeason();
    const minPct = getTightestPct(state.quota);
    const showLowAura = Boolean(!hide && boxEl && state.prefs.aura && minPct != null && minPct < 15);
    if (boxEl) {
      if (showLowAura) boxEl.setAttribute('data-gp-low', '1');
      else boxEl.removeAttribute('data-gp-low');
    }
    if (hide || !season || !rect || !boxEl) {
      floorEl.style.opacity = '0';
      propEl.style.opacity = '0';
      propEl.style.pointerEvents = 'none';
      toyEl.style.opacity = '0';
      toyEl.style.pointerEvents = 'none';
      toyGlowEl.classList.remove('is-show');
      skyEl.style.opacity = '0';
      frameEl.style.opacity = '0';
      frameEl.removeAttribute('data-season');
      frameEl.classList.remove('gp-focused');
      if (!showLowAura) clearBoxSeasonAttr();
      else {
        boxEl?.removeAttribute('data-gp-season');
        lastStyledBox = boxEl;
      }
      return;
    }

    // 同步可逆外框季节微晕属性
    if (lastStyledBox && lastStyledBox !== boxEl && lastStyledBox.isConnected) {
      lastStyledBox.removeAttribute('data-gp-season');
    }
    if (boxEl.getAttribute('data-gp-season') !== season) {
      boxEl.setAttribute('data-gp-season', season);
    }
    lastStyledBox = boxEl;

    // 同步输入框贴合季节覆层（冰霜/角饰/冰棱/框内粒子容器）
    const bw = Math.max(120, Math.round(rect.width));
    const bh = Math.max(40, Math.round(rect.height));
    const bl = Math.round(rect.left);
    const bt = Math.round(rect.top);
    const radius = getComputedStyle(boxEl).borderRadius || '13px';
    frameEl.style.left = `${bl}px`;
    frameEl.style.top = `${bt}px`;
    frameEl.style.width = `${bw}px`;
    frameEl.style.height = `${bh}px`;
    frameEl.style.borderRadius = radius;
    frameEl.dataset.season = season;
    frameEl.style.opacity = '1';
    frameEl.classList.toggle('gp-focused', boxEl.matches(':focus-within'));

    const frameKey = `${season}|${Math.round(bw / 8) * 8}|${Math.round(bh / 8) * 8}|${isDark ? 1 : 0}`;
    if (frameKey !== lastFrameKey) {
      lastFrameKey = frameKey;
      frameArtEl.innerHTML = buildFrameSvg(season, bw, bh, isDark);
    }

    // 同步顶沿季节地板（积雪毯/春草/夏坪/秋叶）
    const fw = Math.max(120, Math.round(rect.width - 12));
    const fl = Math.round(rect.left + 6);
    const ft = Math.round(rect.top - 24);
    floorEl.style.left = `${fl}px`;
    floorEl.style.top = `${ft}px`;
    floorEl.style.width = `${fw}px`;
    floorEl.style.opacity = '1';
    const key = `${season}|${Math.round(fw / 8) * 8}|${isDark ? 1 : 0}`;
    if (key !== lastFloorKey) {
      lastFloorKey = key;
      floorEl.innerHTML = buildFloorSvg(season, fw, isDark);
    }

    // 同步可点击季节小摆件（固定在输入栏右上沿）
    if (fw > 220) {
      propEl.style.left = `${Math.round(rect.left + rect.width - 50)}px`;
      propEl.style.top = `${Math.round(rect.top - 29)}px`;
      propEl.style.opacity = '1';
      propEl.style.pointerEvents = 'auto';
      const propKey = `${season}|${isDark ? 1 : 0}`;
      if (propKey !== lastPropKey) {
        lastPropKey = propKey;
        propEl.innerHTML = buildPropSvg(season, isDark);
      }
    } else {
      propEl.style.opacity = '0';
      propEl.style.pointerEvents = 'none';
    }

    // 同步可互动主道具（支持沿输入栏上沿水平拖动，默认靠左）
    if (fw > 260) {
      const toyW = 54;
      const defaultLeft = rect.left + 15;
      const minLeft = rect.left + 8;
      const maxLeft = rect.left + Math.max(8, rect.width - toyW - 54);
      const tx = Math.round(
        state.prefs.toyPct != null
          ? Math.max(minLeft, Math.min(maxLeft, rect.left + rect.width * state.prefs.toyPct - toyW / 2))
          : defaultLeft,
      );
      const ty = Math.round(rect.top - (season === 'spring' ? 49 : 46));
      toyEl.style.left = `${tx}px`;
      toyEl.style.top = `${ty}px`;
      toyEl.style.opacity = '1';
      toyEl.style.pointerEvents = 'auto';
      const toyKey = `${season}|${isDark ? 1 : 0}`;
      if (toyKey !== lastToyKey) {
        lastToyKey = toyKey;
        toyEl.innerHTML = buildToySvg(season, isDark);
      }
      if (season === 'winter') {
        toyGlowEl.style.left = `${tx - 42}px`;
        toyGlowEl.style.top = `${Math.round(rect.top - 32)}px`;
        toyGlowEl.classList.add('is-show');
      } else {
        toyGlowEl.classList.remove('is-show');
      }
      state.toyPct = Math.max(0.05, Math.min(0.92, (tx + toyW / 2 - rect.left) / Math.max(240, rect.width)));
    } else {
      toyEl.style.opacity = '0';
      toyEl.style.pointerEvents = 'none';
      toyGlowEl.classList.remove('is-show');
    }

    // 同步昼夜小天象（输入栏上方靠右轻背景）
    if (fw > 240) {
      const period = getSkyPeriod();
      const isClear = !state.prefs.weatherEnabled || !state.weatherInfo || state.weatherInfo.kind === 'clear';
      skyEl.style.left = `${Math.round(rect.left + rect.width - 152)}px`;
      skyEl.style.top = `${Math.round(rect.top - 78)}px`;
      skyEl.style.opacity = isDark ? '0.9' : '0.78';
      const sKey = `${period}|${isClear ? 1 : 0}`;
      if (sKey !== lastSkyKey) {
        lastSkyKey = sKey;
        skyEl.innerHTML = buildSkySvg(period, isClear);
      }
    } else {
      skyEl.style.opacity = '0';
    }
  }

  function spawnInboxParticle(rect, season, isDark) {
    if (reducedMotion || !rect || activeSeasonParticles >= MAX_SEASON_PARTICLES) return;
    if (season === 'summer') {
      const ff = document.createElement('span');
      ff.className = 'gp-inbox-firefly';
      const x = 18 + Math.random() * Math.max(60, rect.width - 36);
      const y = 20 + Math.random() * Math.max(24, rect.height - 34);
      const dur = 3.2 + Math.random() * 1.8;
      ff.style.left = `${Math.round(x)}px`;
      ff.style.top = `${Math.round(y)}px`;
      ff.style.background = Math.random() > 0.4 ? '#fde047' : '#6ee7b7';
      ff.style.boxShadow = '0 0 8px 2px rgba(253, 224, 71, 0.55)';
      ff.style.setProperty('--sway', `${Math.round(Math.random() * 34 - 17)}px`);
      ff.style.setProperty('--dur', `${dur.toFixed(2)}s`);
      activeSeasonParticles++;
      inParticlesEl.appendChild(ff);
      window.setTimeout(() => { ff.remove(); activeSeasonParticles = Math.max(0, activeSeasonParticles - 1); }, Math.round(dur * 1000) + 120);
      return;
    }

    const p = document.createElement('span');
    p.className = 'gp-inbox-flake';
    // 优先在右侧留白区飘落，左侧只在顶部留白区短距离飘落并融化，避免遮挡输入文字
    const onRightHalf = Math.random() < 0.72;
    const x = onRightHalf
      ? rect.width * 0.44 + Math.random() * Math.max(60, rect.width * 0.52)
      : 18 + Math.random() * Math.max(40, rect.width * 0.36);
    const drop = onRightHalf
      ? Math.max(24, Math.min(rect.height - 26, rect.height * (0.42 + Math.random() * 0.28)))
      : 10 + Math.random() * 8;
    const dur = season === 'winter' ? (3.6 + Math.random() * 2.0) : (3.0 + Math.random() * 1.6);

    if (season === 'winter') {
      const glyphs = ['❄', '✻', '•', '✧'];
      const colsLight = ['#7cc4fa', '#93c5fd', '#a5b4fc', '#60a5fa'];
      const colsDark = ['#e0f2fe', '#bae6fd', '#ffffff', '#c7d2fe'];
      const cols = isDark ? colsDark : colsLight;
      p.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
      p.style.color = cols[Math.floor(Math.random() * cols.length)];
      p.style.fontSize = `${8 + Math.round(Math.random() * 4)}px`;
      p.style.textShadow = isDark ? '0 0 5px rgba(186,230,253,0.65)' : '0 0 4px rgba(147,197,253,0.45)';
      p.style.setProperty('--max-op', isDark ? '0.68' : '0.58');
    } else if (season === 'spring') {
      const glyphs = ['🌸', '❀', '✿'];
      p.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
      p.style.color = ['#f9a8d4', '#f472b6', '#fbcfe8'][Math.floor(Math.random() * 3)];
      p.style.fontSize = `${8 + Math.round(Math.random() * 3)}px`;
      p.style.setProperty('--max-op', isDark ? '0.64' : '0.55');
    } else {
      const glyphs = ['🍁', '🍂'];
      p.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
      p.style.color = ['#ea580c', '#f59e0b', '#dc2626'][Math.floor(Math.random() * 3)];
      p.style.fontSize = `${9 + Math.round(Math.random() * 3)}px`;
      p.style.setProperty('--max-op', isDark ? '0.66' : '0.58');
    }

    p.style.left = `${Math.round(x)}px`;
    p.style.setProperty('--sway', `${Math.round(Math.random() * 34 - 17)}px`);
    p.style.setProperty('--drop', `${Math.round(drop)}px`);
    p.style.setProperty('--rot', `${Math.round(Math.random() * 180 - 90)}deg`);
    p.style.setProperty('--dur', `${dur.toFixed(2)}s`);
    activeSeasonParticles++;
    inParticlesEl.appendChild(p);
    window.setTimeout(() => { p.remove(); activeSeasonParticles = Math.max(0, activeSeasonParticles - 1); }, Math.round(dur * 1000) + 120);
  }

  function spawnSeasonDrop(rect, isDark) {
    if (reducedMotion || !rect || activeSeasonParticles >= MAX_SEASON_PARTICLES) return;
    const season = getActiveSeason();
    if (!season) return;
    const meta = SEASON_META[season];
    if (!meta) return;

    // 约 55% 概率飘入输入框内部并柔和融化/消散，其余从天空落到输入框顶沿地板上
    if (Math.random() < 0.56) {
      spawnInboxParticle(rect, season, isDark);
      return;
    }

    const p = document.createElement('span');
    p.className = 'gp-fall-particle';
    const ch = meta.fall[Math.floor(Math.random() * meta.fall.length)];
    const winterLightCols = ['#7cc4fa', '#93c5fd', '#a5b4fc', '#60a5fa'];
    const col = (season === 'winter' && !isDark)
      ? winterLightCols[Math.floor(Math.random() * winterLightCols.length)]
      : meta.fallColors[Math.floor(Math.random() * meta.fallColors.length)];
    p.textContent = ch;
    const startX = rect.left + 16 + Math.random() * Math.max(80, rect.width - 32);
    const startY = rect.top - (48 + Math.random() * 24);
    const dur = season === 'winter' ? (3.6 + Math.random() * 1.8) : (3.1 + Math.random() * 1.6);
    p.style.left = `${Math.round(startX)}px`;
    p.style.top = `${Math.round(startY)}px`;
    p.style.fontSize = `${season === 'winter' ? 9 + Math.round(Math.random() * 4) : 10 + Math.round(Math.random() * 3)}px`;
    p.style.color = col;
    p.style.textShadow = season === 'winter'
      ? (isDark ? '0 0 5px rgba(186,230,253,0.75)' : '0 0 4px rgba(147,197,253,0.55)')
      : 'none';
    p.style.setProperty('--sway', `${Math.round(Math.random() * 34 - 17)}px`);
    p.style.setProperty('--drop', `${Math.round(52 + Math.random() * 22)}px`);
    p.style.setProperty('--rot', `${Math.round(Math.random() * 170 - 85)}deg`);
    p.style.setProperty('--dur', `${dur.toFixed(2)}s`);
    activeSeasonParticles++;
    layer.appendChild(p);
    window.setTimeout(() => { p.remove(); activeSeasonParticles = Math.max(0, activeSeasonParticles - 1); }, Math.round(dur * 1000) + 120);
  }

  function detectDarkMode() {
    const ds = document.documentElement.dataset;
    if (ds.agThemeMode === 'dark' || ds.theme === 'dark') return true;
    if (ds.agThemeMode === 'light' || ds.theme === 'light') return false;
    const cls = `${document.documentElement.className} ${document.body.className}`;
    if (/\bdark(-theme)?\b/i.test(cls)) return true;
    const bg = getComputedStyle(document.body).backgroundColor;
    const m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if (m) {
      const lum = (0.299 * +m[1] + 0.587 * +m[2] + 0.114 * +m[3]) / 255;
      return lum < 0.45;
    }
    return false;
  }

  function findComposer() {
    const el = document.getElementById('antigravity.agentSidePanelInputBox')
      || document.querySelector('[id*="agentSidePanelInputBox"]');
    if (!el) return null;
    const r = el.getBoundingClientRect();
    if (r.width < 120 || r.height < 24 || r.bottom < 0 || r.top > window.innerHeight) return null;
    return { el, rect: r };
  }

  function spawnParticle(char, x, y, color, opts = {}) {
    if (reducedMotion || !actor.isConnected) return;
    const p = document.createElement('span');
    p.className = 'gp-particle';
    p.textContent = char;
    p.style.left = `${x}px`;
    p.style.top = `${y}px`;
    p.style.fontSize = `${opts.size || 12}px`;
    p.style.color = color;
    p.style.setProperty('--dx', `${opts.dx ?? (Math.random() * 24 - 12)}px`);
    p.style.setProperty('--dy', `${opts.dy ?? (-22 - Math.random() * 18)}px`);
    p.style.setProperty('--rot', `${opts.rot ?? (Math.random() * 50 - 25)}deg`);
    p.style.setProperty('--dur', `${opts.dur || 0.95}s`);
    layer.appendChild(p);
    window.setTimeout(() => p.remove(), Math.round((opts.dur || 0.95) * 1000) + 60);
  }

  function spawnBreathPuff(x, y) {
    if (reducedMotion || !actor.isConnected) return;
    const p = document.createElement('span');
    p.className = 'gp-breath-puff';
    p.setAttribute('data-ag-no-i18n', '1');
    p.style.left = `${Math.round(x)}px`;
    p.style.top = `${Math.round(y)}px`;
    layer.appendChild(p);
    window.setTimeout(() => p.remove(), 1700);
  }

  function getNearestFireflyOffset() {
    if (reducedMotion || !actor.isConnected) return 0;
    const ar = actor.getBoundingClientRect();
    const acx = ar.left + ar.width / 2;
    const acy = ar.top + ar.height * 0.35;
    let bestDx = 0;
    let bestDist = 210;
    const nodes = layer.querySelectorAll('.gp-fall-particle');
    for (const n of nodes) {
      const nr = n.getBoundingClientRect();
      const dx = (nr.left + nr.width / 2) - acx;
      const dy = (nr.top + nr.height / 2) - acy;
      const d = Math.hypot(dx, dy);
      if (d < bestDist) {
        bestDist = d;
        bestDx = dx;
      }
    }
    return bestDist < 210 ? Math.max(-5.5, Math.min(5.5, bestDx / 28)) : 0;
  }

  function playChime() {
    if (!state.prefs.sound || state.prefs.quiet) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      const notes = [1046.5, 1318.5, 1568.0];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const t0 = ctx.currentTime + i * 0.085;
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.exponentialRampToValueAtTime(0.06, t0 + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.34);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t0);
        osc.stop(t0 + 0.36);
      });
      window.setTimeout(() => ctx.close().catch(() => {}), 900);
    } catch (_) {}
  }

  function playSfx(kind) {
    if (!state.prefs.sfx || state.prefs.quiet) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      const seqMap = {
        pat: [{ f: 587.3, d: 0.08, v: 0.04, t: 'sine' }, { f: 783.99, d: 0.14, v: 0.045, t: 'sine' }],
        eat: [{ f: 523.25, d: 0.07, v: 0.045, t: 'triangle' }, { f: 659.25, d: 0.07, v: 0.045, t: 'triangle' }, { f: 880, d: 0.14, v: 0.05, t: 'sine' }],
        send: [{ f: 440, d: 0.06, v: 0.03, t: 'sine' }, { f: 880, d: 0.12, v: 0.025, t: 'triangle' }],
        star: [{ f: 1174.66, d: 0.08, v: 0.04, t: 'sine' }, { f: 1567.98, d: 0.09, v: 0.04, t: 'sine' }, { f: 1760, d: 0.2, v: 0.045, t: 'sine' }],
        wake: [{ f: 523.25, d: 0.12, v: 0.035, t: 'sine' }, { f: 783.99, d: 0.22, v: 0.04, t: 'sine' }],
        fortune: [{ f: 698.46, d: 0.07, v: 0.04, t: 'triangle' }, { f: 1046.5, d: 0.18, v: 0.045, t: 'sine' }],
        pout: [{ f: 622.25, d: 0.09, v: 0.035, t: 'triangle' }, { f: 466.16, d: 0.15, v: 0.035, t: 'triangle' }],
      };
      const seq = seqMap[kind];
      if (!seq) { ctx.close().catch(() => {}); return; }
      let tOff = 0;
      seq.forEach((n) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = n.t;
        osc.frequency.value = n.f;
        const t0 = ctx.currentTime + tOff;
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.exponentialRampToValueAtTime(n.v, t0 + 0.014);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + n.d);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t0);
        osc.stop(t0 + n.d + 0.02);
        tOff += n.d * 0.85;
      });
      window.setTimeout(() => ctx.close().catch(() => {}), 750);
    } catch (_) {}
  }

  function spawnFootprint(x, y, season, isDark) {
    if (reducedMotion || state.activeFootprints >= 14) return;
    const el = document.createElement('span');
    el.className = 'gp-footprint';
    el.setAttribute('data-ag-no-i18n', '1');
    const bgMap = {
      winter: isDark ? 'rgba(186,230,253,0.45)' : 'rgba(125,168,218,0.45)',
      autumn: isDark ? 'rgba(217,119,6,0.42)' : 'rgba(180,83,9,0.34)',
      spring: isDark ? 'rgba(249,168,212,0.36)' : 'rgba(244,114,182,0.28)',
      summer: isDark ? 'rgba(110,231,183,0.36)' : 'rgba(16,185,129,0.26)',
    };
    el.style.background = bgMap[season] || (isDark ? 'rgba(192,132,252,0.28)' : 'rgba(139,92,246,0.22)');
    el.style.left = `${Math.round(x)}px`;
    el.style.top = `${Math.round(y)}px`;
    if (season === 'winter') {
      el.style.boxShadow = isDark ? 'inset 0 1px 1px rgba(15,23,42,0.45)' : 'inset 0 1px 1.5px rgba(71,85,105,0.28)';
    }
    state.activeFootprints += 1;
    layer.appendChild(el);
    window.setTimeout(() => {
      el.remove();
      state.activeFootprints = Math.max(0, state.activeFootprints - 1);
    }, 4850);
  }

  function hideToast() {
    window.clearTimeout(state.toastTimer);
    toastEl.classList.remove('gp-show', 'gp-is-fortune');
  }

  function showToast(msg, ms = 4200, force = false) {
    if (!msg || state.prefs.hideUntil > Date.now() || (state.prefs.quiet && !force)) return;
    toastEl.classList.remove('gp-is-fortune');
    toastEl.textContent = msg;
    toastEl.classList.add('gp-show');
    positionToast();
    requestAnimationFrame(positionToast);
    window.clearTimeout(state.toastTimer);
    state.toastTimer = window.setTimeout(hideToast, ms);
  }

  function showFortuneBubble(f, isFirst) {
    if (!f || state.prefs.hideUntil > Date.now()) return;
    const tr = L();
    const isZh = state.prefs.lang === 'zh';
    const tier = isZh ? f.tierZh : f.tierEn;
    toastEl.classList.add('gp-is-fortune');
    toastEl.innerHTML = `
      <div class="gp-tb-ft-head"><span>🎴 ${escapeHtml(tr.fortuneDrawn)}</span><span class="gp-fortune-tier">${escapeHtml(tier)}</span></div>
      <div><b>${escapeHtml(tr.fortuneDo)}:</b> ${escapeHtml(isZh ? f.doZh : f.doEn)}</div>
      <div><b>${escapeHtml(tr.fortuneAvoid)}:</b> ${escapeHtml(isZh ? f.noZh : f.noEn)}</div>
      <div><b>${escapeHtml(tr.fortuneLucky)}:</b> <span class="gp-fortune-dot" style="background:${f.color}"></span>${escapeHtml(isZh ? f.cZh : f.cEn)}</div>
      ${isFirst ? `<div class="gp-tb-ft-xp">${isZh ? '羁绊经验 +5 ♥（点击关闭）' : 'Bond +5 XP ♥ (click to close)'}</div>` : ''}
    `;
    toastEl.classList.add('gp-show');
    positionToast();
    requestAnimationFrame(positionToast);
    window.clearTimeout(state.toastTimer);
    state.toastTimer = window.setTimeout(hideToast, 9000);
  }

  function positionToast() {
    const ar = actor.getBoundingClientRect();
    const tw = toastEl.offsetWidth || 180;
    const th = toastEl.offsetHeight || 30;
    const actorCx = ar.left + ar.width / 2;
    const half = tw / 2;
    const cx = Math.max(half + 10, Math.min(window.innerWidth - half - 10, actorCx));
    const tailPx = Math.max(16, Math.min(tw - 16, actorCx - (cx - half)));
    toastEl.style.left = `${Math.round(cx)}px`;
    toastEl.style.top = `${Math.max(10, Math.round(ar.top - th - 12))}px`;
    toastEl.style.setProperty('--gp-toast-tail-x', `${Math.round(tailPx)}px`);
  }

  function addBondXp(kind, amount = 1) {
    const prevLv = getBondLevel(state.bond.xp);
    state.bond.xp += amount;
    if (kind === 'pat') state.bond.pats += 1;
    else if (kind === 'feed') state.bond.feeds += 1;
    else if (kind === 'check') state.bond.checks += 1;
    else if (kind === 'star') state.bond.stars = (state.bond.stars || 0) + 1;
    else if (kind === 'fortune') state.bond.fortunes = (state.bond.fortunes || 0) + 1;
    saveBond(state.bond);
    const nextLv = getBondLevel(state.bond.xp);
    syncSettingsUI();
    if (state.activeTab === 'bond') renderBondDrawer();
    if (nextLv > prevLv) {
      showToast(L().toastLvUp(nextLv), 4500);
      burstSparkles(9);
      playSfx('star');
    }
  }

  function renderBondDrawer() {
    const tr = L();
    const isZh = state.prefs.lang === 'zh';
    const lv = getBondLevel(state.bond.xp);
    const days = getBondDays(state.bond.firstDay);
    const curFloor = getBondLevelXp(lv);
    const nextNeed = getBondLevelXp(lv + 1);
    const pct = lv >= 10 ? 100 : Math.max(4, Math.min(100, Math.round(((state.bond.xp - curFloor) / Math.max(1, nextNeed - curFloor)) * 100)));
    const xpTxt = lv >= 10 ? tr.bondMax : tr.bondNext(state.bond.xp - curFloor, nextNeed - curFloor);
    const achHtml = ACHIEVEMENTS.map((a) => {
      const earned = a.check(state.bond);
      return `<div class="gp-ach${earned ? ' is-earned' : ''}"><span>${a.icon}</span><span style="flex:1;overflow:hidden;text-overflow:ellipsis">${escapeHtml(isZh ? a.zh : a.en)}</span>${earned ? '<span style="color:#a855f7;font-size:9px">✓</span>' : ''}</div>`;
    }).join('');
    const today = localDateStr();
    const drawnToday = state.bond.fortuneDay === today;
    const f = getDailyFortune();
    const fortuneHtml = drawnToday
      ? `<div class="gp-fortune-card">
          <div class="gp-fortune-top"><span>🎴 ${escapeHtml(tr.fortuneDrawn)}</span><span class="gp-fortune-tier">${escapeHtml(isZh ? f.tierZh : f.tierEn)}</span></div>
          <div><b>${escapeHtml(tr.fortuneDo)}:</b> ${escapeHtml(isZh ? f.doZh : f.doEn)}</div>
          <div><b>${escapeHtml(tr.fortuneAvoid)}:</b> ${escapeHtml(isZh ? f.noZh : f.noEn)}</div>
          <div><b>${escapeHtml(tr.fortuneLucky)}:</b> <span class="gp-fortune-dot" style="background:${f.color}"></span>${escapeHtml(isZh ? f.cZh : f.cEn)}</div>
        </div>`
      : `<button type="button" class="gp-fortune-btn" id="gp-fortune-draw-btn">🎴 ${escapeHtml(tr.fortuneBtn)}</button>`;
    bondDrawerEl.innerHTML = `
      <div class="gp-bd-hero">
        <div class="gp-bd-head">
          <span class="gp-bd-lv">♥ Lv.${lv}</span>
          <div style="display:flex;align-items:center;gap:7px">
            <span class="gp-bd-streak">${escapeHtml(tr.bondDayBadge(days))} · 🔥 ${escapeHtml(tr.bondStreak(state.bond.streak || 1))}</span>
            <button type="button" class="gp-card-btn" id="gp-share-card-btn">📷 ${escapeHtml(tr.shareCardBtn)}</button>
          </div>
        </div>
        <div class="gp-bd-xp-row"><div class="gp-bd-xp-track"><div class="gp-bd-xp-fill" style="width:${pct}%"></div></div><span class="gp-bd-xp-txt">${escapeHtml(xpTxt)}</span></div>
        <div class="gp-bd-perks">
          <span class="gp-perk-pill${lv >= 3 ? ' is-unlocked' : ''}">🌈 ${escapeHtml(tr.perkTrail)}</span>
          <span class="gp-perk-pill${lv >= 5 ? ' is-unlocked' : ''}">💬 ${escapeHtml(tr.perkCrown)}</span>
        </div>
      </div>
      <div class="gp-ach-grid">${achHtml}</div>
      ${fortuneHtml}
    `;
    const drawBtn = document.getElementById('gp-fortune-draw-btn');
    if (drawBtn) {
      drawBtn.onclick = (ev) => {
        ev.stopPropagation();
        drawDailyFortune(true);
      };
    }
    const cardBtn = document.getElementById('gp-share-card-btn');
    if (cardBtn) {
      cardBtn.onclick = (ev) => {
        ev.stopPropagation();
        exportShareCard();
      };
    }
  }

  function exportShareCard() {
    try {
      const isZh = state.prefs.lang === 'zh';
      const canvas = document.createElement('canvas');
      canvas.width = 540;
      canvas.height = 720;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const grad = ctx.createLinearGradient(0, 0, 540, 720);
      grad.addColorStop(0, '#f3e8ff');
      grad.addColorStop(0.55, '#fce7f3');
      grad.addColorStop(1, '#e0f2fe');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 540, 720);

      // Subtle decorative stars
      ctx.fillStyle = 'rgba(168, 85, 247, 0.25)';
      ctx.font = 'bold 26px sans-serif';
      [[44, 58], [480, 76], [62, 660], [472, 646]].forEach(([x, y]) => ctx.fillText('✦', x, y));

      // Polaroid frame
      ctx.save();
      ctx.shadowColor = 'rgba(76, 29, 149, 0.16)';
      ctx.shadowBlur = 28;
      ctx.shadowOffsetY = 12;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(42, 42, 456, 636, 24);
      ctx.fill();
      ctx.restore();

      // Inner photo backdrop
      const pGrad = ctx.createLinearGradient(66, 66, 474, 430);
      pGrad.addColorStop(0, '#ede9fe');
      pGrad.addColorStop(1, '#f5f3ff');
      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.roundRect(66, 66, 408, 366, 16);
      ctx.fill();

      const drawRestAndSave = () => {
        const lv = getBondLevel(state.bond.xp);
        const days = getBondDays(state.bond.firstDay);
        const earned = ACHIEVEMENTS.filter((a) => a.check(state.bond)).length;
        const s = state.todayStats && state.todayStats.day === localDateStr() ? state.todayStats : { sent: 0, done: 0, focusMin: 0, fed: 0 };
        const f = getDailyFortune();

        ctx.fillStyle = '#4c1d95';
        ctx.font = '700 28px "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(isZh ? `Gemini娘 · Lv.${lv}` : `Gemini-chan · Lv.${lv}`, 74, 478);

        ctx.fillStyle = '#db2777';
        ctx.font = '600 16px "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(isZh ? `第 ${days} 天 · 连签 ${state.bond.streak || 1} 天` : `Day ${days} · Streak ${state.bond.streak || 1}d`, 466, 476);

        ctx.fillStyle = '#6e5f8f';
        ctx.font = '500 15px "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(isZh ? `成就 ${earned}/8  ·  发消息 ${s.sent}  ·  专注 ${s.focusMin}m  ·  投喂 ${s.fed}` : `Badges ${earned}/8  ·  Sent ${s.sent}  ·  Focus ${s.focusMin}m  ·  Fed ${s.fed}`, 74, 514);

        ctx.fillStyle = '#f5f3ff';
        ctx.beginPath();
        ctx.roundRect(70, 540, 400, 82, 12);
        ctx.fill();
        ctx.fillStyle = '#5e3fbf';
        ctx.font = '700 15px "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.fillText(isZh ? `🎴 今日运势：${f.tierZh}` : `🎴 Fortune: ${f.tierEn}`, 88, 570);
        ctx.fillStyle = '#473d63';
        ctx.font = '500 14px "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.fillText(isZh ? `宜：${f.doZh}  |  忌：${f.noZh}` : `Do: ${f.doEn}  |  Avoid: ${f.noEn}`, 88, 600);

        ctx.fillStyle = '#9ca3af';
        ctx.font = '500 13px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`gemini-pet · ${localDateStr()}`, 270, 654);

        const a = document.createElement('a');
        a.href = canvas.toDataURL('image/png');
        a.download = `gemini-chan-lv${lv}-${localDateStr()}.png`;
        a.click();
        playSfx('star');
        showToast(L().shareCardDone, 3200, true);
      };

      const outfit = getActiveOutfit();
      const src = (outfit !== 'default' && (F[`${outfit}_sit_happy`] || F[`${outfit}_sit_idle`])) || F.sit_happy || F.sit_idle || sprite.getAttribute('src');
      if (src) {
        const im = new Image();
        im.onload = () => {
          const sc = Math.min(340 / im.width, 320 / im.height);
          const nw = im.width * sc;
          const nh = im.height * sc;
          ctx.drawImage(im, 270 - nw / 2, 412 - nh, nw, nh);
          drawRestAndSave();
        };
        im.onerror = drawRestAndSave;
        im.src = src;
      } else {
        drawRestAndSave();
      }
    } catch (_) {}
  }

  function clearYarnBall() {
    if (state.yarn && state.yarn.el) state.yarn.el.remove();
    state.yarn = null;
  }

  function tossYarnBall() {
    if (!state.boxRect) return;
    closeMenu();
    if (state.yarn) { clearYarnBall(); return; }
    const r = state.boxRect;
    const x = r.left + r.width * (0.28 + Math.random() * 0.44);
    const y = r.top - 90;
    const el = document.createElement('div');
    el.className = 'gp-yarn';
    el.setAttribute('data-ag-no-i18n', '1');
    el.innerHTML = `<svg viewBox="0 0 28 28" width="24" height="24"><circle cx="14" cy="14" r="11" fill="#a855f7" stroke="#581c87" stroke-width="1.6"/><path d="M5 11 C11 8, 17 8, 23 12 M4 16 C11 12, 18 14, 24 17 M9 4 C10 12, 13 18, 18 24 M19 4 C16 11, 13 17, 10 24" fill="none" stroke="#e9d5ff" stroke-width="1.4" stroke-linecap="round"/><path d="M23 18 C27 19, 27 24, 24 26" fill="none" stroke="#a855f7" stroke-width="1.8" stroke-linecap="round"/></svg>`;
    layer.appendChild(el);
    const yState = { el, x, y, vx: (Math.random() > 0.5 ? 1 : -1) * 140, vy: -90, rot: 0, dragging: false, lastX: x, lastY: y, lastTs: performance.now(), kickCooldown: 0, bornAt: Date.now() };
    el.addEventListener('pointerdown', (ev) => {
      ev.stopPropagation();
      yState.dragging = true;
      yState.lastX = ev.clientX;
      yState.lastY = ev.clientY;
      yState.lastTs = performance.now();
      try { el.setPointerCapture(ev.pointerId); } catch (_) {}
    });
    el.addEventListener('pointermove', (ev) => {
      if (!yState.dragging) return;
      const nowT = performance.now();
      const dtM = Math.max(8, nowT - yState.lastTs);
      yState.vx = Math.max(-520, Math.min(520, ((ev.clientX - yState.lastX) / dtM) * 1000));
      yState.vy = Math.max(-520, Math.min(420, ((ev.clientY - yState.lastY) / dtM) * 1000));
      yState.x = ev.clientX;
      yState.y = ev.clientY;
      yState.lastX = ev.clientX;
      yState.lastY = ev.clientY;
      yState.lastTs = nowT;
    });
    el.addEventListener('pointerup', (ev) => {
      if (!yState.dragging) return;
      yState.dragging = false;
      try { el.releasePointerCapture(ev.pointerId); } catch (_) {}
    });
    state.yarn = yState;
    playSfx('pat');
  }

  function spawnWeatherDrop(rect, isDark) {
    if (reducedMotion || !state.prefs.weatherEnabled || !state.weatherInfo || !rect) return;
    const kind = state.weatherInfo.kind;
    if (kind === 'rain') {
      const el = document.createElement('span');
      el.className = 'gp-rain-drop';
      const x = rect.left + 12 + Math.random() * Math.max(40, rect.width - 24);
      el.style.left = `${Math.round(x)}px`;
      el.style.top = `${Math.round(rect.top - 78)}px`;
      layer.appendChild(el);
      window.setTimeout(() => {
        el.remove();
        if (Math.random() > 0.45 && rect) {
          const rp = document.createElement('span');
          rp.className = 'gp-rain-ripple';
          rp.style.left = `${Math.round(x - 14)}px`;
          rp.style.top = `${Math.round(rect.top + 1)}px`;
          layer.appendChild(rp);
          window.setTimeout(() => rp.remove(), 620);
        }
      }, 620);
    } else if (kind === 'clear' && Math.random() > 0.4) {
      spawnParticle('✦', rect.left + 20 + Math.random() * Math.max(40, rect.width - 40), rect.top - 22, isDark ? '#fef08a' : '#fbbf24', { dx: 8, dy: -16, size: 10, dur: 1.4 });
    } else if (kind === 'cloudy' && Math.random() > 0.55) {
      spawnParticle('·', rect.left + 20 + Math.random() * Math.max(40, rect.width - 40), rect.top - 32, isDark ? '#cbd5e1' : '#94a3b8', { dx: 18, dy: 6, size: 14, dur: 1.6 });
    }
  }

  function drawDailyFortune(fromDrawer = false) {
    const f = getDailyFortune();
    const isFirst = state.bond.fortuneDay !== f.day;
    if (isFirst) {
      state.bond.fortuneDay = f.day;
      addBondXp('fortune', 5);
      burstSparkles(7);
      triggerHappy(2600);
    }
    playSfx('fortune');
    if (fromDrawer) {
      renderBondDrawer();
      setBubbleOpen(false);
    } else {
      closeMenu();
      if (state.bubbleOpen) setBubbleOpen(false);
    }
    showFortuneBubble(f, isFirst);
  }

  function clearTreat() {
    state.treatActive = false;
    state.treatKind = 'candy';
    state.treatDroppedAt = 0;
    if (state.treatEl) {
      state.treatEl.remove();
      state.treatEl = null;
    }
    layer.querySelectorAll('.gp-treat').forEach((n) => n.remove());
  }

  function dropStar() {
    if (!state.boxRect || state.dragging) return;
    clearTreat();
    const r = state.boxRect;
    let targetPct = 0.22 + Math.random() * 0.66;
    if (Math.abs(targetPct - state.pct) < 0.16) {
      targetPct = state.pct > 0.55 ? state.pct - 0.24 : state.pct + 0.20;
    }
    targetPct = Math.max(0.10, Math.min(0.90, targetPct));
    const el = document.createElement('span');
    el.className = 'gp-treat gp-star-toy';
    el.setAttribute('data-ag-no-i18n', '1');
    el.innerHTML = `<svg viewBox="0 0 28 28" width="22" height="22" style="display:block;overflow:visible">
      <defs>
        <linearGradient id="gp-gold-star-g" x1="0" y1="0" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#fef08a"/>
          <stop offset="55%" stop-color="#fbbf24"/>
          <stop offset="100%" stop-color="#f59e0b"/>
        </linearGradient>
      </defs>
      <path d="M14 2C15 9 19 13 26 14C19 15 15 19 14 26C13 19 9 15 2 14C9 13 13 9 14 2Z" fill="url(#gp-gold-star-g)" stroke="#92400e" stroke-width="1.4" stroke-linejoin="round"/>
      <circle cx="11.5" cy="11.5" r="1.4" fill="#fff" opacity="0.82"/>
    </svg>`;
    el.style.left = `${Math.round(r.left + r.width * targetPct)}px`;
    el.style.top = `${Math.round(r.top + 2)}px`;
    layer.appendChild(el);
    state.treatEl = el;
    state.treatKind = 'star';
    state.treatPct = targetPct;
    state.treatActive = true;
    state.treatDroppedAt = Date.now();
    state.targetPct = targetPct;
    state.mode = 'walk';
    state.walkPhase = 0;
    state.lastInteractAt = Date.now();
    state.lastActivityAt = Date.now();
    playSfx('send');
    if (state.bubbleOpen) setBubbleOpen(false);
    closeMenu();
  }

  function dropTreat() {
    if (!state.boxRect || state.dragging) return;
    clearTreat();
    const r = state.boxRect;
    let targetPct = 0.24 + Math.random() * 0.64;
    if (Math.abs(targetPct - state.pct) < 0.14) {
      targetPct = state.pct > 0.55 ? state.pct - 0.22 : state.pct + 0.18;
    }
    targetPct = Math.max(0.12, Math.min(0.90, targetPct));
    const el = document.createElement('span');
    el.className = 'gp-treat';
    el.setAttribute('data-ag-no-i18n', '1');
    el.innerHTML = `<svg viewBox="0 0 36 34" width="22" height="21" style="display:block;overflow:visible">
      <defs>
        <linearGradient id="gp-ag-candy-g" x1="12%" y1="92%" x2="88%" y2="85%">
          <stop offset="0%" stop-color="#38bdf8"/>
          <stop offset="28%" stop-color="#86efac"/>
          <stop offset="48%" stop-color="#fde047"/>
          <stop offset="60%" stop-color="#fb923c"/>
          <stop offset="72%" stop-color="#f87171"/>
          <stop offset="86%" stop-color="#818cf8"/>
          <stop offset="100%" stop-color="#3b82f6"/>
        </linearGradient>
      </defs>
      <path d="M 4.5 29.5 C 9.2 26.2 12.2 4.2 18 4.2 C 23.8 4.2 26.8 26.2 31.5 29.5 C 33.4 30.8 31.8 32.6 29.5 31.2 C 25.0 28.4 23.0 20.4 18 20.4 C 13.0 20.4 11.0 28.4 6.5 31.2 C 4.2 32.6 2.6 30.8 4.5 29.5 Z" fill="url(#gp-ag-candy-g)" stroke="#4c3575" stroke-width="1.6" stroke-linejoin="round"/>
      <ellipse cx="15.2" cy="9.8" rx="1.6" ry="2.6" transform="rotate(24 15.2 9.8)" fill="#fff" opacity="0.62"/>
      <circle cx="29.5" cy="7.5" r="1.4" fill="#fde047" opacity="0.9"/>
    </svg>`;
    el.style.left = `${Math.round(r.left + r.width * targetPct)}px`;
    el.style.top = `${Math.round(r.top + 3)}px`;
    layer.appendChild(el);
    state.treatEl = el;
    state.treatKind = 'candy';
    state.treatPct = targetPct;
    state.treatActive = true;
    state.treatDroppedAt = Date.now();
    state.targetPct = targetPct;
    state.mode = 'walk';
    state.walkPhase = 0;
    state.lastInteractAt = Date.now();
    if (state.bubbleOpen) setBubbleOpen(false);
    closeMenu();
  }

  function bumpStat(field, delta = 1) {
    const today = localDateStr();
    if (!state.todayStats || state.todayStats.day !== today) {
      state.todayStats = { day: today, sent: 0, done: 0, focusMin: 0, fed: 0 };
    }
    state.todayStats[field] = (state.todayStats[field] || 0) + delta;
    saveTodayStats(state.todayStats);
    if (state.activeTab === 'notes') renderStatsCard();
  }

  function renderStatsCard() {
    const tr = L();
    const s = state.todayStats && state.todayStats.day === localDateStr()
      ? state.todayStats
      : { sent: 0, done: 0, focusMin: 0, fed: 0 };
    statsWrapEl.innerHTML = `<div class="gp-stats-card">
      <div class="gp-stats-head">✨ ${escapeHtml(tr.statsTitle)}</div>
      <div class="gp-stats-grid">
        <div class="gp-stat-cell"><div class="gp-stat-val">${s.sent}</div><div class="gp-stat-lbl">${escapeHtml(tr.statSent)}</div></div>
        <div class="gp-stat-cell"><div class="gp-stat-val">${s.done}</div><div class="gp-stat-lbl">${escapeHtml(tr.statDone)}</div></div>
        <div class="gp-stat-cell"><div class="gp-stat-val">${s.focusMin}m</div><div class="gp-stat-lbl">${escapeHtml(tr.statFocus)}</div></div>
        <div class="gp-stat-cell"><div class="gp-stat-val">${s.fed}</div><div class="gp-stat-lbl">${escapeHtml(tr.statFed)}</div></div>
      </div>
    </div>`;
  }

  function endStarGame(cancelled = false) {
    if (!state.gameActive) return;
    state.gameActive = false;
    state.gameStars.forEach((st) => st.el.remove());
    state.gameStars = [];
    gameHudEl.classList.remove('gp-show');
    if (!cancelled) {
      const score = state.gameScore;
      const best = Math.max(score, state.bond.starGameBest || 0);
      state.bond.starGameBest = best;
      const xp = Math.min(10, Math.max(1, score));
      addBondXp('star', xp);
      triggerHappy(3200);
      burstSparkles(10);
      playSfx('star');
      showToast(L().gameOver(score, best, xp), 5200);
    }
    state.mode = 'sit';
    setFrame(FRAMES.sitIdle);
  }

  function startStarGame() {
    if (!state.boxRect) return;
    closeMenu();
    if (state.bubbleOpen) setBubbleOpen(false);
    clearTreat();
    state.gameActive = true;
    state.gameScore = 0;
    state.gameSpawned = 0;
    state.gameEndsAt = Date.now() + 15_000;
    state.gameNextSpawnAt = Date.now() + 300;
    state.gameTargetPct = state.pct;
    state.gameStars.forEach((st) => st.el.remove());
    state.gameStars = [];
    gameHudEl.classList.add('gp-show');
    playSfx('send');
  }

  function triggerSendAnim() {
    const now = Date.now();
    state.typingUntil = 0;
    state.lastInteractAt = now;
    bumpStat('sent', 1);
    if (state.prefs.cursorTrail && !reducedMotion && state.boxRect && !state.prefs.miniMode) {
      const sT = getActiveSeason() || 'winter';
      const glyphMap = { winter: '❄', spring: '🌸', summer: '✦', autumn: '🍁' };
      const colMap = { winter: '#bae6fd', spring: '#f9a8d4', summer: '#fde047', autumn: '#fb923c' };
      for (let i = 0; i < 6; i++) {
        spawnTrailDot(state.boxRect.left + state.boxRect.width * (0.18 + i * 0.12), state.boxRect.top + 4, glyphMap[sT], colMap[sT]);
      }
    }
    if (F.send_1 && F.send_2) {
      state.mode = 'send1';
      state.sendStageUntil = now + 460;
      state.happyUntil = now + 3100;
      setFrame(FRAMES.send1);
      actor.className = 'gp-anim-sit' + (state.bubbleOpen ? ' gp-bubble-open' : '');
      playSfx('send');
    } else {
      triggerTransientPose('nom', FRAMES.nom, 'gp-anim-nom', 4200);
      burstSparkles(7);
      playSfx('send');
    }
  }

  function spawnPaperPlane() {
    if (reducedMotion || !actor.isConnected) return;
    const ar = actor.getBoundingClientRect();
    spawnParticle('✈', ar.left + ar.width * 0.72, ar.top + 22, '#a855f7', {
      dx: 68,
      dy: -54,
      rot: -18,
      size: 16,
      dur: 1.15,
    });
    burstSparkles(7);
  }

  function closeMenu() {
    state.menuOpen = false;
    menuEl.classList.remove('gp-open');
  }

  function openMenu(x, y) {
    syncSettingsUI();
    state.menuOpen = true;
    menuEl.classList.add('gp-open');
    const ar = actor.getBoundingClientRect();
    const mw = menuEl.offsetWidth || 168;
    const mh = menuEl.offsetHeight || 205;
    const left = Math.max(10, Math.min(window.innerWidth - mw - 10, x - mw / 2));
    const top = Math.max(10, Math.min(window.innerHeight - mh - 10, ar.top - mh - 12));
    menuEl.style.left = `${Math.round(left)}px`;
    menuEl.style.top = `${Math.round(top)}px`;
  }

  function burstSparkles(count = 6) {
    const r = actor.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height * 0.28;
    const outfit = getActiveOutfit();
    const festP = OUTFIT_PARTICLES[outfit];
    const isLv3 = getBondLevel(state.bond.xp) >= 3;
    const glyphs = festP ? festP.glyphs : ['✦', '✧', '♪', '♥', '⋆'];
    const colors = festP
      ? festP.colors
      : (isLv3
        ? ['#f43f5e', '#fb923c', '#fde047', '#34d399', '#38bdf8', '#a855f7', '#f472b6']
        : ['#a855f7', '#f472b6', '#60a5fa', '#f59e0b', '#c084fc']);
    for (let i = 0; i < count; i++) {
      const ang = -Math.PI * 0.85 + (Math.PI * 0.7 * i) / Math.max(1, count - 1) + (Math.random() * 0.3 - 0.15);
      const dist = 24 + Math.random() * 22;
      spawnParticle(
        glyphs[i % glyphs.length],
        cx + (Math.random() * 12 - 6),
        cy + (Math.random() * 8 - 4),
        colors[i % colors.length],
        {
          dx: Math.cos(ang) * dist,
          dy: Math.sin(ang) * dist - 10,
          size: 11 + Math.round(Math.random() * 4),
          dur: 0.75 + Math.random() * 0.35,
        }
      );
    }
  }

  function getTightestPct(q) {
    if (!q || !q.ok || !Array.isArray(q.pools) || !q.pools.length) return null;
    const vals = [];
    for (const p of q.pools) {
      if (p.fiveHour && typeof p.fiveHour.remainingPct === 'number') vals.push(p.fiveHour.remainingPct);
      if (p.weekly && typeof p.weekly.remainingPct === 'number') vals.push(p.weekly.remainingPct);
    }
    if (!vals.length) return null;
    // 优先看 Gemini 池
    const gem = q.pools.find((p) => p.id === 'gemini');
    if (gem) {
      const gvals = [];
      if (gem.fiveHour && typeof gem.fiveHour.remainingPct === 'number') gvals.push(gem.fiveHour.remainingPct);
      if (gem.weekly && typeof gem.weekly.remainingPct === 'number') gvals.push(gem.weekly.remainingPct);
      if (gvals.length) return Math.min(...gvals);
    }
    return Math.min(...vals);
  }

  function L() {
    return I18N[state.prefs.lang === 'zh' ? 'zh' : 'en'];
  }

  function fmtCountdown(iso, unused) {
    if (!iso) return '';
    const ts = Date.parse(iso);
    if (!Number.isFinite(ts)) return '';
    const diff = ts - Date.now();
    const tr = L();
    if (diff <= 0) return tr.resetSoon;
    if (unused) {
      const h = Math.floor(diff / 3_600_000);
      return h >= 24 ? tr.unusedIdle : tr.unusedFull;
    }
    const totalMin = Math.max(1, Math.round(diff / 60_000));
    const d = Math.floor(totalMin / 1440);
    const h = Math.floor((totalMin % 1440) / 60);
    const m = totalMin % 60;
    if (d > 0) return tr.resetDH(d, h);
    if (h > 0) return tr.resetHM(h, m);
    return tr.resetM(m);
  }

  function fmtUpdated(ts) {
    const tr = L();
    if (!ts) return tr.waitSync;
    const diff = Math.max(0, Math.round((Date.now() - ts) / 1000));
    if (diff < 10) return tr.justNow;
    if (diff < 60) return tr.secAgo(diff);
    const d = new Date(ts);
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return tr.updatedAt(`${hh}:${mm}`);
  }

  function escapeHtml(s) {
    return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function pickQuote(q) {
    const tr = L();
    if (!q) return tr.qInit;
    if (!q.ok) return tr.qErr;
    const min = getTightestPct(q);
    if (min == null) return tr.qEmpty;
    if (min >= 75) {
      const lv = getBondLevel(state.bond.xp);
      if (state.prefs.persona !== 'default') return getPersonaLine('high', tr.qHigh);
      if (lv >= 5 && Array.isArray(tr.qBondLv5) && Math.random() > 0.35) {
        return tr.qBondLv5[Math.floor(Math.random() * tr.qBondLv5.length)];
      }
      return lv >= 3 && Math.random() > 0.5 ? tr.qBondHi : tr.qHigh;
    }
    if (min >= 40) return getPersonaLine('mid', tr.qMid);
    if (min >= 18) return getPersonaLine('low', tr.qLow);
    return getPersonaLine('low', tr.qCrit);
  }

  function renderQuotaRow(label, win) {
    const tr = L();
    if (!win || typeof win.remainingPct !== 'number') {
      return `
        <div class="gp-row">
          <div class="gp-row-top">
            <span class="gp-row-label">${escapeHtml(label)}</span>
            <span class="gp-row-reset">${escapeHtml(tr.noBucket)}</span>
          </div>
          <div class="gp-bar-track"><div class="gp-bar-fill" style="width:0%"></div></div>
        </div>
      `;
    }
    const pct = Math.max(0, Math.min(100, win.remainingPct));
    const pctText = Number.isInteger(pct) ? `${pct}%` : `${pct.toFixed(1)}%`;
    const cls = pct < 15 ? 'is-low' : pct < 35 ? 'is-warn' : '';
    const resetText = fmtCountdown(win.resetTime, win.unused) || (pct >= 99.9 ? tr.unusedFull : '');
    return `
      <div class="gp-row">
        <div class="gp-row-top">
          <span class="gp-row-label">${escapeHtml(label)}</span>
          <span>
            <span class="gp-row-val">${pctText}</span>
            ${resetText ? `<span class="gp-row-reset">${escapeHtml(resetText)}</span>` : ''}
          </span>
        </div>
        <div class="gp-bar-track">
          <div class="gp-bar-fill ${cls}" style="width:${pct}%"></div>
        </div>
      </div>
    `;
  }

  function setActiveTab(tab) {
    const valid = tab === 'notes' || tab === 'bond' || tab === 'settings' ? tab : 'quota';
    state.activeTab = valid;
    tabsEl.querySelectorAll('.gp-tab').forEach((b) => b.classList.toggle('is-active', b.dataset.tab === valid));
    paneQuota.classList.toggle('is-active', valid === 'quota');
    paneNotes.classList.toggle('is-active', valid === 'notes');
    paneBond.classList.toggle('is-active', valid === 'bond');
    paneSettings.classList.toggle('is-active', valid === 'settings');
    if (valid === 'bond') renderBondDrawer();
    if (valid === 'notes') {
      dailyWrapEl.innerHTML = buildDailyBarHtml(state.qHist, state.prefs.lang === 'zh');
      renderStatsCard();
      renderMemos();
    }
    requestAnimationFrame(positionBubble);
  }

  function renderMemos() {
    const tr = L();
    const list = state.memos || [];
    const itemsHtml = list.map((m) => `
      <div class="gp-memo-item${m.done ? ' is-done' : ''}">
        <button type="button" class="gp-memo-check" data-memo-toggle="${escapeHtml(m.id)}">${m.done ? '✓' : ''}</button>
        <span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escapeHtml(m.text)}</span>
        <button type="button" class="gp-memo-del" data-memo-del="${escapeHtml(m.id)}" aria-label="Delete">×</button>
      </div>
    `).join('');
    const formHtml = list.length < 3
      ? `<form class="gp-memo-form" id="gp-memo-form"><input type="text" class="gp-memo-input" id="gp-memo-input" maxlength="48" placeholder="${escapeHtml(tr.memoPlaceholder)}" /><button type="submit" class="gp-pomo-mini-btn">${escapeHtml(tr.memoAdd)}</button></form>`
      : '';
    memoCardEl.innerHTML = `<div class="gp-memo-head"><span>📝 ${escapeHtml(tr.memoTitle)}</span><span style="opacity:0.7;font-weight:600">${list.length}/3</span></div>${itemsHtml}${formHtml}`;
    const form = document.getElementById('gp-memo-form');
    if (form) {
      form.onsubmit = (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        const inp = document.getElementById('gp-memo-input');
        const txt = (inp?.value || '').trim().slice(0, 48);
        if (!txt || state.memos.length >= 3) return;
        state.memos.push({ id: String(Date.now()), text: txt, done: false });
        saveMemos(state.memos);
        renderMemos();
        requestAnimationFrame(positionBubble);
      };
    }
    memoCardEl.querySelectorAll('[data-memo-toggle]').forEach((btn) => {
      btn.onclick = (ev) => {
        ev.stopPropagation();
        const id = btn.getAttribute('data-memo-toggle');
        const item = state.memos.find((x) => x.id === id);
        if (!item) return;
        item.done = !item.done;
        saveMemos(state.memos);
        renderMemos();
        if (item.done) {
          addBondXp('memo', 2);
          triggerHappy(2200);
          burstSparkles(6);
          playSfx('star');
          showToast(L().memoDoneToast, 2800);
        }
      };
    });
    memoCardEl.querySelectorAll('[data-memo-del]').forEach((btn) => {
      btn.onclick = (ev) => {
        ev.stopPropagation();
        const id = btn.getAttribute('data-memo-del');
        state.memos = state.memos.filter((x) => x.id !== id);
        saveMemos(state.memos);
        renderMemos();
        requestAnimationFrame(positionBubble);
      };
    });
  }

  function rebuildOutfitSeg() {
    const prev = outfitSeg.querySelectorAll('button[data-outfit]');
    const existing = new Set(Array.from(prev).map((b) => b.dataset.outfit));
    for (const k of OUTFIT_ORDER) {
      if (existing.has(k)) continue;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.outfit = k;
      btn.textContent = OUTFIT_ICONS[k] || '🎀';
      const meta = CUSTOM_PACK_META[k];
      if (meta) btn.title = state.prefs.lang === 'zh' ? meta.nameZh : meta.name;
      outfitSeg.appendChild(btn);
    }
  }

  function showTourStep(step) {
    const tr = L();
    if (step < 0 || step >= tr.tourSteps.length) {
      state.tourStep = -1;
      state.prefs.onboarded = true;
      savePrefs(state.prefs);
      hideToast();
      return;
    }
    state.tourStep = step;
    toastEl.classList.remove('gp-is-fortune');
    toastEl.innerHTML = `<span>${escapeHtml(tr.tourSteps[step])}</span><button type="button" class="gp-tour-skip" id="gp-tour-skip-btn">${escapeHtml(tr.tourSkip)}</button>`;
    toastEl.classList.add('gp-show');
    positionToast();
    requestAnimationFrame(positionToast);
    window.clearTimeout(state.toastTimer);
    const skipBtn = document.getElementById('gp-tour-skip-btn');
    if (skipBtn) {
      skipBtn.onclick = (ev) => {
        ev.stopPropagation();
        state.tourStep = -1;
        state.prefs.onboarded = true;
        savePrefs(state.prefs);
        hideToast();
      };
    }
  }

  function checkSpecialDates() {
    const d = new Date();
    const today = localDateStr(d);
    const mmdd = today.slice(5);
    const days = getBondDays(state.bond.firstDay);
    let key = '';
    let msg = '';
    const tr = L();
    if (state.prefs.birthday && state.prefs.birthday === mmdd) {
      key = `${today}:bday`;
      msg = tr.toastBirthday;
    } else if ([7, 30, 100, 365].includes(days)) {
      key = `${today}:anniv${days}`;
      msg = tr.toastAnniv(days);
    } else if (mmdd === '12-25') {
      key = `${today}:xmas`;
      msg = tr.toastFestXmas;
    } else if (mmdd === '01-01') {
      key = `${today}:ny`;
      msg = tr.toastFestNY;
    } else if (mmdd === '10-31') {
      key = `${today}:witch`;
      msg = tr.toastFestWitch;
    }
    if (key && state.bond.lastCelebratedKey !== key) {
      state.bond.lastCelebratedKey = key;
      saveBond(state.bond);
      triggerHappy(4200);
      burstSparkles(12);
      playSfx('star');
      showToast(msg, 6500);
      return true;
    }
    return false;
  }

  function describeWeather(info, isZh) {
    const code = typeof info?.code === 'number' ? info.code : -1;
    let ico = '🌤';
    let zh = '晴';
    let en = 'Clear';
    if (code === 0) { ico = '☀'; zh = '晴'; en = 'Clear'; }
    else if (code === 1) { ico = '🌤'; zh = '少云'; en = 'Fair'; }
    else if (code === 2) { ico = '⛅'; zh = '多云'; en = 'Cloudy'; }
    else if (code === 3) { ico = '☁'; zh = '阴'; en = 'Overcast'; }
    else if (code === 45 || code === 48) { ico = '🌫'; zh = '雾'; en = 'Fog'; }
    else if (code >= 51 && code <= 57) { ico = '🌦'; zh = '细雨'; en = 'Drizzle'; }
    else if (code === 65 || code === 67 || code === 82) { ico = '🌧'; zh = '大雨'; en = 'Heavy'; }
    else if (code === 66) { ico = '🌧'; zh = '冻雨'; en = 'Sleet'; }
    else if ((code >= 61 && code <= 64) || code === 80 || code === 81) { ico = '🌧'; zh = '雨'; en = 'Rain'; }
    else if ((code >= 71 && code <= 77) || code === 85 || code === 86) { ico = '❄'; zh = '雪'; en = 'Snow'; }
    else if (code >= 95) { ico = '⛈'; zh = '雷雨'; en = 'Storm'; }
    else if (info?.kind === 'rain') { ico = '🌧'; zh = '雨'; en = 'Rain'; }
    else if (info?.kind === 'snow') { ico = '❄'; zh = '雪'; en = 'Snow'; }
    else if (info?.kind === 'cloudy') { ico = '☁'; zh = '多云'; en = 'Cloudy'; }
    else if (info?.kind === 'clear') { ico = '☀'; zh = '晴'; en = 'Clear'; }
    return { ico, label: isZh ? zh : en };
  }

  function syncSettingsUI() {
    const tr = L();
    const isZh = state.prefs.lang === 'zh';
    actor.title = tr.actorTitle;
    hintEl.textContent = tr.hint;
    bubble.setAttribute('aria-label', tr.dialogAria);
    titleEl.textContent = isZh ? 'Gemini娘' : 'Gemini-chan';
    refreshBtn.setAttribute('aria-label', tr.refresh);
    refreshBtn.title = tr.refresh;
    closeBtn.setAttribute('aria-label', tr.closeAria);
    seasonBtn.title = tr.seasonTip;
    tQuotaLbl.textContent = tr.tabQuota;
    tNotesLbl.textContent = tr.tabNotes;
    tBondLbl.textContent = tr.tabBond(getBondLevel(state.bond.xp));
    tSettingsLbl.textContent = tr.tabSettings;
    sgAppearance.textContent = tr.grpAppearance;
    sgCompanion.textContent = tr.grpCompanion;
    sgSystem.textContent = tr.grpSystem;
    setLangLbl.textContent = tr.langLabel;
    setSeasonLbl.textContent = tr.seasonLabel;
    setSoundLbl.textContent = tr.soundLabel;
    setAlertsLbl.textContent = tr.alertsLabel;
    setPomoLbl.textContent = tr.pomoLabel;
    setOutfitLbl.textContent = tr.outfitLabel;
    ofAutoBtn.textContent = tr.seasonAuto;
    setAuraLbl.textContent = tr.auraLabel;
    setSizeLbl.textContent = tr.sizeLabel;
    szSBtn.textContent = tr.sizeS;
    szMBtn.textContent = tr.sizeM;
    szLBtn.textContent = tr.sizeL;
    setDimLbl.textContent = tr.dimLabel;
    setSfxLbl.textContent = tr.sfxLabel;
    setShortcutsEl.textContent = tr.shortcutsHint;
    setBdayLbl.textContent = tr.birthdayLabel;
    if (document.activeElement !== bdayInputEl) bdayInputEl.value = state.prefs.birthday || '';
    setUpdLbl.textContent = tr.updatesLabel;
    tourReplayBtn.textContent = tr.replayTour;
    updSeg.querySelectorAll('button').forEach((b) => b.classList.toggle('on', (b.dataset.val === '1') === Boolean(state.prefs.checkUpdates)));
    const showUpd = Boolean(state.prefs.checkUpdates && state.updateInfo && state.updateInfo.hasUpdate);
    updDotEl.classList.toggle('is-show', showUpd);
    updBannerEl.classList.toggle('is-show', showUpd);
    updWrapEl.classList.toggle('is-show', showUpd);
    if (showUpd) {
      updBannerEl.textContent = tr.updateAvail(state.updateInfo.latest);
      updBannerEl.href = state.updateInfo.url;
      const notes = Array.isArray(state.updateInfo.notes) ? state.updateInfo.notes : [];
      updNotesBtn.style.display = notes.length ? '' : 'none';
      updNotesBtn.textContent = state.updNotesOpen ? tr.updNotesHide : tr.updNotesToggle;
      updNotesEl.innerHTML = notes.map((n) => `<li>${escapeHtml(n)}</li>`).join('');
      updNotesEl.classList.toggle('is-open', Boolean(state.updNotesOpen && notes.length));
    }
    const toyIcoMap = { winter: '🔥', spring: '🪁', summer: '🌀', autumn: '🍂' };
    mToy.textContent = tr.menuToy;
    mToyIco.textContent = toyIcoMap[getActiveSeason() || 'winter'] || '🔥';
    setCareLbl.textContent = tr.careLabel;
    careSeg.querySelectorAll('button').forEach((b) => b.classList.toggle('on', Number(b.dataset.val) === Number(state.prefs.careMin || 0)));
    setPersonaLbl.textContent = tr.personaLabel;
    pDefBtn.textContent = tr.personaDefault;
    pTsunBtn.textContent = tr.personaTsundere;
    pSweetBtn.textContent = tr.personaSweet;
    pSnarkBtn.textContent = tr.personaSnarky;
    quotesImpBtn.textContent = tr.quotesImport;
    quotesExpBtn.textContent = tr.quotesExport;
    personaSeg.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.val === (state.prefs.persona || 'default')));
    setAmbLbl.textContent = tr.ambientLabel;
    ambOffBtn.textContent = tr.ambOff;
    ambAutoBtn.textContent = tr.ambAuto;
    ambRainBtn.textContent = tr.ambRain;
    ambHearthBtn.textContent = tr.ambHearth;
    ambPurrBtn.textContent = tr.ambPurr;
    ambSeg.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.val === (state.prefs.ambient || 'off')));
    syncAmbientAudio();
    layer.dataset.gpOutfit = getActiveOutfit();
    rebuildOutfitSeg();
    ssAutoBtn.textContent = tr.seasonAuto;
    ssOffBtn.textContent = tr.seasonOff;
    feedBtn.title = tr.menuFeed;
    feedLbl.textContent = tr.feedBtn;
    msPlay.textContent = tr.menuSecPlay;
    msQuick.textContent = tr.menuSecQuick;
    mFeed.textContent = tr.menuFeed;
    mStar.textContent = tr.menuStar;
    mYarn.textContent = tr.menuYarn;
    mQuiet.textContent = tr.menuQuiet;
    mQuietV.textContent = state.prefs.quiet ? tr.on : tr.off;
    mMini.textContent = tr.menuMini;
    mMiniV.textContent = state.prefs.miniMode ? tr.on : tr.off;
    miniBtn.title = tr.miniAria;
    setTrailLbl.textContent = tr.trailLabel;
    trailSeg.querySelectorAll('button').forEach((b) => b.classList.toggle('on', (b.dataset.val === '1') === Boolean(state.prefs.cursorTrail)));
    setBehavLbl.textContent = tr.behaviorLabel;
    bhLivelyBtn.textContent = tr.behaviorLively;
    bhStillBtn.textContent = tr.behaviorStill;
    behavSeg.querySelectorAll('button').forEach((b) => b.classList.toggle('on', (b.dataset.val === '1') === Boolean(state.prefs.stillMode)));
    setWeatherLbl.textContent = tr.weatherLabel;
    cityInputEl.placeholder = tr.weatherCityPh;
    if (document.activeElement !== cityInputEl) cityInputEl.value = state.prefs.weatherCity || '';
    weatherSeg.querySelectorAll('button').forEach((b) => b.classList.toggle('on', (b.dataset.val === '1') === Boolean(state.prefs.weatherEnabled)));
    weatherPillEl.classList.remove('is-show', 'is-err', 'is-loading');
    if (state.prefs.weatherEnabled && state.weatherInfo) {
      if (state.weatherInfo.loading) {
        weatherPillEl.textContent = '…';
        weatherPillEl.title = state.weatherInfo.city || '';
        weatherPillEl.classList.add('is-show', 'is-loading');
      } else if (state.weatherInfo.error) {
        const isNet = state.weatherInfo.error === 'network';
        weatherPillEl.textContent = isZh ? (isNet ? '离线' : '未找到') : (isNet ? 'Offline' : 'Not found');
        weatherPillEl.title = state.weatherInfo.city || '';
        weatherPillEl.classList.add('is-show', 'is-err');
      } else if (state.weatherInfo.kind) {
        const w = describeWeather(state.weatherInfo, isZh);
        const tempTxt = state.weatherInfo.tempC != null ? ` ${state.weatherInfo.tempC}°` : '';
        weatherPillEl.textContent = `${w.ico} ${w.label}${tempTxt}`;
        weatherPillEl.title = [state.weatherInfo.city, w.label, state.weatherInfo.tempC != null ? `${state.weatherInfo.tempC}°C` : ''].filter(Boolean).join(' · ');
        weatherPillEl.classList.add('is-show');
      }
    }
    setQuietLbl.textContent = tr.quietLabel;
    quietSeg.querySelectorAll('button').forEach((b) => b.classList.toggle('on', (b.dataset.val === '1') === Boolean(state.prefs.quiet)));
    mStarGame.textContent = tr.menuStarGame;
    mFortune.textContent = tr.menuFortune;
    mWander.textContent = tr.menuMotion;
    mWanderV.textContent = state.prefs.wander ? tr.roaming : tr.pinned;
    mPose.textContent = tr.menuPose;
    mPomo.textContent = tr.menuPomo;
    mPomoV.textContent = state.prefs.pomo ? tr.pomoMin(state.prefs.pomo) : tr.off;
    mSeason.textContent = tr.seasonLabel;
    const sPref = state.prefs.season;
    const sAct = getActiveSeason();
    mSeasonIco.textContent = sPref === 'off' ? '🚫' : (SEASON_META[sPref === 'auto' ? sAct : sPref]?.icon || '❄');
    mSeasonV.textContent = sPref === 'off' ? tr.seasonOff : sPref === 'auto' ? tr.seasonAuto : (isZh ? (SEASON_META[sPref]?.short || sPref) : (SEASON_META[sPref]?.shortEn || sPref));
    mOutfit.textContent = tr.outfitLabel;
    const oPref = state.prefs.outfit || 'auto';
    const oAct = getActiveOutfit();
    mOutfitIco.textContent = OUTFIT_ICONS[oPref === 'auto' ? oAct : oPref] || '✦';
    mOutfitV.textContent = oPref === 'auto' ? tr.seasonAuto : (OUTFIT_ICONS[oPref] || oPref);
    mSettings.textContent = tr.menuSettings;
    mHide.textContent = tr.menuHide;
    recallBtn.textContent = tr.recallText;
    layer.querySelectorAll('.gp-lbl-off').forEach((el) => { el.textContent = tr.off; });
    layer.querySelectorAll('.gp-lbl-on').forEach((el) => { el.textContent = tr.on; });
    soundSeg.querySelectorAll('button').forEach((b) => b.classList.toggle('on', (b.dataset.val === '1') === Boolean(state.prefs.sound)));
    alertsSeg.querySelectorAll('button').forEach((b) => b.classList.toggle('on', (b.dataset.val === '1') === Boolean(state.prefs.alerts)));
    pomoSeg.querySelectorAll('button').forEach((b) => b.classList.toggle('on', Number(b.dataset.val) === (state.prefs.pomo || 0)));
    outfitSeg.querySelectorAll('button').forEach((b) => {
      const k = b.dataset.outfit;
      if (k !== 'auto' && k !== 'default') b.style.display = hasOutfitPack(k) ? '' : 'none';
      b.classList.toggle('on', k === (state.prefs.outfit || 'auto'));
    });
    auraSeg.querySelectorAll('button').forEach((b) => b.classList.toggle('on', (b.dataset.val === '1') === Boolean(state.prefs.aura)));
    sizeSeg.querySelectorAll('button').forEach((b) => b.classList.toggle('on', Number(b.dataset.scale) === getPetScale()));
    dimSeg.querySelectorAll('button').forEach((b) => b.classList.toggle('on', (b.dataset.val === '1') === Boolean(state.prefs.dimIdle)));
    sfxSeg.querySelectorAll('button').forEach((b) => b.classList.toggle('on', (b.dataset.val === '1') === Boolean(state.prefs.sfx)));
    if (state.activeTab === 'bond') renderBondDrawer();
    syncPomoUI();
    applyActorSize();
    langSeg.querySelectorAll('button').forEach((b) => {
      b.classList.toggle('on', b.dataset.lang === (isZh ? 'zh' : 'en'));
    });
    seasonSeg.querySelectorAll('button').forEach((b) => {
      b.classList.toggle('on', b.dataset.season === state.prefs.season);
    });
  }

  function renderQuota() {
    const tr = L();
    const isZh = state.prefs.lang === 'zh';
    syncSettingsUI();
    const q = state.quota;
    const sPref = state.prefs.season;
    const sActual = getActiveSeason();
    if (sPref === 'off') {
      seasonBtn.textContent = tr.floorOff;
    } else {
      const m = SEASON_META[sPref === 'auto' ? sActual : sPref] || SEASON_META.winter;
      seasonBtn.textContent = `${m.icon} ${isZh ? m.short : m.shortEn}`;
    }
    wanderBtn.textContent = state.prefs.wander ? tr.roaming : tr.pinned;
    refreshBtn.classList.toggle('gp-refreshing', state.refreshing);

    const minPct = getTightestPct(q);
    if (minPct != null && minPct < 25) {
      badge.style.display = 'flex';
      badge.textContent = `${Math.round(minPct)}%`;
      badge.style.background = minPct < 15
        ? 'linear-gradient(135deg, #ef4444, #f43f5e)'
        : 'linear-gradient(135deg, #f59e0b, #fb7185)';
    } else {
      badge.style.display = 'none';
    }

    if (q && q.plan) {
      planEl.textContent = q.plan;
      planEl.style.display = 'inline-block';
    } else {
      planEl.style.display = 'none';
    }

    quoteEl.textContent = pickQuote(q);
    updatedEl.textContent = q ? fmtUpdated(q.updatedAt) : tr.waitSync;

    if (!q) {
      bodyEl.innerHTML = `<div class="gp-empty">${escapeHtml(tr.loadingQuota)}</div>`;
      return;
    }
    if (!q.ok || !Array.isArray(q.pools) || !q.pools.length) {
      bodyEl.innerHTML = `<div class="gp-empty">${escapeHtml((!isZh && q.error && /[\u4e00-\u9fa5]/.test(q.error)) ? tr.noData : (q.error || tr.noData))}</div>`;
      return;
    }

    bodyEl.innerHTML = q.pools
      .map((p) => {
        const is3p = p.id === '3p';
        const dotCls = is3p ? 'gp-dot is-3p' : 'gp-dot';
        const isActivePool = Boolean(state.activeModelFamily && state.activeModelFamily !== 'unknown' && ((is3p && state.activeModelFamily === '3p') || (!is3p && state.activeModelFamily === 'gemini')));
        const activeBadge = isActivePool ? `<span class="gp-active-pill">${escapeHtml(tr.activePool)}</span>` : '';
        const collapsed = Array.isArray(state.prefs.collapsedPools) && state.prefs.collapsedPools.includes(p.id);
        const h5p = getWinPct(p.fiveHour);
        const wkp = getWinPct(p.weekly);
        const sumParts = [];
        if (h5p != null) sumParts.push(`${Math.round(h5p)}%`);
        if (wkp != null) sumParts.push(`${Math.round(wkp)}%`);
        const summaryHtml = collapsed ? `<span class="gp-pool-summary">${sumParts.join(' / ')}</span>` : '';
        const pts = state.qHist[p.id] || [];
        const targetWin = p.fiveHour || p.weekly;
        const winPct = getWinPct(targetWin);
        const bellBtn = !collapsed && ((winPct != null && winPct < 85 && !is3p) || (winPct != null && winPct < 85 && isActivePool))
          ? `<button type="button" class="gp-bell-btn${state.prefs.resetBell ? ' is-on' : ''}" data-gp-bell="1">🔔 ${escapeHtml(state.prefs.resetBell ? tr.bellOn : tr.bellOff)}</button>`
          : '';
        const spark = buildSparklineSvg(pts, is3p);
        const eta = estimateBurnEta(pts, targetWin);
        const etaHtml = eta
          ? `<span class="gp-eta${eta.warn ? ' is-warn' : ''}">${escapeHtml(eta.warn ? tr.etaWarn(fmtEtaShort(eta.etaMs)) : tr.etaLeft(fmtEtaShort(eta.etaMs)))}</span>`
          : `<span class="gp-eta" style="opacity:0.72">${escapeHtml(pts.length >= 2 ? tr.trendSteady : tr.trendTrack)}</span>`;
        const trendHtml = (spark || etaHtml)
          ? `<div class="gp-trend-row">${spark}${etaHtml}</div>`
          : '';
        return `
          <div class="gp-pool${is3p ? ' is-3p' : ''}${isActivePool ? ' is-active-pool' : ''}${collapsed ? ' is-collapsed' : ''}">
            <div class="gp-pool-head" data-gp-pool-toggle="${escapeHtml(p.id)}">
              <span class="gp-pool-tag"><span class="${dotCls}"></span>${escapeHtml(p.label)}${activeBadge}<span class="gp-pool-chevron">${collapsed ? '▸' : '▾'}</span></span>
              ${collapsed ? summaryHtml : bellBtn}
            </div>
            ${collapsed ? '' : `${renderQuotaRow(tr.fiveHour, p.fiveHour)}${renderQuotaRow(tr.weekly, p.weekly)}${trendHtml}`}
          </div>
        `;
      })
      .join('');
    bodyEl.querySelectorAll('[data-gp-pool-toggle]').forEach((hdr) => {
      hdr.onclick = (ev) => {
        if (ev.target.closest('[data-gp-bell]')) return;
        ev.stopPropagation();
        const pid = hdr.getAttribute('data-gp-pool-toggle');
        if (!Array.isArray(state.prefs.collapsedPools)) state.prefs.collapsedPools = [];
        const idx = state.prefs.collapsedPools.indexOf(pid);
        if (idx >= 0) state.prefs.collapsedPools.splice(idx, 1);
        else state.prefs.collapsedPools.push(pid);
        savePrefs(state.prefs);
        renderQuota();
        requestAnimationFrame(positionBubble);
      };
    });
    bodyEl.querySelectorAll('[data-gp-bell]').forEach((btn) => {
      btn.onclick = (ev) => {
        ev.stopPropagation();
        state.prefs.resetBell = !state.prefs.resetBell;
        savePrefs(state.prefs);
        if (state.prefs.resetBell) playSfx('pat');
        renderQuota();
      };
    });
    dailyWrapEl.innerHTML = buildDailyBarHtml(state.qHist, isZh);
    renderStatsCard();
    renderMemos();
  }

  function requestBridge(cmd) {
    try {
      if (typeof window.__geminiPetBridge === 'function') {
        const isQuota = cmd === 'refresh' || cmd === 'open';
        if (isQuota) {
          state.refreshing = true;
          refreshBtn.classList.add('gp-refreshing');
        }
        window.__geminiPetBridge(cmd);
        if (isQuota) {
          window.setTimeout(() => {
            state.refreshing = false;
            refreshBtn.classList.remove('gp-refreshing');
          }, 1200);
        }
      }
    } catch (_) {}
  }

  function setBubbleOpen(open) {
    state.bubbleOpen = open;
    bubble.classList.toggle('gp-open', open);
    actor.classList.toggle('gp-bubble-open', open);
    if (open) {
      state.lastInteractAt = Date.now();
      renderQuota();
      positionBubble();
      requestAnimationFrame(positionBubble);
      requestBridge('open');
      addBondXp('check', 1);
      closeMenu();
      // 开心跳起 + 切换笑脸星芒姿势
      triggerHappy(2800);
    } else if (state.mode === 'happy') {
      state.happyUntil = Date.now() + 260;
    }
  }

  function triggerHappy(ms = 1400) {
    state.mode = 'happy';
    state.happyUntil = Date.now() + ms;
    setFrame(FRAMES.sitHappy);
    actor.className = 'gp-anim-happy' + (state.bubbleOpen ? ' gp-bubble-open' : '');
    burstSparkles(6);
  }

  function spawnLandingPuff(count = 6) {
    if (reducedMotion || !actor.isConnected) return;
    const ar = actor.getBoundingClientRect();
    const cx = ar.left + ar.width / 2;
    const cy = ar.bottom - (isSeatedFrame(state.facing) ? 18 : 6);
    const sNow = getActiveSeason();
    const meta = sNow ? SEASON_META[sNow] : null;
    for (let i = 0; i < count; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const spread = 14 + Math.random() * 22;
      const glyph = meta ? meta.puff[Math.floor(Math.random() * meta.puff.length)] : '✦';
      const col = meta ? meta.puffColors[Math.floor(Math.random() * meta.puffColors.length)] : '#c084fc';
      spawnParticle(glyph, cx + side * (4 + Math.random() * 8), cy, col, {
        dx: side * spread,
        dy: -8 - Math.random() * 14,
        size: sNow === 'winter' ? 11 + Math.round(Math.random() * 4) : 10 + Math.round(Math.random() * 3),
        dur: 0.62 + Math.random() * 0.28,
      });
    }
  }

  function isSeatedFrame(name) {
    return name === FRAMES.sitIdle
      || name === FRAMES.sitBlink
      || name === FRAMES.sitHappy
      || name === FRAMES.sitSleep
      || name === FRAMES.sitPout
      || name === FRAMES.think
      || name === FRAMES.nom
      || name === FRAMES.stretch
      || name === FRAMES.shiver
      || name === FRAMES.pat
      || name === FRAMES.dizzy
      || name === FRAMES.typing1
      || name === FRAMES.typing2
      || name === FRAMES.send1
      || name === FRAMES.send2
      || name === FRAMES.toyCampfire
      || name === FRAMES.toyKite
      || name === FRAMES.toyPinwheel
      || name === FRAMES.toyLeafpile
      || /^sit_/.test(name || '');
  }

  function isPeekFrame(name) {
    return Boolean(F.peek) && name === FRAMES.peek;
  }

  function detectActiveModel(boxEl) {
    if (!boxEl) return null;
    const btn = boxEl.querySelector('[data-testid="model-selector-trigger"]');
    if (!btn) return null;
    const raw = (btn.innerText || btn.textContent || btn.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ');
    if (!raw) return null;
    let family = 'unknown';
    if (/gemini/i.test(raw)) family = 'gemini';
    else if (/claude|gpt|\bo[134]\b|sonnet|opus|haiku|codex/i.test(raw)) family = '3p';
    return { raw: raw.slice(0, 48), family };
  }

  function detectChatError() {
    const candidates = document.querySelectorAll('[role="alert"], .text-destructive');
    for (const el of candidates) {
      if (layer.contains(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 40 || r.height < 14) continue;
      const txt = (el.innerText || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 120);
      if (txt && /error|failed|retry|rate limit|quota exceeded|出错|失败|重试|限流/i.test(txt)) {
        return txt;
      }
    }
    return '';
  }

  function resetPomoTimer(autoStart = false) {
    const mins = state.prefs.pomo || 0;
    state.pomoRemainMs = mins * 60_000;
    state.pomoRunning = Boolean(mins > 0 && autoStart);
    state.pomoLastTickAt = Date.now();
    state.pomoStartedAt = Date.now();
    syncPomoUI();
  }

  function syncPomoUI() {
    const mins = state.prefs.pomo || 0;
    const tr = L();
    if (!mins) {
      pomoBarEl.classList.remove('is-visible');
      mPomoV.textContent = tr.off;
      return;
    }
    const totalMs = mins * 60_000;
    if (state.pomoRemainMs <= 0 && !state.pomoRunning) state.pomoRemainMs = totalMs;
    const remain = Math.max(0, state.pomoRemainMs);
    const formatted = fmtMmSs(remain);
    const pct = Math.max(0, Math.min(100, (remain / Math.max(1, totalMs)) * 100));
    pomoBarEl.classList.add('is-visible');
    pomoFillEl.style.width = `${pct.toFixed(1)}%`;
    pomoTimeEl.textContent = formatted;
    pomoToggleBtn.textContent = state.pomoRunning ? tr.pomoPause : tr.pomoStart;
    pomoResetBtn.title = tr.pomoReset;
    pomoOffBtn.title = tr.pomoOffAria;
    mPomoV.textContent = state.pomoRunning ? formatted : tr.pomoMin(mins);
  }

  function isComposerGenerating(boxEl) {
    if (!boxEl) return false;
    const stopBtn = boxEl.querySelector('.agy-stop-button, [data-tooltip-id="input-send-button-cancel-tooltip"], button[aria-label*="Cancel" i], button[aria-label*="Stop" i]');
    if (stopBtn) {
      const rect = stopBtn.getBoundingClientRect();
      if (rect.width > 12 && rect.height > 12) return true;
    }
    return false;
  }

  function triggerTransientPose(mode, frame, animCls, ms = 1800) {
    state.mode = mode;
    state.happyUntil = Date.now() + ms;
    setFrame(frame);
    actor.className = animCls + (state.bubbleOpen ? ' gp-bubble-open' : '');
  }

  function positionActor(bobY = 0, tiltDeg = 0, scaleX = 1, scaleY = 1) {
    const r = state.boxRect;
    if (!r) return;
    const sw = getScaledW();
    const sh = getScaledH();
    const sc = getPetScale();
    const x = r.left + r.width * state.pct - sw / 2;
    const hasFloor = Boolean(getActiveSeason());
    // 坐姿时双脚自然垂落在聊天栏上沿内侧，裙摆坐在积雪/草坪/落叶边上；趴边 peek 帧下巴与小爪贴齐边框上沿；站/走姿踩在地面上
    const targetSink = Math.round((isPeekFrame(state.facing)
      ? (hasFloor ? 5 : 2)
      : isSeatedFrame(state.facing)
        ? (hasFloor ? 21 : 19)
        : (hasFloor ? 5 : 3)) * sc);
    state.curSink += (targetSink - state.curSink) * 0.22;
    const baseTop = r.top - sh + state.curSink;
    actor.style.left = `${Math.round(x)}px`;
    actor.style.top = `${Math.round(baseTop)}px`;
    rig.style.transform = bobY === 0 && tiltDeg === 0 && scaleX === 1 && scaleY === 1
      ? ''
      : `translateY(${bobY.toFixed(1)}px) rotate(${tiltDeg.toFixed(1)}deg) scale(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)})`;
    const shadowScale = Math.max(0.65, 1 + bobY * 0.032);
    shadow.style.bottom = isPeekFrame(state.facing) ? '0px' : (isSeatedFrame(state.facing) ? `${Math.round(15 * sc)}px` : '0px');
    shadow.style.transform = `translateX(-50%) scaleX(${shadowScale.toFixed(2)})`;
    shadow.style.opacity = `${Math.max(0.28, (isSeatedFrame(state.facing) ? 0.65 : 1) + bobY * 0.05).toFixed(2)}`;
  }

  function positionBubble() {
    if (!state.bubbleOpen) return;
    const ar = actor.getBoundingClientRect();
    const bw = bubble.offsetWidth || 288;
    const bh = bubble.offsetHeight || 200;
    const actorCx = ar.left + ar.width / 2;

    let left = actorCx - bw + 44;
    left = Math.max(12, Math.min(window.innerWidth - bw - 12, left));
    let top = ar.top - bh - 12;
    if (top < 12) top = Math.max(12, ar.bottom + 10);

    const tailX = Math.max(22, Math.min(bw - 22, actorCx - left));
    bubble.style.left = `${Math.round(left)}px`;
    bubble.style.top = `${Math.round(top)}px`;
    bubble.style.setProperty('--gp-tail-x', `${Math.round(tailX)}px`);
  }

  function hasBlockingModal() {
    const dialogs = document.querySelectorAll('[role="dialog"][data-state="open"], [aria-modal="true"]');
    for (const d of dialogs) {
      if (d === bubble) continue;
      const r = d.getBoundingClientRect();
      if (r.width > 120 && r.height > 80) return true;
    }
    return false;
  }

  let rafId = 0;
  let lastTs = performance.now();

  function tick(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    const now = Date.now();

    const isDark = detectDarkMode();
    layer.dataset.dark = String(isDark);
    layer.dataset.tod = getTodPeriod();

    const found = findComposer();
    const boxEl = found ? found.el : null;
    const r = found ? found.rect : null;
    state.boxRect = r;
    const isHiddenPref = state.prefs.hideUntil > now;
    recallBtn.classList.toggle('gp-show', isHiddenPref);
    const isMini = Boolean(state.prefs.miniMode && !isHiddenPref && r && !hasBlockingModal());
    if (isMini) {
      const avSrc = F[`${getActiveOutfit()}_sit_idle`] || F.sit_idle || F.idle || '';
      if (avSrc && miniAvatarEl.getAttribute('src') !== avSrc) miniAvatarEl.setAttribute('src', avSrc);
      const mp = getTightestPct(state.quota);
      const lvM = getBondLevel(state.bond.xp);
      miniTxtEl.textContent = mp != null ? `Lv.${lvM} · ${Math.round(mp)}%` : `Lv.${lvM}`;
      miniPillEl.style.left = `${Math.round(r.left + r.width - (miniPillEl.offsetWidth || 88) - 8)}px`;
      miniPillEl.style.top = `${Math.round(r.top - 29)}px`;
    }
    miniPillEl.classList.toggle('is-show', isMini);
    const hide = !r || hasBlockingModal() || isHiddenPref || Boolean(state.prefs.miniMode);
    syncFloor(boxEl, r, isDark, hide);
    actor.style.opacity = hide ? '0' : '1';
    actor.style.pointerEvents = hide ? 'none' : 'auto';
    if (hide) {
      if (state.bubbleOpen) bubble.classList.remove('gp-open');
      if (state.menuOpen) closeMenu();
      clearTreat();
      rafId = requestAnimationFrame(tick);
      return;
    }
    if (state.treatActive) {
      if (now - state.treatDroppedAt > 12_000) {
        clearTreat();
      } else if (state.treatEl && r) {
        state.treatEl.style.left = `${Math.round(r.left + r.width * state.treatPct)}px`;
        state.treatEl.style.top = `${Math.round(r.top + 2)}px`;
        if (!state.dragging && state.mode !== 'walk' && state.mode !== 'fall' && state.mode !== 'land') {
          state.targetPct = state.treatPct;
          state.mode = 'walk';
          state.walkPhase = 0;
        }
      } else {
        clearTreat();
      }
    }
    if (toastEl.classList.contains('gp-show')) positionToast();
    if (state.bubbleOpen) bubble.classList.add('gp-open');

    // 专注番茄钟倒计时（支持开始/暂停/重置，结束自动伸懒腰提醒）
    if (state.prefs.pomo > 0 && state.pomoRunning) {
      const elapsed = Math.min(2000, Math.max(0, now - state.pomoLastTickAt));
      state.pomoLastTickAt = now;
      state.pomoRemainMs -= elapsed;
      if (state.pomoRemainMs <= 0) {
        bumpStat('focusMin', state.prefs.pomo);
        state.pomoRemainMs = state.prefs.pomo * 60_000;
        state.pomoRunning = false;
        triggerTransientPose('stretch', FRAMES.stretch, 'gp-anim-stretch', 3600);
        if (state.prefs.alerts) {
          showToast(L().toastFocusDone(state.prefs.pomo), 6000);
          playChime();
        }
        syncPomoUI();
      } else if (now - state.pomoUiUpdatedAt >= 900) {
        state.pomoUiUpdatedAt = now;
        syncPomoUI();
      }
    } else {
      state.pomoLastTickAt = now;
    }
    if (!state.lateNightShown && state.prefs.alerts) {
      const hr = new Date().getHours();
      const mn = new Date().getMinutes();
      if ((hr === 23 && mn >= 30) || hr < 4) {
        state.lateNightShown = true;
        showToast(L().toastNight, 5500);
      }
    }

    // 轻关怀提醒（喝水 / 远眺 20s，带「喝了！」按钮）
    if (state.prefs.careMin > 0 && !state.prefs.quiet && state.mode !== 'sleep') {
      if (!state.careNextAt) state.careNextAt = now + state.prefs.careMin * 60_000;
      if (now >= state.careNextAt) {
        state.careNextAt = now + state.prefs.careMin * 60_000;
        const trC = L();
        toastEl.classList.remove('gp-is-fortune');
        toastEl.innerHTML = `💧 ${escapeHtml(trC.careToast)} <button type="button" class="gp-care-btn" id="gp-care-done-btn">${escapeHtml(trC.careDoneBtn)}</button>`;
        toastEl.classList.add('gp-show');
        state.careShowing = true;
        positionToast();
        requestAnimationFrame(positionToast);
        window.clearTimeout(state.toastTimer);
        state.toastTimer = window.setTimeout(() => { state.careShowing = false; hideToast(); }, 18_000);
        const dBtn = document.getElementById('gp-care-done-btn');
        if (dBtn) {
          dBtn.addEventListener('click', (ev) => {
            ev.stopPropagation();
            state.careShowing = false;
            addBondXp('care', 1);
            burstSparkles(6);
            triggerHappy(2200);
            playSfx('star');
            showToast(L().careDoneToast, 2600);
          });
        }
        playChime();
      }
    }

    // 篝火微火星 & 晴夜流星
    if (!reducedMotion && r) {
      const sNowAmb = getActiveSeason();
      if (sNowAmb === 'winter' && now >= state.nextToyEmberAt) {
        state.nextToyEmberAt = now + (now < state.toyWarmUntil ? 260 : 880) + Math.random() * 480;
        const tRect = toyEl.getBoundingClientRect();
        const ex = tRect.width > 0 ? (tRect.left + tRect.width * 0.5) : (r.left + r.width * state.toyPct);
        spawnParticle('•', ex + (Math.random() * 16 - 8), r.top - 24, Math.random() > 0.4 ? '#fdba74' : '#fde047', { dx: Math.random() * 14 - 7, dy: -26 - Math.random() * 18, size: 7, dur: 1.15 });
      }
      if (sNowAmb && getSkyPeriod() === 'night' && (!state.prefs.weatherEnabled || !state.weatherInfo || state.weatherInfo.kind === 'clear') && now >= state.nextShootAt) {
        state.nextShootAt = now + 22_000 + Math.random() * 24_000;
        const ss = document.createElement('span');
        ss.className = 'gp-shooting-star';
        ss.style.left = `${Math.round(r.left + r.width - 170 + Math.random() * 40)}px`;
        ss.style.top = `${Math.round(r.top - 66 + Math.random() * 14)}px`;
        layer.appendChild(ss);
        window.setTimeout(() => ss.remove(), 900);
      }
    }

    // 柔和季节飘落 + 可选真实天气粒子（细雨丝/涟漪/晴光/云雾）
    if (now >= nextSeasonDropAt) {
      const sNow = getActiveSeason();
      nextSeasonDropAt = now + (sNow === 'winter' ? 520 + Math.random() * 440 : 920 + Math.random() * 820);
      spawnSeasonDrop(r, isDark);
    }
    if (state.prefs.weatherEnabled && state.weatherInfo && now >= state.nextWeatherDropAt) {
      state.nextWeatherDropAt = now + (state.weatherInfo.kind === 'rain' ? 180 + Math.random() * 140 : 1400 + Math.random() * 800);
      spawnWeatherDrop(r, isDark);
    }

    // 可拖拽弹跳毛线球 2D 物理 + Gemini娘 主动踢球互动
    if (state.yarn && r) {
      const y = state.yarn;
      if (now - y.bornAt > 45_000) {
        clearYarnBall();
      } else {
        if (!y.dragging) {
          y.vy += 680 * dt;
          y.x += y.vx * dt;
          y.y += y.vy * dt;
          y.rot += y.vx * dt * 2.4;
          const floorY = r.top - 10;
          if (y.y > floorY) {
            y.y = floorY;
            if (Math.abs(y.vy) > 45) y.vy = -y.vy * 0.62;
            else y.vy = 0;
            y.vx *= 0.965;
          }
          if (y.x < r.left + 16) { y.x = r.left + 16; y.vx = Math.abs(y.vx) * 0.72; }
          if (y.x > r.left + r.width - 16) { y.x = r.left + r.width - 16; y.vx = -Math.abs(y.vx) * 0.72; }
          const actorX = r.left + r.width * state.pct;
          if (!state.dragging && !state.prefs.quiet && !state.prefs.stillMode && Math.abs(y.x - actorX) < 34 && y.y > r.top - 42 && now > y.kickCooldown) {
            y.kickCooldown = now + 1100;
            y.vx = (y.x >= actorX ? 1 : -1) * (170 + Math.random() * 110);
            y.vy = -210 - Math.random() * 90;
            playSfx('pat');
            burstSparkles(3);
          }
        }
        y.el.style.left = `${Math.round(y.x)}px`;
        y.el.style.top = `${Math.round(y.y)}px`;
        y.el.style.transform = `translate(-50%, -50%) rotate(${Math.round(y.rot)}deg)`;
      }
    }

    // 15 秒接星星小游戏循环
    if (state.gameActive && r) {
      const remSec = Math.max(0, Math.ceil((state.gameEndsAt - now) / 1000));
      gameHudEl.textContent = L().gameHud(state.gameScore, state.bond.starGameBest || 0, remSec);
      gameHudEl.style.left = `${Math.round(r.left + r.width / 2)}px`;
      gameHudEl.style.top = `${Math.max(12, Math.round(r.top - 155))}px`;
      if (now >= state.gameEndsAt) {
        endStarGame(false);
      } else {
        if (state.gameSpawned < 10 && now >= state.gameNextSpawnAt) {
          state.gameSpawned += 1;
          state.gameNextSpawnAt = now + 1280;
          const pctX = 0.12 + Math.random() * 0.76;
          const el = document.createElement('span');
          el.className = 'gp-game-star';
          el.textContent = '⭐';
          el.style.left = `${Math.round(r.left + r.width * pctX)}px`;
          el.style.top = `${Math.round(r.top - 140)}px`;
          layer.appendChild(el);
          state.gameStars.push({ el, pctX, y: -140, vy: 76 + Math.random() * 34 });
        }
        const diff = state.gameTargetPct - state.pct;
        if (Math.abs(diff) > 0.008) {
          const stepPct = Math.min(Math.abs(diff), (340 / Math.max(240, r.width)) * dt);
          const dir = diff > 0 ? 1 : -1;
          state.pct += dir * stepPct;
          setFrame(dir > 0 ? FRAMES.walkRight : FRAMES.walkLeft);
        }
        positionActor(-2, 0, 1, 1);
        const catchHalf = 0.085;
        for (let i = state.gameStars.length - 1; i >= 0; i--) {
          const st = state.gameStars[i];
          st.y += st.vy * dt;
          st.el.style.left = `${Math.round(r.left + r.width * st.pctX)}px`;
          st.el.style.top = `${Math.round(r.top + st.y)}px`;
          if (st.y >= -62 && st.y <= 8 && Math.abs(st.pctX - state.pct) <= catchHalf) {
            st.el.remove();
            state.gameStars.splice(i, 1);
            state.gameScore += 1;
            playSfx('star');
            burstSparkles(4);
          } else if (st.y > 26) {
            st.el.remove();
            state.gameStars.splice(i, 1);
          }
        }
      }
      positionBubble();
      rafId = requestAnimationFrame(tick);
      return;
    }

    if (state.dragging) {
      // 提起状态：以头顶/后领为支点(transform-origin: center 14%)柔和摆荡，绝不拉长变形脸型
      if (state.dragMoved) {
        setFrame(FRAMES.dangle);
        actor.className = 'gp-dragging';
        state.dragTilt += (state.dragTargetTilt - state.dragTilt) * 0.14;
        state.dragTargetTilt *= 0.90;
        const sway = Math.sin(ts / 190) * 3.0;
        const tilt = Math.max(-16, Math.min(16, state.dragTilt + sway));
        const liftAbs = Math.min(180, Math.abs(state.dragLiftY));
        const shadowFade = Math.max(0.08, 0.56 - liftAbs / 260);
        const sw = getScaledW();
        const sh = getScaledH();
        const x = r.left + r.width * state.pct - sw / 2;
        const restSink = Math.round((Boolean(getActiveSeason()) ? 21 : 19) * getPetScale());
        const baseTop = r.top - sh + restSink;
        actor.style.left = `${Math.round(x)}px`;
        actor.style.top = `${Math.round(baseTop + state.dragLiftY)}px`;
        // 保持脸型圆润比例不拉长，只叠加极其轻微的悬空呼吸感
        const breathe = 1 + Math.sin(ts / 260) * 0.012;
        rig.style.transform = `rotate(${tilt.toFixed(1)}deg) scale(${(1 / Math.sqrt(breathe)).toFixed(3)}, ${breathe.toFixed(3)})`;
        shadow.style.bottom = `${Math.round(15 + state.dragLiftY)}px`;
        shadow.style.opacity = shadowFade.toFixed(2);
        shadow.style.transform = `translateX(-50%) scaleX(${Math.max(0.42, 0.9 - liftAbs / 320).toFixed(2)})`;
      } else {
        positionActor(0, 0, 1, 1);
      }
      positionBubble();
      rafId = requestAnimationFrame(tick);
      return;
    }

    if (state.mode === 'fall') {
      // 落下动画：更轻盈舒缓的卡通重力 + 微阻尼飘落 + 保持原汁原味圆润脸型
      const gravity = 820;
      state.fallVy = (state.fallVy + gravity * dt) * 0.992;
      state.fallY += state.fallVy * dt;
      const sw = getScaledW();
      const sh = getScaledH();
      const restSink = Math.round((Boolean(getActiveSeason()) ? 21 : 19) * getPetScale());
      const x = r.left + r.width * state.pct - sw / 2;
      const baseTop = r.top - sh + restSink;
      state.dragTilt *= 0.94;
      const driftSway = Math.sin(ts / 115) * 3.8;

      if (now - state.lastSparkleAt > 110 && state.fallY < -14) {
        state.lastSparkleAt = now;
        spawnParticle('✦', x + sw / 2 + (Math.random() * 24 - 12), baseTop + state.fallY + 14, Math.random() > 0.5 ? '#c084fc' : '#f9a8d4', {
          dx: (Math.random() * 16 - 8),
          dy: -14,
          size: 10,
          dur: 0.62,
        });
      }

      if (state.fallY >= 0) {
        state.fallY = 0;
        state.fallVy = 0;
        state.curSink = restSink;
        state.dragTilt = 0;
        actor.classList.remove('gp-falling');
        const lv = state.fallLevel;
        setFrame(lv === 'low' ? FRAMES.sitIdle : FRAMES.dizzy);
        const landCls = lv === 'high' ? 'gp-anim-land-big' : (lv === 'mid' ? 'gp-anim-land' : 'gp-anim-land-soft');
        actor.className = landCls + (state.bubbleOpen ? ' gp-bubble-open' : '');
        state.mode = 'land';
        state.landUntil = now + (lv === 'high' ? 820 : (lv === 'mid' ? 680 : 420));
        state.happyUntil = now + (lv === 'high' ? 5800 : (lv === 'mid' ? 4200 : 0));
        state.fallFromHigh = lv !== 'low';
        positionActor(0, 0, 1, 1);
        spawnLandingPuff(lv === 'high' ? 13 : (lv === 'mid' ? 7 : 3));
      } else {
        setFrame(FRAMES.fall);
        actor.className = 'gp-falling';
        actor.style.left = `${Math.round(x)}px`;
        actor.style.top = `${Math.round(baseTop + state.fallY)}px`;
        // 绝不过度拉长脸型（上限 1.03），搭配轻柔左右摆动像漂浮降落
        const gentle = Math.min(1.03, 1.0 + Math.abs(state.fallVy) / 14000);
        const sqX = 1 / Math.sqrt(gentle);
        rig.style.transform = `rotate(${(state.dragTilt + driftSway).toFixed(1)}deg) scale(${sqX.toFixed(3)}, ${gentle.toFixed(3)})`;
        const liftAbs = Math.min(180, Math.abs(state.fallY));
        shadow.style.bottom = `${Math.round(15 + state.fallY)}px`;
        shadow.style.opacity = Math.max(0.12, 0.56 - liftAbs / 260).toFixed(2);
        shadow.style.transform = `translateX(-50%) scaleX(${Math.max(0.42, 0.9 - liftAbs / 320).toFixed(2)})`;
      }
      positionBubble();
      rafId = requestAnimationFrame(tick);
      return;
    }

    if (state.mode === 'land') {
      positionActor(0, 0, 1, 1);
      if (now >= state.landUntil) {
        if (state.fallFromHigh && now < state.happyUntil) {
          state.fallFromHigh = false;
          state.mode = 'dizzy';
          setFrame(FRAMES.dizzy);
          actor.className = 'gp-anim-dizzy' + (state.bubbleOpen ? ' gp-bubble-open' : '');
          burstSparkles(4);
        } else {
          state.fallFromHigh = false;
          state.mode = 'sit';
          setFrame(FRAMES.sitIdle);
          state.nextActionAt = now + (5000 + Math.random() * 4200);
        }
      }
      positionBubble();
      rafId = requestAnimationFrame(tick);
      return;
    }

    // 低频检测 AI 是否正在生成回复 + 模型切换联动彩蛋（约每 450ms 一次）
    if (now - state.lastGenCheckAt > 450) {
      state.lastGenCheckAt = now;
      const mInfo = detectActiveModel(boxEl);
      if (mInfo && mInfo.family !== 'unknown') {
        const prevFam = state.activeModelFamily;
        state.activeModelFamily = mInfo.family;
        state.activeModelName = mInfo.raw;
        layer.dataset.gpModel = mInfo.family;
        if (prevFam && prevFam !== mInfo.family) {
          if (mInfo.family === 'gemini') {
            triggerHappy(2600);
            playSfx('star');
            showToast(L().toastModelGemini, 3400);
          } else {
            triggerTransientPose('peek', FRAMES.peek, 'gp-anim-peek', 3200);
            playSfx('pout');
            const shortName = /claude/i.test(mInfo.raw) ? 'Claude' : (/gpt|codex|\bo[134]/i.test(mInfo.raw) ? 'GPT' : mInfo.raw);
            showToast(L().toastModel3p(shortName), 3600);
          }
          if (state.bubbleOpen) renderQuota();
        }
      }
      const wasGen = state.isGenerating;
      state.isGenerating = isComposerGenerating(boxEl);
      if (!wasGen && state.isGenerating) {
        state.lastInteractAt = now;
        state.genStartedAt = now;
        if (state.mode === 'sleep') {
          triggerTransientPose('stretch', FRAMES.stretch, 'gp-anim-stretch', 2800);
        }
      } else if (wasGen && !state.isGenerating) {
        const durMs = state.genStartedAt ? (now - state.genStartedAt) : 0;
        state.genStartedAt = 0;
        const wasCancelled = state.userCancelledAt > 0 && (now - state.userCancelledAt) < 3500;
        if (wasCancelled) {
          state.userCancelledAt = 0;
          if (!state.bubbleOpen) {
            triggerTransientPose('sit', FRAMES.sitPout, 'gp-anim-low', 2800);
          }
          showToast(L().toastGenStop, 3200);
        } else {
          if (!state.bubbleOpen) {
            state.lastInteractAt = now;
            triggerHappy(3000);
            burstSparkles(8);
          }
          if (durMs >= 15_000) playChime();
          if (durMs >= 25_000) showToast(L().toastGenDone, 3200);
          bumpStat('done', 1);
        }
      }
    }
    // 低频检测可见报错/重试提示（约每 2s 一次，28s 冷却不刷屏）
    if (now - state.lastErrCheckAt > 2000 && now - state.lastErrToastAt > 28_000 && state.prefs.alerts) {
      state.lastErrCheckAt = now;
      const errSig = detectChatError();
      if (errSig && errSig !== state.lastErrSig) {
        state.lastErrSig = errSig;
        state.lastErrToastAt = now;
        if (!state.bubbleOpen && !state.dragging) {
          triggerTransientPose('sit', FRAMES.sitPout, 'gp-anim-low', 3000);
        }
        showToast(L().toastGenErr, 4000);
      } else if (!errSig) {
        state.lastErrSig = '';
      }
    }

    const minQuota = getTightestPct(state.quota);
    const isLowQuota = minQuota != null && minQuota < 20;
    const isActiveThinking = state.isGenerating || now < state.typingUntil;

    if (state.mode === 'happy') {
      if (now >= state.happyUntil) {
        state.mode = 'sit';
        setFrame(FRAMES.sitIdle);
        state.nextActionAt = now + (5200 + Math.random() * 4800);
      }
      positionActor(0, 0, 1, 1);
    } else if (state.mode === 'wink') {
      if (now >= state.happyUntil) {
        state.mode = 'sit';
        setFrame(FRAMES.sitIdle);
        state.nextActionAt = now + (4800 + Math.random() * 4600);
      }
      actor.className = 'gp-anim-sit' + (state.bubbleOpen ? ' gp-bubble-open' : '');
      positionActor(0, 0, 1, 1);
    } else if (state.mode === 'wave') {
      if (now >= state.happyUntil) {
        state.mode = 'sit';
        setFrame(FRAMES.sitIdle);
        state.nextActionAt = now + (5800 + Math.random() * 5200);
      }
      positionActor(0, 0, 1, 1);
    } else if (
      state.mode === 'nom'
      || state.mode === 'stretch'
      || state.mode === 'pat'
      || state.mode === 'dizzy'
      || state.mode === 'peek'
      || state.mode === 'shiver'
      || state.mode === 'toy_campfire'
      || state.mode === 'toy_kite'
      || state.mode === 'toy_pinwheel'
      || state.mode === 'toy_leafpile'
    ) {
      if (now >= state.happyUntil) {
        state.mode = 'sit';
        setFrame(FRAMES.sitIdle);
        state.nextActionAt = now + (5200 + Math.random() * 4800);
      } else if (state.mode === 'dizzy' && now >= state.nextAmbientAt) {
        state.nextAmbientAt = now + (state.fallLevel === 'high' ? 380 : 540);
        const ar = actor.getBoundingClientRect();
        spawnParticle('✦', ar.left + ar.width * (0.26 + Math.random() * 0.48), ar.top + 6, Math.random() > 0.5 ? '#fbbf24' : '#f472b6', {
          dx: Math.random() * 20 - 10,
          dy: -16,
          size: state.fallLevel === 'high' ? 11 : 10,
          dur: 0.78,
        });
      } else if (state.mode === 'shiver' && now >= state.nextAmbientAt) {
        const sWarm = getActiveSeason();
        if (sWarm === 'winter' && (Math.abs(state.pct - state.toyPct) < 0.22 || now < state.toyWarmUntil)) {
          state.toyWarmUntil = Math.max(state.toyWarmUntil, now + 5000);
          if (state.pct >= state.toyPct - 0.01) {
            triggerTransientPose('toy_campfire', FRAMES.toyCampfire, 'gp-anim-sit', 5200);
          } else {
            triggerHappy(3200);
          }
        } else {
          state.nextAmbientAt = now + 1150;
          const ar = actor.getBoundingClientRect();
          spawnBreathPuff(ar.left + ar.width * 0.52, ar.top + 48);
          if (Math.random() > 0.65) {
            spawnParticle('❄', ar.left + ar.width * (0.3 + Math.random() * 0.35), ar.top + 10, '#bae6fd', {
              dx: 2,
              dy: 6,
              size: 9,
              dur: 1.2,
            });
          }
        }
      } else if (state.mode === 'pat' && now >= state.patNextHeartAt) {
        state.patNextHeartAt = now + 1050;
        const ar = actor.getBoundingClientRect();
        spawnParticle('♥', ar.left + ar.width * (0.32 + Math.random() * 0.36), ar.top + 8, Math.random() > 0.5 ? '#f472b6' : '#fb7185', {
          dx: (Math.random() - 0.5) * 18,
          dy: -24,
          size: 12,
          dur: 1.15,
        });
      }
      positionActor(0, 0, 1, 1);
    } else if (state.mode === 'send1') {
      if (now >= state.sendStageUntil) {
        state.mode = 'send2';
        setFrame(FRAMES.send2);
        actor.className = 'gp-anim-send' + (state.bubbleOpen ? ' gp-bubble-open' : '');
        spawnPaperPlane();
      }
      positionActor(0, 0, 1, 1);
    } else if (state.mode === 'send2') {
      if (now >= state.happyUntil) {
        state.mode = 'sit';
        setFrame(FRAMES.sitIdle);
        state.nextActionAt = now + (5200 + Math.random() * 4400);
      }
      positionActor(0, 0, 1, 1);
    } else if (state.mode === 'typing') {
      if (now >= state.typingUntil) {
        state.mode = state.isGenerating ? 'think' : 'sit';
        setFrame(state.isGenerating ? FRAMES.think : FRAMES.sitIdle);
        actor.className = (state.isGenerating ? 'gp-anim-think gp-is-gen-think' : 'gp-anim-sit') + (state.bubbleOpen ? ' gp-bubble-open' : '');
      } else {
        if (now >= state.typingFrameAt) {
          state.typingFrameIdx = (state.typingFrameIdx + 1) % 2;
          state.typingFrameAt = now + 220;
          setFrame(state.typingFrameIdx === 0 ? FRAMES.typing1 : FRAMES.typing2);
        }
        actor.className = 'gp-anim-typing' + (state.bubbleOpen ? ' gp-bubble-open' : '');
      }
      state.typingTilt *= 0.9;
      state.typingTiltCur += (state.typingTilt - state.typingTiltCur) * 0.22;
      positionActor(0, state.typingTiltCur * 0.5, 1, 1);
    } else if (state.mode === 'think') {
      if (!isActiveThinking && now >= state.happyUntil) {
        state.mode = 'sit';
        setFrame(FRAMES.sitIdle);
        state.nextActionAt = now + (4800 + Math.random() * 4200);
      } else if (now >= state.nextAmbientAt) {
        state.nextAmbientAt = now + 1800;
        const ar = actor.getBoundingClientRect();
        spawnParticle(state.isGenerating ? '✦' : '?', ar.left + ar.width * 0.74, ar.top + 10, state.isGenerating ? '#c084fc' : '#f59e0b', {
          dx: 6,
          dy: -18,
          size: 11,
          dur: 0.95,
        });
      }
      // 打字时头微微跟随输入节奏左右轻点头
      state.typingTilt *= 0.92;
      state.typingTiltCur += (state.typingTilt - state.typingTiltCur) * 0.22;
      const genCls = state.isGenerating ? ' gp-is-gen-think' : '';
      actor.className = 'gp-anim-think' + genCls + (state.bubbleOpen ? ' gp-bubble-open' : '');
      const nodY = Math.abs(state.typingTiltCur) > 0.3 ? -1.4 : 0;
      positionActor(nodY, state.typingTiltCur, 1, 1);
    } else if (state.mode === 'walk') {
      const dist = state.targetPct - state.pct;
      const speedPx = state.treatActive ? (state.treatKind === 'star' ? 78 : 68) : 36;
      const speedPct = speedPx / Math.max(240, r.width);
      const step = speedPct * dt;
      if (Math.abs(dist) <= step || (!state.treatActive && (!state.prefs.wander || state.bubbleOpen))) {
        state.pct = (!state.treatActive && state.bubbleOpen) ? state.pct : state.targetPct;
        if (state.treatActive) {
          const kind = state.treatKind;
          clearTreat();
          if (kind === 'star') {
            triggerHappy(3000);
            burstSparkles(9);
            addBondXp('star', 1);
            playSfx('star');
            showToast(L().toastStar, 2800);
          } else {
            triggerTransientPose('nom', FRAMES.nom, 'gp-anim-nom', 4200);
            burstSparkles(6);
            addBondXp('feed', 2);
            bumpStat('fed', 1);
            playSfx('eat');
            showToast(L().toastFed, 2800);
          }
        } else if (state.toyPending) {
          state.toyPending = false;
          performToyReaction(state.toySeason || getActiveSeason() || 'winter');
        } else {
          state.mode = 'sit';
          setFrame(FRAMES.sitIdle);
          // 走一小段后乖巧坐下歇一会儿（常驻坐姿）
          state.nextActionAt = now + (7500 + Math.random() * 6500);
        }
        positionActor(0, 0, 1, 1);
      } else {
        const dir = dist > 0 ? 1 : -1;
        state.pct += dir * step;
        setFrame(dir > 0 ? FRAMES.walkRight : FRAMES.walkLeft);
        actor.className = state.bubbleOpen ? 'gp-bubble-open' : '';
        state.walkPhase += dt * 11.2;
        const hop = -Math.abs(Math.sin(state.walkPhase)) * 5.0;
        const landing = Math.abs(Math.sin(state.walkPhase)) < 0.22;
        const sx = landing ? 1.05 : 0.968;
        const sy = landing ? 0.945 : 1.035;
        const tilt = dir * (2.4 + Math.sin(state.walkPhase * 2) * 1.2);
        positionActor(hop, tilt, sx, sy);

        if (now - state.lastFootAt > 210) {
          state.lastFootAt = now;
          state.footSide *= -1;
          const sFoot = getActiveSeason();
          if (sFoot) {
            spawnFootprint(r.left + r.width * state.pct - dir * 8, r.top - 2 + state.footSide * 2.5, sFoot, isDark);
          }
        }
        if (now - state.lastSparkleAt > (getActiveSeason() === 'autumn' ? 240 : 380)) {
          state.lastSparkleAt = now;
          const ar = actor.getBoundingClientRect();
          const sNow = getActiveSeason();
          const isLv3 = getBondLevel(state.bond.xp) >= 3;
          if (isLv3 && Math.random() > 0.45) {
            const rainbow = ['#f43f5e', '#fb923c', '#fde047', '#34d399', '#38bdf8', '#a855f7'];
            spawnParticle('✦', ar.left + ar.width / 2 - dir * 12, ar.bottom - 14 - Math.random() * 14, rainbow[Math.floor(Math.random() * rainbow.length)], {
              dx: -dir * (10 + Math.random() * 12),
              dy: -10 - Math.random() * 12,
              size: 10,
              dur: 0.78,
            });
          } else if (sNow === 'autumn') {
            const leafCols = ['#ef4444', '#f97316', '#f59e0b', '#d97706'];
            spawnParticle(Math.random() > 0.35 ? '🍁' : '🍂', ar.left + ar.width / 2 - dir * 10, ar.bottom - 12, leafCols[Math.floor(Math.random() * leafCols.length)], {
              dx: -dir * (18 + Math.random() * 20),
              dy: -14 - Math.random() * 14,
              rot: dir > 0 ? -210 : 210,
              size: 11 + Math.round(Math.random() * 2),
              dur: 0.95,
            });
          } else {
            const meta = sNow ? SEASON_META[sNow] : null;
            const glyph = meta ? meta.puff[Math.floor(Math.random() * meta.puff.length)] : '✦';
            const col = meta ? meta.puffColors[Math.floor(Math.random() * meta.puffColors.length)] : '#c084fc';
            spawnParticle(glyph, ar.left + ar.width / 2 - dir * 10, ar.bottom - 9, col, {
              dx: -dir * (8 + Math.random() * 12),
              dy: -8 - Math.random() * 10,
              size: sNow === 'winter' ? 10 : 9,
              dur: 0.72,
            });
          }
        }
      }
    } else {
      // 主常驻状态：乖巧坐着（含自然微眨眼 / 耳抖 / 夏夜追萤火 / 冬天接雪 / 春天接花瓣 / 5分钟无操作打盹）
      const idleDur = now - state.lastActivityAt;
      const shouldSleep = !state.bubbleOpen && !isLowQuota && idleDur > IDLE_SLEEP_MS;
      const sCur = getActiveSeason();
      if (shouldSleep && state.mode !== 'sleep') state.sleepStartedAt = now;
      if (!shouldSleep && state.mode === 'sleep') state.sleepStartedAt = 0;
      state.mode = shouldSleep ? 'sleep' : 'sit';

      // 自然随机小眨眼（打破死板静止，像真人/Live2D）
      let microBlink = false;
      if (!reducedMotion && !shouldSleep && !isLowQuota && F.sit_blink) {
        if (now < state.blinkUntil) {
          microBlink = true;
        } else if (now >= state.nextBlinkAt) {
          state.blinkUntil = now + (190 + Math.round(Math.random() * 70));
          microBlink = true;
          if (!state.doubleBlinkPending && Math.random() < 0.24) {
            state.doubleBlinkPending = true;
            state.nextBlinkAt = state.blinkUntil + 140;
          } else {
            state.doubleBlinkPending = false;
            state.nextBlinkAt = now + 4200 + Math.random() * 5200;
          }
        }
      }

      if (shouldSleep) {
        setFrame(FRAMES.sitSleep);
      } else if (isLowQuota) {
        setFrame(FRAMES.sitPout);
      } else if (microBlink) {
        setFrame(FRAMES.sitBlink);
      } else {
        setFrame(FRAMES.sitIdle);
      }
      const cls = shouldSleep
        ? 'gp-anim-sleep'
        : isLowQuota
          ? 'gp-anim-low'
          : 'gp-anim-sit';
      actor.className = cls + (state.bubbleOpen ? ' gp-bubble-open' : '');

      // 偶发极轻耳抖歪头 + 夏夜/夏天追萤火光斑转头盯
      let sitTilt = 0;
      let sitBob = 0;
      if (!reducedMotion && !shouldSleep && !isLowQuota) {
        if (now >= state.nextTwitchAt) {
          state.twitchUntil = now + 240;
          state.nextTwitchAt = now + 13000 + Math.random() * 9000;
        }
        if (now < state.twitchUntil) {
          sitTilt += -2.8;
          sitBob += -1.5;
        }
        const targetFirefly = sCur === 'summer' ? getNearestFireflyOffset() : 0;
        state.fireflyTilt += (targetFirefly - state.fireflyTilt) * 0.08;
        sitTilt += state.fireflyTilt;
        // 光标眼神/身体轻追随（极克制 ±4.2°）
        let targetLean = 0;
        if (state.cursorX != null && state.cursorY != null && r) {
          const acx = r.left + r.width * state.pct;
          const acy = r.top - 42;
          const dx = state.cursorX - acx;
          const dy = state.cursorY - acy;
          if (Math.hypot(dx, dy) < 340) {
            targetLean = Math.max(-4.2, Math.min(4.2, dx / 44));
          }
        }
        state.cursorLean += (targetLean - state.cursorLean) * 0.09;
        sitTilt += state.cursorLean;
      }
      positionActor(sitBob, sitTilt, 1, 1);

      if (now >= state.nextAmbientAt) {
        state.nextAmbientAt = now + (shouldSleep ? 1800 : 5200 + Math.random() * 3600);
        const ar = actor.getBoundingClientRect();
        if (shouldSleep) {
          spawnParticle(Math.random() > 0.5 ? 'z' : 'Z', ar.left + ar.width * 0.72, ar.top + 8, '#a78bfa', {
            dx: 10 + Math.random() * 8,
            dy: -28,
            size: 11,
            dur: 1.5,
          });
        } else if (isLowQuota) {
          spawnParticle('💧', ar.left + ar.width * 0.76, ar.top + 16, '#60a5fa', {
            dx: 4,
            dy: 8,
            size: 10,
            dur: 0.9,
          });
        } else if (sCur === 'winter' && Math.random() > 0.45) {
          spawnParticle('❄', ar.left + ar.width * (0.25 + Math.random() * 0.5), ar.top + 8, '#bae6fd', {
            dx: (Math.random() - 0.5) * 10,
            dy: 10,
            size: 10,
            dur: 1.35,
          });
        } else if (sCur === 'autumn' && Math.random() > 0.45) {
          spawnParticle('🍂', ar.left + ar.width * (0.2 + Math.random() * 0.6), ar.top + 6, '#f97316', {
            dx: 18 + Math.random() * 14,
            dy: 22,
            rot: 140,
            size: 11,
            dur: 1.4,
          });
        } else if (Math.random() > 0.42) {
          spawnParticle('✦', ar.left + Math.random() * ar.width * 0.8 + 6, ar.top + 6, Math.random() > 0.5 ? '#c084fc' : '#f472b6', {
            dx: Math.random() * 14 - 7,
            dy: -20,
            size: 10,
            dur: 1.05,
          });
        }
      }

      if (!reducedMotion && !shouldSleep && !state.bubbleOpen && isActiveThinking) {
        state.mode = 'think';
        state.happyUntil = now + 900;
        setFrame(FRAMES.think);
        actor.className = 'gp-anim-think' + (state.isGenerating ? ' gp-is-gen-think' : '');
      } else if (!reducedMotion && !shouldSleep && !state.bubbleOpen && !state.prefs.quiet && !state.prefs.stillMode && now >= state.nextActionAt) {
        const roll = Math.random();
        const sNow = getActiveSeason();
        const curOutfit = getActiveOutfit();
        const hasOwnFrame = (k) => curOutfit === 'default' || Boolean(F[`${curOutfit}_${k}`]);
        if (curOutfit !== 'default' && (!hasOwnFrame('wave') || !hasOwnFrame('walk_right'))) {
          // 穿节日装且暂未补全动作帧时，待机随机动作仅在当前皮肤已有帧内切换（防止随机闪回原皮！）
          if (roll < 0.45 && F[`${curOutfit}_sit_blink`]) {
            state.mode = 'wink';
            state.happyUntil = now + (3400 + Math.random() * 900);
            setFrame(FRAMES.sitBlink);
            actor.className = 'gp-anim-sit';
            const ar = actor.getBoundingClientRect();
            spawnParticle('♪', ar.left + ar.width * 0.72, ar.top + 8, '#f472b6', { dx: 10, dy: -20, size: 11, dur: 1.05 });
          } else if (roll < 0.72 && F[`${curOutfit}_sit_happy`]) {
            triggerHappy(3200);
          } else {
            state.nextActionAt = now + (5200 + Math.random() * 4400);
          }
        } else if (sNow === 'winter' && (Math.abs(state.pct - state.toyPct) < 0.18 || now < state.toyWarmUntil) && hasOwnFrame('toy_campfire') && roll < 0.44) {
          // 靠近篝火时不时自动伸手烤火取暖（仅当站在火堆右侧时播放朝左烤火帧，避免背对火堆）
          state.toyWarmUntil = Math.max(state.toyWarmUntil, now + 5600);
          if (state.pct >= state.toyPct - 0.01) {
            triggerTransientPose('toy_campfire', FRAMES.toyCampfire, 'gp-anim-sit', 5600);
          } else {
            triggerHappy(3400);
          }
          const trF = toyEl.getBoundingClientRect();
          if (trF.width > 0) {
            for (let i = 0; i < 4; i++) {
              spawnParticle(i % 2 ? '✦' : '•', trF.left + trF.width * 0.5 + (Math.random() * 14 - 7), trF.top + 14, i % 2 ? '#fde047' : '#fb923c', { dx: Math.random() * 16 - 8, dy: -22 - Math.random() * 14, size: 8, dur: 1.1 });
            }
          }
        } else if (sNow === 'spring' && Math.abs(state.pct - state.toyPct) < 0.18 && state.pct >= state.toyPct - 0.01 && hasOwnFrame('toy_kite') && roll < 0.28) {
          triggerTransientPose('toy_kite', FRAMES.toyKite, 'gp-anim-happy', 4400);
        } else if (sNow === 'summer' && Math.abs(state.pct - state.toyPct) < 0.18 && hasOwnFrame('toy_pinwheel') && roll < 0.28) {
          triggerTransientPose('toy_pinwheel', FRAMES.toyPinwheel, 'gp-anim-happy', 4400);
        } else if (sNow === 'autumn' && Math.abs(state.pct - state.toyPct) < 0.18 && hasOwnFrame('toy_leafpile') && roll < 0.28) {
          triggerTransientPose('toy_leafpile', FRAMES.toyLeafpile, 'gp-anim-land', 4000);
        } else if (sNow === 'winter' && F.shiver && roll < 0.22) {
          const nearFire = Math.abs(state.pct - state.toyPct) < 0.22 || now < state.toyWarmUntil;
          if (nearFire) {
            // 坐在篝火旁暖呼呼，不再发抖（背对时不播烤火手势）
            if (state.pct >= state.toyPct - 0.01) {
              triggerTransientPose('toy_campfire', FRAMES.toyCampfire, 'gp-anim-sit', 4800);
            } else {
              triggerHappy(3200);
            }
          } else {
            // 冬天抱尾巴轻颤 + 呼白气雾团
            triggerTransientPose('shiver', FRAMES.shiver, 'gp-anim-shiver', 5200);
            state.nextAmbientAt = now + 220;
          }
        } else if (sNow === 'spring' && roll < 0.20) {
          // 春天伸手接住飘落的樱花瓣 → 化作粉色星光消散
          triggerTransientPose('wave', FRAMES.wave, 'gp-anim-wave', 3400);
          const ar = actor.getBoundingClientRect();
          spawnParticle('🌸', ar.left + ar.width * 0.80, ar.top - 10, '#f9a8d4', {
            dx: -12,
            dy: 32,
            rot: 160,
            size: 13,
            dur: 1.05,
          });
          window.setTimeout(() => {
            if (!actor.isConnected) return;
            const r2 = actor.getBoundingClientRect();
            for (let k = 0; k < 3; k++) {
              spawnParticle('✦', r2.left + r2.width * 0.68, r2.top + 26, k % 2 === 0 ? '#f472b6' : '#fbcfe8', {
                dx: (k - 1) * 14,
                dy: -18 - k * 4,
                size: 10,
                dur: 0.85,
              });
            }
          }, 960);
        } else if (state.prefs.wander && roll < (state.pomoRunning ? 0.16 : 0.34)) {
          // 约 14%～34% 概率起身小跑一段再坐下
          const span = state.maxPct - state.minPct;
          let next = state.minPct + Math.random() * span;
          if (Math.abs(next - state.pct) < 0.08) {
            next = state.pct > (state.minPct + state.maxPct) / 2 ? state.minPct + 0.03 : state.maxPct - 0.03;
          }
          state.targetPct = next;
          state.mode = 'walk';
          state.walkPhase = 0;
        } else if (roll < 0.50 && F.sit_blink) {
          // 坐着俏皮眨眼 + `:3` 摇尾
          state.mode = 'wink';
          state.happyUntil = now + (3400 + Math.random() * 900);
          setFrame(FRAMES.sitBlink);
          actor.className = 'gp-anim-sit';
          const ar = actor.getBoundingClientRect();
          spawnParticle('♪', ar.left + ar.width * 0.72, ar.top + 8, '#f472b6', { dx: 10, dy: -20, size: 11, dur: 1.05 });
        } else if (roll < 0.62 && F.peek) {
          // 趴在边框上探头偷看输入框
          triggerTransientPose('peek', FRAMES.peek, 'gp-anim-peek', 5600);
        } else if (roll < 0.72 && F.nom) {
          // 偷啃 Antigravity 图标彩蛋
          triggerTransientPose('nom', FRAMES.nom, 'gp-anim-nom', 4600);
          burstSparkles(3);
        } else if (roll < 0.80 && F.stretch) {
          // 坐久了伸个懒腰
          triggerTransientPose('stretch', FRAMES.stretch, 'gp-anim-stretch', 3200);
        } else if (roll < 0.90) {
          // 起身挥手打招呼
          state.mode = 'wave';
          state.happyUntil = now + 3800;
          setFrame(FRAMES.wave);
          actor.className = 'gp-anim-wave';
          burstSparkles(3);
        } else {
          // 其余保持乖巧坐姿轻晃发呆
          state.nextActionAt = now + (5600 + Math.random() * 4400);
        }
      }
    }

    const shouldDim = Boolean(
      state.prefs.dimIdle
      && !state.hovering
      && !state.dragging
      && !state.bubbleOpen
      && !state.menuOpen
      && !state.treatActive
      && !state.isGenerating
      && now >= state.typingUntil
      && (now - state.lastActivityAt) > 8000,
    );
    actor.classList.toggle('gp-dim-idle', shouldDim);
    positionBubble();
    rafId = requestAnimationFrame(tick);
  }

  // 事件绑定：点击开/关额度气泡，拖拽移动，双击切换漫步/固定
  const onPointerDown = (e) => {
    if (e.button !== 0) return;
    if (e.detail >= 2) return; // 避免双击误触发一次弹窗闪烁
    state.lastInteractAt = Date.now();
    state.dragging = true;
    state.dragMoved = false;
    state.dragStartX = e.clientX;
    state.dragStartY = e.clientY;
    state.dragLastX = e.clientX;
    state.dragLastTs = performance.now();
    state.dragStartPct = state.pct;
    state.dragLiftY = 0;
    state.dragTilt = 0;
    state.dragTargetTilt = 0;
    actor.classList.add('gp-dragging');
    try { actor.setPointerCapture(e.pointerId); } catch (_) {}
  };

  const onPointerMove = (e) => {
    state.cursorX = e.clientX;
    state.cursorY = e.clientY;
    if (state.gameActive && state.boxRect) {
      const nextG = (e.clientX - state.boxRect.left) / Math.max(120, state.boxRect.width);
      state.gameTargetPct = Math.max(0.08, Math.min(0.92, nextG));
    }
    if (!state.dragging || !state.boxRect) return;
    const dx = e.clientX - state.dragStartX;
    const dy = e.clientY - state.dragStartY;
    if (!state.dragMoved && (Math.abs(dx) > 5 || Math.abs(dy) > 5)) {
      state.dragMoved = true;
      state.dragLiftY = -14; // 刚提起时可爱地轻轻向上拔起一下
      if (state.bubbleOpen) setBubbleOpen(false);
      spawnParticle('!', e.clientX + 16, e.clientY - 26, '#f43f5e', { dx: 8, dy: -16, size: 13, dur: 0.55 });
    }
    if (state.dragMoved) {
      const next = state.dragStartPct + dx / state.boxRect.width;
      state.pct = Math.max(0.06, Math.min(0.95, next));
      state.targetPct = state.pct;
      // 支持自由上下提起（限制在屏幕可见区域内，不掉出聊天栏下方太多）
      const minLift = -(state.boxRect.top - 96);
      state.dragLiftY = Math.max(minLift, Math.min(18, dy - 14));
      const nowTs = performance.now();
      const dtMs = Math.max(8, nowTs - state.dragLastTs);
      const vx = (e.clientX - state.dragLastX) / dtMs; // px/ms
      state.dragLastX = e.clientX;
      state.dragLastTs = nowTs;
      state.dragTargetTilt = Math.max(-15, Math.min(15, -vx * 16));
    }
  };

  const onPointerUp = (e) => {
    if (!state.dragging) return;
    state.dragging = false;
    actor.classList.remove('gp-dragging');
    try { actor.releasePointerCapture(e.pointerId); } catch (_) {}
    if (state.dragMoved) {
      state.prefs.pct = state.pct;
      savePrefs(state.prefs);
      syncWanderBoundsAround(state.pct);
      // 触发柔和飘落 + 三级高度弹性着陆（低=轻落不晕 / 中=揉头眩晕 / 高=大弹跳+长眩晕+星环）
      state.fallY = Math.min(-10, state.dragLiftY);
      state.fallLevel = state.fallY < -130 ? 'high' : (state.fallY < -65 ? 'mid' : 'low');
      state.fallFromHigh = state.fallLevel !== 'low';
      state.fallVy = -85; // 轻盈滞空一瞬，更有软萌弹性
      state.dragLiftY = 0;
      state.mode = 'fall';
      state.nextActionAt = Date.now() + 7200;
    } else {
      setBubbleOpen(!state.bubbleOpen);
    }
  };

  const onDoubleClick = (e) => {
    e.stopPropagation();
    state.prefs.wander = !state.prefs.wander;
    savePrefs(state.prefs);
    renderQuota();
    triggerHappy(900);
    spawnParticle(state.prefs.wander ? L().roam : L().pin, actor.getBoundingClientRect().left + getScaledW() / 2 - 10, actor.getBoundingClientRect().top - 8, '#7c3aed', {
      dx: 0,
      dy: -22,
      size: 11,
      dur: 0.95,
    });
  };

  const onMouseEnter = () => {
    const now = Date.now();
    state.hovering = true;
    state.lastInteractAt = now;
    state.lastActivityAt = now;
    if (state.mode === 'sleep') {
      wakeFromSleep(now, false);
    }
  };
  const onMouseLeave = () => {
    state.hovering = false;
  };
  function wakeFromSleep(now, showMsg = true) {
    const sleptLong = state.sleepStartedAt > 0 && (now - state.sleepStartedAt) >= 30_000;
    state.sleepStartedAt = 0;
    if (F.stretch) {
      triggerTransientPose('stretch', FRAMES.stretch, 'gp-anim-stretch', 3000);
    } else {
      state.mode = 'sit';
      actor.className = 'gp-anim-hop';
    }
    const ar = actor.getBoundingClientRect();
    spawnParticle('✦', ar.left + ar.width / 2, ar.top, '#a855f7', { dy: -18, size: 12, dur: 0.8 });
    if (sleptLong && showMsg) {
      showToast(L().toastWake, 3400);
      playSfx('wake');
    }
  }

  // 鼠标在头顶来回轻划触发「摸头」动画 + 连击爱心雨 / 傲娇躲开彩蛋
  const onActorMouseMove = (e) => {
    if (state.dragging || state.mode === 'fall' || state.mode === 'land') return;
    const ar = actor.getBoundingClientRect();
    const relY = e.clientY - ar.top;
    if (relY < 0 || relY > ar.height * 0.56) return;
    const now = Date.now();
    if (state.patLastX != null) {
      const dx = e.clientX - state.patLastX;
      if (Math.abs(dx) >= 4) {
        const dir = dx > 0 ? 1 : -1;
        if (state.patLastDir && dir !== state.patLastDir) {
          if (now - state.patFlipAt > 1100) state.patFlips = 0;
          state.patFlips += 1;
          state.patFlipAt = now;
          if (state.patFlips >= 2) {
            state.patFlips = 0;
            state.lastInteractAt = now;
            state.lastActivityAt = now;
            if (now - state.patComboAt <= 2600) state.patCombo += 1;
            else state.patCombo = 1;
            state.patComboAt = now;
            if (state.patCombo >= 6) {
              state.patCombo = 0;
              triggerTransientPose('shiver', FRAMES.shiver || FRAMES.sitPout, 'gp-anim-shiver', 2800);
              const dodge = state.pct > 0.5 ? -0.07 : 0.07;
              state.pct = Math.max(0.08, Math.min(0.92, state.pct + dodge));
              state.targetPct = state.pct;
              playSfx('pout');
              showToast(L().toastPatShy, 3000);
              spawnParticle('💢', ar.left + ar.width * 0.72, ar.top + 6, '#f43f5e', { dx: 8, dy: -16, size: 12, dur: 0.9 });
            } else {
              state.patNextHeartAt = now + 900;
              triggerTransientPose('pat', FRAMES.pat, 'gp-anim-pat', 4200);
              const isCombo = state.patCombo >= 3;
              addBondXp('pat', isCombo ? 2 : 1);
              playSfx('pat');
              const heartCnt = isCombo ? 3 : 1;
              for (let i = 0; i < heartCnt; i++) {
                spawnParticle('♥', ar.left + ar.width * (0.28 + Math.random() * 0.44), ar.top + 8, i % 2 ? '#fb7185' : '#f472b6', {
                  dx: (Math.random() - 0.5) * 24,
                  dy: -24 - Math.random() * 10,
                  size: isCombo ? 14 : 13,
                  dur: 1.15,
                });
              }
              if (state.patCombo === 3 || state.patCombo === 5) {
                showToast(L().toastPatCombo(state.patCombo), 2400);
              }
            }
          }
        }
        state.patLastDir = dir;
      }
    }
    state.patLastX = e.clientX;
  };

  const isTargetInComposer = (target) => {
    const found = findComposer();
    if (!found || !target) return false;
    const node = target.nodeType === 3 ? target.parentElement : target;
    return Boolean(node instanceof Node && found.el.contains(node));
  };

  const triggerTypingPulse = (target) => {
    if (!isTargetInComposer(target)) return;
    const now = Date.now();
    const wasSleep = state.mode === 'sleep';
    state.lastInteractAt = now;
    state.lastActivityAt = now;
    if (wasSleep) {
      wakeFromSleep(now, true);
      return;
    }
    state.typingUntil = now + 2600;
    // 打字心流音符律动（10s 内连续输入 ≥12 次，轻飘 ♪/♫）
    state.typingHits.push(now);
    const cutoff = now - 10_000;
    while (state.typingHits.length && state.typingHits[0] < cutoff) state.typingHits.shift();
    if (!state.prefs.quiet && !reducedMotion && state.typingHits.length >= 12 && now >= state.nextFlowNoteAt) {
      state.nextFlowNoteAt = now + 1750;
      const ar = actor.getBoundingClientRect();
      spawnParticle(Math.random() > 0.5 ? '♪' : '♫', ar.left + ar.width * (0.28 + Math.random() * 0.44), ar.top + 8, Math.random() > 0.5 ? '#c084fc' : '#f472b6', { dx: (Math.random() - 0.5) * 18, dy: -26, size: 12, dur: 1.15 });
    }
    state.typingBeat = (state.typingBeat + 1) % 2;
    state.typingTilt = state.typingBeat === 0 ? -3.0 : 3.0;
    if (F.typing_1 && !state.dragging && !state.bubbleOpen && !state.treatActive && state.mode !== 'send1' && state.mode !== 'send2') {
      state.mode = 'typing';
      state.typingFrameIdx = state.typingBeat;
      state.typingFrameAt = now + 220;
      setFrame(state.typingFrameIdx === 0 ? FRAMES.typing1 : FRAMES.typing2);
      actor.className = 'gp-anim-typing';
    } else if (state.mode === 'sleep') {
      triggerTransientPose('stretch', FRAMES.stretch, 'gp-anim-stretch', 2600);
    }
  };

  const onComposerInput = (e) => {
    triggerTypingPulse(e.target);
  };

  const onDocClick = (e) => {
    const box = document.getElementById('antigravity.agentSidePanelInputBox');
    if (box && box.contains(e.target)) {
      const btn = e.target.closest?.('button');
      if (btn) {
        const lbl = `${btn.getAttribute('aria-label') || ''} ${btn.getAttribute('title') || ''}`.toLowerCase();
        if (/\bsend\b|submit|发送/.test(lbl) && !state.dragging) {
          triggerSendAnim();
        } else if (btn.classList.contains('agy-stop-button') || /cancel|stop|停止|取消/.test(lbl)) {
          state.userCancelledAt = Date.now();
        }
      }
    }
    if (state.menuOpen && !menuEl.contains(e.target)) closeMenu();
    if (!state.bubbleOpen) return;
    if (bubble.contains(e.target) || actor.contains(e.target)) return;
    setBubbleOpen(false);
  };

  const onDocPointerDown = () => {
    const now = Date.now();
    const wasSleep = state.mode === 'sleep';
    state.lastActivityAt = now;
    if (wasSleep && state.sleepStartedAt > 0 && (now - state.sleepStartedAt) >= 30_000) {
      wakeFromSleep(now, true);
    }
  };

  const onKeyDown = (e) => {
    const now = Date.now();
    const wasSleep = state.mode === 'sleep';
    state.lastActivityAt = now;
    if (e.ctrlKey && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'd' && state.isGenerating) {
      state.userCancelledAt = now;
      return;
    }
    if (e.altKey && e.shiftKey && e.key.toLowerCase() === 'p') {
      e.preventDefault();
      state.prefs.hideUntil = state.prefs.hideUntil > now ? 0 : (now + 3_600_000);
      savePrefs(state.prefs);
      return;
    }
    if (e.key === 'Escape') {
      if (state.gameActive) endStarGame(true);
      if (state.yarn) clearYarnBall();
      if (state.menuOpen) closeMenu();
      if (state.bubbleOpen) setBubbleOpen(false);
      return;
    }
    if (wasSleep && !e.ctrlKey && !e.altKey && !e.metaKey) {
      wakeFromSleep(now, true);
    }
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
      if (isTargetInComposer(e.target) && !state.dragging) {
        triggerSendAnim();
      }
      return;
    }
    if (!e.ctrlKey && !e.altKey && !e.metaKey && (e.key.length === 1 || e.key === 'Backspace' || e.key === 'Delete' || e.key === 'Process')) {
      triggerTypingPulse(e.target);
    }
  };

  const onClose = (e) => {
    e.stopPropagation();
    setBubbleOpen(false);
  };

  const onRefresh = (e) => {
    e.stopPropagation();
    requestBridge('refresh');
    burstSparkles(4);
  };

  const onToggleWander = (e) => {
    e.stopPropagation();
    state.prefs.wander = !state.prefs.wander;
    savePrefs(state.prefs);
    renderQuota();
    if (!state.prefs.wander && state.mode === 'walk') {
      state.mode = 'sit';
      setFrame(FRAMES.sitIdle);
    }
  };

  function purgeSeasonParticles() {
    inParticlesEl.innerHTML = '';
    layer.querySelectorAll('.gp-fall-particle').forEach((n) => n.remove());
    activeSeasonParticles = 0;
  }

  const onCycleSeason = (e) => {
    e.stopPropagation();
    const cur = SEASON_ORDER.indexOf(state.prefs.season);
    state.prefs.season = SEASON_ORDER[(cur + 1) % SEASON_ORDER.length];
    savePrefs(state.prefs);
    lastFloorKey = '';
    lastFrameKey = '';
    purgeSeasonParticles();
    nextSeasonDropAt = Date.now() + 200;
    renderQuota();
    if (state.boxRect) {
      const sNow = getActiveSeason();
      if (sNow) spawnInboxParticle(state.boxRect, sNow, detectDarkMode());
    }
  };

  const onTabClick = (e) => {
    const btn = e.target.closest('button[data-tab]');
    if (!btn) return;
    e.stopPropagation();
    setActiveTab(btn.dataset.tab);
  };

  const onSelectLang = (e) => {
    const btn = e.target.closest('button[data-lang]');
    if (!btn) return;
    e.stopPropagation();
    state.prefs.lang = btn.dataset.lang === 'zh' ? 'zh' : 'en';
    savePrefs(state.prefs);
    renderQuota();
    requestAnimationFrame(positionBubble);
  };

  const onSelectSeason = (e) => {
    const btn = e.target.closest('button[data-season]');
    if (!btn) return;
    e.stopPropagation();
    const next = btn.dataset.season;
    if (!SEASON_ORDER.includes(next)) return;
    state.prefs.season = next;
    savePrefs(state.prefs);
    lastFloorKey = '';
    lastFrameKey = '';
    purgeSeasonParticles();
    nextSeasonDropAt = Date.now() + 200;
    renderQuota();
    if (state.boxRect) {
      const sNow = getActiveSeason();
      if (sNow) spawnInboxParticle(state.boxRect, sNow, detectDarkMode());
    }
  };

  const performToyReaction = (s) => {
    const tr = L();
    const tr2 = toyEl.getBoundingClientRect();
    const cx = tr2.left + tr2.width / 2;
    const cy = tr2.top + tr2.height * 0.4;
    toyEl.classList.remove('is-active');
    void toyEl.offsetWidth;
    toyEl.classList.add('is-active');
    window.setTimeout(() => toyEl.classList.remove('is-active'), s === 'summer' ? 3800 : 1800);
    if (s === 'winter') {
      state.toyWarmUntil = Date.now() + 8000;
      if (state.pct >= state.toyPct - 0.01) {
        triggerTransientPose('toy_campfire', FRAMES.toyCampfire, 'gp-anim-sit', 6200);
      } else {
        triggerHappy(3600);
      }
      for (let i = 0; i < 10; i++) spawnParticle(i % 2 ? '✦' : '•', cx + (Math.random() * 18 - 9), cy, i % 2 ? '#fde047' : '#fb923c', { dx: Math.random() * 36 - 18, dy: -28 - Math.random() * 20, size: 10, dur: 1.25 });
      showToast(state.prefs.persona !== 'default' ? (PERSONA_QUOTES[state.prefs.persona]?.[state.prefs.lang === 'zh' ? 'zh' : 'en']?.toy?.winter || customQuotes?.toy?.[0] || tr.toyCampfire) : tr.toyCampfire, 3200);
    } else if (s === 'spring') {
      if (state.pct >= state.toyPct - 0.01) {
        triggerTransientPose('toy_kite', FRAMES.toyKite, 'gp-anim-happy', 4600);
      } else {
        triggerTransientPose('wave', FRAMES.wave, 'gp-anim-happy', 3200);
      }
      for (let i = 0; i < 10; i++) spawnParticle('🌸', cx + (Math.random() * 20 - 10), cy - 8, '#f9a8d4', { dx: 18 + Math.random() * 32, dy: -26 - Math.random() * 20, rot: 210, size: 12, dur: 1.4 });
      showToast(state.prefs.persona !== 'default' ? (PERSONA_QUOTES[state.prefs.persona]?.[state.prefs.lang === 'zh' ? 'zh' : 'en']?.toy?.spring || tr.toyKite) : tr.toyKite, 3200);
    } else if (s === 'summer') {
      triggerTransientPose('toy_pinwheel', FRAMES.toyPinwheel, 'gp-anim-happy', 4600);
      for (let i = 0; i < 10; i++) spawnParticle(i % 2 ? '✦' : '·', cx + 4, cy, i % 2 ? '#6ee7b7' : '#7dd3fc', { dx: 24 + Math.random() * 36, dy: Math.random() * 20 - 12, size: 11, dur: 1.2 });
      showToast(state.prefs.persona !== 'default' ? (PERSONA_QUOTES[state.prefs.persona]?.[state.prefs.lang === 'zh' ? 'zh' : 'en']?.toy?.summer || tr.toyPinwheel) : tr.toyPinwheel, 3200);
    } else {
      triggerTransientPose('toy_leafpile', FRAMES.toyLeafpile, 'gp-anim-land', 4200);
      for (let i = 0; i < 14; i++) spawnParticle(i % 3 === 0 ? '🍂' : '🍁', cx + (Math.random() * 24 - 12), cy + 6, i % 2 ? '#f97316' : '#fbbf24', { dx: Math.random() * 68 - 34, dy: -36 - Math.random() * 28, rot: 240, size: 13, dur: 1.45 });
      showToast(state.prefs.persona !== 'default' ? (PERSONA_QUOTES[state.prefs.persona]?.[state.prefs.lang === 'zh' ? 'zh' : 'en']?.toy?.autumn || tr.toyLeafpile) : tr.toyLeafpile, 3200);
    }
    playSfx(s === 'winter' ? 'pat' : 'star');
    if (Date.now() - state.toyCooldownAt > 15_000) {
      state.toyCooldownAt = Date.now();
      addBondXp('toy', 1);
    }
  };

  const triggerToyInteract = (e) => {
    if (e) e.stopPropagation();
    const s = getActiveSeason();
    if (!s || !state.boxRect) return;
    closeMenu();
    state.toySeason = s;
    const w = Math.max(240, state.boxRect.width);
    const offPct = Math.max(0.06, Math.min(0.14, (s === 'winter' ? 52 : 56) / w));
    const preferRight = s === 'winter' || s === 'spring';
    const seatRight = state.toyPct + offPct;
    const seatLeft = state.toyPct - offPct;
    const seatPct = preferRight
      ? (seatRight <= 0.94 ? seatRight : Math.max(0.06, seatLeft))
      : (state.toyPct >= 0.55 ? Math.max(0.06, seatLeft) : Math.min(0.92, seatRight));
    const dist = Math.abs(seatPct - state.pct);
    if (dist > 0.04 && !state.dragging && state.mode !== 'fall' && state.mode !== 'land') {
      state.toyPending = true;
      state.targetPct = seatPct;
      state.mode = 'walk';
      state.walkPhase = 0;
    } else {
      state.pct = seatPct;
      state.targetPct = seatPct;
      performToyReaction(s);
    }
  };

  const onPropClick = (e) => {
    e.stopPropagation();
    const s = getActiveSeason();
    if (!s) return;
    propEl.classList.remove('gp-prop-bounce');
    void propEl.offsetWidth;
    propEl.classList.add('gp-prop-bounce');
    const pr = propEl.getBoundingClientRect();
    const cx = pr.left + pr.width / 2;
    const cy = pr.top + pr.height * 0.4;
    if (s === 'winter') {
      for (let i = 0; i < 8; i++) spawnParticle('❄', cx + (Math.random() * 14 - 7), cy, i % 2 ? '#e0f2fe' : '#93c5fd', { dx: Math.random() * 38 - 19, dy: -22 - Math.random() * 18, size: 11, dur: 1.0 });
      showToast(L().toastSnow, 2600);
    } else if (s === 'spring') {
      for (let i = 0; i < 8; i++) spawnParticle('🌸', cx + (Math.random() * 14 - 7), cy, '#f9a8d4', { dx: Math.random() * 44 - 22, dy: -24 - Math.random() * 18, rot: 180, size: 12, dur: 1.2 });
      showToast(L().toastLantern, 2600);
    } else if (s === 'summer') {
      for (let i = 0; i < 8; i++) spawnParticle('✦', cx + (Math.random() * 10 - 5), cy, i % 2 ? '#fde047' : '#6ee7b7', { dx: Math.random() * 44 - 22, dy: -28 - Math.random() * 24, size: 11, dur: 1.35 });
      showToast(L().toastJar, 2600);
    } else {
      for (let i = 0; i < 7; i++) spawnParticle(i % 2 ? '🍁' : '✦', cx + (Math.random() * 10 - 5), cy, i % 2 ? '#f97316' : '#fbbf24', { dx: Math.random() * 36 - 18, dy: -22 - Math.random() * 16, rot: 140, size: 12, dur: 1.15 });
      showToast(L().toastTea, 2600);
    }
    playChime();
  };

  const onContextMenu = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (state.bubbleOpen) setBubbleOpen(false);
    openMenu(e.clientX, e.clientY);
  };

  const onMenuClick = (e) => {
    const btn = e.target.closest('button[data-act]');
    if (!btn) return;
    e.stopPropagation();
    const act = btn.dataset.act;
    if (act === 'feed') { dropTreat(); return; }
    if (act === 'star') { dropStar(); return; }
    if (act === 'yarn') { tossYarnBall(); return; }
    if (act === 'toy') { triggerToyInteract(e); return; }
    if (act === 'quiet') {
      state.prefs.quiet = !state.prefs.quiet;
      savePrefs(state.prefs);
      syncSettingsUI();
      showToast(state.prefs.quiet ? L().quietToastOn : L().quietToastOff, 2600, true);
      closeMenu();
      return;
    }
    if (act === 'mini') {
      toggleMiniMode();
      closeMenu();
      return;
    }
    if (act === 'stargame') { startStarGame(); return; }
    if (act === 'fortune') { drawDailyFortune(false); return; }
    if (act === 'wander') { onToggleWander(e); return; }
    if (act === 'pose') {
      const poses = ['sit', 'wave', 'nom', 'pat', 'think', 'peek', 'stretch', 'shiver', 'dizzy', 'typing', 'send', 'fall', 'dangle'];
      const p = poses[state.poseCycleIdx % poses.length];
      state.poseCycleIdx += 1;
      window.__geminiPetSetPose(p);
      mPoseV.textContent = p;
      return;
    }
    if (act === 'pomo') {
      const next = POMO_ORDER[(POMO_ORDER.indexOf(state.prefs.pomo || 0) + 1) % POMO_ORDER.length];
      state.prefs.pomo = next;
      savePrefs(state.prefs);
      resetPomoTimer(next > 0);
      syncSettingsUI();
      return;
    }
    if (act === 'season') { onCycleSeason(e); return; }
    if (act === 'outfit') {
      const avail = OUTFIT_ORDER.filter((k) => k === 'auto' || hasOutfitPack(k));
      state.prefs.outfit = avail[(avail.indexOf(state.prefs.outfit || 'auto') + 1) % avail.length];
      savePrefs(state.prefs);
      const activeO = getActiveOutfit();
      recordOutfitSeen(activeO);
      ensurePackLoaded(activeO);
      setFrame(state.facing);
      syncSettingsUI();
      burstSparkles(5);
      return;
    }
    if (act === 'settings') {
      closeMenu();
      setBubbleOpen(true);
      setActiveTab('settings');
      return;
    }
    if (act === 'hide') {
      closeMenu();
      state.prefs.hideUntil = Date.now() + 3_600_000;
      savePrefs(state.prefs);
    }
  };

  const onRecall = (e) => {
    e.stopPropagation();
    state.prefs.hideUntil = 0;
    savePrefs(state.prefs);
    triggerHappy(2000);
  };

  const onFeedBtn = (e) => {
    e.stopPropagation();
    dropTreat();
  };

  const bindToggleSeg = (seg, key, onAfter) => {
    const fn = (e) => {
      const btn = e.target.closest('button[data-val]');
      if (!btn) return;
      e.stopPropagation();
      state.prefs[key] = key === 'pomo' ? Number(btn.dataset.val) : btn.dataset.val === '1';
      savePrefs(state.prefs);
      if (onAfter) onAfter();
      renderQuota();
      requestAnimationFrame(positionBubble);
    };
    seg.addEventListener('click', fn);
    return () => seg.removeEventListener('click', fn);
  };
  const unbindSound = bindToggleSeg(soundSeg, 'sound', () => { if (state.prefs.sound) playChime(); });
  const unbindAlerts = bindToggleSeg(alertsSeg, 'alerts');
  const unbindPomo = bindToggleSeg(pomoSeg, 'pomo', () => { resetPomoTimer((state.prefs.pomo || 0) > 0); });
  const onPomoToggle = (e) => {
    e.stopPropagation();
    if (!state.prefs.pomo) return;
    if (state.pomoRemainMs <= 0) state.pomoRemainMs = state.prefs.pomo * 60_000;
    state.pomoRunning = !state.pomoRunning;
    state.pomoLastTickAt = Date.now();
    syncPomoUI();
  };
  const onPomoReset = (e) => {
    e.stopPropagation();
    resetPomoTimer(false);
  };
  const onPomoOff = (e) => {
    e.stopPropagation();
    state.prefs.pomo = 0;
    savePrefs(state.prefs);
    resetPomoTimer(false);
    syncSettingsUI();
    requestAnimationFrame(positionBubble);
  };
  const onSelectOutfit = (e) => {
    const btn = e.target.closest('button[data-outfit]');
    if (!btn) return;
    e.stopPropagation();
    const k = btn.dataset.outfit;
    if (!OUTFIT_ORDER.includes(k)) return;
    state.prefs.outfit = k;
    savePrefs(state.prefs);
    const activeO = getActiveOutfit();
    recordOutfitSeen(activeO);
    ensurePackLoaded(activeO);
    setFrame(state.facing);
    syncSettingsUI();
    burstSparkles(5);
  };
  outfitSeg.addEventListener('click', onSelectOutfit);
  const unbindAura = bindToggleSeg(auraSeg, 'aura');
  const unbindDim = bindToggleSeg(dimSeg, 'dimIdle');
  const unbindSfx = bindToggleSeg(sfxSeg, 'sfx', () => { if (state.prefs.sfx) playSfx('star'); });
  const unbindUpd = bindToggleSeg(updSeg, 'checkUpdates', () => {
    if (state.prefs.checkUpdates) requestBridge('checkUpdate');
    syncSettingsUI();
  });
  const unbindBehav = bindToggleSeg(behavSeg, 'stillMode');
  const unbindQuiet = bindToggleSeg(quietSeg, 'quiet', () => {
    showToast(state.prefs.quiet ? L().quietToastOn : L().quietToastOff, 2400, true);
  });
  const requestWeatherLookup = (city) => {
    if (!city) return;
    state.weatherInfo = { city, loading: true };
    syncSettingsUI();
    requestBridge(`weather:${city}`);
  };
  const unbindWeather = bindToggleSeg(weatherSeg, 'weatherEnabled', () => {
    if (state.prefs.weatherEnabled && state.prefs.weatherCity) {
      requestWeatherLookup(state.prefs.weatherCity);
    } else if (state.prefs.weatherEnabled && (cityInputEl.value || '').trim()) {
      const c = (cityInputEl.value || '').trim().slice(0, 48);
      state.prefs.weatherCity = c;
      savePrefs(state.prefs);
      requestWeatherLookup(c);
    } else {
      syncSettingsUI();
    }
    lastFloorKey = '';
  });
  let lastCityLookupKey = '';
  let lastCityLookupAt = 0;
  const onCityChange = (autoEnable = false, force = false) => {
    const city = (cityInputEl.value || '').trim().slice(0, 48);
    state.prefs.weatherCity = city;
    if (autoEnable && city && !state.prefs.weatherEnabled) {
      state.prefs.weatherEnabled = true;
    }
    savePrefs(state.prefs);
    if (!city) {
      state.weatherInfo = null;
      lastCityLookupKey = '';
      lastFloorKey = '';
      syncSettingsUI();
      return;
    }
    if (state.prefs.weatherEnabled) {
      const nowMs = Date.now();
      if (!force && city.toLowerCase() === lastCityLookupKey && nowMs - lastCityLookupAt < 1200) return;
      lastCityLookupKey = city.toLowerCase();
      lastCityLookupAt = nowMs;
      requestWeatherLookup(city);
    }
  };
  const onCityChangeEvt = () => onCityChange(false, false);
  const onCityKeydown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      onCityChange(true, true);
      cityInputEl.blur();
    }
  };
  const onBdayChange = () => {
    const v = (bdayInputEl.value || '').trim();
    const ok = !v || /^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(v);
    bdayInputEl.classList.toggle('is-invalid', !ok);
    if (ok) {
      state.prefs.birthday = v;
      savePrefs(state.prefs);
    }
  };
  const onTourReplay = (e) => {
    e.stopPropagation();
    setBubbleOpen(false);
    showTourStep(0);
  };
  const onToastClick = (e) => {
    if (e.target && e.target.id === 'gp-tour-skip-btn') return;
    if (state.tourStep >= 0) {
      showTourStep(state.tourStep + 1);
      return;
    }
    hideToast();
  };
  const onSelectSize = (e) => {
    const btn = e.target.closest('button[data-scale]');
    if (!btn) return;
    e.stopPropagation();
    const sc = Number(btn.dataset.scale);
    if (!SCALE_OPTIONS.includes(sc)) return;
    state.prefs.scale = sc;
    savePrefs(state.prefs);
    applyActorSize();
    syncSettingsUI();
    positionActor(0, 0, 1, 1);
    requestAnimationFrame(positionBubble);
  };
  sizeSeg.addEventListener('click', onSelectSize);

  actor.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  actor.addEventListener('dblclick', onDoubleClick);
  actor.addEventListener('mouseenter', onMouseEnter);
  actor.addEventListener('mouseleave', onMouseLeave);
  actor.addEventListener('mousemove', onActorMouseMove);
  actor.addEventListener('contextmenu', onContextMenu);
  const onCareClick = (e) => {
    const btn = e.target.closest('button[data-val]');
    if (!btn) return;
    e.stopPropagation();
    state.prefs.careMin = Number(btn.dataset.val) || 0;
    state.careNextAt = state.prefs.careMin > 0 ? Date.now() + state.prefs.careMin * 60_000 : 0;
    savePrefs(state.prefs);
    syncSettingsUI();
  };
  const onPersonaClick = (e) => {
    const btn = e.target.closest('button[data-val]');
    if (!btn) return;
    e.stopPropagation();
    state.prefs.persona = btn.dataset.val || 'default';
    savePrefs(state.prefs);
    syncSettingsUI();
    renderQuota();
    showToast(pickQuote(state.quota), 2800);
  };
  const onAmbClick = (e) => {
    const btn = e.target.closest('button[data-val]');
    if (!btn) return;
    e.stopPropagation();
    state.prefs.ambient = btn.dataset.val || 'off';
    savePrefs(state.prefs);
    syncSettingsUI();
  };
  const onUpdNotesToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    state.updNotesOpen = !state.updNotesOpen;
    syncSettingsUI();
  };
  const onQuotesExport = (e) => {
    e.stopPropagation();
    const tpl = {
      high: ['“Custom quote when quota is high! ✦”'],
      mid: ['“Custom mid-quota encouragement~”'],
      low: ['“Custom low-quota warning!”'],
      toy: ['“Custom seasonal prop line!”'],
    };
    const blob = new Blob([JSON.stringify(customQuotes || tpl, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'gemini-pet-quotes.json';
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  };
  const onQuotesImportClick = (e) => {
    e.stopPropagation();
    quotesFileEl.value = '';
    quotesFileEl.click();
  };
  const onQuotesFileChange = () => {
    const f = quotesFileEl.files && quotesFileEl.files[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const obj = JSON.parse(String(reader.result || ''));
        if (!obj || typeof obj !== 'object') throw new Error('bad');
        const cleaned = {};
        for (const k of ['high', 'mid', 'low', 'toy']) {
          if (Array.isArray(obj[k])) cleaned[k] = obj[k].map((x) => String(x || '').trim()).filter(Boolean).slice(0, 20);
        }
        if (!Object.keys(cleaned).length) throw new Error('empty');
        customQuotes = cleaned;
        try { localStorage.setItem(QUOTES_STORAGE_KEY, JSON.stringify(cleaned)); } catch (_) {}
        queueDiskSave('quotes', cleaned);
        state.prefs.persona = 'custom';
        savePrefs(state.prefs);
        syncSettingsUI();
        renderQuota();
        showToast(L().quotesImported, 2600, true);
      } catch (_) {
        showToast(L().quotesInvalid, 2600, true);
      }
    };
    reader.readAsText(f);
  };
  let toyDrag = null;
  const onToyPointerDown = (e) => {
    if (e.button !== 0 || !state.boxRect) return;
    e.stopPropagation();
    e.preventDefault();
    const r = state.boxRect;
    const tr = toyEl.getBoundingClientRect();
    toyDrag = {
      id: e.pointerId,
      startX: e.clientX,
      grabOffset: e.clientX - (tr.left + tr.width / 2),
      moved: false,
      boxLeft: r.left,
      boxWidth: r.width,
    };
    toyEl.classList.add('is-dragging');
    try { toyEl.setPointerCapture(e.pointerId); } catch (_) {}
  };
  const onToyPointerMove = (e) => {
    if (!toyDrag || e.pointerId !== toyDrag.id) return;
    const dx = e.clientX - toyDrag.startX;
    if (!toyDrag.moved && Math.abs(dx) < 5) return;
    toyDrag.moved = true;
    const toyW = 54;
    const center = e.clientX - toyDrag.grabOffset;
    const minC = toyDrag.boxLeft + 8 + toyW / 2;
    const maxC = toyDrag.boxLeft + Math.max(8 + toyW, toyDrag.boxWidth - 54) - toyW / 2;
    const clampedC = Math.max(minC, Math.min(maxC, center));
    const pct = Math.max(0.03, Math.min(0.88, (clampedC - toyDrag.boxLeft) / Math.max(240, toyDrag.boxWidth)));
    state.prefs.toyPct = pct;
    state.toyPct = pct;
    const tx = Math.round(clampedC - toyW / 2);
    toyEl.style.left = `${tx}px`;
    if (getActiveSeason() === 'winter') {
      toyGlowEl.style.left = `${tx - 42}px`;
    }
  };
  function spawnTrailDot(x, y, ch, col) {
    if (reducedMotion || state.activeTrails >= 14) return;
    const el = document.createElement('span');
    el.className = 'gp-trail-dot';
    el.setAttribute('data-ag-no-i18n', '1');
    el.textContent = ch;
    el.style.left = `${Math.round(x)}px`;
    el.style.top = `${Math.round(y)}px`;
    el.style.color = col;
    el.style.setProperty('--tdx', `${Math.round(Math.random() * 18 - 9)}px`);
    el.style.setProperty('--tdy', `${Math.round(-10 - Math.random() * 14)}px`);
    state.activeTrails += 1;
    layer.appendChild(el);
    window.setTimeout(() => {
      el.remove();
      state.activeTrails = Math.max(0, state.activeTrails - 1);
    }, 760);
  }

  function toggleMiniMode(forceVal) {
    const next = typeof forceVal === 'boolean' ? forceVal : !state.prefs.miniMode;
    state.prefs.miniMode = next;
    savePrefs(state.prefs);
    if (next && state.bubbleOpen) setBubbleOpen(false);
    syncSettingsUI();
  }

  function checkToyPropEgg() {
    const s = getActiveSeason();
    if (!s || Date.now() - state.propEggAt < 16_000) return;
    const tr = toyEl.getBoundingClientRect();
    const pr = propEl.getBoundingClientRect();
    if (tr.width <= 0 || pr.width <= 0) return;
    const dist = Math.hypot((tr.left + tr.width / 2) - (pr.left + pr.width / 2), (tr.top + tr.height / 2) - (pr.top + pr.height / 2));
    if (dist > 96) return;
    state.propEggAt = Date.now();
    const cx = pr.left + pr.width / 2;
    const cy = pr.top + pr.height * 0.35;
    propEl.classList.remove('gp-prop-bounce', 'gp-prop-melt');
    void propEl.offsetWidth;
    if (s === 'winter') {
      propEl.classList.add('gp-prop-melt');
      for (let i = 0; i < 6; i++) spawnParticle(i % 2 ? '•' : '♨', cx + (Math.random() * 16 - 8), cy, i % 2 ? '#e0f2fe' : '#cbd5e1', { dx: Math.random() * 18 - 9, dy: -22 - Math.random() * 14, size: 10, dur: 1.2 });
      showToast(L().eggWinter, 3800);
    } else if (s === 'spring') {
      propEl.classList.add('gp-prop-bounce');
      for (let i = 0; i < 8; i++) spawnParticle('🌸', cx + (Math.random() * 18 - 9), cy, '#f9a8d4', { dx: Math.random() * 44 - 22, dy: -20 - Math.random() * 18, rot: 180, size: 12, dur: 1.3 });
      showToast(L().eggSpring, 3600);
    } else if (s === 'summer') {
      propEl.classList.add('gp-prop-bounce');
      for (let i = 0; i < 10; i++) spawnParticle('✦', cx + (Math.random() * 16 - 8), cy, i % 2 ? '#fde047' : '#6ee7b7', { dx: Math.random() * 60 - 30, dy: -28 - Math.random() * 22, size: 11, dur: 1.4 });
      showToast(L().eggSummer, 3600);
    } else {
      propEl.classList.add('gp-prop-bounce');
      for (let i = 0; i < 8; i++) spawnParticle(i % 2 ? '🍁' : '♨', cx + (Math.random() * 16 - 8), cy, i % 2 ? '#f97316' : '#fbbf24', { dx: Math.random() * 40 - 20, dy: -22 - Math.random() * 16, rot: 150, size: 12, dur: 1.3 });
      showToast(L().eggAutumn, 3600);
    }
    playSfx('star');
    addBondXp('egg', 1);
  }

  const onTrailPointerMove = (e) => {
    if (!state.prefs.cursorTrail || reducedMotion || state.prefs.miniMode || !state.boxRect) return;
    const nowT = Date.now();
    if (nowT - state.lastTrailAt < 65) return;
    const r = state.boxRect;
    if (e.clientX < r.left - 8 || e.clientX > r.right + 8 || e.clientY < r.top - 12 || e.clientY > r.bottom + 8) return;
    state.lastTrailAt = nowT;
    const sT = getActiveSeason() || 'winter';
    const gMap = { winter: '✦', spring: '🌸', summer: '·', autumn: '🍁' };
    const cMap = { winter: '#93c5fd', spring: '#f9a8d4', summer: '#fde047', autumn: '#fb923c' };
    spawnTrailDot(e.clientX, e.clientY, gMap[sT], cMap[sT]);
  };
  const onMiniExpand = (e) => { e.stopPropagation(); toggleMiniMode(false); };
  const onMiniBtnClick = (e) => { e.stopPropagation(); toggleMiniMode(true); };
  const unbindTrail = bindToggleSeg(trailSeg, 'cursorTrail');

  const onToyPointerUp = (e) => {
    if (!toyDrag || e.pointerId !== toyDrag.id) return;
    const wasMoved = toyDrag.moved;
    try { toyEl.releasePointerCapture(e.pointerId); } catch (_) {}
    toyEl.classList.remove('is-dragging');
    toyDrag = null;
    if (wasMoved) {
      savePrefs(state.prefs);
      checkToyPropEgg();
    } else {
      triggerToyInteract(e);
    }
  };
  miniPillEl.addEventListener('click', onMiniExpand);
  miniBtn.addEventListener('click', onMiniBtnClick);
  window.addEventListener('pointermove', onTrailPointerMove, { passive: true });
  toyEl.addEventListener('pointerdown', onToyPointerDown);
  toyEl.addEventListener('pointermove', onToyPointerMove);
  toyEl.addEventListener('pointerup', onToyPointerUp);
  toyEl.addEventListener('pointercancel', onToyPointerUp);
  careSeg.addEventListener('click', onCareClick);
  personaSeg.addEventListener('click', onPersonaClick);
  ambSeg.addEventListener('click', onAmbClick);
  updNotesBtn.addEventListener('click', onUpdNotesToggle);
  quotesExpBtn.addEventListener('click', onQuotesExport);
  quotesImpBtn.addEventListener('click', onQuotesImportClick);
  quotesFileEl.addEventListener('change', onQuotesFileChange);
  propEl.addEventListener('click', onPropClick);
  toastEl.addEventListener('click', onToastClick);
  bdayInputEl.addEventListener('change', onBdayChange);
  cityInputEl.addEventListener('change', onCityChangeEvt);
  cityInputEl.addEventListener('keydown', onCityKeydown);
  tourReplayBtn.addEventListener('click', onTourReplay);
  menuEl.addEventListener('click', onMenuClick);
  recallBtn.addEventListener('click', onRecall);
  feedBtn.addEventListener('click', onFeedBtn);
  tabsEl.addEventListener('click', onTabClick);
  pomoToggleBtn.addEventListener('click', onPomoToggle);
  pomoResetBtn.addEventListener('click', onPomoReset);
  pomoOffBtn.addEventListener('click', onPomoOff);
  document.addEventListener('input', onComposerInput, true);
  document.addEventListener('beforeinput', onComposerInput, true);
  document.addEventListener('compositionupdate', onComposerInput, true);
  document.addEventListener('pointerdown', onDocPointerDown, true);
  document.addEventListener('click', onDocClick, true);
  window.addEventListener('keydown', onKeyDown, true);
  langSeg.addEventListener('click', onSelectLang);
  seasonSeg.addEventListener('click', onSelectSeason);
  closeBtn.addEventListener('click', onClose);
  refreshBtn.addEventListener('click', onRefresh);
  wanderBtn.addEventListener('click', onToggleWander);
  seasonBtn.addEventListener('click', onCycleSeason);

  window.__geminiPetSetPackManifest = (list) => {
    if (!Array.isArray(list)) return;
    list.forEach((item) => {
      if (!item || !item.id || !/^[a-z0-9_-]+$/.test(item.id)) return;
      if (!OUTFIT_ORDER.includes(item.id)) OUTFIT_ORDER.push(item.id);
      if (!AVAILABLE_OUTFITS.includes(item.id)) AVAILABLE_OUTFITS.push(item.id);
      if (item.icon) OUTFIT_ICONS[item.id] = item.icon;
      CUSTOM_PACK_META[item.id] = item;
    });
    rebuildOutfitSeg();
    syncSettingsUI();
    ensurePackLoaded(getActiveOutfit());
  };
  window.__geminiPetSetUpdate = (info) => {
    if (!info || typeof info.latest !== 'string') return;
    state.updateInfo = info;
    syncSettingsUI();
  };
  window.__geminiPetSetWeather = (info) => {
    if (!info) {
      state.weatherInfo = null;
      lastFloorKey = '';
      syncSettingsUI();
      return;
    }
    if (!info.kind && !info.error && !info.loading) return;
    state.weatherInfo = info;
    lastFloorKey = '';
    syncSettingsUI();
  };
  window.__geminiPetLoadPack = (outfit, pack) => {
    if (!outfit || !pack || !pack.frames) return;
    Object.entries(pack.frames).forEach(([k, src]) => {
      F[k] = src;
      const img = new Image();
      img.src = src;
    });
    loadedPacks.add(outfit);
    loadingPacks.delete(outfit);
    if (getActiveOutfit() === outfit) setFrame(state.facing);
    syncSettingsUI();
  };
  window.__geminiPetSetOutfit = (o) => {
    if (!OUTFIT_ORDER.includes(o)) return;
    state.prefs.outfit = o;
    savePrefs(state.prefs);
    const activeO = getActiveOutfit();
    recordOutfitSeen(activeO);
    ensurePackLoaded(activeO);
    setFrame(state.facing);
    syncSettingsUI();
  };
  window.__geminiPetHash = PET_HASH;
  window.__geminiPetSetLang = (l) => {
    if (l !== 'en' && l !== 'zh') return;
    state.prefs.lang = l;
    savePrefs(state.prefs);
    renderQuota();
    if (state.bubbleOpen) requestAnimationFrame(positionBubble);
  };
  window.__geminiPetSetSeason = (s) => {
    if (!SEASON_ORDER.includes(s)) return;
    state.prefs.season = s;
    savePrefs(state.prefs);
    lastFloorKey = '';
    lastFrameKey = '';
    purgeSeasonParticles();
    renderQuota();
    const sNow = getActiveSeason();
    if (state.boxRect && sNow) {
      const isD = detectDarkMode();
      spawnInboxParticle(state.boxRect, sNow, isD);
      spawnSeasonDrop(state.boxRect, isD);
    }
  };
  window.__geminiPetSetPose = (pose) => {
    const allowed = ['sit', 'wink', 'happy', 'sleep', 'pout', 'wave', 'dangle', 'fall', 'think', 'nom', 'stretch', 'peek', 'shiver', 'pat', 'dizzy', 'typing', 'send', 'toy_campfire', 'toy_kite', 'toy_pinwheel', 'toy_leafpile'];
    if (!allowed.includes(pose)) return;
    const now = Date.now();
    state.nextActionAt = now + 9000;
    state.lastInteractAt = now;
    if (pose === 'typing') { state.mode = 'typing'; state.typingUntil = now + 6000; state.typingFrameAt = now + 220; setFrame(FRAMES.typing1); actor.className = 'gp-anim-typing'; return; }
    if (pose === 'send') { triggerSendAnim(); return; }
    if (pose === 'pout') { state.mode = 'sit'; setFrame(FRAMES.sitPout); actor.className = 'gp-anim-low'; return; }
    if (pose === 'sleep') { state.mode = 'sleep'; state.lastInteractAt = 0; state.lastActivityAt = 0; state.sleepStartedAt = now - 60_000; setFrame(FRAMES.sitSleep); actor.className = 'gp-anim-sleep'; return; }
    if (pose === 'happy') { triggerHappy(4000); return; }
    if (pose === 'wink') { state.mode = 'wink'; state.happyUntil = now + 4000; setFrame(FRAMES.sitBlink); actor.className = 'gp-anim-sit'; return; }
    if (pose === 'wave') { state.mode = 'wave'; state.happyUntil = now + 4000; setFrame(FRAMES.wave); actor.className = 'gp-anim-wave'; return; }
    if (pose === 'dangle') { state.mode = 'sit'; setFrame(FRAMES.dangle); actor.className = 'gp-dragging'; return; }
    if (pose === 'fall') { state.mode = 'sit'; setFrame(FRAMES.fall); actor.className = 'gp-falling'; return; }
    if (pose === 'think') { triggerTransientPose('think', FRAMES.think, 'gp-anim-think', 6000); return; }
    if (pose === 'nom') { triggerTransientPose('nom', FRAMES.nom, 'gp-anim-nom', 6000); return; }
    if (pose === 'stretch') { triggerTransientPose('stretch', FRAMES.stretch, 'gp-anim-stretch', 6000); return; }
    if (pose === 'peek') { triggerTransientPose('peek', FRAMES.peek, 'gp-anim-peek', 6000); return; }
    if (pose === 'shiver') { triggerTransientPose('shiver', FRAMES.shiver, 'gp-anim-shiver', 6000); return; }
    if (pose === 'pat') { triggerTransientPose('pat', FRAMES.pat, 'gp-anim-pat', 6000); return; }
    if (pose === 'dizzy') { triggerTransientPose('dizzy', FRAMES.dizzy, 'gp-anim-dizzy', 6000); return; }
    if (pose === 'toy_campfire') { triggerTransientPose('toy_campfire', FRAMES.toyCampfire, 'gp-anim-sit', 6200); return; }
    if (pose === 'toy_kite') { triggerTransientPose('toy_kite', FRAMES.toyKite, 'gp-anim-happy', 4600); return; }
    if (pose === 'toy_pinwheel') { triggerTransientPose('toy_pinwheel', FRAMES.toyPinwheel, 'gp-anim-happy', 4600); return; }
    if (pose === 'toy_leafpile') { triggerTransientPose('toy_leafpile', FRAMES.toyLeafpile, 'gp-anim-land', 4200); return; }
    state.mode = 'sit'; setFrame(FRAMES.sitIdle); actor.className = 'gp-anim-sit';
  };
  window.__geminiPetSetQuota = (payload) => {
    const prev = state.prevQuotaMin;
    state.quota = payload;
    state.refreshing = false;
    const min = getTightestPct(payload);
    recordQuotaSamples(state.qHist, payload);
    if (min != null) {
      if (prev != null && prev < 85 && min >= 95 && state.prefs.resetBell) {
        state.prefs.resetBell = false;
        savePrefs(state.prefs);
        showToast(L().toastResetBell, 5600);
        playChime();
        burstSparkles(10);
      }
      if (state.prefs.alerts && prev != null) {
        if (prev < 60 && min >= 95) {
          state.alertedLow20 = false;
          state.alertedLow10 = false;
          showToast(L().toastReset, 5000);
          playChime();
          burstSparkles(8);
        } else if (min < 10 && !state.alertedLow10) {
          state.alertedLow10 = true;
          state.alertedLow20 = true;
          showToast(L().toastLow10, 5200);
        } else if (min < 20 && !state.alertedLow20) {
          state.alertedLow20 = true;
          showToast(L().toastLow20, 4800);
        }
      }
      if (min >= 25) { state.alertedLow20 = false; state.alertedLow10 = false; }
      state.prevQuotaMin = min;
    }
    renderQuota();
    if (state.bubbleOpen) positionBubble();
  };
  window.__geminiPetCleanup = () => {
    cancelAnimationFrame(rafId);
    window.clearTimeout(state.toastTimer);
    if (state.gameActive) endStarGame(true);
    clearYarnBall();
    actor.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    actor.removeEventListener('dblclick', onDoubleClick);
    actor.removeEventListener('mouseenter', onMouseEnter);
    actor.removeEventListener('mouseleave', onMouseLeave);
    actor.removeEventListener('mousemove', onActorMouseMove);
    actor.removeEventListener('contextmenu', onContextMenu);
    stopAmbient();
    flushDiskState();
    window.removeEventListener('beforeunload', flushDiskState);
    miniPillEl.removeEventListener('click', onMiniExpand);
    miniBtn.removeEventListener('click', onMiniBtnClick);
    window.removeEventListener('pointermove', onTrailPointerMove);
    unbindTrail();
    toyEl.removeEventListener('pointerdown', onToyPointerDown);
    toyEl.removeEventListener('pointermove', onToyPointerMove);
    toyEl.removeEventListener('pointerup', onToyPointerUp);
    toyEl.removeEventListener('pointercancel', onToyPointerUp);
    careSeg.removeEventListener('click', onCareClick);
    personaSeg.removeEventListener('click', onPersonaClick);
    ambSeg.removeEventListener('click', onAmbClick);
    updNotesBtn.removeEventListener('click', onUpdNotesToggle);
    quotesExpBtn.removeEventListener('click', onQuotesExport);
    quotesImpBtn.removeEventListener('click', onQuotesImportClick);
    quotesFileEl.removeEventListener('change', onQuotesFileChange);
    propEl.removeEventListener('click', onPropClick);
    toastEl.removeEventListener('click', onToastClick);
    bdayInputEl.removeEventListener('change', onBdayChange);
    tourReplayBtn.removeEventListener('click', onTourReplay);
    menuEl.removeEventListener('click', onMenuClick);
    recallBtn.removeEventListener('click', onRecall);
    feedBtn.removeEventListener('click', onFeedBtn);
    tabsEl.removeEventListener('click', onTabClick);
    pomoToggleBtn.removeEventListener('click', onPomoToggle);
    pomoResetBtn.removeEventListener('click', onPomoReset);
    pomoOffBtn.removeEventListener('click', onPomoOff);
    unbindSound();
    unbindAlerts();
    unbindPomo();
    outfitSeg.removeEventListener('click', onSelectOutfit);
    unbindAura();
    unbindDim();
    unbindSfx();
    unbindUpd();
    unbindBehav();
    unbindQuiet();
    cityInputEl.removeEventListener('change', onCityChangeEvt);
    cityInputEl.removeEventListener('keydown', onCityKeydown);
    unbindWeather();
    sizeSeg.removeEventListener('click', onSelectSize);
    document.removeEventListener('input', onComposerInput, true);
    document.removeEventListener('beforeinput', onComposerInput, true);
    document.removeEventListener('compositionupdate', onComposerInput, true);
    document.removeEventListener('pointerdown', onDocPointerDown, true);
    document.removeEventListener('click', onDocClick, true);
    window.removeEventListener('keydown', onKeyDown, true);
    langSeg.removeEventListener('click', onSelectLang);
    seasonSeg.removeEventListener('click', onSelectSeason);
    closeBtn.removeEventListener('click', onClose);
    refreshBtn.removeEventListener('click', onRefresh);
    wanderBtn.removeEventListener('click', onToggleWander);
    seasonBtn.removeEventListener('click', onCycleSeason);
    clearBoxSeasonAttr();
    layer.remove();
    style.remove();
    delete window.__geminiPetSetQuota;
    delete window.__geminiPetSetPose;
    delete window.__geminiPetSetSeason;
    delete window.__geminiPetSetLang;
    delete window.__geminiPetSetOutfit;
    delete window.__geminiPetLoadPack;
    delete window.__geminiPetSetPackManifest;
    delete window.__geminiPetSetUpdate;
    delete window.__geminiPetSetWeather;
    delete window.__geminiPetHash;
  };

  window.addEventListener('beforeunload', flushDiskState);
  if (!_diskHadData) {
    // 首次升级迁移：把当前窗口里已有的数据立刻同步落盘到 state.json
    try {
      queueDiskSave('prefs', state.prefs);
      queueDiskSave('lang', state.prefs.lang || 'en');
      queueDiskSave('bond', state.bond);
      queueDiskSave('stats', state.todayStats);
      queueDiskSave('memo', state.memos);
      queueDiskSave('qhist', state.qHist);
      if (customQuotes) queueDiskSave('quotes', customQuotes);
      window.setTimeout(flushDiskState, 300);
    } catch (_) {}
  }
  if (state.prefs.pomo > 0) resetPomoTimer(false);
  if (state.prefs.weatherEnabled && state.prefs.weatherCity) requestBridge(`weather:${state.prefs.weatherCity}`);
  renderQuota();
  ensurePackLoaded(getActiveOutfit());
  window.setTimeout(() => {
    if (!actor.isConnected) return;
    const celebrated = checkSpecialDates();
    if (!celebrated && !state.prefs.onboarded) showTourStep(0);
  }, 2400);
  rafId = requestAnimationFrame(tick);
})();
