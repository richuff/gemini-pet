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
  const LANG_STORAGE_KEY = 'gemini-pet:lang';
  const SEASON_ORDER = ['auto', 'spring', 'summer', 'autumn', 'winter', 'off'];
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
        };
      }
    } catch (_) {}
    return { pct: 0.86, wander: true, season: 'auto', lang: savedLang || 'en' };
  };
  const savePrefs = (p) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
      localStorage.setItem(LANG_STORAGE_KEY, p.lang || 'en');
    } catch (_) {}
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
    #gemini-pet-actor.gp-dragging #gemini-pet-sprite {
      transform-origin: center 14%;
    }
    #gemini-pet-actor.gp-falling {
      filter: drop-shadow(0 10px 16px rgba(100, 68, 200, 0.24));
    }
    #gemini-pet-actor.gp-falling #gemini-pet-sprite {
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

    #gemini-pet-sprite {
      position: relative;
      display: block;
      width: 100%;
      height: 100%;
      object-fit: contain;
      pointer-events: none;
      -webkit-user-drag: none;
      transform-origin: center bottom;
    }

    /* 状态呼吸与活泼微动画（坐姿为主，含轻微晃头/打盹/招手/开心） */
    .gp-anim-idle #gemini-pet-sprite {
      animation: gp-breathe 3.2s ease-in-out infinite;
    }
    .gp-anim-sit #gemini-pet-sprite {
      animation: gp-sit-sway 4.4s ease-in-out infinite;
    }
    .gp-anim-sleep #gemini-pet-sprite {
      animation: gp-sleep-breathe 4.0s ease-in-out infinite;
      filter: saturate(0.88) brightness(0.96);
    }
    .gp-anim-happy #gemini-pet-sprite {
      animation: gp-happy-hop 0.78s cubic-bezier(0.28, 1.35, 0.48, 1) 3;
    }
    .gp-anim-hop #gemini-pet-sprite {
      animation: gp-quick-hop 0.48s cubic-bezier(0.28, 1.3, 0.48, 1) 1;
    }
    .gp-anim-wave #gemini-pet-sprite {
      animation: gp-wave-bob 1.25s ease-in-out 3;
    }
    .gp-anim-low #gemini-pet-sprite {
      animation: gp-worry-wobble 2.3s ease-in-out infinite;
    }
    .gp-anim-land #gemini-pet-sprite {
      animation: gp-land-squash 0.68s cubic-bezier(0.22, 1.32, 0.36, 1) 1;
    }
    .gp-anim-think #gemini-pet-sprite {
      animation: gp-think-tilt 3.0s ease-in-out infinite;
    }
    .gp-anim-nom #gemini-pet-sprite {
      animation: gp-nom-chomp 0.72s ease-in-out infinite;
    }
    .gp-anim-stretch #gemini-pet-sprite {
      animation: gp-stretch-up 2.6s ease-in-out 1;
    }
    .gp-anim-shiver #gemini-pet-sprite {
      animation: gp-shiver-shake 0.38s linear infinite;
    }
    .gp-anim-pat #gemini-pet-sprite {
      animation: gp-pat-nuzzle 1.15s ease-in-out infinite;
    }
    .gp-anim-dizzy #gemini-pet-sprite {
      animation: gp-dizzy-wobble 1.35s ease-in-out infinite;
    }
    .gp-anim-peek #gemini-pet-sprite {
      animation: gp-peek-bob 2.2s ease-in-out infinite;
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
      right: -8px;
      top: -4px;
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
    #gemini-pet-bubble {
      position: fixed;
      z-index: 6;
      width: 292px;
      padding: 13px 14px 11px;
      border-radius: 16px;
      color: var(--gp-fg);
      background: var(--gp-bg);
      border: 1px solid var(--gp-border);
      box-shadow: var(--gp-shadow);
      backdrop-filter: blur(18px) saturate(140%);
      -webkit-backdrop-filter: blur(18px) saturate(140%);
      pointer-events: none;
      opacity: 0;
      transform: translateY(8px) scale(0.95);
      transform-origin: bottom right;
      transition: opacity 0.18s ease, transform 0.22s cubic-bezier(0.22, 1.25, 0.36, 1);
      box-sizing: border-box;
    }
    #gemini-pet-bubble.gp-open {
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
      gap: 6px;
      margin-bottom: 8px;
    }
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
    }
    .gp-pool:last-of-type { margin-bottom: 0; }
    .gp-pool-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 6px;
      font-size: 11px;
      font-weight: 700;
      color: var(--gp-fg);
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
    .gp-btn {
      border: none;
      border-radius: 7px;
      padding: 3px 7px;
      font-size: 10.5px;
      font-weight: 600;
      color: var(--gp-chip-fg);
      background: var(--gp-chip-bg);
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 3px;
      transition: background 0.14s, transform 0.12s;
    }
    .gp-btn:hover { background: var(--gp-btn-hover); }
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
      display: none;
      flex-direction: column;
      gap: 6px;
      margin-bottom: 9px;
      padding: 8px 10px;
      border-radius: 11px;
      background: var(--gp-bg-soft);
      border: 1px solid var(--gp-border);
    }
    .gp-settings-panel.is-open { display: flex; }
    .gp-set-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 11px;
      color: var(--gp-muted);
      font-weight: 600;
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
      padding: 2px 7px;
      border-radius: 5px;
      cursor: pointer;
      transition: background 0.14s, color 0.14s;
    }
    .gp-seg button.on {
      background: var(--gp-bg);
      color: var(--gp-chip-fg);
      box-shadow: 0 1px 3px rgba(72, 48, 130, 0.14);
    }

    @media (prefers-reduced-motion: reduce) {
      #gemini-pet-sprite,
      #gemini-pet-badge,
      #gemini-pet-frame,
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
    <div id="gemini-pet-floor" aria-hidden="true"></div>
    <div id="gemini-pet-actor" class="gp-anim-sit" title="Click for 5h / weekly quota · Drag to lift · Double-click to roam/pin">
      <div id="gemini-pet-hint">✦ Check quota</div>
      <div id="gemini-pet-badge">!</div>
      <div id="gemini-pet-shadow"></div>
      <img id="gemini-pet-sprite" alt="Gemini-chan" draggable="false" />
    </div>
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
          <span class="gp-title" id="gp-title">Gemini-chan · Quota</span>
          <span class="gp-plan" id="gp-plan" style="display:none"></span>
        </div>
        <div class="gp-head-btns">
          <button class="gp-icon-btn" id="gp-settings-btn" aria-label="Settings" title="Settings">⚙</button>
          <button class="gp-close" id="gp-close-btn" aria-label="Close">×</button>
        </div>
      </div>
      <div class="gp-settings-panel" id="gp-settings-panel">
        <div class="gp-set-row">
          <span id="gp-set-lang-lbl">Language</span>
          <div class="gp-seg" id="gp-lang-seg">
            <button type="button" data-lang="en">EN</button>
            <button type="button" data-lang="zh">中文</button>
          </div>
        </div>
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
      </div>
      <div class="gp-quote" id="gp-quote"></div>
      <div id="gp-body"></div>
      <div class="gp-foot">
        <span id="gp-updated">Syncing…</span>
        <div class="gp-actions">
          <button class="gp-btn" id="gp-season-btn"></button>
          <button class="gp-btn" id="gp-wander-btn"></button>
          <button class="gp-btn" id="gp-refresh-btn"><span class="gp-spin">↻</span> <span id="gp-refresh-lbl">Refresh</span></button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(layer);

  const frameEl = document.getElementById('gemini-pet-frame');
  const frameArtEl = document.getElementById('gemini-pet-frame-art');
  const inParticlesEl = document.getElementById('gemini-pet-in-particles');
  const floorEl = document.getElementById('gemini-pet-floor');
  const actor = document.getElementById('gemini-pet-actor');
  const hintEl = document.getElementById('gemini-pet-hint');
  const shadow = document.getElementById('gemini-pet-shadow');
  const sprite = document.getElementById('gemini-pet-sprite');
  const badge = document.getElementById('gemini-pet-badge');
  const bubble = document.getElementById('gemini-pet-bubble');
  const titleEl = document.getElementById('gp-title');
  const planEl = document.getElementById('gp-plan');
  const settingsBtn = document.getElementById('gp-settings-btn');
  const settingsPanel = document.getElementById('gp-settings-panel');
  const setLangLbl = document.getElementById('gp-set-lang-lbl');
  const setSeasonLbl = document.getElementById('gp-set-season-lbl');
  const langSeg = document.getElementById('gp-lang-seg');
  const seasonSeg = document.getElementById('gp-season-seg');
  const ssAutoBtn = document.getElementById('gp-ss-auto');
  const ssOffBtn = document.getElementById('gp-ss-off');
  const quoteEl = document.getElementById('gp-quote');
  const bodyEl = document.getElementById('gp-body');
  const updatedEl = document.getElementById('gp-updated');
  const seasonBtn = document.getElementById('gp-season-btn');
  const wanderBtn = document.getElementById('gp-wander-btn');
  const refreshBtn = document.getElementById('gp-refresh-btn');
  const refreshLbl = document.getElementById('gp-refresh-lbl');
  const closeBtn = document.getElementById('gp-close-btn');

  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const state = {
    prefs: loadPrefs(),
    pct: 0.87,
    targetPct: 0.87,
    curSink: 20, // 平滑插值：坐姿下脚垂入输入框上沿(~20px)，站/走姿脚踩在地面(~5px)
    mode: 'sit', // sit | wink | walk | wave | happy | sleep | drag | fall | land | think | nom | stretch | peek | shiver | pat | dizzy
    facing: 'idle',
    bubbleOpen: false,
    quota: null,
    refreshing: false,
    lastInteractAt: Date.now(),
    nextActionAt: Date.now() + 2600,
    nextAmbientAt: Date.now() + 4500,
    walkPhase: 0,
    lastSparkleAt: 0,
    happyUntil: 0,
    typingUntil: 0,
    lastGenCheckAt: 0,
    isGenerating: false,
    patLastX: null,
    patLastDir: 0,
    patFlips: 0,
    patFlipAt: 0,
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

  function setFrame(name) {
    const src = F[name] || F.idle || F[FRAMES.sitIdle];
    if (src && sprite.getAttribute('src') !== src) {
      sprite.setAttribute('src', src);
    }
    state.facing = name;
  }
  setFrame(FRAMES.sitIdle);

  function getActiveSeason() {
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

      // 细碎雪晶闪烁点
      const count = Math.max(6, Math.floor(w / 82));
      for (let i = 0; i < count; i++) {
        const sx = 24 + rng() * (w - 58);
        const sy = BASE - 8 + rng() * 8;
        const tw = i % 2 === 0 ? 'gp-twinkle' : 'gp-twinkle-b';
        parts.push(`<path class="${tw}" d="M ${sx.toFixed(1)} ${(sy - 2.3).toFixed(1)} L ${(sx + 0.7).toFixed(1)} ${(sy - 0.7).toFixed(1)} L ${(sx + 2.3).toFixed(1)} ${sy.toFixed(1)} L ${(sx + 0.7).toFixed(1)} ${(sy + 0.7).toFixed(1)} L ${sx.toFixed(1)} ${(sy + 2.3).toFixed(1)} L ${(sx - 0.7).toFixed(1)} ${(sy + 0.7).toFixed(1)} L ${(sx - 2.3).toFixed(1)} ${sy.toFixed(1)} L ${(sx - 0.7).toFixed(1)} ${(sy - 0.7).toFixed(1)} Z" fill="${isDark ? '#e0f2fe' : '#93c5fd'}" opacity="0.82"/>`);
      }

      // 精致迷你小雪人（与右侧积雪堆自然融合，带紫围巾飘尾和微红脸蛋）
      const smx = w - 28;
      if (w > 220) {
        parts.push(`
          <g transform="translate(${smx}, 0)">
            <ellipse cx="0" cy="23.5" rx="8.5" ry="2.6" fill="${isDark ? 'rgba(129,140,248,0.3)' : 'rgba(147,197,253,0.42)'}"/>
            <ellipse cx="0" cy="18.2" rx="6.6" ry="5.5" fill="url(#gp-snow-g)" stroke="${isDark ? '#b4c2f0' : '#a5b4fc'}" stroke-width="0.85"/>
            <circle cx="0" cy="10.2" r="4.7" fill="url(#gp-snow-g)" stroke="${isDark ? '#b4c2f0' : '#a5b4fc'}" stroke-width="0.85"/>
            <path d="M -4.4 13.7 Q 0 16.0 4.4 13.7" fill="none" stroke="#9333ea" stroke-width="2.1" stroke-linecap="round"/>
            <path d="M 2.8 14.3 Q 5.8 16.4 6.6 18.8" fill="none" stroke="#a855f7" stroke-width="1.6" stroke-linecap="round"/>
            <circle cx="-1.6" cy="9.4" r="0.72" fill="#312e81"/>
            <circle cx="1.6" cy="9.4" r="0.72" fill="#312e81"/>
            <circle cx="-2.8" cy="10.6" r="0.7" fill="#f9a8d4" opacity="0.7"/>
            <circle cx="2.8" cy="10.6" r="0.7" fill="#f9a8d4" opacity="0.7"/>
            <polygon points="0,10.2 3.4,11.0 0,11.7" fill="#fb923c"/>
          </g>
        `);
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
  let lastStyledBox = null;
  let nextSeasonDropAt = Date.now() + 700;
  let activeSeasonParticles = 0;
  const MAX_SEASON_PARTICLES = 22;

  function clearBoxSeasonAttr() {
    if (lastStyledBox && lastStyledBox.isConnected) {
      lastStyledBox.removeAttribute('data-gp-season');
    }
    const cur = document.getElementById('antigravity.agentSidePanelInputBox');
    if (cur) cur.removeAttribute('data-gp-season');
    lastStyledBox = null;
  }

  function syncFloor(boxEl, rect, isDark, hide) {
    const season = getActiveSeason();
    if (hide || !season || !rect || !boxEl) {
      floorEl.style.opacity = '0';
      frameEl.style.opacity = '0';
      frameEl.removeAttribute('data-season');
      frameEl.classList.remove('gp-focused');
      clearBoxSeasonAttr();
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

  function burstSparkles(count = 6) {
    const r = actor.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height * 0.28;
    const glyphs = ['✦', '✧', '♪', '♥', '⋆'];
    const colors = ['#a855f7', '#f472b6', '#60a5fa', '#f59e0b', '#c084fc'];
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
    if (min >= 75) return tr.qHigh;
    if (min >= 40) return tr.qMid;
    if (min >= 18) return tr.qLow;
    return tr.qCrit;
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

  function syncSettingsUI() {
    const tr = L();
    const isZh = state.prefs.lang === 'zh';
    actor.title = tr.actorTitle;
    hintEl.textContent = tr.hint;
    bubble.setAttribute('aria-label', tr.dialogAria);
    titleEl.textContent = tr.title;
    settingsBtn.setAttribute('aria-label', tr.settingsAria);
    settingsBtn.title = tr.settingsAria;
    closeBtn.setAttribute('aria-label', tr.closeAria);
    seasonBtn.title = tr.seasonTip;
    setLangLbl.textContent = tr.langLabel;
    setSeasonLbl.textContent = tr.seasonLabel;
    ssAutoBtn.textContent = tr.seasonAuto;
    ssOffBtn.textContent = tr.seasonOff;
    refreshLbl.textContent = tr.refresh;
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
        return `
          <div class="gp-pool">
            <div class="gp-pool-head">
              <span class="gp-pool-tag"><span class="${dotCls}"></span>${escapeHtml(p.label)}</span>
            </div>
            ${renderQuotaRow(tr.fiveHour, p.fiveHour)}
            ${renderQuotaRow(tr.weekly, p.weekly)}
          </div>
        `;
      })
      .join('');
  }

  function requestBridge(cmd) {
    try {
      if (typeof window.__geminiPetBridge === 'function') {
        state.refreshing = true;
        refreshBtn.classList.add('gp-refreshing');
        window.__geminiPetBridge(cmd);
        window.setTimeout(() => {
          state.refreshing = false;
          refreshBtn.classList.remove('gp-refreshing');
        }, 1200);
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
      || /^sit_/.test(name || '');
  }

  function isPeekFrame(name) {
    return Boolean(F.peek) && name === FRAMES.peek;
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
    const x = r.left + r.width * state.pct - PET_W / 2;
    const hasFloor = Boolean(getActiveSeason());
    // 坐姿时双脚自然垂落在聊天栏上沿内侧，裙摆坐在积雪/草坪/落叶边上；趴边 peek 帧下巴与小爪贴齐边框上沿；站/走姿踩在地面上
    const targetSink = isPeekFrame(state.facing)
      ? (hasFloor ? 5 : 2)
      : isSeatedFrame(state.facing)
        ? (hasFloor ? 21 : 19)
        : (hasFloor ? 5 : 3);
    state.curSink += (targetSink - state.curSink) * 0.22;
    const baseTop = r.top - PET_H + state.curSink;
    actor.style.left = `${Math.round(x)}px`;
    actor.style.top = `${Math.round(baseTop)}px`;
    sprite.style.transform = bobY === 0 && tiltDeg === 0 && scaleX === 1 && scaleY === 1
      ? ''
      : `translateY(${bobY.toFixed(1)}px) rotate(${tiltDeg.toFixed(1)}deg) scale(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)})`;
    const shadowScale = Math.max(0.65, 1 + bobY * 0.032);
    shadow.style.bottom = isPeekFrame(state.facing) ? '0px' : (isSeatedFrame(state.facing) ? '15px' : '0px');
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

    const found = findComposer();
    const boxEl = found ? found.el : null;
    const r = found ? found.rect : null;
    state.boxRect = r;
    const hide = !r || hasBlockingModal();
    syncFloor(boxEl, r, isDark, hide);
    actor.style.opacity = hide ? '0' : '1';
    actor.style.pointerEvents = hide ? 'none' : 'auto';
    if (hide) {
      if (state.bubbleOpen) bubble.classList.remove('gp-open');
      rafId = requestAnimationFrame(tick);
      return;
    }
    if (state.bubbleOpen) bubble.classList.add('gp-open');

    // 柔和季节飘落效果（冬天雪花落到顶沿与输入框内融化 / 春天樱花 / 秋天枫叶 / 夏天萤火）
    if (now >= nextSeasonDropAt) {
      const sNow = getActiveSeason();
      nextSeasonDropAt = now + (sNow === 'winter' ? 520 + Math.random() * 440 : 920 + Math.random() * 820);
      spawnSeasonDrop(r, isDark);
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
        const x = r.left + r.width * state.pct - PET_W / 2;
        const restSink = Boolean(getActiveSeason()) ? 21 : 19;
        const baseTop = r.top - PET_H + restSink;
        actor.style.left = `${Math.round(x)}px`;
        actor.style.top = `${Math.round(baseTop + state.dragLiftY)}px`;
        // 保持脸型圆润比例不拉长，只叠加极其轻微的悬空呼吸感
        const breathe = 1 + Math.sin(ts / 260) * 0.012;
        sprite.style.transform = `rotate(${tilt.toFixed(1)}deg) scale(${(1 / Math.sqrt(breathe)).toFixed(3)}, ${breathe.toFixed(3)})`;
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
      const restSink = Boolean(getActiveSeason()) ? 21 : 19;
      const x = r.left + r.width * state.pct - PET_W / 2;
      const baseTop = r.top - PET_H + restSink;
      state.dragTilt *= 0.94;
      const driftSway = Math.sin(ts / 115) * 3.8;

      if (now - state.lastSparkleAt > 110 && state.fallY < -14) {
        state.lastSparkleAt = now;
        spawnParticle('✦', x + PET_W / 2 + (Math.random() * 24 - 12), baseTop + state.fallY + 14, Math.random() > 0.5 ? '#c084fc' : '#f9a8d4', {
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
        setFrame(state.fallFromHigh ? FRAMES.dizzy : FRAMES.sitIdle);
        actor.className = 'gp-anim-land' + (state.bubbleOpen ? ' gp-bubble-open' : '');
        state.mode = 'land';
        state.landUntil = now + 680;
        state.happyUntil = now + (state.fallFromHigh ? 4200 : 0);
        positionActor(0, 0, 1, 1);
        spawnLandingPuff(state.fallFromHigh ? 9 : 6);
      } else {
        setFrame(FRAMES.fall);
        actor.className = 'gp-falling';
        actor.style.left = `${Math.round(x)}px`;
        actor.style.top = `${Math.round(baseTop + state.fallY)}px`;
        // 绝不过度拉长脸型（上限 1.03），搭配轻柔左右摆动像漂浮降落
        const gentle = Math.min(1.03, 1.0 + Math.abs(state.fallVy) / 14000);
        const sqX = 1 / Math.sqrt(gentle);
        sprite.style.transform = `rotate(${(state.dragTilt + driftSway).toFixed(1)}deg) scale(${sqX.toFixed(3)}, ${gentle.toFixed(3)})`;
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

    // 低频检测 AI 是否正在生成回复（约每 450ms 一次）
    if (now - state.lastGenCheckAt > 450) {
      state.lastGenCheckAt = now;
      const wasGen = state.isGenerating;
      state.isGenerating = isComposerGenerating(boxEl);
      if (!wasGen && state.isGenerating) {
        state.lastInteractAt = now;
        if (state.mode === 'sleep') {
          triggerTransientPose('stretch', FRAMES.stretch, 'gp-anim-stretch', 2800);
        }
      } else if (wasGen && !state.isGenerating && !state.bubbleOpen) {
        state.lastInteractAt = now;
        triggerHappy(2800);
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
    ) {
      if (now >= state.happyUntil) {
        state.mode = 'sit';
        setFrame(FRAMES.sitIdle);
        state.nextActionAt = now + (5200 + Math.random() * 4800);
      } else if (state.mode === 'dizzy' && now >= state.nextAmbientAt) {
        state.nextAmbientAt = now + 560;
        const ar = actor.getBoundingClientRect();
        spawnParticle('✦', ar.left + ar.width * (0.28 + Math.random() * 0.44), ar.top + 6, Math.random() > 0.5 ? '#fbbf24' : '#f472b6', {
          dx: Math.random() * 18 - 9,
          dy: -16,
          size: 10,
          dur: 0.72,
        });
      } else if (state.mode === 'shiver' && now >= state.nextAmbientAt) {
        state.nextAmbientAt = now + 950;
        const ar = actor.getBoundingClientRect();
        spawnParticle('·', ar.left + ar.width * 0.52, ar.top + 42, '#bae6fd', {
          dx: 10,
          dy: -14,
          size: 14,
          dur: 0.85,
        });
      }
      positionActor(0, 0, 1, 1);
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
      actor.className = 'gp-anim-think' + (state.bubbleOpen ? ' gp-bubble-open' : '');
      positionActor(0, 0, 1, 1);
    } else if (state.mode === 'walk') {
      const dist = state.targetPct - state.pct;
      const speedPx = 36;
      const speedPct = speedPx / Math.max(240, r.width);
      const step = speedPct * dt;
      if (Math.abs(dist) <= step || !state.prefs.wander || state.bubbleOpen) {
        state.pct = state.bubbleOpen ? state.pct : state.targetPct;
        state.mode = 'sit';
        setFrame(FRAMES.sitIdle);
        // 走一小段后乖巧坐下歇一会儿（常驻坐姿）
        state.nextActionAt = now + (7500 + Math.random() * 6500);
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

        if (now - state.lastSparkleAt > 380) {
          state.lastSparkleAt = now;
          const ar = actor.getBoundingClientRect();
          const sNow = getActiveSeason();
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
    } else {
      // 主常驻状态：乖巧坐着（偶尔眨眼/歪头/伸懒腰/打盹，少量时间起身漫步）
      const idleDur = now - state.lastInteractAt;
      const shouldSleep = !state.bubbleOpen && !isLowQuota && idleDur > 35_000;
      state.mode = shouldSleep ? 'sleep' : 'sit';
      if (shouldSleep) {
        setFrame(FRAMES.sitSleep);
      } else if (isLowQuota) {
        setFrame(FRAMES.sitPout);
      } else {
        setFrame(FRAMES.sitIdle);
      }
      const cls = shouldSleep
        ? 'gp-anim-sleep'
        : isLowQuota
          ? 'gp-anim-low'
          : 'gp-anim-sit';
      actor.className = cls + (state.bubbleOpen ? ' gp-bubble-open' : '');
      positionActor(0, 0, 1, 1);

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
        actor.className = 'gp-anim-think';
      } else if (!reducedMotion && !shouldSleep && !state.bubbleOpen && now >= state.nextActionAt) {
        const roll = Math.random();
        const sNow = getActiveSeason();
        if (sNow === 'winter' && F.shiver && roll < 0.20) {
          // 冬天约 20% 概率抱尾巴轻颤呼白气
          triggerTransientPose('shiver', FRAMES.shiver, 'gp-anim-shiver', 5200);
          state.nextAmbientAt = now + 260;
        } else if (state.prefs.wander && roll < 0.34) {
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
      // 触发柔和飘落 + 弹跳着陆 + 更高概率可爱蚊香眼
      state.fallY = Math.min(-10, state.dragLiftY);
      state.fallFromHigh = state.fallY < -65;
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
    spawnParticle(state.prefs.wander ? L().roam : L().pin, actor.getBoundingClientRect().left + PET_W / 2 - 10, actor.getBoundingClientRect().top - 8, '#7c3aed', {
      dx: 0,
      dy: -22,
      size: 11,
      dur: 0.95,
    });
  };

  const onMouseEnter = () => {
    state.lastInteractAt = Date.now();
    if (state.mode === 'sleep') {
      if (F.stretch) {
        triggerTransientPose('stretch', FRAMES.stretch, 'gp-anim-stretch', 3000);
      } else {
        state.mode = 'sit';
        actor.className = 'gp-anim-hop';
      }
      spawnParticle('✦', actor.getBoundingClientRect().left + PET_W / 2, actor.getBoundingClientRect().top, '#a855f7', { dy: -18, size: 12, dur: 0.8 });
    }
  };

  // 鼠标在头顶来回轻划触发「摸头」动画 + 小爱心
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
          if (state.patFlips >= 3) {
            state.patFlips = 0;
            state.lastInteractAt = now;
            triggerTransientPose('pat', FRAMES.pat, 'gp-anim-pat', 4200);
            spawnParticle('♥', ar.left + ar.width * (0.34 + Math.random() * 0.34), ar.top + 8, '#f472b6', {
              dx: (Math.random() - 0.5) * 16,
              dy: -24,
              size: 13,
              dur: 1.15,
            });
          }
        }
        state.patLastDir = dir;
      }
    }
    state.patLastX = e.clientX;
  };

  const onComposerInput = (e) => {
    const box = document.getElementById('antigravity.agentSidePanelInputBox');
    if (!box || !box.contains(e.target)) return;
    const now = Date.now();
    state.lastInteractAt = now;
    state.typingUntil = now + 4000;
    if (state.mode === 'sleep') {
      triggerTransientPose('stretch', FRAMES.stretch, 'gp-anim-stretch', 2600);
    } else if (!state.dragging && !state.bubbleOpen && (state.mode === 'sit' || state.mode === 'wink' || state.mode === 'peek')) {
      state.mode = 'think';
      state.happyUntil = now + 2200;
      setFrame(FRAMES.think);
      actor.className = 'gp-anim-think';
    }
  };

  const onDocClick = (e) => {
    const box = document.getElementById('antigravity.agentSidePanelInputBox');
    if (box && box.contains(e.target)) {
      const btn = e.target.closest?.('button');
      if (btn) {
        const lbl = `${btn.getAttribute('aria-label') || ''} ${btn.getAttribute('title') || ''}`.toLowerCase();
        if (/\bsend\b|submit|发送/.test(lbl) && !state.dragging) {
          state.lastInteractAt = Date.now();
          triggerTransientPose('nom', FRAMES.nom, 'gp-anim-nom', 4200);
          burstSparkles(4);
        }
      }
    }
    if (!state.bubbleOpen) return;
    if (bubble.contains(e.target) || actor.contains(e.target)) return;
    setBubbleOpen(false);
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape' && state.bubbleOpen) {
      setBubbleOpen(false);
      return;
    }
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
      const box = document.getElementById('antigravity.agentSidePanelInputBox');
      if (box && box.contains(e.target) && !state.dragging) {
        state.typingUntil = 0;
        state.lastInteractAt = Date.now();
        triggerTransientPose('nom', FRAMES.nom, 'gp-anim-nom', 4200);
        burstSparkles(4);
      }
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

  const onToggleSettings = (e) => {
    e.stopPropagation();
    const isOpen = settingsPanel.classList.toggle('is-open');
    settingsBtn.classList.toggle('is-active', isOpen);
    requestAnimationFrame(positionBubble);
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

  actor.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  actor.addEventListener('dblclick', onDoubleClick);
  actor.addEventListener('mouseenter', onMouseEnter);
  actor.addEventListener('mousemove', onActorMouseMove);
  document.addEventListener('input', onComposerInput, true);
  document.addEventListener('click', onDocClick, true);
  window.addEventListener('keydown', onKeyDown, true);
  settingsBtn.addEventListener('click', onToggleSettings);
  langSeg.addEventListener('click', onSelectLang);
  seasonSeg.addEventListener('click', onSelectSeason);
  closeBtn.addEventListener('click', onClose);
  refreshBtn.addEventListener('click', onRefresh);
  wanderBtn.addEventListener('click', onToggleWander);
  seasonBtn.addEventListener('click', onCycleSeason);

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
    const allowed = ['sit', 'wink', 'happy', 'sleep', 'pout', 'wave', 'dangle', 'fall', 'think', 'nom', 'stretch', 'peek', 'shiver', 'pat', 'dizzy'];
    if (!allowed.includes(pose)) return;
    const now = Date.now();
    state.nextActionAt = now + 9000;
    state.lastInteractAt = now;
    if (pose === 'pout') { state.mode = 'sit'; setFrame(FRAMES.sitPout); actor.className = 'gp-anim-low'; return; }
    if (pose === 'sleep') { state.mode = 'sleep'; state.lastInteractAt = 0; setFrame(FRAMES.sitSleep); actor.className = 'gp-anim-sleep'; return; }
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
    state.mode = 'sit'; setFrame(FRAMES.sitIdle); actor.className = 'gp-anim-sit';
  };
  window.__geminiPetSetQuota = (payload) => {
    state.quota = payload;
    state.refreshing = false;
    renderQuota();
    if (state.bubbleOpen) positionBubble();
  };
  window.__geminiPetCleanup = () => {
    cancelAnimationFrame(rafId);
    actor.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    actor.removeEventListener('dblclick', onDoubleClick);
    actor.removeEventListener('mouseenter', onMouseEnter);
    actor.removeEventListener('mousemove', onActorMouseMove);
    document.removeEventListener('input', onComposerInput, true);
    document.removeEventListener('click', onDocClick, true);
    window.removeEventListener('keydown', onKeyDown, true);
    settingsBtn.removeEventListener('click', onToggleSettings);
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
    delete window.__geminiPetHash;
  };

  renderQuota();
  rafId = requestAnimationFrame(tick);
})();
