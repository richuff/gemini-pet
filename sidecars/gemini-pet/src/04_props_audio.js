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
      </svg>
      <div class="gp-svg-layer gp-flame-outer"><svg viewBox="0 0 56 54" aria-hidden="true">
        <defs>
          <linearGradient id="gp-toy-flame-o" x1="50%" y1="100%" x2="50%" y2="0%">
            <stop offset="0%" stop-color="#ea580c"/>
            <stop offset="46%" stop-color="#fb923c"/>
            <stop offset="100%" stop-color="#fb7185"/>
          </linearGradient>
        </defs>
        <path d="M28 10 C34.5 17.5, 40 24.5, 38.2 34.5 C36.8 40.5, 19.2 40.5, 17.8 34.5 C16 25.5, 20.5 21.5, 22.8 17.5 C23.2 21, 25.2 21.2, 26.2 18.2 C27 15.6, 26.8 12.6, 28 10 Z" fill="url(#gp-toy-flame-o)" stroke="${stroke}" stroke-width="1.25" stroke-linejoin="round"/>
      </svg></div>
      <div class="gp-svg-layer gp-flame-mid"><svg viewBox="0 0 56 54" aria-hidden="true">
        <defs>
          <linearGradient id="gp-toy-flame-m" x1="50%" y1="100%" x2="50%" y2="0%">
            <stop offset="0%" stop-color="#f59e0b"/>
            <stop offset="58%" stop-color="#fde047"/>
            <stop offset="100%" stop-color="#fef08a"/>
          </linearGradient>
        </defs>
        <path d="M28.2 17.5 C33 23.2, 35.6 28.5, 34 35.8 C32.6 39.8, 23.4 39.8, 22 35.8 C20.4 29.2, 23.4 24.6, 25.6 21.8 C26.2 23.8, 27.4 23.2, 28.2 17.5 Z" fill="url(#gp-toy-flame-m)"/>
      </svg></div>
      <div class="gp-svg-layer gp-flame-core"><svg viewBox="0 0 56 54" aria-hidden="true">
        <defs>
          <linearGradient id="gp-toy-flame-i" x1="50%" y1="100%" x2="50%" y2="0%">
            <stop offset="0%" stop-color="#fef3c7"/>
            <stop offset="100%" stop-color="#ffffff"/>
          </linearGradient>
        </defs>
        <path d="M28 26.2 C30.6 29.8, 31.6 33.4, 30.2 37.2 C29.2 39, 26.8 39, 25.8 37.2 C24.4 33.6, 25.6 29.8, 28 26.2 Z" fill="url(#gp-toy-flame-i)"/>
      </svg></div>
      <div class="gp-svg-layer gp-flame-wisp-a"><svg viewBox="0 0 56 54" aria-hidden="true">
        <path d="M18.2 22.5 C19.5 24.2, 19.8 25.8, 18.2 26.6 C16.6 25.8, 16.9 24.2, 18.2 22.5 Z" fill="#fb923c"/>
      </svg></div>
      <div class="gp-svg-layer gp-flame-wisp-b"><svg viewBox="0 0 56 54" aria-hidden="true">
        <path d="M37.8 19.8 C39.1 21.4, 39.4 23, 37.8 23.8 C36.2 23, 36.5 21.4, 37.8 19.8 Z" fill="#fde047"/>
      </svg></div>
      <div class="gp-svg-layer"><svg viewBox="0 0 56 54" aria-hidden="true">
        <defs>
          <radialGradient id="gp-toy-stone-fl" cx="72%" cy="32%" r="72%">
            <stop offset="0%" stop-color="#fdba74"/>
            <stop offset="46%" stop-color="${stoneB}"/>
            <stop offset="100%" stop-color="${stoneA}"/>
          </radialGradient>
          <radialGradient id="gp-toy-stone-fr" cx="28%" cy="32%" r="72%">
            <stop offset="0%" stop-color="#fdba74"/>
            <stop offset="46%" stop-color="${stoneB}"/>
            <stop offset="100%" stop-color="${stoneA}"/>
          </radialGradient>
        </defs>
        <!-- 前排圆润受光小鹅卵石 -->
        <ellipse cx="19.5" cy="46.2" rx="4.6" ry="3.2" fill="url(#gp-toy-stone-fl)" stroke="${stroke}" stroke-width="1.2"/>
        <ellipse cx="28.2" cy="47.2" rx="4.9" ry="3.1" fill="url(#gp-toy-stone-fl)" stroke="${stroke}" stroke-width="1.2"/>
        <ellipse cx="36.8" cy="46.1" rx="4.5" ry="3.1" fill="url(#gp-toy-stone-fr)" stroke="${stroke}" stroke-width="1.2"/>
        <circle cx="20.6" cy="45.1" r="0.9" fill="rgba(255, 247, 237, 0.72)"/>
        <circle cx="28.2" cy="46.1" r="1" fill="rgba(255, 247, 237, 0.78)"/>
        <circle cx="35.7" cy="45.1" r="0.9" fill="rgba(255, 247, 237, 0.72)"/>
      </svg></div>`;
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
      </svg>
      <div class="gp-svg-layer gp-kite-body">
        <div class="gp-svg-layer gp-kite-tail"><svg viewBox="0 0 56 54" aria-hidden="true">
          <path d="M31 28.5 C36 31.5, 31.5 36.2, 37.5 39.2 C41 40.8, 39.5 44.5, 43.2 45.8" fill="none" stroke="#f9a8d4" stroke-width="2.1" stroke-linecap="round"/>
          <path d="M31 28.5 C36 31.5, 31.5 36.2, 37.5 39.2 C41 40.8, 39.5 44.5, 43.2 45.8" fill="none" stroke="${stroke}" stroke-width="0.7" stroke-linecap="round" opacity="0.55"/>
          <path d="M31.4 28.2 C38.5 30, 36.5 35.2, 42.5 36.8" fill="none" stroke="${stroke}" stroke-width="2.5" stroke-linecap="round" opacity="0.62"/>
          <path d="M31.4 28.2 C38.5 30, 36.5 35.2, 42.5 36.8" fill="none" stroke="#d8b4fe" stroke-width="1.35" stroke-linecap="round"/>
          <path d="M33.2 33.4 L31 32 L31.2 34.8 Z M33.2 33.4 L35.5 32.1 L35.2 34.9 Z" fill="#fef08a" stroke="${stroke}" stroke-width="0.7" stroke-linejoin="round"/>
          <path d="M38.2 39.4 L36 38.2 L36.3 40.8 Z M38.2 39.4 L40.5 38.1 L40.2 40.8 Z" fill="#f472b6" stroke="${stroke}" stroke-width="0.7" stroke-linejoin="round"/>
          <path d="M41.8 44.6 L40 43.6 L40.3 45.8 Z M41.8 44.6 L43.8 43.7 L43.4 45.9 Z" fill="#ddd6fe" stroke="${stroke}" stroke-width="0.7" stroke-linejoin="round"/>
        </svg></div>
        <svg viewBox="0 0 56 54" aria-hidden="true">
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
          </defs>
          <path d="M16.6 44.6 Q15.5 34, 29.8 18.8" fill="none" stroke="${strCol}" stroke-width="1.1" stroke-linecap="round"/>
          <path d="M16.2 15.8 Q12.8 18.8, 13.8 22.5" fill="none" stroke="#f9a8d4" stroke-width="1.6" stroke-linecap="round"/>
          <path d="M43.8 15.8 Q46.8 18.6, 46 22.2" fill="none" stroke="#c4b5fd" stroke-width="1.6" stroke-linecap="round"/>
          <polygon points="30,4.5 44,15.8 30,15.8" fill="url(#gp-toy-kite-tr)"/>
          <polygon points="30,4.5 16,15.8 30,15.8" fill="url(#gp-toy-kite-tl)"/>
          <polygon points="30,15.8 16,15.8 30,29.5" fill="url(#gp-toy-kite-bl)"/>
          <polygon points="30,15.8 44,15.8 30,29.5" fill="url(#gp-toy-kite-br)"/>
          <path d="M22 13.6 Q26 10.2, 29.5 8.5" fill="none" stroke="rgba(255, 255, 255, 0.82)" stroke-width="1.4" stroke-linecap="round"/>
          <polygon points="30,4.5 44,15.8 30,29.5 16,15.8" fill="none" stroke="${stroke}" stroke-width="1.35" stroke-linejoin="round"/>
          <line x1="30" y1="5.2" x2="30" y2="28.8" stroke="#eab308" stroke-width="1.25"/>
          <path d="M16.8 15.8 Q30 13.6, 43.2 15.8" fill="none" stroke="#eab308" stroke-width="1.2"/>
          <path d="M30 12.6 L31 14.8 L33.2 15.8 L31 16.8 L30 19 L29 16.8 L26.8 15.8 L29 14.8 Z" fill="#fef08a" stroke="${stroke}" stroke-width="0.8" stroke-linejoin="round"/>
          <path d="M30 4.5 L27.3 2.5 L27.8 5.4 Z M30 4.5 L32.7 2.5 L32.2 5.4 Z" fill="#f472b6" stroke="${stroke}" stroke-width="0.75" stroke-linejoin="round"/>
          <circle cx="30" cy="4.5" r="1.15" fill="#fef08a" stroke="${stroke}" stroke-width="0.65"/>
        </svg>
      </div>`;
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
      </svg>
      <div class="gp-svg-layer gp-pw-head">
        <svg viewBox="0 0 56 54" aria-hidden="true">
          <defs>
            <linearGradient id="gp-toy-bam-s" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#fde68a"/>
              <stop offset="55%" stop-color="#e9b86c"/>
              <stop offset="100%" stop-color="#b9833a"/>
            </linearGradient>
          </defs>
          <rect x="26.3" y="21" width="3.4" height="24.8" rx="1.7" fill="url(#gp-toy-bam-s)" stroke="${stroke}" stroke-width="1.15"/>
          <line x1="26.5" y1="31.5" x2="29.5" y2="31.5" stroke="${stroke}" stroke-width="0.95"/>
          <line x1="26.5" y1="39" x2="29.5" y2="39" stroke="${stroke}" stroke-width="0.95"/>
        </svg>
        <div class="gp-svg-layer gp-pw-blades"><svg viewBox="0 0 56 54" aria-hidden="true">
          <defs>
            <linearGradient id="gp-toy-pw-1b" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#a7f3d0"/><stop offset="100%" stop-color="${mintA}"/>
            </linearGradient>
            <linearGradient id="gp-toy-pw-2b" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#bae6fd"/><stop offset="100%" stop-color="${skyA}"/>
            </linearGradient>
            <linearGradient id="gp-toy-pw-3b" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#fef9c3"/><stop offset="100%" stop-color="${lemA}"/>
            </linearGradient>
            <linearGradient id="gp-toy-pw-4b" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#f3e8ff"/><stop offset="100%" stop-color="${lilA}"/>
            </linearGradient>
          </defs>
          <g>
            <polygon points="28,21 28,6.5 39.2,13.6 33.8,21" fill="url(#gp-toy-pw-1b)" stroke="${stroke}" stroke-width="1.2" stroke-linejoin="round"/>
            <polygon points="28,21 39.2,13.6 33.8,21" fill="${mintB}" opacity="0.62" stroke="${stroke}" stroke-width="0.95" stroke-linejoin="round"/>
            <line x1="28" y1="21" x2="39.2" y2="13.6" stroke="${stroke}" stroke-width="0.9" opacity="0.72"/>
            <line x1="29.6" y1="9.2" x2="36.2" y2="13.3" stroke="rgba(255,255,255,0.72)" stroke-width="1" stroke-linecap="round"/>
          </g>
          <g transform="rotate(90 28 21)">
            <polygon points="28,21 28,6.5 39.2,13.6 33.8,21" fill="url(#gp-toy-pw-2b)" stroke="${stroke}" stroke-width="1.2" stroke-linejoin="round"/>
            <polygon points="28,21 39.2,13.6 33.8,21" fill="${skyB}" opacity="0.58" stroke="${stroke}" stroke-width="0.95" stroke-linejoin="round"/>
            <line x1="28" y1="21" x2="39.2" y2="13.6" stroke="${stroke}" stroke-width="0.9" opacity="0.72"/>
            <line x1="29.6" y1="9.2" x2="36.2" y2="13.3" stroke="rgba(255,255,255,0.72)" stroke-width="1" stroke-linecap="round"/>
          </g>
          <g transform="rotate(180 28 21)">
            <polygon points="28,21 28,6.5 39.2,13.6 33.8,21" fill="url(#gp-toy-pw-3b)" stroke="${stroke}" stroke-width="1.2" stroke-linejoin="round"/>
            <polygon points="28,21 39.2,13.6 33.8,21" fill="${lemB}" opacity="0.55" stroke="${stroke}" stroke-width="0.95" stroke-linejoin="round"/>
            <line x1="28" y1="21" x2="39.2" y2="13.6" stroke="${stroke}" stroke-width="0.9" opacity="0.72"/>
            <line x1="29.6" y1="9.2" x2="36.2" y2="13.3" stroke="rgba(255,255,255,0.78)" stroke-width="1" stroke-linecap="round"/>
          </g>
          <g transform="rotate(270 28 21)">
            <polygon points="28,21 28,6.5 39.2,13.6 33.8,21" fill="url(#gp-toy-pw-4b)" stroke="${stroke}" stroke-width="1.2" stroke-linejoin="round"/>
            <polygon points="28,21 39.2,13.6 33.8,21" fill="${lilB}" opacity="0.55" stroke="${stroke}" stroke-width="0.95" stroke-linejoin="round"/>
            <line x1="28" y1="21" x2="39.2" y2="13.6" stroke="${stroke}" stroke-width="0.9" opacity="0.72"/>
            <line x1="29.6" y1="9.2" x2="36.2" y2="13.3" stroke="rgba(255,255,255,0.72)" stroke-width="1" stroke-linecap="round"/>
          </g>
        </svg></div>
        <div class="gp-svg-layer"><svg viewBox="0 0 56 54" aria-hidden="true">
          <circle cx="28" cy="21" r="3.4" fill="#fff1d6" stroke="${stroke}" stroke-width="1.25"/>
          <circle cx="26.9" cy="19.9" r="1.05" fill="#ffffff"/>
        </svg></div>
      </div>`;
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
      </svg>
      <div class="gp-svg-layer gp-cloud"><svg viewBox="0 0 110 44" aria-hidden="true">
        <path d="M18 24 H44 A6 6 0 0 0 43 14 A8 8 0 0 0 28 13 A6 6 0 0 0 18 24 Z" fill="${col}" opacity="0.22"/>
      </svg></div>`;
    }
    return `<svg viewBox="0 0 110 44" aria-hidden="true">
      ${isClear ? '<circle cx="88" cy="16" r="9" fill="#fde047" opacity="0.78"/><circle cx="88" cy="16" r="15" fill="#fef08a" opacity="0.24"/>' : ''}
    </svg>
    <div class="gp-svg-layer gp-cloud"><svg viewBox="0 0 110 44" aria-hidden="true">
      <path d="M22 28 H54 A7 7 0 0 0 53 16 A9 9 0 0 0 36 14 A6.5 6.5 0 0 0 22 28 Z" fill="rgba(255,255,255,0.72)" stroke="rgba(148,163,184,0.22)" stroke-width="1"/>
    </svg></div>`;
  }

  /* 零素材纯 Web Audio 环境白噪音引擎（雨声 / 炉火 / 猫呼噜 + 专注番茄温柔淡入淡出） */
  const ambient = { ctx: null, mode: 'off', src: null, gain: null, crackleTimer: 0, fadeTimer: 0, targetGain: 0.04 };
  function stopAmbient(immediate = false) {
    if (ambient.crackleTimer) { window.clearInterval(ambient.crackleTimer); ambient.crackleTimer = 0; }
    if (ambient.fadeTimer) { window.clearTimeout(ambient.fadeTimer); ambient.fadeTimer = 0; }
    if (ambient.closingTimer) { window.clearTimeout(ambient.closingTimer); ambient.closingTimer = 0; }
    if (immediate && ambient.closingCtx) {
      try { if (ambient.closingSrc) ambient.closingSrc.stop(); } catch (_) {}
      try { ambient.closingCtx.close().catch(() => {}); } catch (_) {}
      ambient.closingCtx = null; ambient.closingSrc = null;
    }
    if (!immediate && ambient.ctx && ambient.gain && ambient.ctx.state === 'running') {
      try {
        const ctx = ambient.ctx;
        const g = ambient.gain;
        const t0 = ctx.currentTime;
        g.gain.cancelScheduledValues(t0);
        g.gain.setValueAtTime(Math.max(0.0001, g.gain.value), t0);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.85);
        ambient.mode = 'off';
        const oldSrc = ambient.src;
        ambient.ctx = null; ambient.src = null; ambient.gain = null;
        ambient.closingCtx = ctx; ambient.closingSrc = oldSrc;
        ambient.closingTimer = window.setTimeout(() => {
          ambient.closingTimer = 0;
          try { if (oldSrc) oldSrc.stop(); } catch (_) {}
          try { ctx.close().catch(() => {}); } catch (_) {}
          if (ambient.closingCtx === ctx) { ambient.closingCtx = null; ambient.closingSrc = null; }
        }, 920);
        return;
      } catch (_) {}
    }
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
    if (pref === 'off') return 'off';
    // 若开启了专注番茄但当前未运行，则暂停环境音（点「开始」时自动温柔淡入，结束/暂停自动淡出）
    if (state.prefs.pomo > 0 && !state.pomoRunning) return 'off';
    if (pref !== 'auto') return pref;
    if (state.prefs.weatherEnabled && state.weatherInfo?.kind === 'rain') return 'rain';
    if (getActiveSeason() === 'winter') return 'hearth';
    if (getSkyPeriod() === 'night') return 'purr';
    return 'off';
  }
  function syncAmbientAudio() {
    const want = resolveAmbientMode();
    if (want === ambient.mode) {
      if (want !== 'off' && ambient.ctx && ambient.ctx.state === 'suspended') {
        try { ambient.ctx.resume().catch(() => {}); } catch (_) {}
      }
      return;
    }
    stopAmbient(false);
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
      let targetG = 0.04;
      if (want === 'rain') {
        filter.type = 'bandpass';
        filter.frequency.value = 1100;
        filter.Q.value = 0.65;
        targetG = 0.032;
      } else if (want === 'hearth') {
        filter.type = 'lowpass';
        filter.frequency.value = 420;
        targetG = 0.045;
      } else {
        filter.type = 'lowpass';
        filter.frequency.value = 140;
        targetG = 0.055;
        const lfo = ctx.createOscillator();
        const lfoG = ctx.createGain();
        lfo.frequency.value = 1.15;
        lfoG.gain.value = 0.025;
        lfo.connect(lfoG);
        lfoG.connect(gain.gain);
        lfo.start();
      }
      const tNow = ctx.currentTime;
      gain.gain.setValueAtTime(0.0001, tNow);
      gain.gain.exponentialRampToValueAtTime(targetG, tNow + 1.1);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start();
      ambient.ctx = ctx;
      ambient.src = src;
      ambient.gain = gain;
      ambient.mode = want;
      ambient.targetGain = targetG;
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
      stopAmbient(true);
    }
  }
  let lastStyledBox = null;
  let nextSeasonDropAt = Date.now() + 700;
  let activeSeasonParticles = 0;
  const MAX_SEASON_PARTICLES = 12;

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

  const _setStyle = (el, prop, val) => {
    if (el.style[prop] !== val) el.style[prop] = val;
  };
  const _setClass = (el, cls) => {
    if (el.className !== cls) el.className = cls;
  };
  const _setDataset = (el, key, val) => {
    if (el.dataset[key] !== val) el.dataset[key] = val;
  };
  const _toggleClass = (el, cls, on) => {
    if (el.classList.contains(cls) !== on) el.classList.toggle(cls, on);
  };
  let _cachedBoxRadiusEl = null;
  let _cachedBoxRadiusVal = '13px';
  let _cachedBoxRadiusAt = 0;
  let _lastFloorGeomKey = '';
  let _lastHiddenState = false;

  function syncFloor(boxEl, rect, isDark, hide) {
    const season = getActiveSeason();
    const minPct = getTightestPct(state.quota);
    const showLowAura = Boolean(!hide && boxEl && state.prefs.aura && minPct != null && minPct < 15);
    if (boxEl) {
      if (showLowAura) {
        if (boxEl.getAttribute('data-gp-low') !== '1') boxEl.setAttribute('data-gp-low', '1');
      } else if (boxEl.hasAttribute('data-gp-low')) {
        boxEl.removeAttribute('data-gp-low');
      }
    }
    if (hide || !season || !rect || !boxEl) {
      if (!_lastHiddenState || _lastFloorGeomKey !== 'hidden') {
        _lastHiddenState = true;
        _lastFloorGeomKey = 'hidden';
        _setStyle(floorEl, 'opacity', '0');
        _setStyle(propEl, 'opacity', '0');
        _setStyle(propEl, 'pointerEvents', 'none');
        _setStyle(toyEl, 'opacity', '0');
        _setStyle(toyEl, 'pointerEvents', 'none');
        _toggleClass(toyGlowEl, 'is-show', false);
        _setStyle(skyEl, 'opacity', '0');
        _setStyle(frameEl, 'opacity', '0');
        if (frameEl.hasAttribute('data-season')) frameEl.removeAttribute('data-season');
        _toggleClass(frameEl, 'gp-focused', false);
      }
      if (!showLowAura) clearBoxSeasonAttr();
      else {
        if (boxEl?.hasAttribute('data-gp-season')) boxEl.removeAttribute('data-gp-season');
        lastStyledBox = boxEl;
      }
      return;
    }
    _lastHiddenState = false;

    // 同步可逆外框季节微晕属性
    if (lastStyledBox && lastStyledBox !== boxEl && lastStyledBox.isConnected) {
      lastStyledBox.removeAttribute('data-gp-season');
    }
    if (boxEl.getAttribute('data-gp-season') !== season) {
      boxEl.setAttribute('data-gp-season', season);
    }
    lastStyledBox = boxEl;

    // 同步输入框贴合季节覆层（仅在几何尺寸/主题/焦点/季节变化时写 DOM，避免每帧强制回流）
    const bw = Math.max(120, Math.round(rect.width));
    const bh = Math.max(40, Math.round(rect.height));
    const bl = Math.round(rect.left);
    const bt = Math.round(rect.top);
    const nowR = Date.now();
    if (boxEl !== _cachedBoxRadiusEl || nowR - _cachedBoxRadiusAt > 1500) {
      _cachedBoxRadiusEl = boxEl;
      _cachedBoxRadiusAt = nowR;
      _cachedBoxRadiusVal = getComputedStyle(boxEl).borderRadius || '13px';
    }
    const radius = _cachedBoxRadiusVal;
    const isFocused = boxEl.matches(':focus-within');
    const period = getSkyPeriod();
    const isClear = !state.prefs.weatherEnabled || !state.weatherInfo || state.weatherInfo.kind === 'clear';
    const toyPctKey = state.prefs.toyPct == null ? 'def' : state.prefs.toyPct.toFixed(3);
    const geomKey = `${season}|${bl}|${bt}|${bw}|${bh}|${radius}|${isFocused ? 1 : 0}|${isDark ? 1 : 0}|${toyPctKey}|${period}|${isClear ? 1 : 0}`;
    if (geomKey === _lastFloorGeomKey) return;
    _lastFloorGeomKey = geomKey;

    _setStyle(frameEl, 'left', `${bl}px`);
    _setStyle(frameEl, 'top', `${bt}px`);
    _setStyle(frameEl, 'width', `${bw}px`);
    _setStyle(frameEl, 'height', `${bh}px`);
    _setStyle(frameEl, 'borderRadius', radius);
    _setDataset(frameEl, 'season', season);
    _setStyle(frameEl, 'opacity', '1');
    _toggleClass(frameEl, 'gp-focused', isFocused);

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
    if (reducedMotion || document.hidden || !rect || activeSeasonParticles >= MAX_SEASON_PARTICLES) return;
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
    if (reducedMotion || document.hidden || !rect || activeSeasonParticles >= MAX_SEASON_PARTICLES) return;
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

  let _cachedDarkVal = false;
  let _cachedDarkAt = 0;
  function detectDarkMode(force = false) {
    const nowD = Date.now();
    if (!force && nowD - _cachedDarkAt < 1500) return _cachedDarkVal;
    _cachedDarkAt = nowD;
    const ds = document.documentElement.dataset;
    if (ds.agThemeMode === 'dark' || ds.theme === 'dark') { _cachedDarkVal = true; return true; }
    if (ds.agThemeMode === 'light' || ds.theme === 'light') { _cachedDarkVal = false; return false; }
    const cls = `${document.documentElement.className} ${document.body.className}`;
    if (/\bdark(-theme)?\b/i.test(cls)) { _cachedDarkVal = true; return true; }
    const bg = getComputedStyle(document.body).backgroundColor;
    const m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if (m) {
      const lum = (0.299 * +m[1] + 0.587 * +m[2] + 0.114 * +m[3]) / 255;
      _cachedDarkVal = lum < 0.45;
      return _cachedDarkVal;
    }
    _cachedDarkVal = false;
    return false;
  }

  let _cachedComposerEl = null;
  let _cachedComposerRes = null;
  let _cachedComposerAt = 0;
  function findComposer(force = false) {
    const nowC = Date.now();
    const hot = Boolean(state.dragging || state.mode === 'fall' || state.mode === 'land' || state.mode === 'walk' || state.gameActive || state.bubbleOpen);
    if (!force && !hot && _cachedComposerEl && _cachedComposerEl.isConnected && nowC - _cachedComposerAt < 350) {
      return _cachedComposerRes;
    }
    _cachedComposerAt = nowC;
    if (!_cachedComposerEl || !_cachedComposerEl.isConnected) {
      _cachedComposerEl = document.getElementById('antigravity.agentSidePanelInputBox')
        || document.querySelector('[id*="agentSidePanelInputBox"]');
    }
    const el = _cachedComposerEl;
    if (!el) { _cachedComposerRes = null; return null; }
    const r = el.getBoundingClientRect();
    if (r.width < 120 || r.height < 24 || r.bottom < 0 || r.top > window.innerHeight) {
      _cachedComposerRes = null;
      return null;
    }
    _cachedComposerRes = { el, rect: r };
    return _cachedComposerRes;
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

  let _ffCacheVal = 0;
  let _ffCacheAt = 0;
  function getNearestFireflyOffset() {
    if (reducedMotion || !actor.isConnected) return 0;
    const nowF = Date.now();
    if (nowF - _ffCacheAt < 150) return _ffCacheVal;
    _ffCacheAt = nowF;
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
    _ffCacheVal = bestDist < 210 ? Math.max(-5.5, Math.min(5.5, bestDx / 28)) : 0;
    return _ffCacheVal;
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
        <div class="gp-bd-head" style="gap:4px">
          <span class="gp-bd-lv" style="white-space:nowrap">♥ Lv.${lv}</span>
          <div style="display:flex;align-items:center;gap:4px;min-width:0">
            <span class="gp-bd-streak" style="font-size:9px;white-space:nowrap">${escapeHtml(tr.bondDayBadge(days).replace(/\s+/g, ''))}·🔥${escapeHtml(tr.bondStreak(state.bond.streak || 1).replace(/\s+/g, ''))}</span>
            <button type="button" class="gp-card-btn" id="gp-share-card-btn" style="padding:2px 5px;font-size:9px;white-space:nowrap">📷 ${escapeHtml(tr.shareCardBtn)}</button>
            <button type="button" class="gp-card-btn" id="gp-recap-card-btn" style="padding:2px 5px;font-size:9px;white-space:nowrap">📊 ${escapeHtml(tr.recapBtn)}</button>
          </div>
        </div>
        <div class="gp-bd-xp-row"><div class="gp-bd-xp-track"><div class="gp-bd-xp-fill" style="width:${pct}%"></div></div><span class="gp-bd-xp-txt">${escapeHtml(xpTxt)}</span></div>
        <div class="gp-bd-perks">
          <span class="gp-perk-pill${lv >= 3 ? ' is-unlocked' : ''}">🌈 ${escapeHtml(tr.perkTrail)}</span>
          <span class="gp-perk-pill${lv >= 5 ? ' is-unlocked' : ''}">💬 ${escapeHtml(tr.perkCrown)}</span>
        </div>
        <div class="gp-card-themes" id="gp-card-themes">
          ${['polaroid', 'starlight', 'frost', 'sakura'].map((k) => `<button type="button" class="gp-ct-btn${(state.prefs.cardTheme || 'polaroid') === k ? ' on' : ''}" data-ct="${k}">${escapeHtml((tr.cardThemes && tr.cardThemes[k]) || k)}</button>`).join('')}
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
    const recapBtn = document.getElementById('gp-recap-card-btn');
    if (recapBtn) {
      recapBtn.onclick = (ev) => {
        ev.stopPropagation();
        exportRecapPoster();
      };
    }
    const ctWrap = document.getElementById('gp-card-themes');
    if (ctWrap) {
      ctWrap.onclick = (ev) => {
        const btn = ev.target.closest('button[data-ct]');
        if (!btn) return;
        ev.stopPropagation();
        state.prefs.cardTheme = btn.dataset.ct || 'polaroid';
        savePrefs(state.prefs);
        renderBondDrawer();
      };
    }
  }

  function renderWardrobe() {
    if (!wardrobeEl || !wdGridEl) return;
    const tr = L();
    const isZh = state.prefs.lang === 'zh';
    if (wdTitleTxt) wdTitleTxt.textContent = tr.wardrobeTitle;
    wdDailyLbl.textContent = tr.wardrobeDaily;
    wdDailyChk.checked = Boolean(state.prefs.randomDaily);
    wdImpBtn.textContent = tr.wardrobeImport;
    const list = ['default', ...OUTFIT_ORDER.filter((k) => k !== 'auto' && k !== 'default' && hasOutfitPack(k))];
    list.forEach((k) => { if (k !== 'default') ensurePackLoaded(k); });
    const activePref = state.prefs.outfit || 'auto';
    const activeReal = getActiveOutfit();
    const fallbackNames = {
      default: isZh ? '星轨常服' : 'Default',
      santa: isZh ? '圣诞' : 'Santa',
      cny: isZh ? '新年' : 'CNY',
      moon: isZh ? '中秋' : 'Moon',
      witch: isZh ? '万圣魔女' : 'Witch',
      jk: isZh ? '水手服 JK' : 'JK Sailor',
      lolita: isZh ? '洛丽塔' : 'Lolita',
    };
    wdGridEl.innerHTML = list.map((k) => {
      const meta = CUSTOM_PACK_META[k];
      const name = meta ? (isZh ? meta.nameZh : meta.name) : (fallbackNames[k] || k);
      const src = (k === 'default' ? F.sit_idle : F[`${k}_sit_idle`]) || F.sit_idle || '';
      const isOn = activePref === k || (activePref === 'auto' && activeReal === k);
      return `<button type="button" class="gp-wd-card${isOn ? ' on' : ''}" data-wd-outfit="${escapeHtml(k)}">${src ? `<img src="${src}" alt="" />` : ''}<span>${escapeHtml(name)}</span></button>`;
    }).join('');
  }

  function exportRecapPoster() {
    try {
      const isZh = state.prefs.lang === 'zh';
      const canvas = document.createElement('canvas');
      canvas.width = 540;
      canvas.height = 720;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const theme = state.prefs.cardTheme || 'polaroid';
      const bgMap = {
        polaroid: ['#f5f0ff', '#fff9fc', '#4c1d95', '#6b5b8c'],
        starlight: ['#1e1b4b', '#312e81', '#fef08a', '#c7d2fe'],
        frost: ['#e0f2fe', '#f8fafc', '#0369a1', '#475569'],
        sakura: ['#ffe4e6', '#fff1f2', '#be123c', '#881337'],
      };
      const [c1, c2, fg, sub] = bgMap[theme] || bgMap.polaroid;
      const g = ctx.createLinearGradient(0, 0, 540, 720);
      g.addColorStop(0, c1);
      g.addColorStop(1, c2);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 540, 720);
      ctx.strokeStyle = theme === 'starlight' ? 'rgba(255,255,255,0.22)' : 'rgba(139,108,224,0.28)';
      ctx.lineWidth = 3;
      ctx.strokeRect(20, 20, 500, 680);

      const b = state.bond || {};
      const days = Math.max(1, dateDiffDays(b.firstDay || localDateStr(), localDateStr()) + 1);
      const lv = getBondLevel(b.xp || 0);
      const counts = b.outfitCounts || {};
      const favKey = Object.entries(counts).sort((a, z) => z[1] - a[1])[0]?.[0] || getActiveOutfit();
      const favMeta = CUSTOM_PACK_META[favKey];
      const favName = favMeta ? (isZh ? favMeta.nameZh : favMeta.name) : favKey;
      const lateHr = typeof b.latestCodingHour === 'number' && b.latestCodingHour >= 0 ? `${String(b.latestCodingHour).padStart(2, '0')}:xx` : '--';
      const totalSent = Math.max(b.totalSent || 0, state.todayStats?.sent || 0);
      const totalDone = Math.max(b.totalDone || 0, state.todayStats?.done || 0);
      const totalFocus = Math.max(b.totalFocusMin || 0, state.todayStats?.focusMin || 0);
      const totalFed = Math.max(b.totalFed || 0, state.todayStats?.fed || 0);
      const achDone = ACHIEVEMENTS.filter((a) => a.check(b)).length;

      ctx.fillStyle = fg;
      ctx.font = 'bold 28px "Segoe UI","Microsoft YaHei UI",sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(isZh ? '✦ Gemini娘 · 陪伴月报' : '✦ Gemini-chan · Companion Recap', 270, 74);
      ctx.fillStyle = sub;
      ctx.font = '15px "Segoe UI","Microsoft YaHei UI",sans-serif';
      ctx.fillText(`${localDateStr()}  ·  Lv.${lv}  ·  ${days}${isZh ? '天' : 'd'}  ·  ${achDone}/${ACHIEVEMENTS.length} 🏆`, 270, 104);

      const drawStatsAndSave = () => {
        const tiles = [
          [isZh ? '累计发消息' : 'Messages', String(totalSent)],
          [isZh ? '完成任务' : 'Completed', String(totalDone)],
          [isZh ? '专注总分钟' : 'Focus Min', `${totalFocus}m`],
          [isZh ? '投喂次数' : 'Treats Fed', String(totalFed)],
          [isZh ? '最常穿服饰' : 'Fav Outfit', `${OUTFIT_ICONS[favKey] || '✦'} ${favName}`],
          [isZh ? '最晚编码时段' : 'Latest Hour', lateHr],
        ];
        tiles.forEach(([lbl, val], i) => {
          const x = 44 + (i % 2) * 234;
          const y = 398 + Math.floor(i / 2) * 86;
          ctx.fillStyle = theme === 'starlight' ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.78)';
          ctx.beginPath();
          ctx.roundRect(x, y, 218, 72, 14);
          ctx.fill();
          ctx.fillStyle = sub;
          ctx.font = '13px "Segoe UI","Microsoft YaHei UI",sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText(lbl, x + 16, y + 26);
          ctx.fillStyle = fg;
          ctx.font = 'bold 21px "Segoe UI","Microsoft YaHei UI",sans-serif';
          ctx.fillText(val, x + 16, y + 56);
        });
        ctx.textAlign = 'center';
        ctx.fillStyle = sub;
        ctx.font = '13px "Segoe UI","Microsoft YaHei UI",sans-serif';
        ctx.fillText(isZh ? '感谢每一次并肩写代码 ✦ gemini-pet' : 'Thanks for coding together ✦ gemini-pet', 270, 680);

        const a = document.createElement('a');
        a.href = canvas.toDataURL('image/png');
        a.download = `gemini-chan-recap-${localDateStr()}.png`;
        a.click();
        playSfx('star');
        showToast(L().recapDone, 3200, true);
      };

      const outfit = getActiveOutfit();
      const src = (outfit !== 'default' && (F[`${outfit}_wave`] || F[`${outfit}_sit_happy`] || F[`${outfit}_sit_idle`])) || F.wave || F.sit_happy || F.sit_idle;
      if (src) {
        const im = new Image();
        im.onload = () => {
          const sc = Math.min(260 / im.width, 250 / im.height);
          const nw = im.width * sc;
          const nh = im.height * sc;
          ctx.drawImage(im, 270 - nw / 2, 376 - nh, nw, nh);
          drawStatsAndSave();
        };
        im.onerror = drawStatsAndSave;
        im.src = src;
      } else {
        drawStatsAndSave();
      }
    } catch (_) {}
  }

  function exportShareCard() {
    try {
      const isZh = state.prefs.lang === 'zh';
      const canvas = document.createElement('canvas');
      canvas.width = 540;
      canvas.height = 720;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const theme = state.prefs.cardTheme || 'polaroid';
      const THEMES = {
        polaroid: { bg: ['#f3e8ff', '#fce7f3', '#e0f2fe'], frame: '#ffffff', photo: ['#ede9fe', '#f5f3ff'], title: '#4c1d95', sub: '#db2777', muted: '#6e5f8f', card: '#f5f3ff', ftTitle: '#5e3fbf', ftText: '#473d63', foot: '#9ca3af', glyph: '✦', glyphCol: 'rgba(168, 85, 247, 0.25)' },
        starlight: { bg: ['#0f172a', '#1e1b4b', '#312e81'], frame: '#1e1b4b', photo: ['#171333', '#2e1065'], title: '#f5f3ff', sub: '#f9a8d4', muted: '#cbd5e1', card: 'rgba(255,255,255,0.08)', ftTitle: '#fde047', ftText: '#e2e8f0', foot: '#94a3b8', glyph: '★', glyphCol: 'rgba(254, 240, 138, 0.52)' },
        frost: { bg: ['#e0f2fe', '#dbeafe', '#ede9fe'], frame: 'rgba(255,255,255,0.92)', photo: ['#e0f2fe', '#f0f9ff'], title: '#0369a1', sub: '#6366f1', muted: '#475569', card: '#f0f9ff', ftTitle: '#0284c7', ftText: '#334155', foot: '#64748b', glyph: '❄', glyphCol: 'rgba(56, 189, 248, 0.42)' },
        sakura: { bg: ['#fff1f2', '#fce7f3', '#fef3c7'], frame: '#fffaf5', photo: ['#fce7f3', '#fff1f5'], title: '#9d174d', sub: '#db2777', muted: '#831843', card: '#fff1f5', ftTitle: '#be185d', ftText: '#5c2c44', foot: '#b07b92', glyph: '🌸', glyphCol: 'rgba(244, 114, 182, 0.42)' },
      };
      const th = THEMES[theme] || THEMES.polaroid;

      const grad = ctx.createLinearGradient(0, 0, 540, 720);
      grad.addColorStop(0, th.bg[0]);
      grad.addColorStop(0.55, th.bg[1]);
      grad.addColorStop(1, th.bg[2]);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 540, 720);

      // Subtle decorative theme glyphs
      ctx.fillStyle = th.glyphCol;
      ctx.font = 'bold 24px sans-serif';
      [[38, 56], [478, 74], [54, 666], [468, 650], [270, 32]].forEach(([x, y]) => ctx.fillText(th.glyph, x, y));

      // Frame card
      ctx.save();
      ctx.shadowColor = theme === 'starlight' ? 'rgba(0, 0, 0, 0.45)' : 'rgba(76, 29, 149, 0.16)';
      ctx.shadowBlur = 28;
      ctx.shadowOffsetY = 12;
      ctx.fillStyle = th.frame;
      ctx.beginPath();
      ctx.roundRect(42, 42, 456, 636, 24);
      ctx.fill();
      if (theme === 'starlight') {
        ctx.strokeStyle = 'rgba(196, 181, 253, 0.35)';
        ctx.lineWidth = 2;
        ctx.stroke();
      } else if (theme === 'frost') {
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.65)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.restore();

      // Inner photo backdrop
      const pGrad = ctx.createLinearGradient(66, 66, 474, 430);
      pGrad.addColorStop(0, th.photo[0]);
      pGrad.addColorStop(1, th.photo[1]);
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

        ctx.fillStyle = th.title;
        ctx.font = '700 28px "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(isZh ? `Gemini娘 · Lv.${lv}` : `Gemini-chan · Lv.${lv}`, 74, 478);

        ctx.fillStyle = th.sub;
        ctx.font = '600 16px "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(isZh ? `第 ${days} 天 · 连签 ${state.bond.streak || 1} 天` : `Day ${days} · Streak ${state.bond.streak || 1}d`, 466, 476);

        ctx.fillStyle = th.muted;
        ctx.font = '500 15px "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(isZh ? `成就 ${earned}/8  ·  发消息 ${s.sent}  ·  专注 ${s.focusMin}m  ·  投喂 ${s.fed}` : `Badges ${earned}/8  ·  Sent ${s.sent}  ·  Focus ${s.focusMin}m  ·  Fed ${s.fed}`, 74, 514);

        ctx.fillStyle = th.card;
        ctx.beginPath();
        ctx.roundRect(70, 540, 400, 82, 12);
        ctx.fill();
        ctx.fillStyle = th.ftTitle;
        ctx.font = '700 15px "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.fillText(isZh ? `🎴 今日运势：${f.tierZh}` : `🎴 Fortune: ${f.tierEn}`, 88, 570);
        ctx.fillStyle = th.ftText;
        ctx.font = '500 14px "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.fillText(isZh ? `宜：${f.doZh}  |  忌：${f.noZh}` : `Do: ${f.doEn}  |  Avoid: ${f.noEn}`, 88, 600);

        ctx.fillStyle = th.foot;
        ctx.font = '500 13px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`gemini-pet · ${theme} · ${localDateStr()}`, 270, 654);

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
    if (reducedMotion || document.hidden || !state.prefs.weatherEnabled || !state.weatherInfo || !rect) return;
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
    // 累计月报统计（最常穿服饰 / 最晚编码时段 / 总次数）
    if (state.bond) {
      const mapField = { sent: 'totalSent', done: 'totalDone', focusMin: 'totalFocusMin', fed: 'totalFed' };
      const tk = mapField[field];
      if (tk) state.bond[tk] = (state.bond[tk] || 0) + delta;
      if (!state.bond.outfitCounts || typeof state.bond.outfitCounts !== 'object') state.bond.outfitCounts = {};
      const actO = getActiveOutfit();
      state.bond.outfitCounts[actO] = (state.bond.outfitCounts[actO] || 0) + 1;
      const hr = new Date().getHours();
      if (hr >= 0 && hr <= 4) {
        if (state.bond.latestCodingHour < 0 || state.bond.latestCodingHour > 4 || hr > state.bond.latestCodingHour) {
          state.bond.latestCodingHour = hr;
        }
      } else if (state.bond.latestCodingHour < 0 || (state.bond.latestCodingHour >= 5 && hr > state.bond.latestCodingHour)) {
        state.bond.latestCodingHour = hr;
      }
      saveBond(state.bond);
    }
    if (state.activeTab === 'notes') renderStatsCard();
  }

  function daysUntilMmDd(mmdd) {
    const m = /^(\d{2})-(\d{2})$/.exec(mmdd || '');
    if (!m) return null;
    const mm = Number(m[1]);
    const dd = Number(m[2]);
    if (mm < 1 || mm > 12 || dd < 1 || dd > 31) return null;
    const nowD = new Date();
    const today0 = new Date(nowD.getFullYear(), nowD.getMonth(), nowD.getDate());
    const makeValid = (yr) => {
      const d = new Date(yr, mm - 1, dd);
      return (d.getMonth() === mm - 1 && d.getDate() === dd) ? d : null;
    };
    let target = makeValid(nowD.getFullYear());
    if (!target || target < today0) {
      for (let off = 1; off <= 4; off++) {
        const cand = makeValid(nowD.getFullYear() + off);
        if (cand && cand >= today0) { target = cand; break; }
      }
    }
    if (!target) return null;
    return Math.round((target - today0) / 86_400_000);
  }

  function syncHeaderCountdown() {
    if (!cdHeadEl) return;
    const tr = L();
    const list = [
      { ico: '🎄', name: tr.cdXmas, mmdd: '12-25' },
      { ico: '🎆', name: tr.cdNY, mmdd: '01-01' },
      { ico: '🌕', name: tr.cdMoon, mmdd: '09-15' },
      { ico: '🎃', name: tr.cdWitch, mmdd: '10-31' },
    ].map((x) => ({ ...x, d: daysUntilMmDd(x.mmdd) })).filter((x) => x.d != null);
    if (state.prefs.birthday) {
      const bd = daysUntilMmDd(state.prefs.birthday);
      if (bd != null) list.push({ ico: '🎂', name: tr.cdBday, mmdd: state.prefs.birthday, d: bd });
    }
    list.sort((a, b) => a.d - b.d);
    if (!list.length) {
      cdHeadEl.classList.remove('is-show');
      return;
    }
    const fmt = (x) => `${x.ico} ${x.d === 0 ? tr.cdToday(x.name) : tr.cdDays(x.name, x.d)}`;
    cdHeadEl.textContent = fmt(list[0]);
    cdHeadEl.title = list.slice(0, 3).map(fmt).join(' · ');
    cdHeadEl.classList.add('is-show');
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

  function closeMenuBranches() {
    menuEl.querySelectorAll('.gp-menu-branch').forEach((br) => {
      br.classList.remove('is-open', 'is-flip-left');
      const sub = br.querySelector('.gp-submenu');
      if (sub) sub.style.top = '';
    });
  }

  function openMenuBranch(branchEl) {
    closeMenuBranches();
    if (!branchEl) return;
    branchEl.classList.add('is-open');
    const sub = branchEl.querySelector('.gp-submenu');
    if (!sub) return;
    sub.style.top = '-5px';
    const brRect = branchEl.getBoundingClientRect();
    const sw = sub.offsetWidth || 188;
    const sh = sub.offsetHeight || 160;
    if (brRect.right + sw + 12 > window.innerWidth && brRect.left - sw - 12 >= 0) {
      branchEl.classList.add('is-flip-left');
    } else if (brRect.right + sw + 12 > window.innerWidth) {
      branchEl.classList.add('is-flip-left');
      sub.style.right = 'auto';
      sub.style.left = `${Math.round(8 - brRect.left)}px`;
    } else {
      sub.style.right = '';
      sub.style.left = '';
    }
    const subTopAbs = brRect.top - 5;
    if (subTopAbs + sh > window.innerHeight - 10) {
      const shift = Math.min(brRect.top - 10, (subTopAbs + sh) - (window.innerHeight - 10));
      sub.style.top = `${Math.round(-5 - shift)}px`;
    }
  }

  function closeMenu() {
    state.menuOpen = false;
    closeMenuBranches();
    menuEl.classList.remove('gp-open');
  }

  function openMenu(x, y) {
    syncSettingsUI();
    closeMenuBranches();
    state.menuOpen = true;
    menuEl.classList.add('gp-open');
    const ar = actor.getBoundingClientRect();
    const mw = menuEl.offsetWidth || 192;
    const mh = menuEl.offsetHeight || 180;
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

  function getPoolMinPct(pool) {
    if (!pool) return null;
    const vals = [];
    if (pool.fiveHour && typeof pool.fiveHour.remainingPct === 'number') vals.push(pool.fiveHour.remainingPct);
    if (pool.weekly && typeof pool.weekly.remainingPct === 'number') vals.push(pool.weekly.remainingPct);
    return vals.length ? Math.min(...vals) : null;
  }

  function getTightestPct(q) {
    if (!q || !q.ok || !Array.isArray(q.pools) || !q.pools.length) return null;
    const fam = state.activeModelFamily;
    // 跟随当前所选模型池（3p = Claude / GPT，gemini = Gemini）；未识别时回退 Gemini 池或全池最小值
    if (fam === '3p') {
      const p3 = q.pools.find((p) => p.id === '3p');
      const v3 = getPoolMinPct(p3);
      if (v3 != null) return v3;
    }
    const gem = q.pools.find((p) => p.id === 'gemini');
    const vg = getPoolMinPct(gem);
    if (vg != null) return vg;
    const vals = [];
    for (const p of q.pools) {
      const vp = getPoolMinPct(p);
      if (vp != null) vals.push(vp);
    }
    return vals.length ? Math.min(...vals) : null;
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

