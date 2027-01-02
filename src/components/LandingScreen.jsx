// LandingScreen component: home page with 8-tile timer grid, 8-tile Elo grid, Hotspot banner, and Adjust mode button.
// Right now React renders this UI structure while public/game.js drives the live chess logic.
export default function LandingScreen() {
  return (
    <>
          <main id="configScreen" className="config-screen screen-view is-active">
            <div className="landing-container">
              <div className="landing-intro">
                <h1 id="landingHeading" className="landing-title">Select a time control</h1>
                <p id="landingSummary" className="landing-subtitle">Two Players &middot; Local</p>
                <button id="hotspotLandingBanner" type="button" className="hotspot-landing-banner" hidden aria-haspopup="dialog" aria-controls="configModal">
                  <span id="hotspotBannerDot" className="mp-dot" aria-hidden="true"></span>
                  <span id="hotspotBannerText">Tap to host or join a hotspot match</span>
                </button>
              </div>
      
              {/* 8-Tile Even Timer Grid (Hidden in Solo vs. Engine) */}
              <section id="timerGridSection" className="timer-section" aria-label="Time Controls">
                <div id="timerGrid" className="timer-grid" role="group" aria-label="Select match timer">
                  <button type="button" className="timer-tile" data-time-preset="1+0" style={{ '--tile-idx': 0 }}>
                    <span className="timer-value">1 + 0</span>
                    <span className="timer-label">Bullet</span>
                  </button>
                  <button type="button" className="timer-tile" data-time-preset="2+1" style={{ '--tile-idx': 1 }}>
                    <span className="timer-value">2 + 1</span>
                    <span className="timer-label">Bullet</span>
                  </button>
                  <button type="button" className="timer-tile" data-time-preset="3+2" style={{ '--tile-idx': 2 }}>
                    <span className="timer-value">3 + 2</span>
                    <span className="timer-label">Blitz</span>
                  </button>
                  <button type="button" className="timer-tile" data-time-preset="5+5" style={{ '--tile-idx': 3 }}>
                    <span className="timer-value">5 + 5</span>
                    <span className="timer-label">Blitz</span>
                  </button>
                  <button type="button" className="timer-tile" data-time-preset="10+15" style={{ '--tile-idx': 4 }}>
                    <span className="timer-value">10 + 15</span>
                    <span className="timer-label">Rapid</span>
                  </button>
                  <button type="button" className="timer-tile" data-time-preset="15+10" style={{ '--tile-idx': 5 }}>
                    <span className="timer-value">15 + 10</span>
                    <span className="timer-label">Rapid</span>
                  </button>
                  <button type="button" className="timer-tile" data-time-preset="none" style={{ '--tile-idx': 6 }}>
                    <span className="timer-value timer-infinity" aria-label="Unlimited">&infin;</span>
                    <span className="timer-label">Unlimited</span>
                  </button>
                  <button id="customTimerTile" type="button" className="timer-tile timer-tile-custom" data-time-preset="custom" style={{ '--tile-idx': 7 }}>
                    <span id="customTimerTileValue" className="timer-value">Custom</span>
                    <span id="customTimerTileLabel" className="timer-label">Set pace</span>
                  </button>
                </div>
              </section>
      
              {/* 8-Tile Even Elo Grid (Shown only in Solo vs. Engine) */}
              <section id="soloLaunchSection" className="timer-section" aria-label="Engine Strength" hidden>
                <div id="eloGrid" className="timer-grid elo-grid" role="group" aria-label="Select engine Elo">
                  <button type="button" className="timer-tile" data-elo="600" style={{ '--tile-idx': 0 }}>
                    <span className="timer-value">600</span>
                    <span className="timer-label">Elo</span>
                  </button>
                  <button type="button" className="timer-tile" data-elo="800" style={{ '--tile-idx': 1 }}>
                    <span className="timer-value">800</span>
                    <span className="timer-label">Elo</span>
                  </button>
                  <button type="button" className="timer-tile" data-elo="1000" style={{ '--tile-idx': 2 }}>
                    <span className="timer-value">1000</span>
                    <span className="timer-label">Elo</span>
                  </button>
                  <button type="button" className="timer-tile is-selected" data-elo="1100" style={{ '--tile-idx': 3 }}>
                    <span className="timer-value">1100</span>
                    <span className="timer-label">Elo</span>
                  </button>
                  <button type="button" className="timer-tile" data-elo="1300" style={{ '--tile-idx': 4 }}>
                    <span className="timer-value">1300</span>
                    <span className="timer-label">Elo</span>
                  </button>
                  <button type="button" className="timer-tile" data-elo="1500" style={{ '--tile-idx': 5 }}>
                    <span className="timer-value">1500</span>
                    <span className="timer-label">Elo</span>
                  </button>
                  <button type="button" className="timer-tile" data-elo="1700" style={{ '--tile-idx': 6 }}>
                    <span className="timer-value">1700</span>
                    <span className="timer-label">Elo</span>
                  </button>
                  <button type="button" className="timer-tile" data-elo="1900" style={{ '--tile-idx': 7 }}>
                    <span className="timer-value">1900</span>
                    <span className="timer-label">Elo</span>
                  </button>
                </div>
              </section>
      
              <div className="landing-foot">
                <button id="openConfigInlineBtn" type="button" className="config-trigger-link" aria-haspopup="dialog" aria-controls="configModal">
                  <svg className="ui-icon-sm config-trigger-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <line x1="4" y1="21" x2="4" y2="14"></line>
                    <line x1="4" y1="10" x2="4" y2="3"></line>
                    <line x1="12" y1="21" x2="12" y2="12"></line>
                    <line x1="12" y1="8" x2="12" y2="3"></line>
                    <line x1="20" y1="21" x2="20" y2="16"></line>
                    <line x1="20" y1="12" x2="20" y2="3"></line>
                    <line x1="1" y1="14" x2="7" y2="14"></line>
                    <line x1="9" y1="8" x2="15" y2="8"></line>
                    <line x1="17" y1="16" x2="23" y2="16"></line>
                  </svg>
                  <span>Adjust mode</span>
                  <svg className="ui-icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <polyline points="9 18 15 12 9 6"></polyline>
                  </svg>
                </button>

                <div id="landingSideGroup" className="inline-pill-group" role="group" aria-label="Choose side" hidden>
                  <button type="button" className="inline-pill-btn active" data-bot-side-choice="w" aria-pressed="true">White</button>
                  <button type="button" className="inline-pill-btn" data-bot-side-choice="b" aria-pressed="false">Black</button>
                  <button type="button" className="inline-pill-btn" data-bot-side-choice="random" aria-pressed="false">Random</button>
                </div>

                <div id="landingFormatGroup" className="inline-pill-group" role="group" aria-label="Choose four-player format" hidden>
                  <button type="button" className="inline-pill-btn active" data-format-choice="ffa" aria-pressed="true">Free-for-All</button>
                  <button type="button" className="inline-pill-btn" data-format-choice="teams" aria-pressed="false">Teams</button>
                </div>

                <select id="botSideSelect" className="sr-only" aria-hidden="true" tabIndex={-1} defaultValue="w">
                  <option value="w">White</option>
                  <option value="b">Black</option>
                  <option value="random">Random</option>
                </select>
                <select id="fourPlayerVariantSelect" className="sr-only" aria-hidden="true" tabIndex={-1} defaultValue="ffa">
                  <option value="ffa">Free-for-All</option>
                  <option value="teams">Partnership (Red &amp; Yellow vs. Blue &amp; Green)</option>
                </select>
              </div>
      
              {/* Hidden trigger kept wired for compatibility */}
              <button id="startMatchBtn" type="button" hidden>Start Match</button>
            </div>
          </main>
    </>
  );
}
