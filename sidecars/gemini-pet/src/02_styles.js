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
    /* v2.0 面板主题色系（双色自动适配） */
    #${LAYER_ID}[data-ui-theme="sakura"] {
      --gp-bg: rgba(255, 246, 250, 0.94); --gp-bg-soft: rgba(254, 226, 238, 0.78);
      --gp-border: rgba(236, 72, 153, 0.28); --gp-chip-bg: rgba(236, 72, 153, 0.12);
      --gp-chip-fg: #be185d; --gp-track: rgba(219, 39, 119, 0.13); --gp-btn-hover: rgba(236, 72, 153, 0.16);
    }
    #${LAYER_ID}[data-dark="true"][data-ui-theme="sakura"] {
      --gp-bg: rgba(44, 24, 38, 0.94); --gp-bg-soft: rgba(68, 36, 56, 0.80);
      --gp-border: rgba(244, 114, 182, 0.32); --gp-chip-bg: rgba(244, 114, 182, 0.18);
      --gp-chip-fg: #f9a8d4; --gp-track: rgba(249, 168, 212, 0.16); --gp-btn-hover: rgba(244, 114, 182, 0.22);
    }
    #${LAYER_ID}[data-ui-theme="mint"] {
      --gp-bg: rgba(242, 253, 249, 0.94); --gp-bg-soft: rgba(209, 250, 229, 0.76);
      --gp-border: rgba(16, 185, 129, 0.28); --gp-chip-bg: rgba(16, 185, 129, 0.12);
      --gp-chip-fg: #047857; --gp-track: rgba(5, 150, 105, 0.13); --gp-btn-hover: rgba(16, 185, 129, 0.16);
    }
    #${LAYER_ID}[data-dark="true"][data-ui-theme="mint"] {
      --gp-bg: rgba(18, 39, 36, 0.94); --gp-bg-soft: rgba(26, 58, 52, 0.82);
      --gp-border: rgba(52, 211, 153, 0.30); --gp-chip-bg: rgba(52, 211, 153, 0.16);
      --gp-chip-fg: #6ee7b7; --gp-track: rgba(110, 231, 183, 0.15); --gp-btn-hover: rgba(52, 211, 153, 0.22);
    }
    #${LAYER_ID}[data-ui-theme="latte"] {
      --gp-bg: rgba(254, 249, 240, 0.95); --gp-bg-soft: rgba(245, 231, 210, 0.78);
      --gp-border: rgba(180, 120, 62, 0.28); --gp-chip-bg: rgba(180, 120, 62, 0.12);
      --gp-chip-fg: #92400e; --gp-track: rgba(161, 98, 42, 0.14); --gp-btn-hover: rgba(180, 120, 62, 0.16);
      --gp-fg: #3a2614; --gp-muted: #846648;
    }
    #${LAYER_ID}[data-dark="true"][data-ui-theme="latte"] {
      --gp-bg: rgba(42, 31, 22, 0.94); --gp-bg-soft: rgba(62, 46, 33, 0.82);
      --gp-border: rgba(217, 165, 108, 0.30); --gp-chip-bg: rgba(217, 165, 108, 0.16);
      --gp-chip-fg: #fcd39c; --gp-track: rgba(245, 198, 138, 0.15); --gp-btn-hover: rgba(217, 165, 108, 0.22);
      --gp-fg: #fdf3e7; --gp-muted: #c9ae92;
    }
    #${LAYER_ID}[data-ui-theme="obsidian"] {
      --gp-bg: rgba(24, 25, 32, 0.95); --gp-bg-soft: rgba(40, 42, 54, 0.86);
      --gp-border: rgba(148, 163, 184, 0.28); --gp-chip-bg: rgba(148, 163, 184, 0.16);
      --gp-chip-fg: #e2e8f0; --gp-track: rgba(148, 163, 184, 0.18); --gp-btn-hover: rgba(148, 163, 184, 0.22);
      --gp-fg: #f8fafc; --gp-muted: #94a3b8;
      --gp-shadow: 0 16px 40px rgba(0, 0, 0, 0.56), 0 2px 10px rgba(0, 0, 0, 0.36);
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
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.96),
        inset 0 0 0 1px rgba(125, 196, 255, 0.46),
        inset 0 0 18px rgba(125, 211, 252, 0.28),
        inset 0 2px 12px rgba(167, 139, 250, 0.20);
    }
    #gemini-pet-frame[data-season="winter"].gp-focused::after {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: inherit;
      pointer-events: none;
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 1),
        inset 0 0 0 1.2px rgba(96, 178, 255, 0.66),
        inset 0 0 26px rgba(125, 211, 252, 0.42),
        inset 0 2px 16px rgba(196, 181, 253, 0.30);
      will-change: opacity;
      animation: gp-frost-opacity 3.8s ease-in-out infinite;
    }
    @keyframes gp-frost-opacity {
      0%, 100% { opacity: 0; }
      50% { opacity: 1; }
    }
    #${LAYER_ID}[data-dark="true"] #gemini-pet-frame[data-season="winter"].gp-focused {
      box-shadow:
        inset 0 1px 0 rgba(224, 242, 254, 0.36),
        inset 0 0 18px rgba(96, 165, 250, 0.18);
    }
    #${LAYER_ID}[data-dark="true"] #gemini-pet-frame[data-season="winter"].gp-focused::after {
      box-shadow:
        inset 0 1px 0 rgba(224, 242, 254, 0.56),
        inset 0 0 26px rgba(147, 197, 253, 0.30);
    }
    #${LAYER_ID}[data-paused="1"],
    #${LAYER_ID}[data-paused="1"] * {
      animation-play-state: paused !important;
    }
    #${LAYER_ID}[data-eco="1"] #gemini-pet-frame[data-season="winter"].gp-focused::after,
    #${LAYER_ID}[data-eco="1"] #gemini-pet-toy:not(.is-active) .gp-svg-layer,
    #${LAYER_ID}[data-eco="1"] #gemini-pet-sky .gp-cloud,
    #${LAYER_ID}[data-eco="1"] .gp-toy-warmglow.is-show,
    #${LAYER_ID}[data-eco="1"] .gp-anim-sit #gemini-pet-rig,
    #${LAYER_ID}[data-eco="1"] .gp-anim-sleep #gemini-pet-rig {
      animation: none !important;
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
      opacity: 0.86;
    }
    .gp-twinkle-b {
      opacity: 0.72;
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
      contain: layout style;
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
      will-change: transform;
      contain: layout style;
      transition: opacity 0.22s ease;
    }
    #gemini-pet-actor:hover #gemini-pet-sprite {
      filter: drop-shadow(0 4px 10px rgba(139, 92, 246, 0.36));
    }
    #gemini-pet-actor.gp-dragging {
      cursor: grabbing;
    }
    #gemini-pet-actor.gp-dragging #gemini-pet-sprite {
      filter: drop-shadow(0 14px 22px rgba(100, 68, 200, 0.30));
    }
    #gemini-pet-actor.gp-dragging #gemini-pet-rig {
      transform-origin: center 14%;
    }
    #gemini-pet-actor.gp-falling #gemini-pet-sprite {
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
      will-change: transform;
      pointer-events: none;
    }

    #gemini-pet-sprite {
      position: relative;
      display: block;
      width: 100%;
      height: 100%;
      object-fit: contain;
      filter: drop-shadow(0 3px 6px rgba(92, 66, 160, 0.18));
      transition: filter 0.2s ease;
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
      will-change: transform, opacity;
    }
    .gp-think-halo::before {
      color: #c084fc;
      left: -2px;
      top: 2px;
    }
    .gp-think-halo::after {
      color: #60a5fa;
      right: -2px;
      top: 4px;
    }
    #gemini-pet-actor.gp-is-gen-think .gp-think-halo {
      opacity: 0.92;
    }
    #gemini-pet-actor.gp-is-gen-think .gp-think-halo::before {
      animation: gp-halo-orbit-a 2.8s ease-in-out infinite;
    }
    #gemini-pet-actor.gp-is-gen-think .gp-think-halo::after {
      animation: gp-halo-orbit-b 2.8s ease-in-out infinite;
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
      pointer-events: none;
      visibility: hidden;
      opacity: 0;
      transform: translateY(8px) scale(0.95);
      transform-origin: bottom right;
      contain: layout style;
      transition: opacity 0.18s ease, transform 0.22s cubic-bezier(0.22, 1.25, 0.36, 1), visibility 0.18s ease;
      box-sizing: border-box;
    }
    #${LAYER_ID} #gemini-pet-bubble.gp-open {
      pointer-events: auto;
      visibility: visible;
      opacity: 1;
      backdrop-filter: blur(20px) saturate(145%);
      -webkit-backdrop-filter: blur(20px) saturate(145%);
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
    .gp-foot-left {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      min-width: 0;
      flex: 1;
      overflow: hidden;
    }
    #gp-updated {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      min-width: 0;
    }
    .gp-actions {
      display: flex;
      align-items: center;
      gap: 4px;
      flex-shrink: 0;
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
      gap: 6px;
      max-height: 460px;
      overflow-y: auto;
      scrollbar-width: thin;
      padding-right: 1px;
    }
    .gp-svg-ico { display: inline-block; vertical-align: middle; flex-shrink: 0; }
    /* 设置首页 Hub（多层钻取第 1 层） */
    .gp-set-hub { display: flex; flex-direction: column; gap: 5px; }
    .gp-set-hub.is-hidden { display: none; }
    .gp-hub-item {
      display: flex;
      align-items: center;
      gap: 9px;
      width: 100%;
      padding: 7.5px 9px;
      border-radius: 10px;
      border: 1px solid var(--gp-border);
      background: var(--gp-bg-soft);
      color: var(--gp-fg);
      font-family: inherit;
      text-align: left;
      cursor: pointer;
      transition: background 0.14s ease, border-color 0.14s ease, transform 0.12s ease;
    }
    .gp-hub-item:hover {
      background: var(--gp-btn-hover);
      border-color: var(--gp-border);
      transform: translateX(1px);
    }
    .gp-hub-ico {
      width: 26px;
      height: 26px;
      flex: 0 0 26px;
      border-radius: 7px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: var(--gp-chip-bg);
      color: var(--gp-chip-fg);
    }
    .gp-hub-meta { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
    .gp-hub-title { font-size: 11.5px; font-weight: 600; color: var(--gp-fg); line-height: 1.25; }
    .gp-hub-sub { font-size: 9.5px; color: var(--gp-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .gp-hub-val {
      font-size: 9.5px;
      font-weight: 600;
      color: var(--gp-chip-fg);
      max-width: 96px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      opacity: 0.9;
    }
    .gp-hub-chev { color: var(--gp-muted); opacity: 0.72; display: inline-flex; align-items: center; }
    /* 设置子页（多层钻取第 2 层） */
    .gp-set-sub { display: none; flex-direction: column; gap: 7px; animation: gp-sub-in 0.15s ease; }
    .gp-set-sub.is-active { display: flex; }
    @keyframes gp-sub-in {
      from { opacity: 0; transform: translateX(8px); }
      to { opacity: 1; transform: translateX(0); }
    }
    .gp-sub-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 2px 2px 6px;
      border-bottom: 1px solid var(--gp-border);
    }
    .gp-sub-back {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      padding: 3px 8px 3px 5px;
      border: 1px solid var(--gp-border);
      border-radius: 7px;
      background: var(--gp-bg-soft);
      color: var(--gp-chip-fg);
      font-family: inherit;
      font-size: 10.5px;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.13s ease;
    }
    .gp-sub-back:hover { background: var(--gp-btn-hover); }
    .gp-sub-title { font-size: 11.5px; font-weight: 700; color: var(--gp-fg); flex: 1; text-align: right; }
    .gp-set-group {
      display: flex;
      flex-direction: column;
      gap: 0;
      padding: 2px 10px;
      border-radius: 10px;
      background: var(--gp-bg-soft);
      border: 1px solid rgba(139, 108, 224, 0.15);
    }
    .gp-set-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      min-height: 31px;
      padding: 5px 0;
      font-size: 11px;
      color: var(--gp-fg);
      font-weight: 500;
      min-width: 0;
      border-bottom: 1px solid rgba(139, 108, 224, 0.10);
    }
    .gp-set-row:last-child { border-bottom: none; }
    .gp-set-row-stack { flex-direction: column; align-items: stretch; gap: 6px; padding: 7px 0; }
    .gp-set-row-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    #gp-outfit-seg { flex-wrap: wrap; justify-content: space-between; width: 100%; box-sizing: border-box; }
    .gp-plan { flex-shrink: 0; }
    .gp-cd-head { min-width: 0; overflow: hidden; text-overflow: ellipsis; max-width: 118px; }
    #gp-outfit-seg button { padding: 2.5px 6.5px; font-size: 10px; }
    #gp-season-seg button { padding: 2.5px 5.5px; font-size: 10px; }
    #gp-persona-seg button { padding: 2.5px 5.5px; font-size: 10px; }
    #gp-quotes-imp, #gp-quotes-exp, #gp-wardrobe-btn {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      padding: 2px 6px;
      font-size: 9.5px;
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
      padding: 1.5px 5px;
      border-radius: 999px;
      background: rgba(56, 189, 248, 0.14);
      color: #0284c7;
      white-space: nowrap;
      flex-shrink: 0;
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
      contain: layout style;
      transition: opacity 0.25s ease, transform 0.22s ease;
      transform-origin: center bottom;
      user-select: none;
    }
    #gemini-pet-toy:hover { transform: scale(1.07); }
    #gemini-pet-toy.is-dragging { cursor: grabbing; transform: scale(1.08); }
    #gemini-pet-toy svg { width: 100%; height: 100%; overflow: visible; display: block; }
    .gp-svg-layer {
      position: absolute;
      inset: 0;
      pointer-events: none;
      will-change: transform, opacity;
    }
    .gp-svg-layer > svg { width: 100%; height: 100%; overflow: visible; display: block; }
    #gemini-pet-toy .gp-flame-outer { transform-origin: 50% 72.2%; animation: gp-flame-dance 0.82s ease-in-out infinite alternate; }
    #gemini-pet-toy .gp-flame-mid { transform-origin: 50% 72.2%; animation: gp-flame-mid-dance 0.62s ease-in-out 0.14s infinite alternate; }
    #gemini-pet-toy .gp-flame-core { transform-origin: 50% 74.1%; animation: gp-flame-core-dance 0.48s ease-in-out 0.06s infinite alternate; }
    #gemini-pet-toy .gp-flame-wisp-a { transform-origin: 35.7% 48.1%; animation: gp-flame-wisp 1.15s ease-in-out infinite alternate; }
    #gemini-pet-toy .gp-flame-wisp-b { transform-origin: 64.3% 44.4%; animation: gp-flame-wisp 0.95s ease-in-out 0.35s infinite alternate; }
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
    #gemini-pet-toy .gp-kite-body { transform-origin: 32.1% 87%; animation: gp-kite-sway 3.2s ease-in-out infinite alternate; }
    #gemini-pet-toy .gp-kite-tail { transform-origin: 55.4% 53.7%; animation: gp-kite-tail-wave 1.85s ease-in-out infinite alternate; }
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
    #gemini-pet-toy .gp-pw-head { transform-origin: 50% 81.5%; }
    #gemini-pet-toy.is-active .gp-pw-head { animation: gp-pw-breeze 0.55s ease-in-out 4; }
    #gemini-pet-toy .gp-pw-blades { transform-origin: 50% 38.9%; animation: gp-pw-spin 4.4s linear infinite; }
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
      will-change: transform, opacity;
      transition: opacity 0.35s ease;
    }
    #${LAYER_ID}[data-dark="true"] .gp-toy-warmglow {
      background: radial-gradient(ellipse at 50% 56%, rgba(251, 146, 60, 0.40) 0%, rgba(245, 158, 11, 0.19) 46%, rgba(251, 191, 36, 0.06) 66%, transparent 78%);
    }
    .gp-toy-warmglow.is-show {
      opacity: 1;
      animation: gp-glow-breathe 2.6s ease-in-out infinite alternate;
    }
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
      contain: layout style;
    }
    #gemini-pet-sky svg { width: 100%; height: 100%; overflow: visible; }
    @keyframes gp-star-twinkle { 0%, 100% { opacity: 0.32; } 50% { opacity: 1; } }
    #gemini-pet-sky .gp-tw { opacity: 0.9; }
    #gemini-pet-sky .gp-tw2 { opacity: 0.72; }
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
      width: 78px;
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
    #${LAYER_ID}[data-gp-outfit="jk"] #gemini-pet-bubble { border-color: rgba(99, 102, 241, 0.38); }
    #${LAYER_ID}[data-gp-outfit="lolita"] #gemini-pet-bubble { border-color: rgba(244, 114, 182, 0.42); }
    #gp-outfit-seg button { padding: 1.5px 4.5px; font-size: 9.5px; }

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
    /* 晒图模板条 / 猜拳按钮 / 倒计时条 */
    .gp-card-themes {
      display: flex;
      align-items: center;
      gap: 3px;
      margin-top: 4px;
    }
    .gp-ct-btn {
      border: 1px solid var(--gp-border);
      background: transparent;
      color: var(--gp-muted);
      border-radius: 999px;
      padding: 1px 6px;
      font-size: 9px;
      font-weight: 600;
      cursor: pointer;
    }
    .gp-ct-btn.on {
      background: rgba(168, 85, 247, 0.16);
      border-color: rgba(168, 85, 247, 0.45);
      color: var(--gp-chip-fg);
    }
    .gp-rps-row {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      margin-left: 4px;
    }
    .gp-rps-btn {
      border: 1px solid var(--gp-border);
      background: rgba(255, 255, 255, 0.85);
      border-radius: 8px;
      padding: 2px 6px;
      font-size: 13px;
      line-height: 1.2;
      cursor: pointer;
      transition: transform 0.14s ease;
    }
    .gp-rps-btn:hover { transform: scale(1.16); background: #f3e8ff; }
    #${LAYER_ID}[data-dark="true"] .gp-rps-btn { background: rgba(42, 36, 66, 0.9); }
    .gp-cd-strip {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
      margin-bottom: 6px;
    }
    .gp-cd-pill {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      padding: 1.5px 6px;
      border-radius: 999px;
      background: var(--gp-bg-soft);
      border: 1px solid rgba(139, 108, 224, 0.2);
      font-size: 9px;
      font-weight: 700;
      color: var(--gp-chip-fg);
      white-space: nowrap;
      flex-shrink: 0;
    }
    .gp-cd-head { display: none; }
    .gp-cd-head.is-show { display: inline-flex; }
    /* v2.0 主题色圆点、衣橱弹窗、长任务秒表胶囊 */
    .gp-theme-dots { display: inline-flex; align-items: center; gap: 5px; }
    .gp-theme-dot {
      width: 15px; height: 15px; border-radius: 999px; border: 2px solid transparent;
      padding: 0; cursor: pointer; transition: transform 0.15s ease, box-shadow 0.15s ease;
    }
    .gp-theme-dot:hover { transform: scale(1.15); }
    .gp-theme-dot.on { border-color: var(--gp-fg); box-shadow: 0 0 0 2px var(--gp-bg); transform: scale(1.12); }
    #gp-wardrobe {
      display: none; position: absolute; left: 8px; right: 8px; top: 44px; bottom: auto; max-height: calc(100% - 54px); z-index: 20;
      flex-direction: column; gap: 7px; padding: 10px 11px; border-radius: 13px;
      background: var(--gp-bg); border: 1px solid var(--gp-border);
      box-shadow: 0 12px 32px rgba(24, 16, 48, 0.28); backdrop-filter: blur(18px);
    }
    #gp-wardrobe.is-open { display: flex; }
    .gp-wd-head { display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: 11.5px; font-weight: 700; color: var(--gp-fg); }
    .gp-wd-tools { display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: 10px; color: var(--gp-muted); }
    .gp-wd-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; align-content: start; overflow-y: auto; padding-right: 1px; }
    .gp-wd-card {
      display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px;
      padding: 6px 3px 5px; border-radius: 10px; cursor: pointer;
      border: 1.5px solid transparent; background: var(--gp-bg-soft); color: var(--gp-fg);
      font-family: inherit; font-size: 9.5px; font-weight: 600; transition: border-color 0.14s ease, transform 0.14s ease;
    }
    .gp-wd-card:hover { transform: translateY(-1px); border-color: var(--gp-border); }
    .gp-wd-card.on { border-color: var(--gp-chip-fg); background: var(--gp-chip-bg); }
    .gp-wd-card img { width: 54px; height: 48px; object-fit: contain; pointer-events: none; }
    @keyframes gp-combo-pop {
      0% { opacity: 0; transform: translate(-50%, 6px) scale(0.8); }
      22% { opacity: 1; transform: translate(-50%, -6px) scale(1.12); }
      100% { opacity: 0; transform: translate(-50%, -26px) scale(0.95); }
    }
    .gp-combo-fx {
      position: fixed; pointer-events: none; z-index: 48; font-size: 11px; font-weight: 800;
      color: #a855f7; text-shadow: 0 1px 0 #fff, 0 2px 8px rgba(168, 85, 247, 0.38);
      animation: gp-combo-pop 1.15s cubic-bezier(0.22, 1.2, 0.36, 1) forwards;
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

    /* 右键快捷菜单（极简无 emoji · 线性 SVG · 嵌套二级子菜单） */
    #gemini-pet-menu {
      position: fixed;
      min-width: 192px;
      padding: 5px;
      border-radius: 12px;
      background: var(--gp-bg);
      border: 1px solid var(--gp-border);
      box-shadow: var(--gp-shadow);
      z-index: 52;
      pointer-events: none;
      visibility: hidden;
      opacity: 0;
      transform: scale(0.95);
      transform-origin: bottom right;
      contain: layout style;
      transition: opacity 0.14s ease, transform 0.14s ease, visibility 0.14s ease;
      box-sizing: border-box;
      overflow: visible;
    }
    #gemini-pet-menu.gp-open {
      visibility: visible;
      opacity: 1;
      backdrop-filter: blur(20px) saturate(145%);
      -webkit-backdrop-filter: blur(20px) saturate(145%);
      transform: scale(1);
      pointer-events: auto;
    }
    .gp-menu-branch { position: relative; }
    .gp-menu-item {
      display: flex;
      align-items: center;
      gap: 8px;
      width: 100%;
      padding: 6px 8px;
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
    .gp-menu-item:hover,
    .gp-menu-branch.is-open > .gp-menu-item { background: var(--gp-btn-hover); color: var(--gp-chip-fg); }
    .gp-mi-ico {
      width: 15px;
      height: 15px;
      flex: 0 0 15px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: var(--gp-muted);
      line-height: 1;
    }
    .gp-menu-item:hover .gp-mi-ico,
    .gp-menu-branch.is-open > .gp-menu-item .gp-mi-ico { color: var(--gp-chip-fg); }
    .gp-mi-lbl { flex: 1; min-width: 0; white-space: nowrap; }
    .gp-mi-chev { color: var(--gp-muted); opacity: 0.72; display: inline-flex; align-items: center; margin-left: 4px; }
    .gp-menu-sep { height: 1px; margin: 4px 6px; background: var(--gp-border); opacity: 0.6; }
    .gp-submenu {
      display: none;
      position: absolute;
      top: -5px;
      left: calc(100% + 5px);
      min-width: 186px;
      padding: 5px;
      border-radius: 12px;
      background: var(--gp-bg);
      border: 1px solid var(--gp-border);
      box-shadow: var(--gp-shadow);
      backdrop-filter: blur(20px) saturate(145%);
      -webkit-backdrop-filter: blur(20px) saturate(145%);
      z-index: 54;
      box-sizing: border-box;
    }
    .gp-menu-branch.is-open > .gp-submenu { display: block; }
    .gp-menu-branch.is-flip-left > .gp-submenu { left: auto; right: calc(100% + 5px); }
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
      padding: 1px 5px;
      border-radius: 5px;
      border: 1px solid var(--gp-border);
      opacity: 0.82;
      white-space: nowrap;
    }
    @media (prefers-reduced-motion: reduce) {
      .gp-set-sub { animation: none !important; }
      .gp-hub-item { transition: none !important; }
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

