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
    if (state.boxRect) {
      const r = state.boxRect;
      if (e.clientY > r.top - 260 && e.clientY < r.bottom + 140) {
        state.cursorActiveUntil = Date.now() + 650;
      }
    }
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
    if (now - state.lastTypingPulseAt < 40) return;
    state.lastTypingPulseAt = now;
    const wasSleep = state.mode === 'sleep';
    state.lastInteractAt = now;
    state.lastActivityAt = now;
    if (wasSleep) {
      wakeFromSleep(now, true);
      return;
    }
    state.typingUntil = now + 2600;
    // 打字心流音符律动（10s 内连续输入 ≥12 次，轻飘 ♪/♫）+ #7 纯 CSS 连击里程碑
    if (now - state.typingStreakAt > 6000) {
      state.typingStreak = 0;
      state.typingComboMilestone = 0;
    }
    state.typingStreak += 1;
    state.typingStreakAt = now;
    if (!state.prefs.quiet && !reducedMotion) {
      const hitMs = [30, 80, 150].find((m) => state.typingStreak >= m && state.typingComboMilestone < m);
      if (hitMs) {
        state.typingComboMilestone = hitMs;
        const arC = actor.getBoundingClientRect();
        const fx = document.createElement('div');
        fx.className = 'gp-combo-fx';
        fx.textContent = L().typingCombo(hitMs);
        fx.style.left = `${Math.round(arC.left + arC.width / 2)}px`;
        fx.style.top = `${Math.round(arC.top - 4)}px`;
        layer.appendChild(fx);
        window.setTimeout(() => fx.remove(), 1200);
      }
    }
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
    const box = findComposer()?.el;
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
      syncAmbientAudio();
      return;
    }
    if (e.key === 'Escape') {
      if (state.gameActive) endStarGame(true);
      if (state.yarn) clearYarnBall();
      if (state.menuOpen) { closeMenu(); return; }
      if (wardrobeEl && wardrobeEl.classList.contains('is-open')) { wardrobeEl.classList.remove('is-open'); return; }
      if (state.bubbleOpen && state.activeTab === 'settings' && state.setSub) { setSettingsSub(''); return; }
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

  const onMenuHover = (e) => {
    const br = e.target.closest('.gp-menu-branch');
    if (br && !br.classList.contains('is-open')) {
      openMenuBranch(br);
    } else if (!br && e.target.closest('.gp-menu-item[data-act]')) {
      closeMenuBranches();
    }
  };

  const onMenuClick = (e) => {
    const brBtn = e.target.closest('.gp-branch-btn');
    if (brBtn) {
      e.stopPropagation();
      const br = brBtn.closest('.gp-menu-branch');
      if (br) {
        if (br.classList.contains('is-open')) closeMenuBranches();
        else openMenuBranch(br);
      }
      return;
    }
    const btn = e.target.closest('button[data-act]');
    if (!btn) return;
    e.stopPropagation();
    const act = btn.dataset.act;
    if (act === 'wardrobe') {
      closeMenu();
      setBubbleOpen(true);
      setActiveTab('settings');
      setSettingsSub('appearance');
      renderWardrobe();
      wardrobeEl.classList.add('is-open');
      return;
    }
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
    if (act === 'rps') { openRpsBubble(); return; }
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
      setSettingsSub('');
      return;
    }
    if (act === 'hide') {
      closeMenu();
      state.prefs.hideUntil = Date.now() + 3_600_000;
      savePrefs(state.prefs);
      syncAmbientAudio();
    }
  };

  const onRecall = (e) => {
    e.stopPropagation();
    state.prefs.hideUntil = 0;
    savePrefs(state.prefs);
    syncAmbientAudio();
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
    const ok = !v || isValidMmDd(v);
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
  window.addEventListener('pointercancel', onPointerUp);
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
  const openRpsBubble = () => {
    closeMenu();
    if (state.bubbleOpen) setBubbleOpen(false);
    state.tourStep = -1;
    const tr = L();
    toastEl.classList.remove('gp-is-fortune');
    toastEl.innerHTML = `<span>${escapeHtml(tr.rpsPrompt)}</span><span class="gp-rps-row"><button type="button" class="gp-rps-btn" data-rps="0">✊</button><button type="button" class="gp-rps-btn" data-rps="1">✋</button><button type="button" class="gp-rps-btn" data-rps="2">✌</button></span>`;
    toastEl.classList.add('gp-show');
    positionToast();
    requestAnimationFrame(positionToast);
    window.clearTimeout(state.toastTimer);
    state.toastTimer = window.setTimeout(hideToast, 12_000);
    toastEl.querySelectorAll('.gp-rps-btn').forEach((btn) => {
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const you = Number(btn.dataset.rps) || 0;
        const pet = Math.floor(Math.random() * 3);
        const icons = ['✊', '✋', '✌'];
        const pair = `${icons[you]} vs ${icons[pet]}`;
        if (you === pet) {
          state.mode = 'wink'; state.happyUntil = Date.now() + 2600; setFrame(FRAMES.sitBlink);
          showToast(L().rpsDraw(pair), 3400, true);
          playSfx('pat');
        } else if ((you === 0 && pet === 2) || (you === 1 && pet === 0) || (you === 2 && pet === 1)) {
          state.rpsStreak = (state.rpsStreak || 0) + 1;
          addBondXp('rps', state.rpsStreak >= 3 ? 3 : 1);
          triggerTransientPose('sit', FRAMES.sitPout, 'gp-anim-low', 2800);
          if (state.rpsStreak >= 3) burstSparkles(10);
          showToast(L().rpsWin(pair, state.rpsStreak), 3600, true);
          playSfx('star');
        } else {
          state.rpsStreak = 0;
          triggerHappy(2800);
          showToast(L().rpsLose(pair), 3400, true);
          playSfx('fortune');
        }
      });
    });
  };
  const onBackupExport = (e) => {
    e.stopPropagation();
    const dump = {
      version: 1,
      exportedAt: new Date().toISOString(),
      prefs: state.prefs,
      lang: state.prefs.lang || 'en',
      bond: state.bond,
      memo: state.memos,
      stats: state.todayStats,
      qhist: state.qHist,
      quotes: customQuotes || null,
    };
    const blob = new Blob([JSON.stringify(dump, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `gemini-pet-backup-${localDateStr()}.json`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    showToast(L().backupSaved, 2600, true);
  };
  const onBackupImportClick = (e) => {
    e.stopPropagation();
    bakFileEl.value = '';
    bakFileEl.click();
  };
  const onBackupFileChange = () => {
    const f = bakFileEl.files && bakFileEl.files[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const obj = JSON.parse(String(reader.result || ''));
        if (!obj || typeof obj !== 'object' || Array.isArray(obj)) throw new Error('bad');
        const patch = {};
        if (obj.prefs && typeof obj.prefs === 'object') {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(obj.prefs));
          patch.prefs = obj.prefs;
          state.prefs = loadPrefs();
        }
        if (obj.lang === 'zh' || obj.lang === 'en') {
          localStorage.setItem(LANG_STORAGE_KEY, obj.lang);
          state.prefs.lang = obj.lang;
          patch.lang = obj.lang;
        }
        if (obj.bond && typeof obj.bond === 'object') {
          localStorage.setItem(BOND_STORAGE_KEY, JSON.stringify(obj.bond));
          state.bond = loadBond();
          patch.bond = state.bond;
          patch._forceBond = true;
        }
        if (Array.isArray(obj.memo)) {
          const mm = obj.memo.slice(0, 3);
          localStorage.setItem(MEMO_STORAGE_KEY, JSON.stringify(mm));
          state.memos = loadMemos();
          patch.memo = state.memos;
        }
        if (obj.stats && typeof obj.stats === 'object') {
          localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(obj.stats));
          state.todayStats = loadTodayStats();
          patch.stats = state.todayStats;
        }
        if (obj.qhist && typeof obj.qhist === 'object') {
          localStorage.setItem(QHIST_STORAGE_KEY, JSON.stringify(obj.qhist));
          state.qHist = loadQHist();
          patch.qhist = state.qHist;
        }
        if (obj.quotes && typeof obj.quotes === 'object') {
          localStorage.setItem(QUOTES_STORAGE_KEY, JSON.stringify(obj.quotes));
          customQuotes = obj.quotes;
          patch.quotes = obj.quotes;
        }
        if (!Object.keys(patch).length) throw new Error('empty');
        // 清空待落盘队列，防止旧的防抖写入在恢复后覆盖新存档
        if (_diskFlushTimer) {
          window.clearTimeout(_diskFlushTimer);
          _diskFlushTimer = 0;
        }
        _diskPatch = {};
        try {
          if (typeof window.__geminiPetBridge === 'function') window.__geminiPetBridge(`saveState:${JSON.stringify(patch)}`);
        } catch (_) {}
        purgeSeasonParticles();
        resetPomoTimer(false);
        ensurePackLoaded(getActiveOutfit());
        setFrame(state.facing);
        syncAmbientAudio();
        if (state.prefs.weatherEnabled && state.prefs.weatherCity) requestBridge(`weather:${state.prefs.weatherCity}`);
        applyActorSize();
        syncSettingsUI();
        renderQuota();
        renderBondDrawer();
        renderStatsCard();
        renderMemos();
        showToast(L().backupRestored, 3000, true);
      } catch (_) {
        showToast(L().backupInvalid, 2800, true);
      }
    };
    reader.readAsText(f);
  };
  const onWarnClick = (e) => {
    const btn = e.target.closest('button[data-val]');
    if (!btn) return;
    e.stopPropagation();
    state.prefs.warnPct = Number(btn.dataset.val) || 20;
    state.alertedLow20 = false;
    state.alertedLow10 = false;
    savePrefs(state.prefs);
    syncSettingsUI();
  };
  warnSeg.addEventListener('click', onWarnClick);
  const onThemeDotClick = (e) => {
    const btn = e.target.closest('button[data-theme]');
    if (!btn) return;
    e.stopPropagation();
    state.prefs.uiTheme = btn.dataset.theme || 'lilac';
    savePrefs(state.prefs);
    syncSettingsUI();
  };
  const onWardrobeOpen = (e) => {
    e.stopPropagation();
    renderWardrobe();
    wardrobeEl.classList.add('is-open');
  };
  const onWardrobeClose = (e) => {
    if (e) e.stopPropagation();
    wardrobeEl.classList.remove('is-open');
  };
  const onWardrobePick = (e) => {
    const card = e.target.closest('button[data-wd-outfit]');
    if (!card) return;
    e.stopPropagation();
    const k = card.dataset.wdOutfit;
    state.prefs.outfit = k;
    if (k !== 'auto') state.prefs.randomDaily = false;
    savePrefs(state.prefs);
    if (k !== 'default') ensurePackLoaded(k);
    recordOutfitSeen(k);
    setFrame(state.facing);
    syncSettingsUI();
    renderWardrobe();
  };
  const onWardrobeDaily = (e) => {
    e.stopPropagation();
    state.prefs.randomDaily = Boolean(wdDailyChk.checked);
    if (state.prefs.randomDaily) state.prefs.outfit = 'auto';
    savePrefs(state.prefs);
    const activeO = getActiveOutfit();
    ensurePackLoaded(activeO);
    setFrame(FRAMES.sitIdle);
    syncSettingsUI();
    renderWardrobe();
  };
  const onWdImpClick = (e) => {
    e.stopPropagation();
    packFileEl.value = '';
    packFileEl.click();
  };
  const onPackFileChange = () => {
    const f = packFileEl.files && packFileEl.files[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        if (typeof window.__geminiPetBridge === 'function') {
          window.__geminiPetBridge(`importPack:${String(reader.result || '')}`);
        }
      } catch (_) {
        showToast(L().packImportFail('err'), 3200, true);
      }
    };
    reader.readAsText(f);
  };
  window.__geminiPetOnPackImported = (res) => {
    if (res && res.ok) {
      loadedPacks.delete(res.id);
      if (getActiveOutfit() === res.id || wardrobeEl.classList.contains('is-open')) ensurePackLoaded(res.id);
      showToast(L().packImported(res.id), 3600, true);
      if (wardrobeEl.classList.contains('is-open')) renderWardrobe();
    } else {
      showToast(L().packImportFail(res?.err || 'invalid'), 3600, true);
    }
  };
  const onHubClick = (e) => {
    const btn = e.target.closest('button[data-open-sub]');
    if (!btn) return;
    e.stopPropagation();
    setSettingsSub(btn.dataset.openSub);
  };
  const onSubBack = (e) => {
    e.stopPropagation();
    setSettingsSub('');
  };
  setHubEl.addEventListener('click', onHubClick);
  setBackBtn.addEventListener('click', onSubBack);
  menuEl.addEventListener('mouseover', onMenuHover);
  themeDotsEl.addEventListener('click', onThemeDotClick);
  wardrobeBtn.addEventListener('click', onWardrobeOpen);
  wdCloseBtn.addEventListener('click', onWardrobeClose);
  wdGridEl.addEventListener('click', onWardrobePick);
  wdDailyChk.addEventListener('change', onWardrobeDaily);
  wdImpBtn.addEventListener('click', onWdImpClick);
  packFileEl.addEventListener('change', onPackFileChange);
  bakExpBtn.addEventListener('click', onBackupExport);
  bakImpBtn.addEventListener('click', onBackupImportClick);
  bakFileEl.addEventListener('change', onBackupFileChange);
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
  const onEcoClick = (e) => {
    const btn = e.target.closest('button[data-eco]');
    if (!btn) return;
    e.stopPropagation();
    const v = btn.dataset.eco;
    if (!['off', 'auto', 'on'].includes(v)) return;
    state.prefs.ecoMode = v;
    savePrefs(state.prefs);
    syncPauseState();
    syncSettingsUI();
  };
  ecoSeg.addEventListener('click', onEcoClick);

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
    packManifestReady = true;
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
    if (wardrobeEl && wardrobeEl.classList.contains('is-open')) renderWardrobe();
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
  window.__geminiPetApplyState = (patch) => {
    if (!patch || typeof patch !== 'object') return;
    try {
      const prevPomo = state.prefs.pomo;
      if (patch.prefs && typeof patch.prefs === 'object') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(patch.prefs));
        state.prefs = loadPrefs();
      }
      if (patch.lang === 'zh' || patch.lang === 'en') {
        localStorage.setItem(LANG_STORAGE_KEY, patch.lang);
        state.prefs.lang = patch.lang;
      }
      if (patch.bond && typeof patch.bond === 'object') {
        const mergedBond = patch._forceBond ? patch.bond : mergeBondObjects(state.bond, patch.bond);
        localStorage.setItem(BOND_STORAGE_KEY, JSON.stringify(mergedBond));
        state.bond = loadBond();
      }
      if (Array.isArray(patch.memo)) {
        localStorage.setItem(MEMO_STORAGE_KEY, JSON.stringify(patch.memo.slice(0, 3)));
        state.memos = loadMemos();
      }
      if (patch.stats && typeof patch.stats === 'object') {
        localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(patch.stats));
        state.todayStats = loadTodayStats();
      }
      if (patch.qhist && typeof patch.qhist === 'object') {
        const mergedQ = patch._forceBond ? patch.qhist : mergeQHistObjects(state.qHist, patch.qhist);
        localStorage.setItem(QHIST_STORAGE_KEY, JSON.stringify(mergedQ));
        state.qHist = loadQHist();
      }
      if (patch.quotes && typeof patch.quotes === 'object') {
        localStorage.setItem(QUOTES_STORAGE_KEY, JSON.stringify(patch.quotes));
        customQuotes = patch.quotes;
      }
      if (state.prefs.pomo !== prevPomo) resetPomoTimer(false);
      ensurePackLoaded(getActiveOutfit());
      setFrame(state.facing);
      syncAmbientAudio();
      applyActorSize();
      syncSettingsUI();
      renderQuota();
      renderStatsCard();
      renderMemos();
    } catch (_) {}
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
      const warnThreshold = Number(state.prefs.warnPct || 20);
      const critThreshold = Math.max(5, Math.round(warnThreshold / 2));
      if (state.prefs.alerts && prev != null) {
        if (prev < 60 && min >= 95) {
          state.alertedLow20 = false;
          state.alertedLow10 = false;
          showToast(L().toastReset, 5000);
          playChime();
          burstSparkles(8);
        } else if (min < critThreshold && !state.alertedLow10) {
          state.alertedLow10 = true;
          state.alertedLow20 = true;
          showToast(L().toastCritPct(critThreshold), 5200);
        } else if (min < warnThreshold && !state.alertedLow20) {
          state.alertedLow20 = true;
          showToast(L().toastLowPct(warnThreshold), 4800);
        }
      }
      if (min >= warnThreshold + 5) { state.alertedLow20 = false; state.alertedLow10 = false; }
      state.prevQuotaMin = min;
    }
    renderQuota();
    if (state.bubbleOpen) positionBubble();
  };
  window.__geminiPetCleanup = () => {
    cancelAnimationFrame(rafId);
    if (idleTimerId) { window.clearTimeout(idleTimerId); idleTimerId = 0; }
    if (blurPauseTimerId) { window.clearTimeout(blurPauseTimerId); blurPauseTimerId = 0; }
    window.removeEventListener('resize', onWinResize);
    window.removeEventListener('blur', onWinBlur);
    window.removeEventListener('focus', onWinFocus);
    document.removeEventListener('visibilitychange', onVisChange);
    window.clearTimeout(state.toastTimer);
    if (state.gameActive) endStarGame(true);
    clearYarnBall();
    actor.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('pointercancel', onPointerUp);
    actor.removeEventListener('dblclick', onDoubleClick);
    actor.removeEventListener('mouseenter', onMouseEnter);
    actor.removeEventListener('mouseleave', onMouseLeave);
    actor.removeEventListener('mousemove', onActorMouseMove);
    actor.removeEventListener('contextmenu', onContextMenu);
    stopAmbient(true);
    flushDiskState();
    window.removeEventListener('beforeunload', flushDiskState);
    miniPillEl.removeEventListener('click', onMiniExpand);
    miniBtn.removeEventListener('click', onMiniBtnClick);
    window.removeEventListener('pointermove', onTrailPointerMove);
    unbindTrail();
    ecoSeg.removeEventListener('click', onEcoClick);
    toyEl.removeEventListener('pointerdown', onToyPointerDown);
    toyEl.removeEventListener('pointermove', onToyPointerMove);
    toyEl.removeEventListener('pointerup', onToyPointerUp);
    toyEl.removeEventListener('pointercancel', onToyPointerUp);
    careSeg.removeEventListener('click', onCareClick);
    personaSeg.removeEventListener('click', onPersonaClick);
    warnSeg.removeEventListener('click', onWarnClick);
    setHubEl.removeEventListener('click', onHubClick);
    setBackBtn.removeEventListener('click', onSubBack);
    menuEl.removeEventListener('mouseover', onMenuHover);
    themeDotsEl.removeEventListener('click', onThemeDotClick);
    wardrobeBtn.removeEventListener('click', onWardrobeOpen);
    wdCloseBtn.removeEventListener('click', onWardrobeClose);
    wdGridEl.removeEventListener('click', onWardrobePick);
    wdDailyChk.removeEventListener('change', onWardrobeDaily);
    wdImpBtn.removeEventListener('click', onWdImpClick);
    packFileEl.removeEventListener('change', onPackFileChange);
    delete window.__geminiPetOnPackImported;
    bakExpBtn.removeEventListener('click', onBackupExport);
    bakImpBtn.removeEventListener('click', onBackupImportClick);
    bakFileEl.removeEventListener('change', onBackupFileChange);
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
    delete window.__geminiPetApplyState;
    delete window.__geminiPetHash;
  };

  window.addEventListener('beforeunload', flushDiskState);
  window.addEventListener('resize', onWinResize, { passive: true });
  window.addEventListener('blur', onWinBlur);
  window.addEventListener('focus', onWinFocus);
  document.addEventListener('visibilitychange', onVisChange);
  syncPauseState();
  if (!_diskHadData || !_diskHadBond || _bondNeedsDiskSave) {
    // 仅当本地确实存在有意义的历史数据时才迁移落盘，绝不用空白初始 bond 覆盖磁盘
    try {
      if (!_diskHadData) {
        queueDiskSave('prefs', state.prefs);
        queueDiskSave('lang', state.prefs.lang || 'en');
        queueDiskSave('stats', state.todayStats);
        queueDiskSave('memo', state.memos);
        queueDiskSave('qhist', state.qHist);
        if (customQuotes) queueDiskSave('quotes', customQuotes);
      }
      if (state.bond && (_bondNeedsDiskSave || (state.bond.xp || 0) > 0 || (state.bond.totalSent || 0) > 0 || (state.bond.totalDone || 0) > 0)) {
        _bondNeedsDiskSave = false;
        queueDiskSave('bond', state.bond);
      }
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
    if (!celebrated && !state.prefs.onboarded) {
      showTourStep(0);
    } else if (!celebrated && window.__geminiPetPrevDayStats && state.bond.morningRecapDay !== localDateStr()) {
      state.bond.morningRecapDay = localDateStr();
      saveBond(state.bond);
      showToast(L().morningRecap(window.__geminiPetPrevDayStats), 6800);
      delete window.__geminiPetPrevDayStats;
    }
  }, 2400);
  rafId = requestAnimationFrame(tick);
})();
