  let _cachedTodVal = '';
  let _cachedTodAt = 0;
  const _getTodCached = (nowMs) => {
    if (!_cachedTodVal || nowMs - _cachedTodAt > 15_000) {
      _cachedTodAt = nowMs;
      _cachedTodVal = getTodPeriod();
    }
    return _cachedTodVal;
  };
  const _setActorCls = (cls) => {
    _setClass(actor, cls + (state._dimActive ? ' gp-dim-idle' : ''));
  };
  let blurPauseTimerId = 0;
  let winUnfocused = !document.hasFocus();
  const isPausedNow = () => {
    const ecoPref = state.prefs.ecoMode || 'auto';
    return document.hidden || (ecoPref !== 'off' && winUnfocused);
  };
  const syncPauseState = () => {
    const paused = isPausedNow();
    _setDataset(layer, 'paused', paused ? '1' : '0');
    if (paused) state.cursorActiveUntil = 0;
    else wakeTick();
  };
  const scheduleNextTick = (nowMs, hide, isSleep, isPaused = false, isEco = false) => {
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    if (idleTimerId) { window.clearTimeout(idleTimerId); idleTimerId = 0; }
    if (isPaused || document.hidden) {
      // 后台或失焦时使用低频 setTimeout(1Hz) 直接驱动，不唤醒 compositor rAF
      idleTimerId = window.setTimeout(() => { idleTimerId = 0; tick(performance.now()); }, 1000);
      return;
    }
    const isActiveMotion = Boolean(
      !hide && (
        state.dragging
        || state.mode === 'fall'
        || state.mode === 'land'
        || state.mode === 'walk'
        || state.mode === 'send1'
        || state.gameActive
        || state.yarn
        || state.treatActive
        || (state.cursorActiveUntil && nowMs < state.cursorActiveUntil)
      ),
    );
    if (isActiveMotion) {
      rafId = requestAnimationFrame(tick);
      return;
    }
    const delay = hide ? 400 : ((isEco || isSleep || state.prefs.stillMode || reducedMotion) ? 350 : 95);
    idleTimerId = window.setTimeout(() => { idleTimerId = 0; tick(performance.now()); }, delay);
  };
  const wakeTick = () => {
    if (idleTimerId) {
      window.clearTimeout(idleTimerId);
      idleTimerId = 0;
      if (!rafId) rafId = requestAnimationFrame(tick);
    }
  };
  const onWinResize = () => {
    _lastFloorGeomKey = '';
    _lastBubblePosKey = '';
    _cachedComposerAt = 0;
    wakeTick();
  };
  const onWinBlur = () => {
    if (blurPauseTimerId) window.clearTimeout(blurPauseTimerId);
    // 1.2s 宽限期，避免点击系统弹层或瞬间切换焦点导致闪烁
    blurPauseTimerId = window.setTimeout(() => {
      blurPauseTimerId = 0;
      if (!document.hasFocus()) {
        winUnfocused = true;
        syncPauseState();
      }
    }, 1200);
  };
  const onWinFocus = () => {
    if (blurPauseTimerId) { window.clearTimeout(blurPauseTimerId); blurPauseTimerId = 0; }
    winUnfocused = false;
    state.lastActivityAt = Date.now();
    syncPauseState();
  };
  const onVisChange = () => {
    if (document.hidden) {
      if (blurPauseTimerId) { window.clearTimeout(blurPauseTimerId); blurPauseTimerId = 0; }
    } else if (document.hasFocus()) {
      winUnfocused = false;
    }
    syncPauseState();
  };

  function tick(ts) {
    rafId = 0;
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    const now = Date.now();

    const ecoPref = state.prefs.ecoMode || 'auto';
    const isPaused = document.hidden || (ecoPref !== 'off' && winUnfocused);
    const isEco = ecoPref === 'on' || (
      ecoPref === 'auto'
      && !state.isGenerating
      && !state.bubbleOpen
      && !state.menuOpen
      && !state.dragging
      && !state.treatActive
      && !state.gameActive
      && !state.yarn
      && now >= state.typingUntil
      && (now - state.lastActivityAt) > 45_000
    );
    _setDataset(layer, 'paused', isPaused ? '1' : '0');
    _setDataset(layer, 'eco', isEco ? '1' : '0');

    // 跨日重置深夜提示标记
    const tickDay = localDateStr();
    if (state.lateNightDay !== tickDay) {
      state.lateNightDay = tickDay;
      state.lateNightShown = false;
    }

    // 专注番茄钟倒计时（后台/失焦/隐藏时仍按真实墙钟走时）
    if (state.prefs.pomo > 0 && state.pomoRunning) {
      const elapsed = Math.max(0, now - state.pomoLastTickAt);
      state.pomoLastTickAt = now;
      state.pomoRemainMs -= elapsed;
      if (state.pomoRemainMs <= 0) {
        bumpStat('focusMin', state.prefs.pomo);
        state.pomoRemainMs = state.prefs.pomo * 60_000;
        state.pomoRunning = false;
        syncAmbientAudio();
        if (!isPaused) triggerTransientPose('stretch', FRAMES.stretch, 'gp-anim-stretch', 3600);
        if (state.prefs.alerts) {
          showToast(L().toastFocusDone(state.prefs.pomo), 6000);
          playChime();
        }
        syncPomoUI();
      } else if (!isPaused && now - state.pomoUiUpdatedAt >= 900) {
        state.pomoUiUpdatedAt = now;
        syncPomoUI();
      }
    } else {
      state.pomoLastTickAt = now;
    }

    if (isPaused) {
      // 失焦/被遮挡/后台时直接早退：不跑 detectDarkMode / syncFloor / 粒子 / rAF
      // 仅当 AI 正在生成时每秒轻量检测是否完成以便照常响铃提醒
      if (state.isGenerating && state.boxRect) {
        const bEl = findComposer(false)?.el;
        if (bEl && !isComposerGenerating(bEl)) {
          const ck = getActiveConversationKey();
          if (ck === state.activeConvKey && !isWaitingOnAsyncWork(ck)) {
            state.isGenerating = false;
            const durMs = state.genStartedAt ? (now - state.genStartedAt) : 0;
            state.genStartedAt = 0;
            if (durMs >= 15_000) playChime();
            if (durMs >= 25_000 && state.prefs.alerts) showToast(L().toastGenDone, 3200);
            bumpStat('done', 1);
          }
        }
      }
      scheduleNextTick(now, true, true, true, isEco);
      return;
    }

    const isDark = detectDarkMode();
    _setDataset(layer, 'dark', String(isDark));
    _setDataset(layer, 'tod', _getTodCached(now));

    const found = findComposer();
    const boxEl = found ? found.el : null;
    const r = found ? found.rect : null;
    state.boxRect = r;
    const isHiddenPref = state.prefs.hideUntil > now;
    _toggleClass(recallBtn, 'gp-show', isHiddenPref);
    const isMini = Boolean(state.prefs.miniMode && !isHiddenPref && r && !hasBlockingModal());
    if (isMini) {
      const avSrc = F[`${getActiveOutfit()}_sit_idle`] || F.sit_idle || F.idle || '';
      if (avSrc && miniAvatarEl.getAttribute('src') !== avSrc) miniAvatarEl.setAttribute('src', avSrc);
      const mp = getTightestPct(state.quota);
      const lvM = getBondLevel(state.bond.xp);
      const nextMiniTxt = mp != null ? `Lv.${lvM} · ${Math.round(mp)}%` : `Lv.${lvM}`;
      if (miniTxtEl.textContent !== nextMiniTxt) miniTxtEl.textContent = nextMiniTxt;
      _setStyle(miniPillEl, 'left', `${Math.round(r.left + r.width - (miniPillEl.offsetWidth || 88) - 8)}px`);
      _setStyle(miniPillEl, 'top', `${Math.round(r.top - 29)}px`);
    }
    _toggleClass(miniPillEl, 'is-show', isMini);
    const hide = !r || hasBlockingModal() || isHiddenPref || Boolean(state.prefs.miniMode);
    syncFloor(boxEl, r, isDark, hide);
    _setStyle(actor, 'opacity', hide ? '0' : '1');
    _setStyle(actor, 'pointerEvents', hide ? 'none' : 'auto');

    // 轻关怀提醒（喝水 / 远眺 20s，带「喝了！」按钮）
    if (state.prefs.careMin > 0 && !state.prefs.quiet && state.mode !== 'sleep') {
      if (!state.careNextAt) state.careNextAt = now + state.prefs.careMin * 60_000;
      if (now >= state.careNextAt && !hide) {
        state.careNextAt = now + state.prefs.careMin * 60_000;
        state.tourStep = -1;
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

    if (hide) {
      if (state.bubbleOpen) _toggleClass(bubble, 'gp-open', false);
      if (state.menuOpen) closeMenu();
      if (state.gameActive) endStarGame(true);
      clearTreat();
      scheduleNextTick(now, true, false);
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
    if (state.bubbleOpen) _toggleClass(bubble, 'gp-open', true);

    if (!state.lateNightShown && state.prefs.alerts) {
      const hr = new Date().getHours();
      const mn = new Date().getMinutes();
      if ((hr === 23 && mn >= 30) || hr < 4) {
        state.lateNightShown = true;
        showToast(L().toastNight, 5500);
      }
    }

    // 篝火微火星 & 晴夜流星（省电模式/静止时跳过）
    if (!reducedMotion && !isEco && r) {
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

    // 柔和季节飘落 + 可选真实天气粒子（细雨丝/涟漪/晴光/云雾；省电模式跳过）
    if (!isEco) {
      if (now >= nextSeasonDropAt) {
        const sNow = getActiveSeason();
        nextSeasonDropAt = now + (sNow === 'winter' ? 900 + Math.random() * 600 : 1200 + Math.random() * 900);
        spawnSeasonDrop(r, isDark);
      }
      if (state.prefs.weatherEnabled && state.weatherInfo && now >= state.nextWeatherDropAt) {
        state.nextWeatherDropAt = now + (state.weatherInfo.kind === 'rain' ? 280 + Math.random() * 180 : 1600 + Math.random() * 900);
        spawnWeatherDrop(r, isDark);
      }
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
      scheduleNextTick(now, false, false);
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
      scheduleNextTick(now, false, false);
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
      scheduleNextTick(now, false, false);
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
      scheduleNextTick(now, false, false);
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
        if (prevFam !== mInfo.family) {
          // 切换模型池时静默重算额度基准（避免切池误触发满血提醒），并立即刷新右上角角标/气泡/迷你胶囊
          state.prevQuotaMin = getTightestPct(state.quota);
          state.alertedLow20 = false;
          state.alertedLow10 = false;
          if (prevFam) {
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
          }
          renderQuota();
        }
      }
      const convKey = getActiveConversationKey();
      const nowGen = isComposerGenerating(boxEl);
      if (convKey !== state.activeConvKey) {
        // 切换会话时静默同步运行状态，绝不把「切到已完成会话」误报为「任务已完成」
        const isFirstInit = !state.activeConvKey;
        state.activeConvKey = convKey;
        state.isGenerating = nowGen;
        state.genStartedAt = nowGen ? now : 0;
        state.genPendingDoneAt = 0;
        state.genAwaitingAsync = false;
        state.genAwaitingAsyncAt = 0;
        state.userCancelledAt = 0;
        if (!isFirstInit) state.lastErrSig = '';
      } else {
        const wasGen = state.isGenerating;
        state.isGenerating = nowGen;
        if (nowGen) {
          if (!wasGen && !state.genAwaitingAsync) {
            state.lastInteractAt = now;
            state.genStartedAt = now;
            if (state.mode === 'sleep') {
              triggerTransientPose('stretch', FRAMES.stretch, 'gp-anim-stretch', 2800);
            }
          }
          state.genPendingDoneAt = 0;
          state.genAwaitingAsync = false;
          state.genAwaitingAsyncAt = 0;
        } else if (wasGen) {
          const wasCancelled = state.userCancelledAt > 0 && (now - state.userCancelledAt) < 3500;
          if (wasCancelled) {
            state.userCancelledAt = 0;
            state.genStartedAt = 0;
            state.genPendingDoneAt = 0;
            state.genAwaitingAsync = false;
            state.genAwaitingAsyncAt = 0;
            if (!state.bubbleOpen) {
              triggerTransientPose('sit', FRAMES.sitPout, 'gp-anim-low', 2800);
            }
            showToast(L().toastGenStop, 3200);
          } else if (isWaitingOnAsyncWork(convKey)) {
            // 等待子 Agent / 后台任务返回结果时，暂不误报「搞定啦」
            state.genAwaitingAsync = true;
            state.genAwaitingAsyncAt = now;
            state.genPendingDoneAt = 0;
          } else {
            // 2.5s 防抖确认：避免切换子任务/重唤醒瞬间误触发完成提示
            state.genPendingDoneAt = now + 2500;
          }
        } else if (state.genAwaitingAsync) {
          const allowTail = (now - (state.genAwaitingAsyncAt || now)) < 8 * 60_000;
          if (!isWaitingOnAsyncWork(convKey, allowTail)) {
            state.genAwaitingAsync = false;
            state.genAwaitingAsyncAt = 0;
            state.genPendingDoneAt = now + 2500;
          }
        } else if (state.genPendingDoneAt > 0 && now >= state.genPendingDoneAt) {
          if (isWaitingOnAsyncWork(convKey)) {
            state.genAwaitingAsync = true;
            state.genAwaitingAsyncAt = now;
            state.genPendingDoneAt = 0;
          } else {
            const durMs = state.genStartedAt ? (now - state.genStartedAt) : 0;
            state.genStartedAt = 0;
            state.genPendingDoneAt = 0;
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
    }
    // #8 深夜 00:30–04:00 温柔催睡（每晚最多提醒 1 次）
    if (!state.prefs.quiet && !state.isGenerating && !state.bubbleOpen && !hide) {
      const dtNow = new Date(now);
      const mins = dtNow.getHours() * 60 + dtNow.getMinutes();
      const todayStr = localDateStr();
      if (mins >= 30 && mins <= 240 && state.bond.bedtimeHintDay !== todayStr && now - state.lastActivityAt < 10_000 && now - state.lastInteractAt > 20_000) {
        state.bond.bedtimeHintDay = todayStr;
        saveBond(state.bond);
        showToast(L().bedtimeHint, 5200);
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
      _setActorCls('gp-anim-sit' + (state.bubbleOpen ? ' gp-bubble-open' : ''));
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
        _setActorCls((state.isGenerating ? 'gp-anim-think gp-is-gen-think' : 'gp-anim-sit') + (state.bubbleOpen ? ' gp-bubble-open' : ''));
      } else {
        if (now >= state.typingFrameAt) {
          state.typingFrameIdx = (state.typingFrameIdx + 1) % 2;
          state.typingFrameAt = now + 220;
          setFrame(state.typingFrameIdx === 0 ? FRAMES.typing1 : FRAMES.typing2);
        }
        _setActorCls('gp-anim-typing' + (state.bubbleOpen ? ' gp-bubble-open' : ''));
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
      _setActorCls('gp-anim-think' + genCls + (state.bubbleOpen ? ' gp-bubble-open' : ''));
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
        _setActorCls(state.bubbleOpen ? 'gp-bubble-open' : '');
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
      _setActorCls(cls + (state.bubbleOpen ? ' gp-bubble-open' : ''));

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
    state._dimActive = shouldDim;
    _toggleClass(actor, 'gp-dim-idle', shouldDim);
    positionBubble();
    scheduleNextTick(now, false, state.mode === 'sleep', false, isEco);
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
