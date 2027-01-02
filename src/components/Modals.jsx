// Modals component: all popup sheets (Adjust Mode/Hotspot, Settings, Custom Time, Resign, Leave/Exit, Game Over, Promotion).
// Right now React renders this UI structure while public/game.js drives the live chess logic.
export default function Modals() {
  return (
    <>
        <div id="configModal" className="modal-backdrop sheet-backdrop" role="dialog" aria-modal="true" aria-labelledby="configModalTitle" hidden>
          <div className="modal-card modal-wide sheet-card">
            <div className="sheet-handle" aria-hidden="true"></div>
            <div className="modal-head">
              <h3 id="configModalTitle">Adjust Mode</h3>
              <button id="closeConfigModalBtn" type="button" className="btn btn-ghost btn-xs icon-close-btn" aria-label="Close mode setup">✕</button>
            </div>
      
            <fieldset id="settingsPanel" className="settings-panel sheet-body" aria-label="Match Configuration">
              <div className="settings-section">
                <div id="modeTileList" className="mode-tile-list" role="group" aria-label="Choose game mode">
                  <button type="button" className="mode-tile-btn is-active" data-mode-choice="2p" aria-pressed="true">
                    <span className="mode-tile-title">Two Players</span>
                    <span className="mode-tile-sub">Local</span>
                  </button>
                  <button type="button" className="mode-tile-btn" data-mode-choice="1vbot" aria-pressed="false">
                    <span className="mode-tile-title">Solo vs. Engine</span>
                    <span className="mode-tile-sub">AI Opponent</span>
                  </button>
                  <button type="button" className="mode-tile-btn" data-mode-choice="3p" aria-pressed="false">
                    <span className="mode-tile-title">Three Players</span>
                    <span className="mode-tile-sub">Triad Board</span>
                  </button>
                  <button type="button" className="mode-tile-btn" data-mode-choice="4p" aria-pressed="false">
                    <span className="mode-tile-title">Four Players</span>
                    <span className="mode-tile-sub">Quartet Board</span>
                  </button>
                  <button type="button" className="mode-tile-btn" data-mode-choice="wifi2" aria-pressed="false">
                    <span className="mode-tile-title">Hotspot &middot; 2P</span>
                    <span className="mode-tile-sub">LAN / Offline</span>
                  </button>
                  <button type="button" className="mode-tile-btn" data-mode-choice="wifi3" aria-pressed="false">
                    <span className="mode-tile-title">Hotspot &middot; 3P</span>
                    <span className="mode-tile-sub">LAN / Offline</span>
                  </button>
                  <button type="button" className="mode-tile-btn" data-mode-choice="wifi4" aria-pressed="false">
                    <span className="mode-tile-title">Hotspot &middot; 4P</span>
                    <span className="mode-tile-sub">LAN / Offline</span>
                  </button>
                </div>

                <select id="modeSelect" className="sr-only" aria-hidden="true" tabIndex={-1} defaultValue="2p">
                  <option value="2p">Two Players &middot; Local</option>
                  <option value="1vbot">Solo vs. Engine</option>
                  <option value="3p">Three Players &middot; Local</option>
                  <option value="4p">Four Players &middot; Local</option>
                  <option value="wifi2">Hotspot / LAN &middot; Two Players</option>
                  <option value="wifi3">Hotspot / LAN &middot; Three Players</option>
                  <option value="wifi4">Hotspot / LAN &middot; Four Players</option>
                </select>

                <div id="timeControlGroup" className="form-group" hidden>
                  <label htmlFor="timeControlSelect">Time Control</label>
                  <select id="timeControlSelect" defaultValue="5+5">
                    <option value="1+0">1 + 0 (Bullet)</option>
                    <option value="2+1">2 + 1 (Bullet)</option>
                    <option value="3+2">3 + 2 (Blitz)</option>
                    <option value="5+5">5 + 5 (Blitz)</option>
                    <option value="10+15">10 + 15 (Rapid)</option>
                    <option value="15+10">15 + 10 (Rapid)</option>
                    <option value="none">Unlimited</option>
                    <option value="custom">Custom</option>
                  </select>
                </div>
              </div>
      
              <div id="mpBox" className="sub-panel" hidden>
                <div className="mp-role-switch" role="tablist" aria-label="Hotspot role">
                  <button id="mpRoleHostBtn" type="button" className="mp-role-btn is-active" role="tab" aria-selected="true">Host Game</button>
                  <button id="mpRoleJoinBtn" type="button" className="mp-role-btn" role="tab" aria-selected="false">Join Game</button>
                </div>
      
                <div id="mpHostPanel" className="hotspot-host-panel">
                  <div className="hotspot-host-actions">
                    <button id="hostServerBtn" type="button" className="btn btn-primary btn-xs">Start Hotspot Server</button>
                    <span id="hostServerStateBadge" className="mp-status">Stopped</span>
                  </div>
                  <div id="hostInfoCard" className="hotspot-host-card" hidden>
                    <div className="hotspot-host-row">
                      <div>
                        <div className="hotspot-ip-label">Host IP (give to players)</div>
                        <div id="hostAddressDisplay" className="hotspot-ip-value">192.168.43.1:3000</div>
                      </div>
                      <button id="copyHostIpBtn" type="button" className="btn btn-surface btn-xs">Copy</button>
                    </div>
                    <p id="hostBrowserUrlHint" className="hotspot-hint">No app on a friend's phone? Open http://192.168.43.1:3000 in their browser.</p>
                  </div>
                  <p id="mpHostNote" className="hotspot-hint" hidden>Turn on Mobile Hotspot first (data can be off). In-app hosting runs inside the Android APK; on a browser/PC, run <code>node server.js</code>.</p>
                </div>
      
                <div id="mpJoinPanel" className="hotspot-join-panel" hidden>
                  <div className="form-group">
                    <label htmlFor="hostAddressInput">Host IP / Server Address</label>
                    <input id="hostAddressInput" type="text" placeholder="e.g. 192.168.43.1" inputMode="url" autoCapitalize="none" autoCorrect="off" spellCheck={false} />
                  </div>
                </div>
      
                <div className="form-grid">
                  <div className="form-group">
                    <label htmlFor="roomInput">Room Code</label>
                    <input id="roomInput" type="text" placeholder="e.g. K4P9" maxLength={12} autoCapitalize="characters" />
                  </div>
                  <div className="form-group">
                    <label htmlFor="seatSelect">Seat</label>
                    <select id="seatSelect">
                      <option value="w">White</option>
                      <option value="b">Black</option>
                    </select>
                  </div>
                </div>
      
                <div className="mp-actions">
                  <button id="joinBtn" type="button" className="btn btn-secondary">Connect to Room</button>
                  <span className="mp-status-row">
                    <span id="mpStatusDot" className="mp-dot" aria-hidden="true"></span>
                    <span id="mpStatus" className="mp-status">Ready</span>
                  </span>
                </div>
              </div>
            </fieldset>
      
            <div id="configFooterActions" className="modal-footer-actions" hidden>
              <button id="doneConfigModalBtn" type="button" className="btn btn-primary btn-block-mobile">Done</button>
            </div>
          </div>
        </div>
      
        {/* Settings Sheet (Preferences Only) */}
        <div id="preferencesModal" className="modal-backdrop sheet-backdrop" role="dialog" aria-modal="true" aria-labelledby="preferencesModalTitle" hidden>
          <div className="modal-card sheet-card">
            <div className="sheet-handle" aria-hidden="true"></div>
            <div className="modal-head">
              <h3 id="preferencesModalTitle">Settings</h3>
              <button id="closePreferencesModalBtn" type="button" className="btn btn-ghost btn-xs icon-close-btn" aria-label="Close settings">✕</button>
            </div>
      
            <div className="settings-panel sheet-body" aria-label="Preferences">
              <div className="settings-section">
                <div className="form-group">
                  <span className="field-label">Appearance</span>
                  <div className="theme-switch-inline" role="group" aria-label="Color Theme">
                    <button id="themeLightBtn" type="button" className="btn btn-ghost btn-xs" data-theme-choice="light">
                      Light
                    </button>
                    <button id="themeDarkBtn" type="button" className="btn btn-ghost btn-xs active" data-theme-choice="dark">
                      Dark
                    </button>
                  </div>
                  <select id="themeSelect" className="sr-only" aria-hidden="true" tabIndex={-1} defaultValue="dark">
                    <option value="dark">Dark Theme</option>
                    <option value="light">Light Theme</option>
                  </select>
                </div>

                <div className="form-group">
                  <span className="field-label">Board Style</span>
                  <div id="boardStyleGroup" className="style-choice-grid cols-4" role="group" aria-label="Board Style">
                    <button type="button" className="style-choice-btn active" data-board-style-choice="classic" aria-pressed="true">
                      <span className="board-swatch-preview swatch-classic" aria-hidden="true"></span>
                      <span>Wood</span>
                    </button>
                    <button type="button" className="style-choice-btn" data-board-style-choice="emerald" aria-pressed="false">
                      <span className="board-swatch-preview swatch-emerald" aria-hidden="true"></span>
                      <span>Emerald</span>
                    </button>
                    <button type="button" className="style-choice-btn" data-board-style-choice="slate" aria-pressed="false">
                      <span className="board-swatch-preview swatch-slate" aria-hidden="true"></span>
                      <span>Slate</span>
                    </button>
                    <button type="button" className="style-choice-btn" data-board-style-choice="midnight" aria-pressed="false">
                      <span className="board-swatch-preview swatch-midnight" aria-hidden="true"></span>
                      <span>Obsidian</span>
                    </button>
                  </div>
                </div>

                <div className="form-group">
                  <span className="field-label">Piece Style</span>
                  <div id="pieceStyleGroup" className="style-choice-grid cols-3" role="group" aria-label="Piece Style">
                    <button type="button" className="style-choice-btn active" data-piece-style-choice="classic" aria-pressed="true">
                      <span className="piece-style-sample sample-classic" aria-hidden="true">{'♞\uFE0E'}</span>
                      <span>Classic</span>
                    </button>
                    <button type="button" className="style-choice-btn" data-piece-style-choice="staunton" aria-pressed="false">
                      <span className="piece-style-sample" aria-hidden="true">
                        <svg viewBox="0 0 100 100" fill="currentColor"><path d="M62 15 L56 24 C45 25 36 30 28 40 L20 53 C18 57 19 62 24 63 L31 64 L35 55 L42 54 C39 63 32 70 28 74 L74 74 C76 58 78 39 71 26 L68 15 Z" /><rect x="25" y="73" width="52" height="7" rx="3" /><path d="M20 80 L80 80 C83 80 85 83 85 86 L85 89 L15 89 L15 86 C15 83 17 80 20 80 Z" /></svg>
                      </span>
                      <span>Staunton</span>
                    </button>
                    <button type="button" className="style-choice-btn" data-piece-style-choice="bauhaus" aria-pressed="false">
                      <span className="piece-style-sample" aria-hidden="true">
                        <svg viewBox="0 0 100 100" fill="currentColor"><polygon points="23,46 42,16 68,16 74,40 74,75 43,75 43,48 23,54" /><rect x="19" y="75" width="62" height="13" rx="2" /></svg>
                      </span>
                      <span>Geometric</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
      
            <div className="modal-footer-actions">
              <button id="donePreferencesModalBtn" type="button" className="btn btn-primary btn-block-mobile">Done</button>
            </div>
          </div>
        </div>
      
        {/* Custom Time Control Sheet */}
        <div id="customTimeModal" className="modal-backdrop sheet-backdrop" role="dialog" aria-modal="true" aria-labelledby="customTimeTitle" hidden>
          <div className="modal-card sheet-card">
            <div className="sheet-handle" aria-hidden="true"></div>
            <div className="modal-head">
              <h3 id="customTimeTitle">Custom Time Control</h3>
              <button id="closeCustomTimeBtn" type="button" className="btn btn-ghost btn-xs icon-close-btn" aria-label="Close custom time">✕</button>
            </div>
      
            <div className="custom-time-body">
              <div className="custom-time-preview">
                <span id="customTimePreviewValue" className="preview-clock">7 + 3</span>
                <span id="customTimePreviewTier" className="muted">Custom pace</span>
              </div>
      
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="customMinutesInput">Minutes per side</label>
                  <input id="customMinutesInput" type="number" min="1" max="180" step="1" defaultValue="7" inputMode="numeric" />
                </div>
                <div className="form-group">
                  <label htmlFor="customIncrementInput">Increment (seconds)</label>
                  <input id="customIncrementInput" type="number" min="0" max="60" step="1" defaultValue="3" inputMode="numeric" />
                </div>
              </div>
              <p id="customTimeError" className="form-error" role="alert" hidden></p>
            </div>
      
            <div className="modal-footer-actions">
              <button id="cancelCustomTimeBtn" type="button" className="btn btn-ghost">Cancel</button>
              <button id="applyCustomTimeBtn" type="button" className="btn btn-primary">Continue</button>
            </div>
          </div>
        </div>
      
        {/* Match Confirmation Sheet */}
        <div id="confirmMatchModal" className="modal-backdrop sheet-backdrop" role="dialog" aria-modal="true" aria-labelledby="confirmMatchTitle" hidden>
          <div className="modal-card sheet-card confirm-card">
            <div className="sheet-handle" aria-hidden="true"></div>
            <div className="modal-head">
              <h3 id="confirmMatchTitle">Confirm Match</h3>
              <button id="closeConfirmModalBtn" type="button" className="btn btn-ghost btn-xs icon-close-btn" aria-label="Close confirmation">✕</button>
            </div>
      
            <dl id="confirmSummaryList" className="confirm-summary">
              <div className="confirm-row">
                <dt>Mode</dt>
                <dd id="confirmModeValue">Two Players &middot; Local</dd>
              </div>
              <div id="confirmRulesetRow" className="confirm-row" hidden>
                <dt>Format</dt>
                <dd id="confirmRulesetValue">Free-for-All</dd>
              </div>
              <div id="confirmTimerRow" className="confirm-row">
                <dt>Time Control</dt>
                <dd id="confirmTimerValue">5 + 5 &middot; Blitz</dd>
              </div>
              <div id="confirmSoloRow" className="confirm-row" hidden>
                <dt>Configuration</dt>
                <dd id="confirmSoloValue">White &middot; 1100 Elo</dd>
              </div>
              <div id="confirmOnlineRow" className="confirm-row" hidden>
                <dt>Room &amp; Seat</dt>
                <dd id="confirmOnlineValue">Not connected</dd>
              </div>
            </dl>
      
            <p id="confirmOnlineHint" className="confirm-hint" hidden>
              Open Settings to connect to a room before starting, or continue locally.
            </p>
      
            <div className="modal-footer-actions">
              <button id="cancelConfirmBtn" type="button" className="btn btn-ghost">Cancel</button>
              <button id="confirmStartBtn" type="button" className="btn btn-primary">Start Match</button>
            </div>
          </div>
        </div>
      
        {/* In-Match Settings Sheet */}
        <div id="optionsModal" className="modal-backdrop sheet-backdrop" role="dialog" aria-modal="true" aria-labelledby="optionsModalTitle" hidden>
          <div className="modal-card modal-wide sheet-card">
            <div className="sheet-handle" aria-hidden="true"></div>
            <div className="modal-head">
              <h3 id="optionsModalTitle">Match Settings</h3>
              <button id="closeOptionsModalBtn" type="button" className="btn btn-ghost btn-xs icon-close-btn" aria-label="Close match settings">✕</button>
            </div>
            <div id="optionsModalBody" className="options-modal-body"></div>
            <div className="modal-footer-actions">
              <button id="fullSetupFromModalBtn" type="button" className="btn btn-secondary">Home</button>
              <button id="applyOptionsBtn" type="button" className="btn btn-primary">Apply &amp; Restart</button>
            </div>
          </div>
        </div>
      
        {/* New Match Confirmation Sheet */}
        <div id="confirmNewGameModal" className="modal-backdrop sheet-backdrop" role="dialog" aria-modal="true" aria-labelledby="confirmNewGameTitle" hidden>
          <div className="modal-card sheet-card confirm-card">
            <div className="sheet-handle" aria-hidden="true"></div>
            <div className="modal-head">
              <h3 id="confirmNewGameTitle">New Match?</h3>
              <button id="closeConfirmNewGameBtn" type="button" className="btn btn-ghost btn-xs icon-close-btn" aria-label="Close confirmation">✕</button>
            </div>
            <p className="confirm-body-text">Start a fresh match? Current board progress will be reset.</p>
            <div className="modal-footer-actions">
              <button id="cancelNewGameBtn" type="button" className="btn btn-ghost">Cancel</button>
              <button id="confirmNewGameBtn" type="button" className="btn btn-primary">Start New</button>
            </div>
          </div>
        </div>
      
        {/* Resign Confirmation Sheet */}
        <div id="confirmResignModal" className="modal-backdrop sheet-backdrop" role="dialog" aria-modal="true" aria-labelledby="confirmResignTitle" hidden>
          <div className="modal-card sheet-card confirm-card">
            <div className="sheet-handle" aria-hidden="true"></div>
            <div className="modal-head">
              <h3 id="confirmResignTitle">Resign Match?</h3>
              <button id="closeConfirmResignBtn" type="button" className="btn btn-ghost btn-xs icon-close-btn" aria-label="Close confirmation">✕</button>
            </div>
            <p id="confirmResignText" className="confirm-body-text">Are you sure you want to resign this match?</p>
            <div className="modal-footer-actions">
              <button id="cancelResignBtn" type="button" className="btn btn-ghost">Cancel</button>
              <button id="confirmResignBtn" type="button" className="btn btn-danger">Resign</button>
            </div>
          </div>
        </div>
      
        {/* Exit / Leave Confirmation Popup */}
        <div id="confirmExitModal" className="modal-backdrop is-centered" role="dialog" aria-modal="true" aria-labelledby="confirmExitTitle" hidden>
          <div className="modal-card confirm-card">
            <div className="modal-head">
              <h3 id="confirmExitTitle">Exit Chesspot?</h3>
              <button id="closeConfirmExitBtn" type="button" className="btn btn-ghost btn-xs icon-close-btn" aria-label="Close confirmation">✕</button>
            </div>
            <p id="confirmExitText" className="confirm-body-text">Are you sure you want to exit the app?</p>
            <div className="modal-footer-actions">
              <button id="cancelExitBtn" type="button" className="btn btn-ghost">Stay</button>
              <button id="confirmExitBtn" type="button" className="btn btn-danger">Exit</button>
            </div>
          </div>
        </div>
      
        {/* Centered Game Over / Result Popup */}
        <div id="gameOverModal" className="modal-backdrop is-centered" role="dialog" aria-modal="true" aria-labelledby="gameOverTitle" hidden>
          <div className="modal-card game-over-card">
            <button id="closeGameOverBtn" type="button" className="btn btn-ghost btn-xs icon-close-btn game-over-close" aria-label="Close result">✕</button>
            <span id="gameOverReason" className="game-over-reason">Checkmate</span>
            <h3 id="gameOverTitle" className="game-over-title">White Wins</h3>
            <p id="gameOverSummary" className="game-over-summary" hidden></p>
            <div className="game-over-actions">
              <button id="gameOverRematchBtn" type="button" className="btn btn-primary">Rematch</button>
              <button id="gameOverConfigureBtn" type="button" className="btn btn-secondary">Configure &amp; New Game</button>
            </div>
          </div>
        </div>
      
        {/* Previous Moves Sheet */}
        <div id="movesModal" className="modal-backdrop sheet-backdrop" role="dialog" aria-modal="true" aria-labelledby="movesModalTitle" hidden>
          <div className="modal-card modal-wide sheet-card">
            <div className="sheet-handle" aria-hidden="true"></div>
            <div className="modal-head">
              <h3 id="movesModalTitle">Move History</h3>
              <button id="closeMovesModalBtn" type="button" className="btn btn-ghost btn-xs icon-close-btn" aria-label="Close move history">✕</button>
            </div>
            <div id="modalHistoryTableWrap" className="history-table-wrap modal-history-list">
              <table id="modalHistoryTable" className="history-table" aria-label="Move History">
                <thead>
                  <tr>
                    <th scope="col">White</th>
                    <th scope="col">Black</th>
                  </tr>
                </thead>
                <tbody id="modalHistoryTableBody">
                  <tr className="history-table-empty">
                    <td colspan="2">No moves yet.</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <ol id="modalHistoryList" className="history-list modal-history-list" hidden>
              <li className="history-empty">No moves yet.</li>
            </ol>
          </div>
        </div>
      
        {/* Promotion Modal */}
        <div id="promoModal" className="modal-backdrop sheet-backdrop is-centered" role="dialog" aria-modal="true" aria-labelledby="promoModalTitle" hidden>
          <div className="modal-card sheet-card promo-card">
            <div className="modal-head">
              <h3 id="promoModalTitle" className="promo-title">Promote Pawn</h3>
              <button id="cancelPromoBtn" type="button" className="btn btn-ghost btn-xs icon-close-btn" aria-label="Cancel promotion">✕</button>
            </div>
            <div id="promoChoices" className="promo-choices"></div>
          </div>
        </div>
    </>
  );
}
