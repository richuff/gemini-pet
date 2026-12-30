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
      <div class="gp-menu-branch" data-branch="play">
        <button type="button" class="gp-menu-item gp-branch-btn"><span class="gp-mi-ico">${gpSvg('gamepad', 14)}</span><span class="gp-mi-lbl" id="gp-ms-play">Play</span><span class="gp-mi-chev">${gpSvg('chevRight', 13)}</span></button>
        <div class="gp-submenu" role="menu">
          <button type="button" class="gp-menu-item" data-act="feed"><span class="gp-mi-ico">${gpSvg('gift', 14)}</span><span class="gp-mi-lbl" id="gp-m-feed">Feed Antigravity</span></button>
          <button type="button" class="gp-menu-item" data-act="star"><span class="gp-mi-ico">${gpSvg('star', 14)}</span><span class="gp-mi-lbl" id="gp-m-star">Toss golden star</span></button>
          <button type="button" class="gp-menu-item" data-act="yarn"><span class="gp-mi-ico">${gpSvg('disc', 14)}</span><span class="gp-mi-lbl" id="gp-m-yarn">Toss yarn ball</span></button>
          <button type="button" class="gp-menu-item" data-act="toy"><span class="gp-mi-ico" id="gp-m-toy-ico">${gpSvg('flame', 14)}</span><span class="gp-mi-lbl" id="gp-m-toy">Play with prop</span></button>
          <button type="button" class="gp-menu-item" data-act="stargame"><span class="gp-mi-ico">${gpSvg('gamepad', 14)}</span><span class="gp-mi-lbl" id="gp-m-stargame">Catch stars (15s)</span></button>
          <button type="button" class="gp-menu-item" data-act="rps"><span class="gp-mi-ico">${gpSvg('hand', 14)}</span><span class="gp-mi-lbl" id="gp-m-rps">Rock-Paper-Scissors</span></button>
          <button type="button" class="gp-menu-item" data-act="fortune"><span class="gp-mi-ico">${gpSvg('ticket', 14)}</span><span class="gp-mi-lbl" id="gp-m-fortune">Daily fortune</span></button>
        </div>
      </div>
      <div class="gp-menu-branch" data-branch="quick">
        <button type="button" class="gp-menu-item gp-branch-btn"><span class="gp-mi-ico">${gpSvg('toggle', 14)}</span><span class="gp-mi-lbl" id="gp-ms-quick">Quick Controls</span><span class="gp-mi-chev">${gpSvg('chevRight', 13)}</span></button>
        <div class="gp-submenu" role="menu">
          <button type="button" class="gp-menu-item" data-act="wander"><span class="gp-mi-ico">${gpSvg('move', 14)}</span><span class="gp-mi-lbl" id="gp-m-wander">Motion</span><span class="gp-menu-hint" id="gp-m-wander-v">Roam</span></button>
          <button type="button" class="gp-menu-item" data-act="quiet"><span class="gp-mi-ico">${gpSvg('volumeOff', 14)}</span><span class="gp-mi-lbl" id="gp-m-quiet">Quiet mode</span><span class="gp-menu-hint" id="gp-m-quiet-v">Off</span></button>
          <button type="button" class="gp-menu-item" data-act="mini"><span class="gp-mi-ico">${gpSvg('minimize', 14)}</span><span class="gp-mi-lbl" id="gp-m-mini">Mini mode</span><span class="gp-menu-hint" id="gp-m-mini-v">Off</span></button>
          <button type="button" class="gp-menu-item" data-act="pomo"><span class="gp-mi-ico">${gpSvg('clock', 14)}</span><span class="gp-mi-lbl" id="gp-m-pomo">Focus timer</span><span class="gp-menu-hint" id="gp-m-pomo-v">Off</span></button>
        </div>
      </div>
      <div class="gp-menu-branch" data-branch="look">
        <button type="button" class="gp-menu-item gp-branch-btn"><span class="gp-mi-ico">${gpSvg('hanger', 14)}</span><span class="gp-mi-lbl" id="gp-ms-look">Look &amp; Scene</span><span class="gp-mi-chev">${gpSvg('chevRight', 13)}</span></button>
        <div class="gp-submenu" role="menu">
          <button type="button" class="gp-menu-item" data-act="season"><span class="gp-mi-ico" id="gp-m-season-ico">${gpSvg('leaf', 14)}</span><span class="gp-mi-lbl" id="gp-m-season">Season</span><span class="gp-menu-hint" id="gp-m-season-v">Auto</span></button>
          <button type="button" class="gp-menu-item" data-act="outfit"><span class="gp-mi-ico" id="gp-m-outfit-ico">${gpSvg('hanger', 14)}</span><span class="gp-mi-lbl" id="gp-m-outfit">Outfit</span><span class="gp-menu-hint" id="gp-m-outfit-v">Auto</span></button>
          <button type="button" class="gp-menu-item" data-act="wardrobe"><span class="gp-mi-ico">${gpSvg('palette', 14)}</span><span class="gp-mi-lbl" id="gp-m-wardrobe">Open Wardrobe</span></button>
          <button type="button" class="gp-menu-item" data-act="pose"><span class="gp-mi-ico">${gpSvg('refresh', 14)}</span><span class="gp-mi-lbl" id="gp-m-pose">Next pose</span><span class="gp-menu-hint" id="gp-m-pose-v">Cycle</span></button>
        </div>
      </div>
      <div class="gp-menu-sep"></div>
      <button type="button" class="gp-menu-item" data-act="settings"><span class="gp-mi-ico">${gpSvg('sliders', 14)}</span><span class="gp-mi-lbl" id="gp-m-settings">Settings</span></button>
      <button type="button" class="gp-menu-item" data-act="hide"><span class="gp-mi-ico">${gpSvg('eyeOff', 14)}</span><span class="gp-mi-lbl" id="gp-m-hide">Hide 1 hour</span><span class="gp-menu-kbd">Alt+Shift+P</span></button>
    </div>
    <button type="button" id="gemini-pet-recall">✦ Call Gemini-chan</button>
    <div id="gemini-pet-bubble" role="dialog" aria-label="Gemini-chan Quota Panel">
      <div id="gp-wardrobe" role="dialog" aria-label="Outfit Wardrobe">
        <div class="gp-wd-head">
          <span id="gp-wd-title" style="display:inline-flex;align-items:center;gap:6px">${gpSvg('hanger', 14)}<span id="gp-wd-title-txt">Outfit Wardrobe</span></span>
          <button type="button" class="gp-close" id="gp-wd-close" aria-label="Close">×</button>
        </div>
        <div class="gp-wd-tools">
          <label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer"><input type="checkbox" id="gp-wd-daily" /><span id="gp-wd-daily-lbl">Daily random</span></label>
          <button type="button" class="gp-mini-link" id="gp-wd-imp">+ Import .json</button>
          <input type="file" id="gp-pack-file" accept=".json,application/json" style="display:none" />
        </div>
        <div class="gp-wd-grid" id="gp-wd-grid"></div>
      </div>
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
          <span class="gp-cd-pill gp-cd-head" id="gp-cd-head"></span>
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
          <!-- 第 1 层：设置首页 Hub -->
          <div class="gp-set-hub" id="gp-set-hub">
            <button type="button" class="gp-hub-item" data-open-sub="appearance">
              <span class="gp-hub-ico">${gpSvg('palette', 14)}</span>
              <span class="gp-hub-meta">
                <span class="gp-hub-title" id="gp-sg-appearance-txt">Appearance &amp; Theme</span>
                <span class="gp-hub-sub" id="gp-hs-appearance">Palette, season, outfit &amp; size</span>
              </span>
              <span class="gp-hub-val" id="gp-hv-appearance"></span>
              <span class="gp-hub-chev">${gpSvg('chevRight', 13)}</span>
            </button>
            <button type="button" class="gp-hub-item" data-open-sub="companion">
              <span class="gp-hub-ico">${gpSvg('sparkles', 14)}</span>
              <span class="gp-hub-meta">
                <span class="gp-hub-title" id="gp-sg-companion">Companion &amp; Weather</span>
                <span class="gp-hub-sub" id="gp-hs-companion">Weather, persona, birthday &amp; quiet</span>
              </span>
              <span class="gp-hub-val" id="gp-hv-companion"></span>
              <span class="gp-hub-chev">${gpSvg('chevRight', 13)}</span>
            </button>
            <button type="button" class="gp-hub-item" data-open-sub="focus">
              <span class="gp-hub-ico">${gpSvg('clock', 14)}</span>
              <span class="gp-hub-meta">
                <span class="gp-hub-title" id="gp-sg-focus">Focus &amp; Alerts</span>
                <span class="gp-hub-sub" id="gp-hs-focus">Pomodoro, warn line &amp; care</span>
              </span>
              <span class="gp-hub-val" id="gp-hv-focus"></span>
              <span class="gp-hub-chev">${gpSvg('chevRight', 13)}</span>
            </button>
            <button type="button" class="gp-hub-item" data-open-sub="audio">
              <span class="gp-hub-ico">${gpSvg('volume', 14)}</span>
              <span class="gp-hub-meta">
                <span class="gp-hub-title" id="gp-sg-audio">Audio &amp; Ambience</span>
                <span class="gp-hub-sub" id="gp-hs-audio">Chime, mini SFX &amp; soundscape</span>
              </span>
              <span class="gp-hub-val" id="gp-hv-audio"></span>
              <span class="gp-hub-chev">${gpSvg('chevRight', 13)}</span>
            </button>
            <button type="button" class="gp-hub-item" data-open-sub="system">
              <span class="gp-hub-ico">${gpSvg('sliders', 14)}</span>
              <span class="gp-hub-meta">
                <span class="gp-hub-title" id="gp-sg-system">System &amp; Data</span>
                <span class="gp-hub-sub" id="gp-hs-system">Language, updates &amp; backup</span>
              </span>
              <span class="gp-hub-val" id="gp-hv-system"></span>
              <span class="gp-hub-chev">${gpSvg('chevRight', 13)}</span>
            </button>
            <div class="gp-upd-wrap" id="gp-upd-wrap">
              <div class="gp-upd-row">
                <a class="gp-upd-banner" id="gp-upd-banner" target="_blank" rel="noopener noreferrer"></a>
                <button type="button" class="gp-upd-notes-btn" id="gp-upd-notes-btn">▸ Notes</button>
              </div>
              <ul class="gp-upd-notes" id="gp-upd-notes"></ul>
            </div>
            <div class="gp-set-shortcuts"><span id="gp-set-shortcuts">Dbl-click: Roam · Right-click: Menu · Drag: Lift · Alt+Shift+P: Hide</span> · <button type="button" class="gp-tour-skip" id="gp-tour-replay">Guide</button></div>
          </div>

          <!-- 第 2 层：子页面面包屑栏 -->
          <div class="gp-sub-head" id="gp-sub-head" style="display:none">
            <button type="button" class="gp-sub-back" id="gp-set-back">${gpSvg('chevLeft', 13)}<span id="gp-set-back-txt">Back</span></button>
            <span class="gp-sub-title" id="gp-sub-title"></span>
          </div>

          <!-- 子页 1：外观与主题 -->
          <div class="gp-set-sub" data-sub="appearance">
            <div class="gp-set-group">
              <div class="gp-set-row">
                <span id="gp-set-theme-lbl">Theme</span>
                <span class="gp-theme-dots" id="gp-theme-dots" data-ag-no-i18n="1">
                  <button type="button" class="gp-theme-dot" data-theme="lilac" style="background:linear-gradient(135deg,#a78bfa,#f472b6)" title="Lilac"></button>
                  <button type="button" class="gp-theme-dot" data-theme="sakura" style="background:linear-gradient(135deg,#f9a8d4,#fb7185)" title="Sakura"></button>
                  <button type="button" class="gp-theme-dot" data-theme="mint" style="background:linear-gradient(135deg,#6ee7b7,#38bdf8)" title="Mint"></button>
                  <button type="button" class="gp-theme-dot" data-theme="latte" style="background:linear-gradient(135deg,#fcd39c,#b4783e)" title="Latte"></button>
                  <button type="button" class="gp-theme-dot" data-theme="obsidian" style="background:linear-gradient(135deg,#334155,#0f172a)" title="Obsidian"></button>
                </span>
              </div>
              <div class="gp-set-row">
                <span id="gp-set-season-lbl">Season</span>
                <div class="gp-seg" id="gp-season-seg">
                  <button type="button" data-season="auto" id="gp-ss-auto">Auto</button>
                  <button type="button" data-season="spring">Spr</button>
                  <button type="button" data-season="summer">Sum</button>
                  <button type="button" data-season="autumn">Aut</button>
                  <button type="button" data-season="winter">Win</button>
                  <button type="button" data-season="off" id="gp-ss-off">Off</button>
                </div>
              </div>
              <div class="gp-set-row gp-set-row-stack">
                <div class="gp-set-row-top">
                  <span id="gp-set-outfit-lbl">Outfit</span>
                  <button type="button" class="gp-mini-link" id="gp-wardrobe-btn">${gpSvg('hanger', 12)}<span id="gp-wardrobe-btn-txt">Wardrobe</span></button>
                </div>
                <div class="gp-seg" id="gp-outfit-seg">
                  <button type="button" data-outfit="auto" id="gp-of-auto">Auto</button>
                  <button type="button" data-outfit="default">Base</button>
                  <button type="button" data-outfit="santa">Santa</button>
                  <button type="button" data-outfit="cny">CNY</button>
                  <button type="button" data-outfit="moon">Moon</button>
                  <button type="button" data-outfit="witch" style="display:none">Witch</button>
                  <button type="button" data-outfit="jk" style="display:none">JK</button>
                  <button type="button" data-outfit="lolita" style="display:none">Lolita</button>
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
                <span id="gp-set-behav-lbl">Style</span>
                <div class="gp-seg" id="gp-behav-seg">
                  <button type="button" data-val="0" id="gp-bh-lively">Lively</button>
                  <button type="button" data-val="1" id="gp-bh-still">Still</button>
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
                <span id="gp-set-trail-lbl">Spark trail</span>
                <div class="gp-seg" id="gp-trail-seg">
                  <button type="button" data-val="0" class="gp-lbl-off">Off</button>
                  <button type="button" data-val="1" class="gp-lbl-on">On</button>
                </div>
              </div>
              <div class="gp-set-row">
                <span id="gp-set-eco-lbl">Eco mode</span>
                <div class="gp-seg" id="gp-eco-seg">
                  <button type="button" data-eco="off" id="gp-eco-off">Off</button>
                  <button type="button" data-eco="auto" id="gp-eco-auto">Auto</button>
                  <button type="button" data-eco="on" id="gp-eco-on">On</button>
                </div>
              </div>
            </div>
          </div>

          <!-- 子页 2：互动与天气 -->
          <div class="gp-set-sub" data-sub="companion">
            <div class="gp-set-group">
              <div class="gp-set-row">
                <span id="gp-set-weather-lbl">Weather</span>
                <div style="display:flex;align-items:center;gap:5px">
                  <input type="text" class="gp-city-input" id="gp-city-input" maxlength="40" placeholder="City" />
                  <div class="gp-seg" id="gp-weather-seg">
                    <button type="button" data-val="0" class="gp-lbl-off">Off</button>
                    <button type="button" data-val="1" class="gp-lbl-on">On</button>
                  </div>
                </div>
              </div>
              <div class="gp-set-row gp-set-row-stack">
                <div class="gp-set-row-top">
                  <span id="gp-set-persona-lbl">Persona</span>
                  <span style="display:inline-flex;align-items:center;gap:4px">
                    <button type="button" class="gp-mini-link" id="gp-quotes-imp">Import</button>
                    <button type="button" class="gp-mini-link" id="gp-quotes-exp">Export</button>
                    <input type="file" id="gp-quotes-file" accept=".json,application/json" style="display:none" />
                  </span>
                </div>
                <div class="gp-seg" id="gp-persona-seg" style="justify-content:space-between">
                  <button type="button" data-val="default" id="gp-p-def">Default</button>
                  <button type="button" data-val="tsundere" id="gp-p-tsun">Tsun</button>
                  <button type="button" data-val="sweet" id="gp-p-sweet">Sweet</button>
                  <button type="button" data-val="snarky" id="gp-p-snark">Snarky</button>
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
                <span id="gp-set-aura-lbl">Quota Aura</span>
                <div class="gp-seg" id="gp-aura-seg">
                  <button type="button" data-val="0" class="gp-lbl-off">Off</button>
                  <button type="button" data-val="1" class="gp-lbl-on">On</button>
                </div>
              </div>
            </div>
          </div>

          <!-- 子页 3：专注与提醒 -->
          <div class="gp-set-sub" data-sub="focus">
            <div class="gp-set-group">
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
                <span id="gp-set-warn-lbl">Warn</span>
                <div class="gp-seg" id="gp-warn-seg">
                  <button type="button" data-val="15">15%</button>
                  <button type="button" data-val="20">20%</button>
                  <button type="button" data-val="30">30%</button>
                  <button type="button" data-val="40">40%</button>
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
                <span id="gp-set-care-lbl">Care</span>
                <div class="gp-seg" id="gp-care-seg">
                  <button type="button" data-val="0" class="gp-lbl-off">Off</button>
                  <button type="button" data-val="45">45m</button>
                  <button type="button" data-val="60">60m</button>
                </div>
              </div>
            </div>
          </div>

          <!-- 子页 4：声音与环境 -->
          <div class="gp-set-sub" data-sub="audio">
            <div class="gp-set-group">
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
            </div>
          </div>

          <!-- 子页 5：系统与数据 -->
          <div class="gp-set-sub" data-sub="system">
            <div class="gp-set-group">
              <div class="gp-set-row">
                <span id="gp-set-lang-lbl">Language</span>
                <div class="gp-seg" id="gp-lang-seg">
                  <button type="button" data-lang="en">EN</button>
                  <button type="button" data-lang="zh">中文</button>
                </div>
              </div>
              <div class="gp-set-row">
                <span id="gp-set-upd-lbl">Updates</span>
                <div class="gp-seg" id="gp-upd-seg">
                  <button type="button" data-val="0" class="gp-lbl-off">Off</button>
                  <button type="button" data-val="1" class="gp-lbl-on">On</button>
                </div>
              </div>
              <div class="gp-set-row">
                <span id="gp-set-backup-lbl">Backup</span>
                <div style="display:inline-flex;align-items:center;gap:5px">
                  <button type="button" class="gp-mini-link" id="gp-bak-exp">Export</button>
                  <button type="button" class="gp-mini-link" id="gp-bak-imp">Import</button>
                  <input type="file" id="gp-bak-file" accept=".json,application/json" style="display:none" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="gp-foot">
        <span class="gp-foot-left">
          <span id="gp-updated">Syncing…</span>
          <span class="gp-weather-pill" id="gp-weather-pill"></span>
        </span>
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
  const setWarnLbl = document.getElementById('gp-set-warn-lbl');
  const warnSeg = document.getElementById('gp-warn-seg');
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
  const sgAppearance = document.getElementById('gp-sg-appearance-txt');
  const setHubEl = document.getElementById('gp-set-hub');
  const subHeadEl = document.getElementById('gp-sub-head');
  const setBackBtn = document.getElementById('gp-set-back');
  const setBackTxt = document.getElementById('gp-set-back-txt');
  const subTitleEl = document.getElementById('gp-sub-title');
  const setThemeLbl = document.getElementById('gp-set-theme-lbl');
  const wardrobeBtnTxt = document.getElementById('gp-wardrobe-btn-txt');
  const wdTitleTxt = document.getElementById('gp-wd-title-txt');
  const sgFocus = document.getElementById('gp-sg-focus');
  const sgAudio = document.getElementById('gp-sg-audio');
  const hsAppearance = document.getElementById('gp-hs-appearance');
  const hsCompanion = document.getElementById('gp-hs-companion');
  const hsFocus = document.getElementById('gp-hs-focus');
  const hsAudio = document.getElementById('gp-hs-audio');
  const hsSystem = document.getElementById('gp-hs-system');
  const hvAppearance = document.getElementById('gp-hv-appearance');
  const hvCompanion = document.getElementById('gp-hv-companion');
  const hvFocus = document.getElementById('gp-hv-focus');
  const hvAudio = document.getElementById('gp-hv-audio');
  const hvSystem = document.getElementById('gp-hv-system');
  const msLook = document.getElementById('gp-ms-look');
  const mWardrobe = document.getElementById('gp-m-wardrobe');
  const themeDotsEl = document.getElementById('gp-theme-dots');
  const wardrobeBtn = document.getElementById('gp-wardrobe-btn');
  const wardrobeEl = document.getElementById('gp-wardrobe');
  const wdTitleEl = document.getElementById('gp-wd-title');
  const wdCloseBtn = document.getElementById('gp-wd-close');
  const wdDailyChk = document.getElementById('gp-wd-daily');
  const wdDailyLbl = document.getElementById('gp-wd-daily-lbl');
  const wdImpBtn = document.getElementById('gp-wd-imp');
  const packFileEl = document.getElementById('gp-pack-file');
  const wdGridEl = document.getElementById('gp-wd-grid');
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
  const mRps = document.getElementById('gp-m-rps');
  const setBackupLbl = document.getElementById('gp-set-backup-lbl');
  const bakExpBtn = document.getElementById('gp-bak-exp');
  const bakImpBtn = document.getElementById('gp-bak-imp');
  const bakFileEl = document.getElementById('gp-bak-file');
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
  const setEcoLbl = document.getElementById('gp-set-eco-lbl');
  const ecoSeg = document.getElementById('gp-eco-seg');
  const ecoOffBtn = document.getElementById('gp-eco-off');
  const ecoAutoBtn = document.getElementById('gp-eco-auto');
  const ecoOnBtn = document.getElementById('gp-eco-on');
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
  const cdHeadEl = document.getElementById('gp-cd-head');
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
    rpsStreak: 0,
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
    setSub: '',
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
    activeConvKey: '',
    genStartedAt: 0,
    genPendingDoneAt: 0,
    genAwaitingAsync: false,
    genAwaitingAsyncAt: 0,
    typingStreak: 0,
    typingStreakAt: 0,
    typingComboMilestone: 0,
    lastTypingPulseAt: 0,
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
    lateNightDay: '',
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
  let packManifestReady = false;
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
    if (pref === 'auto' && state.prefs.randomDaily) {
      const today = localDateStr();
      const pool = ['default', ...OUTFIT_ORDER.filter((k) => k !== 'auto' && k !== 'default' && hasOutfitPack(k))];
      // 皮肤包清单尚未推送前，绝不覆写已保存的自定义 dailyOutfit
      if (state.bond.dailyOutfitDay === today && state.bond.dailyOutfit && !pool.includes(state.bond.dailyOutfit) && !packManifestReady) {
        return 'default';
      }
      if (state.bond.dailyOutfitDay !== today || !pool.includes(state.bond.dailyOutfit)) {
        const seed = today.split('-').reduce((a, n) => a * 31 + Number(n), 7);
        state.bond.dailyOutfitDay = today;
        state.bond.dailyOutfit = pool[Math.abs(seed) % pool.length] || 'default';
        saveBond(state.bond);
      }
      return state.bond.dailyOutfit;
    }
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

