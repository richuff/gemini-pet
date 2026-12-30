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

  function setSettingsSub(sub) {
    const valid = ['appearance', 'companion', 'focus', 'audio', 'system'].includes(sub) ? sub : '';
    state.setSub = valid;
    if (setHubEl) setHubEl.classList.toggle('is-hidden', Boolean(valid));
    if (subHeadEl) subHeadEl.style.display = valid ? 'flex' : 'none';
    const tr = L();
    const titleMap = {
      appearance: tr.hubAppearance,
      companion: tr.hubCompanion,
      focus: tr.hubFocus,
      audio: tr.hubAudio,
      system: tr.hubSystem,
    };
    if (subTitleEl) subTitleEl.textContent = valid ? (titleMap[valid] || '') : '';
    settingsPanel.querySelectorAll('.gp-set-sub').forEach((el) => {
      el.classList.toggle('is-active', el.dataset.sub === valid);
    });
    settingsPanel.scrollTop = 0;
    positionBubble();
    requestAnimationFrame(positionBubble);
  }

  function setActiveTab(tab) {
    const valid = tab === 'notes' || tab === 'bond' || tab === 'settings' ? tab : 'quota';
    state.activeTab = valid;
    if (wardrobeEl) wardrobeEl.classList.remove('is-open');
    tabsEl.querySelectorAll('.gp-tab').forEach((b) => b.classList.toggle('is-active', b.dataset.tab === valid));
    paneQuota.classList.toggle('is-active', valid === 'quota');
    paneNotes.classList.toggle('is-active', valid === 'notes');
    paneBond.classList.toggle('is-active', valid === 'bond');
    paneSettings.classList.toggle('is-active', valid === 'settings');
    if (valid === 'settings') setSettingsSub('');
    if (valid === 'bond') renderBondDrawer();
    if (valid === 'notes') {
      dailyWrapEl.innerHTML = buildDailyBarHtml(state.qHist, state.prefs.lang === 'zh');
      renderStatsCard();
      renderMemos();
    }
    positionBubble();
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

  function getOutfitLabel(k, isZh) {
    const map = isZh ? OUTFIT_SHORT_NAMES.zh : OUTFIT_SHORT_NAMES.en;
    if (map[k]) return map[k];
    const meta = CUSTOM_PACK_META[k];
    if (meta) return (isZh ? meta.nameZh : meta.name) || k;
    return k;
  }

  function rebuildOutfitSeg() {
    const prev = outfitSeg.querySelectorAll('button[data-outfit]');
    const existing = new Set(Array.from(prev).map((b) => b.dataset.outfit));
    const isZh = state.prefs.lang === 'zh';
    for (const k of OUTFIT_ORDER) {
      if (existing.has(k)) continue;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.outfit = k;
      btn.textContent = getOutfitLabel(k, isZh);
      const meta = CUSTOM_PACK_META[k];
      if (meta) btn.title = isZh ? meta.nameZh : meta.name;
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
    sgAppearance.textContent = tr.hubAppearance;
    sgCompanion.textContent = tr.hubCompanion;
    if (sgFocus) sgFocus.textContent = tr.hubFocus;
    if (sgAudio) sgAudio.textContent = tr.hubAudio;
    sgSystem.textContent = tr.hubSystem;
    if (hsAppearance) hsAppearance.textContent = tr.hubAppearanceSub;
    if (hsCompanion) hsCompanion.textContent = tr.hubCompanionSub;
    if (hsFocus) hsFocus.textContent = tr.hubFocusSub;
    if (hsAudio) hsAudio.textContent = tr.hubAudioSub;
    if (hsSystem) hsSystem.textContent = tr.hubSystemSub;
    if (setBackTxt) setBackTxt.textContent = tr.setBack;
    if (setThemeLbl) setThemeLbl.textContent = tr.themeLabel;
    if (state.setSub && subTitleEl) {
      const tMap = { appearance: tr.hubAppearance, companion: tr.hubCompanion, focus: tr.hubFocus, audio: tr.hubAudio, system: tr.hubSystem };
      subTitleEl.textContent = tMap[state.setSub] || '';
    }
    const themeNm = tr.themeNames?.[state.prefs.uiTheme || 'lilac'] || 'Lilac';
    const outfitNm = getOutfitLabel(state.prefs.outfit === 'auto' ? getActiveOutfit() : (state.prefs.outfit || 'default'), isZh);
    if (hvAppearance) hvAppearance.textContent = `${themeNm} · ${outfitNm}`;
    const personaMap = { default: tr.personaDefault, tsundere: tr.personaTsundere, sweet: tr.personaSweet, snarky: tr.personaSnarky };
    const weatherSum = state.prefs.weatherEnabled && state.prefs.weatherCity ? state.prefs.weatherCity : (personaMap[state.prefs.persona] || tr.personaDefault);
    if (hvCompanion) hvCompanion.textContent = state.prefs.quiet ? `${weatherSum} · ${tr.quietLabel}` : weatherSum;
    if (hvFocus) hvFocus.textContent = `${state.prefs.pomo ? `${state.prefs.pomo}m` : tr.off} · ${state.prefs.warnPct || 20}%`;
    const ambMap = { off: tr.ambOff, auto: tr.ambAuto, rain: tr.ambRain, hearth: tr.ambHearth, purr: tr.ambPurr };
    if (hvAudio) hvAudio.textContent = ambMap[state.prefs.ambient || 'off'] || tr.off;
    if (hvSystem) hvSystem.textContent = isZh ? '中文' : 'EN';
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
    if (document.activeElement !== bdayInputEl) {
      bdayInputEl.value = state.prefs.birthday || '';
      bdayInputEl.classList.remove('is-invalid');
    }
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
    mToy.textContent = tr.menuToy;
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
    layer.dataset.uiTheme = state.prefs.uiTheme || 'lilac';
    if (themeDotsEl) {
      themeDotsEl.querySelectorAll('.gp-theme-dot').forEach((d) => {
        const k = d.dataset.theme;
        d.classList.toggle('on', k === (state.prefs.uiTheme || 'lilac'));
        d.title = tr.themeNames?.[k] || k;
      });
    }
    if (wardrobeBtn) wardrobeBtn.title = tr.wardrobeBtn;
    if (wardrobeBtnTxt) wardrobeBtnTxt.textContent = tr.wardrobeBtn;
    rebuildOutfitSeg();
    const sNames = isZh ? SEASON_SHORT_NAMES.zh : SEASON_SHORT_NAMES.en;
    seasonSeg.querySelectorAll('button[data-season]').forEach((b) => {
      const sk = b.dataset.season;
      if (sNames[sk]) b.textContent = sNames[sk];
    });
    feedBtn.title = tr.menuFeed;
    feedLbl.textContent = tr.feedBtn;
    msPlay.textContent = tr.menuBranchPlay;
    msQuick.textContent = tr.menuBranchQuick;
    if (msLook) msLook.textContent = tr.menuBranchLook;
    if (mWardrobe) mWardrobe.textContent = tr.menuWardrobe;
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
    setEcoLbl.textContent = tr.ecoLabel;
    ecoOffBtn.textContent = tr.ecoOff;
    ecoAutoBtn.textContent = tr.ecoAuto;
    ecoOnBtn.textContent = tr.ecoOn;
    const ecoCur = state.prefs.ecoMode || 'auto';
    ecoSeg.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.eco === ecoCur));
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
    mRps.textContent = tr.menuRps;
    setWarnLbl.textContent = tr.warnLabel;
    warnSeg.querySelectorAll('button').forEach((b) => b.classList.toggle('on', Number(b.dataset.val) === Number(state.prefs.warnPct || 20)));
    syncHeaderCountdown();
    setBackupLbl.textContent = tr.backupLabel;
    bakExpBtn.textContent = tr.backupExp;
    bakImpBtn.textContent = tr.backupImp;
    mFortune.textContent = tr.menuFortune;
    mWander.textContent = tr.menuMotion;
    mWanderV.textContent = state.prefs.wander ? tr.roaming : tr.pinned;
    mPose.textContent = tr.menuPose;
    mPomo.textContent = tr.menuPomo;
    mPomoV.textContent = state.prefs.pomo ? tr.pomoMin(state.prefs.pomo) : tr.off;
    mSeason.textContent = tr.seasonLabel;
    const sPref = state.prefs.season;
    mSeasonV.textContent = sPref === 'off' ? tr.seasonOff : sPref === 'auto' ? tr.seasonAuto : (isZh ? (SEASON_META[sPref]?.short || sPref) : (SEASON_META[sPref]?.shortEn || sPref));
    mOutfit.textContent = tr.outfitLabel;
    const oPref = state.prefs.outfit || 'auto';
    mOutfitV.textContent = oPref === 'auto' ? tr.seasonAuto : getOutfitLabel(oPref, isZh);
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
      b.textContent = getOutfitLabel(k, isZh);
      const meta = CUSTOM_PACK_META[k];
      if (meta) b.title = isZh ? meta.nameZh : meta.name;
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
        // 优先盯真正卡脖子的窗口（例如周额度 5% < 5h 74.7% 时，绝不能拿 5h 曲线虚报「还能用 7h」）
        const isWeeklyBottleneck = wkp != null && (h5p == null || wkp < h5p);
        const targetWin = isWeeklyBottleneck ? p.weekly : (p.fiveHour || p.weekly);
        const winPct = getWinPct(targetWin);
        const rawPts = isWeeklyBottleneck ? (state.qHist[`${p.id}_wk`] || []) : (state.qHist[p.id] || []);
        const sparkPts = rawPts.length ? rawPts : (winPct != null ? [{ t: Date.now(), p: winPct }] : []);
        const bellBtn = !collapsed && ((winPct != null && winPct < 85 && !is3p) || (winPct != null && winPct < 85 && isActivePool))
          ? `<button type="button" class="gp-bell-btn${state.prefs.resetBell ? ' is-on' : ''}" data-gp-bell="1">🔔 ${escapeHtml(state.prefs.resetBell ? tr.bellOn : tr.bellOff)}</button>`
          : '';
        const spark = buildSparklineSvg(sparkPts, is3p);
        const eta = estimateBurnEta(rawPts, targetWin, isWeeklyBottleneck);
        let etaHtml;
        if (eta) {
          const etaTxt = isWeeklyBottleneck
            ? (eta.warn ? tr.etaWkWarn(fmtEtaShort(eta.etaMs)) : tr.etaWkLeft(fmtEtaShort(eta.etaMs)))
            : (eta.warn ? tr.etaWarn(fmtEtaShort(eta.etaMs)) : tr.etaLeft(fmtEtaShort(eta.etaMs)));
          etaHtml = `<span class="gp-eta${eta.warn ? ' is-warn' : ''}">${escapeHtml(etaTxt)}</span>`;
        } else if (isWeeklyBottleneck && wkp != null && wkp <= 20) {
          etaHtml = `<span class="gp-eta is-warn">${escapeHtml(tr.etaWkLow(Math.round(wkp * 10) / 10))}</span>`;
        } else {
          etaHtml = `<span class="gp-eta" style="opacity:0.72">${escapeHtml(rawPts.length >= 2 ? tr.trendSteady : tr.trendTrack)}</span>`;
        }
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
    if (document.activeElement?.id !== 'gp-memo-input') renderMemos();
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
    syncAmbientAudio();
    pomoResetBtn.title = tr.pomoReset;
    pomoOffBtn.title = tr.pomoOffAria;
    mPomoV.textContent = state.pomoRunning ? formatted : tr.pomoMin(mins);
  }

  function isComposerGenerating(boxEl) {
    if (!boxEl) return false;
    const stopBtn = boxEl.querySelector('.agy-stop-button, [data-testid="input-cancel-button"], [data-tooltip-id="input-send-button-cancel-tooltip"], button[aria-label*="Cancel" i], button[aria-label*="Stop" i]');
    if (stopBtn) {
      const rect = stopBtn.getBoundingClientRect();
      if (rect.width > 12 && rect.height > 12) return true;
    }
    const permBtn = boxEl.querySelector('[data-testid="permissions-selector-trigger"]');
    if (permBtn && /while the agent is running/i.test(permBtn.getAttribute('aria-label') || '')) return true;
    return false;
  }

  function getActiveConversationKey() {
    const m = /^\/c\/([a-z0-9-]+)/i.exec(location.pathname || '');
    if (m) return `c:${m[1]}`;
    const sel = document.querySelector('[data-testid="conversation-row-sidebar"][data-selected="true"]');
    if (sel) {
      const cid = sel.getAttribute('data-cascade-id') || '';
      if (cid) return `r:${cid}`;
    }
    return `t:${(document.title || '').slice(0, 80)}`;
  }

  function isWaitingOnAsyncWork(convKey, allowTailRegex = true) {
    // 0. 精准检查当前会话 UUID 在侧边栏自身的运行转圈（绝不误读其他会话！）
    const cid = convKey && /^[cr]:([a-z0-9-]+)$/i.exec(convKey)?.[1];
    if (cid) {
      const ownRow = document.querySelector(`[data-testid="conversation-row-sidebar"][data-cascade-id="${cid}"]`);
      if (ownRow) {
        const ownSp = ownRow.querySelector('[data-testid="status-loading-spinner"]');
        if (ownSp) {
          const r = ownSp.getBoundingClientRect();
          if (r.width > 0 && r.height > 0) return true;
        }
      }
    }
    // 1. 当前会话内有仍在转圈的子 Agent 或后台任务行
    const asyncSpinners = document.querySelectorAll(
      '[data-testid="subagent-node"] [data-testid="status-loading-spinner"], [data-testid="background-task-row"] [data-testid="status-loading-spinner"]'
    );
    for (const sp of asyncSpinners) {
      const r = sp.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) return true;
    }
    // 2. 子 Agent/后台栏被折叠时，兜底检测最近一条回复末尾是否处于「等待结果」过渡态（带 8 分钟超时防永久阻塞）
    if (allowTailRegex) {
      const responses = document.querySelectorAll('[data-testid="agent-response"]');
      if (responses.length) {
        const last = responses[responses.length - 1];
        const txt = (last.textContent || '').trim();
        const tail = txt.slice(-140);
        if (/(正在?等待.{0,24}(子\s*agent|后台|任务|结果|完成|返回)|等待.{0,12}(唤醒|通知)|等.{0,12}(子\s*agent|结果|任务)(返回|完成|回来)|waiting\s+for\s+(the\s+)?(subagent|background|task|result|reply|agent)|running\s+in\s+(the\s+)?background|马上完成后|完成后.{0,8}(继续|汇报|通知|更新|收尾)|请稍候.{0,10}(结果|完成))/i.test(tail)) {
          return true;
        }
      }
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
    _setStyle(actor, 'left', `${Math.round(x)}px`);
    _setStyle(actor, 'top', `${Math.round(baseTop)}px`);
    const nextRigTf = bobY === 0 && tiltDeg === 0 && scaleX === 1 && scaleY === 1
      ? ''
      : `translateY(${bobY.toFixed(1)}px) rotate(${tiltDeg.toFixed(1)}deg) scale(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)})`;
    _setStyle(rig, 'transform', nextRigTf);
    const shadowScale = Math.max(0.65, 1 + bobY * 0.032);
    _setStyle(shadow, 'bottom', isPeekFrame(state.facing) ? '0px' : (isSeatedFrame(state.facing) ? `${Math.round(15 * sc)}px` : '0px'));
    _setStyle(shadow, 'transform', `translateX(-50%) scaleX(${shadowScale.toFixed(2)})`);
    _setStyle(shadow, 'opacity', `${Math.max(0.28, (isSeatedFrame(state.facing) ? 0.65 : 1) + bobY * 0.05).toFixed(2)}`);
  }

  let _lastBubblePosKey = '';
  function positionBubble() {
    if (!state.bubbleOpen) { _lastBubblePosKey = ''; return; }
    const ar = actor.getBoundingClientRect();
    const bw = bubble.offsetWidth || 288;
    const bh = bubble.offsetHeight || 200;
    const actorCx = ar.left + ar.width / 2;

    let left = actorCx - bw + 44;
    left = Math.max(12, Math.min(window.innerWidth - bw - 12, left));
    let top = ar.top - bh - 12;
    if (top < 12) top = Math.max(12, ar.bottom + 10);

    const tailX = Math.max(22, Math.min(bw - 22, actorCx - left));
    const bl = Math.round(left);
    const bt = Math.round(top);
    const tx = Math.round(tailX);
    const key = `${bl}|${bt}|${tx}`;
    if (key === _lastBubblePosKey) return;
    _lastBubblePosKey = key;
    _setStyle(bubble, 'left', `${bl}px`);
    _setStyle(bubble, 'top', `${bt}px`);
    bubble.style.setProperty('--gp-tail-x', `${tx}px`);
  }

  let _cachedModalVal = false;
  let _cachedModalAt = 0;
  function hasBlockingModal() {
    const nowM = Date.now();
    if (nowM - _cachedModalAt < 500) return _cachedModalVal;
    _cachedModalAt = nowM;
    const dialogs = document.querySelectorAll('[role="dialog"][data-state="open"], [aria-modal="true"]');
    for (const d of dialogs) {
      if (d === bubble) continue;
      const r = d.getBoundingClientRect();
      if (r.width > 120 && r.height > 80) { _cachedModalVal = true; return true; }
    }
    _cachedModalVal = false;
    return false;
  }

  let rafId = 0;
  let idleTimerId = 0;
  let lastTs = performance.now();

