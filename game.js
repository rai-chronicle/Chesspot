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

  // Preserved 2P / 1vBot piece values
  const PIECE_VALUES = {
    p: 1,
    n: 3,
    b: 3,
    r: 5,
    q: 9,
    k: 100,
  };

  // Four-Player FFA scoring constants (Chess.com 4PC)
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

  const hasDom = typeof document !== "undefined";

  // DOM references (safe when imported in Node test runner)
  const configScreen = hasDom ? document.getElementById("configScreen") : null;
  const matchScreen = hasDom ? document.getElementById("matchScreen") : null;
  const matchHeaderActions = hasDom ? document.getElementById("matchHeaderActions") : null;
  const backToConfigBtn = hasDom ? document.getElementById("backToConfigBtn") : null;
  const startMatchBtn = hasDom ? document.getElementById("startMatchBtn") : null;

  const modeSelect = hasDom ? document.getElementById("modeSelect") : null;
  const fourPlayerVariantGroup = hasDom ? document.getElementById("fourPlayerVariantGroup") : null;
  const fourPlayerVariantSelect = hasDom ? document.getElementById("fourPlayerVariantSelect") : null;
  const eloBox = hasDom ? document.getElementById("eloBox") : null;
  const botSideSelect = hasDom ? document.getElementById("botSideSelect") : null;
  const eloSlider = hasDom ? document.getElementById("eloSlider") : null;
  const eloValue = hasDom ? document.getElementById("eloValue") : null;
  const eloTier = hasDom ? document.getElementById("eloTier") : null;
  const timeControlGroup = hasDom ? document.getElementById("timeControlGroup") : null;
  const timeControlSelect = hasDom ? document.getElementById("timeControlSelect") : null;

  const mpBox = hasDom ? document.getElementById("mpBox") : null;
  const roomInput = hasDom ? document.getElementById("roomInput") : null;
  const seatSelect = hasDom ? document.getElementById("seatSelect") : null;
  const joinBtn = hasDom ? document.getElementById("joinBtn") : null;
  const mpStatus = hasDom ? document.getElementById("mpStatus") : null;

  const netBadge = hasDom ? document.getElementById("netBadge") : null;
  const rulesetBadge = hasDom ? document.getElementById("rulesetBadge") : null;
  const flipBtn = hasDom ? document.getElementById("flipBtn") : null;
  const claimWinBtn = hasDom ? document.getElementById("claimWinBtn") : null;
  const resignBtn = hasDom ? document.getElementById("resignBtn") : null;
  const newGameBtn = hasDom ? document.getElementById("newGameBtn") : null;
  const statusText = hasDom ? document.getElementById("statusText") : null;
  const checkIndicator = hasDom ? document.getElementById("checkIndicator") : null;
  const scoresBar = hasDom ? document.getElementById("scoresBar") : null;
  const scoresBar3p = hasDom ? document.getElementById("scoresBar3p") : null;
  const standingsBanner = hasDom ? document.getElementById("standingsBanner") : null;
  const gameStage = hasDom ? document.getElementById("gameStage") : null;
  const boardEl = hasDom ? document.getElementById("board") : null;
  const historyList = hasDom ? document.getElementById("historyList") : null;
  const moveCountLabel = hasDom ? document.getElementById("moveCountLabel") : null;

  const clock2pWhiteCol = hasDom ? document.getElementById("clock2pWhiteCol") : null;
  const clock2pBlackCol = hasDom ? document.getElementById("clock2pBlackCol") : null;
  const clockTime2pW = hasDom ? document.getElementById("clockTime-2p-w") : null;
  const clockTime2pB = hasDom ? document.getElementById("clockTime-2p-b") : null;
  const clockCardW = hasDom ? document.getElementById("clockCard-w") : null;
  const clockCardB = hasDom ? document.getElementById("clockCard-b") : null;

  const promoModal = hasDom ? document.getElementById("promoModal") : null;
  const promoChoices = hasDom ? document.getElementById("promoChoices") : null;

  // Shared match state
  let mode = "2p";
  let fourPlayerVariant = "ffa"; // "ffa" | "teams"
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

  // 2P FIDE state
  let castlingRights = {
    w: { k: true, q: true },
    b: { k: true, q: true },
  };
  let enPassantTarget = null;
  let halfmoveClock = 0;
  let positionCounts = new Map();

  // 4P state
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

  // 3P Hex (127-cell) state
  let hexBoard = new Map(); // "q,r" -> piece | null
  let eliminated3p = { gold: false, azure: false, crimson: false };
  let eliminationReason3p = { gold: null, azure: null, crimson: null };
  let eliminationOrder3p = [];
  let resigned3p = { gold: false, azure: false, crimson: false };
  let ep3p = null;
  let noProgressMoves3p = { gold: 0, azure: 0, crimson: 0 };
  let positionCounts3p = new Map();
  let finalScores3p = { gold: 0, azure: 0, crimson: 0 };
  let lastEndReason3p = null;

  // Clock state
  let clocks = { w: 0, b: 0, r: 0, y: 0, g: 0, gold: 0, azure: 0, crimson: 0 };
  let clockIntervalId = null;
  let lastTickTime = 0;

  // Synthesized sound effects
  let audioCtx = null;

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

  // Wi-Fi multiplayer state
  let ws = null;
  let mySeat = null;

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
    if (!hasDom || mode === "1vbot") return null;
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

  function syncConfigUI() {
    if (!hasDom) return;
    mode = modeSelect.value;
    fourPlayerVariant = fourPlayerVariantSelect?.value === "teams" ? "teams" : "ffa";
    playerSide = botSideSelect?.value === "b" ? "b" : "w";
    botSide = playerSide === "w" ? "b" : "w";

    if (fourPlayerVariantGroup) {
      fourPlayerVariantGroup.hidden = !isFourPlayerMode();
    }

    eloBox.hidden = mode !== "1vbot";
    eloValue.textContent = eloSlider.value;
    eloTier.textContent = getEloTierLabel(Number(eloSlider.value));

    if (mode === "1vbot") {
      timeControlSelect.value = "none";
      timeControlGroup.hidden = true;
    } else {
      timeControlGroup.hidden = false;
      timeControlSelect.disabled = false;
    }

    mpBox.hidden = !isWifiMode();
    if (isWifiMode()) {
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

    netBadge.textContent = mode.toUpperCase();
    if (rulesetBadge) {
      rulesetBadge.hidden = !isFourPlayerMode();
      rulesetBadge.textContent = isTeamsMode() ? "TEAMS (2v2)" : "FFA";
    }
  }

  function showScreen(screenName) {
    if (!hasDom) return;
    const isMatch = screenName === "match";
    configScreen.hidden = isMatch;
    matchScreen.hidden = !isMatch;
    matchHeaderActions.hidden = !isMatch;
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
        const timeEl = document.getElementById(`clockTime-${side}`);
        const pillEl = document.getElementById(`scorePill-${side}`);
        if (timeEl) timeEl.textContent = formatDuration(clocks[side]);
        if (pillEl) {
          pillEl.classList.toggle("active-clock", !gameOver && !eliminated3p[side] && turn === side);
          pillEl.classList.toggle("eliminated", Boolean(eliminated3p[side]));
        }
      }
    } else if (isFourPlayerMode()) {
      for (const side of FOUR_ORDER) {
        const timeEl = document.getElementById(`clockTime-${side}`);
        const cardEl = document.getElementById(`cornerClock-${side}`);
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
      turn = nextActiveSide3p(side);
      paintClocks();
      return;
    }
    if (isFourPlayerMode() && eliminated4p[side] && !autoKing4p[side]) {
      turn = nextActiveSide4p(side);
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

    clock2pWhiteCol.hidden = true;
    clock2pBlackCol.hidden = true;
    gameStage?.classList.remove("clocks-2p-active");

    for (const side of FOUR_ORDER) {
      const el = document.getElementById(`cornerClock-${side}`);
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
        const el = document.getElementById(`cornerClock-${side}`);
        if (el) {
          el.hidden = false;
          el.classList.remove("eliminated", "active-clock");
          el.style.setProperty("--clock-rot", `${MULTI_CLOCK_ROTATIONS[side] ?? 0}deg`);
        }
      }
    } else {
      clocks.w = preset.baseMs;
      clocks.b = preset.baseMs;
      clock2pWhiteCol.hidden = false;
      clock2pBlackCol.hidden = false;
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
        conclude3pLastPlayerWin(active[0], "opponents eliminated/timed out");
      } else if (turn === flaggedSide) {
        turn = nextActiveSide3p(flaggedSide);
        updateStatus(`${SEAT_NAMES[flaggedSide]} ran out of time. ${SEAT_NAMES[turn]} to move`);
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
        updateStatus(`${SEAT_NAMES[flaggedSide]} ran out of time. ${SEAT_NAMES[opponent]} wins!`);
      } else {
        updateStatus("Draw by timeout with insufficient mating material.");
      }
    }
    paintClocks();
    renderScores4p();
    render();
  }

  // =========================================================================
  // THREE-PLAYER AXIAL HEX ENGINE (127 CELLS, GOLD -> AZURE -> CRIMSON)
  // =========================================================================

  const HEX_RADIUS = 6; // 3 * 6 * (6 + 1) + 1 = 127 cells

  const HEX_ORTHO_DIRS = [
    { q: 1, r: 0 },   // E
    { q: 1, r: -1 },  // NE
    { q: 0, r: -1 },  // NW
    { q: -1, r: 0 },  // W
    { q: -1, r: 1 },  // SW
    { q: 0, r: 1 },   // SE
  ];

  const HEX_DIAG_DIRS = [
    { q: 2, r: -1 },  // ENE
    { q: 1, r: -2 },  // NNE
    { q: -1, r: -1 }, // NNW
    { q: -2, r: 1 },  // WSW
    { q: -1, r: 2 },  // SSW
    { q: 1, r: 1 },   // ESE
  ];

  const HEX_KNIGHT_JUMPS = [
    { q: 2, r: 1 },
    { q: 1, r: 2 },
    { q: -1, r: 2 },
    { q: -2, r: 1 },
    { q: -2, r: -1 },
    { q: -1, r: -2 },
    { q: 1, r: -2 },
    { q: 2, r: -1 },
    { q: 3, r: -1 },
    { q: 1, r: -3 },
    { q: -2, r: -1 },
    { q: -1, r: 3 },
  ];

  function hexKey(q, r) {
    return `${q},${r}`;
  }

  function isValidHexCoord(q, r) {
    if (!Number.isInteger(q) || !Number.isInteger(r)) return false;
    const s = -q - r;
    return (
      Math.abs(q) <= HEX_RADIUS &&
      Math.abs(r) <= HEX_RADIUS &&
      Math.abs(s) <= HEX_RADIUS
    );
  }

  function getAll127HexCoords() {
    const coords = [];
    for (let q = -HEX_RADIUS; q <= HEX_RADIUS; q++) {
      const rMin = Math.max(-HEX_RADIUS, -q - HEX_RADIUS);
      const rMax = Math.min(HEX_RADIUS, -q + HEX_RADIUS);
      for (let r = rMin; r <= rMax; r++) {
        coords.push({ q, r });
      }
    }
    return coords;
  }

  // 3-way hex cell color class (0, 1, 2) so bishops move strictly on matching color class
  function getHexColorClass(q, r) {
    const mod = ((q - r) % 3 + 3) % 3;
    return mod;
  }

  // 120-degree clockwise axial rotation: (q, r) -> (r, -q - r)
  function rotateHex120(q, r) {
    return { q: r, r: -q - r };
  }

  function makeHexPiece(color, type, opts = {}) {
    return {
      color,
      type,
      moved: Boolean(opts.moved),
      promoted: Boolean(opts.promoted),
      neutral: Boolean(opts.neutral),
    };
  }

  // Pawn specs for Gold (bottom, advancing toward -r), Azure (top-right), Crimson (top-left)
  function getPawnSpec3p(color) {
    if (color === "gold") {
      return {
        fwd: { q: 0, r: -1 },
        startSet: new Set([
          "0,5", "-1,5", "1,4", "-2,5", "2,3", "-3,5", "3,2", "-4,5", "4,1",
        ]),
        caps: [
          { q: 1, r: -1 },
          { q: -1, r: 0 },
        ],
        isPromoEdge: (q, r) => isValidHexCoord(q, r) && !isValidHexCoord(q, r - 1),
      };
    }
    if (color === "azure") {
      return {
        fwd: { q: -1, r: 1 },
        startSet: new Set([
          "5,-5", "4,-4", "5,-4", "3,-3", "5,-3", "2,-2", "5,-2", "1,-1", "5,-1",
        ]),
        caps: [
          { q: 0, r: 1 },
          { q: -1, r: 0 },
        ],
        isPromoEdge: (q, r) => isValidHexCoord(q, r) && !isValidHexCoord(q - 1, r + 1),
      };
    }
    return {
      fwd: { q: 1, r: 0 },
      startSet: new Set([
        "-5,0", "-5,1", "-4,0", "-5,2", "-3,0", "-5,3", "-2,0", "-5,4", "-1,0",
      ]),
      caps: [
        { q: 1, r: -1 },
        { q: 0, r: 1 },
      ],
      isPromoEdge: (q, r) => isValidHexCoord(q, r) && !isValidHexCoord(q + 1, r),
    };
  }

  function init3pBoard() {
    size = 127;
    hexBoard = new Map();
    for (const { q, r } of getAll127HexCoords()) {
      hexBoard.set(hexKey(q, r), null);
    }

    // Gold back rank & pawn rank (15 pieces)
    const goldBack = [
      { q: -4, r: 4, type: "r" },
      { q: -3, r: 4, type: "n" },
      { q: -2, r: 4, type: "b" },
      { q: -1, r: 4, type: "q" },
      { q: 0, r: 4, type: "k" },
      { q: 1, r: 4, type: "b" },
      { q: 2, r: 4, type: "n" },
      { q: 3, r: 4, type: "r" },
    ];
    for (const item of goldBack) {
      hexBoard.set(hexKey(item.q, item.r), makeHexPiece("gold", item.type));
    }
    const goldPawns = [
      { q: -4, r: 5 },
      { q: -3, r: 5 },
      { q: -2, r: 5 },
      { q: -1, r: 5 },
      { q: 0, r: 5 },
      { q: 1, r: 4 },
      { q: 2, r: 3 },
    ];
    for (const gp of goldPawns) {
      if (isValidHexCoord(gp.q, gp.r)) {
        hexBoard.set(hexKey(gp.q, gp.r), makeHexPiece("gold", "p"));
      }
    }

    // Rotate Gold's 15 placements by 120 deg for Azure and another 120 deg for Crimson
    const allGoldPlacements = [
      ...goldBack.map((x) => ({ q: x.q, r: x.r, type: x.type })),
      ...goldPawns.map((x) => ({ q: x.q, r: x.r, type: "p" })),
    ].filter((x) => isValidHexCoord(x.q, x.r));

    for (const p of allGoldPlacements) {
      const az = rotateHex120(p.q, p.r);
      hexBoard.set(hexKey(az.q, az.r), makeHexPiece("azure", p.type));
      const cr = rotateHex120(az.q, az.r);
      hexBoard.set(hexKey(cr.q, cr.r), makeHexPiece("crimson", p.type));
    }

    turn = "gold";
    eliminated3p = { gold: false, azure: false, crimson: false };
    eliminationReason3p = { gold: null, azure: null, crimson: null };
    eliminationOrder3p = [];
    resigned3p = { gold: false, azure: false, crimson: false };
    ep3p = null;
    noProgressMoves3p = { gold: 0, azure: 0, crimson: 0 };
    finalScores3p = { gold: 0, azure: 0, crimson: 0 };
    lastEndReason3p = null;
    lastEndSummary = null;
    positionCounts3p = new Map();
    recordPosition3p();
  }

  function cloneHexBoard(hb = hexBoard) {
    const copy = new Map();
    for (const [k, v] of hb.entries()) {
      copy.set(k, v ? { ...v } : null);
    }
    return copy;
  }

  function serialize3pKey(hb = hexBoard) {
    const cells = getAll127HexCoords()
      .map(({ q, r }) => {
        const p = hb.get(hexKey(q, r));
        if (!p) return `${q},${r}:.`;
        return `${q},${r}:${p.color}${p.type}${p.neutral ? "N" : "A"}`;
      })
      .join("|");
    const elim = THREE_ORDER.map((s) => (eliminated3p[s] ? "1" : "0")).join("");
    const ep = ep3p
      ? `${ep3p.capturer}:${ep3p.origin.q},${ep3p.origin.r}->${ep3p.landing.q},${ep3p.landing.r}`
      : "-";
    return `${turn}|${elim}|${ep}|${cells}`;
  }

  function recordPosition3p() {
    const key = serialize3pKey(hexBoard);
    positionCounts3p.set(key, (positionCounts3p.get(key) || 0) + 1);
    return positionCounts3p.get(key);
  }

  function getActivePlayers3p() {
    return THREE_ORDER.filter((s) => !eliminated3p[s]);
  }

  function nextActiveSide3p(currentSide) {
    const idx = THREE_ORDER.indexOf(currentSide);
    for (let step = 1; step <= 3; step++) {
      const candidate = THREE_ORDER[(idx + step) % 3];
      if (!eliminated3p[candidate]) return candidate;
    }
    return currentSide;
  }

  function findKing3p(hb, color) {
    for (const { q, r } of getAll127HexCoords()) {
      const p = hb.get(hexKey(q, r));
      if (p && !p.neutral && p.color === color && p.type === "k") {
        return { q, r };
      }
    }
    return null;
  }

  function isSquareAttacked3p(hb, targetQ, targetR, attackerColor) {
    if (eliminated3p[attackerColor]) return false;

    const canAtt = (p) => p && !p.neutral && p.color === attackerColor;

    // Knights
    for (const jump of HEX_KNIGHT_JUMPS) {
      const q = targetQ + jump.q;
      const r = targetR + jump.r;
      if (isValidHexCoord(q, r)) {
        const p = hb.get(hexKey(q, r));
        if (canAtt(p) && p.type === "n") return true;
      }
    }

    // Adjacent king
    for (const d of HEX_ORTHO_DIRS) {
      const q = targetQ + d.q;
      const r = targetR + d.r;
      if (isValidHexCoord(q, r)) {
        const p = hb.get(hexKey(q, r));
        if (canAtt(p) && p.type === "k") return true;
      }
    }

    // Pawns
    for (const side of THREE_ORDER) {
      if (side !== attackerColor) continue;
      const spec = getPawnSpec3p(side);
      for (const cap of spec.caps) {
        const q = targetQ - cap.q;
        const r = targetR - cap.r;
        if (isValidHexCoord(q, r)) {
          const p = hb.get(hexKey(q, r));
          if (canAtt(p) && p.type === "p") return true;
        }
      }
    }

    // Orthogonal rays (Rook / Queen)
    for (const d of HEX_ORTHO_DIRS) {
      let q = targetQ + d.q;
      let r = targetR + d.r;
      while (isValidHexCoord(q, r)) {
        const p = hb.get(hexKey(q, r));
        if (p) {
          if (canAtt(p) && (p.type === "r" || p.type === "q")) return true;
          break;
        }
        q += d.q;
        r += d.r;
      }
    }

    // Diagonal rays (Bishop / Queen)
    for (const d of HEX_DIAG_DIRS) {
      let q = targetQ + d.q;
      let r = targetR + d.r;
      while (isValidHexCoord(q, r)) {
        const p = hb.get(hexKey(q, r));
        if (p) {
          if (canAtt(p) && (p.type === "b" || p.type === "q")) return true;
          break;
        }
        q += d.q;
        r += d.r;
      }
    }

    return false;
  }

  function isKingInCheck3p(hb, color) {
    if (eliminated3p[color]) return false;
    const kPos = findKing3p(hb, color);
    if (!kPos) return false;
    return THREE_ORDER.some(
      (att) => att !== color && !eliminated3p[att] && isSquareAttacked3p(hb, kPos.q, kPos.r, att)
    );
  }

  function generatePseudoMoves3pForCoord(q, r, hb = hexBoard) {
    const piece = hb.get(hexKey(q, r));
    if (!piece || piece.neutral || eliminated3p[piece.color]) return [];

    const moves = [];
    const color = piece.color;
    const isHostile = (target) => target && !target.neutral && target.color !== color;

    if (piece.type === "p") {
      const spec = getPawnSpec3p(color);
      const q1 = q + spec.fwd.q;
      const r1 = r + spec.fwd.r;
      if (isValidHexCoord(q1, r1) && !hb.get(hexKey(q1, r1))) {
        moves.push({
          from: { q, r },
          to: { q: q1, r: r1 },
          promotion: spec.isPromoEdge(q1, r1),
        });
        const q2 = q + spec.fwd.q * 2;
        const r2 = r + spec.fwd.r * 2;
        if (spec.startSet.has(hexKey(q, r)) && isValidHexCoord(q2, r2) && !hb.get(hexKey(q2, r2))) {
          moves.push({
            from: { q, r },
            to: { q: q2, r: r2 },
            doubleStep: true,
            mid: { q: q1, r: r1 },
          });
        }
      }

      for (const cap of spec.caps) {
        const qc = q + cap.q;
        const rc = r + cap.r;
        if (!isValidHexCoord(qc, rc)) continue;
        const target = hb.get(hexKey(qc, rc));
        if (isHostile(target)) {
          moves.push({
            from: { q, r },
            to: { q: qc, r: rc },
            capture: { ...target },
            promotion: spec.isPromoEdge(qc, rc),
          });
        } else if (
          ep3p &&
          ep3p.eligibleCapturers.includes(color) &&
          ep3p.capturer !== color &&
          !eliminated3p[ep3p.capturer]
        ) {
          const victim = hb.get(hexKey(ep3p.landing.q, ep3p.landing.r));
          if (victim && !victim.neutral && victim.type === "p" && victim.color === ep3p.capturer) {
            const epDestQ = ep3p.landing.q + spec.fwd.q;
            const epDestR = ep3p.landing.r + spec.fwd.r;
            if (qc === epDestQ && rc === epDestR && isValidHexCoord(epDestQ, epDestR) && !hb.get(hexKey(epDestQ, epDestR))) {
              moves.push({
                from: { q, r },
                to: { q: epDestQ, r: epDestR },
                enPassant: true,
                epVictimCoord: { q: ep3p.landing.q, r: ep3p.landing.r },
                capture: { ...victim },
                promotion: spec.isPromoEdge(epDestQ, epDestR),
              });
            }
          }
        }
      }
      return moves;
    }

    if (piece.type === "n") {
      for (const jump of HEX_KNIGHT_JUMPS) {
        const qq = q + jump.q;
        const rr = r + jump.r;
        if (!isValidHexCoord(qq, rr)) continue;
        const target = hb.get(hexKey(qq, rr));
        if (!target) {
          moves.push({ from: { q, r }, to: { q: qq, r: rr } });
        } else if (isHostile(target)) {
          moves.push({ from: { q, r }, to: { q: qq, r: rr }, capture: { ...target } });
        }
      }
      return moves;
    }

    if (piece.type === "k") {
      for (const d of HEX_ORTHO_DIRS) {
        const qq = q + d.q;
        const rr = r + d.r;
        if (!isValidHexCoord(qq, rr)) continue;
        const target = hb.get(hexKey(qq, rr));
        if (!target) {
          moves.push({ from: { q, r }, to: { q: qq, r: rr } });
        } else if (isHostile(target)) {
          moves.push({ from: { q, r }, to: { q: qq, r: rr }, capture: { ...target } });
        }
      }
      return moves;
    }

    const rays = [];
    if (piece.type === "r" || piece.type === "q") rays.push(...HEX_ORTHO_DIRS);
    if (piece.type === "b" || piece.type === "q") rays.push(...HEX_DIAG_DIRS);

    for (const d of rays) {
      let qq = q + d.q;
      let rr = r + d.r;
      while (isValidHexCoord(qq, rr)) {
        const target = hb.get(hexKey(qq, rr));
        if (!target) {
          moves.push({ from: { q, r }, to: { q: qq, r: rr } });
        } else {
          if (isHostile(target)) {
            moves.push({ from: { q, r }, to: { q: qq, r: rr }, capture: { ...target } });
          }
          break;
        }
        qq += d.q;
        rr += d.r;
      }
    }

    return moves;
  }

  function simulateHexMove(hb, move, promoType = "q") {
    const next = cloneHexBoard(hb);
    const fromK = hexKey(move.from.q, move.from.r);
    const toK = hexKey(move.to.q, move.to.r);
    const moving = next.get(fromK);
    if (!moving) return next;

    next.set(fromK, null);

    if (move.enPassant && move.epVictimCoord) {
      const vicK = hexKey(move.epVictimCoord.q, move.epVictimCoord.r);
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

    return next;
  }

  function getLegalMoves3pForCoord(q, r, hb = hexBoard) {
    const piece = hb.get(hexKey(q, r));
    if (!piece || piece.neutral || eliminated3p[piece.color]) return [];
    const pseudo = generatePseudoMoves3pForCoord(q, r, hb);
    return pseudo.filter((mv) => {
      const sim = simulateHexMove(hb, mv, "q");
      return !isKingInCheck3p(sim, piece.color);
    });
  }

  function getAllLegalMoves3pForSide(side, hb = hexBoard) {
    if (eliminated3p[side]) return [];
    const all = [];
    for (const { q, r } of getAll127HexCoords()) {
      const p = hb.get(hexKey(q, r));
      if (p && !p.neutral && p.color === side) {
        const mvs = getLegalMoves3pForCoord(q, r, hb);
        for (const mv of mvs) all.push(mv);
      }
    }
    return all;
  }

  // 3Chess territory: empty cells exclusively attacked by `side` + surviving pieces.
  // Contested empty cells (attacked by 2+ active players) do not count.
  function computeTerritoryScore3p(side, hb = hexBoard) {
    const survivingPieces = getSurvivingPieceCount3p(side, hb);
    if (eliminated3p[side]) {
      return survivingPieces;
    }

    const otherActive = THREE_ORDER.filter((s) => s !== side && !eliminated3p[s]);
    let exclusiveEmptyCells = 0;

    for (const { q, r } of getAll127HexCoords()) {
      const occupant = hb.get(hexKey(q, r));
      if (occupant) continue; // Only empty cells count toward attacked territory

      const attackedBySide = isSquareAttacked3p(hb, q, r, side);
      if (!attackedBySide) continue;

      const contestedByOther = otherActive.some((other) =>
        isSquareAttacked3p(hb, q, r, other)
      );
      if (!contestedByOther) {
        exclusiveEmptyCells += 1;
      }
    }

    return exclusiveEmptyCells + survivingPieces;
  }

  function getSurvivingPieceCount3p(side, hb = hexBoard) {
    let count = 0;
    for (const p of hb.values()) {
      if (p && !p.neutral && p.color === side) count += 1;
    }
    return count;
  }

  function hasInsufficientMaterial3p(hb = hexBoard) {
    for (const side of getActivePlayers3p()) {
      for (const p of hb.values()) {
        if (p && !p.neutral && p.color === side && p.type !== "k") {
          return false;
        }
      }
    }
    return true;
  }

  function turnPiecesToNeutral3p(side, hb = hexBoard) {
    for (const [k, p] of hb.entries()) {
      if (p && !p.neutral && p.color === side) {
        hb.set(k, { ...p, neutral: true });
      }
    }
  }

  function eliminatePlayer3p(side, reason) {
    if (eliminated3p[side]) return;
    eliminated3p[side] = true;
    eliminationReason3p[side] = reason;
    eliminationOrder3p.push(side);
    turnPiecesToNeutral3p(side, hexBoard);
    moveHistory.push(`${SEAT_NAMES[side]} eliminated (${reason})`);
  }

  function format3pStandingsSummary(winnerName, reason) {
    const scores = {};
    const pieces = {};
    for (const side of THREE_ORDER) {
      scores[side] = computeTerritoryScore3p(side, hexBoard);
      pieces[side] = getSurvivingPieceCount3p(side, hexBoard);
    }
    finalScores3p = scores;

    const summaryParts = THREE_ORDER.map(
      (s) =>
        `${SEAT_NAMES[s]}: Terr ${scores[s].toFixed(2)} (Pcs ${pieces[s]}${eliminated3p[s] ? `, elim: ${eliminationReason3p[s] || "out"}` : ""})`
    );
    const elimOrderText =
      eliminationOrder3p.length > 0
        ? `Elimination order: ${eliminationOrder3p.map((s) => SEAT_NAMES[s]).join(" → ")}`
        : "Elimination order: None";

    return `Winner: ${winnerName} | Reason: ${reason} | ${summaryParts.join(" | ")} | ${elimOrderText}`;
  }

  function conclude3pByTerritory(reason) {
    gameOver = true;
    stopClocks();
    lastEndReason3p = reason;

    const scores = {};
    for (const side of THREE_ORDER) {
      scores[side] = computeTerritoryScore3p(side, hexBoard);
    }

    const active = getActivePlayers3p();
    const pool = active.length > 0 ? active : THREE_ORDER;
    const ranked = [...pool].sort((a, b) => (scores[b] ?? 0) - (scores[a] ?? 0));
    winnerSide = ranked[0] || null;

    const winnerLabel = winnerSide ? SEAT_NAMES[winnerSide] : "Draw";
    lastEndSummary = format3pStandingsSummary(winnerLabel, reason);
    updateStatus(`3Chess Ended (${reason}): ${winnerLabel} wins by territory!`);

    if (hasDom && standingsBanner) {
      standingsBanner.textContent = lastEndSummary;
      standingsBanner.hidden = false;
    }
  }

  function conclude3pLastPlayerWin(winner, reason) {
    gameOver = true;
    stopClocks();
    lastEndReason3p = reason;
    winnerSide = winner;

    lastEndSummary = format3pStandingsSummary(SEAT_NAMES[winner], reason);
    updateStatus(`${SEAT_NAMES[winner]} wins (${reason})!`);

    if (hasDom && standingsBanner) {
      standingsBanner.textContent = lastEndSummary;
      standingsBanner.hidden = false;
    }
  }

  function findMatchingLegalMove3p(candidateMove) {
    if (!candidateMove?.from || !candidateMove?.to) return null;
    const mvs = getLegalMoves3pForCoord(candidateMove.from.q, candidateMove.from.r);
    return (
      mvs.find(
        (m) =>
          m.to.q === candidateMove.to.q &&
          m.to.r === candidateMove.to.r &&
          Boolean(m.enPassant) === Boolean(candidateMove.enPassant)
      ) || null
    );
  }

  function applyMove3p(move, promoChoice = "q", fromRemote = false) {
    if (gameOver || !move?.from || !move?.to) return;
    if (!isValidHexCoord(move.from.q, move.from.r) || !isValidHexCoord(move.to.q, move.to.r)) {
      return;
    }

    const movingPiece = hexBoard.get(hexKey(move.from.q, move.from.r));
    if (!movingPiece || movingPiece.neutral) return;
    const actor = movingPiece.color;
    if (eliminated3p[actor] || actor !== turn) return;

    const verified = findMatchingLegalMove3p(move);
    if (!verified) return;
    move = verified;

    if (fromRemote && isWifiMode() && mySeat && actor === mySeat) return;

    const validPromo = ["q", "r", "b", "n"].includes(promoChoice) ? promoChoice : "q";
    const captured = move.capture || null;

    if (captured || movingPiece.type === "p") {
      noProgressMoves3p = { gold: 0, azure: 0, crimson: 0 };
    } else {
      noProgressMoves3p[actor] = (noProgressMoves3p[actor] || 0) + 1;
    }

    hexBoard = simulateHexMove(hexBoard, move, validPromo);

    if (move.doubleStep) {
      ep3p = {
        capturer: actor,
        origin: { ...move.from },
        landing: { ...move.to },
        eligibleCapturers: THREE_ORDER.filter((s) => s !== actor && !eliminated3p[s]),
      };
    } else {
      ep3p = null;
    }

    lastMove = { from: { ...move.from }, to: { ...move.to } };
    selected = null;
    legalMovesForSelected = [];

    const preset = getActiveTimePreset();
    if (preset && typeof clocks[actor] === "number") {
      clocks[actor] += preset.incMs;
    }

    const capTag = captured ? `x${captured.type.toUpperCase()}` : "";
    const epTag = move.enPassant ? " e.p." : "";
    const promoTag = move.promotion ? `=${validPromo.toUpperCase()}` : "";
    moveHistory.push(
      `#${moveHistory.length + 1} ${SEAT_NAMES[actor]} ${movingPiece.type.toUpperCase()} (${move.from.q},${move.from.r})→(${move.to.q},${move.to.r})${capTag}${epTag}${promoTag}`
    );

    if (!fromRemote && isWifiMode() && ws && ws.readyState === WebSocket.OPEN) {
      ws.send(
        JSON.stringify({
          type: "move",
          move,
          promoChoice: validPromo,
          mode,
        })
      );
    }

    const otherActive = THREE_ORDER.filter((s) => s !== actor && !eliminated3p[s]);
    const checkmatedOpponents = [];
    const stalematedThreeWayOpponents = [];

    for (const opp of otherActive) {
      const oppLegal = getAllLegalMoves3pForSide(opp, hexBoard);
      if (oppLegal.length === 0) {
        if (isKingInCheck3p(hexBoard, opp)) {
          checkmatedOpponents.push(opp);
        } else if (getActivePlayers3p().length === 3) {
          stalematedThreeWayOpponents.push(opp);
        }
      }
    }

    if (otherActive.length === 2 && checkmatedOpponents.length === 2) {
      for (const cmSide of checkmatedOpponents) {
        eliminatePlayer3p(cmSide, "cascading checkmate");
      }
      conclude3pLastPlayerWin(actor, "cascading checkmate");
      playSound("checkmate");
    } else {
      for (const cmSide of checkmatedOpponents) {
        eliminatePlayer3p(cmSide, "checkmated");
      }

      if (getActivePlayers3p().length === 1) {
        const sole = getActivePlayers3p()[0];
        conclude3pLastPlayerWin(sole, "all opponents eliminated");
        playSound("checkmate");
      } else {
        const activeNow = getActivePlayers3p();
        if (activeNow.length === 2) {
          for (const pl of activeNow) {
            if (!isKingInCheck3p(hexBoard, pl) && getAllLegalMoves3pForSide(pl, hexBoard).length === 0) {
              conclude3pByTerritory("stalemate (2 players)");
              break;
            }
          }
        }

        if (!gameOver) {
          const repCount = recordPosition3p();
          const twentyMovesEach = THREE_ORDER.every(
            (s) => eliminated3p[s] || (noProgressMoves3p[s] || 0) >= 20
          );

          if (repCount >= 3) {
            conclude3pByTerritory("threefold repetition");
            playSound("move");
          } else if (twentyMovesEach) {
            conclude3pByTerritory("20-move rule");
            playSound("move");
          } else if (hasInsufficientMaterial3p(hexBoard)) {
            conclude3pByTerritory("insufficient material");
            playSound("move");
          } else {
            let candidate = nextActiveSide3p(actor);
            let skips = 0;
            while (skips < 3) {
              if (
                getActivePlayers3p().length === 3 &&
                !isKingInCheck3p(hexBoard, candidate) &&
                getAllLegalMoves3pForSide(candidate, hexBoard).length === 0
              ) {
                moveHistory.push(`${SEAT_NAMES[candidate]} stalemated (turn skipped)`);
                candidate = nextActiveSide3p(candidate);
                skips += 1;
              } else {
                break;
              }
            }

            if (
              getActivePlayers3p().length === 2 &&
              !isKingInCheck3p(hexBoard, candidate) &&
              getAllLegalMoves3pForSide(candidate, hexBoard).length === 0
            ) {
              conclude3pByTerritory("stalemate (2 players)");
              playSound("move");
            } else {
              turn = candidate;
              const nowChecked = isKingInCheck3p(hexBoard, turn);
              const skipNote = stalematedThreeWayOpponents.length
                ? ` (${stalematedThreeWayOpponents.map((s) => SEAT_NAMES[s]).join(", ")} skipped)`
                : "";
              updateStatus(
                nowChecked
                  ? `${SEAT_NAMES[turn]} is in CHECK!${skipNote}`
                  : `${SEAT_NAMES[turn]} to move${skipNote}`
              );
              if (nowChecked) playSound("check");
              else if (captured) playSound("capture");
              else playSound("move");
            }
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

  // =========================================================================
  // TWO-PLAYER & FOUR-PLAYER SQUARE-BOARD ENGINES (8x8 AND 14x14)
  // =========================================================================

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
      promoModal.hidden = true;
      if (standingsBanner) standingsBanner.hidden = true;
    }

    if (isThreePlayerMode()) {
      rotated = false;
      init3pBoard();
      if (hasDom) {
        if (scoresBar) scoresBar.hidden = true;
        if (scoresBar3p) scoresBar3p.hidden = false;
      }
    } else if (isFourPlayerMode()) {
      rotated = false;
      init4pBoard();
      if (hasDom) {
        if (scoresBar) scoresBar.hidden = false;
        if (scoresBar3p) scoresBar3p.hidden = true;
      }
    } else {
      init2pBoard();
      if (hasDom) {
        if (scoresBar) scoresBar.hidden = true;
        if (scoresBar3p) scoresBar3p.hidden = true;
      }
      if (mode === "1vbot") {
        rotated = playerSide === "b";
      }
    }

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

  function isPieceActive4p(piece) {
    if (!piece) return false;
    if (piece.inactive) return false;
    if (eliminated4p[piece.color]) {
      return Boolean(piece.type === "k" && autoKing4p[piece.color] && !piece.inactive);
    }
    return true;
  }

  function isEnemyPiece4p(piece, actorColor) {
    if (!piece || !isPieceActive4p(piece)) return false;
    if (piece.color === actorColor) return false;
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
      if (color === "r") return r === 7;
      if (color === "y") return r === 6;
      if (color === "g") return c === 7;
      if (color === "b") return c === 6;
    }
    if (isTeamsMode()) {
      if (color === "r") return r === 10;
      if (color === "y") return r === 3;
      if (color === "g") return c === 10;
      if (color === "b") return c === 3;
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
            moves.push({ from: { r, c }, to: { r: r1, c: cc }, capture: target, promotion: r1 === promoRow });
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
      } else if (size === 14 && !piece.moved && !eliminated4p[color] && !isKingInCheck(board, color)) {
        const attackers = getActiveAttackersForKing(color);
        const safePath = (squares) =>
          squares.every(([sr, sc]) => inBounds(sr, sc) && !board[sr][sc]) &&
          squares.every(([sr, sc]) => !attackers.some((att) => isSquareAttacked(board, sr, sc, att)));

        if (color === "r" && r === 0 && c === 7) {
          const rk = board[0][10];
          if (castling4p.r.k && rk?.type === "r" && rk?.color === "r" && !rk?.moved && !rk?.inactive && safePath([[0, 8], [0, 9]])) {
            moves.push({ from: { r, c }, to: { r: 0, c: 9 }, castle: "k", rookFrom: { r: 0, c: 10 }, rookTo: { r: 0, c: 8 } });
          }
          const rq = board[0][3];
          if (castling4p.r.q && rq?.type === "r" && rq?.color === "r" && !rq?.moved && !rq?.inactive && safePath([[0, 6], [0, 5], [0, 4]])) {
            moves.push({ from: { r, c }, to: { r: 0, c: 5 }, castle: "q", rookFrom: { r: 0, c: 3 }, rookTo: { r: 0, c: 6 } });
          }
        } else if (color === "y" && r === 13 && c === 7) {
          const yk = board[13][10];
          if (castling4p.y.k && yk?.type === "r" && yk?.color === "y" && !yk?.moved && !yk?.inactive && safePath([[13, 8], [13, 9]])) {
            moves.push({ from: { r, c }, to: { r: 13, c: 9 }, castle: "k", rookFrom: { r: 13, c: 10 }, rookTo: { r: 13, c: 8 } });
          }
          const yq = board[13][3];
          if (castling4p.y.q && yq?.type === "r" && yq?.color === "y" && !yq?.moved && !yq?.inactive && safePath([[13, 6], [13, 5], [13, 4]])) {
            moves.push({ from: { r, c }, to: { r: 13, c: 5 }, castle: "q", rookFrom: { r: 13, c: 3 }, rookTo: { r: 13, c: 6 } });
          }
        } else if (color === "g" && r === 7 && c === 0) {
          const gk = board[10][0];
          if (castling4p.g.k && gk?.type === "r" && gk?.color === "g" && !gk?.moved && !gk?.inactive && safePath([[8, 0], [9, 0]])) {
            moves.push({ from: { r, c }, to: { r: 9, c: 0 }, castle: "k", rookFrom: { r: 10, c: 0 }, rookTo: { r: 8, c: 0 } });
          }
          const gq = board[3][0];
          if (castling4p.g.q && gq?.type === "r" && gq?.color === "g" && !gq?.moved && !gq?.inactive && safePath([[6, 0], [5, 0], [4, 0]])) {
            moves.push({ from: { r, c }, to: { r: 5, c: 0 }, castle: "q", rookFrom: { r: 3, c: 0 }, rookTo: { r: 6, c: 0 } });
          }
        } else if (color === "b" && r === 7 && c === 13) {
          const bk = board[10][13];
          if (castling4p.b.k && bk?.type === "r" && bk?.color === "b" && !bk?.moved && !bk?.inactive && safePath([[8, 13], [9, 13]])) {
            moves.push({ from: { r, c }, to: { r: 9, c: 13 }, castle: "k", rookFrom: { r: 10, c: 13 }, rookTo: { r: 8, c: 13 } });
          }
          const bq = board[3][13];
          if (castling4p.b.q && bq?.type === "r" && bq?.color === "b" && !bq?.moved && !bq?.inactive && safePath([[6, 13], [5, 13], [4, 13]])) {
            moves.push({ from: { r, c }, to: { r: 5, c: 13 }, castle: "q", rookFrom: { r: 3, c: 13 }, rookTo: { r: 6, c: 13 } });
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
    const resolvedPromoType = isPromo && ["q", "r", "b", "n"].includes(promoType) ? promoType : isPromo ? "q" : moving.type;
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
    if (isThreePlayerMode()) return getAllLegalMoves3pForSide(side, hexBoard);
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
    if (!piece || !isPieceActive4p(piece)) return 0;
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

  function markAllPiecesInactive4p(side) {
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const p = board[r][c];
        if (p && p.color === side) {
          board[r][c] = { ...p, inactive: true, autoKing: false };
        }
      }
    }
  }

  function markNonKingsInactiveKeepKing4p(side) {
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const p = board[r][c];
        if (p && p.color === side) {
          if (p.type === "k" && !p.inactive) {
            board[r][c] = { ...p, inactive: false, autoKing: true };
          } else {
            board[r][c] = { ...p, inactive: true, autoKing: false };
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
      markNonKingsInactiveKeepKing4p(side);
    } else {
      autoKing4p[side] = false;
      markAllPiecesInactive4p(side);
    }

    moveHistory.push(`${SEAT_NAMES[side]} eliminated (${reason})`);
    renderHistory();
    renderScores4p();
  }

  function buildFinalStandings4p(note = "") {
    if (isTeamsMode()) {
      const lines = ["RY", "BG"].map((teamCode) => {
        const members = FOUR_ORDER.filter((s) => TEAMS_4P[s] === teamCode).map((s) => SEAT_NAMES[s]);
        const tag = winnerSide && TEAMS_4P[winnerSide] === teamCode ? "Winner" : "Runner-up";
        return `${TEAM_NAMES[teamCode]} (${members.join(" + ")}): ${tag}`;
      });
      lastEndSummary = note ? `${note} — ${lines.join(" | ")}` : lines.join(" | ");
    } else {
      const ranked = [...FOUR_ORDER].sort((a, b) => (scores4p[b] || 0) - (scores4p[a] || 0));
      const lines = ranked.map(
        (s, i) => `#${i + 1} ${SEAT_NAMES[s]}: ${scores4p[s] || 0} pts (${eliminated4p[s] ? eliminationReason4p[s] || "eliminated" : "active"})`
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
          if (kPos && autoKing4p[other]) {
            scores4p[lastPlayer] = (scores4p[lastPlayer] || 0) + FFA_SCORING.king;
          }
        }
        const sortedByScore = [...FOUR_ORDER].sort((a, b) => (scores4p[b] || 0) - (scores4p[a] || 0));
        const topPlayer = sortedByScore[0];
        winnerSide = topPlayer;
        updateStatus(
          `FFA Complete! ${SEAT_NAMES[topPlayer]} leads with ${scores4p[topPlayer]} pts (${SEAT_NAMES[lastPlayer]} last remaining).`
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
    updateStatus(`Draw by ${reason} (+${FFA_SCORING.drawEachBonus} pts to each remaining player).`);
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

    if (scoreA - scoreB >= FFA_SCORING.victoryClaimMinLead && scoreA > scoreB + FFA_SCORING.victoryClaimOpponentPoints) {
      return { eligible: true, claimant: a, opponent: b, lead: scoreA - scoreB };
    }
    if (scoreB - scoreA >= FFA_SCORING.victoryClaimMinLead && scoreB > scoreA + FFA_SCORING.victoryClaimOpponentPoints) {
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
      `${SEAT_NAMES[claimant]} claimed victory (+${FFA_SCORING.victoryClaimOpponentPoints} pts to ${SEAT_NAMES[opponent]}; ${SEAT_NAMES[claimant]} wins at ${scores4p[claimant]} pts)!`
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

    if (capTarget && isFfaMode() && isPieceActive4p(capTarget)) {
      scores4p[side] = (scores4p[side] || 0) + getFfaCapturePoints(capTarget);
    }

    board = simulateBoardMove(board, chosen, "q", ep4p);
    if (ep4p && ep4p.eligiblePlayer === side) {
      ep4p.expired = true;
    }
    lastMove = { from: { ...chosen.from }, to: { ...chosen.to } };
    moveHistory.push(
      `#${moveHistory.length + 1} Auto-King ${SEAT_NAMES[side]} (${chosen.from.r},${chosen.from.c})→(${chosen.to.r},${chosen.to.c})${capTarget ? `x${capTarget.type.toUpperCase()}` : ""}`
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
      updateStatus(`${SEAT_NAMES[side]} resigned. ${TEAM_NAMES[winningTeam]} wins!`);
      buildFinalStandings4p(`${SEAT_NAMES[side]} resigned`);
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
        nextSide = nextActiveSide4p(nextSide);
        guard += 1;
      }
      turn = nextSide;
      updateStatus(`${SEAT_NAMES[turn]} to move`);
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
      updateStatus(`${SEAT_NAMES[flaggedSide]} ran out of time. ${TEAM_NAMES[winningTeam]} wins!`);
      buildFinalStandings4p(`${SEAT_NAMES[flaggedSide]} timed out`);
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
        nextSide = nextActiveSide4p(nextSide);
        guard += 1;
      }
      turn = nextSide;
      updateStatus(`${SEAT_NAMES[turn]} to move`);
    }
  }

  function nextActiveSide4p(currentSide) {
    const idx = FOUR_ORDER.indexOf(currentSide);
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
    if (!inBounds(candidateMove.from.r, candidateMove.from.c) || !inBounds(candidateMove.to.r, candidateMove.to.c)) {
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
        if (vPos && board[vPos.r]?.[vPos.c] && isPieceActive4p(board[vPos.r][vPos.c])) {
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
    const effectivePromo =
      size === 14 && isFfaMode() && move.promotion ? "q" : sanitizedPromo;

    if (size === 14 && isFfaMode() && capturedPiece && isPieceActive4p(capturedPiece)) {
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

    const sideLabel = SEAT_NAMES[actor];
    const capTag = capturedPiece && (size !== 14 || isPieceActive4p(capturedPiece))
      ? `x${capturedPiece.type.toUpperCase()}`
      : capturedPiece
        ? `x(${capturedPiece.type.toUpperCase()})`
        : "";
    const epTag = move.enPassant ? " e.p." : "";
    const promoTag = move.promotion ? `=${effectivePromo.toUpperCase()}` : "";
    const castleTag = move.castle === "k" ? " O-O" : move.castle === "q" ? " O-O-O" : "";
    const moveNum = moveHistory.length + 1;
    moveHistory.push(
      `#${moveNum} ${sideLabel} ${movingPiece.type.toUpperCase()} (${move.from.r},${move.from.c})→(${move.to.r},${move.to.c})${capTag}${epTag}${promoTag}${castleTag}`
    );

    if (!fromRemote && isWifiMode() && ws && ws.readyState === WebSocket.OPEN) {
      ws.send(
        JSON.stringify({
          type: "move",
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
          updateStatus(`Checkmate! ${SEAT_NAMES[actor]} wins!`);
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
        updateStatus(inCheck ? `${SEAT_NAMES[nextSide]} is in CHECK!` : `${SEAT_NAMES[nextSide]} to move`);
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

        if (capturedPiece && capturedPiece.type === "k" && isPieceActive4p(capturedPiece)) {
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
              candidate = nextActiveSide4p(candidate);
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
                  updateStatus(`Checkmate on ${SEAT_NAMES[candidate]}! ${TEAM_NAMES[winningTeam]} wins!`);
                  buildFinalStandings4p(`Checkmate on ${SEAT_NAMES[candidate]}`);
                  ended = true;
                  break;
                } else {
                  gameOver = true;
                  stopClocks();
                  updateStatus(`Draw by stalemate on ${SEAT_NAMES[candidate]} in Teams mode.`);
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
                candidate = nextActiveSide4p(candidate);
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
              nowInCheck
                ? `${SEAT_NAMES[turn]} is in CHECK!`
                : `${SEAT_NAMES[turn]} to move`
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

    const elo = Number(eloSlider.value);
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
    if (!move.promotion) return false;
    if (isFfaMode()) return false;
    if (isTeamsMode()) return true;
    return false;
  }

  function openPromotionModal(move) {
    pendingPromotion = move;
    if (!hasDom) return;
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
        if (mv) applyMove(mv, pType, false);
      });
      promoChoices.appendChild(btn);
    }
    promoModal.hidden = false;
  }

  function onHexCellClick(q, r) {
    getAudioContext();
    if (gameOver || Boolean(pendingPromotion) || !isThreePlayerMode()) return;
    if (!isValidHexCoord(q, r)) return;
    if (eliminated3p[turn]) return;
    if (isWifiMode() && mySeat && turn !== mySeat) return;

    const clickedPiece = hexBoard.get(hexKey(q, r));

    if (selected && typeof selected.q === "number") {
      const matched = legalMovesForSelected.find((m) => m.to.q === q && m.to.r === r);
      if (matched) {
        if (matched.promotion) {
          openPromotionModal(matched);
        } else {
          applyMove3p(matched, "q", false);
        }
        return;
      }

      if (clickedPiece && !clickedPiece.neutral && clickedPiece.color === turn) {
        selected = { q, r };
        legalMovesForSelected = getLegalMoves3pForCoord(q, r);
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
      selected = { q, r };
      legalMovesForSelected = getLegalMoves3pForCoord(q, r);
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

      if (clickedPiece && clickedPiece.color === turn && (size !== 14 || isPieceActive4p(clickedPiece))) {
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

    if (clickedPiece && clickedPiece.color === turn && (size !== 14 || isPieceActive4p(clickedPiece))) {
      selected = { r, c };
      legalMovesForSelected = getLegalMovesForSquare(r, c);
      render();
    } else {
      playSound("invalid");
    }
  }

  function updateStatus(customText) {
    const inCheck = isThreePlayerMode()
      ? !gameOver && isKingInCheck3p(hexBoard, turn)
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
      statusText.textContent = `${SEAT_NAMES[turn]} to move [3Chess]`;
    } else if (isFourPlayerMode()) {
      const modeTag = isTeamsMode() ? `Teams (${TEAMS_4P[turn]})` : "FFA";
      statusText.textContent = `${SEAT_NAMES[turn]} to move [${modeTag}]`;
    } else {
      statusText.textContent = `${SEAT_NAMES[turn]} to move`;
    }
  }

  function renderScores3p() {
    if (!hasDom || !isThreePlayerMode()) return;
    for (const side of THREE_ORDER) {
      const pillEl = document.getElementById(`scorePill-${side}`);
      const stateEl = document.getElementById(`state-${side}`);
      const metaEl = document.getElementById(`terrMeta-${side}`);
      const isElim = Boolean(eliminated3p[side]);
      if (pillEl) {
        pillEl.classList.toggle("eliminated", isElim);
        pillEl.classList.toggle("active-turn-pill", !gameOver && !isElim && turn === side);
      }
      if (stateEl) {
        stateEl.textContent = isElim ? `(${eliminationReason3p[side] || "Eliminated"})` : "(Active)";
      }
      if (metaEl) {
        const terr = gameOver ? finalScores3p[side] ?? 0 : computeTerritoryScore3p(side, hexBoard);
        const pcs = getSurvivingPieceCount3p(side, hexBoard);
        metaEl.textContent = `Terr: ${terr.toFixed(2)} | Pcs: ${pcs}`;
      }
    }
  }

  function renderScores4p() {
    if (!hasDom || !isFourPlayerMode()) return;
    if (scoresBar) {
      scoresBar.classList.toggle("teams-mode", isTeamsMode());
    }
    for (const side of FOUR_ORDER) {
      const scoreEl = document.getElementById(`score-${side}`);
      const pillEl = document.getElementById(`scorePill-${side}`);
      const stateEl = document.getElementById(`state-${side}`);
      if (scoreEl) scoreEl.textContent = String(scores4p[side] || 0);
      if (pillEl) {
        pillEl.classList.toggle("eliminated", Boolean(eliminated4p[side]));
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
    if (claimWinBtn) {
      const claimInfo = canClaimVictory4pFfa(isWifiMode() && mySeat ? mySeat : null);
      claimWinBtn.hidden = !claimInfo.eligible;
    }
  }

  function renderHistory() {
    if (!hasDom) return;
    moveCountLabel.textContent = `${moveHistory.length} ${moveHistory.length === 1 ? "move" : "moves"}`;
    historyList.innerHTML = "";
    if (!moveHistory.length) {
      const li = document.createElement("li");
      li.className = "history-empty";
      li.textContent = "No moves yet.";
      historyList.appendChild(li);
      return;
    }
    for (const entry of moveHistory) {
      const li = document.createElement("li");
      li.className = "history-item";
      li.textContent = entry;
      historyList.appendChild(li);
    }
    historyList.scrollTop = historyList.scrollHeight;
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

  // Dedicated SVG hexagonal renderer for 127-cell 3Chess
  function axialToPixel(q, r, hexSize = 23) {
    const x = hexSize * Math.sqrt(3) * (q + r / 2);
    const y = hexSize * 1.5 * r;
    return { x, y };
  }

  function hexPolygonPoints(cx, cy, hexSize = 23) {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const angle = ((60 * i - 30) * Math.PI) / 180;
      const px = cx + hexSize * Math.cos(angle);
      const py = cy + hexSize * Math.sin(angle);
      pts.push(`${px.toFixed(2)},${py.toFixed(2)}`);
    }
    return pts.join(" ");
  }

  function renderHexBoard3p() {
    if (!hasDom || !boardEl) return;
    boardEl.className = "board hex-board";
    boardEl.innerHTML = "";

    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "-215 -215 430 430");
    svg.setAttribute("class", "hex-svg");

    const checkedSides = new Set();
    for (const s of THREE_ORDER) {
      if (!eliminated3p[s] && isKingInCheck3p(hexBoard, s)) {
        checkedSides.add(s);
      }
    }

    const hexSize = 23;
    for (const { q, r } of getAll127HexCoords()) {
      const disp = rotated ? rotateHex120(q, r) : { q, r };
      const { x, y } = axialToPixel(disp.q, disp.r, hexSize);

      const poly = document.createElementNS(ns, "polygon");
      poly.setAttribute("points", hexPolygonPoints(x, y, hexSize - 0.8));

      const classes = ["hex-cell", `hex-c${getHexColorClass(q, r)}`];
      if (
        lastMove &&
        ((lastMove.from.q === q && lastMove.from.r === r) ||
          (lastMove.to.q === q && lastMove.to.r === r))
      ) {
        classes.push("hex-last-move");
      }
      if (selected && selected.q === q && selected.r === r) {
        classes.push("hex-selected");
      }

      const piece = hexBoard.get(hexKey(q, r));
      if (piece && !piece.neutral && piece.type === "k" && checkedSides.has(piece.color)) {
        classes.push("hex-in-check");
      }

      poly.setAttribute("class", classes.join(" "));
      poly.addEventListener("click", () => onHexCellClick(q, r));
      svg.appendChild(poly);

      if (legalMovesForSelected.some((m) => m.to.q === q && m.to.r === r)) {
        const dot = document.createElementNS(ns, "circle");
        dot.setAttribute("cx", String(x));
        dot.setAttribute("cy", String(y));
        dot.setAttribute("r", "5.5");
        dot.setAttribute("class", "hex-legal-dot");
        svg.appendChild(dot);
      }

      if (piece) {
        const text = document.createElementNS(ns, "text");
        text.setAttribute("x", String(x));
        text.setAttribute("y", String(y));
        const pClass = piece.neutral ? "hex-piece-neutral" : `hex-piece-${piece.color}`;
        text.setAttribute("class", `hex-piece-text ${pClass}`);
        text.textContent = PIECE_GLYPHS[piece.type] || "";
        svg.appendChild(text);
      }
    }

    boardEl.appendChild(svg);
  }

  function render() {
    if (!hasDom || !boardEl) return;
    if (isThreePlayerMode()) {
      renderHexBoard3p();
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
        if (size === 14 && !isPieceActive4p(piece)) {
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

  function connectWifiRoom() {
    if (!hasDom) return;
    const room = (roomInput.value || "").trim().toUpperCase();
    if (!room) {
      mpStatus.textContent = "Enter a room code first.";
      return;
    }
    const chosenSeat = seatSelect.value;
    if (!isSeatValidForCurrentMode(chosenSeat)) {
      mpStatus.textContent = "Select a valid seat for this mode.";
      return;
    }
    mySeat = chosenSeat;
    const proto = location.protocol === "https:" ? "wss:" : "ws:";
    const url = `${proto}//${location.host}`;
    try {
      if (ws) ws.close();
      ws = new WebSocket(url);
      mpStatus.textContent = `Connecting to ${room} as ${SEAT_NAMES[mySeat] || mySeat.toUpperCase()}...`;

      ws.addEventListener("open", () => {
        ws.send(
          JSON.stringify({
            type: "join",
            room,
            seat: mySeat,
            mode,
            ruleset: fourPlayerVariant,
          })
        );
      });

      ws.addEventListener("message", (ev) => {
        let msg;
        try {
          msg = JSON.parse(ev.data);
        } catch {
          return;
        }
        if (msg.type === "joined") {
          mySeat = msg.seat || mySeat;
          mpStatus.textContent = `Connected to ${room} (${SEAT_NAMES[mySeat] || mySeat.toUpperCase()})`;
        } else if (msg.type === "seat_taken") {
          mySeat = null;
          mpStatus.textContent = `Seat ${SEAT_NAMES[msg.seat] || msg.seat} is already taken in room ${room}.`;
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
                conclude3pLastPlayerWin(remaining[0], "opponents resigned/eliminated");
              } else if (!gameOver && turn === msg.seat) {
                turn = nextActiveSide3p(msg.seat);
                updateStatus(`${SEAT_NAMES[turn]} to move`);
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
            moveHistory.push(`${SEAT_NAMES[msg.seat]} resigned`);
            updateStatus(`${SEAT_NAMES[msg.seat]} resigned. ${SEAT_NAMES[winner]} wins!`);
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

      ws.addEventListener("close", () => {
        mpStatus.textContent = "Disconnected from room.";
      });
    } catch {
      mpStatus.textContent = "Could not connect WebSocket.";
    }
  }

  if (hasDom) {
    modeSelect.addEventListener("change", syncConfigUI);
    fourPlayerVariantSelect?.addEventListener("change", syncConfigUI);
    botSideSelect?.addEventListener("change", syncConfigUI);
    eloSlider.addEventListener("input", () => {
      eloValue.textContent = eloSlider.value;
      eloTier.textContent = getEloTierLabel(Number(eloSlider.value));
    });

    joinBtn.addEventListener("click", connectWifiRoom);

    startMatchBtn.addEventListener("click", () => {
      getAudioContext();
      syncConfigUI();
      showScreen("match");
      resetMatch();
    });

    backToConfigBtn.addEventListener("click", () => {
      stopClocks();
      clearBotTimer();
      showScreen("config");
    });

    flipBtn.addEventListener("click", () => {
      rotated = !rotated;
      sync2pClockOrder();
      render();
    });

    claimWinBtn?.addEventListener("click", () => {
      const claimant = isWifiMode() && mySeat ? mySeat : null;
      const ok = claimVictory4pFfa(claimant);
      if (ok && isWifiMode() && ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: "claim_victory", seat: claimant }));
      }
    });

    resignBtn?.addEventListener("click", () => {
      if (gameOver) return;
      const targetSide = isWifiMode() && mySeat ? mySeat : turn;
      if (isThreePlayerMode()) {
        if (eliminated3p[targetSide]) return;
        eliminatePlayer3p(targetSide, "resigned");
        const remaining = getActivePlayers3p();
        if (remaining.length === 1) {
          conclude3pLastPlayerWin(remaining[0], "opponents resigned/eliminated");
        } else if (turn === targetSide) {
          turn = nextActiveSide3p(targetSide);
          updateStatus(`${SEAT_NAMES[turn]} to move`);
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
        moveHistory.push(`${SEAT_NAMES[targetSide]} resigned`);
        updateStatus(`${SEAT_NAMES[targetSide]} resigned. ${SEAT_NAMES[winner]} wins!`);
        playSound("checkmate");
        renderHistory();
        paintClocks();
        render();
      }
      if (isWifiMode() && ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: "resign", seat: targetSide }));
      }
    });

    newGameBtn.addEventListener("click", () => {
      resetMatch();
      if (isWifiMode() && ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: "restart", mode, ruleset: fourPlayerVariant }));
      }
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
    getState() {
      const hexSnapshot = {};
      for (const [k, v] of hexBoard.entries()) {
        hexSnapshot[k] = v ? { ...v } : null;
      }
      return {
        mode,
        fourPlayerVariant,
        size,
        turn,
        gameOver,
        winnerSide,
        board: cloneBoard(board),
        hexBoard: hexSnapshot,
        scores4p: { ...scores4p },
        eliminated4p: { ...eliminated4p },
        resigned4p: { ...resigned4p },
        autoKing4p: { ...autoKing4p },
        castling4p: JSON.parse(JSON.stringify(castling4p)),
        ep4p: ep4p ? JSON.parse(JSON.stringify(ep4p)) : null,
        eliminated3p: { ...eliminated3p },
        eliminationOrder3p: [...eliminationOrder3p],
        resigned3p: { ...resigned3p },
        ep3p: ep3p ? JSON.parse(JSON.stringify(ep3p)) : null,
        noProgressMoves3p: { ...noProgressMoves3p },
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
    setHexBoard3p(entries = [], nextTurn = "gold", opts = {}) {
      init3pBoard();
      for (const { q, r } of getAll127HexCoords()) {
        hexBoard.set(hexKey(q, r), null);
      }
      for (const item of entries) {
        if (isValidHexCoord(item.q, item.r)) {
          hexBoard.set(hexKey(item.q, item.r), item.piece ? { ...item.piece } : null);
        }
      }
      turn = nextTurn;
      gameOver = false;
      winnerSide = null;
      lastEndSummary = null;
      lastEndReason3p = null;
      if (opts.eliminated3p) eliminated3p = { ...opts.eliminated3p };
      if (opts.eliminationOrder3p) eliminationOrder3p = [...opts.eliminationOrder3p];
      if (opts.ep3p !== undefined) ep3p = opts.ep3p ? JSON.parse(JSON.stringify(opts.ep3p)) : null;
      if (opts.noProgressMoves3p) noProgressMoves3p = { ...opts.noProgressMoves3p };
      positionCounts3p = new Map();
      recordPosition3p();
    },
    makePiece,
    makeHexPiece,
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
    // 3Chess exports
    isValidHexCoord,
    getAll127HexCoords,
    getHexColorClass,
    rotateHex120,
    generatePseudoMoves3pForCoord,
    getLegalMoves3pForCoord,
    getAllLegalMoves3pForSide,
    isKingInCheck3p,
    applyMove3p,
    computeTerritoryScore3p,
    getSurvivingPieceCount3p,
    nextActiveSide3p,
  };
});