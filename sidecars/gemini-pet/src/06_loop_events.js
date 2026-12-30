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

