((root, factory) => {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.ChesspotEngine = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, () => {
  const PIECE_GLYPHS = {
    k: "♚",
    q: "♛",
    r: "♜",
    b: "♝",
    n: "♞",
    p: "♟",
  };

  const PIECE_VALUES = {
    p: 1,
    n: 3,
    b: 3,
    r: 5,
    q: 9,
    k: 100,
  };

  const FFA_SCORING = {
    pawn: 1,
    promotedQueen: 1,
    knight: 3,
    bishop: 5,
    rook: 5,
    queen: 9,
    king: 20,
    spareKing: 3,
    checkmateBonus: 20,
    selfStalemateBonus: 20,
    opponentStalemateEachBonus: 10,
    queenCheckTwoKings: 1,
    queenCheckThreeKings: 5,
    otherCheckTwoKings: 5,
    otherCheckThreeKings: 20,
    drawEachBonus: 10,
    victoryClaimMinLead: 21,
    victoryClaimOpponentPoints: 20,
  };

  const THREE_PLAYER_SCORING = {
    checkmateWinner: 1,
    checkmateLoser: 0,
    checkmateThird: 0.5,
    drawEach: 0.5,
  };

  const THREE_ORDER = ["gold", "azure", "crimson"];
  const FOUR_ORDER = ["r", "b", "y", "g"];
  const SEAT_NAMES = {
    w: "White",
    b: "Black",
    r: "Red",
    b4: "Blue",
    y: "Yellow",
    g: "Green",
    gold: "Gold",
    azure: "Azure",
    crimson: "Crimson",
  };
  const MULTI_CLOCK_ROTATIONS = {
    r: 180,
    y: 0,
    g: 90,
    b: -90,
  };
  const TEAMS_4P = {
    r: "RY",
    y: "RY",
    b: "BG",
    g: "BG",
  };
  const TEAM_NAMES = {
    RY: "Red + Yellow",
    BG: "Blue + Green",
  };

  const TIME_PRESETS = {
    none: null,
    "3+2": { baseMs: 3 * 60 * 1000, incMs: 2 * 1000 },
    "5+5": { baseMs: 5 * 60 * 1000, incMs: 5 * 1000 },
    "10+15": { baseMs: 10 * 60 * 1000, incMs: 15 * 1000 },
    "15+10": { baseMs: 15 * 60 * 1000, incMs: 10 * 1000 },
  };

  const THEME_STORAGE_KEY = "chesspot_theme";
  const DOUBLE_TAP_STORAGE_KEY = "chesspot_double_tap_exit";

  const hasDom = typeof document !== "undefined";

  function safeEl(id) {
    return hasDom ? document.getElementById(id) : null;
  }

  const appHeader = safeEl("appHeader");
  const configScreen = safeEl("configScreen");
  const matchScreen = safeEl("matchScreen");
  const matchHeaderActions = safeEl("matchHeaderActions");
  const backToConfigBtn = safeEl("backToConfigBtn");
  const mobileSetupBtn = safeEl("mobileSetupBtn");
  const statusOptionsBtn = safeEl("statusOptionsBtn");
  const statusMovesBtn = safeEl("statusMovesBtn");
  const startMatchBtn = safeEl("startMatchBtn");

  const themeLightBtn = safeEl("themeLightBtn");
  const themeDarkBtn = safeEl("themeDarkBtn");
  const themeSelect = safeEl("themeSelect");
  const doubleTapExitToggle = safeEl("doubleTapExitToggle");
  const backExitToast = safeEl("backExitToast");

  const modeSelect = safeEl("modeSelect");
  const fourPlayerVariantGroup = safeEl("fourPlayerVariantGroup");
  const fourPlayerVariantSelect = safeEl("fourPlayerVariantSelect");
  const eloBox = safeEl("eloBox");
  const botSideSelect = safeEl("botSideSelect");
  const eloSlider = safeEl("eloSlider");
  const eloValue = safeEl("eloValue");
  const eloTier = safeEl("eloTier");
  const timeControlGroup = safeEl("timeControlGroup");
  const timeControlSelect = safeEl("timeControlSelect");

  const mpBox = safeEl("mpBox");
  const roomInput = safeEl("roomInput");
  const seatSelect = safeEl("seatSelect");
  const joinBtn = safeEl("joinBtn");
  const mpStatus = safeEl("mpStatus");

  const netBadge = safeEl("netBadge");
  const rulesetBadge = safeEl("rulesetBadge");
  const flipBtn = safeEl("flipBtn");
  const claimWinBtn = safeEl("claimWinBtn");
  const resignBtn = safeEl("resignBtn");
  const newGameBtn = safeEl("newGameBtn");
  const statusText = safeEl("statusText");
  const checkIndicator = safeEl("checkIndicator");
  const scoresBar = safeEl("scoresBar");
  const scoresBar3p = safeEl("scoresBar3p");
  const standingsBanner = safeEl("standingsBanner");
  const gameStage = safeEl("gameStage");
  const boardEl = safeEl("board");
  const historyList = safeEl("historyList");
  const modalHistoryList = safeEl("modalHistoryList");
  const historyCard =
    safeEl("historyCard") ||
    safeEl("historyPanel") ||
    (historyList && typeof historyList.closest === "function"
      ? historyList.closest(".history-card, .panel, aside, section")
      : null);
  const moveCountLabel = safeEl("moveCountLabel");

  const dockOptionsBtn = safeEl("dockOptionsBtn");
  const dockMovesBtn = safeEl("dockMovesBtn");
  const dockFlipBtn = safeEl("dockFlipBtn");
  const dockClaimBtn = safeEl("dockClaimBtn");
  const dockResignBtn = safeEl("dockResignBtn");
  const dockNewBtn = safeEl("dockNewBtn");

  const optionsModal = safeEl("optionsModal");
  const optionsModalBody = safeEl("optionsModalBody");
  const closeOptionsModalBtn = safeEl("closeOptionsModalBtn");
  const applyOptionsBtn = safeEl("applyOptionsBtn");
  const fullSetupFromModalBtn = safeEl("fullSetupFromModalBtn");

  const movesModal = safeEl("movesModal");
  const closeMovesModalBtn = safeEl("closeMovesModalBtn");

  const clock2pWhiteCol = safeEl("clock2pWhiteCol");
  const clock2pBlackCol = safeEl("clock2pBlackCol");
  const clockTime2pW = safeEl("clockTime-2p-w");
  const clockTime2pB = safeEl("clockTime-2p-b");
  const clockCardW = safeEl("clockCard-w");
  const clockCardB = safeEl("clockCard-b");

  const promoModal = safeEl("promoModal");
  const promoChoices = safeEl("promoChoices");

  let mode = "2p";
  let fourPlayerVariant = "ffa";
  let playerSide = "w";
  let botSide = "b";
  let size = 8;
  let board = [];
  let turn = "w";
  let rotated = false;
  let selected = null;
  let legalMovesForSelected = [];
  let lastMove = null;
  let moveHistory = [];
  let gameOver = false;
  let winnerSide = null;
  let pendingPromotion = null;
  let botTimer = null;
  let lastEndSummary = null;

  let castlingRights = {
    w: { k: true, q: true },
    b: { k: true, q: true },
  };
  let enPassantTarget = null;
  let halfmoveClock = 0;
  let positionCounts = new Map();

  let scores4p = { r: 0, b: 0, y: 0, g: 0 };
  let eliminated4p = { r: false, b: false, y: false, g: false };
  let eliminationReason4p = { r: null, b: null, y: null, g: null };
  let resigned4p = { r: false, b: false, y: false, g: false };
  let autoKing4p = { r: false, b: false, y: false, g: false };
  let castling4p = {
    r: { k: true, q: true },
    b: { k: true, q: true },
    y: { k: true, q: true },
    g: { k: true, q: true },
  };
  let ep4p = null;
  let halfmoveClock4p = 0;
  let positionCounts4p = new Map();
  let awardedCheckBonusKeys = new Set();

  const SECTOR_ROWS = 4;
  const SECTOR_COLS = 8;
  const KITE_DIVS = 4;
  let sectorBoard = new Map();
  let eliminated3p = { gold: false, azure: false, crimson: false };
  let eliminationReason3p = { gold: null, azure: null, crimson: null };
  let eliminationOrder3p = [];
  let resigned3p = { gold: false, azure: false, crimson: false };
  let castling3p = {
    gold: { k: true, q: true },
    azure: { k: true, q: true },
    crimson: { k: true, q: true },
  };
  let ep3p = null;
  let halfmoveClock3p = 0;
  let positionCounts3p = new Map();
  let finalScores3p = { gold: 0, azure: 0, crimson: 0 };
  let lastEndReason3p = null;

  let clocks = { w: 0, b: 0, r: 0, y: 0, g: 0, gold: 0, azure: 0, crimson: 0 };
  let clockIntervalId = null;
  let lastTickTime = 0;

  let audioCtx = null;

  let currentTheme = "dark";
  let backGuardActive = false;
  let lastBackPressAt = 0;
  let backToastTimer = null;

  function applyTheme(nextTheme, persist = true) {
    const normalized = nextTheme === "light" ? "light" : "dark";
    currentTheme = normalized;
    if (hasDom && document.documentElement) {
      document.documentElement.dataset.theme = normalized;
    }
    if (themeSelect && themeSelect.value !== normalized) {
      themeSelect.value = normalized;
    }
    if (themeLightBtn) {
      themeLightBtn.classList.toggle("active", normalized === "light");
    }
    if (themeDarkBtn) {
      themeDarkBtn.classList.toggle("active", normalized === "dark");
    }
    if (persist && hasDom && typeof localStorage !== "undefined") {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, normalized);
      } catch {
        // Ignore storage errors
      }
    }
  }

  function initThemeAndPreferences() {
    if (!hasDom) return;
    let savedTheme = document.documentElement?.dataset?.theme || "dark";
    if (typeof localStorage !== "undefined") {
      try {
        const stored = localStorage.getItem(THEME_STORAGE_KEY);
        if (stored === "light" || stored === "dark") {
          savedTheme = stored;
        }
        const storedDoubleTap = localStorage.getItem(DOUBLE_TAP_STORAGE_KEY);
        if (doubleTapExitToggle && storedDoubleTap !== null) {
          doubleTapExitToggle.checked = storedDoubleTap === "true";
        }
      } catch {
        // Ignore storage errors
      }
    }
    applyTheme(savedTheme, false);
  }

  function isDoubleTapExitEnabled() {
    if (doubleTapExitToggle) return Boolean(doubleTapExitToggle.checked);
    return true;
  }

  function showBackExitToast() {
    if (!hasDom || !backExitToast) return;
    backExitToast.hidden = false;
    if (backToastTimer !== null) {
      clearTimeout(backToastTimer);
    }
    backToastTimer = setTimeout(() => {
      backExitToast.hidden = true;
      backToastTimer = null;
    }, 2000);
  }

  function hideBackExitToast() {
    if (!hasDom || !backExitToast) return;
    backExitToast.hidden = true;
    if (backToastTimer !== null) {
      clearTimeout(backToastTimer);
      backToastTimer = null;
    }
  }

  function armBackNavigationGuard() {
    if (!hasDom || typeof window === "undefined" || !window.history || backGuardActive) return;
    try {
      window.history.pushState({ chesspotMatchGuard: true }, "", window.location.href);
      backGuardActive = true;
    } catch {
      // Ignore history API restrictions
    }
  }

  function getDisplaySideName(side) {
    if (side === "b" && size === 14) return "Blue";
    return SEAT_NAMES[side] || String(side).toUpperCase();
  }

  function getAudioContext() {
    if (!hasDom || typeof window === "undefined") return null;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) {
      audioCtx = new Ctx();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, durationSec, type = "sine", delaySec = 0, gainPeak = 0.14) {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime + delaySec;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + durationSec + 0.02);
    } catch {
      // Ignore audio errors
    }
  }

  function playSound(kind) {
    if (!hasDom) return;
    switch (kind) {
      case "move":
        playTone(420, 0.075, "triangle", 0, 0.14);
        break;
      case "capture":
        playTone(240, 0.09, "sawtooth", 0, 0.13);
        playTone(165, 0.11, "triangle", 0.03, 0.15);
        break;
      case "check":
        playTone(660, 0.09, "square", 0, 0.1);
        playTone(880, 0.14, "square", 0.09, 0.11);
        break;
      case "checkmate":
        playTone(523.25, 0.14, "triangle", 0, 0.15);
        playTone(392.0, 0.14, "triangle", 0.13, 0.15);
        playTone(329.63, 0.28, "triangle", 0.26, 0.16);
        break;
      case "invalid":
        playTone(155, 0.11, "sawtooth", 0, 0.11);
        break;
      default:
        break;
    }
  }

  let ws = null;
  let wsSessionId = 0;
  let mySeat = null;

  function formatSquareCoord(r, c) {
    if (size === 8) {
      const file = String.fromCharCode(97 + c);
      const rank = 8 - r;
      return `${file}${rank}`;
    }
    return `${r},${c}`;
  }

  function formatCoord3p(pos) {
    if (!pos) return "";
    const file = String.fromCharCode(65 + pos.col);
    const rank = SECTOR_ROWS - pos.row;
    const prefix =
      { gold: "G", azure: "A", crimson: "C" }[pos.sector] || pos.sector[0].toUpperCase();
    return `${prefix}${file}${rank}`;
  }

  function isThreePlayerMode() {
    return mode === "3p" || mode === "wifi3";
  }

  function isFourPlayerMode() {
    return mode === "4p" || mode === "wifi4";
  }

  function isFfaMode() {
    return isFourPlayerMode() && fourPlayerVariant === "ffa";
  }

  function isTeamsMode() {
    return isFourPlayerMode() && fourPlayerVariant === "teams";
  }

  function isMultiplayerMode() {
    return (
      mode === "2p" ||
      mode === "3p" ||
      mode === "4p" ||
      mode === "wifi2" ||
      mode === "wifi3" ||
      mode === "wifi4"
    );
  }

  function isWifiMode() {
    return mode === "wifi2" || mode === "wifi3" || mode === "wifi4";
  }

  function areTeammates(sideA, sideB) {
    if (!isTeamsMode() || !sideA || !sideB || sideA === sideB) return false;
    return TEAMS_4P[sideA] === TEAMS_4P[sideB];
  }

  function getActiveTimePreset() {
    if (!hasDom || mode === "1vbot" || !timeControlSelect) return null;
    return TIME_PRESETS[timeControlSelect.value] || null;
  }

  function clearBotTimer() {
    if (botTimer !== null) {
      clearTimeout(botTimer);
      botTimer = null;
    }
  }

  function getEloTierLabel(elo) {
    if (elo < 900) return "(Beginner)";
    if (elo < 1200) return "(Casual)";
    if (elo < 1500) return "(Club)";
    return "(Advanced)";
  }

  function sync2pClockOrder() {
    if (!clock2pWhiteCol || !clock2pBlackCol) return;
    if (rotated) {
      clock2pWhiteCol.style.gridArea = "topClock";
      clock2pBlackCol.style.gridArea = "bottomClock";
    } else {
      clock2pWhiteCol.style.gridArea = "bottomClock";
      clock2pBlackCol.style.gridArea = "topClock";
    }
  }

  function syncGuidingHudVisibility() {
    if (!hasDom) return;
    const is3p = isThreePlayerMode();
    const is4p = isFourPlayerMode();
    const hasClock = Boolean(getActiveTimePreset());

    if (scoresBar) scoresBar.hidden = !is4p;
    if (scoresBar3p) scoresBar3p.hidden = !is3p;

    for (const side of FOUR_ORDER) {
      const cornerEl = safeEl(`cornerClock-${side}`);
      if (cornerEl) {
        cornerEl.hidden = !(is4p && hasClock);
      }
    }

    const show2pClocks = !is3p && !is4p && hasClock;
    if (clock2pWhiteCol) clock2pWhiteCol.hidden = !show2pClocks;
    if (clock2pBlackCol) clock2pBlackCol.hidden = !show2pClocks;
    gameStage?.classList.toggle("clocks-2p-active", show2pClocks);

    if (flipBtn) flipBtn.hidden = is3p || is4p;
    if (dockFlipBtn) dockFlipBtn.hidden = is3p || is4p;
  }

  function applyResponsiveViewportSizing() {
    if (!hasDom || typeof window === "undefined") return;
    const vw = window.innerWidth || 1200;
    const vh = window.innerHeight || 800;
    const isMobile = vw <= 820;

    if (gameStage) {
      gameStage.style.width = "100%";
      gameStage.style.maxWidth = isMobile ? "100vw" : "920px";
      gameStage.style.margin = "0 auto";
    }

    if (boardEl) {
      const reservedHeight = isMobile
        ? Math.min(250, Math.max(150, vh * 0.25))
        : Math.min(250, Math.max(160, vh * 0.25));
      const availH = Math.max(240, vh - reservedHeight);
      const availW = isMobile ? Math.max(260, vw - 16) : Math.max(320, vw - 360);
      const maxCap = isThreePlayerMode() ? 720 : 660;
      const dim = Math.floor(Math.max(240, Math.min(availW, availH, maxCap)));

      boardEl.style.width = `${dim}px`;
      boardEl.style.height = `${dim}px`;
      boardEl.style.minWidth = `${dim}px`;
      boardEl.style.minHeight = `${dim}px`;
      boardEl.style.maxWidth = `${dim}px`;
      boardEl.style.maxHeight = `${dim}px`;
      boardEl.style.aspectRatio = "1 / 1";
    }
  }

  function syncConfigUI() {
    if (!hasDom || !modeSelect) return;
    mode = modeSelect.value;
    fourPlayerVariant = fourPlayerVariantSelect?.value === "teams" ? "teams" : "ffa";
    playerSide = botSideSelect?.value === "b" ? "b" : "w";
    botSide = playerSide === "w" ? "b" : "w";

    if (fourPlayerVariantGroup) {
      fourPlayerVariantGroup.hidden = !isFourPlayerMode();
    }

    if (eloBox) eloBox.hidden = mode !== "1vbot";
    if (eloSlider && eloValue) {
      eloValue.textContent = eloSlider.value;
      if (eloTier) eloTier.textContent = getEloTierLabel(Number(eloSlider.value));
    }

    if (timeControlGroup && timeControlSelect) {
      if (mode === "1vbot") {
        timeControlSelect.value = "none";
        timeControlGroup.hidden = true;
      } else {
        timeControlGroup.hidden = false;
        timeControlSelect.disabled = false;
      }
    }

    if (mpBox) mpBox.hidden = !isWifiMode();
    if (isWifiMode() && seatSelect) {
      const prevSeat = seatSelect.value;
      seatSelect.innerHTML = "";
      const seats = isThreePlayerMode()
        ? [
            ["gold", "Gold"],
            ["azure", "Azure"],
            ["crimson", "Crimson"],
          ]
        : isFourPlayerMode()
          ? [
              ["r", "Red"],
              ["b", "Blue"],
              ["y", "Yellow"],
              ["g", "Green"],
            ]
          : [
              ["w", "White"],
              ["b", "Black"],
            ];
      for (const [val, label] of seats) {
        const opt = document.createElement("option");
        opt.value = val;
        opt.textContent = label;
        seatSelect.appendChild(opt);
      }
      if (seats.some(([v]) => v === prevSeat)) {
        seatSelect.value = prevSeat;
      }
    }

    if (netBadge) netBadge.textContent = mode.toUpperCase();
    if (rulesetBadge) {
      rulesetBadge.hidden = !isFourPlayerMode();
      rulesetBadge.textContent = isTeamsMode() ? "TEAMS (2v2)" : "FFA";
    }
    syncGuidingHudVisibility();
    applyResponsiveViewportSizing();
  }

  function showScreen(screenName) {
    if (!hasDom) return;
    const isMatch = screenName === "match";
    if (configScreen) configScreen.hidden = isMatch;
    if (matchScreen) matchScreen.hidden = !isMatch;
    if (matchHeaderActions) matchHeaderActions.hidden = !isMatch;
    if (appHeader) {
      const isMobile = (window.innerWidth || 1200) <= 820;
      appHeader.hidden = isMatch && isMobile;
    }
    hideBackExitToast();
    lastBackPressAt = 0;
    if (isMatch) {
      syncGuidingHudVisibility();
      armBackNavigationGuard();
    } else {
      stopClocks();
      clearBotTimer();
      backGuardActive = false;
    }
    applyResponsiveViewportSizing();
  }

  function formatDuration(ms) {
    const safe = Math.max(0, typeof ms === "number" && Number.isFinite(ms) ? ms : 0);
    const totalSeconds = Math.ceil(safe / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }

  function stopClocks() {
    if (clockIntervalId !== null) {
      clearInterval(clockIntervalId);
      clockIntervalId = null;
    }
    lastTickTime = 0;
  }

  function paintClocks() {
    if (!hasDom) return;
    const preset = getActiveTimePreset();
    if (!preset) return;

    if (isThreePlayerMode()) {
      for (const side of THREE_ORDER) {
        const timeEl = safeEl(`clockTime-${side}`);
        const pillEl = safeEl(`scorePill-${side}`);
        if (timeEl) timeEl.textContent = formatDuration(clocks[side]);
        if (pillEl) {
          pillEl.classList.toggle("active-clock", !gameOver && !eliminated3p[side] && turn === side);
          pillEl.classList.toggle("eliminated", Boolean(eliminated3p[side]));
        }
      }
    } else if (isFourPlayerMode()) {
      for (const side of FOUR_ORDER) {
        const timeEl = safeEl(`clockTime-${side}`);
        const cardEl = safeEl(`cornerClock-${side}`);
        if (timeEl) timeEl.textContent = formatDuration(clocks[side]);
        if (cardEl) {
          cardEl.classList.toggle("active-clock", !gameOver && !eliminated4p[side] && turn === side);
          cardEl.classList.toggle("eliminated", Boolean(eliminated4p[side]));
          cardEl.style.setProperty("--clock-rot", `${MULTI_CLOCK_ROTATIONS[side] ?? 0}deg`);
        }
      }
    } else {
      sync2pClockOrder();
      if (clockTime2pW) clockTime2pW.textContent = formatDuration(clocks.w);
      if (clockTime2pB) clockTime2pB.textContent = formatDuration(clocks.b);
      if (clockCardW) clockCardW.classList.toggle("active-clock", !gameOver && turn === "w");
      if (clockCardB) clockCardB.classList.toggle("active-clock", !gameOver && turn === "b");
    }
  }

  function stepClocks() {
    if (gameOver || !getActiveTimePreset()) {
      stopClocks();
      return;
    }

    const now = Date.now();
    const deltaMs = lastTickTime > 0 ? Math.max(0, now - lastTickTime) : 100;
    lastTickTime = now;

    const side = turn;
    if (isThreePlayerMode() && eliminated3p[side]) {
      const next = nextActiveSide3p(side);
      if (next !== side) turn = next;
      paintClocks();
      return;
    }
    if (isFourPlayerMode() && eliminated4p[side] && !autoKing4p[side]) {
      const next = nextActiveSide4p(side);
      if (next !== side) turn = next;
      paintClocks();
      return;
    }

    if (typeof clocks[side] !== "number") return;

    clocks[side] = Math.max(0, clocks[side] - deltaMs);
    paintClocks();

    if (clocks[side] <= 0) {
      onSideFlagged(side);
    }
  }

  function resetClocks() {
    stopClocks();
    clocks = { w: 0, b: 0, r: 0, y: 0, g: 0, gold: 0, azure: 0, crimson: 0 };

    if (!hasDom) return;

    if (clock2pWhiteCol) clock2pWhiteCol.hidden = true;
    if (clock2pBlackCol) clock2pBlackCol.hidden = true;
    gameStage?.classList.remove("clocks-2p-active");

    for (const side of FOUR_ORDER) {
      const el = safeEl(`cornerClock-${side}`);
      if (el) {
        el.hidden = true;
        el.style.setProperty("--clock-rot", `${MULTI_CLOCK_ROTATIONS[side] ?? 0}deg`);
      }
    }

    const preset = getActiveTimePreset();
    if (!preset) return;

    if (isThreePlayerMode()) {
      for (const side of THREE_ORDER) {
        clocks[side] = preset.baseMs;
      }
    } else if (isFourPlayerMode()) {
      for (const side of FOUR_ORDER) {
        clocks[side] = preset.baseMs;
        const el = safeEl(`cornerClock-${side}`);
        if (el) {
          el.hidden = false;
          el.classList.remove("eliminated", "active-clock");
          el.style.setProperty("--clock-rot", `${MULTI_CLOCK_ROTATIONS[side] ?? 0}deg`);
        }
      }
    } else {
      clocks.w = preset.baseMs;
      clocks.b = preset.baseMs;
      if (clock2pWhiteCol) clock2pWhiteCol.hidden = false;
      if (clock2pBlackCol) clock2pBlackCol.hidden = false;
      gameStage?.classList.add("clocks-2p-active");
      clockCardW?.classList.remove("active-clock");
      clockCardB?.classList.remove("active-clock");
      sync2pClockOrder();
    }

    paintClocks();
    lastTickTime = Date.now();
    clockIntervalId = setInterval(stepClocks, 100);
  }

  function onSideFlagged(flaggedSide) {
    if (gameOver) return;
    if (isThreePlayerMode()) {
      if (eliminated3p[flaggedSide]) return;
      eliminatePlayer3p(flaggedSide, "timed out");
      const active = getActivePlayers3p();
      if (active.length === 1) {
        conclude3pLastPlayerWin(active[0], null, "opponent timed out");
      } else if (turn === flaggedSide) {
        turn = nextActiveSide3p(flaggedSide);
        updateStatus(`${getDisplaySideName(flaggedSide)} ran out of time. ${getDisplaySideName(turn)} to move`);
      }
      renderHistory();
      renderScores3p();
      paintClocks();
      render();
      return;
    }

    if (isFourPlayerMode()) {
      handleTimeout4p(flaggedSide);
    } else {
      const opponent = flaggedSide === "w" ? "b" : "w";
      gameOver = true;
      stopClocks();
      if (!hasInsufficientMaterial2p(opponent)) {
        winnerSide = opponent;
        updateStatus(`${getDisplaySideName(flaggedSide)} ran out of time. ${getDisplaySideName(opponent)} wins!`);
      } else {
        updateStatus("Draw by timeout with insufficient mating material.");
      }
    }
    paintClocks();
    renderScores4p();
    render();
  }

  // =====================================================================
  // 3-PLAYER 96-SQUARE STRAIGHT-EDGE KITE BOARD & STRICT 3P RULES
  // =====================================================================
  const NEXT_SECTOR_CW = {
    gold: "azure",
    azure: "crimson",
    crimson: "gold",
  };

  const PREV_SECTOR_CCW = {
    gold: "crimson",
    azure: "gold",
    crimson: "azure",
  };

  function square3pKey(sector, row, col) {
    return `${sector}:${row},${col}`;
  }

  function sameCoord3p(a, b) {
    return Boolean(a && b && a.sector === b.sector && a.row === b.row && a.col === b.col);
  }

  function isValid3pCoord(sector, row, col) {
    if (!THREE_ORDER.includes(sector)) return false;
    if (!Number.isInteger(row) || !Number.isInteger(col)) return false;
    return row >= 0 && row < SECTOR_ROWS && col >= 0 && col < SECTOR_COLS;
  }

  function getAll3pSquares() {
    const list = [];
    for (const sector of THREE_ORDER) {
      for (let row = 0; row < SECTOR_ROWS; row++) {
        for (let col = 0; col < SECTOR_COLS; col++) {
          list.push({ sector, row, col });
        }
      }
    }
    return list;
  }

  function get3pSquareColorClass(row, col) {
    return (row + col) % 2;
  }

  function isCenterHub3p(sector, row, col) {
    return isValid3pCoord(sector, row, col) && row === 0 && (col === 3 || col === 4);
  }

  function make3pPiece(color, type, opts = {}) {
    return {
      color,
      type,
      moved: Boolean(opts.moved),
      promoted: Boolean(opts.promoted),
      neutral: Boolean(opts.neutral),
    };
  }

  function getPieceAssetPath3p(color, type) {
    const safeColor = THREE_ORDER.includes(color) ? color : "gold";
    const safeType = ["k", "q", "r", "b", "n", "p"].includes(type) ? type : "p";
    return `assets/pieces/piece-${safeColor}-${safeType}.svg`;
  }

  function crossCenterRank3p(sector, col) {
    const targetSector = col < 4 ? PREV_SECTOR_CCW[sector] : NEXT_SECTOR_CW[sector];
    const targetCol = SECTOR_COLS - 1 - col;
    if (isValid3pCoord(targetSector, 0, targetCol)) {
      return { sector: targetSector, row: 0, col: targetCol };
    }
    return null;
  }

  function getOrthogonalSteps3p(sector, row, col, dRow, dCol) {
    if (!isValid3pCoord(sector, row, col)) return [];

    if (dRow === 0 && Math.abs(dCol) === 1) {
      const nc = col + dCol;
      if (nc >= 0 && nc < SECTOR_COLS) {
        return [{ sector, row, col: nc, dir: { dRow, dCol } }];
      }
      return [];
    }

    if (Math.abs(dRow) === 1 && dCol === 0) {
      const nr = row + dRow;
      if (nr >= 0 && nr < SECTOR_ROWS) {
        return [{ sector, row: nr, col, dir: { dRow, dCol } }];
      }
      if (nr < 0) {
        const crossed = crossCenterRank3p(sector, col);
        if (crossed) {
          return [{ ...crossed, dir: { dRow: 1, dCol: 0 } }];
        }
      }
      return [];
    }

    return [];
  }

  function getDiagonalSteps3p(sector, row, col, dRow, dCol) {
    if (!isValid3pCoord(sector, row, col)) return [];
    const results = [];

    const nr = row + dRow;
    const nc = col + dCol;

    if (nr >= 0 && nr < SECTOR_ROWS && nc >= 0 && nc < SECTOR_COLS) {
      results.push({ sector, row: nr, col: nc, dir: { dRow, dCol } });
    } else if (nr < 0 && nc >= 0 && nc < SECTOR_COLS) {
      const crossed = crossCenterRank3p(sector, nc);
      if (crossed) {
        const outDirC = crossed.col > 3 ? 1 : -1;
        results.push({ ...crossed, dir: { dRow: 1, dCol: outDirC } });
      }
    }

    if (isCenterHub3p(sector, row, col)) {
      const hubTargets = [];
      for (const s of THREE_ORDER) {
        if (s === sector) continue;
        hubTargets.push({ sector: s, row: 0, col: 3, dir: { dRow: 1, dCol: 1 } });
        hubTargets.push({ sector: s, row: 0, col: 4, dir: { dRow: 1, dCol: -1 } });
      }
      for (const ht of hubTargets) {
        if (!results.some((r) => sameCoord3p(r, ht))) {
          results.push(ht);
        }
      }
    }

    return results;
  }

  function stepSquare3p(sector, row, col, dRow, dCol) {
    if (dRow !== 0 && dCol !== 0) {
      const diags = getDiagonalSteps3p(sector, row, col, dRow, dCol);
      return diags[0] ? { sector: diags[0].sector, row: diags[0].row, col: diags[0].col } : null;
    }
    const orthos = getOrthogonalSteps3p(sector, row, col, dRow, dCol);
    return orthos[0] ? { sector: orthos[0].sector, row: orthos[0].row, col: orthos[0].col } : null;
  }

  function getKnightDestinations3p(sector, row, col) {
    const orthoDirs = [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ];
    const destMap = new Map();

    const addDest = (pos) => {
      if (!pos || !isValid3pCoord(pos.sector, pos.row, pos.col)) return;
      if (sameCoord3p(pos, { sector, row, col })) return;
      destMap.set(square3pKey(pos.sector, pos.row, pos.col), {
        sector: pos.sector,
        row: pos.row,
        col: pos.col,
      });
    };

    for (const [dr1, dc1] of orthoDirs) {
      const step1List = getOrthogonalSteps3p(sector, row, col, dr1, dc1);
      for (const s1 of step1List) {
        const s1Dir = s1.dir || { dRow: dr1, dCol: dc1 };

        const step2SameList = getOrthogonalSteps3p(
          s1.sector,
          s1.row,
          s1.col,
          s1Dir.dRow,
          s1Dir.dCol
        );
        for (const s2 of step2SameList) {
          const s2Dir = s2.dir || s1Dir;
          const perpDirs =
            s2Dir.dRow !== 0
              ? [
                  [0, -1],
                  [0, 1],
                ]
              : [
                  [-1, 0],
                  [1, 0],
                ];
          for (const [pdr, pdc] of perpDirs) {
            for (const endPos of getOrthogonalSteps3p(s2.sector, s2.row, s2.col, pdr, pdc)) {
              addDest(endPos);
            }
          }
        }

        const perp1Dirs =
          s1Dir.dRow !== 0
            ? [
                [0, -1],
                [0, 1],
              ]
            : [
                [-1, 0],
                [1, 0],
              ];
        for (const [pdr, pdc] of perp1Dirs) {
          for (const m1 of getOrthogonalSteps3p(s1.sector, s1.row, s1.col, pdr, pdc)) {
            const m1Dir = m1.dir || { dRow: pdr, dCol: pdc };
            for (const endPos of getOrthogonalSteps3p(
              m1.sector,
              m1.row,
              m1.col,
              m1Dir.dRow,
              m1Dir.dCol
            )) {
              addDest(endPos);
            }
          }
        }
      }
    }

    return Array.from(destMap.values());
  }

  function init3pBoard() {
    size = 96;
    board = [];
    sectorBoard = new Map();
    for (const { sector, row, col } of getAll3pSquares()) {
      sectorBoard.set(square3pKey(sector, row, col), null);
    }

    const backRank = ["r", "n", "b", "q", "k", "b", "n", "r"];
    for (const side of THREE_ORDER) {
      for (let col = 0; col < SECTOR_COLS; col++) {
        sectorBoard.set(square3pKey(side, 3, col), make3pPiece(side, backRank[col]));
        sectorBoard.set(square3pKey(side, 2, col), make3pPiece(side, "p"));
      }
    }

    turn = "gold";
    eliminated3p = { gold: false, azure: false, crimson: false };
    eliminationReason3p = { gold: null, azure: null, crimson: null };
    eliminationOrder3p = [];
    resigned3p = { gold: false, azure: false, crimson: false };
    castling3p = {
      gold: { k: true, q: true },
      azure: { k: true, q: true },
      crimson: { k: true, q: true },
    };
    ep3p = null;
    halfmoveClock3p = 0;
    finalScores3p = { gold: 0, azure: 0, crimson: 0 };
    lastEndReason3p = null;
    lastEndSummary = null;
    positionCounts3p = new Map();
    recordPosition3p();
  }

  function cloneSectorBoard(sb = sectorBoard) {
    const copy = new Map();
    for (const [k, v] of sb.entries()) {
      copy.set(k, v ? { ...v } : null);
    }
    return copy;
  }

  function serialize3pKey(sb = sectorBoard) {
    const cells = getAll3pSquares()
      .map(({ sector, row, col }) => {
        const p = sb.get(square3pKey(sector, row, col));
        if (!p) return `${sector}:${row},${col}:.`;
        return `${sector}:${row},${col}:${p.color}${p.type}${p.neutral ? "N" : "A"}`;
      })
      .join("|");
    const elim = THREE_ORDER.map((s) => (eliminated3p[s] ? "1" : "0")).join("");
    const cr = THREE_ORDER.map(
      (s) => `${castling3p[s].k ? "k" : "-"}${castling3p[s].q ? "q" : "-"}`
    ).join("");
    const ep = ep3p
      ? `${ep3p.capturer}:${ep3p.origin.sector},${ep3p.origin.row},${ep3p.origin.col}->${ep3p.landing.sector},${ep3p.landing.row},${ep3p.landing.col}`
      : "-";
    return `${turn}|${elim}|${cr}|${ep}|${cells}`;
  }

  function recordPosition3p() {
    const key = serialize3pKey(sectorBoard);
    positionCounts3p.set(key, (positionCounts3p.get(key) || 0) + 1);
    return positionCounts3p.get(key);
  }

  function getActivePlayers3p() {
    return THREE_ORDER.filter((s) => !eliminated3p[s]);
  }

  function nextActiveSide3p(currentSide) {
    const idx = THREE_ORDER.indexOf(currentSide);
    if (idx < 0) return "gold";
    for (let step = 1; step <= 3; step++) {
      const candidate = THREE_ORDER[(idx + step) % 3];
      if (!eliminated3p[candidate]) return candidate;
    }
    return currentSide;
  }

  function findKing3p(sb, color) {
    for (const { sector, row, col } of getAll3pSquares()) {
      const p = sb.get(square3pKey(sector, row, col));
      if (p && !p.neutral && p.color === color && p.type === "k") {
        return { sector, row, col };
      }
    }
    return null;
  }

  function getPawnForwardDir3p(color, sector, row) {
    if (sector === color) {
      return { dRow: -1, dCol: 0 };
    }
    return { dRow: row < SECTOR_ROWS - 1 ? 1 : 0, dCol: 0 };
  }

  function isPawnPromotionSquare3p(color, sector, row) {
    return sector !== color && row === SECTOR_ROWS - 1;
  }

  function isSquareAttacked3p(sb, targetSector, targetRow, targetCol, attackerColor) {
    if (eliminated3p[attackerColor]) return false;
    const canAtt = (p) => p && !p.neutral && p.color === attackerColor;

    for (const { sector, row, col } of getAll3pSquares()) {
      const p = sb.get(square3pKey(sector, row, col));
      if (!canAtt(p) || p.type !== "n") continue;
      const dests = getKnightDestinations3p(sector, row, col);
      if (dests.some((d) => d.sector === targetSector && d.row === targetRow && d.col === targetCol)) {
        return true;
      }
    }

    for (const { sector, row, col } of getAll3pSquares()) {
      const p = sb.get(square3pKey(sector, row, col));
      if (!canAtt(p) || p.type !== "k") continue;
      for (const [dr, dc] of [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ]) {
        const step = getOrthogonalSteps3p(sector, row, col, dr, dc)[0];
        if (step && step.sector === targetSector && step.row === targetRow && step.col === targetCol) {
          return true;
        }
      }
      for (const [dr, dc] of [
        [-1, -1],
        [-1, 1],
        [1, -1],
        [1, 1],
      ]) {
        const step = getDiagonalSteps3p(sector, row, col, dr, dc)[0];
        if (step && step.sector === targetSector && step.row === targetRow && step.col === targetCol) {
          return true;
        }
      }
    }

    for (const { sector, row, col } of getAll3pSquares()) {
      const p = sb.get(square3pKey(sector, row, col));
      if (!canAtt(p) || p.type !== "p") continue;
      const fwd = getPawnForwardDir3p(attackerColor, sector, row);
      for (const capDc of [-1, 1]) {
        const step = getDiagonalSteps3p(sector, row, col, fwd.dRow, capDc)[0];
        if (step && step.sector === targetSector && step.row === targetRow && step.col === targetCol) {
          return true;
        }
      }
    }

    for (const { sector, row, col } of getAll3pSquares()) {
      const p = sb.get(square3pKey(sector, row, col));
      if (!canAtt(p)) continue;

      const traceFromPiece = (useDiag) => {
        const dirs = useDiag
          ? [
              [-1, -1],
              [-1, 1],
              [1, -1],
              [1, 1],
            ]
          : [
              [-1, 0],
              [1, 0],
              [0, -1],
              [0, 1],
            ];
        const stepFn = useDiag ? getDiagonalSteps3p : getOrthogonalSteps3p;

        for (const [dr, dc] of dirs) {
          const queue = [];
          const visited = new Set([square3pKey(sector, row, col)]);
          for (const first of stepFn(sector, row, col, dr, dc)) {
            queue.push(first);
          }

          while (queue.length > 0) {
            const cur = queue.shift();
            const curKey = square3pKey(cur.sector, cur.row, cur.col);
            if (visited.has(curKey)) continue;
            visited.add(curKey);

            if (cur.sector === targetSector && cur.row === targetRow && cur.col === targetCol) {
              return true;
            }

            const occ = sb.get(curKey);
            if (occ) {
              continue;
            }

            const curDir = cur.dir || { dRow: dr, dCol: dc };
            for (const nxt of stepFn(cur.sector, cur.row, cur.col, curDir.dRow, curDir.dCol)) {
              if (!visited.has(square3pKey(nxt.sector, nxt.row, nxt.col))) {
                queue.push(nxt);
              }
            }
          }
        }
        return false;
      };

      if ((p.type === "r" || p.type === "q") && traceFromPiece(false)) return true;
      if ((p.type === "b" || p.type === "q") && traceFromPiece(true)) return true;
    }

    return false;
  }

  function getCheckingOpponents3p(sb, kingColor) {
    if (eliminated3p[kingColor]) return [];
    const kPos = findKing3p(sb, kingColor);
    if (!kPos) return [];
    return THREE_ORDER.filter(
      (att) =>
        att !== kingColor &&
        !eliminated3p[att] &&
        isSquareAttacked3p(sb, kPos.sector, kPos.row, kPos.col, att)
    );
  }

  function isKingInCheck3p(sb, color) {
    return getCheckingOpponents3p(sb, color).length > 0;
  }

  function resolveCheckmateWinner3p(checkingOpponents, victimSide) {
    if (!checkingOpponents || checkingOpponents.length === 0) return null;
    if (checkingOpponents.length === 1) return checkingOpponents[0];
    const victimIdx = THREE_ORDER.indexOf(victimSide);
    if (victimIdx >= 0) {
      for (let step = 1; step <= 3; step++) {
        const candidate = THREE_ORDER[(victimIdx + step) % 3];
        if (checkingOpponents.includes(candidate)) return candidate;
      }
    }
    return checkingOpponents[0];
  }

  function generatePseudoMoves3pForCoord(sector, row, col, sb = sectorBoard) {
    const piece = sb.get(square3pKey(sector, row, col));
    if (!piece || piece.neutral || eliminated3p[piece.color]) return [];

    const moves = [];
    const color = piece.color;
    const isHostile = (target) => target && !target.neutral && target.color !== color;

    if (piece.type === "p") {
      const fwd = getPawnForwardDir3p(color, sector, row);
      const step1List = getOrthogonalSteps3p(sector, row, col, fwd.dRow, fwd.dCol);

      for (const s1 of step1List) {
        const occ1 = sb.get(square3pKey(s1.sector, s1.row, s1.col));
        if (!occ1) {
          moves.push({
            from: { sector, row, col },
            to: { sector: s1.sector, row: s1.row, col: s1.col },
            promotion: isPawnPromotionSquare3p(color, s1.sector, s1.row),
          });

          if (row === 2 && sector === color && s1.row === 1 && s1.sector === color) {
            const s2List = getOrthogonalSteps3p(s1.sector, s1.row, s1.col, -1, 0);
            for (const s2 of s2List) {
              if (!sb.get(square3pKey(s2.sector, s2.row, s2.col))) {
                moves.push({
                  from: { sector, row, col },
                  to: { sector: s2.sector, row: s2.row, col: s2.col },
                  doubleStep: true,
                  mid: { sector: s1.sector, row: s1.row, col: s1.col },
                });
              }
            }
          }
        }
      }

      for (const capDc of [-1, 1]) {
        const capSq = getDiagonalSteps3p(sector, row, col, fwd.dRow, capDc)[0];
        if (!capSq) continue;
        const target = sb.get(square3pKey(capSq.sector, capSq.row, capSq.col));
        if (isHostile(target)) {
          moves.push({
            from: { sector, row, col },
            to: { sector: capSq.sector, row: capSq.row, col: capSq.col },
            capture: { ...target },
            promotion: isPawnPromotionSquare3p(color, capSq.sector, capSq.row),
          });
        } else if (
          ep3p &&
          !ep3p.expired &&
          ep3p.eligibleCapturers.includes(color) &&
          ep3p.capturer !== color &&
          !eliminated3p[ep3p.capturer] &&
          sameCoord3p(ep3p.captureCell, capSq)
        ) {
          const victim = sb.get(
            square3pKey(ep3p.landing.sector, ep3p.landing.row, ep3p.landing.col)
          );
          if (victim && !victim.neutral && victim.type === "p" && victim.color === ep3p.capturer) {
            moves.push({
              from: { sector, row, col },
              to: { sector: capSq.sector, row: capSq.row, col: capSq.col },
              enPassant: true,
              epVictimCoord: { ...ep3p.landing },
              capture: { ...victim },
              promotion: isPawnPromotionSquare3p(color, capSq.sector, capSq.row),
            });
          }
        }
      }
      return moves;
    }

    if (piece.type === "n") {
      const dests = getKnightDestinations3p(sector, row, col);
      for (const dest of dests) {
        const target = sb.get(square3pKey(dest.sector, dest.row, dest.col));
        if (!target) {
          moves.push({ from: { sector, row, col }, to: dest });
        } else if (isHostile(target)) {
          moves.push({ from: { sector, row, col }, to: dest, capture: { ...target } });
        }
      }
      return moves;
    }

    if (piece.type === "k") {
      for (const [dr, dc] of [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ]) {
        const step = getOrthogonalSteps3p(sector, row, col, dr, dc)[0];
        if (!step) continue;
        const target = sb.get(square3pKey(step.sector, step.row, step.col));
        if (!target) {
          moves.push({
            from: { sector, row, col },
            to: { sector: step.sector, row: step.row, col: step.col },
          });
        } else if (isHostile(target)) {
          moves.push({
            from: { sector, row, col },
            to: { sector: step.sector, row: step.row, col: step.col },
            capture: { ...target },
          });
        }
      }

      for (const [dr, dc] of [
        [-1, -1],
        [-1, 1],
        [1, -1],
        [1, 1],
      ]) {
        const step = getDiagonalSteps3p(sector, row, col, dr, dc)[0];
        if (!step) continue;
        const target = sb.get(square3pKey(step.sector, step.row, step.col));
        if (!target) {
          moves.push({
            from: { sector, row, col },
            to: { sector: step.sector, row: step.row, col: step.col },
          });
        } else if (isHostile(target)) {
          moves.push({
            from: { sector, row, col },
            to: { sector: step.sector, row: step.row, col: step.col },
            capture: { ...target },
          });
        }
      }

      if (!piece.moved && row === 3 && col === 4 && !isKingInCheck3p(sb, color)) {
        const attackers = THREE_ORDER.filter((s) => s !== color && !eliminated3p[s]);
        const safeEmpty = (c) =>
          !sb.get(square3pKey(sector, 3, c)) &&
          !attackers.some((att) => isSquareAttacked3p(sb, sector, 3, c, att));

        const kRook = sb.get(square3pKey(sector, 3, 7));
        if (
          castling3p[color]?.k &&
          kRook &&
          !kRook.neutral &&
          kRook.color === color &&
          kRook.type === "r" &&
          !kRook.moved &&
          !sb.get(square3pKey(sector, 3, 5)) &&
          !sb.get(square3pKey(sector, 3, 6)) &&
          safeEmpty(5) &&
          safeEmpty(6)
        ) {
          moves.push({
            from: { sector, row: 3, col: 4 },
            to: { sector, row: 3, col: 6 },
            castle: "k",
            rookFrom: { sector, row: 3, col: 7 },
            rookTo: { sector, row: 3, col: 5 },
          });
        }

        const qRook = sb.get(square3pKey(sector, 3, 0));
        if (
          castling3p[color]?.q &&
          qRook &&
          !qRook.neutral &&
          qRook.color === color &&
          qRook.type === "r" &&
          !qRook.moved &&
          !sb.get(square3pKey(sector, 3, 1)) &&
          !sb.get(square3pKey(sector, 3, 2)) &&
          !sb.get(square3pKey(sector, 3, 3)) &&
          safeEmpty(3) &&
          safeEmpty(2)
        ) {
          moves.push({
            from: { sector, row: 3, col: 4 },
            to: { sector, row: 3, col: 2 },
            castle: "q",
            rookFrom: { sector, row: 3, col: 0 },
            rookTo: { sector, row: 3, col: 3 },
          });
        }
      }

      return moves;
    }

    const rayConfigs = [];
    if (piece.type === "r" || piece.type === "q") {
      rayConfigs.push({
        dirs: [
          [-1, 0],
          [1, 0],
          [0, -1],
          [0, 1],
        ],
        stepFn: getOrthogonalSteps3p,
      });
    }
    if (piece.type === "b" || piece.type === "q") {
      rayConfigs.push({
        dirs: [
          [-1, -1],
          [-1, 1],
          [1, -1],
          [1, 1],
        ],
        stepFn: getDiagonalSteps3p,
      });
    }

    const seenDestKeys = new Set();
    for (const { dirs, stepFn } of rayConfigs) {
      for (const [dr, dc] of dirs) {
        const queue = [];
        const visited = new Set([square3pKey(sector, row, col)]);
        for (const first of stepFn(sector, row, col, dr, dc)) {
          queue.push(first);
        }

        while (queue.length > 0) {
          const cur = queue.shift();
          const curKey = square3pKey(cur.sector, cur.row, cur.col);
          if (visited.has(curKey)) continue;
          visited.add(curKey);

          const target = sb.get(curKey);
          if (!target) {
            if (!seenDestKeys.has(curKey)) {
              seenDestKeys.add(curKey);
              moves.push({
                from: { sector, row, col },
                to: { sector: cur.sector, row: cur.row, col: cur.col },
              });
            }
            const curDir = cur.dir || { dRow: dr, dCol: dc };
            for (const nxt of stepFn(cur.sector, cur.row, cur.col, curDir.dRow, curDir.dCol)) {
              if (!visited.has(square3pKey(nxt.sector, nxt.row, nxt.col))) {
                queue.push(nxt);
              }
            }
          } else {
            if (isHostile(target) && !seenDestKeys.has(curKey)) {
              seenDestKeys.add(curKey);
              moves.push({
                from: { sector, row, col },
                to: { sector: cur.sector, row: cur.row, col: cur.col },
                capture: { ...target },
              });
            }
          }
        }
      }
    }

    return moves;
  }

  function simulate3pMove(sb, move, promoType = "q") {
    const next = cloneSectorBoard(sb);
    const fromK = square3pKey(move.from.sector, move.from.row, move.from.col);
    const toK = square3pKey(move.to.sector, move.to.row, move.to.col);
    const moving = next.get(fromK);
    if (!moving) return next;

    next.set(fromK, null);

    if (move.enPassant && move.epVictimCoord) {
      const vicK = square3pKey(
        move.epVictimCoord.sector,
        move.epVictimCoord.row,
        move.epVictimCoord.col
      );
      next.set(vicK, null);
    }

    const validPromo = ["q", "r", "b", "n"].includes(promoType) ? promoType : "q";
    const isPromo = Boolean(move.promotion);

    next.set(toK, {
      ...moving,
      type: isPromo ? validPromo : moving.type,
      promoted: isPromo ? true : Boolean(moving.promoted),
      moved: true,
      neutral: false,
    });

    if (move.castle && move.rookFrom && move.rookTo) {
      const rfKey = square3pKey(move.rookFrom.sector, move.rookFrom.row, move.rookFrom.col);
      const rtKey = square3pKey(move.rookTo.sector, move.rookTo.row, move.rookTo.col);
      const rook = next.get(rfKey);
      next.set(rfKey, null);
      if (rook) {
        next.set(rtKey, { ...rook, moved: true, neutral: false });
      }
    }

    return next;
  }

  function getLegalMoves3pForCoord(sector, row, col, sb = sectorBoard) {
    const piece = sb.get(square3pKey(sector, row, col));
    if (!piece || piece.neutral || eliminated3p[piece.color]) return [];
    const pseudo = generatePseudoMoves3pForCoord(sector, row, col, sb);
    return pseudo.filter((mv) => {
      const sim = simulate3pMove(sb, mv, "q");
      return !isKingInCheck3p(sim, piece.color);
    });
  }

  function getAllLegalMoves3pForSide(side, sb = sectorBoard) {
    if (eliminated3p[side]) return [];
    const all = [];
    for (const { sector, row, col } of getAll3pSquares()) {
      const p = sb.get(square3pKey(sector, row, col));
      if (p && !p.neutral && p.color === side) {
        const mvs = getLegalMoves3pForCoord(sector, row, col, sb);
        for (const mv of mvs) all.push(mv);
      }
    }
    return all;
  }

  function getSurvivingPieceCount3p(side, sb = sectorBoard) {
    let count = 0;
    for (const p of sb.values()) {
      if (p && !p.neutral && p.color === side) count += 1;
    }
    return count;
  }

  function getAllTerritoryScores3p(sb = sectorBoard) {
    const scores = { gold: 0, azure: 0, crimson: 0 };
    if (gameOver) {
      return { ...finalScores3p };
    }
    for (const side of THREE_ORDER) {
      scores[side] = getSurvivingPieceCount3p(side, sb);
    }
    return scores;
  }

  function computeTerritoryScore3p(side, sb = sectorBoard) {
    return getAllTerritoryScores3p(sb)[side] ?? 0;
  }

  function hasInsufficientMaterial3p(sb = sectorBoard) {
    for (const side of getActivePlayers3p()) {
      for (const p of sb.values()) {
        if (p && !p.neutral && p.color === side && p.type !== "k") {
          return false;
        }
      }
    }
    return true;
  }

  function turnPiecesToNeutral3p(side, sb = sectorBoard) {
    for (const [k, p] of sb.entries()) {
      if (p && !p.neutral && p.color === side) {
        sb.set(k, { ...p, neutral: true });
      }
    }
  }

  function eliminatePlayer3p(side, reason) {
    if (eliminated3p[side]) return;
    eliminated3p[side] = true;
    eliminationReason3p[side] = reason;
    eliminationOrder3p.push(side);
    turnPiecesToNeutral3p(side, sectorBoard);
  }

  function format3pStandingsSummary(reason) {
    const summaryParts = THREE_ORDER.map(
      (s) =>
        `${getDisplaySideName(s)}: ${finalScores3p[s] ?? 0} pt${(finalScores3p[s] ?? 0) === 1 ? "" : "s"} (${eliminated3p[s] ? eliminationReason3p[s] || "out" : "active"})`
    );
    const elimOrderText =
      eliminationOrder3p.length > 0
        ? `Eliminations: ${eliminationOrder3p.map((s) => getDisplaySideName(s)).join(" → ")}`
        : "Eliminations: None";

    return `Reason: ${reason} | ${summaryParts.join(" | ")} | ${elimOrderText}`;
  }

  function conclude3pCheckmate(winner, loser, reason = "checkmate") {
    gameOver = true;
    stopClocks();
    lastEndReason3p = reason;
    winnerSide = winner;

    const scores = { gold: 0, azure: 0, crimson: 0 };
    if (winner) scores[winner] = THREE_PLAYER_SCORING.checkmateWinner;
    if (loser) scores[loser] = THREE_PLAYER_SCORING.checkmateLoser;
    for (const side of THREE_ORDER) {
      if (side !== winner && side !== loser) {
        scores[side] = THREE_PLAYER_SCORING.checkmateThird;
      }
    }
    finalScores3p = scores;

    lastEndSummary = format3pStandingsSummary(reason);
    const thirdSide = THREE_ORDER.find((s) => s !== winner && s !== loser);
    const thirdNote = thirdSide
      ? `, ${getDisplaySideName(thirdSide)} gets ${THREE_PLAYER_SCORING.checkmateThird}`
      : "";
    updateStatus(
      `Checkmate! ${getDisplaySideName(winner)} wins (${THREE_PLAYER_SCORING.checkmateWinner} pt), ${getDisplaySideName(loser)} loses (${THREE_PLAYER_SCORING.checkmateLoser})${thirdNote}.`
    );

    if (hasDom && standingsBanner) {
      standingsBanner.textContent = lastEndSummary;
      standingsBanner.hidden = false;
    }
  }

  function conclude3pLastPlayerWin(winner, loser = null, reason = "last player standing") {
    gameOver = true;
    stopClocks();
    lastEndReason3p = reason;
    winnerSide = winner;

    const scores = { gold: 0, azure: 0, crimson: 0 };
    if (winner) scores[winner] = THREE_PLAYER_SCORING.checkmateWinner;
    for (const side of THREE_ORDER) {
      if (side !== winner) {
        scores[side] =
          side === loser
            ? THREE_PLAYER_SCORING.checkmateLoser
            : THREE_PLAYER_SCORING.checkmateThird;
      }
    }
    finalScores3p = scores;
    lastEndSummary = format3pStandingsSummary(reason);
    updateStatus(`${getDisplaySideName(winner)} wins (${reason})!`);

    if (hasDom && standingsBanner) {
      standingsBanner.textContent = lastEndSummary;
      standingsBanner.hidden = false;
    }
  }

  function conclude3pDraw(reason) {
    gameOver = true;
    stopClocks();
    lastEndReason3p = reason;
    winnerSide = null;

    finalScores3p = {
      gold: THREE_PLAYER_SCORING.drawEach,
      azure: THREE_PLAYER_SCORING.drawEach,
      crimson: THREE_PLAYER_SCORING.drawEach,
    };
    lastEndSummary = format3pStandingsSummary(`Draw (${reason})`);
    updateStatus(`3Chess Draw (${reason}) — ${THREE_PLAYER_SCORING.drawEach} pts each.`);

    if (hasDom && standingsBanner) {
      standingsBanner.textContent = lastEndSummary;
      standingsBanner.hidden = false;
    }
  }

  function findMatchingLegalMove3p(candidateMove) {
    if (!candidateMove?.from || !candidateMove?.to) return null;
    const mvs = getLegalMoves3pForCoord(
      candidateMove.from.sector,
      candidateMove.from.row,
      candidateMove.from.col
    );
    return (
      mvs.find(
        (m) =>
          m.to.sector === candidateMove.to.sector &&
          m.to.row === candidateMove.to.row &&
          m.to.col === candidateMove.to.col &&
          Boolean(m.enPassant) === Boolean(candidateMove.enPassant) &&
          Boolean(m.castle) === Boolean(candidateMove.castle)
      ) || null
    );
  }

  function applyMove3p(move, promoChoice = "q", fromRemote = false) {
    if (gameOver || !move?.from || !move?.to) return;
    if (
      !isValid3pCoord(move.from.sector, move.from.row, move.from.col) ||
      !isValid3pCoord(move.to.sector, move.to.row, move.to.col)
    ) {
      return;
    }

    const movingPiece = sectorBoard.get(
      square3pKey(move.from.sector, move.from.row, move.from.col)
    );
    if (!movingPiece || movingPiece.neutral) return;
    const actor = movingPiece.color;
    if (eliminated3p[actor] || actor !== turn) return;

    const verified = findMatchingLegalMove3p(move);
    if (!verified) return;
    move = verified;

    if (fromRemote && isWifiMode() && mySeat && actor === mySeat) return;

    if (movingPiece.type === "k") {
      castling3p[actor].k = false;
      castling3p[actor].q = false;
    }
    if (movingPiece.type === "r" && move.from.row === 3) {
      if (move.from.col === 7) castling3p[actor].k = false;
      if (move.from.col === 0) castling3p[actor].q = false;
    }
    if (move.capture?.type === "r" && move.to.row === 3) {
      const capSector = move.to.sector;
      if (move.to.col === 7) castling3p[capSector].k = false;
      if (move.to.col === 0) castling3p[capSector].q = false;
    }

    const validPromo = ["q", "r", "b", "n"].includes(promoChoice) ? promoChoice : "q";
    const captured = move.capture || null;

    if (captured || movingPiece.type === "p" || move.castle) {
      halfmoveClock3p = 0;
    } else {
      halfmoveClock3p += 1;
    }

    sectorBoard = simulate3pMove(sectorBoard, move, validPromo);

    if (move.doubleStep && move.mid) {
      ep3p = {
        capturer: actor,
        origin: { ...move.from },
        landing: { ...move.to },
        captureCell: { ...move.mid },
        eligibleCapturers: THREE_ORDER.filter((s) => s !== actor && !eliminated3p[s]),
        expired: false,
      };
    } else {
      ep3p = null;
    }

    lastMove = { from: { ...move.from }, to: { ...move.to } };
    selected = null;
    legalMovesForSelected = [];

    const capTag = captured ? `x${captured.type.toUpperCase()}` : "";
    const epTag = move.enPassant ? " e.p." : "";
    const promoTag = move.promotion ? `=${validPromo.toUpperCase()}` : "";
    const castleTag = move.castle === "k" ? " O-O" : move.castle === "q" ? " O-O-O" : "";
    moveHistory.push(
      `#${moveHistory.length + 1} ${getDisplaySideName(actor)} ${movingPiece.type.toUpperCase()} ${formatCoord3p(move.from)}→${formatCoord3p(move.to)}${capTag}${epTag}${promoTag}${castleTag}`
    );

    const preset = getActiveTimePreset();
    if (preset && typeof clocks[actor] === "number") {
      clocks[actor] += preset.incMs;
    }

    if (!fromRemote && isWifiMode() && ws && ws.readyState === WebSocket.OPEN) {
      ws.send(
        JSON.stringify({
          type: "move",
          seat: actor,
          move,
          promoChoice: validPromo,
          mode,
        })
      );
    }

    const activePlayers = getActivePlayers3p();
    if (activePlayers.length <= 1) {
      conclude3pLastPlayerWin(activePlayers[0] || actor, null, "last player standing");
      playSound("checkmate");
    } else {
      let candidate = nextActiveSide3p(actor);
      const skippedStalemated = [];
      let checkmatedSide = null;
      let checkmatedBy = null;
      let guard = 0;

      while (guard < 4) {
        const canMove = getAllLegalMoves3pForSide(candidate, sectorBoard).length > 0;
        const checkers = getCheckingOpponents3p(sectorBoard, candidate);

        if (!canMove && checkers.length > 0) {
          checkmatedSide = candidate;
          checkmatedBy = resolveCheckmateWinner3p(checkers, candidate);
          break;
        }

        if (!canMove && checkers.length === 0) {
          if (activePlayers.length <= 2) {
            conclude3pDraw("stalemate in two-player endgame");
            break;
          }
          skippedStalemated.push(candidate);
          const nextCand = nextActiveSide3p(candidate);
          if (nextCand === candidate) break;
          candidate = nextCand;
          guard += 1;
          continue;
        }

        break;
      }

      if (checkmatedSide) {
        eliminatePlayer3p(checkmatedSide, "checkmated");
        conclude3pCheckmate(checkmatedBy || actor, checkmatedSide, "checkmate");
        playSound("checkmate");
      } else if (!gameOver) {
        if (skippedStalemated.length >= getActivePlayers3p().length) {
          conclude3pDraw("stalemate");
          playSound("move");
        } else {
          const repCount = recordPosition3p();
          if (repCount >= 3) {
            conclude3pDraw("threefold repetition");
            playSound("move");
          } else if (halfmoveClock3p >= 150) {
            conclude3pDraw("50-round rule");
            playSound("move");
          } else if (hasInsufficientMaterial3p(sectorBoard)) {
            conclude3pDraw("insufficient material");
            playSound("move");
          } else {
            turn = candidate;
            const nowChecked = isKingInCheck3p(sectorBoard, turn);
            const skipNote =
              skippedStalemated.length > 0
                ? ` (${skippedStalemated.map((s) => getDisplaySideName(s)).join(", ")} stalemated — turn skipped)`
                : "";
            updateStatus(
              nowChecked
                ? `${getDisplaySideName(turn)} is in CHECK!${skipNote}`
                : `${getDisplaySideName(turn)} to move${skipNote}`
            );
            if (nowChecked) playSound("check");
            else if (captured) playSound("capture");
            else playSound("move");
          }
        }
      }
    }

    if (!gameOver && getActiveTimePreset()) {
      lastTickTime = Date.now();
    }

    renderHistory();
    renderScores3p();
    paintClocks();
    render();
  }

  // =====================================================================
  // 2-PLAYER (8x8) & 4-PLAYER (14x14) ENGINE
  // =====================================================================
  function isVoid4p(r, c) {
    const inTop = r < 3;
    const inBot = r > 10;
    const inLeft = c < 3;
    const inRight = c > 10;
    return (inTop || inBot) && (inLeft || inRight);
  }

  function createEmptyBoard(n) {
    return Array.from({ length: n }, () => Array(n).fill(null));
  }

  function makePiece(color, type, opts = {}) {
    return {
      color,
      type,
      moved: Boolean(opts.moved),
      promoted: Boolean(opts.promoted),
      promotedQueen: Boolean(opts.promotedQueen),
      spareKing: Boolean(opts.spareKing),
      inactive: Boolean(opts.inactive),
      autoKing: Boolean(opts.autoKing),
    };
  }

  function init2pBoard() {
    size = 8;
    board = createEmptyBoard(8);
    const back = ["r", "n", "b", "q", "k", "b", "n", "r"];
    for (let c = 0; c < 8; c++) {
      board[0][c] = makePiece("b", back[c]);
      board[1][c] = makePiece("b", "p");
      board[6][c] = makePiece("w", "p");
      board[7][c] = makePiece("w", back[c]);
    }
    turn = "w";
    castlingRights = {
      w: { k: true, q: true },
      b: { k: true, q: true },
    };
    enPassantTarget = null;
    halfmoveClock = 0;
    positionCounts = new Map();
    recordPosition2p();
  }

  function init4pBoard() {
    size = 14;
    board = createEmptyBoard(14);
    const line = ["r", "n", "b", "q", "k", "b", "n", "r"];

    for (let i = 0; i < 8; i++) {
      board[0][3 + i] = makePiece("r", line[i]);
      board[1][3 + i] = makePiece("r", "p");
    }
    for (let i = 0; i < 8; i++) {
      board[13][3 + i] = makePiece("y", line[i]);
      board[12][3 + i] = makePiece("y", "p");
    }
    for (let i = 0; i < 8; i++) {
      board[3 + i][0] = makePiece("g", line[i]);
      board[3 + i][1] = makePiece("g", "p");
    }
    for (let i = 0; i < 8; i++) {
      board[3 + i][13] = makePiece("b", line[i]);
      board[3 + i][12] = makePiece("b", "p");
    }

    turn = "r";
    scores4p = { r: 0, b: 0, y: 0, g: 0 };
    eliminated4p = { r: false, b: false, y: false, g: false };
    eliminationReason4p = { r: null, b: null, y: null, g: null };
    resigned4p = { r: false, b: false, y: false, g: false };
    autoKing4p = { r: false, b: false, y: false, g: false };
    ep4p = null;
    enPassantTarget = null;
    halfmoveClock4p = 0;
    positionCounts4p = new Map();
    awardedCheckBonusKeys = new Set();
    lastEndSummary = null;
    castling4p = {
      r: { k: true, q: true },
      b: { k: true, q: true },
      y: { k: true, q: true },
      g: { k: true, q: true },
    };
    recordPosition4p();
  }

  function serialize2pKey() {
    const rows = board.map((row) =>
      row.map((cell) => (cell ? `${cell.color}${cell.type}` : "..")).join("")
    );
    const ep = enPassantTarget ? `${enPassantTarget.r},${enPassantTarget.c}` : "-";
    const cr =
      `${castlingRights.w.k ? "K" : ""}${castlingRights.w.q ? "Q" : ""}${castlingRights.b.k ? "k" : ""}${castlingRights.b.q ? "q" : ""}` ||
      "-";
    return `${turn}|${cr}|${ep}|${rows.join("/")}`;
  }

  function recordPosition2p() {
    const key = serialize2pKey();
    positionCounts.set(key, (positionCounts.get(key) || 0) + 1);
    return positionCounts.get(key);
  }

  function serialize4pKey() {
    const rows = board.map((row) =>
      row
        .map((cell) => {
          if (!cell) return "..";
          const pq = cell.promotedQueen ? "1" : "0";
          const sk = cell.spareKing ? "S" : "0";
          const ia = cell.inactive ? "I" : "A";
          return `${cell.color}${cell.type}${pq}${sk}${ia}`;
        })
        .join("")
    );
    const epKey = ep4p
      ? `${ep4p.eligiblePlayer}:${ep4p.captureCell.r},${ep4p.captureCell.c}->${ep4p.victimPos.r},${ep4p.victimPos.c}`
      : "-";
    const elimKey = FOUR_ORDER.map((s) => (eliminated4p[s] ? "1" : "0")).join("");
    const autoKey = FOUR_ORDER.map((s) => (autoKing4p[s] ? "1" : "0")).join("");
    const crKey = FOUR_ORDER.map(
      (s) => `${castling4p[s].k ? "k" : "-"}${castling4p[s].q ? "q" : "-"}`
    ).join("");
    return `${fourPlayerVariant}|${turn}|${elimKey}|${autoKey}|${crKey}|${epKey}|${rows.join("/")}`;
  }

  function recordPosition4p() {
    const key = serialize4pKey();
    positionCounts4p.set(key, (positionCounts4p.get(key) || 0) + 1);
    return positionCounts4p.get(key);
  }

  function resetMatch() {
    clearBotTimer();
    selected = null;
    legalMovesForSelected = [];
    lastMove = null;
    moveHistory = [];
    gameOver = false;
    winnerSide = null;
    pendingPromotion = null;
    lastEndSummary = null;
    if (hasDom) {
      if (promoModal) promoModal.hidden = true;
      if (standingsBanner) standingsBanner.hidden = true;
    }

    if (isThreePlayerMode()) {
      rotated = false;
      init3pBoard();
    } else if (isFourPlayerMode()) {
      rotated = false;
      init4pBoard();
    } else {
      init2pBoard();
      if (mode === "1vbot") {
        rotated = playerSide === "b";
      }
    }

    syncGuidingHudVisibility();
    applyResponsiveViewportSizing();
    resetClocks();
    renderHistory();
    renderScores4p();
    renderScores3p();
    updateStatus();
    render();

    if (mode === "1vbot" && turn === botSide) {
      botTimer = setTimeout(makeBotMove, 260);
    }
  }

  function inBounds(r, c) {
    if (!Number.isInteger(r) || !Number.isInteger(c)) return false;
    if (r < 0 || r >= size || c < 0 || c >= size) return false;
    if (size === 14 && isVoid4p(r, c)) return false;
    return true;
  }

  function getBoardCells() {
    const cells = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        cells.push({
          r,
          c,
          playable: inBounds(r, c),
          isLight: (r + c) % 2 === 0,
        });
      }
    }
    return cells;
  }

  function isEliminatedPiece4p(piece) {
    if (!piece) return false;
    return Boolean(eliminated4p[piece.color] && !autoKing4p[piece.color]);
  }

  function isPieceActive4p(piece) {
    if (!piece) return false;
    if (piece.inactive) return false;
    if (eliminated4p[piece.color]) {
      return Boolean(piece.type === "k" && autoKing4p[piece.color] && !piece.inactive);
    }
    return true;
  }

  function isEnemyPiece4p(piece, actorColor) {
    if (!piece || piece.color === actorColor) return false;
    if (isTeamsMode() && areTeammates(actorColor, piece.color)) return false;
    return true;
  }

  function isEnemyPiece(piece, myColor) {
    if (!piece) return false;
    if (size === 14) {
      return isEnemyPiece4p(piece, myColor);
    }
    return piece.color !== myColor;
  }

  function findKing(boardState, color) {
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const p = boardState[r][c];
        if (p && p.color === color && p.type === "k" && !p.inactive) {
          return { r, c };
        }
      }
    }
    return null;
  }

  function isSquareAttacked(boardState, targetR, targetC, attackerColor) {
    if (size === 14) {
      if (eliminated4p[attackerColor] && !autoKing4p[attackerColor]) return false;
    }

    const canAttackWith = (p) => {
      if (!p || p.color !== attackerColor) return false;
      if (size === 14) {
        if (p.inactive) return false;
        if (eliminated4p[attackerColor] && p.type !== "k") return false;
      }
      return true;
    };

    const knightJumps = [
      [-2, -1], [-2, 1], [-1, -2], [-1, 2],
      [1, -2], [1, 2], [2, -1], [2, 1],
    ];
    for (const [dr, dc] of knightJumps) {
      const r = targetR + dr;
      const c = targetC + dc;
      if (inBounds(r, c)) {
        const p = boardState[r][c];
        if (canAttackWith(p) && p.type === "n") return true;
      }
    }

    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue;
        const r = targetR + dr;
        const c = targetC + dc;
        if (inBounds(r, c)) {
          const p = boardState[r][c];
          if (canAttackWith(p) && p.type === "k") return true;
        }
      }
    }

    if (size === 8) {
      const dir = attackerColor === "w" ? 1 : -1;
      for (const dc of [-1, 1]) {
        const r = targetR + dir;
        const c = targetC + dc;
        if (inBounds(r, c)) {
          const p = boardState[r][c];
          if (canAttackWith(p) && p.type === "p") return true;
        }
      }
    } else {
      const pawnAttackOffsets = {
        r: [[1, -1], [1, 1]],
        y: [[-1, -1], [-1, 1]],
        g: [[-1, 1], [1, 1]],
        b: [[-1, -1], [1, -1]],
      };
      const dirs = pawnAttackOffsets[attackerColor] || [];
      for (const [fdr, fdc] of dirs) {
        const r = targetR - fdr;
        const c = targetC - fdc;
        if (inBounds(r, c)) {
          const p = boardState[r][c];
          if (canAttackWith(p) && p.type === "p") return true;
        }
      }
    }

    const ortho = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    for (const [dr, dc] of ortho) {
      let r = targetR + dr;
      let c = targetC + dc;
      while (inBounds(r, c)) {
        const p = boardState[r][c];
        if (p) {
          if (canAttackWith(p) && (p.type === "r" || p.type === "q")) return true;
          break;
        }
        r += dr;
        c += dc;
      }
    }

    const diag = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
    for (const [dr, dc] of diag) {
      let r = targetR + dr;
      let c = targetC + dc;
      while (inBounds(r, c)) {
        const p = boardState[r][c];
        if (p) {
          if (canAttackWith(p) && (p.type === "b" || p.type === "q")) return true;
          break;
        }
        r += dr;
        c += dc;
      }
    }

    return false;
  }

  function getActiveAttackersForKing(kingColor) {
    if (size === 8) {
      return [kingColor === "w" ? "b" : "w"];
    }
    return FOUR_ORDER.filter((att) => {
      if (att === kingColor) return false;
      if (eliminated4p[att] && !autoKing4p[att]) return false;
      if (isTeamsMode() && areTeammates(kingColor, att)) return false;
      return true;
    });
  }

  function isKingInCheck(boardState, color) {
    const kingPos = findKing(boardState, color);
    if (!kingPos) return false;
    return getActiveAttackersForKing(color).some((att) =>
      isSquareAttacked(boardState, kingPos.r, kingPos.c, att)
    );
  }

  function getCheckedOpposingKings4p(boardState, checkingSide) {
    const checked = [];
    for (const targetSide of FOUR_ORDER) {
      if (targetSide === checkingSide) continue;
      if (isTeamsMode() && areTeammates(checkingSide, targetSide)) continue;
      if (eliminated4p[targetSide] && !autoKing4p[targetSide]) continue;
      const kPos = findKing(boardState, targetSide);
      if (kPos && isSquareAttacked(boardState, kPos.r, kPos.c, checkingSide)) {
        checked.push(targetSide);
      }
    }
    return checked;
  }

  function cloneBoard(boardState) {
    return boardState.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
  }

  function isPromotionSquare4p(color, r, c) {
    if (isFfaMode()) {
      if (color === "r") return r === 7 || r === 13;
      if (color === "y") return r === 6 || r === 0;
      if (color === "g") return c === 7 || c === 13;
      if (color === "b") return c === 6 || c === 0;
    }
    if (isTeamsMode()) {
      if (color === "r") return r === 10 || r === 13;
      if (color === "y") return r === 3 || r === 0;
      if (color === "g") return c === 10 || c === 13;
      if (color === "b") return c === 3 || c === 0;
    }
    return false;
  }

  function getPawnSpec4p(color) {
    if (color === "r") {
      return {
        dr: 1,
        dc: 0,
        start: (rr) => rr === 1,
        capOffsets: [[1, -1], [1, 1]],
      };
    }
    if (color === "y") {
      return {
        dr: -1,
        dc: 0,
        start: (rr) => rr === 12,
        capOffsets: [[-1, -1], [-1, 1]],
      };
    }
    if (color === "g") {
      return {
        dr: 0,
        dc: 1,
        start: (_rr, cc) => cc === 1,
        capOffsets: [[-1, 1], [1, 1]],
      };
    }
    return {
      dr: 0,
      dc: -1,
      start: (_rr, cc) => cc === 12,
      capOffsets: [[-1, -1], [1, -1]],
    };
  }

  function isEnPassantAvailable4p(actorColor, targetR, targetC) {
    if (size !== 14 || !ep4p) return false;
    if (ep4p.expired) return false;
    if (ep4p.eligiblePlayer !== actorColor) return false;
    return ep4p.captureCell.r === targetR && ep4p.captureCell.c === targetC;
  }

  function generatePseudoMovesForSquare(r, c) {
    if (isThreePlayerMode()) return [];
    if (!inBounds(r, c)) return [];
    const piece = board[r][c];
    if (!piece) return [];
    if (size === 14 && !isPieceActive4p(piece)) return [];
    if (size === 14 && autoKing4p[piece.color] && piece.type !== "k") return [];

    const moves = [];
    const color = piece.color;

    if (piece.type === "p") {
      if (size === 8) {
        const dir = color === "w" ? -1 : 1;
        const startRow = color === "w" ? 6 : 1;
        const promoRow = color === "w" ? 0 : 7;

        const r1 = r + dir;
        if (inBounds(r1, c) && !board[r1][c]) {
          moves.push({ from: { r, c }, to: { r: r1, c }, promotion: r1 === promoRow });
          const r2 = r + dir * 2;
          if (r === startRow && inBounds(r2, c) && !board[r2][c]) {
            moves.push({ from: { r, c }, to: { r: r2, c }, doublePawn: true });
          }
        }
        for (const dc of [-1, 1]) {
          const cc = c + dc;
          if (!inBounds(r1, cc)) continue;
          const target = board[r1][cc];
          if (target && isEnemyPiece(target, color)) {
            moves.push({
              from: { r, c },
              to: { r: r1, c: cc },
              capture: target,
              promotion: r1 === promoRow,
            });
          } else if (
            enPassantTarget &&
            enPassantTarget.r === r1 &&
            enPassantTarget.c === cc
          ) {
            const epVictim = board[enPassantTarget.victimR]?.[enPassantTarget.victimC];
            if (epVictim && isEnemyPiece(epVictim, color) && epVictim.type === "p") {
              moves.push({
                from: { r, c },
                to: { r: r1, c: cc },
                enPassant: true,
                capture: epVictim,
              });
            }
          }
        }
      } else {
        const cfg = getPawnSpec4p(color);
        const r1 = r + cfg.dr;
        const c1 = c + cfg.dc;
        if (inBounds(r1, c1) && !board[r1][c1]) {
          moves.push({
            from: { r, c },
            to: { r: r1, c: c1 },
            promotion: isPromotionSquare4p(color, r1, c1),
          });
          const r2 = r + cfg.dr * 2;
          const c2 = c + cfg.dc * 2;
          if (cfg.start(r, c) && inBounds(r2, c2) && !board[r2][c2]) {
            moves.push({ from: { r, c }, to: { r: r2, c: c2 }, doublePawn: true });
          }
        }
        for (const [adr, adc] of cfg.capOffsets) {
          const rr = r + adr;
          const cc = c + adc;
          if (!inBounds(rr, cc)) continue;
          const target = board[rr][cc];
          if (target && isEnemyPiece4p(target, color)) {
            moves.push({
              from: { r, c },
              to: { r: rr, c: cc },
              capture: target,
              promotion: isPromotionSquare4p(color, rr, cc),
            });
          } else if (isEnPassantAvailable4p(color, rr, cc)) {
            const vPos = ep4p.victimPos;
            const epVictim = board[vPos.r]?.[vPos.c];
            if (epVictim && epVictim.type === "p" && isEnemyPiece4p(epVictim, color)) {
              moves.push({
                from: { r, c },
                to: { r: rr, c: cc },
                enPassant: true,
                epVictimPos: { r: vPos.r, c: vPos.c },
                capture: epVictim,
                promotion: isPromotionSquare4p(color, rr, cc),
              });
            }
          }
        }
      }
      return moves;
    }

    if (piece.type === "n") {
      const jumps = [
        [-2, -1], [-2, 1], [-1, -2], [-1, 2],
        [1, -2], [1, 2], [2, -1], [2, 1],
      ];
      for (const [dr, dc] of jumps) {
        const rr = r + dr;
        const cc = c + dc;
        if (!inBounds(rr, cc)) continue;
        const target = board[rr][cc];
        if (!target) {
          moves.push({ from: { r, c }, to: { r: rr, c: cc } });
        } else if (isEnemyPiece(target, color)) {
          moves.push({ from: { r, c }, to: { r: rr, c: cc }, capture: target });
        }
      }
      return moves;
    }

    if (piece.type === "k") {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (!dr && !dc) continue;
          const rr = r + dr;
          const cc = c + dc;
          if (!inBounds(rr, cc)) continue;
          const target = board[rr][cc];
          if (!target) {
            moves.push({ from: { r, c }, to: { r: rr, c: cc } });
          } else if (isEnemyPiece(target, color)) {
            moves.push({ from: { r, c }, to: { r: rr, c: cc }, capture: target });
          }
        }
      }

      if (size === 8 && !piece.moved && !isKingInCheck(board, color)) {
        const homeRow = color === "w" ? 7 : 0;
        const opp = color === "w" ? "b" : "w";
        if (r === homeRow && c === 4) {
          if (
            castlingRights[color].k &&
            !board[homeRow][5] &&
            !board[homeRow][6] &&
            board[homeRow][7]?.type === "r" &&
            board[homeRow][7]?.color === color &&
            !board[homeRow][7]?.moved &&
            !isSquareAttacked(board, homeRow, 5, opp) &&
            !isSquareAttacked(board, homeRow, 6, opp)
          ) {
            moves.push({
              from: { r, c },
              to: { r: homeRow, c: 6 },
              castle: "k",
              rookFrom: { r: homeRow, c: 7 },
              rookTo: { r: homeRow, c: 5 },
            });
          }
          if (
            castlingRights[color].q &&
            !board[homeRow][1] &&
            !board[homeRow][2] &&
            !board[homeRow][3] &&
            board[homeRow][0]?.type === "r" &&
            board[homeRow][0]?.color === color &&
            !board[homeRow][0]?.moved &&
            !isSquareAttacked(board, homeRow, 3, opp) &&
            !isSquareAttacked(board, homeRow, 2, opp)
          ) {
            moves.push({
              from: { r, c },
              to: { r: homeRow, c: 2 },
              castle: "q",
              rookFrom: { r: homeRow, c: 0 },
              rookTo: { r: homeRow, c: 3 },
            });
          }
        }
      } else if (
        size === 14 &&
        !piece.moved &&
        !eliminated4p[color] &&
        !isKingInCheck(board, color)
      ) {
        const attackers = getActiveAttackersForKing(color);
        const safePath = (squares) =>
          squares.every(([sr, sc]) => inBounds(sr, sc) && !board[sr][sc]) &&
          squares.every(
            ([sr, sc]) => !attackers.some((att) => isSquareAttacked(board, sr, sc, att))
          );

        if (color === "r" && r === 0 && c === 7) {
          const rk = board[0][10];
          if (
            castling4p.r.k &&
            rk?.type === "r" &&
            rk?.color === "r" &&
            !rk?.moved &&
            !rk?.inactive &&
            safePath([
              [0, 8],
              [0, 9],
            ])
          ) {
            moves.push({
              from: { r, c },
              to: { r: 0, c: 9 },
              castle: "k",
              rookFrom: { r: 0, c: 10 },
              rookTo: { r: 0, c: 8 },
            });
          }
          const rq = board[0][3];
          if (
            castling4p.r.q &&
            rq?.type === "r" &&
            rq?.color === "r" &&
            !rq?.moved &&
            !rq?.inactive &&
            safePath([
              [0, 6],
              [0, 5],
              [0, 4],
            ])
          ) {
            moves.push({
              from: { r, c },
              to: { r: 0, c: 5 },
              castle: "q",
              rookFrom: { r: 0, c: 3 },
              rookTo: { r: 0, c: 6 },
            });
          }
        } else if (color === "y" && r === 13 && c === 7) {
          const yk = board[13][10];
          if (
            castling4p.y.k &&
            yk?.type === "r" &&
            yk?.color === "y" &&
            !yk?.moved &&
            !yk?.inactive &&
            safePath([
              [13, 8],
              [13, 9],
            ])
          ) {
            moves.push({
              from: { r, c },
              to: { r: 13, c: 9 },
              castle: "k",
              rookFrom: { r: 13, c: 10 },
              rookTo: { r: 13, c: 8 },
            });
          }
          const yq = board[13][3];
          if (
            castling4p.y.q &&
            yq?.type === "r" &&
            yq?.color === "y" &&
            !yq?.moved &&
            !yq?.inactive &&
            safePath([
              [13, 6],
              [13, 5],
              [13, 4],
            ])
          ) {
            moves.push({
              from: { r, c },
              to: { r: 13, c: 5 },
              castle: "q",
              rookFrom: { r: 13, c: 3 },
              rookTo: { r: 13, c: 6 },
            });
          }
        } else if (color === "g" && r === 7 && c === 0) {
          const gk = board[10][0];
          if (
            castling4p.g.k &&
            gk?.type === "r" &&
            gk?.color === "g" &&
            !gk?.moved &&
            !gk?.inactive &&
            safePath([
              [8, 0],
              [9, 0],
            ])
          ) {
            moves.push({
              from: { r, c },
              to: { r: 9, c: 0 },
              castle: "k",
              rookFrom: { r: 10, c: 0 },
              rookTo: { r: 8, c: 0 },
            });
          }
          const gq = board[3][0];
          if (
            castling4p.g.q &&
            gq?.type === "r" &&
            gq?.color === "g" &&
            !gq?.moved &&
            !gq?.inactive &&
            safePath([
              [6, 0],
              [5, 0],
              [4, 0],
            ])
          ) {
            moves.push({
              from: { r, c },
              to: { r: 5, c: 0 },
              castle: "q",
              rookFrom: { r: 3, c: 0 },
              rookTo: { r: 6, c: 0 },
            });
          }
        } else if (color === "b" && r === 7 && c === 13) {
          const bk = board[10][13];
          if (
            castling4p.b.k &&
            bk?.type === "r" &&
            bk?.color === "b" &&
            !bk?.moved &&
            !bk?.inactive &&
            safePath([
              [8, 13],
              [9, 13],
            ])
          ) {
            moves.push({
              from: { r, c },
              to: { r: 9, c: 13 },
              castle: "k",
              rookFrom: { r: 10, c: 13 },
              rookTo: { r: 8, c: 13 },
            });
          }
          const bq = board[3][13];
          if (
            castling4p.b.q &&
            bq?.type === "r" &&
            bq?.color === "b" &&
            !bq?.moved &&
            !bq?.inactive &&
            safePath([
              [6, 13],
              [5, 13],
              [4, 13],
            ])
          ) {
            moves.push({
              from: { r, c },
              to: { r: 5, c: 13 },
              castle: "q",
              rookFrom: { r: 3, c: 13 },
              rookTo: { r: 6, c: 13 },
            });
          }
        }
      }

      return moves;
    }

    const dirs = [];
    if (piece.type === "r" || piece.type === "q") {
      dirs.push([-1, 0], [1, 0], [0, -1], [0, 1]);
    }
    if (piece.type === "b" || piece.type === "q") {
      dirs.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
    }

    for (const [dr, dc] of dirs) {
      let rr = r + dr;
      let cc = c + dc;
      while (inBounds(rr, cc)) {
        const target = board[rr][cc];
        if (!target) {
          moves.push({ from: { r, c }, to: { r: rr, c: cc } });
        } else {
          if (isEnemyPiece(target, color)) {
            moves.push({ from: { r, c }, to: { r: rr, c: cc }, capture: target });
          }
          break;
        }
        rr += dr;
        cc += dc;
      }
    }

    return moves;
  }

  function simulateBoardMove(boardState, move, promoType = "q", epTarget = enPassantTarget) {
    const next = cloneBoard(boardState);
    const moving = next[move.from.r][move.from.c];
    next[move.from.r][move.from.c] = null;

    if (move.enPassant) {
      if (move.epVictimPos && next[move.epVictimPos.r]?.[move.epVictimPos.c]) {
        next[move.epVictimPos.r][move.epVictimPos.c] = null;
      } else if (epTarget && next[epTarget.victimR]?.[epTarget.victimC]) {
        next[epTarget.victimR][epTarget.victimC] = null;
      }
    }

    const isPromo = Boolean(move.promotion);
    const resolvedPromoType =
      isPromo && ["q", "r", "b", "n"].includes(promoType)
        ? promoType
        : isPromo
          ? "q"
          : moving.type;
    const isPromoted1ptQueen = Boolean(
      isPromo && size === 14 && isFfaMode() && resolvedPromoType === "q"
    );

    next[move.to.r][move.to.c] = {
      ...moving,
      type: resolvedPromoType,
      promoted: isPromo ? true : Boolean(moving.promoted),
      promotedQueen: isPromo ? isPromoted1ptQueen : Boolean(moving.promotedQueen),
      moved: true,
    };

    if (move.castle && move.rookFrom && move.rookTo) {
      const rook = next[move.rookFrom.r][move.rookFrom.c];
      next[move.rookFrom.r][move.rookFrom.c] = null;
      if (rook) {
        next[move.rookTo.r][move.rookTo.c] = { ...rook, moved: true };
      }
    }

    return next;
  }

  function getLegalMovesForSquare(r, c) {
    if (isThreePlayerMode()) return [];
    if (!inBounds(r, c)) return [];
    const piece = board[r][c];
    if (!piece) return [];
    if (size === 14 && !isPieceActive4p(piece)) return [];
    if (size === 14 && autoKing4p[piece.color] && piece.type !== "k") return [];

    const pseudo = generatePseudoMovesForSquare(r, c);
    return pseudo.filter((mv) => {
      const sim = simulateBoardMove(board, mv, "q", enPassantTarget);
      return !isKingInCheck(sim, piece.color);
    });
  }

  function getAllLegalMovesForSide(side) {
    if (isThreePlayerMode()) return getAllLegalMoves3pForSide(side, sectorBoard);
    if (size === 14 && eliminated4p[side] && !autoKing4p[side]) return [];
    const all = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const p = board[r][c];
        if (p && p.color === side) {
          if (size === 14 && !isPieceActive4p(p)) continue;
          if (size === 14 && autoKing4p[side] && p.type !== "k") continue;
          const mvs = getLegalMovesForSquare(r, c);
          for (const mv of mvs) all.push(mv);
        }
      }
    }
    return all;
  }

  function getFfaCapturePoints(piece) {
    if (!piece || isEliminatedPiece4p(piece) || !isPieceActive4p(piece)) {
      return 0;
    }
    if (piece.type === "p") return FFA_SCORING.pawn;
    if (piece.type === "n") return FFA_SCORING.knight;
    if (piece.type === "b") return FFA_SCORING.bishop;
    if (piece.type === "r") return FFA_SCORING.rook;
    if (piece.type === "q") {
      return piece.promotedQueen ? FFA_SCORING.promotedQueen : FFA_SCORING.queen;
    }
    if (piece.type === "k") {
      return piece.spareKing ? FFA_SCORING.spareKing : FFA_SCORING.king;
    }
    return 0;
  }

  function computeSimultaneousCheckPoints(checkerType, checkedCount) {
    if (checkedCount < 2) return 0;
    const isQueen = checkerType === "q";
    if (checkedCount >= 3) {
      return isQueen ? FFA_SCORING.queenCheckThreeKings : FFA_SCORING.otherCheckThreeKings;
    }
    return isQueen ? FFA_SCORING.queenCheckTwoKings : FFA_SCORING.otherCheckTwoKings;
  }

  function markAllPiecesEliminated4p(side) {
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const p = board[r][c];
        if (p && p.color === side) {
          board[r][c] = { ...p, inactive: false, autoKing: false };
        }
      }
    }
  }

  function markNonKingsKeepKing4p(side) {
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const p = board[r][c];
        if (p && p.color === side) {
          if (p.type === "k" && !p.inactive) {
            board[r][c] = { ...p, inactive: false, autoKing: true };
          } else {
            board[r][c] = { ...p, inactive: false, autoKing: false };
          }
        }
      }
    }
  }

  function eliminatePlayer4p(side, reason, { keepKingActive = false } = {}) {
    if (eliminated4p[side]) return;
    eliminated4p[side] = true;
    eliminationReason4p[side] = reason;

    if (keepKingActive && findKing(board, side)) {
      autoKing4p[side] = true;
      markNonKingsKeepKing4p(side);
    } else {
      autoKing4p[side] = false;
      markAllPiecesEliminated4p(side);
    }

    moveHistory.push(`${getDisplaySideName(side)} eliminated (${reason})`);
    renderHistory();
    renderScores4p();
  }

  function buildFinalStandings4p(note = "") {
    if (isTeamsMode()) {
      const lines = ["RY", "BG"].map((teamCode) => {
        const members = FOUR_ORDER.filter((s) => TEAMS_4P[s] === teamCode).map(
          (s) => getDisplaySideName(s)
        );
        const tag = winnerSide && TEAMS_4P[winnerSide] === teamCode ? "Winner" : "Runner-up";
        return `${TEAM_NAMES[teamCode]} (${members.join(" + ")}): ${tag}`;
      });
      lastEndSummary = note ? `${note} — ${lines.join(" | ")}` : lines.join(" | ");
    } else {
      const ranked = [...FOUR_ORDER].sort((a, b) => (scores4p[b] || 0) - (scores4p[a] || 0));
      const lines = ranked.map(
        (s, i) =>
          `#${i + 1} ${getDisplaySideName(s)}: ${scores4p[s] || 0} pts (${eliminated4p[s] ? eliminationReason4p[s] || "eliminated" : "active"})`
      );
      lastEndSummary = note ? `${note} — ${lines.join(" | ")}` : lines.join(" | ");
    }

    if (hasDom && standingsBanner) {
      standingsBanner.textContent = lastEndSummary;
      standingsBanner.hidden = false;
    }
  }

  function concludeFfaGameByThreeEliminations() {
    if (gameOver || !isFfaMode()) return true;
    const remaining = FOUR_ORDER.filter((s) => !eliminated4p[s]);
    if (remaining.length <= 1) {
      gameOver = true;
      stopClocks();
      const lastPlayer = remaining[0] || null;
      winnerSide = lastPlayer;

      if (lastPlayer) {
        for (const other of FOUR_ORDER) {
          if (other === lastPlayer) continue;
          const kPos = findKing(board, other);
          if (kPos && autoKing4p[other] && !eliminated4p[other]) {
            scores4p[lastPlayer] = (scores4p[lastPlayer] || 0) + FFA_SCORING.king;
          }
        }
        const sortedByScore = [...FOUR_ORDER].sort(
          (a, b) => (scores4p[b] || 0) - (scores4p[a] || 0)
        );
        const topPlayer = sortedByScore[0];
        winnerSide = topPlayer;
        updateStatus(
          `FFA Complete! ${getDisplaySideName(topPlayer)} leads with ${scores4p[topPlayer]} pts (${getDisplaySideName(lastPlayer)} last remaining).`
        );
      } else {
        updateStatus("FFA Complete!");
      }

      buildFinalStandings4p("Three players eliminated");
      return true;
    }
    return false;
  }

  function concludeFfaDraw4p(reason) {
    if (gameOver || !isFfaMode()) return;
    gameOver = true;
    stopClocks();
    const activePlayers = FOUR_ORDER.filter((s) => !eliminated4p[s]);
    for (const s of activePlayers) {
      scores4p[s] = (scores4p[s] || 0) + FFA_SCORING.drawEachBonus;
    }
    const sortedByScore = [...FOUR_ORDER].sort((a, b) => (scores4p[b] || 0) - (scores4p[a] || 0));
    winnerSide = sortedByScore[0];
    updateStatus(
      `Draw by ${reason} (+${FFA_SCORING.drawEachBonus} pts to each remaining player).`
    );
    buildFinalStandings4p(`Draw (${reason})`);
  }

  function hasInsufficientMaterial4pFfa() {
    for (const s of FOUR_ORDER) {
      if (eliminated4p[s] && !autoKing4p[s]) continue;
      for (let r = 0; r < 14; r++) {
        for (let c = 0; c < 14; c++) {
          const p = board[r][c];
          if (p && p.color === s && isPieceActive4p(p) && p.type !== "k") {
            return false;
          }
        }
      }
    }
    return true;
  }

  function canClaimVictory4pFfa(claimingSide = null) {
    if (gameOver || !isFfaMode()) return { eligible: false };
    const activePlayers = FOUR_ORDER.filter((s) => !eliminated4p[s]);
    if (activePlayers.length !== 2) return { eligible: false };

    const [a, b] = activePlayers;
    const scoreA = scores4p[a] || 0;
    const scoreB = scores4p[b] || 0;

    if (claimingSide) {
      if (!activePlayers.includes(claimingSide)) return { eligible: false };
      const other = claimingSide === a ? b : a;
      const myScore = claimingSide === a ? scoreA : scoreB;
      const oppScore = claimingSide === a ? scoreB : scoreA;
      const lead = myScore - oppScore;
      const oppAfterBonus = oppScore + FFA_SCORING.victoryClaimOpponentPoints;
      if (lead >= FFA_SCORING.victoryClaimMinLead && myScore > oppAfterBonus) {
        return { eligible: true, claimant: claimingSide, opponent: other, lead };
      }
      return { eligible: false };
    }

    if (
      scoreA - scoreB >= FFA_SCORING.victoryClaimMinLead &&
      scoreA > scoreB + FFA_SCORING.victoryClaimOpponentPoints
    ) {
      return { eligible: true, claimant: a, opponent: b, lead: scoreA - scoreB };
    }
    if (
      scoreB - scoreA >= FFA_SCORING.victoryClaimMinLead &&
      scoreB > scoreA + FFA_SCORING.victoryClaimOpponentPoints
    ) {
      return { eligible: true, claimant: b, opponent: a, lead: scoreB - scoreA };
    }
    return { eligible: false };
  }

  function claimVictory4pFfa(claimantSide = null) {
    const check = canClaimVictory4pFfa(claimantSide);
    if (!check.eligible) return false;

    const { claimant, opponent } = check;
    scores4p[opponent] = (scores4p[opponent] || 0) + FFA_SCORING.victoryClaimOpponentPoints;
    resigned4p[claimant] = true;
    eliminatePlayer4p(claimant, "claimed 2-player victory", { keepKingActive: false });
    gameOver = true;
    stopClocks();
    winnerSide = claimant;
    updateStatus(
      `${getDisplaySideName(claimant)} claimed victory (+${FFA_SCORING.victoryClaimOpponentPoints} pts to ${getDisplaySideName(opponent)}; ${getDisplaySideName(claimant)} wins at ${scores4p[claimant]} pts)!`
    );
    buildFinalStandings4p("Two-player +21pt victory claim");
    renderHistory();
    renderScores4p();
    paintClocks();
    render();
    return true;
  }

  function performAutomaticKingMove4p(side) {
    if (!autoKing4p[side]) return false;
    const kingPos = findKing(board, side);
    if (!kingPos) {
      eliminatePlayer4p(side, "auto-king captured", { keepKingActive: false });
      return false;
    }

    const kingMoves = getLegalMovesForSquare(kingPos.r, kingPos.c);
    const inCheck = isKingInCheck(board, side);

    if (kingMoves.length === 0) {
      if (inCheck) {
        eliminatePlayer4p(side, "auto-king checkmated", { keepKingActive: false });
      } else {
        if (isFfaMode()) {
          for (const s of FOUR_ORDER) {
            if (!eliminated4p[s]) {
              scores4p[s] = (scores4p[s] || 0) + FFA_SCORING.opponentStalemateEachBonus;
            }
          }
        }
        eliminatePlayer4p(side, "auto-king stalemated", { keepKingActive: false });
      }
      return false;
    }

    const chosen = kingMoves[Math.floor(Math.random() * kingMoves.length)];
    const capTarget = chosen.capture;

    if (
      capTarget &&
      isFfaMode() &&
      !isEliminatedPiece4p(capTarget) &&
      isPieceActive4p(capTarget)
    ) {
      scores4p[side] = (scores4p[side] || 0) + getFfaCapturePoints(capTarget);
    }

    board = simulateBoardMove(board, chosen, "q", ep4p);
    if (ep4p && ep4p.eligiblePlayer === side) {
      ep4p.expired = true;
    }
    lastMove = { from: { ...chosen.from }, to: { ...chosen.to } };
    moveHistory.push(
      `#${moveHistory.length + 1} Auto-King ${getDisplaySideName(side)} (${formatSquareCoord(chosen.from.r, chosen.from.c)})→(${formatSquareCoord(chosen.to.r, chosen.to.c)})${capTarget ? `x${capTarget.type.toUpperCase()}` : ""}`
    );
    return true;
  }

  function handleResignation4p(side) {
    if (gameOver || resigned4p[side] || eliminated4p[side]) return;
    resigned4p[side] = true;

    if (isTeamsMode()) {
      const losingTeam = TEAMS_4P[side];
      const winningTeam = losingTeam === "RY" ? "BG" : "RY";
      eliminatePlayer4p(side, "resigned", { keepKingActive: false });
      gameOver = true;
      stopClocks();
      winnerSide = FOUR_ORDER.find((s) => TEAMS_4P[s] === winningTeam) || null;
      updateStatus(`${getDisplaySideName(side)} resigned. ${TEAM_NAMES[winningTeam]} wins!`);
      buildFinalStandings4p(`${getDisplaySideName(side)} resigned`);
      return;
    }

    eliminatePlayer4p(side, "resigned", { keepKingActive: true });
    if (concludeFfaGameByThreeEliminations()) return;

    if (turn === side) {
      let nextSide = nextActiveSide4p(side);
      let guard = 0;
      while (!gameOver && autoKing4p[nextSide] && guard < 8) {
        performAutomaticKingMove4p(nextSide);
        if (concludeFfaGameByThreeEliminations()) return;
        const after = nextActiveSide4p(nextSide);
        if (after === nextSide) break;
        nextSide = after;
        guard += 1;
      }
      turn = nextSide;
      updateStatus(`${getDisplaySideName(turn)} to move`);
    }
  }

  function handleTimeout4p(flaggedSide) {
    if (gameOver || eliminated4p[flaggedSide]) return;

    if (isTeamsMode()) {
      const losingTeam = TEAMS_4P[flaggedSide];
      const winningTeam = losingTeam === "RY" ? "BG" : "RY";
      eliminatePlayer4p(flaggedSide, "timed out", { keepKingActive: false });
      gameOver = true;
      stopClocks();
      winnerSide = FOUR_ORDER.find((s) => TEAMS_4P[s] === winningTeam) || null;
      updateStatus(`${getDisplaySideName(flaggedSide)} ran out of time. ${TEAM_NAMES[winningTeam]} wins!`);
      buildFinalStandings4p(`${getDisplaySideName(flaggedSide)} timed out`);
      return;
    }

    eliminatePlayer4p(flaggedSide, "timed out", { keepKingActive: true });
    if (concludeFfaGameByThreeEliminations()) return;

    if (turn === flaggedSide) {
      let nextSide = nextActiveSide4p(flaggedSide);
      let guard = 0;
      while (!gameOver && autoKing4p[nextSide] && guard < 8) {
        performAutomaticKingMove4p(nextSide);
        if (concludeFfaGameByThreeEliminations()) return;
        const after = nextActiveSide4p(nextSide);
        if (after === nextSide) break;
        nextSide = after;
        guard += 1;
      }
      turn = nextSide;
      updateStatus(`${getDisplaySideName(turn)} to move`);
    }
  }

  function nextActiveSide4p(currentSide) {
    const idx = FOUR_ORDER.indexOf(currentSide);
    if (idx < 0) return "r";
    for (let step = 1; step <= 4; step++) {
      const candidate = FOUR_ORDER[(idx + step) % 4];
      if (!eliminated4p[candidate]) return candidate;
    }
    return currentSide;
  }

  function hasInsufficientMaterial2p(side) {
    const pieces = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (p && p.color === side) {
          pieces.push({ type: p.type, r, c });
        }
      }
    }
    const nonKings = pieces.filter((x) => x.type !== "k");
    if (nonKings.length === 0) return true;
    if (nonKings.length === 1 && (nonKings[0].type === "b" || nonKings[0].type === "n")) {
      return true;
    }
    return false;
  }

  function updateCastling4pRights(actor, move, movingPiece) {
    if (movingPiece.type === "k") {
      castling4p[actor].k = false;
      castling4p[actor].q = false;
    }

    const rookHomeMap = [
      { side: "r", wing: "k", r: 0, c: 10 },
      { side: "r", wing: "q", r: 0, c: 3 },
      { side: "y", wing: "k", r: 13, c: 10 },
      { side: "y", wing: "q", r: 13, c: 3 },
      { side: "g", wing: "k", r: 10, c: 0 },
      { side: "g", wing: "q", r: 3, c: 0 },
      { side: "b", wing: "k", r: 10, c: 13 },
      { side: "b", wing: "q", r: 3, c: 13 },
    ];

    for (const item of rookHomeMap) {
      if (move.from.r === item.r && move.from.c === item.c) {
        castling4p[item.side][item.wing] = false;
      }
      if (move.to.r === item.r && move.to.c === item.c) {
        castling4p[item.side][item.wing] = false;
      }
    }
  }

  function findMatchingLegalMove(candidateMove) {
    if (!candidateMove?.from || !candidateMove?.to) return null;
    if (
      !inBounds(candidateMove.from.r, candidateMove.from.c) ||
      !inBounds(candidateMove.to.r, candidateMove.to.c)
    ) {
      return null;
    }
    const moves = getLegalMovesForSquare(candidateMove.from.r, candidateMove.from.c);
    return (
      moves.find(
        (m) =>
          m.to.r === candidateMove.to.r &&
          m.to.c === candidateMove.to.c &&
          Boolean(m.castle) === Boolean(candidateMove.castle) &&
          Boolean(m.enPassant) === Boolean(candidateMove.enPassant)
      ) || null
    );
  }

  function applyMove(move, promoChoice = "q", fromRemote = false) {
    if (isThreePlayerMode()) {
      applyMove3p(move, promoChoice, fromRemote);
      return;
    }

    if (gameOver || !move?.from || !move?.to) return;
    if (!inBounds(move.from.r, move.from.c) || !inBounds(move.to.r, move.to.c)) return;

    const movingPiece = board[move.from.r]?.[move.from.c];
    if (!movingPiece) return;
    const actor = movingPiece.color;
    if (actor !== turn) return;
    if (size === 14 && (eliminated4p[actor] || !isPieceActive4p(movingPiece))) return;

    const verified = findMatchingLegalMove(move);
    if (!verified) return;
    move = verified;

    if (fromRemote && isWifiMode() && mySeat && actor === mySeat) return;

    clearBotTimer();

    if (size === 8) {
      if (movingPiece.type === "k") {
        castlingRights[actor].k = false;
        castlingRights[actor].q = false;
      }
      if (movingPiece.type === "r") {
        if (actor === "w" && move.from.r === 7 && move.from.c === 7) castlingRights.w.k = false;
        if (actor === "w" && move.from.r === 7 && move.from.c === 0) castlingRights.w.q = false;
        if (actor === "b" && move.from.r === 0 && move.from.c === 7) castlingRights.b.k = false;
        if (actor === "b" && move.from.r === 0 && move.from.c === 0) castlingRights.b.q = false;
      }
      if (move.capture && move.capture.type === "r") {
        if (move.to.r === 7 && move.to.c === 7) castlingRights.w.k = false;
        if (move.to.r === 7 && move.to.c === 0) castlingRights.w.q = false;
        if (move.to.r === 0 && move.to.c === 7) castlingRights.b.k = false;
        if (move.to.r === 0 && move.to.c === 0) castlingRights.b.q = false;
      }
    } else {
      updateCastling4pRights(actor, move, movingPiece);
    }

    const activeEp2p = enPassantTarget;
    const activeEp4p = ep4p;

    let epCapturedPiece = null;
    if (move.enPassant) {
      if (size === 14) {
        const vPos = move.epVictimPos || activeEp4p?.victimPos;
        if (vPos && board[vPos.r]?.[vPos.c]) {
          epCapturedPiece = { ...board[vPos.r][vPos.c] };
        }
      } else if (activeEp2p) {
        const vr = activeEp2p.victimR;
        const vc = activeEp2p.victimC;
        if (board[vr]?.[vc] && board[vr][vc].type === "p" && board[vr][vc].color !== actor) {
          epCapturedPiece = { ...board[vr][vc] };
        }
      }
    }

    if (size === 8) {
      if (move.doublePawn) {
        const midR = (move.from.r + move.to.r) / 2;
        const midC = (move.from.c + move.to.c) / 2;
        enPassantTarget = { r: midR, c: midC, victimR: move.to.r, victimC: move.to.c };
      } else {
        enPassantTarget = null;
      }
    } else {
      const nextTurnCandidate = nextActiveSide4p(actor);
      if (move.doublePawn) {
        const midR = (move.from.r + move.to.r) / 2;
        const midC = (move.from.c + move.to.c) / 2;
        ep4p = {
          origin: { r: move.from.r, c: move.from.c },
          destination: { r: move.to.r, c: move.to.c },
          captureCell: { r: midR, c: midC },
          victimPos: { r: move.to.r, c: move.to.c },
          eligiblePlayer: nextTurnCandidate,
          expired: false,
        };
      } else {
        if (ep4p) ep4p.expired = true;
        ep4p = null;
      }
      enPassantTarget = null;
    }

    const capturedPiece = move.capture || epCapturedPiece || null;
    const sanitizedPromo = ["q", "r", "b", "n"].includes(promoChoice) ? promoChoice : "q";
    const effectivePromo = sanitizedPromo;
    const capturedWasEliminated4p =
      size === 14 && capturedPiece && isEliminatedPiece4p(capturedPiece);

    if (
      size === 14 &&
      isFfaMode() &&
      capturedPiece &&
      !capturedWasEliminated4p &&
      isPieceActive4p(capturedPiece)
    ) {
      scores4p[actor] = (scores4p[actor] || 0) + getFfaCapturePoints(capturedPiece);
    }

    board = simulateBoardMove(board, move, effectivePromo, activeEp2p);
    lastMove = { from: { ...move.from }, to: { ...move.to } };
    selected = null;
    legalMovesForSelected = [];

    const preset = getActiveTimePreset();
    if (preset && typeof clocks[actor] === "number") {
      clocks[actor] += preset.incMs;
    }

    const sideLabel = getDisplaySideName(actor);
    const capTag = capturedPiece
      ? capturedWasEliminated4p
        ? `x(${capturedPiece.type.toUpperCase()})`
        : `x${capturedPiece.type.toUpperCase()}`
      : "";
    const epTag = move.enPassant ? " e.p." : "";
    const promoTag = move.promotion ? `=${effectivePromo.toUpperCase()}` : "";
    const castleTag = move.castle === "k" ? " O-O" : move.castle === "q" ? " O-O-O" : "";
    const moveNum = moveHistory.length + 1;
    moveHistory.push(
      `#${moveNum} ${sideLabel} ${movingPiece.type.toUpperCase()} ${formatSquareCoord(move.from.r, move.from.c)}→${formatSquareCoord(move.to.r, move.to.c)}${capTag}${epTag}${promoTag}${castleTag}`
    );

    if (!fromRemote && isWifiMode() && ws && ws.readyState === WebSocket.OPEN) {
      ws.send(
        JSON.stringify({
          type: "move",
          seat: actor,
          move,
          promoChoice: effectivePromo,
          ruleset: fourPlayerVariant,
          mode,
        })
      );
    }

    if (size === 8) {
      if (capturedPiece || movingPiece.type === "p") {
        halfmoveClock = 0;
      } else {
        halfmoveClock += 1;
      }

      const nextSide = actor === "w" ? "b" : "w";
      turn = nextSide;
      const repCount = recordPosition2p();
      const legalNext = getAllLegalMovesForSide(nextSide);
      const inCheck = isKingInCheck(board, nextSide);

      if (legalNext.length === 0) {
        gameOver = true;
        stopClocks();
        if (inCheck) {
          winnerSide = actor;
          updateStatus(`Checkmate! ${getDisplaySideName(actor)} wins!`);
          playSound("checkmate");
        } else {
          updateStatus("Draw by stalemate.");
          playSound("move");
        }
      } else if (hasInsufficientMaterial2p("w") && hasInsufficientMaterial2p("b")) {
        gameOver = true;
        stopClocks();
        updateStatus("Draw by insufficient material.");
        playSound("move");
      } else if (repCount >= 5) {
        gameOver = true;
        stopClocks();
        updateStatus("Draw by fivefold repetition.");
        playSound("move");
      } else if (halfmoveClock >= 150) {
        gameOver = true;
        stopClocks();
        updateStatus("Draw by 75-move rule.");
        playSound("move");
      } else {
        updateStatus(
          inCheck ? `${getDisplaySideName(nextSide)} is in CHECK!` : `${getDisplaySideName(nextSide)} to move`
        );
        if (inCheck) {
          playSound("check");
        } else if (capturedPiece) {
          playSound("capture");
        } else {
          playSound("move");
        }
      }
    } else {
      const movedPieceNow = board[move.to.r][move.to.c];

      if (isFfaMode()) {
        const checkedKings = getCheckedOpposingKings4p(board, actor);
        if (checkedKings.length >= 2 && movedPieceNow) {
          const checkPts = computeSimultaneousCheckPoints(movedPieceNow.type, checkedKings.length);
          const checkKey = `chk|${moveNum}|${actor}|${movedPieceNow.type}|${checkedKings.slice().sort().join(",")}`;
          if (checkPts > 0 && !awardedCheckBonusKeys.has(checkKey)) {
            awardedCheckBonusKeys.add(checkKey);
            scores4p[actor] = (scores4p[actor] || 0) + checkPts;
          }
        }

        if (
          capturedPiece &&
          capturedPiece.type === "k" &&
          !capturedWasEliminated4p &&
          isPieceActive4p(capturedPiece)
        ) {
          scores4p[actor] = (scores4p[actor] || 0) + FFA_SCORING.king;
        }
      }

      if (capturedPiece || movingPiece.type === "p" || move.castle) {
        halfmoveClock4p = 0;
      } else {
        halfmoveClock4p += 1;
      }

      if (isFfaMode() && concludeFfaGameByThreeEliminations()) {
        playSound("checkmate");
      } else {
        const rep4p = recordPosition4p();
        if (isFfaMode() && hasInsufficientMaterial4pFfa()) {
          concludeFfaDraw4p("insufficient material");
          playSound("move");
        } else if (isFfaMode() && rep4p >= 3) {
          concludeFfaDraw4p("threefold repetition");
          playSound("move");
        } else if (isFfaMode() && halfmoveClock4p >= 100) {
          concludeFfaDraw4p("50-move rule");
          playSound("move");
        } else {
          let candidate = nextActiveSide4p(actor);
          let guard = 0;
          let ended = false;

          while (!gameOver && guard < 12) {
            if (autoKing4p[candidate]) {
              performAutomaticKingMove4p(candidate);
              if (isFfaMode() && concludeFfaGameByThreeEliminations()) {
                ended = true;
                break;
              }
              const nextCand = nextActiveSide4p(candidate);
              if (nextCand === candidate) break;
              candidate = nextCand;
              guard += 1;
              continue;
            }

            const legalForCandidate = getAllLegalMovesForSide(candidate);
            const inCheckCandidate = isKingInCheck(board, candidate);

            if (legalForCandidate.length === 0) {
              if (isTeamsMode()) {
                if (inCheckCandidate) {
                  const winningTeam = TEAMS_4P[actor];
                  eliminatePlayer4p(candidate, "checkmated", { keepKingActive: false });
                  gameOver = true;
                  stopClocks();
                  winnerSide = FOUR_ORDER.find((s) => TEAMS_4P[s] === winningTeam) || actor;
                  updateStatus(
                    `Checkmate on ${getDisplaySideName(candidate)}! ${TEAM_NAMES[winningTeam]} wins!`
                  );
                  buildFinalStandings4p(`Checkmate on ${getDisplaySideName(candidate)}`);
                  ended = true;
                  break;
                } else {
                  gameOver = true;
                  stopClocks();
                  updateStatus(`Draw by stalemate on ${getDisplaySideName(candidate)} in Teams mode.`);
                  buildFinalStandings4p("Draw by stalemate");
                  ended = true;
                  break;
                }
              } else {
                if (inCheckCandidate) {
                  scores4p[actor] = (scores4p[actor] || 0) + FFA_SCORING.checkmateBonus;
                  eliminatePlayer4p(candidate, "checkmated", { keepKingActive: false });
                } else {
                  if (candidate === actor) {
                    scores4p[actor] = (scores4p[actor] || 0) + FFA_SCORING.selfStalemateBonus;
                  } else {
                    for (const s of FOUR_ORDER) {
                      if (!eliminated4p[s]) {
                        scores4p[s] = (scores4p[s] || 0) + FFA_SCORING.opponentStalemateEachBonus;
                      }
                    }
                  }
                  eliminatePlayer4p(candidate, "stalemated", { keepKingActive: false });
                }

                if (concludeFfaGameByThreeEliminations()) {
                  ended = true;
                  break;
                }
                const nextCand = nextActiveSide4p(candidate);
                if (nextCand === candidate) break;
                candidate = nextCand;
              }
            } else {
              break;
            }
            guard += 1;
          }

          if (!gameOver && !ended) {
            turn = candidate;
            const nowInCheck = isKingInCheck(board, turn);
            updateStatus(
              nowInCheck ? `${getDisplaySideName(turn)} is in CHECK!` : `${getDisplaySideName(turn)} to move`
            );
            if (nowInCheck) {
              playSound("check");
            } else if (capturedPiece) {
              playSound("capture");
            } else {
              playSound("move");
            }
          } else if (ended && gameOver) {
            playSound("checkmate");
          }
        }
      }
    }

    if (!gameOver && getActiveTimePreset()) {
      lastTickTime = Date.now();
    }

    renderHistory();
    renderScores4p();
    renderScores3p();
    paintClocks();
    render();

    if (!gameOver && mode === "1vbot" && turn === botSide) {
      botTimer = setTimeout(makeBotMove, 260);
    }
  }

  function makeBotMove() {
    botTimer = null;
    if (gameOver || mode !== "1vbot" || turn !== botSide) return;
    const moves = getAllLegalMovesForSide(botSide);
    if (!moves.length) return;

    const elo = eloSlider ? Number(eloSlider.value) : 1200;
    const randomness = Math.max(0.08, Math.min(0.85, (1900 - elo) / 1400));

    let chosen = moves[Math.floor(Math.random() * moves.length)];
    if (Math.random() > randomness) {
      let bestScore = -Infinity;
      for (const mv of moves) {
        let score = Math.random() * 0.4;
        if (mv.capture || mv.enPassant) score += (PIECE_VALUES[mv.capture?.type || "p"] || 1) * 10;
        if (mv.promotion) score += 8;
        if (mv.castle) score += 3;
        const sim = simulateBoardMove(board, mv, "q", enPassantTarget);
        if (isKingInCheck(sim, playerSide)) score += 2.5;
        if (score > bestScore) {
          bestScore = score;
          chosen = mv;
        }
      }
    }

    applyMove(chosen, "q", false);
  }

  function shouldPromptPromotion4p(move) {
    if (!move || !move.promotion) return false;
    return isFfaMode() || isTeamsMode();
  }

  function openPromotionModal(move) {
    pendingPromotion = move;
    if (!hasDom || !promoModal || !promoChoices) {
      if (move) {
        if (isThreePlayerMode()) applyMove3p(move, "q", false);
        else applyMove(move, "q", false);
      }
      return;
    }
    promoChoices.innerHTML = "";
    for (const pType of ["q", "r", "b", "n"]) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "promo-btn";
      btn.textContent = PIECE_GLYPHS[pType];
      btn.title = pType.toUpperCase();
      btn.addEventListener("click", () => {
        promoModal.hidden = true;
        const mv = pendingPromotion;
        pendingPromotion = null;
        if (mv) {
          if (isThreePlayerMode()) applyMove3p(mv, pType, false);
          else applyMove(mv, pType, false);
        }
      });
      promoChoices.appendChild(btn);
    }
    promoModal.hidden = false;
  }

  function onSquare3pClick(sector, row, col) {
    getAudioContext();
    if (gameOver || Boolean(pendingPromotion) || !isThreePlayerMode()) return;
    if (!isValid3pCoord(sector, row, col)) return;
    if (eliminated3p[turn]) return;
    if (isWifiMode() && mySeat && turn !== mySeat) return;

    const clickedPiece = sectorBoard.get(square3pKey(sector, row, col));

    if (selected && selected.sector) {
      const matched = legalMovesForSelected.find(
        (m) => m.to.sector === sector && m.to.row === row && m.to.col === col
      );
      if (matched) {
        if (matched.promotion) {
          openPromotionModal(matched);
        } else {
          applyMove3p(matched, "q", false);
        }
        return;
      }

      if (clickedPiece && !clickedPiece.neutral && clickedPiece.color === turn) {
        selected = { sector, row, col };
        legalMovesForSelected = getLegalMoves3pForCoord(sector, row, col);
        render();
        return;
      }

      selected = null;
      legalMovesForSelected = [];
      playSound("invalid");
      render();
      return;
    }

    if (clickedPiece && !clickedPiece.neutral && clickedPiece.color === turn) {
      selected = { sector, row, col };
      legalMovesForSelected = getLegalMoves3pForCoord(sector, row, col);
      render();
    } else {
      playSound("invalid");
    }
  }

  function onSquareClick(r, c) {
    if (isThreePlayerMode()) return;
    getAudioContext();
    if (gameOver || Boolean(pendingPromotion)) return;
    if (!inBounds(r, c)) return;
    if (mode === "1vbot" && turn !== playerSide) return;
    if (isWifiMode() && mySeat && turn !== mySeat) return;
    if (size === 14 && eliminated4p[turn] && !autoKing4p[turn]) return;

    const clickedPiece = board[r][c];
    if (size === 14 && clickedPiece && !isPieceActive4p(clickedPiece)) return;

    if (selected) {
      const matched = legalMovesForSelected.find((m) => m.to.r === r && m.to.c === c);
      if (matched) {
        if (size === 8 && matched.promotion && mode !== "1vbot") {
          openPromotionModal(matched);
        } else if (size === 14 && shouldPromptPromotion4p(matched)) {
          openPromotionModal(matched);
        } else {
          applyMove(matched, "q", false);
        }
        return;
      }

      if (
        clickedPiece &&
        clickedPiece.color === turn &&
        (size !== 14 || isPieceActive4p(clickedPiece))
      ) {
        selected = { r, c };
        legalMovesForSelected = getLegalMovesForSquare(r, c);
        render();
        return;
      }

      selected = null;
      legalMovesForSelected = [];
      playSound("invalid");
      render();
      return;
    }

    if (
      clickedPiece &&
      clickedPiece.color === turn &&
      (size !== 14 || isPieceActive4p(clickedPiece))
    ) {
      selected = { r, c };
      legalMovesForSelected = getLegalMovesForSquare(r, c);
      render();
    } else {
      playSound("invalid");
    }
  }

  function updateStatus(customText) {
    const inCheck = isThreePlayerMode()
      ? !gameOver && isKingInCheck3p(sectorBoard, turn)
      : !gameOver && isKingInCheck(board, turn);

    if (hasDom && checkIndicator) {
      checkIndicator.hidden = !inCheck;
    }
    if (!hasDom || !statusText) return;
    if (customText) {
      statusText.textContent = customText;
      return;
    }
    if (isThreePlayerMode()) {
      statusText.textContent = `${getDisplaySideName(turn)} to move [3Chess · 96 Hex Squares]`;
    } else if (isFourPlayerMode()) {
      const modeTag = isTeamsMode() ? `Teams (${TEAMS_4P[turn]})` : "FFA";
      statusText.textContent = `${getDisplaySideName(turn)} to move [${modeTag}]`;
    } else {
      statusText.textContent = `${getDisplaySideName(turn)} to move`;
    }
  }

  function renderScores3p() {
    if (!hasDom || !isThreePlayerMode()) return;
    for (const side of THREE_ORDER) {
      const pillEl = safeEl(`scorePill-${side}`);
      const stateEl = safeEl(`state-${side}`);
      const metaEl = safeEl(`terrMeta-${side}`);
      const isElim = Boolean(eliminated3p[side]);
      if (pillEl) {
        pillEl.classList.toggle("eliminated", isElim);
        pillEl.classList.toggle("active-turn-pill", !gameOver && !isElim && turn === side);
      }
      if (stateEl) {
        stateEl.textContent = isElim
          ? `(${eliminationReason3p[side] || "Eliminated"})`
          : "(Active)";
      }
      if (metaEl) {
        const pcs = getSurvivingPieceCount3p(side, sectorBoard);
        if (gameOver) {
          metaEl.textContent = `Score: ${finalScores3p[side] ?? 0} | Pcs: ${pcs}`;
        } else {
          metaEl.textContent = `Pcs: ${pcs}`;
        }
      }
    }
  }

  function renderScores4p() {
    if (!hasDom || !isFourPlayerMode()) return;
    if (scoresBar) {
      scoresBar.classList.toggle("teams-mode", isTeamsMode());
    }
    for (const side of FOUR_ORDER) {
      const scoreEl = safeEl(`score-${side}`);
      const pillEl = safeEl(`scorePill-${side}`);
      const stateEl = safeEl(`state-${side}`);
      if (scoreEl) scoreEl.textContent = String(scores4p[side] || 0);
      if (pillEl) {
        pillEl.classList.toggle("eliminated", Boolean(eliminated4p[side]));
        pillEl.classList.toggle(
          "active-turn-pill",
          !gameOver && !eliminated4p[side] && turn === side
        );
      }
      if (stateEl) {
        if (eliminated4p[side] && autoKing4p[side]) {
          stateEl.textContent = "(Auto-King)";
        } else if (eliminated4p[side]) {
          stateEl.textContent = "(Eliminated)";
        } else if (isTeamsMode()) {
          stateEl.textContent = `(${TEAMS_4P[side]})`;
        } else {
          stateEl.textContent = "(Active)";
        }
      }
    }
    const claimInfo = canClaimVictory4pFfa(isWifiMode() && mySeat ? mySeat : null);
    if (claimWinBtn) {
      claimWinBtn.hidden = !claimInfo.eligible;
    }
    if (dockClaimBtn) {
      dockClaimBtn.hidden = !claimInfo.eligible;
    }
  }

  function populateHistoryTarget(targetList) {
    if (!targetList) return;
    targetList.innerHTML = "";
    if (!moveHistory.length) {
      const li = document.createElement("li");
      li.className = "history-empty";
      li.textContent = "No moves yet.";
      targetList.appendChild(li);
      return;
    }
    for (const entry of moveHistory) {
      const li = document.createElement("li");
      li.className = "history-item";
      li.textContent = entry;
      targetList.appendChild(li);
    }
    targetList.scrollTop = targetList.scrollHeight;
  }

  function renderHistory() {
    if (!hasDom) return;
    if (moveCountLabel) {
      moveCountLabel.textContent = `${moveHistory.length} ${moveHistory.length === 1 ? "move" : "moves"}`;
    }

    if (isThreePlayerMode()) {
      if (historyCard) historyCard.hidden = true;
      if (historyList) historyList.innerHTML = "";
    } else {
      if (historyCard) historyCard.hidden = false;
      populateHistoryTarget(historyList);
    }

    populateHistoryTarget(modalHistoryList);
  }

  function openOptionsModal() {
    if (!hasDom || !optionsModal || !optionsModalBody) return;
    optionsModalBody.innerHTML = "";

    const makeRow = (labelText, controlEl) => {
      const wrap = document.createElement("div");
      wrap.className = "form-group";
      const lbl = document.createElement("label");
      lbl.textContent = labelText;
      wrap.appendChild(lbl);
      wrap.appendChild(controlEl);
      return wrap;
    };

    const grid = document.createElement("div");
    grid.className = "form-grid";

    const mSel = document.createElement("select");
    for (const opt of Array.from(modeSelect?.options || [])) {
      const o = document.createElement("option");
      o.value = opt.value;
      o.textContent = opt.textContent;
      o.selected = opt.value === (modeSelect?.value || mode);
      mSel.appendChild(o);
    }
    grid.appendChild(makeRow("Game Mode", mSel));

    const vSel = document.createElement("select");
    for (const opt of Array.from(fourPlayerVariantSelect?.options || [])) {
      const o = document.createElement("option");
      o.value = opt.value;
      o.textContent = opt.textContent;
      o.selected = opt.value === (fourPlayerVariantSelect?.value || fourPlayerVariant);
      vSel.appendChild(o);
    }
    const vWrap = makeRow("4-Player Ruleset", vSel);
    vWrap.hidden = !(mSel.value === "4p" || mSel.value === "wifi4");
    grid.appendChild(vWrap);

    const tSel = document.createElement("select");
    for (const opt of Array.from(timeControlSelect?.options || [])) {
      const o = document.createElement("option");
      o.value = opt.value;
      o.textContent = opt.textContent;
      o.selected = opt.value === (timeControlSelect?.value || "none");
      tSel.appendChild(o);
    }
    const tWrap = makeRow("Time Control", tSel);
    tWrap.hidden = mSel.value === "1vbot";
    grid.appendChild(tWrap);

    const thSel = document.createElement("select");
    for (const [val, txt] of [
      ["dark", "Dark Theme"],
      ["light", "Light Theme"],
    ]) {
      const o = document.createElement("option");
      o.value = val;
      o.textContent = txt;
      o.selected = val === currentTheme;
      thSel.appendChild(o);
    }
    grid.appendChild(makeRow("Theme", thSel));

    optionsModalBody.appendChild(grid);

    const botPanel = document.createElement("div");
    botPanel.className = "sub-panel";
    botPanel.hidden = mSel.value !== "1vbot";
    const botGrid = document.createElement("div");
    botGrid.className = "form-grid";

    const sideSel = document.createElement("select");
    for (const [val, txt] of [
      ["w", "White"],
      ["b", "Black"],
    ]) {
      const o = document.createElement("option");
      o.value = val;
      o.textContent = txt;
      o.selected = val === (botSideSelect?.value || playerSide);
      sideSel.appendChild(o);
    }
    botGrid.appendChild(makeRow("Play As", sideSel));

    const eloInp = document.createElement("input");
    eloInp.type = "range";
    eloInp.min = "600";
    eloInp.max = "1900";
    eloInp.step = "50";
    eloInp.value = eloSlider?.value || "1100";
    const eloLblWrap = document.createElement("div");
    eloLblWrap.className = "form-group";
    const eloLbl = document.createElement("label");
    const updateEloLbl = () => {
      eloLbl.textContent = `Bot Strength: ${eloInp.value} ${getEloTierLabel(Number(eloInp.value))}`;
    };
    updateEloLbl();
    eloInp.addEventListener("input", updateEloLbl);
    eloLblWrap.appendChild(eloLbl);
    eloLblWrap.appendChild(eloInp);
    botGrid.appendChild(eloLblWrap);

    botPanel.appendChild(botGrid);
    optionsModalBody.appendChild(botPanel);

    mSel.addEventListener("change", () => {
      const val = mSel.value;
      vWrap.hidden = !(val === "4p" || val === "wifi4");
      tWrap.hidden = val === "1vbot";
      botPanel.hidden = val !== "1vbot";
    });

    optionsModal._readDraft = () => {
      if (modeSelect) modeSelect.value = mSel.value;
      if (fourPlayerVariantSelect) fourPlayerVariantSelect.value = vSel.value;
      if (timeControlSelect && mSel.value !== "1vbot") timeControlSelect.value = tSel.value;
      if (botSideSelect) botSideSelect.value = sideSel.value;
      if (eloSlider) eloSlider.value = eloInp.value;
      applyTheme(thSel.value, true);
      syncConfigUI();
    };

    optionsModal.hidden = false;
  }

  function openMovesModal() {
    if (!hasDom || !movesModal) return;
    populateHistoryTarget(modalHistoryList);
    movesModal.hidden = false;
  }

  function getPieceBacklightClass(pieceColor) {
    if (!isMultiplayerMode() || gameOver || pieceColor !== turn) return "";
    if (isFourPlayerMode()) {
      return pieceColor === "b" ? "turn-backlight-b4" : `turn-backlight-${pieceColor}`;
    }
    return `turn-backlight-${pieceColor}`;
  }

  function getPieceColorClass(pieceColor) {
    if (isFourPlayerMode() && pieceColor === "b") return "p-b4";
    return `p-${pieceColor}`;
  }

  function getPieceRotationDeg() {
    if (!isMultiplayerMode() || gameOver) return 0;
    if (isFourPlayerMode()) {
      const map = { r: 180, y: 0, b: -90, g: 90 };
      return map[turn] ?? 0;
    }
    return turn === "b" ? 180 : 0;
  }

  const HEX_OUTER_RADIUS = 222;

  function getHexVertex(idx, radiusPx = HEX_OUTER_RADIUS) {
    const rad = (((idx % 6) + 6) % 6) * (Math.PI / 3);
    return {
      x: radiusPx * Math.cos(rad),
      y: radiusPx * Math.sin(rad),
    };
  }

  function getEdgeMidpoint(idx, radiusPx = HEX_OUTER_RADIUS) {
    const a = getHexVertex(idx, radiusPx);
    const b = getHexVertex(idx + 1, radiusPx);
    return {
      x: (a.x + b.x) / 2,
      y: (a.y + b.y) / 2,
    };
  }

  function getKiteQuad(kiteIdx, uIdx, vIdx, radiusPx = HEX_OUTER_RADIUS) {
    const C = { x: 0, y: 0 };
    const M1 = getEdgeMidpoint(kiteIdx - 1, radiusPx);
    const V = getHexVertex(kiteIdx, radiusPx);
    const M2 = getEdgeMidpoint(kiteIdx, radiusPx);

    const bilerp = (u, v) => ({
      x:
        (1 - u) * (1 - v) * C.x +
        u * (1 - v) * M1.x +
        u * v * V.x +
        (1 - u) * v * M2.x,
      y:
        (1 - u) * (1 - v) * C.y +
        u * (1 - v) * M1.y +
        u * v * V.y +
        (1 - u) * v * M2.y,
    });

    const u0 = uIdx / KITE_DIVS;
    const u1 = (uIdx + 1) / KITE_DIVS;
    const v0 = vIdx / KITE_DIVS;
    const v1 = (vIdx + 1) / KITE_DIVS;

    const p00 = bilerp(u0, v0);
    const p10 = bilerp(u1, v0);
    const p11 = bilerp(u1, v1);
    const p01 = bilerp(u0, v1);
    const cx = (p00.x + p10.x + p11.x + p01.x) / 4;
    const cy = (p00.y + p10.y + p11.y + p01.y) / 4;

    return { p00, p10, p11, p01, pts: [p00, p10, p11, p01], cx, cy };
  }

  const SECTOR_BASE_KITE = {
    gold: 1,
    azure: 3,
    crimson: 5,
  };

  function mapCellToKite(sector, row, col) {
    const baseKite = SECTOR_BASE_KITE[sector] ?? 1;
    const depth = SECTOR_ROWS - 1 - row;
    if (col < 4) {
      return {
        kiteIdx: baseKite,
        uIdx: 3 - col,
        vIdx: 3 - depth,
      };
    }
    return {
      kiteIdx: (baseKite + 1) % 6,
      uIdx: 3 - depth,
      vIdx: col - 4,
    };
  }

  function getDekleWedgeQuad(wedgeIdx, localR, localC, radiusPx = HEX_OUTER_RADIUS) {
    return getKiteQuad(wedgeIdx, localR, localC, radiusPx);
  }

  function map3pCellToWedge(sector, row, col) {
    const mapped = mapCellToKite(sector, row, col);
    return {
      wedgeIdx: mapped.kiteIdx,
      localR: mapped.uIdx,
      localC: mapped.vIdx,
    };
  }

  function regularHexagonPoints(radiusPx = HEX_OUTER_RADIUS) {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const pt = getHexVertex(i, radiusPx);
      pts.push(`${pt.x.toFixed(2)},${pt.y.toFixed(2)}`);
    }
    return pts.join(" ");
  }

  const SECTOR_PALETTE_3P = {
    gold: {
      light: "#f3dfb6",
      dark: "#c99242",
      tokenFill: "#e6b84c",
      tokenStroke: "#4d3308",
    },
    azure: {
      light: "#dceaf8",
      dark: "#6b9ed4",
      tokenFill: "#6ba4e8",
      tokenStroke: "#10325e",
    },
    crimson: {
      light: "#f4d8dc",
      dark: "#c46b73",
      tokenFill: "#e06c75",
      tokenStroke: "#5c1117",
    },
  };

  function renderSquareHexBoard3p() {
    if (!hasDom || !boardEl) return;
    boardEl.className = "board square-hex-board board-96-3p dekle-96-board";
    boardEl.innerHTML = "";

    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "-248 -248 496 496");
    svg.setAttribute("class", "square-hex-svg");
    svg.setAttribute("data-square-count", "96");
    svg.setAttribute("data-wedge-count", "6");
    svg.setAttribute("data-squares-per-wedge", "16");

    const rotOffsetDeg = rotated ? 120 : 0;
    const boardGroup = document.createElementNS(ns, "g");
    boardGroup.setAttribute("transform", `rotate(${rotOffsetDeg})`);

    const checkedSides = new Set();
    for (const s of THREE_ORDER) {
      if (!eliminated3p[s] && isKingInCheck3p(sectorBoard, s)) {
        checkedSides.add(s);
      }
    }

    let renderedQuadCount = 0;

    for (const sector of THREE_ORDER) {
      const sectorGroup = document.createElementNS(ns, "g");
      sectorGroup.setAttribute("class", `sector-square-grid sector-${sector}`);
      sectorGroup.setAttribute("data-sector", sector);
      const pal = SECTOR_PALETTE_3P[sector] || SECTOR_PALETTE_3P.gold;

      for (let row = 0; row < SECTOR_ROWS; row++) {
        for (let col = 0; col < SECTOR_COLS; col++) {
          renderedQuadCount += 1;
          const { kiteIdx, uIdx, vIdx } = mapCellToKite(sector, row, col);
          const { p00, p10, p11, p01, cx, cy } = getKiteQuad(
            kiteIdx,
            uIdx,
            vIdx,
            HEX_OUTER_RADIUS
          );

          const isLight = get3pSquareColorClass(row, col) === 0;
          const isSelected =
            selected &&
            selected.sector === sector &&
            selected.row === row &&
            selected.col === col;
          const isLast =
            lastMove &&
            ((lastMove.from.sector === sector &&
              lastMove.from.row === row &&
              lastMove.from.col === col) ||
              (lastMove.to.sector === sector &&
                lastMove.to.row === row &&
                lastMove.to.col === col));

          const piece = sectorBoard.get(square3pKey(sector, row, col));
          const isCheckedKing = Boolean(
            piece && !piece.neutral && piece.type === "k" && checkedSides.has(piece.color)
          );

          const poly = document.createElementNS(ns, "polygon");
          poly.setAttribute(
            "points",
            `${p00.x.toFixed(2)},${p00.y.toFixed(2)} ${p10.x.toFixed(2)},${p10.y.toFixed(2)} ${p11.x.toFixed(2)},${p11.y.toFixed(2)} ${p01.x.toFixed(2)},${p01.y.toFixed(2)}`
          );
          poly.setAttribute("data-sq-3p", square3pKey(sector, row, col));
          poly.setAttribute("data-wedge", String(kiteIdx));
          poly.setAttribute("fill", isSelected ? "#ffe066" : isLight ? pal.light : pal.dark);
          poly.setAttribute("stroke", "#2a180d");
          poly.setAttribute("stroke-width", isLast ? "1.7" : "1.05");

          const classes = [
            "sq-3p",
            `sq-3p-${sector}`,
            `wedge-${kiteIdx}`,
            isLight ? "light" : "dark",
          ];
          if (isLast) classes.push("last-move");
          if (isSelected) classes.push("selected");
          if (isCheckedKing) classes.push("in-check");
          poly.setAttribute("class", classes.join(" "));
          poly.addEventListener("click", () => onSquare3pClick(sector, row, col));
          sectorGroup.appendChild(poly);

          const isLegalDest = legalMovesForSelected.some(
            (m) => m.to.sector === sector && m.to.row === row && m.to.col === col
          );
          if (isLegalDest) {
            if (piece && !piece.neutral && piece.color !== turn) {
              const ring = document.createElementNS(ns, "circle");
              ring.setAttribute("cx", cx.toFixed(2));
              ring.setAttribute("cy", cy.toFixed(2));
              ring.setAttribute("r", "9");
              ring.setAttribute("fill", "none");
              ring.setAttribute("stroke", "#b91c1c");
              ring.setAttribute("stroke-width", "2.5");
              ring.setAttribute("class", "sq-3p-capture-ring");
              ring.style.pointerEvents = "none";
              sectorGroup.appendChild(ring);
            } else {
              const dot = document.createElementNS(ns, "circle");
              dot.setAttribute("cx", cx.toFixed(2));
              dot.setAttribute("cy", cy.toFixed(2));
              dot.setAttribute("r", "5.2");
              dot.setAttribute("fill", "#1f2937");
              dot.setAttribute("fill-opacity", "0.78");
              dot.setAttribute("class", "sq-3p-legal-dot");
              dot.style.pointerEvents = "none";
              sectorGroup.appendChild(dot);
            }
          }

          if (piece) {
            const wEdge = Math.hypot(p11.x - p01.x, p11.y - p01.y);
            const hEdge = Math.hypot(p01.x - p00.x, p01.y - p00.y);
            const cellSpan = Math.max(14, Math.min(26, Math.min(wEdge, hEdge) * 0.78));
            const pPal = SECTOR_PALETTE_3P[piece.color] || SECTOR_PALETTE_3P.gold;
            const glyph = PIECE_GLYPHS[piece.type] || piece.type.toUpperCase();

            const imgEl = document.createElementNS(ns, "image");
            const fallbackSvg = encodeURIComponent(
              `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">` +
                `<circle cx="32" cy="32" r="24" fill="${piece.neutral ? "#cbd5e1" : pPal.tokenFill}" ` +
                `stroke="${piece.neutral ? "#475569" : pPal.tokenStroke}" stroke-width="4.5"/>` +
                `<text x="32" y="42" text-anchor="middle" font-size="36" font-weight="bold" ` +
                `font-family="sans-serif" fill="${piece.neutral ? "#334155" : pPal.tokenStroke}">${glyph}</text></svg>`
            );
            imgEl.setAttribute("href", getPieceAssetPath3p(piece.color, piece.type));
            imgEl.addEventListener(
              "error",
              () => {
                if (!imgEl.dataset.fallbackApplied) {
                  imgEl.dataset.fallbackApplied = "1";
                  imgEl.setAttribute("href", `data:image/svg+xml,${fallbackSvg}`);
                }
              },
              { once: true }
            );
            imgEl.setAttribute("x", (cx - cellSpan / 2).toFixed(2));
            imgEl.setAttribute("y", (cy - cellSpan / 2).toFixed(2));
            imgEl.setAttribute("width", cellSpan.toFixed(2));
            imgEl.setAttribute("height", cellSpan.toFixed(2));
            imgEl.setAttribute(
              "class",
              piece.neutral ? "sq-3p-piece-img neutral-piece" : "sq-3p-piece-img"
            );
            imgEl.style.pointerEvents = "none";
            sectorGroup.appendChild(imgEl);
          }
        }
      }

      boardGroup.appendChild(sectorGroup);
    }

    for (let k = 0; k < 6; k++) {
      const mid = getEdgeMidpoint(k, HEX_OUTER_RADIUS);
      const seam = document.createElementNS(ns, "line");
      seam.setAttribute("x1", "0");
      seam.setAttribute("y1", "0");
      seam.setAttribute("x2", mid.x.toFixed(2));
      seam.setAttribute("y2", mid.y.toFixed(2));
      seam.setAttribute("stroke", "#2a180d");
      seam.setAttribute("stroke-width", "1.7");
      seam.setAttribute("class", "dekle-wedge-seam");
      seam.style.pointerEvents = "none";
      boardGroup.appendChild(seam);
    }

    const outerHex = document.createElementNS(ns, "polygon");
    outerHex.setAttribute("points", regularHexagonPoints(HEX_OUTER_RADIUS));
    outerHex.setAttribute("fill", "none");
    outerHex.setAttribute("stroke", "#1e120a");
    outerHex.setAttribute("stroke-width", "2.8");
    outerHex.setAttribute("class", "hex-outer-boundary");
    outerHex.style.pointerEvents = "none";
    boardGroup.appendChild(outerHex);

    svg.setAttribute("data-rendered-quads", String(renderedQuadCount));
    svg.appendChild(boardGroup);
    boardEl.appendChild(svg);
  }

  function render() {
    if (!hasDom || !boardEl) return;
    applyResponsiveViewportSizing();
    if (isThreePlayerMode()) {
      renderSquareHexBoard3p();
      return;
    }

    boardEl.className = `board size-${size}`;
    boardEl.innerHTML = "";

    const checkedSides = new Set();
    if (size === 14) {
      for (const s of FOUR_ORDER) {
        if ((!eliminated4p[s] || autoKing4p[s]) && isKingInCheck(board, s)) {
          checkedSides.add(s);
        }
      }
    } else {
      for (const s of ["w", "b"]) {
        if (isKingInCheck(board, s)) checkedSides.add(s);
      }
    }

    const cells = getBoardCells();
    const total = cells.length;

    for (let visualIdx = 0; visualIdx < total; visualIdx++) {
      const mappedIdx = rotated ? total - 1 - visualIdx : visualIdx;
      const cell = cells[mappedIdx];
      const { r, c, playable, isLight } = cell;

      const sq = document.createElement("div");
      sq.className = "sq";

      if (!playable) {
        sq.classList.add("void");
        boardEl.appendChild(sq);
        continue;
      }

      sq.classList.add(isLight ? "light" : "dark");

      if (
        lastMove &&
        ((lastMove.from.r === r && lastMove.from.c === c) ||
          (lastMove.to.r === r && lastMove.to.c === c))
      ) {
        sq.classList.add("last-move");
      }

      if (selected && selected.r === r && selected.c === c) {
        sq.classList.add("selected");
      }

      if (legalMovesForSelected.some((m) => m.to.r === r && m.to.c === c)) {
        sq.classList.add("legal-dot");
      }

      const piece = board[r][c];
      if (piece) {
        if (piece.type === "k" && checkedSides.has(piece.color)) {
          sq.classList.add("in-check");
        }
        const span = document.createElement("span");
        span.className = `piece ${getPieceColorClass(piece.color)}`;
        if (size === 14 && eliminated4p[piece.color] && !isPieceActive4p(piece)) {
          span.classList.add("eliminated-piece");
        }
        const backlight = getPieceBacklightClass(piece.color);
        if (backlight) span.classList.add(backlight);
        span.style.setProperty("--piece-rot", `${getPieceRotationDeg()}deg`);
        span.textContent = PIECE_GLYPHS[piece.type] || "";
        sq.appendChild(span);
      }

      sq.addEventListener("click", () => onSquareClick(r, c));
      boardEl.appendChild(sq);
    }
  }

  function isSeatValidForCurrentMode(seat) {
    if (!seat) return false;
    if (mode === "wifi2") return seat === "w" || seat === "b";
    if (mode === "wifi3") return THREE_ORDER.includes(seat);
    if (mode === "wifi4") return FOUR_ORDER.includes(seat);
    return false;
  }

  function closeSocketSafely() {
    wsSessionId += 1;
    if (ws) {
      const activeWs = ws;
      ws = null;
      try {
        activeWs.close();
      } catch {
        // Ignore close errors on already closed sockets
      }
    }
  }

  function connectWifiRoom() {
    if (!hasDom || typeof WebSocket === "undefined" || typeof location === "undefined") return;
    const room = (roomInput?.value || "").trim().toUpperCase();
    if (!room) {
      if (mpStatus) mpStatus.textContent = "Enter a room code first.";
      return;
    }
    const chosenSeat = seatSelect?.value;
    if (!isSeatValidForCurrentMode(chosenSeat)) {
      if (mpStatus) mpStatus.textContent = "Select a valid seat for this mode.";
      return;
    }

    closeSocketSafely();
    const sessionId = wsSessionId;
    mySeat = chosenSeat;
    const proto = location.protocol === "https:" ? "wss:" : "ws:";
    const url = `${proto}//${location.host}`;

    try {
      const socket = new WebSocket(url);
      ws = socket;
      if (mpStatus) {
        mpStatus.textContent = `Connecting to ${room} as ${getDisplaySideName(mySeat)}...`;
      }

      socket.addEventListener("open", () => {
        if (sessionId !== wsSessionId || ws !== socket) return;
        socket.send(
          JSON.stringify({
            type: "join",
            room,
            seat: mySeat,
            mode,
            ruleset: fourPlayerVariant,
          })
        );
      });

      socket.addEventListener("message", (ev) => {
        if (sessionId !== wsSessionId || ws !== socket) return;
        let msg;
        try {
          msg = JSON.parse(ev.data);
        } catch {
          return;
        }
        if (msg.type === "joined") {
          mySeat = msg.seat || mySeat;
          if (mpStatus) {
            const countText =
              typeof msg.players === "number" ? ` · ${msg.players} connected` : "";
            mpStatus.textContent = `Connected to ${room} (${getDisplaySideName(mySeat)})${countText}`;
          }
        } else if (msg.type === "peer_joined") {
          if (mpStatus && mySeat) {
            const countText =
              typeof msg.players === "number" ? ` · ${msg.players} connected` : "";
            mpStatus.textContent = `Connected to ${room} (${getDisplaySideName(mySeat)})${countText}`;
          }
        } else if (msg.type === "seat_taken") {
          mySeat = null;
          if (mpStatus) {
            mpStatus.textContent = `Seat ${getDisplaySideName(msg.seat)} is already taken in room ${room}.`;
          }
        } else if (msg.type === "move" && msg.move) {
          if (msg.seat && !isSeatValidForCurrentMode(msg.seat)) return;
          if (isThreePlayerMode()) {
            applyMove3p(msg.move, msg.promoChoice || "q", true);
          } else {
            applyMove(msg.move, msg.promoChoice || "q", true);
          }
        } else if (msg.type === "resign" && msg.seat && isSeatValidForCurrentMode(msg.seat)) {
          if (isThreePlayerMode()) {
            if (!eliminated3p[msg.seat]) {
              eliminatePlayer3p(msg.seat, "resigned");
              const remaining = getActivePlayers3p();
              if (remaining.length === 1) {
                conclude3pLastPlayerWin(remaining[0], msg.seat, "opponent resigned");
              } else if (!gameOver && turn === msg.seat) {
                turn = nextActiveSide3p(msg.seat);
                updateStatus(`${getDisplaySideName(turn)} to move`);
              }
            }
            renderHistory();
            renderScores3p();
            paintClocks();
            render();
          } else if (isFourPlayerMode()) {
            handleResignation4p(msg.seat);
            renderHistory();
            renderScores4p();
            paintClocks();
            render();
          } else if (!gameOver) {
            const winner = msg.seat === "w" ? "b" : "w";
            gameOver = true;
            winnerSide = winner;
            stopClocks();
            moveHistory.push(`${getDisplaySideName(msg.seat)} resigned`);
            updateStatus(`${getDisplaySideName(msg.seat)} resigned. ${getDisplaySideName(winner)} wins!`);
            playSound("checkmate");
            renderHistory();
            paintClocks();
            render();
          }
        } else if (msg.type === "claim_victory" && msg.seat && isSeatValidForCurrentMode(msg.seat)) {
          claimVictory4pFfa(msg.seat);
        } else if (msg.type === "restart" || msg.type === "reset") {
          if (msg.ruleset === "ffa" || msg.ruleset === "teams") {
            fourPlayerVariant = msg.ruleset;
            if (fourPlayerVariantSelect) fourPlayerVariantSelect.value = fourPlayerVariant;
            syncConfigUI();
          }
          resetMatch();
        }
      });

      socket.addEventListener("close", () => {
        if (sessionId !== wsSessionId || ws !== socket) return;
        ws = null;
        if (mpStatus) mpStatus.textContent = "Disconnected from room.";
      });
    } catch {
      if (mpStatus) mpStatus.textContent = "Could not connect WebSocket.";
    }
  }

  function triggerResignAction() {
    if (gameOver) return;
    const targetSide = isWifiMode() && mySeat ? mySeat : turn;
    if (isThreePlayerMode()) {
      if (eliminated3p[targetSide]) return;
      eliminatePlayer3p(targetSide, "resigned");
      const remaining = getActivePlayers3p();
      if (remaining.length === 1) {
        conclude3pLastPlayerWin(remaining[0], targetSide, "opponent resigned");
      } else if (turn === targetSide) {
        turn = nextActiveSide3p(targetSide);
        updateStatus(`${getDisplaySideName(turn)} to move`);
      }
      renderHistory();
      renderScores3p();
      paintClocks();
      render();
    } else if (isFourPlayerMode()) {
      handleResignation4p(targetSide);
      renderHistory();
      renderScores4p();
      paintClocks();
      render();
    } else {
      const winner = targetSide === "w" ? "b" : "w";
      gameOver = true;
      winnerSide = winner;
      stopClocks();
      moveHistory.push(`${getDisplaySideName(targetSide)} resigned`);
      updateStatus(`${getDisplaySideName(targetSide)} resigned. ${getDisplaySideName(winner)} wins!`);
      playSound("checkmate");
      renderHistory();
      paintClocks();
      render();
    }
    if (isWifiMode() && ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: "resign", seat: targetSide }));
    }
  }

  function triggerFlipAction() {
    rotated = !rotated;
    sync2pClockOrder();
    render();
  }

  function triggerClaimAction() {
    const claimant = isWifiMode() && mySeat ? mySeat : null;
    const ok = claimVictory4pFfa(claimant);
    if (ok && isWifiMode() && ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: "claim_victory", seat: claimant }));
    }
  }

  function triggerNewGameAction() {
    resetMatch();
    if (isWifiMode() && ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: "restart", mode, ruleset: fourPlayerVariant }));
    }
  }

  function destroy() {
    stopClocks();
    clearBotTimer();
    closeSocketSafely();
    hideBackExitToast();
  }

  if (hasDom) {
    initThemeAndPreferences();

    themeLightBtn?.addEventListener("click", () => applyTheme("light", true));
    themeDarkBtn?.addEventListener("click", () => applyTheme("dark", true));
    themeSelect?.addEventListener("change", () => applyTheme(themeSelect.value, true));

    doubleTapExitToggle?.addEventListener("change", () => {
      if (typeof localStorage !== "undefined") {
        try {
          localStorage.setItem(DOUBLE_TAP_STORAGE_KEY, String(Boolean(doubleTapExitToggle.checked)));
        } catch {
          // Ignore storage errors
        }
      }
      if (!doubleTapExitToggle.checked) {
        hideBackExitToast();
        lastBackPressAt = 0;
      }
    });

    window?.addEventListener("popstate", () => {
      const inMatch = Boolean(matchScreen && !matchScreen.hidden);
      backGuardActive = false;

      if (inMatch && isDoubleTapExitEnabled()) {
        const now = Date.now();
        if (now - lastBackPressAt <= 2000) {
          lastBackPressAt = 0;
          hideBackExitToast();
          stopClocks();
          clearBotTimer();
          if (optionsModal) optionsModal.hidden = true;
          if (movesModal) movesModal.hidden = true;
          showScreen("config");
        } else {
          lastBackPressAt = now;
          armBackNavigationGuard();
          showBackExitToast();
        }
      } else if (inMatch) {
        stopClocks();
        clearBotTimer();
        if (optionsModal) optionsModal.hidden = true;
        if (movesModal) movesModal.hidden = true;
        showScreen("config");
      }
    });

    window?.addEventListener("resize", () => {
      applyResponsiveViewportSizing();
      if (matchScreen && !matchScreen.hidden) {
        const isMobile = (window.innerWidth || 1200) <= 820;
        if (appHeader) appHeader.hidden = isMobile;
      }
    });
    modeSelect?.addEventListener("change", syncConfigUI);
    fourPlayerVariantSelect?.addEventListener("change", syncConfigUI);
    timeControlSelect?.addEventListener("change", syncGuidingHudVisibility);
    botSideSelect?.addEventListener("change", syncConfigUI);
    eloSlider?.addEventListener("input", () => {
      if (eloValue) eloValue.textContent = eloSlider.value;
      if (eloTier) eloTier.textContent = getEloTierLabel(Number(eloSlider.value));
    });

    joinBtn?.addEventListener("click", connectWifiRoom);

    startMatchBtn?.addEventListener("click", () => {
      getAudioContext();
      syncConfigUI();
      showScreen("match");
      resetMatch();
    });

    const goToSetup = () => {
      stopClocks();
      clearBotTimer();
      if (optionsModal) optionsModal.hidden = true;
      if (movesModal) movesModal.hidden = true;
      showScreen("config");
    };

    backToConfigBtn?.addEventListener("click", goToSetup);
    mobileSetupBtn?.addEventListener("click", goToSetup);

    flipBtn?.addEventListener("click", triggerFlipAction);
    dockFlipBtn?.addEventListener("click", triggerFlipAction);

    claimWinBtn?.addEventListener("click", triggerClaimAction);
    dockClaimBtn?.addEventListener("click", triggerClaimAction);

    resignBtn?.addEventListener("click", triggerResignAction);
    dockResignBtn?.addEventListener("click", triggerResignAction);

    newGameBtn?.addEventListener("click", triggerNewGameAction);
    dockNewBtn?.addEventListener("click", triggerNewGameAction);

    statusOptionsBtn?.addEventListener("click", openOptionsModal);
    dockOptionsBtn?.addEventListener("click", openOptionsModal);
    closeOptionsModalBtn?.addEventListener("click", () => {
      if (optionsModal) optionsModal.hidden = true;
    });
    applyOptionsBtn?.addEventListener("click", () => {
      if (optionsModal?._readDraft) optionsModal._readDraft();
      if (optionsModal) optionsModal.hidden = true;
      resetMatch();
    });
    fullSetupFromModalBtn?.addEventListener("click", goToSetup);

    statusMovesBtn?.addEventListener("click", openMovesModal);
    dockMovesBtn?.addEventListener("click", openMovesModal);
    closeMovesModalBtn?.addEventListener("click", () => {
      if (movesModal) movesModal.hidden = true;
    });

    syncConfigUI();
    showScreen("config");
  }

  return {
    configureMatch({ mode: m, ruleset: r, playerSide: ps } = {}) {
      if (m) mode = m;
      if (r === "ffa" || r === "teams") fourPlayerVariant = r;
      if (ps === "w" || ps === "b") {
        playerSide = ps;
        botSide = ps === "w" ? "b" : "w";
      }
      resetMatch();
    },
    setTheme: applyTheme,
    getState() {
      const sectorSnapshot = {};
      for (const [k, v] of sectorBoard.entries()) {
        sectorSnapshot[k] = v ? { ...v } : null;
      }
      return {
        mode,
        fourPlayerVariant,
        theme: currentTheme,
        size,
        turn,
        gameOver,
        winnerSide,
        board: cloneBoard(board),
        sectorBoard: sectorSnapshot,
        scores4p: { ...scores4p },
        eliminated4p: { ...eliminated4p },
        resigned4p: { ...resigned4p },
        autoKing4p: { ...autoKing4p },
        castling4p: JSON.parse(JSON.stringify(castling4p)),
        ep4p: ep4p ? JSON.parse(JSON.stringify(ep4p)) : null,
        eliminated3p: { ...eliminated3p },
        eliminationOrder3p: [...eliminationOrder3p],
        resigned3p: { ...resigned3p },
        castling3p: JSON.parse(JSON.stringify(castling3p)),
        ep3p: ep3p ? JSON.parse(JSON.stringify(ep3p)) : null,
        finalScores3p: { ...finalScores3p },
        lastEndReason3p,
        moveHistory: [...moveHistory],
        lastEndSummary,
      };
    },
    setBoard(customBoard, nextTurn = "r", customOpts = {}) {
      size = customBoard.length;
      board = cloneBoard(customBoard);
      turn = nextTurn;
      gameOver = false;
      winnerSide = null;
      lastEndSummary = null;
      if (customOpts.ep4p !== undefined) ep4p = customOpts.ep4p;
      if (customOpts.castling4p) castling4p = JSON.parse(JSON.stringify(customOpts.castling4p));
      if (customOpts.scores4p) scores4p = { ...customOpts.scores4p };
      if (customOpts.eliminated4p) eliminated4p = { ...customOpts.eliminated4p };
      if (customOpts.autoKing4p) autoKing4p = { ...customOpts.autoKing4p };
      if (customOpts.resigned4p) resigned4p = { ...customOpts.resigned4p };
      if (customOpts.halfmoveClock4p !== undefined) halfmoveClock4p = customOpts.halfmoveClock4p;
      positionCounts4p = new Map();
      recordPosition4p();
    },
    setSectorBoard3p(entries = [], nextTurn = "gold", opts = {}) {
      init3pBoard();
      for (const { sector, row, col } of getAll3pSquares()) {
        sectorBoard.set(square3pKey(sector, row, col), null);
      }
      for (const item of entries) {
        if (isValid3pCoord(item.sector, item.row, item.col)) {
          sectorBoard.set(
            square3pKey(item.sector, item.row, item.col),
            item.piece ? { ...item.piece } : null
          );
        }
      }
      turn = nextTurn;
      gameOver = false;
      winnerSide = null;
      lastEndSummary = null;
      lastEndReason3p = null;
      if (opts.eliminated3p) eliminated3p = { ...opts.eliminated3p };
      if (opts.eliminationOrder3p) eliminationOrder3p = [...opts.eliminationOrder3p];
      if (opts.castling3p) castling3p = JSON.parse(JSON.stringify(opts.castling3p));
      if (opts.ep3p !== undefined) ep3p = opts.ep3p ? JSON.parse(JSON.stringify(ep3p)) : null;
      positionCounts3p = new Map();
      recordPosition3p();
    },
    makePiece,
    make3pPiece,
    createEmptyBoard,
    inBounds,
    getBoardCells,
    getLegalMovesForSquare,
    getAllLegalMovesForSide,
    applyMove,
    handleResignation4p,
    handleTimeout4p,
    performAutomaticKingMove4p,
    canClaimVictory4pFfa,
    claimVictory4pFfa,
    isKingInCheck,
    getCheckedOpposingKings4p,
    nextActiveSide4p,
    resetMatch,
    destroy,
    isValid3pCoord,
    getAll3pSquares,
    get3pSquareColorClass,
    getPieceAssetPath3p,
    stepSquare3p,
    getOrthogonalSteps3p,
    getDiagonalSteps3p,
    getKnightDestinations3p,
    generatePseudoMoves3pForCoord,
    getLegalMoves3pForCoord,
    getAllLegalMoves3pForSide,
    isKingInCheck3p,
    applyMove3p,
    computeTerritoryScore3p,
    getSurvivingPieceCount3p,
    nextActiveSide3p,
    getHexVertex,
    getEdgeMidpoint,
    getKiteQuad,
    mapCellToKite,
    getDekleWedgeQuad,
    map3pCellToWedge,
  };
});