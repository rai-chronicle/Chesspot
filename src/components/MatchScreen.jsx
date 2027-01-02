// MatchScreen component: board, clocks, score bars, move history table/strip, and bottom dock.
// Right now React renders this UI structure while public/game.js drives the live chess logic.
export default function MatchScreen() {
  return (
    <>
          <main id="matchScreen" className="match-screen screen-view" hidden>
            <div className="top-hud">
              <div id="standingsBanner" className="standings-banner" hidden></div>
      
              {/* Mobile Horizontal Move History Strip */}
              <div id="mobileHistoryStrip" className="mobile-history-strip" aria-label="Move history">
                <span className="mobile-history-empty">No moves yet</span>
              </div>
      
              {/* Three-Player Points / Pieces Bar (Clocks separated onto board edges) */}
              <div id="scoresBar3p" className="scores-bar scores-bar-3p" hidden>
                <div id="scorePill-gold" className="score-pill pill-gold">
                  <span className="swatch swatch-gold"></span>
                  <span className="pill-name">Gold</span>
                  <span id="state-gold" className="pill-state">(Active)</span>
                  <span id="terrMeta-gold" className="pill-meta">Pcs: 16</span>
                </div>
                <div id="scorePill-azure" className="score-pill pill-azure">
                  <span className="swatch swatch-azure"></span>
                  <span className="pill-name">Azure</span>
                  <span id="state-azure" className="pill-state">(Active)</span>
                  <span id="terrMeta-azure" className="pill-meta">Pcs: 16</span>
                </div>
                <div id="scorePill-crimson" className="score-pill pill-crimson">
                  <span className="swatch swatch-crimson"></span>
                  <span className="pill-name">Crimson</span>
                  <span id="state-crimson" className="pill-state">(Active)</span>
                  <span id="terrMeta-crimson" className="pill-meta">Pcs: 16</span>
                </div>
              </div>
      
              {/* Four-Player Scores Bar */}
              <div id="scoresBar" className="scores-bar scores-bar-4p" hidden>
                <div id="scorePill-r" className="score-pill pill-r">
                  <span className="swatch swatch-r"></span>
                  <span className="pill-name">Red</span>
                  <strong id="score-r">0</strong>
                  <span id="state-r" className="pill-state">(Active)</span>
                </div>
                <div id="scorePill-b" className="score-pill pill-b">
                  <span className="swatch swatch-b"></span>
                  <span className="pill-name">Blue</span>
                  <strong id="score-b">0</strong>
                  <span id="state-b" className="pill-state">(Active)</span>
                </div>
                <div id="scorePill-y" className="score-pill pill-y">
                  <span className="swatch swatch-y"></span>
                  <span className="pill-name">Yellow</span>
                  <strong id="score-y">0</strong>
                  <span id="state-y" className="pill-state">(Active)</span>
                </div>
                <div id="scorePill-g" className="score-pill pill-g">
                  <span className="swatch swatch-g"></span>
                  <span className="pill-name">Green</span>
                  <strong id="score-g">0</strong>
                  <span id="state-g" className="pill-state">(Active)</span>
                </div>
              </div>
            </div>
      
            <div className="match-layout">
              <div id="gameStage" className="game-stage">
                {/* Two-Player Clocks */}
                <div id="clock2pBlackCol" className="clock-2p-col clock-top" hidden>
                  <div id="clockCard-b" className="clock-card">
                    <span className="clock-label">Black</span>
                    <span id="clockTime-2p-b" className="clock-time">00:00</span>
                  </div>
                </div>
      
                <div id="boardWrap" className="board-wrap">
                  {/* Three-Player Board-Edge Clocks (rotated to each player's edge) */}
                  <div id="edgeClock3p-gold" className="edge-clock-3p edge-3p-gold" hidden>
                    <span className="swatch swatch-gold"></span>
                    <span className="clock-label">Gold</span>
                    <span id="clockTime-gold" className="clock-time">00:00</span>
                  </div>
                  <div id="edgeClock3p-azure" className="edge-clock-3p edge-3p-azure" hidden>
                    <span className="swatch swatch-azure"></span>
                    <span className="clock-label">Azure</span>
                    <span id="clockTime-azure" className="clock-time">00:00</span>
                  </div>
                  <div id="edgeClock3p-crimson" className="edge-clock-3p edge-3p-crimson" hidden>
                    <span className="swatch swatch-crimson"></span>
                    <span className="clock-label">Crimson</span>
                    <span id="clockTime-crimson" className="clock-time">00:00</span>
                  </div>
      
                  {/* Four-Player Edge Clocks (centered on each player's own edge) */}
                  <div id="cornerClock-r" className="corner-clock edge-4p-top" hidden>
                    <span className="swatch swatch-r"></span>
                    <span className="clock-label">Red</span>
                    <span id="clockTime-r" className="clock-time">00:00</span>
                  </div>
                  <div id="cornerClock-b" className="corner-clock edge-4p-right" hidden>
                    <span className="swatch swatch-b"></span>
                    <span className="clock-label">Blue</span>
                    <span id="clockTime-b" className="clock-time">00:00</span>
                  </div>
                  <div id="cornerClock-g" className="corner-clock edge-4p-left" hidden>
                    <span className="swatch swatch-g"></span>
                    <span className="clock-label">Green</span>
                    <span id="clockTime-g" className="clock-time">00:00</span>
                  </div>
                  <div id="cornerClock-y" className="corner-clock edge-4p-bottom" hidden>
                    <span className="swatch swatch-y"></span>
                    <span className="clock-label">Yellow</span>
                    <span id="clockTime-y" className="clock-time">00:00</span>
                  </div>
      
                  <div id="board" className="board size-8" role="application" aria-label="Chessboard"></div>
                </div>
      
                <div id="clock2pWhiteCol" className="clock-2p-col clock-bottom" hidden>
                  <div id="clockCard-w" className="clock-card">
                    <span className="clock-label">White</span>
                    <span id="clockTime-2p-w" className="clock-time">00:00</span>
                  </div>
                </div>
              </div>
      
              <aside id="historyCard" className="history-panel">
                <div className="history-header">
                  <h2>Move History</h2>
                  <span id="moveCountLabel" className="muted">0 moves</span>
                </div>
                <div id="historyTableWrap" className="history-table-wrap">
                  <table id="historyTable" className="history-table" aria-label="Move History">
                    <thead>
                      <tr>
                        <th scope="col">White</th>
                        <th scope="col">Black</th>
                      </tr>
                    </thead>
                    <tbody id="historyTableBody">
                      <tr className="history-table-empty">
                        <td colspan="2">No moves yet.</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <ol id="historyList" className="history-list" hidden>
                  <li className="history-empty">No moves yet.</li>
                </ol>
              </aside>
            </div>
      
            {/* Bottom Action Dock */}
            <nav id="bottomDock" className="bottom-dock" aria-label="Match Controls">
              <button id="dockOptionsBtn" type="button" className="dock-btn" aria-label="Adjust mode and settings" title="Adjust">
                <svg className="dock-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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
                <span className="dock-label">Adjust</span>
              </button>
              <button id="dockMovesBtn" type="button" className="dock-btn" aria-label="Undo last move" title="Undo" disabled>
                <svg className="dock-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M9 14 4 9l5-5"></path>
                  <path d="M20 20v-7a4 4 0 0 0-4-4H4"></path>
                </svg>
                <span className="dock-label">Undo</span>
              </button>
              <button id="dockRedoBtn" type="button" className="dock-btn" aria-label="Redo move" title="Redo" disabled>
                <svg className="dock-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m15 14 5-5-5-5"></path>
                  <path d="M4 20v-7a4 4 0 0 1 4-4h12"></path>
                </svg>
                <span className="dock-label">Redo</span>
              </button>
              <button id="dockClaimBtn" type="button" className="dock-btn dock-btn-warn" aria-label="Claim Victory" title="Claim Victory" hidden>
                <svg className="dock-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                </svg>
                <span className="dock-label">Claim</span>
              </button>
              <button id="dockResignBtn" type="button" className="dock-btn dock-btn-danger" aria-label="Resign" title="Resign">
                <svg className="dock-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path>
                  <line x1="4" y1="22" x2="4" y2="15"></line>
                </svg>
                <span className="dock-label">Resign</span>
              </button>
              <button id="dockNewBtn" type="button" className="dock-btn dock-btn-primary" aria-label="New Match" title="New Match">
                <svg className="dock-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <line x1="12" y1="5" x2="12" y2="19"></line>
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                </svg>
                <span className="dock-label">New</span>
              </button>
            </nav>
          </main>
      
        {/* Double-Tap Back Toast */}
        <div id="backExitToast" className="back-exit-toast" role="status" aria-live="polite" hidden>
          Press back again to exit
        </div>
    </>
  );
}
