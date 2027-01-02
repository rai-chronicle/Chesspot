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

  // Handcrafted offline vector piece sets (normalized 100x100 viewBox).
  // Rendered with explicit fill + stroke contrast so they stay sharp on every mode & color.
  const CUSTOM_PIECE_SVGS = {
    staunton: {
      k: [
        '<rect x="46" y="8" width="8" height="20" rx="1.5"/>',
        '<rect x="39" y="14" width="22" height="7" rx="1.5"/>',
        '<path d="M50 28 C37 28 28 35 28 45 C28 53 33 59 38 63 L34 74 L66 74 L62 63 C67 59 72 53 72 45 C72 35 63 28 50 28 Z"/>',
        '<rect x="30" y="73" width="40" height="7" rx="3.5"/>',
        '<path d="M23 80 L77 80 C80 80 82 83 82 86 L82 89 L18 89 L18 86 C18 83 20 80 23 80 Z"/>',
      ].join(""),
      q: [
        '<circle cx="17" cy="28" r="5"/>',
        '<circle cx="33" cy="18" r="5"/>',
        '<circle cx="50" cy="14" r="5.5"/>',
        '<circle cx="67" cy="18" r="5"/>',
        '<circle cx="83" cy="28" r="5"/>',
        '<path d="M19 32 L30 62 L70 62 L81 32 L67 47 L66 23 L54 46 L50 20 L46 46 L34 23 L33 47 Z"/>',
        '<rect x="29" y="62" width="42" height="8" rx="4"/>',
        '<path d="M26 70 L74 70 L76 79 L24 79 Z"/>',
        '<path d="M21 79 L79 79 C82 79 84 82 84 85 L84 89 L16 89 L16 85 C16 82 18 79 21 79 Z"/>',
      ].join(""),
      r: [
        '<path d="M22 18 L34 18 L34 29 L44 29 L44 18 L56 18 L56 29 L66 29 L66 18 L78 18 L78 38 L70 44 L70 68 L76 74 L24 74 L30 68 L30 44 L22 38 Z"/>',
        '<rect x="27" y="40" width="46" height="5" rx="2"/>',
        '<rect x="22" y="73" width="56" height="7" rx="3"/>',
        '<path d="M18 80 L82 80 C84 80 86 82 86 85 L86 89 L14 89 L14 85 C14 82 16 80 18 80 Z"/>',
      ].join(""),
      b: [
        '<circle cx="50" cy="14" r="5.5"/>',
        '<path fill-rule="evenodd" d="M50 20 C36 28 29 41 29 52 C29 61 34 67 40 71 L37 74 L63 74 L60 71 C66 67 71 61 71 52 C71 41 64 28 50 20 Z M55 34 L43 49 L47 52 L59 37 Z"/>',
        '<rect x="33" y="69" width="34" height="6" rx="3"/>',
        '<path d="M25 76 L75 76 C79 76 81 79 81 83 L81 89 L19 89 L19 83 C19 79 21 76 25 76 Z"/>',
      ].join(""),
      n: [
        '<path d="M62 15 L56 24 C45 25 36 30 28 40 L20 53 C18 57 19 62 24 63 L31 64 L35 55 L42 54 C39 63 32 70 28 74 L74 74 C76 58 78 39 71 26 L68 15 Z"/>',
        '<circle data-eye="1" cx="37" cy="40" r="3" stroke="none"/>',
        '<rect x="25" y="73" width="52" height="7" rx="3"/>',
        '<path d="M20 80 L80 80 C83 80 85 83 85 86 L85 89 L15 89 L15 86 C15 83 17 80 20 80 Z"/>',
      ].join(""),
      p: [
        '<circle cx="50" cy="27" r="13"/>',
        '<rect x="33" y="41" width="34" height="7" rx="3.5"/>',
        '<path d="M40 48 L60 48 C62 60 66 67 71 73 L29 73 C34 67 38 60 40 48 Z"/>',
        '<path d="M24 73 L76 73 C80 73 83 76 83 80 L83 89 L17 89 L17 80 C17 76 20 73 24 73 Z"/>',
      ].join(""),
    },
    bauhaus: {
      k: [
        '<rect x="45" y="9" width="10" height="22" rx="1"/>',
        '<rect x="36" y="15" width="28" height="9" rx="1"/>',
        '<rect x="31" y="34" width="38" height="22" rx="3"/>',
        '<rect x="40" y="56" width="20" height="19"/>',
        '<rect x="19" y="75" width="62" height="13" rx="2"/>',
      ].join(""),
      q: [
        '<circle cx="50" cy="18" r="9"/>',
        '<polygon points="22,30 39,45 50,28 61,45 78,30 69,58 31,58"/>',
        '<rect x="37" y="58" width="26" height="17"/>',
        '<rect x="18" y="75" width="64" height="13" rx="2"/>',
      ].join(""),
      r: [
        '<path d="M20 18 L34 18 L34 31 L43 31 L43 18 L57 18 L57 31 L66 31 L66 18 L80 18 L80 42 L68 42 L68 75 L32 75 L32 42 L20 42 Z"/>',
        '<rect x="17" y="75" width="66" height="13" rx="2"/>',
      ].join(""),
      b: [
        '<polygon points="50,12 72,38 50,60 28,38"/>',
        '<rect x="41" y="57" width="18" height="18"/>',
        '<rect x="21" y="75" width="58" height="13" rx="2"/>',
      ].join(""),
      n: [
        '<polygon points="23,46 42,16 68,16 74,40 74,75 43,75 43,48 23,54"/>',
        '<rect x="19" y="75" width="62" height="13" rx="2"/>',
      ].join(""),
      p: [
        '<circle cx="50" cy="29" r="14"/>',
        '<rect x="31" y="47" width="38" height="8" rx="2"/>',
        '<polygon points="39,55 61,55 68,75 32,75"/>',
        '<rect x="22" y="75" width="56" height="13" rx="2"/>',
      ].join(""),
    },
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
    "1+0": { baseMs: 1 * 60 * 1000, incMs: 0 },
    "2+1": { baseMs: 2 * 60 * 1000, incMs: 1 * 1000 },
    "3+2": { baseMs: 3 * 60 * 1000, incMs: 2 * 1000 },
    "5+5": { baseMs: 5 * 60 * 1000, incMs: 5 * 1000 },
    "10+15": { baseMs: 10 * 60 * 1000, incMs: 15 * 1000 },
    "15+10": { baseMs: 15 * 60 * 1000, incMs: 10 * 1000 },
  };

  const MODE_LABELS = {
    "2p": "Two Players · Local",
    "1vbot": "Solo vs. Engine",
    "3p": "Three Players · Local",
    "4p": "Four Players · Local",
    wifi2: "Hotspot / LAN · Two Players",
    wifi3: "Hotspot / LAN · Three Players",
    wifi4: "Hotspot / LAN · Four Players",
  };

  const MODE_BADGES = {
    "2p": "Duel",
    "1vbot": "Solo",
    "3p": "Triad",
    "4p": "Quartet",
    wifi2: "Hotspot",
    wifi3: "Hotspot",
    wifi4: "Hotspot",
  };

  const TIMER_LABELS = {
    none: { display: "Unlimited", category: "No clock" },
    "1+0": { display: "1 + 0", category: "Bullet" },
    "2+1": { display: "2 + 1", category: "Bullet" },
    "3+2": { display: "3 + 2", category: "Blitz" },
    "5+5": { display: "5 + 5", category: "Blitz" },
    "10+15": { display: "10 + 15", category: "Rapid" },
    "15+10": { display: "15 + 10", category: "Rapid" },
  };

  const THEME_STORAGE_KEY = "chesspot_theme";
  const BOARD_STYLE_STORAGE_KEY = "chesspot_board_style";
  const PIECE_STYLE_STORAGE_KEY = "chesspot_piece_style";
  const DOUBLE_TAP_STORAGE_KEY = "chesspot_double_tap_exit";
  const CUSTOM_TIME_STORAGE_KEY = "chesspot_custom_time";

  const hasDom = typeof document !== "undefined";

  function safeEl(id) {
    return hasDom ? document.getElementById(id) : null;
  }

  const appHeader = safeEl("appHeader");
  const configScreen = safeEl("configScreen");
  const matchScreen = safeEl("matchScreen");
  const landingHeaderActions = safeEl("landingHeaderActions");
  const matchHeaderActions = safeEl("matchHeaderActions");
  const matchHeaderStatus = safeEl("matchHeaderStatus");
  const matchSettingsHeaderBtn = safeEl("matchSettingsHeaderBtn");
  const brandHomeBtn = safeEl("brandHomeBtn");
  const backToConfigBtn = safeEl("backToConfigBtn");
  const mobileSetupBtn = safeEl("mobileSetupBtn");
  const statusOptionsBtn = safeEl("statusOptionsBtn");
  const statusMovesBtn = safeEl("statusMovesBtn");
  const startMatchBtn = safeEl("startMatchBtn");

  const openConfigBtn = safeEl("openConfigBtn");
  const openConfigInlineBtn = safeEl("openConfigInlineBtn");
  const configModal = safeEl("configModal");
  const closeConfigModalBtn = safeEl("closeConfigModalBtn");
  const doneConfigModalBtn = safeEl("doneConfigModalBtn");
  const preferencesModal = safeEl("preferencesModal");
  const closePreferencesModalBtn = safeEl("closePreferencesModalBtn");
  const donePreferencesModalBtn = safeEl("donePreferencesModalBtn");

  const landingHeading = safeEl("landingHeading");
  const landingSummary = safeEl("landingSummary");
  const timerGridSection = safeEl("timerGridSection");
  const timerGrid = safeEl("timerGrid");
  const customTimerTile = safeEl("customTimerTile");
  const customTimerTileValue = safeEl("customTimerTileValue");
  const customTimerTileLabel = safeEl("customTimerTileLabel");
  const soloLaunchSection = safeEl("soloLaunchSection");
  const eloGrid = safeEl("eloGrid");
  const soloMetaText = safeEl("soloMetaText");
  const soloStartTriggerBtn = safeEl("soloStartTriggerBtn");

  const ELO_LEVELS = [600, 800, 1000, 1100, 1300, 1500, 1700, 1900];
  const ELO_STORAGE_KEY = "chesspot_elo";
  let selectedElo = 1100;
  let playerSidePref = "w"; // "w" | "b" | "random"
  function getActiveElo() {
    return Number.isFinite(selectedElo) && selectedElo > 0 ? selectedElo : 1100;
  }
  function getSoloSidePrefLabel() {
    if (playerSidePref === "random") return "Random Side";
    return playerSidePref === "b" ? "Playing Black" : "Playing White";
  }

  const customTimeModal = safeEl("customTimeModal");
  const closeCustomTimeBtn = safeEl("closeCustomTimeBtn");
  const cancelCustomTimeBtn = safeEl("cancelCustomTimeBtn");
  const applyCustomTimeBtn = safeEl("applyCustomTimeBtn");
  const customMinutesInput = safeEl("customMinutesInput");
  const customIncrementInput = safeEl("customIncrementInput");
  const customTimePreviewValue = safeEl("customTimePreviewValue");
  const customTimePreviewTier = safeEl("customTimePreviewTier");
  const customTimeError = safeEl("customTimeError");

  const confirmMatchModal = safeEl("confirmMatchModal");
  const closeConfirmModalBtn = safeEl("closeConfirmModalBtn");
  const cancelConfirmBtn = safeEl("cancelConfirmBtn");
  const confirmStartBtn = safeEl("confirmStartBtn");
  const confirmModeValue = safeEl("confirmModeValue");
  const confirmRulesetRow = safeEl("confirmRulesetRow");
  const confirmRulesetValue = safeEl("confirmRulesetValue");
  const confirmTimerRow = safeEl("confirmTimerRow");
  const confirmTimerValue = safeEl("confirmTimerValue");
  const confirmSoloRow = safeEl("confirmSoloRow");
  const confirmSoloValue = safeEl("confirmSoloValue");
  const confirmOnlineRow = safeEl("confirmOnlineRow");
  const confirmOnlineValue = safeEl("confirmOnlineValue");
  const confirmOnlineHint = safeEl("confirmOnlineHint");

  const themeLightBtn = safeEl("themeLightBtn");
  const themeDarkBtn = safeEl("themeDarkBtn");
  const themeSelect = safeEl("themeSelect");
  const boardStyleGroup = safeEl("boardStyleGroup");
  const pieceStyleGroup = safeEl("pieceStyleGroup");
  const landingSideGroup = safeEl("landingSideGroup");
  const landingFormatGroup = safeEl("landingFormatGroup");
  const modeTileList = safeEl("modeTileList");
  const configFooterActions = safeEl("configFooterActions");
  const doubleTapExitToggle = safeEl("doubleTapExitToggle");
  const backExitToast = safeEl("backExitToast");

  const modeSelect = safeEl("modeSelect");
  const fourPlayerVariantGroup = safeEl("fourPlayerVariantGroup");
  const fourPlayerVariantSelect = safeEl("fourPlayerVariantSelect");
  const eloBox = safeEl("eloBox");
  const botSideSelect = safeEl("botSideSelect");
  const timeControlGroup = safeEl("timeControlGroup");
  const timeControlSelect = safeEl("timeControlSelect");

  const mpBox = safeEl("mpBox");
  const hotspotLandingBanner = safeEl("hotspotLandingBanner");
  const hotspotBannerDot = safeEl("hotspotBannerDot");
  const hotspotBannerText = safeEl("hotspotBannerText");
  const mpRoleHostBtn = safeEl("mpRoleHostBtn");
  const mpRoleJoinBtn = safeEl("mpRoleJoinBtn");
  const mpHostPanel = safeEl("mpHostPanel");
  const mpJoinPanel = safeEl("mpJoinPanel");
  const hostServerBtn = safeEl("hostServerBtn");
  const hostServerStateBadge = safeEl("hostServerStateBadge");
  const hostInfoCard = safeEl("hostInfoCard");
  const hostAddressDisplay = safeEl("hostAddressDisplay");
  const copyHostIpBtn = safeEl("copyHostIpBtn");
  const hostBrowserUrlHint = safeEl("hostBrowserUrlHint");
  const mpHostNote = safeEl("mpHostNote");
  const hostAddressInput = safeEl("hostAddressInput");
  const roomInput = safeEl("roomInput");
  const seatSelect = safeEl("seatSelect");
  const joinBtn = safeEl("joinBtn");
  const mpStatusDot = safeEl("mpStatusDot");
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
  const boardWrap = safeEl("boardWrap");
  const boardEl = safeEl("board");
  const historyList = safeEl("historyList");
  const modalHistoryList = safeEl("modalHistoryList");
  const historyTableWrap = safeEl("historyTableWrap");
  const historyTableBody = safeEl("historyTableBody");
  const modalHistoryTableWrap = safeEl("modalHistoryTableWrap");
  const modalHistoryTableBody = safeEl("modalHistoryTableBody");
  const mobileHistoryStrip = safeEl("mobileHistoryStrip");
  const historyCard =
    safeEl("historyCard") ||
    safeEl("historyPanel") ||
    (historyList && typeof historyList.closest === "function"
      ? historyList.closest(".history-card, .panel, aside, section")
      : null);
  const moveCountLabel = safeEl("moveCountLabel");

  const dockOptionsBtn = safeEl("dockOptionsBtn");
  const dockMovesBtn = safeEl("dockMovesBtn");
  const dockRedoBtn = safeEl("dockRedoBtn");
  const dockClaimBtn = safeEl("dockClaimBtn");
  const dockResignBtn = safeEl("dockResignBtn");
  const dockNewBtn = safeEl("dockNewBtn");

  const confirmNewGameModal = safeEl("confirmNewGameModal");
  const closeConfirmNewGameBtn = safeEl("closeConfirmNewGameBtn");
  const cancelNewGameBtn = safeEl("cancelNewGameBtn");
  const confirmNewGameBtn = safeEl("confirmNewGameBtn");

  const confirmResignModal = safeEl("confirmResignModal");
  const closeConfirmResignBtn = safeEl("closeConfirmResignBtn");
  const cancelResignBtn = safeEl("cancelResignBtn");
  const confirmResignBtn = safeEl("confirmResignBtn");
  const confirmResignText = safeEl("confirmResignText");

  const confirmExitModal = safeEl("confirmExitModal");
  const confirmExitTitle = safeEl("confirmExitTitle");
  const confirmExitText = safeEl("confirmExitText");
  const closeConfirmExitBtn = safeEl("closeConfirmExitBtn");
  const cancelExitBtn = safeEl("cancelExitBtn");
  const confirmExitBtn = safeEl("confirmExitBtn");

  const gameOverModal = safeEl("gameOverModal");
  const closeGameOverBtn = safeEl("closeGameOverBtn");
  const gameOverReason = safeEl("gameOverReason");
  const gameOverTitle = safeEl("gameOverTitle");
  const gameOverSummary = safeEl("gameOverSummary");
  const gameOverRematchBtn = safeEl("gameOverRematchBtn");
  const gameOverConfigureBtn = safeEl("gameOverConfigureBtn");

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
  const cancelPromoBtn = safeEl("cancelPromoBtn");

  let customTimeConfig = { minutes: 7, incSec: 3 };
  let activeTimeKey = "5+5";
  const modalCloseTimers = new WeakMap();
  const screenSwitchTimers = { config: null, match: null };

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
  let moveRecords = [];
  let undoStack = [];
  let redoStack = [];
  let gameOver = false;
  let winnerSide = null;
  let pendingPromotion = null;
  let pendingMoveAnim = null;
  let skipNextMoveAnim = false;
  let dragState = null;
  let suppressClickUntil = 0;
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
  let currentBoardStyle = "classic"; // "classic" | "emerald" | "slate" | "midnight"
  let currentPieceStyle = "classic"; // "classic" | "staunton" | "bauhaus"
  let backGuardActive = false;
  let lastBackPressAt = 0;
  let backToastTimer = null;
  let confirmExitAction = "exit";
  let allowNextBackExit = false;
  let exitGuardDepth = 0;
  let gestureGuardDone = false;

  const VALID_BOARD_STYLES = ["classic", "emerald", "slate", "midnight"];
  const VALID_PIECE_STYLES = ["classic", "staunton", "bauhaus"];
  const modalOpenRafs = new WeakMap();

  const PIECE_PALETTE_2P4P = {
    w: { fill: "#f8fafc", stroke: "#1f2937" },
    b: { fill: "#1e293b", stroke: "#0f172a" },
    r: { fill: "#dc2626", stroke: "#450a0a" },
    b4: { fill: "#2563eb", stroke: "#172554" },
    y: { fill: "#facc15", stroke: "#422006" },
    g: { fill: "#16a34a", stroke: "#052e16" },
    gold: { fill: "#facc15", stroke: "#3b2504" },
    azure: { fill: "#2563eb", stroke: "#0b1e40" },
    crimson: { fill: "#dc2626", stroke: "#3f090e" },
    neutral: { fill: "#64748b", stroke: "#1e293b" },
  };

  function getPiecePalette2p4p(pieceColor) {
    const key = isFourPlayerMode() && pieceColor === "b" ? "b4" : pieceColor;
    return PIECE_PALETTE_2P4P[key] || PIECE_PALETTE_2P4P.w;
  }

  function isCustomSvgPieceStyle(style = currentPieceStyle) {
    return style === "staunton" || style === "bauhaus";
  }

  function getCustomPieceInnerSvg(type, style, eyeColor) {
    const set = CUSTOM_PIECE_SVGS[style];
    if (!set || !set[type]) return "";
    return set[type].replace('data-eye="1"', `fill="${eyeColor}"`);
  }

  function buildCustomPieceSvgHtml(type, style, fill, stroke, strokeWidth = 3.2, extraClass = "") {
    const eyeColor = fill === "#1e293b" || stroke === "#0f172a" ? "#cbd5e1" : stroke;
    const inner = getCustomPieceInnerSvg(type, style, eyeColor);
    if (!inner) return "";
    const cls = extraClass ? `piece-svg ${extraClass}` : "piece-svg";
    return `<svg viewBox="0 0 100 100" class="${cls}" aria-hidden="true" focusable="false"><g fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round" stroke-linecap="round">${inner}</g></svg>`;
  }

  function getPieceGlyphForStyle(type) {
    if (!type) return "";
    return PIECE_GLYPHS[type] ? `${PIECE_GLYPHS[type]}\uFE0E` : "";
  }

  function applyBoardStyle(nextStyle, persist = true) {
    const normalized = VALID_BOARD_STYLES.includes(nextStyle) ? nextStyle : "classic";
    currentBoardStyle = normalized;
    if (hasDom && document.documentElement) {
      document.documentElement.dataset.boardStyle = normalized;
    }
    if (boardStyleGroup) {
      const btns = boardStyleGroup.querySelectorAll("[data-board-style-choice]");
      for (const btn of btns) {
        const isActive = btn.getAttribute("data-board-style-choice") === normalized;
        btn.classList.toggle("active", isActive);
        btn.setAttribute("aria-pressed", String(isActive));
      }
    }
    if (persist && hasDom && typeof localStorage !== "undefined") {
      try {
        localStorage.setItem(BOARD_STYLE_STORAGE_KEY, normalized);
      } catch {
        // Ignore storage errors
      }
    }
    if (hasDom && boardEl && (isThreePlayerMode() ? sectorBoard.size > 0 : board.length === size)) {
      render();
    }
  }

  function applyPieceStyle(nextStyle, persist = true) {
    const normalized = VALID_PIECE_STYLES.includes(nextStyle) ? nextStyle : "classic";
    currentPieceStyle = normalized;
    if (hasDom && document.documentElement) {
      document.documentElement.dataset.pieceStyle = normalized;
    }
    if (pieceStyleGroup) {
      const btns = pieceStyleGroup.querySelectorAll("[data-piece-style-choice]");
      for (const btn of btns) {
        const isActive = btn.getAttribute("data-piece-style-choice") === normalized;
        btn.classList.toggle("active", isActive);
        btn.setAttribute("aria-pressed", String(isActive));
      }
    }
    if (persist && hasDom && typeof localStorage !== "undefined") {
      try {
        localStorage.setItem(PIECE_STYLE_STORAGE_KEY, normalized);
      } catch {
        // Ignore storage errors
      }
    }
    if (hasDom && boardEl && (isThreePlayerMode() ? sectorBoard.size > 0 : board.length === size)) {
      render();
    }
  }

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
    let savedBoardStyle = "classic";
    let savedPieceStyle = "classic";
    if (typeof localStorage !== "undefined") {
      try {
        const stored = localStorage.getItem(THEME_STORAGE_KEY);
        if (stored === "light" || stored === "dark") {
          savedTheme = stored;
        }
        const storedBoard = localStorage.getItem(BOARD_STYLE_STORAGE_KEY);
        if (VALID_BOARD_STYLES.includes(storedBoard)) {
          savedBoardStyle = storedBoard;
        }
        const storedPiece = localStorage.getItem(PIECE_STYLE_STORAGE_KEY);
        if (VALID_PIECE_STYLES.includes(storedPiece)) {
          savedPieceStyle = storedPiece;
        }
        const storedDoubleTap = localStorage.getItem(DOUBLE_TAP_STORAGE_KEY);
        if (doubleTapExitToggle && storedDoubleTap !== null) {
          doubleTapExitToggle.checked = storedDoubleTap === "true";
        }
        const storedCustomTime = localStorage.getItem(CUSTOM_TIME_STORAGE_KEY);
        if (storedCustomTime) {
          const parsed = JSON.parse(storedCustomTime);
          const mins = Number(parsed?.minutes);
          const inc = Number(parsed?.incSec);
          if (
            Number.isInteger(mins) &&
            mins >= 1 &&
            mins <= 180 &&
            Number.isInteger(inc) &&
            inc >= 0 &&
            inc <= 60
          ) {
            customTimeConfig = { minutes: mins, incSec: inc };
          }
        }
      } catch {
        // Ignore storage errors
      }
    }
    applyTheme(savedTheme, false);
    applyBoardStyle(savedBoardStyle, false);
    applyPieceStyle(savedPieceStyle, false);
    syncCustomTimeOption();
  }

  function openModalSheet(el) {
    if (!hasDom || !el) return;
    const prevTimer = modalCloseTimers.get(el);
    if (prevTimer) {
      clearTimeout(prevTimer);
      modalCloseTimers.delete(el);
    }
    const prevRaf = modalOpenRafs.get(el);
    if (prevRaf && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(prevRaf);
      modalOpenRafs.delete(el);
    }
    el.classList.remove("is-closing");
    el.hidden = false;
    el.classList.remove("is-open");
    // Double rAF guarantees the browser paints the initial off-screen frame before sliding in
    if (typeof requestAnimationFrame === "function") {
      const raf1 = requestAnimationFrame(() => {
        const raf2 = requestAnimationFrame(() => {
          modalOpenRafs.delete(el);
          if (!el.hidden) {
            el.classList.add("is-open");
          }
        });
        modalOpenRafs.set(el, raf2);
      });
      modalOpenRafs.set(el, raf1);
    } else {
      el.classList.add("is-open");
    }
  }

  function closeModalSheet(el, onClosed) {
    if (!hasDom || !el) {
      if (typeof onClosed === "function") onClosed();
      return;
    }
    const prevRaf = modalOpenRafs.get(el);
    if (prevRaf && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(prevRaf);
      modalOpenRafs.delete(el);
    }
    if (el.hidden) {
      el.classList.remove("is-open", "is-closing");
      if (typeof onClosed === "function") onClosed();
      return;
    }
    const prevTimer = modalCloseTimers.get(el);
    if (prevTimer) clearTimeout(prevTimer);

    el.classList.add("is-closing");
    el.classList.remove("is-open");
    const timer = setTimeout(() => {
      el.hidden = true;
      el.classList.remove("is-closing");
      modalCloseTimers.delete(el);
      if (typeof onClosed === "function") onClosed();
    }, 340);
    modalCloseTimers.set(el, timer);
  }

  function closeAllModalSheets() {
    for (const modalEl of [
      configModal,
      preferencesModal,
      customTimeModal,
      confirmMatchModal,
      confirmNewGameModal,
      confirmResignModal,
      confirmExitModal,
      gameOverModal,
      optionsModal,
      movesModal,
      promoModal,
    ]) {
      if (modalEl && !modalEl.hidden) {
        closeModalSheet(modalEl);
      }
    }
    pendingPromotion = null;
  }

  function showGameOverPopup({ reason = "Game Over", title = "Match Complete", summary = "" } = {}) {
    clearAllDisconnectGrace();
    cancelActiveDrag(false);
    pendingPromotion = null;
    if (!hasDom || !gameOverModal) return;
    if (promoModal && !promoModal.hidden) {
      promoModal.classList.remove("is-open");
      promoModal.hidden = true;
    }
    if (confirmResignModal && !confirmResignModal.hidden) {
      closeModalSheet(confirmResignModal);
    }
    if (gameOverReason) gameOverReason.textContent = reason;
    if (gameOverTitle) gameOverTitle.textContent = title;
    if (gameOverSummary) {
      const cleanSummary = String(summary || "").trim();
      gameOverSummary.textContent = cleanSummary;
      gameOverSummary.hidden = !cleanSummary;
    }
    openModalSheet(gameOverModal);
  }

  function hideGameOverPopup() {
    if (!hasDom || !gameOverModal) return;
    gameOverModal.classList.remove("is-open");
    gameOverModal.hidden = true;
  }

  function isDoubleTapExitEnabled() {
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
    if (
      !hasDom ||
      typeof window === "undefined" ||
      !window.history ||
      backGuardActive ||
      allowNextBackExit
    ) {
      return;
    }
    try {
      window.history.pushState({ chesspotGuard: true }, "", window.location.href);
      backGuardActive = true;
      exitGuardDepth += 1;
    } catch {
      // Ignore history API restrictions
    }
  }

  function leaveMatchToHome() {
    const leavingActiveOnlineMatch = isWifiMode() && isInActiveMatchScreen() && !gameOver;
    stopClocks();
    clearBotTimer();
    cancelActiveDrag(false);
    clearAllDisconnectGrace();
    pendingPromotion = null;
    pendingMoveAnim = null;
    if (leavingActiveOnlineMatch && ws) {
      closeSocketSafely();
      mySeat = null;
      setMpStatus("Left the match.", "idle");
      syncHotspotUI();
    }
    closeAllModalSheets();
    showScreen("config");
  }

  function openConfirmExitSheet(action = "exit") {
    if (!hasDom) return false;
    const isLeaveMatch = action === "leave_match";
    const titleStr = isLeaveMatch ? "Leave Match?" : "Exit Chesspot?";
    const bodyStr = isLeaveMatch
      ? isWifiMode() && !gameOver
        ? "Return to the home screen? Your opponent will win after 1 minute if you don't reconnect."
        : "Return to the home screen? Your current match progress will be lost."
      : "Are you sure you want to exit the app?";
    const confirmStr = isLeaveMatch ? "Leave" : "Exit";

    if (!confirmExitModal) {
      // Fallback if index.html is missing #confirmExitModal so Back never silently traps the user.
      if (typeof window !== "undefined" && typeof window.confirm === "function") {
        if (window.confirm(`${titleStr}\n${bodyStr}`)) {
          confirmExitAction = action;
          confirmExitOrLeave();
          return isLeaveMatch;
        }
        return true;
      }
      confirmExitAction = action;
      confirmExitOrLeave();
      return isLeaveMatch;
    }
    confirmExitAction = action;
    if (confirmExitTitle) {
      confirmExitTitle.textContent = titleStr;
    }
    if (confirmExitText) {
      confirmExitText.textContent = bodyStr;
    }
    if (cancelExitBtn) {
      cancelExitBtn.textContent = "Stay";
    }
    if (confirmExitBtn) {
      confirmExitBtn.textContent = confirmStr;
    }
    openModalSheet(confirmExitModal);
    return true;
  }

  function closeConfirmExitSheet() {
    if (!hasDom || !confirmExitModal) return;
    closeModalSheet(confirmExitModal);
    armBackNavigationGuard();
  }

  function confirmExitOrLeave() {
    if (confirmExitAction === "leave_match") {
      confirmExitAction = "exit";
      allowNextBackExit = false;
      if (confirmExitModal) {
        closeModalSheet(confirmExitModal);
      }
      leaveMatchToHome();
      armBackNavigationGuard();
      return;
    }

    hideBackExitToast();
    lastBackPressAt = 0;
    allowNextBackExit = true;
    stopClocks();
    clearBotTimer();
    if (confirmExitModal) {
      closeModalSheet(confirmExitModal);
    }

    // 1. Optional native MainActivity @JavascriptInterface bridge
    const nativeBridge =
      typeof window !== "undefined" ? window.ChesspotNative : null;
    if (nativeBridge && typeof nativeBridge.exitApp === "function") {
      try {
        nativeBridge.exitApp();
        return;
      } catch {
        // Fall through
      }
    }

    // 2. Capacitor @capacitor/app plugin
    const capApp =
      typeof window !== "undefined" ? window.Capacitor?.Plugins?.App : null;
    if (capApp && typeof capApp.exitApp === "function") {
      try {
        capApp.exitApp();
        return;
      } catch {
        // Fall through
      }
    }

    // 3. Cordova / legacy WebView exitApp
    if (
      typeof navigator !== "undefined" &&
      navigator.app &&
      typeof navigator.app.exitApp === "function"
    ) {
      try {
        navigator.app.exitApp();
        return;
      } catch {
        // Fall through
      }
    }

    // 4. Standard browser history back past all pushed guard entries
    if (typeof window !== "undefined" && window.history) {
      const stepsBack = Math.max(1, exitGuardDepth + 1);
      if (window.history.length > stepsBack) {
        window.history.go(-stepsBack);
      } else if (window.history.length > 1) {
        window.history.back();
      } else {
        allowNextBackExit = false;
      }
    }
  }

  function getTopmostClosableSheet() {
    const ordered = [
      promoModal,
      confirmResignModal,
      confirmNewGameModal,
      gameOverModal,
      confirmMatchModal,
      customTimeModal,
      preferencesModal,
      configModal,
      optionsModal,
      movesModal,
    ];
    for (const el of ordered) {
      if (el && !el.hidden) return el;
    }
    return null;
  }

  function handleBackButtonAction() {
    if (!hasDom || allowNextBackExit) return;
    // 1. If the exit/leave confirmation popup is already open, dismiss it safely.
    if (confirmExitModal && !confirmExitModal.hidden) {
      closeConfirmExitSheet();
      return;
    }
    // 2. If any other modal/sheet is open, close only the topmost sheet.
    const topSheet = getTopmostClosableSheet();
    if (topSheet) {
      if (topSheet === promoModal) pendingPromotion = null;
      closeModalSheet(topSheet);
      armBackNavigationGuard();
      return;
    }
    // 3. During a match, ask to return to the landing page instead of exiting the app.
    const nextAction = isInActiveMatchScreen() ? "leave_match" : "exit";
    const shouldRearm = openConfirmExitSheet(nextAction);
    if (shouldRearm) {
      armBackNavigationGuard();
    }
  }

  function getDisplaySideName(side) {
    if (side === "b" && size === 14) return "Blue";
    return SEAT_NAMES[side] || String(side).toUpperCase();
  }

  // Warm, velvet studio wooden chess foley (100% CC0 1.0 Public Domain recordings,
  // layered, EQ-sculpted for walnut/rosewood body warmth, and embedded as base64 MP3).
  // Played through a subtle intimate wooden-study room reflection (ConvolverNode).
  // Sources:
  // - mh2o (Freesound 351518 — chess_move_on_alabaster.wav, CC0 1.0)
  // - zachrau (Freesound 556387 — Moving piece on a boardgame, Olympus LS-14, CC0 1.0)
  // - Alnotreally (Freesound 801349 — Chess piece setting 1, CC0 1.0)
  // See SOUNDS_CREDITS.md for full details.
  const WOOD_SOUND_DATA = {
    move: "data:audio/mpeg;base64,SUQzBAAAAAAAIlRTU0UAAAAOAAADTGF2ZjYzLjEuMTAyAAAAAAAAAAAAAAD/+1DAAAAAAAAAAAAAAAAAAAAAAABJbmZvAAAADwAAAAUAAATkAFVVVVVVVVVVVVVVVVVVVVVVVVV/f39/f39/f39/f39/f39/f39/f6qqqqqqqqqqqqqqqqqqqqqqqqqq1dXV1dXV1dXV1dXV1dXV1dXV1dX//////////////////////////wAAAABMYXZmAAAAAAAAAAAAAAAAAAAAAAAkAkAAAAAAAAAE5ASBFskAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//tQxAAACfBxMjWMAAF+FaxfMPACBAvAppIXbcuR1JKgnMxgMRekBs7i8QlqPZmIDgPKuddcSUwYItMxCBwG8cNx5phjLINSEU0kErl9yGIcquxDljPPVJY3SUg0cCAkDHDHKOBAPbdo+GAAAAZ8kwwkR4hoRwLttMNKINLWw23ix0ESf7KoeaxJBSg4mxcrkw09NAwseROl1QUXOcW3WvFCfypULEyP8f6//QkyUk9bWpPY3b1///SKJRDe3vH+v0mTSQC4AADAo3CyHM6Fs//7UsQGA0v0izh9zAARY45lzcyk+S+MwSLjMVvN6JsBLgiK7IjAYWMADNEV3jEIUMGj5axg0HHeJdIIzGlDU+y0ObJWzOtK5JFZdErWMhjNBVleq2sLmNzPLPuP/l3f9tb/HnPv4picyAHhIWmLxyZGDB1A4mYyYZveBmNBGHQEeX48STUmtSE8nduTEjUKjqagd4aDKNSFQQmYAaDbyPy/Zetrs5Dj+tq1GmrkBswWD51aEfN89v31ouifV9QflZ2lAcABxfBI0IN0/0iONPAo//tSxAeDS6htJk3pJ8l+keSNvRk54mGFZizQQyjEPTMkDxkjPwxRkbF+Z4QYYuYsyLDyfaZoAnOuEgLKbiyNJBaq0Ui1Hl3rqWvC5ZZCwlIGgQOlBWIaJVMbzXxssmnmzKKCQAYZ91GJgZkg0a0yGZghjpsY4NgAPKi0FyE4Ec6wY3x05TE2Fc+J0HPAaJOEEHFkLQkKXg4aTC2JNNL/p5J9QUtWHIbguAq3tOY9GuzNeMAlm5Xbb3OZGM0v8+rP0+mOABgAAPCnMCuECoOzI1v/+1LEBwPLuJMmbW0NSXMM4sG8bFEDSqEYZPkHDzGDhKS1ERjTROw0HCgoZSNmEGhmYjSA0EJBoAAKEUCoImusSUBksNMrgCcxs5wzCX0mZuUzojlBR3Up+r6W7dKfriWGu4CqbNoiQykNhhjl1ZKsGVORRYJVY0oKlBrrgFoU3IvGR80IoNbQhpvMjQjg1wwAXBwyZKmGEi4KCWmKZoDlMqZoiYTGW8d6ZvO0yqRLSSKbaOwLGYduQ1R3hp2rwhVIqgAlE0waoBWXs0l4Hzay7v/7UsQHgkkARQxsPTABLpGKZAM8oL1MNU1UWLRMPLMlUQOklqu8yDUMXGaAEJRth0PgzSImfYiFTJ0kHK3e2sFZH/K5L/U//EXJf8t/lQSWz7MnGnFlHoB1EnUUiV5dsDOeBYSDE9KI+T0P9DEecRon8dp8JNEIejC8lyL6dxmnob5oHmZQ9I+h2kaIGSAnZNCSj1D5JkvrhT1MQU1FMy4xMDFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV",
    capture: "data:audio/mpeg;base64,SUQzBAAAAAAAIlRTU0UAAAAOAAADTGF2ZjYzLjEuMTAyAAAAAAAAAAAAAAD/+1DAAAAAAAAAAAAAAAAAAAAAAABJbmZvAAAADwAAAAYAAAW1AEhISEhISEhISEhISEhISEhtbW1tbW1tbW1tbW1tbW1tbZKSkpKSkpKSkpKSkpKSkpK2tra2tra2tra2tra2tra2ttvb29vb29vb29vb29vb29vb/////////////////////wAAAABMYXZmAAAAAAAAAAAAAAAAAAAAAAAkAkAAAAAAAAAFtTr0SCUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//tQxAAAChCFMjT8AAGEle83MPJDBBOIYrKn+LeJuS9iIOQtR2YFYyHeAlmgwKI5qt6m8WXI2iaZmMBkOYytl8SWEXQ9ZchFCBJXG6zsO5Ms4cScr29UlJuMSzmeesMN0ljnBDlE8lAEAQGlG5aPwAAAAICWoQ5hwCcJkvoMMfoVVDKYzQVN07m7u0+zGWwHMJlWCuy/pirdlqe6LiSE6nsS9ZaVrUmrNKrYTUzYx/v/rlCYUOK8ktGhfH//6neqyHmB1dVFMgAA/4gAAADC3//7UsQEgAuMdT7ZrIABeJLq5zWQABYQNLIsEF1jvASFgQdMoXEBEAhTehjPjjmgjCiAEaNIdM0xbRq2g0Q5wBCKmIsE6bJBYVxl1W4JeurR338a09M9EK8q1GpdhrkQl9TnxWvoUD3zOAAAGGBJ4YAACl7ptKV4BCho8slbCre0cQmAVDdWdgd9jNFi/danhbkAuM03ak9hQy2H1bAYKidYww/DKcza2lUwWMf//96n7bwbWYo5Vf////5Y33P5bS2Qqe/WKroAO4ABjQXExQVM//tSxAUDS7SRUH28ABljkecNvI07SCQaDh4aSg4WJzFg1oiFyCxELDIUYiMAYHL2sdbABQacEAHByXhiMOypnT9U3Y9FsrW/rWvuU2Val5rLLv///vm9ZWrWP6ypu41aUa/RvIorEF/QAUMhKjQjstWdc/GNHx8qUbTDBBQYYYTwKhFiQ7oPsIXVhCg4AkGJcZ6JcWDAYCDAlTqmk6hqznTlVeUQ46+5PBMM00/T2qtxhwzHS/dw5Udjb4rwe4ammroAKgAAxZFNmCTDJw58JMj/+1LEB4NLpI8wbeUpiXYSZcmnmlMHjXBsLp5jQMaGTAYzYaDUDUqNdICdnuEsgBngAE/bQxIZMZMoaCkG2aIvtN5ocGy6MrnXVeltCp7AwRsacQHfW197W5cISyvsW8ZleoUA5taoFDmV6nMyGaAFHYcEjqYyZMAnTMIAFtCq88R0csg5iYkcYE2h4Z2AYIOjgARxhgpdAINAvyVuwfqhSBrnUynz4yDTDpRsLKqUxOQdrPU7TW//j7uiU85TY1zVACoAAPNdMeWNIBMvjGmD8P/7UsQIA0wUmyptbG1BX42lDawyCWFENPMY1Cw8OCGvFmIFKBmjTnDhhh5oY0HmBlJhgRHDAwRNQQgSODtNKBoHFV9wYu6CKCrLr3v44MjkdeMSIBcDK8EtkYZWw9ReVlFsq0Oc2ADDk9BEDA0UBhi8IyAUVEYgvWXtMIBNCOMIKMkeWufVkCSRiFZh1Z0gqZiXoMsEqWDdFI163BpH7cBUDJeqfVRiUYg2WsPnxVWRu7V3Qq+gxKDfU0C/iKUQDc3MBo5RgsSJEqZNzcwYDAwS//tSxAmCCYhnGCzpiwCthKIcMIxEX5tdnMfmGJGZCnU2nIIgQOXaddMVKQyqo2aAOFRNYVpz+0rKQOg1BqTTEyPi6WbM0XLna7VbUqdkgtz3yzBqjprKa7KhiQxE6FTLa/xQCp1uW4sSZH/+gK/9AUNaiP//aP/dsGJMQU1FMy4xMDGqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqo=",
    slide: "data:audio/mpeg;base64,SUQzBAAAAAAAIlRTU0UAAAAOAAADTGF2ZjYzLjEuMTAyAAAAAAAAAAAAAAD/+1DAAAAAAAAAAAAAAAAAAAAAAABJbmZvAAAADwAAAAkAAAgoADMzMzMzMzMzMzMzTExMTExMTExMTExmZmZmZmZmZmZmZn9/f39/f39/f39/mZmZmZmZmZmZmZmzs7Ozs7Ozs7Ozs8zMzMzMzMzMzMzM5ubm5ubm5ubm5ub//////////////wAAAABMYXZmAAAAAAAAAAAAAAAAAAAAAAAkAkAAAAAAAAAIKGfgpTkAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//tQxAAAClxrKjWMgAF5lWxfMPADBAyCLsQlc6K6m7vsDAJTpABUa6hLaGIAGpwkwy5Pzw8oBpAGhgYthxgEAJBVE0EjOEWY0tx3oRMRQh1LxTSBN9lD+P5LNYfrCkpLByoEDjMMfDAIB8jtHwAAAAD7K8Q9FVNKGSKbsALJTSPsqLoISxCpHVrVODoCoMcb51H6Ypuo4fppOVHsyVQlLsiKkjSaz8CMHEPx6to0/UbbOv/0YqVuaLGpbPxv//9tULFBeyQ6FQFKAAAqfgVjNf/7UsQEg0tUczx9vAAZaY4lyc0ku4YTGxkgCjMss4BJMeADCwl4ACACATGjaXmIgBgYwhaYuAnWotoogtJag89nSzoMWg78gl8st00N0lWxaz3U7lh8xlr6/f72zbkJ1uOWbCrZQ9gWYyRxuUKgoinChiYrFRktZHNqGVBG4moOEQ0zkE6hU5jFlQQ1EBUZCmVhBceEFg4kYkCkclWyZlqxgcHht1y4DhgMJKgaGUuMw1hVuW1t/9MH2u+pK+cgYxwASgAAzVdM/YjZKUzEWNLC//tSxAgDTCh/Km3pJ8l0DOTJvWQ5iQnMSATAjgUhGOBlBojbCHeVHht7oMMGLRmPahamdgsYQwl+gGIRiCYvm5BZwGgGuMuYM0N/FlwFYCYlEQIg8q+zxtZrv33lHnkurwa73ke2gPNypDBAcw1Y7igy5QxrYicmQEmDkGNHm6inWOHCMn+YmginvNm8NEhA+iAXKEQEzgY5AzEJcZJIviXFEjk0kr1mMyaMv5jzzft34AnaWnk9TCb7u8s/OKLazl7+1QLAA6FHMYQDSjAeXhn/+1LEBoNL9GskTfNMCWYOY8W9JdsAViXOFQ5hosTBQOHpUIDDBTczo7OBjUwoZDBYhNxONETmDIkhhwHTB5kzpoQBEDwJiiqr+JWyFX8MxuLRiIOU7MzMxvPK7q5u39Z202Xyhtt/KI6ZrNOTzCzY1MwKwgQDpagiJAAMEwstMzdiMkoxKRHAkEQxqqAZyYGgYnzLCTEwxREoHpQCKGQDC1axIcwxrUQdBQa++UaBIoBMiEdYMLq3JlZ+VCSdCZ35KjLXA3dcNFNjKRwyU2M7Jv/7UsQHgAt4Yw4VvIABPhKpQzdAATDQQwsKQBgoKMCFQqwHZ5RyIsZUHmgxhy7oaaVBYA00jXmOtotEZqxoiF8mNtuBA1IIBnzjNLZ1EYdmHKi3fuRq5Gpd1QNAzLfyLv+n/QHGGBRixobaF/7HC/h6TUENf+lw75iaenZhvANywOwCBSTw98AoOM0ANWAwQQAI14uAnhchUD+gLhhCEV34zB5M0WLlHSaEyXf3p84tFyoBy4ABAgATIgFmaPg0wfjeIyqOZig664yIgKVggBmC//tSxA+DSyiJSn2sABFBkKcNvJi6DjIwsss+XlnZpxgqI1mRSYk/1aXX62UNUeWX5U0atZZdxk8plNLV1a5rHmsu75jzWWWVMeBU8vh3BoAyGLiRlRuKBZzwUYWjH65B0/HNmajatAAVMh0fAAQ4GGFRwxEECiFMuIkM7bSkRnSbPGXCi1mGkkwgWJTEiZSurhHzHbf+QKM8ZmYjBVtIvQDcAACZJNKDTLJQ92EDBY2SDMFAiiOPgGDF3hswxBy1CCSldUtaQwGcopi95fkgBUP/+1LEGINKOH0ubeUlyTeR5cmmClOXhORlNblGBsSFQNXCCTSrGsuh0nXl/PiHcetfk0ci3VALNiramZuSfZ4FgBsSghOjTUwYwmLCT0FOyVEENwCWZGn6OBFrhYiXCfty2VLGfUWloFx0Kw1PiUcs0srMLqurCGtL2lZmsqpdzFF6nyoASgAA4E0lCGgLmlMkQwKB0vELjAhwMGoDHjlZULwQFDRoiImLAAwxlPIUELoIaxiFLHZyzd2YaHlnxRRiSDa69IUS7ENr/c8sVWuQPv/7UsQmg0pIdyptYS6JPYxkiawyAY3D04t/ALN3qUzMohAzItaoYmGrxQMWFEBU1ABTAKpTBLT8DyypjUBgDBwwyk3qUmB6kSboCQ0CoCQltgJHU6qu1UdDyXL1tA+YsNBUEkG6KEn/KE0gDe5EFgm0b1oO1LnJ9P6MCgZJBKYOx38AG9Dw01sw3pYw4YCAwUJZ8WAJlkpqDKeDKkVnlcJxuxFyXJd1/Y0TAqJYskT4MyksiHA0dVsSGSffScNQNMmC1DWGrAyR5Is3d8U+aYnS//tSxDOCCdxlECzpK0CsBKFcMIwMM/mmbXxT7eEkD//6BT///5kWNExBTUUzLjEwMaqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqo=",
    check: "data:audio/mpeg;base64,SUQzBAAAAAAAIlRTU0UAAAAOAAADTGF2ZjYzLjEuMTAyAAAAAAAAAAAAAAD/+1DAAAAAAAAAAAAAAAAAAAAAAABJbmZvAAAADwAAAAkAAAgoADMzMzMzMzMzMzMzTExMTExMTExMTExmZmZmZmZmZmZmZn9/f39/f39/f39/mZmZmZmZmZmZmZmzs7Ozs7Ozs7Ozs8zMzMzMzMzMzMzM5ubm5ubm5ubm5ub//////////////wAAAABMYXZmAAAAAAAAAAAAAAAAAAAAAAAkAkAAAAAAAAAIKC7LzIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//tQxAAAClCBLDWMABF4layrMPADBAvAmA/G8nAXY/Jbs3ONhEcINXe68xES65qUBkOql+mHFlMF6JpmhQGY1BlbL4kpgriDS7iPkCSuX3HYdyq5DuWM89UlJuMSzm+6ww3UDHDHKOAFBQVucdw/AAAAAbEsyOjLpUMkU3hB1lPo4xODVdrKaOj0uZPg2A1Q4qtqZGGYT0/syPdGST08nqzuDLqtamKzQXtlwqsWv9/9tVMKHFgLqEzPs4///b4LBDzTvjSqAU1AAbmKBYOETP/7UsQFA4u8v0x9uAARYpfoTawhajSUxcREIUJuJoY4aMFmRDZjjEF0kGDiJSaIEHhkHYQDdMLCh4BDg/E6DrD8BkSKlsYw7MzcghuViqOguq9SaB9Z9ugy1dl9BdnqrVTQX+pk1pqWbwAB91A2qHcCmhVmrDmQ4HZfGIPEBQ2rhG5FZFmB0WQE8ccZjgNIFkcWJVpCtJU1f6+/8NP1Gp+Wyy3KRQRka+Oy9lFVq5qLSd3+mDRHAwVvPWp2//hr+Ba6AE4AAM6LIwGEjA5BNNpY//tSxAeDTASZMm5kS4lyjuVJzI060iIjPEVNeGYwoXDJwoMdA8xQhwICS67lA18wmiE5BtrgHNMpAwhYYCBVBVC4BWa5Thw5VZU/7rPM2GzEZTepO56OMqKvjCwR9zbKco0TmDFNgUbVzRvgQBxLMCoYyWWBVKmRicZyRRhFYBxOO/s2BRJRBKYE5tkmkICtB6gClKdqDJUjRxQCChoJL3iRTJnuRxcRymhNIfN8Ywp+pfjdWkcWwg1KcYcOMAnofTQmADgAAMl5rM8AFEhcGGj/+1LEBwNL7HMqbu9AiW8PZU3MjXFn5UAkIzCAN4eDURwFPM40MoaARgyIk00EjJFYAteIWQKlCwYYFDwkLBQIIIh6ajvMTa/OvJXf+Fz07F4lDdDG4HqbtYVfyx7r/tY35YRc91+AG04QaTIwIMGhAFBtMQKHw5QMTLApKAWMDAQikyYAAvO6RfQdnQJiwzTCGAITMowEgIdWQDyaFy97dK010LcrZPcl1O57nWX/lUt4BVWFYLyUEhKIBFSgbcj+KtUA2AAA+U/NsABoMFSCXv/7UsQHA0r4dSpt5GuBVwvkSd5kIWmgpt7+Ao46YxMMNDTAsyoZC+BgoBVM2BGHrpZE/g8Eq4EAK6WERqbRrzyxKigCiiLXH/WUn1Gmp1X2fm93idVIWw4QSA8BRvUgHDNyiRUADAg0MHgYweOzhiKODnY0ArzWg7MlkwweOgE0g0tGkw6DFMO0cACrmRpHmhkoawXyswidYo9kgd6xRuu7sCSePOs9DfSvOBdfY3A+wte9H8UHAAN/toNJiGMIAVBIXBwsGQ6mGGAqAw3zAVzI//tSxA4DyqxZHk7rBslgjaQB3bC5pzooyf+ZhGNJTMDy6BwHYLDm8JufAQR0sighNFB4CKDW49RyiWPosIyyu3bUP59u/auLPXOTGgl0x4iUJ6MT4CLMwBAkAgSaIF4bDbmiLp1pwaGMndW58oSaKNGBhAwHmDrwymGAhgiM3IoQwsRRCBcRhBcAt/BT4VXvguMxYeKx8LLySBn46tTbHfikIiNLeUULAAMhu9MShlMEQAMCwjTjOOQCmIyGQ6EBJU1YY6IRw1DHoCqgVRCwpCT/+1LEFQNJgHMqTumD0UiK5AnN6BE6AQiTDRI4lquEWqE08ofOSS4vit+5+5y2+3vk7kF4OkIdBw5B1D7KAM6EQuSGOzZhZUa0cn+0xzEZlh5jJJEKEwgoEV+AiZnLpgh4sNFjiriE2ziHn2b9TJqEKvz869DwOM+z+SqlpKtHWHjo8RUnhvkTLqogDWcnNjE4RF5I6GfopskCasqm4JYzzG9AZq0OIwY6CUHl3HJOKqAEsOPNgE3lwImXZZY57iKXQ9A1A06Pvo06elDKXFpYzv/7UsQjgwoUXxIubyEI9IXizZeFGDdnLeONrGUFjZBWS2ymhyezK4HiU2bKglLesacAOYnqgaXhpKJ8wthBkcGVfcV52FRm3Vh279YaV7tFQd/nfhr/rDX/8rBqBMJhSNBLJiCWTIhEIiGRgjIEaBufxpCsqkumouw9mSqSyaUwyZ/ULahb6xQWNDxWaBkVFBYka////mQkLCoqZ/+oWFpMQU1FMy4xMDGqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//tSxDqDyHhQkiYxIIAAADSAAAAEqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqo=",
    checkmate: "data:audio/mpeg;base64,SUQzBAAAAAAAIlRTU0UAAAAOAAADTGF2ZjYzLjEuMTAyAAAAAAAAAAAAAAD/+1DAAAAAAAAAAAAAAAAAAAAAAABJbmZvAAAADwAAAAoAAAj5AC4uLi4uLi4uLkVFRUVFRUVFRUVcXFxcXFxcXFxcdHR0dHR0dHR0dIuLi4uLi4uLi4uioqKioqKioqKiurq6urq6urq6utHR0dHR0dHR0dHo6Ojo6Ojo6Ojo/////////////wAAAABMYXZmAAAAAAAAAAAAAAAAAAAAAAAkAkAAAAAAAAAI+ZliCxsAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//tQxAAACmSBLBWMAAF1lWxrMPACXY1yKRNYdCWgHUHfubdty4frOAux3QKM7UNxFOEv0w3SLqI4JHm5xqAxRlbL4KS8TogkuQig8krl9A7DuUrkO5Yz7UlFJuUUnN91hhuoGJRwIcpW0Agss47RwAAAAAp9KwU/GwYyamCoJnSZDMUikKGdofKNw1LjlALB1CvQFKXUTslSy2YOCsJQl9TcXV7W3WuCJVziyvlQxwKfX/6NQlTPW2Rix8ev//65Uq4hw4F1AD4AAMxFzO2c4P/7UsQFA0u8izB9vIAJZ44kyrWQAAJMICYDBhC3dJYUWTEw0ZGEbCK7AgCZiZGUtSVRmI4e+Y0sdANIFgwcmaQtGxVgiOTv0jyP1TwZTyGIyj4vqtSUlblzPLf8/+93/e/+//7+O+V7GAWci8B2Z1kZ7NBoAb9GPDgYkdDmaYmDtprLYtJPNnGoBwAYwLMMGKQTqpITDNAN8E1ERCjMNNTXBza1YcijOVYV+O97xPPJpVAMZ1SVft2t29/vlYFFnFs3qSAAEQk23JP+KAAAAAAC//tSxAcADAx1VbmsABFxmCoPtPACz4AHKamTpJKlgCGAC0A3FEghkCSgQsFYeEcSImDgFKpi8APMq8MCRJlTLLalq+1QNnbvKnHfvmSIyYzRcIbduVy1rsajlqmT5fCEzuUpYjLT3UDd+ABKFGlJp3hZKZDaaUcbwQFVJkgoZDNAyMYJVeg6Ah6Rjql9FLbTTNwvGS/nG3w1fb7hs8CE6Ucld/94xwlh+vKi8fDykCn/+f933n5+vm//pf//OKaxSA8iaQDdAAIkh9AAglwoHhf/+1LEBoNLPL1EbeBrmXkOJMnNCXPBNwrzUDY0c2VtM0jTRBsk4RSJRgg4uEMIDqp2ElTxMDBQAy5IaGrs6zF1cJ7VWpKZa1mW4b//8uqX7mj3Fwg7clYOaRBVzv/8Y8oBLgQa07xxwtGQ1UZLjx2NKG4kGfTo5CkDw7MNsG008kgU6jmBT8hDdHTDnxjOb9scIWZ9UbU6c0UYUgmKXqMwPUNYUBQDdHaTOZM3ieqPqabiJ7SzsGS7d5izPvUTFN4qAwADkOGzTgYwKZTvSLNntP/7UsQIA8toWSJO8yEJcYtkAe5oIYyATDeqtNwnw4rUhIQmcTEYjCR3Cmq4LBgMkBFFcpwFmo+emAQqcwJhlgUgBOiQKmzzuPElg4MfaHofjrWXKV48Va/l1us3+HN67wxdk0TFRBrMqBoAkg2KnDUohOCvs3yijooXMth80yHjG5VMLJM2ZATgDHDPyjUwhgcQEQkaGLjMlRwSjQaIMi3GH+WM0ZSUgg+HFGmKvdE1+QS77bz9ZntdfX6a7QYAA2hmjr4SMXAMyCFC0BkWAmV2//tSxAoDS6R9JE5ky5l0kGUNzJk5obbUwWGBiMRGSDWaNAQc+AkgucckRdIRQDUqMweIEBiTbcUJQ84FgoqzqJtCgWH4k0CWxJ6m0X66MNtXqWYKICiDU+bv+5CozYD0OAz0z2DzBoJIhaDhMY4WZzAVGglIZQPZABj+mOuA6lzBUMhU41llJCojKEFAohWUWVjWGWbKHQiEEy6Aq80qNuy8EInaahH4YeX8MppqUJ3nCzyUJ70kT+/WzpUC4AAA+hlOlFTAA8wcIMTIzIvAyov/+1LECoNKGHsqbeGKyUGLpA3d5BFNbhE0wcfmOAoCiSDiwwZYANOQmxwpWyCy/jBlG2kpJAaD1Yl8yLbqGtMjaM1qygfWYa3ZzXYJz+mCz2gDAYsz8HFWCncgEDHDM1ufAWCbS6G8mYo4ZOfApuvmICBwWKnySZgACHMYgSSNFQeaL6iEF1F7vHEJDXmYpKZL70W4zuUzPMd2nO3edUZfS6oLAANmbXMRQQMEwKQSAUGTFgIDnjIwlfMoIjDwsyKcIngHDCEpQQGjJgRWn6Fgdv/7UsQXg0oofSpO7WXZOw4kzdyk8Iy7Fa4NUHHQVurMq3aSWJPFr7csYdQy6eltYjdwzp/B/6UAVB0VaZviCRh8BIVAcwEBUGEyYCjeMiyAtTGVPMw9h0IC4BfYA+msmYaCCiZRmEkCyVskVYoUovMXaLJM2KAeaZHVcaqqvGfVfxrrYL3NBlAAAM9baNhwEMADzFBkCn5oYmGBBtkIcuMGHAJgpcDiIs2wiBwAAmHkgWBWMl5GPLBAAFonKIiLCpSRpICa4gR0fbs9mZRrNipC//tSxCWDSgBrKG7tgclFjKLBzeAwm4owjvw1ZqTdrEMnBigtBz+Z8umGChl6AZTRG7DJiNIaWNGrkwYNFnjCyowRBMsIQ750KCXBZ4PK9ERcNvHSdajhMWnWszkvlcO6jVeM4c7j3Vrh49JVW6ZjPwDDGgGUCmyxk5gCY1uCApvGMDV5a4Lq00MwSu1drLQmKnfKQCFLnSVe5+7xlX9v+1buMPciJfs/7P/9QAjUIIhByNQhiEKwoCsHwUC5IbYfiwqxYr/iv/8XFaxVv9bf1ir/+1LEMoMH7EcYTBhQIOGEWQjFpFAsaNBUU/iop+sKihL9Yp/FRRutTEFNRTMuMTAxVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVQ==",
  };

  const woodAudioBuffers = new Map();
  let woodAudioDecoding = false;
  let woodAudioDecodedCtx = null;
  let woodRoomBus = null;
  let woodRoomCtx = null;

  function getWoodOutputBus(ctx) {
    if (woodRoomBus && woodRoomCtx === ctx) return woodRoomBus;
    woodRoomCtx = ctx;
    const input = ctx.createGain();
    const dry = ctx.createGain();
    dry.gain.value = 0.9;

    // Subtle 0.20s warm study-room reflection for cohesive, natural wooden depth
    const len = Math.floor(ctx.sampleRate * 0.2);
    const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const env = Math.pow(1 - i / len, 2.8);
        const white = (Math.random() * 2 - 1) * env;
        lp = lp * 0.72 + white * 0.28;
        d[i] = lp;
      }
    }
    const convolver = ctx.createConvolver();
    convolver.buffer = ir;
    const wetFilter = ctx.createBiquadFilter();
    wetFilter.type = "lowpass";
    wetFilter.frequency.value = 1750;
    const wet = ctx.createGain();
    wet.gain.value = 0.16;

    input.connect(dry);
    dry.connect(ctx.destination);
    input.connect(convolver);
    convolver.connect(wetFilter);
    wetFilter.connect(wet);
    wet.connect(ctx.destination);

    woodRoomBus = input;
    return input;
  }

  function dataUriToArrayBuffer(dataUri) {
    const comma = dataUri.indexOf(",");
    const b64 = comma >= 0 ? dataUri.slice(comma + 1) : dataUri;
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    return bytes.buffer;
  }

  function preloadWoodSounds(ctx) {
    if (!ctx || (woodAudioDecoding && woodAudioDecodedCtx === ctx)) return;
    if (woodAudioDecodedCtx === ctx && woodAudioBuffers.size === Object.keys(WOOD_SOUND_DATA).length) return;
    woodAudioDecodedCtx = ctx;
    woodAudioDecoding = true;
    const entries = Object.entries(WOOD_SOUND_DATA);
    let pending = entries.length;
    for (const [key, uri] of entries) {
      try {
        const ab = dataUriToArrayBuffer(uri);
        ctx.decodeAudioData(
          ab,
          (buffer) => {
            woodAudioBuffers.set(key, buffer);
            pending -= 1;
            if (pending <= 0) woodAudioDecoding = false;
          },
          () => {
            pending -= 1;
            if (pending <= 0) woodAudioDecoding = false;
          }
        );
      } catch {
        pending -= 1;
        if (pending <= 0) woodAudioDecoding = false;
      }
    }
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
    preloadWoodSounds(audioCtx);
    return audioCtx;
  }

  if (hasDom && typeof document !== "undefined") {
    document.addEventListener(
      "pointerdown",
      () => {
        getAudioContext();
      },
      { once: true, capture: true, passive: true }
    );
  }

  function playWoodFallback(key, volume = 0.8, playbackRate = 1.0) {
    try {
      const uri = WOOD_SOUND_DATA[key];
      if (!uri || typeof Audio === "undefined") return;
      const el = new Audio(uri);
      el.volume = Math.max(0, Math.min(1, volume));
      el.playbackRate = playbackRate;
      el.play().catch(() => {});
    } catch {
      // Ignore audio errors
    }
  }

  function playWoodSample(key, { gain = 0.82, playbackRate = 1.0, delaySec = 0, lowpassHz = 0 } = {}) {
    try {
      const ctx = getAudioContext();
      if (!ctx) {
        playWoodFallback(key, gain, playbackRate);
        return;
      }
      const buf = woodAudioBuffers.get(key);
      if (!buf) {
        playWoodFallback(key, gain, playbackRate);
        return;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.playbackRate.value = playbackRate;

      const env = ctx.createGain();
      const t = ctx.currentTime + delaySec;
      env.gain.setValueAtTime(gain, t);

      const dest = getWoodOutputBus(ctx);
      if (lowpassHz > 0) {
        const lp = ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.setValueAtTime(lowpassHz, t);
        src.connect(lp);
        lp.connect(env);
      } else {
        src.connect(env);
      }
      env.connect(dest);
      src.start(t);
    } catch {
      // Ignore audio errors
    }
  }

  function playFeltBloom(freq, { gain = 0.032, attack = 0.012, decay = 0.28, delaySec = 0, lowpassHz = 1350 } = {}) {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const t = ctx.currentTime + delaySec;
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const oGain = ctx.createGain();
      const lp = ctx.createBiquadFilter();
      const env = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t);
      overtone.type = "triangle";
      overtone.frequency.setValueAtTime(freq * 2, t);
      oGain.gain.value = 0.18;

      lp.type = "lowpass";
      lp.frequency.setValueAtTime(lowpassHz, t);

      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(gain, t + attack);
      env.gain.exponentialRampToValueAtTime(0.0001, t + decay);

      osc.connect(lp);
      overtone.connect(oGain);
      oGain.connect(lp);
      lp.connect(env);
      env.connect(getWoodOutputBus(ctx));

      osc.start(t);
      overtone.start(t);
      osc.stop(t + decay + 0.03);
      overtone.stop(t + decay + 0.03);
    } catch {
      // Ignore audio errors
    }
  }

  function playSound(kind) {
    if (!hasDom) return;
    switch (kind) {
      case "move":
        // Plush, velvety weighted wooden piece thock with gentle pitch nuance
        playWoodSample("move", {
          gain: 0.78,
          playbackRate: 0.96 + Math.random() * 0.08,
        });
        break;
      case "capture":
        // Warm two-part weighted wood capture
        playWoodSample("capture", {
          gain: 0.88,
          playbackRate: 0.97 + Math.random() * 0.06,
        });
        break;
      case "castle":
        // Gentle paired wooden settles (king + rook)
        playWoodSample("slide", {
          gain: 0.82,
          playbackRate: 1.0,
        });
        break;
      case "check":
        // Poised wooden placement with a whisper-soft warm felt overtone
        playWoodSample("check", { gain: 0.84, playbackRate: 1.0 });
        playFeltBloom(587.33, { gain: 0.032, attack: 0.012, decay: 0.28, delaySec: 0.012, lowpassHz: 1400 });
        break;
      case "checkmate":
        // Dignified weighted wooden settle with a warm resonant D-major resolve
        playWoodSample("checkmate", { gain: 0.86, playbackRate: 1.0 });
        playFeltBloom(293.66, { gain: 0.038, attack: 0.018, decay: 0.68, delaySec: 0.03, lowpassHz: 1100 });
        playFeltBloom(440.0, { gain: 0.03, attack: 0.022, decay: 0.64, delaySec: 0.075, lowpassHz: 1200 });
        playFeltBloom(587.33, { gain: 0.024, attack: 0.028, decay: 0.72, delaySec: 0.13, lowpassHz: 1250 });
        break;
      case "invalid":
        // Very soft muted felt tap
        playWoodSample("move", {
          gain: 0.28,
          playbackRate: 0.72,
          lowpassHz: 480,
        });
        break;
      default:
        break;
    }
  }

  let ws = null;
  let wsSessionId = 0;
  let mySeat = null;
  const HOTSPOT_HOST_KEY = "chesspot_hotspot_host";
  const HOTSPOT_ROLE_KEY = "chesspot_hotspot_role";
  const HOTSPOT_DEFAULT_PORT = 3000;
  let mpRole = "host"; // "host" | "join"
  let hotspotServerRunning = false;
  let hotspotHostInfo = null; // { primaryIp, port, wsUrl, httpUrl, ips }
  let roomPlayersCount = 0;
  let roomTakenSeats = [];
  let currentRoomCode = "";
  let mpConnectionState = "idle"; // "idle" | "connecting" | "connected" | "error"
  let mpStatusMessage = "Ready";
  const DISCONNECT_FORFEIT_MS = 60 * 1000;
  const disconnectGrace = new Map(); // seat -> expiresAt timestamp (ms)
  let disconnectTickId = null;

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

  function getCustomTimeTier(minutes, incSec) {
    const estSeconds = minutes * 60 + incSec * 40;
    if (estSeconds < 180) return "Bullet";
    if (estSeconds < 600) return "Blitz";
    if (estSeconds < 1800) return "Rapid";
    return "Classical";
  }

  function resolveTimePresetObj(key) {
    if (key === "custom") {
      return {
        baseMs: Math.max(1, customTimeConfig.minutes) * 60 * 1000,
        incMs: Math.max(0, customTimeConfig.incSec) * 1000,
      };
    }
    return TIME_PRESETS[key] || null;
  }

  function getTimeControlDisplay(key) {
    if (key === "custom") {
      const { minutes, incSec } = customTimeConfig;
      return {
        display: `${minutes} + ${incSec}`,
        category: `${getCustomTimeTier(minutes, incSec)} · Custom`,
      };
    }
    return TIMER_LABELS[key] || { display: "Unlimited", category: "No clock" };
  }

  function syncCustomTimeOption() {
    if (!hasDom) return;
    const { minutes, incSec } = customTimeConfig;
    const tier = getCustomTimeTier(minutes, incSec);
    if (customTimerTileValue) {
      customTimerTileValue.textContent = `${minutes} + ${incSec}`;
    }
    if (customTimerTileLabel) {
      customTimerTileLabel.textContent = "Custom";
    }
    if (timeControlSelect) {
      const customOpt = Array.from(timeControlSelect.options).find((o) => o.value === "custom");
      if (customOpt) {
        customOpt.textContent = `${minutes} + ${incSec} (${tier} · Custom)`;
      }
    }
  }

  function syncCustomTimePreview() {
    if (!hasDom) return;
    const mins = Number(customMinutesInput?.value);
    const inc = Number(customIncrementInput?.value);
    if (
      Number.isFinite(mins) &&
      mins >= 1 &&
      mins <= 180 &&
      Number.isFinite(inc) &&
      inc >= 0 &&
      inc <= 60
    ) {
      const m = Math.round(mins);
      const s = Math.round(inc);
      if (customTimePreviewValue) customTimePreviewValue.textContent = `${m} + ${s}`;
      if (customTimePreviewTier) {
        customTimePreviewTier.textContent = `${getCustomTimeTier(m, s)} · Custom pace`;
      }
      if (customTimeError) {
        customTimeError.hidden = true;
        customTimeError.textContent = "";
      }
    } else if (customTimePreviewTier) {
      customTimePreviewTier.textContent = "Enter 1–180 min & 0–60 sec";
    }
  }

  function setActiveElo(eloValueNum) {
    const parsed = Number(eloValueNum);
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    selectedElo = parsed;
    if (typeof localStorage !== "undefined") {
      try {
        localStorage.setItem(ELO_STORAGE_KEY, String(parsed));
      } catch {
        // Ignore storage errors
      }
    }
    syncTimerGridUI();
  }

  function syncTimerGridUI() {
    if (!hasDom) return;
    const isSolo = mode === "1vbot";
    if (timerGridSection) timerGridSection.hidden = isSolo;
    if (soloLaunchSection) soloLaunchSection.hidden = !isSolo;

    if (landingHeading) {
      landingHeading.textContent = isSolo ? "Select engine strength" : "Select a time control";
    }

    if (landingSideGroup) {
      landingSideGroup.hidden = !isSolo;
      const sideBtns = landingSideGroup.querySelectorAll("[data-bot-side-choice]");
      for (const btn of sideBtns) {
        const isActive = btn.getAttribute("data-bot-side-choice") === playerSidePref;
        btn.classList.toggle("active", isActive);
        btn.setAttribute("aria-pressed", String(isActive));
      }
    }

    if (landingFormatGroup) {
      landingFormatGroup.hidden = !isFourPlayerMode();
      const fmtBtns = landingFormatGroup.querySelectorAll("[data-format-choice]");
      for (const btn of fmtBtns) {
        const isActive = btn.getAttribute("data-format-choice") === fourPlayerVariant;
        btn.classList.toggle("active", isActive);
        btn.setAttribute("aria-pressed", String(isActive));
      }
    }

    if (modeTileList) {
      const mTiles = modeTileList.querySelectorAll("[data-mode-choice]");
      for (const tile of mTiles) {
        const isActive = tile.getAttribute("data-mode-choice") === mode;
        tile.classList.toggle("is-active", isActive);
        tile.setAttribute("aria-pressed", String(isActive));
      }
    }

    if (configFooterActions) {
      configFooterActions.hidden = !isWifiMode();
    }

    const modeName = MODE_LABELS[mode] || mode;
    if (landingSummary) {
      if (isSolo) {
        landingSummary.textContent = `${modeName} · ${getSoloSidePrefLabel()}`;
      } else if (isFourPlayerMode()) {
        const formatLabel = isTeamsMode() ? "Partnership" : "Free-for-All";
        landingSummary.textContent = `${modeName} · ${formatLabel}`;
      } else {
        landingSummary.textContent = modeName;
      }
    }

    const activeElo = getActiveElo();
    if (isSolo && soloMetaText) {
      soloMetaText.textContent = `${getSoloSidePrefLabel()} · ${activeElo} Elo`;
    }

    if (eloGrid) {
      const eloTiles = eloGrid.querySelectorAll("[data-elo]");
      for (const tile of eloTiles) {
        const tileElo = Number(tile.getAttribute("data-elo"));
        const isActive = tileElo === activeElo;
        tile.classList.toggle("is-selected", isActive);
        tile.setAttribute("aria-pressed", String(isActive));
      }
    }

    if (timerGrid) {
      const currentKey = timeControlSelect?.value || activeTimeKey;
      const tiles = timerGrid.querySelectorAll("[data-time-preset]");
      for (const tile of tiles) {
        const key = tile.getAttribute("data-time-preset");
        const isActive = key === currentKey;
        tile.classList.toggle("is-selected", isActive);
        tile.setAttribute("aria-pressed", String(isActive));
      }
    }
  }

  function openCustomTimeSheet() {
    if (!hasDom || !customTimeModal) return;
    if (customMinutesInput) customMinutesInput.value = String(customTimeConfig.minutes);
    if (customIncrementInput) customIncrementInput.value = String(customTimeConfig.incSec);
    if (customTimeError) {
      customTimeError.hidden = true;
      customTimeError.textContent = "";
    }
    syncCustomTimePreview();
    openModalSheet(customTimeModal);
    setTimeout(() => customMinutesInput?.focus(), 200);
  }

  function openConfirmMatchSheet(presetKey) {
    if (!hasDom) return;
    const isSolo = mode === "1vbot";
    const resolvedKey = isSolo ? "none" : presetKey || timeControlSelect?.value || activeTimeKey;
    activeTimeKey = resolvedKey;
    if (timeControlSelect) {
      timeControlSelect.value = resolvedKey;
    }
    syncTimerGridUI();

    if (!confirmMatchModal) {
      getAudioContext();
      syncConfigUI();
      showScreen("match");
      resetMatch();
      return;
    }

    if (confirmModeValue) {
      confirmModeValue.textContent = MODE_LABELS[mode] || mode;
    }

    if (confirmRulesetRow) {
      confirmRulesetRow.hidden = !isFourPlayerMode();
      if (confirmRulesetValue) {
        confirmRulesetValue.textContent = isTeamsMode()
          ? "Partnership (Red & Yellow vs. Blue & Green)"
          : "Free-for-All";
      }
    }

    if (confirmTimerRow) {
      confirmTimerRow.hidden = isSolo;
      if (confirmTimerValue) {
        const info = getTimeControlDisplay(resolvedKey);
        confirmTimerValue.textContent =
          resolvedKey === "none" ? "Unlimited" : `${info.display} · ${info.category}`;
      }
    }

    if (confirmSoloRow) {
      confirmSoloRow.hidden = !isSolo;
      if (confirmSoloValue) {
        const elo = getActiveElo();
        const sideLabel = playerSide === "b" ? "Black" : "White";
        confirmSoloValue.textContent = `${sideLabel} · ${elo} Elo`;
      }
    }

    const showOnline = isWifiMode();
    if (confirmOnlineRow) {
      confirmOnlineRow.hidden = !showOnline;
      if (confirmOnlineValue) {
        const room = (roomInput?.value || "").trim().toUpperCase();
        const seatLabel = seatSelect?.options?.[seatSelect.selectedIndex]?.textContent || "White";
        confirmOnlineValue.textContent = room ? `${room} · ${seatLabel}` : "Not connected";
      }
    }
    if (confirmOnlineHint) {
      const roomConnected = Boolean(ws && ws.readyState === WebSocket.OPEN);
      confirmOnlineHint.hidden = !showOnline || roomConnected;
    }

    openModalSheet(confirmMatchModal);
  }

  function getActiveTimePreset() {
    if (!hasDom || mode === "1vbot" || !timeControlSelect) return null;
    return resolveTimePresetObj(timeControlSelect.value);
  }

  function clearBotTimer() {
    if (botTimer !== null) {
      clearTimeout(botTimer);
      botTimer = null;
    }
  }

  function scheduleBotMove(isOpeningMove = false) {
    clearBotTimer();
    if (gameOver || mode !== "1vbot" || turn !== botSide) return;
    // Leave room for engine search time so total perceived pause stays natural.
    const delayMs = isOpeningMove ? 450 : 500 + Math.floor(Math.random() * 300);
    botTimer = setTimeout(makeBotMove, delayMs);
  }

  function getEloTierLabel() {
    return "";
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

    for (const side of THREE_ORDER) {
      const edgeEl = safeEl(`edgeClock3p-${side}`);
      if (edgeEl) {
        edgeEl.hidden = !(is3p && hasClock);
      }
    }

    for (const side of FOUR_ORDER) {
      const cornerEl = safeEl(`cornerClock-${side}`);
      if (cornerEl) {
        cornerEl.hidden = !(is4p && hasClock);
      }
    }

    boardWrap?.classList.toggle("has-4p-clocks", is4p && hasClock);

    const show2pClocks = !is3p && !is4p && hasClock;
    if (clock2pWhiteCol) clock2pWhiteCol.hidden = !show2pClocks;
    if (clock2pBlackCol) clock2pBlackCol.hidden = !show2pClocks;
    gameStage?.classList.toggle("clocks-2p-active", show2pClocks);

    if (flipBtn) flipBtn.hidden = is3p || is4p;
  }

  function applyResponsiveViewportSizing() {
    if (!hasDom || typeof window === "undefined") return;
    const vw = Math.min(
      window.innerWidth || 1200,
      (document.documentElement && document.documentElement.clientWidth) || 1200
    );
    const vh = window.innerHeight || 800;
    const isMobile = vw <= 820;

    if (gameStage) {
      gameStage.style.width = isMobile ? "100%" : "auto";
      gameStage.style.maxWidth = isMobile ? "100vw" : "none";
      gameStage.style.margin = "0 auto";
    }

    if (boardEl) {
      const hasClock = Boolean(getActiveTimePreset());
      const is3p = isThreePlayerMode();
      const is4p = isFourPlayerMode();
      const show2pClocks = !is3p && !is4p && hasClock;
      const show4pClocks = is4p && hasClock;
      if (matchScreen) {
        matchScreen.classList.toggle("mobile-full-board", is3p || is4p);
        matchScreen.classList.toggle("desktop-side-hud", !isMobile && (is3p || is4p));
      }
      const reservedHeight = isMobile
        ? show2pClocks
          ? 270
          : show4pClocks
            ? 226
            : is3p
              ? 224
              : 220
        : show2pClocks
          ? 246
          : show4pClocks
            ? 166
            : is3p
              ? 166
              : 162;
      // On mobile, 4P clocks sit inside the empty 3x3 corner voids and 3P clocks hug the
      // tightened hexagon viewBox, so both modes can use ~100% of the screen width.
      // On desktop, 3P/4P scores sit vertically on the left and 4P clocks sit inside the
      // empty 3x3 corner voids, letting both boards expand to fill the full screen height.
      const horizPad = isMobile
        ? is3p || is4p
          ? 4
          : 16
        : is3p
          ? 440
          : is4p
            ? 560
            : 548;
      const availH = Math.max(240, vh - reservedHeight);
      const availW = Math.max(240, vw - horizPad);
      const maxCap = is3p ? 840 : is4p ? 820 : 780;
      const dim = Math.floor(Math.max(220, Math.min(availW, availH, maxCap)));

      boardEl.style.width = `${dim}px`;
      boardEl.style.height = `${dim}px`;
      boardEl.style.minWidth = `${dim}px`;
      boardEl.style.minHeight = `${dim}px`;
      boardEl.style.maxWidth = `${dim}px`;
      boardEl.style.maxHeight = `${dim}px`;
      boardEl.style.aspectRatio = "1 / 1";
      boardEl.style.setProperty("--board-dim", `${dim}px`);
    }
  }

  function syncConfigUI() {
    if (!hasDom || !modeSelect) return;
    mode = modeSelect.value;
    fourPlayerVariant = fourPlayerVariantSelect?.value === "teams" ? "teams" : "ffa";
    const sideVal = botSideSelect?.value;
    playerSidePref = sideVal === "b" ? "b" : sideVal === "random" ? "random" : "w";
    if (playerSidePref !== "random") {
      playerSide = playerSidePref;
      botSide = playerSide === "w" ? "b" : "w";
    }

    if (fourPlayerVariantGroup) {
      fourPlayerVariantGroup.hidden = !isFourPlayerMode();
    }

    if (eloBox) eloBox.hidden = mode !== "1vbot";

    if (timeControlSelect) {
      if (mode === "1vbot") {
        timeControlSelect.value = "none";
      } else if (timeControlSelect.value === "none" && activeTimeKey && activeTimeKey !== "none") {
        timeControlSelect.value = activeTimeKey;
      }
      if (timeControlGroup) {
        timeControlGroup.hidden = true;
      }
      timeControlSelect.disabled = false;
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
        const takenByOther = roomTakenSeats.includes(val) && val !== mySeat;
        opt.textContent = takenByOther ? `${label} (taken)` : label;
        seatSelect.appendChild(opt);
      }
      if (seats.some(([v]) => v === prevSeat)) {
        seatSelect.value = prevSeat;
      }
    }

    if (netBadge) netBadge.textContent = MODE_BADGES[mode] || mode;
    if (rulesetBadge) {
      rulesetBadge.hidden = !isFourPlayerMode();
      rulesetBadge.textContent = isTeamsMode() ? "Teams" : "Free-for-All";
    }
    syncHotspotUI();
    syncCustomTimeOption();
    syncTimerGridUI();
    syncGuidingHudVisibility();
    applyResponsiveViewportSizing();
  }

  function showScreen(screenName) {
    if (!hasDom) return;
    const isMatch = screenName === "match";
    const incoming = isMatch ? matchScreen : configScreen;
    const outgoing = isMatch ? configScreen : matchScreen;

    if (screenSwitchTimers.config) {
      clearTimeout(screenSwitchTimers.config);
      screenSwitchTimers.config = null;
    }
    if (screenSwitchTimers.match) {
      clearTimeout(screenSwitchTimers.match);
      screenSwitchTimers.match = null;
    }

    if (outgoing) {
      outgoing.classList.remove("is-active");
      outgoing.hidden = true;
    }
    if (incoming) {
      incoming.hidden = false;
      incoming.classList.remove("is-active");
      if (typeof requestAnimationFrame === "function") {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            if (!incoming.hidden) incoming.classList.add("is-active");
          });
        });
      } else {
        incoming.classList.add("is-active");
      }
    }

    if (landingHeaderActions) landingHeaderActions.hidden = isMatch;
    if (matchHeaderActions) matchHeaderActions.hidden = !isMatch;
    if (matchHeaderStatus) matchHeaderStatus.hidden = !isMatch;
    if (appHeader) {
      appHeader.hidden = false;
      appHeader.classList.toggle("is-match", isMatch);
    }
    hideBackExitToast();
    lastBackPressAt = 0;
    if (isMatch) {
      syncGuidingHudVisibility();
    } else {
      stopClocks();
      clearBotTimer();
      syncTimerGridUI();
    }
    armBackNavigationGuard();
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

  function resumeClocks() {
    if (gameOver || !getActiveTimePreset() || clockIntervalId !== null) return;
    lastTickTime = Date.now();
    clockIntervalId = setInterval(stepClocks, 100);
  }

  function paintClocks() {
    if (!hasDom) return;
    const preset = getActiveTimePreset();
    if (!preset) return;

    if (isThreePlayerMode()) {
      for (const side of THREE_ORDER) {
        const timeEl = safeEl(`clockTime-${side}`);
        const edgeEl = safeEl(`edgeClock3p-${side}`);
        if (timeEl) timeEl.textContent = formatDuration(clocks[side]);
        if (edgeEl) {
          edgeEl.classList.toggle("active-clock", !gameOver && !eliminated3p[side] && turn === side);
          edgeEl.classList.toggle("eliminated", Boolean(eliminated3p[side]));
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
    boardWrap?.classList.remove("has-4p-clocks");

    for (const side of THREE_ORDER) {
      const edgeEl = safeEl(`edgeClock3p-${side}`);
      if (edgeEl) {
        edgeEl.hidden = true;
        edgeEl.classList.remove("eliminated", "active-clock");
      }
    }

    for (const side of FOUR_ORDER) {
      const el = safeEl(`cornerClock-${side}`);
      if (el) {
        el.hidden = true;
        el.classList.remove("eliminated", "active-clock");
      }
    }

    const preset = getActiveTimePreset();
    if (!preset) return;

    if (isThreePlayerMode()) {
      for (const side of THREE_ORDER) {
        clocks[side] = preset.baseMs;
        const edgeEl = safeEl(`edgeClock3p-${side}`);
        if (edgeEl) {
          edgeEl.hidden = false;
          edgeEl.classList.remove("eliminated", "active-clock");
        }
      }
    } else if (isFourPlayerMode()) {
      boardWrap?.classList.add("has-4p-clocks");
      for (const side of FOUR_ORDER) {
        clocks[side] = preset.baseMs;
        const el = safeEl(`cornerClock-${side}`);
        if (el) {
          el.hidden = false;
          el.classList.remove("eliminated", "active-clock");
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
        showGameOverPopup({
          reason: "Time Expired",
          title: `${getDisplaySideName(opponent)} Wins`,
          summary: `${getDisplaySideName(flaggedSide)} ran out of time.`,
        });
      } else {
        updateStatus("Draw by timeout with insufficient mating material.");
        showGameOverPopup({
          reason: "Draw",
          title: "Draw",
          summary: "Timeout with insufficient mating material.",
        });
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

    // 1. Standard in-sector diagonal step (preserves square color).
    if (nr >= 0 && nr < SECTOR_ROWS && nc >= 0 && nc < SECTOR_COLS) {
      results.push({ sector, row: nr, col: nc, dir: { dRow, dCol } });
      return results;
    }

    // 2. Diagonal crossing across the straight center seam (row 0 -> neighboring sector row 0).
    // Because the neighboring sector's column order runs opposite across the seam, the
    // straightest outward continuation flips dCol (-dCol) and preserves square color.
    if (nr < 0 && nc >= 0 && nc < SECTOR_COLS) {
      const crossed = crossCenterRank3p(sector, nc);
      if (crossed) {
        results.push({ ...crossed, dir: { dRow: 1, dCol: -dCol } });
      }
    }

    // 3. Central 6-square rosette vertex (0, 0):
    // Only triggered when moving diagonally INTO the center vertex from a hub square:
    //   - col 3 (DARK) moving (-1, +1) -> exits to the other 2 DARK hub squares (col 3) going (+1, -1)
    //   - col 4 (LIGHT) moving (-1, -1) -> exits to the other 2 LIGHT hub squares (col 4) going (+1, +1)
    if (row === 0 && dRow === -1) {
      if (col === 3 && dCol === 1) {
        for (const s of THREE_ORDER) {
          if (s === sector) continue;
          const ht = { sector: s, row: 0, col: 3, dir: { dRow: 1, dCol: -1 } };
          if (!results.some((r) => sameCoord3p(r, ht))) results.push(ht);
        }
      } else if (col === 4 && dCol === -1) {
        for (const s of THREE_ORDER) {
          if (s === sector) continue;
          const ht = { sector: s, row: 0, col: 4, dir: { dRow: 1, dCol: 1 } };
          if (!results.some((r) => sameCoord3p(r, ht))) results.push(ht);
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
        for (const step of getDiagonalSteps3p(sector, row, col, dr, dc)) {
          if (step && step.sector === targetSector && step.row === targetRow && step.col === targetCol) {
            return true;
          }
        }
      }
    }

    for (const { sector, row, col } of getAll3pSquares()) {
      const p = sb.get(square3pKey(sector, row, col));
      if (!canAtt(p) || p.type !== "p") continue;
      const fwd = getPawnForwardDir3p(attackerColor, sector, row);
      if (fwd.dRow === 0) continue;
      for (const capDc of [-1, 1]) {
        for (const step of getDiagonalSteps3p(sector, row, col, fwd.dRow, capDc)) {
          if (step && step.sector === targetSector && step.row === targetRow && step.col === targetCol) {
            return true;
          }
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
    // Eliminated players' pieces turn neutral and stay on the board as capturable blockers.
    const isHostile = (target) => Boolean(target && (target.neutral || target.color !== color));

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

      if (fwd.dRow !== 0) {
        const seenCapKeys = new Set();
        for (const capDc of [-1, 1]) {
          for (const capSq of getDiagonalSteps3p(sector, row, col, fwd.dRow, capDc)) {
            if (!capSq) continue;
            const capKey = square3pKey(capSq.sector, capSq.row, capSq.col);
            if (seenCapKeys.has(capKey)) continue;
            seenCapKeys.add(capKey);
            const target = sb.get(capKey);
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
      const seenKingKeys = new Set();
      for (const [dr, dc] of [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ]) {
        const step = getOrthogonalSteps3p(sector, row, col, dr, dc)[0];
        if (!step) continue;
        const stepKey = square3pKey(step.sector, step.row, step.col);
        if (seenKingKeys.has(stepKey)) continue;
        seenKingKeys.add(stepKey);
        const target = sb.get(stepKey);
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
        for (const step of getDiagonalSteps3p(sector, row, col, dr, dc)) {
          if (!step) continue;
          const stepKey = square3pKey(step.sector, step.row, step.col);
          if (seenKingKeys.has(stepKey)) continue;
          seenKingKeys.add(stepKey);
          const target = sb.get(stepKey);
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
    showGameOverPopup({
      reason: "Checkmate",
      title: `${getDisplaySideName(winner)} Wins`,
      summary: lastEndSummary,
    });
  }

  function conclude3pLastPlayerWin(winner, loser = null, reason = "last player standing") {
    gameOver = true;
    stopClocks();
    lastEndReason3p = reason;
    winnerSide = winner;

    const scores = { gold: 0, azure: 0, crimson: 0 };
    if (winner) scores[winner] = THREE_PLAYER_SCORING.checkmateWinner;
    const eliminatedNonWinners = eliminationOrder3p.filter((s) => s !== winner);
    for (const side of THREE_ORDER) {
      if (side !== winner) {
        if (eliminatedNonWinners.length >= 2) {
          scores[side] =
            side === eliminatedNonWinners[0]
              ? THREE_PLAYER_SCORING.checkmateLoser
              : THREE_PLAYER_SCORING.checkmateThird;
        } else {
          scores[side] =
            side === loser
              ? THREE_PLAYER_SCORING.checkmateLoser
              : THREE_PLAYER_SCORING.checkmateThird;
        }
      }
    }
    finalScores3p = scores;
    lastEndSummary = format3pStandingsSummary(reason);
    updateStatus(`${getDisplaySideName(winner)} wins (${reason})!`);

    if (hasDom && standingsBanner) {
      standingsBanner.textContent = lastEndSummary;
      standingsBanner.hidden = false;
    }
    showGameOverPopup({
      reason: reason.charAt(0).toUpperCase() + reason.slice(1),
      title: `${getDisplaySideName(winner)} Wins`,
      summary: lastEndSummary,
    });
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
    updateStatus(`Three-Player Draw (${reason}) — ${THREE_PLAYER_SCORING.drawEach} pts each.`);

    if (hasDom && standingsBanner) {
      standingsBanner.textContent = lastEndSummary;
      standingsBanner.hidden = false;
    }
    showGameOverPopup({
      reason: "Draw",
      title: "Draw",
      summary: lastEndSummary,
    });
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

    if (!isWifiMode()) pushUndoSnapshot();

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
    if (skipNextMoveAnim) {
      pendingMoveAnim = null;
      skipNextMoveAnim = false;
    } else {
      pendingMoveAnim = { from: { ...move.from }, to: { ...move.to }, is3p: true };
    }
    selected = null;
    legalMovesForSelected = [];

    const capTag = captured ? `x${captured.type.toUpperCase()}` : "";
    const epTag = move.enPassant ? " e.p." : "";
    const promoTag = move.promotion ? `=${validPromo.toUpperCase()}` : "";
    const castleTag = move.castle === "k" ? " O-O" : move.castle === "q" ? " O-O-O" : "";
    const moveText = `#${moveHistory.length + 1} ${getDisplaySideName(actor)} ${movingPiece.type.toUpperCase()} ${formatCoord3p(move.from)}→${formatCoord3p(move.to)}${capTag}${epTag}${promoTag}${castleTag}`;
    const shortText =
      move.castle === "k"
        ? "O-O"
        : move.castle === "q"
          ? "O-O-O"
          : `${PIECE_GLYPHS[movingPiece.type] || ""}${captured ? "x" : ""}${formatCoord3p(move.to)}${promoTag}`;
    moveHistory.push(moveText);
    moveRecords.push({ side: actor, pieceType: movingPiece.type, text: moveText, shortText });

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
      const newlyCheckmated = [];
      let guard = 0;

      while (guard < 6) {
        const currentActive = getActivePlayers3p();
        if (currentActive.length <= 1) {
          const lastWinner = currentActive[0] || actor;
          const lastLoser = newlyCheckmated[newlyCheckmated.length - 1] || null;
          conclude3pLastPlayerWin(lastWinner, lastLoser, "last player standing");
          playSound("checkmate");
          break;
        }

        const canMove = getAllLegalMoves3pForSide(candidate, sectorBoard).length > 0;
        const checkers = getCheckingOpponents3p(sectorBoard, candidate);

        if (!canMove && checkers.length > 0) {
          eliminatePlayer3p(candidate, "checkmated");
          newlyCheckmated.push(candidate);
          moveHistory.push(`${getDisplaySideName(candidate)} eliminated (checkmated)`);
          const afterElim = getActivePlayers3p();
          if (afterElim.length <= 1) {
            conclude3pLastPlayerWin(afterElim[0] || actor, candidate, "last player standing");
            playSound("checkmate");
            break;
          }
          const nextCand = nextActiveSide3p(candidate);
          if (nextCand === candidate) break;
          candidate = nextCand;
          guard += 1;
          continue;
        }

        if (!canMove && checkers.length === 0) {
          if (currentActive.length <= 2) {
            conclude3pDraw("stalemate in two-player endgame");
            playSound("move");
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

      if (!gameOver) {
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
            const notes = [];
            if (newlyCheckmated.length > 0) {
              notes.push(`${newlyCheckmated.map((s) => getDisplaySideName(s)).join(", ")} checkmated`);
            }
            if (skippedStalemated.length > 0) {
              notes.push(`${skippedStalemated.map((s) => getDisplaySideName(s)).join(", ")} stalemated — turn skipped`);
            }
            const suffix = notes.length > 0 ? ` (${notes.join("; ")})` : "";
            updateStatus(
              nowChecked
                ? `${getDisplaySideName(turn)} is in check${suffix}`
                : `${getDisplaySideName(turn)} to move${suffix}`
            );
            if (newlyCheckmated.length > 0) playSound("checkmate");
            else if (nowChecked) playSound("check");
            else if (captured) playSound("capture");
            else if (move.castle) playSound("castle");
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
    clearAllDisconnectGrace();
    selected = null;
    legalMovesForSelected = [];
    lastMove = null;
    moveHistory = [];
    moveRecords = [];
    undoStack = [];
    redoStack = [];
    gameOver = false;
    winnerSide = null;
    pendingPromotion = null;
    pendingMoveAnim = null;
    skipNextMoveAnim = false;
    cancelActiveDrag();
    lastEndSummary = null;
    if (hasDom) {
      hideGameOverPopup();
      if (promoModal) {
        promoModal.classList.remove("is-open");
        promoModal.hidden = true;
      }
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
        if (playerSidePref === "random") {
          playerSide = Math.random() < 0.5 ? "w" : "b";
        } else {
          playerSide = playerSidePref === "b" ? "b" : "w";
        }
        botSide = playerSide === "w" ? "b" : "w";
        rotated = playerSide === "b";
      } else if (isWifiMode()) {
        rotated = false;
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
      scheduleBotMove(true);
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
    if (!eliminated4p[piece.color]) return false;
    return !(piece.type === "k" && autoKing4p[piece.color]);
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
      const isDrawNote = /^draw/i.test(note || "");
      const ranked = [...FOUR_ORDER].sort((a, b) => {
        if (!isDrawNote && winnerSide) {
          if (a === winnerSide) return -1;
          if (b === winnerSide) return 1;
        }
        return (scores4p[b] || 0) - (scores4p[a] || 0);
      });
      const lines = ranked.map((s, i) => {
        const stateTag =
          !isDrawNote && winnerSide === s
            ? "winner"
            : eliminated4p[s]
              ? eliminationReason4p[s] || "eliminated"
              : "active";
        return `#${i + 1} ${getDisplaySideName(s)}: ${scores4p[s] || 0} pts (${stateTag})`;
      });
      lastEndSummary = note ? `${note} — ${lines.join(" | ")}` : lines.join(" | ");
    }

    if (hasDom && standingsBanner) {
      standingsBanner.textContent = lastEndSummary;
      standingsBanner.hidden = false;
    }

    const isDraw = /^draw/i.test(note || "");
    const title = isDraw
      ? "Draw"
      : isTeamsMode() && winnerSide
        ? `${TEAM_NAMES[TEAMS_4P[winnerSide]]} Win`
        : winnerSide
          ? `${getDisplaySideName(winnerSide)} Wins`
          : "Match Complete";
    showGameOverPopup({
      reason: note || (isDraw ? "Draw" : "Match Complete"),
      title,
      summary: lastEndSummary,
    });
  }

  function concludeFfaGameByThreeEliminations() {
    if (gameOver) return true;
    if (!isFfaMode()) return false;
    const remaining = FOUR_ORDER.filter((s) => !eliminated4p[s]);
    if (remaining.length <= 1) {
      gameOver = true;
      stopClocks();
      const lastPlayer = remaining[0] || null;
      winnerSide = lastPlayer;

      if (lastPlayer) {
        updateStatus(`${getDisplaySideName(lastPlayer)} wins — last player standing!`);
      } else {
        updateStatus("FFA Complete!");
      }

      buildFinalStandings4p("Last player standing");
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

    eliminatePlayer4p(side, "resigned", { keepKingActive: false });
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

    eliminatePlayer4p(flaggedSide, "timed out", { keepKingActive: false });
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
    if (!isWifiMode()) pushUndoSnapshot();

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
    if (skipNextMoveAnim) {
      pendingMoveAnim = null;
      skipNextMoveAnim = false;
    } else {
      pendingMoveAnim = { from: { ...move.from }, to: { ...move.to }, is3p: false };
    }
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
    const moveText = `#${moveNum} ${sideLabel} ${movingPiece.type.toUpperCase()} ${formatSquareCoord(move.from.r, move.from.c)}→${formatSquareCoord(move.to.r, move.to.c)}${capTag}${epTag}${promoTag}${castleTag}`;
    const shortText =
      move.castle === "k"
        ? "O-O"
        : move.castle === "q"
          ? "O-O-O"
          : `${PIECE_GLYPHS[movingPiece.type] || ""}${capturedPiece ? "x" : ""}${formatSquareCoord(move.to.r, move.to.c)}${promoTag}`;
    moveHistory.push(moveText);
    moveRecords.push({ side: actor, pieceType: movingPiece.type, text: moveText, shortText });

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
          showGameOverPopup({
            reason: "Checkmate",
            title: `${getDisplaySideName(actor)} Wins`,
            summary: `${getDisplaySideName(nextSide)} has no legal moves.`,
          });
        } else {
          updateStatus("Draw by stalemate.");
          playSound("move");
          showGameOverPopup({
            reason: "Stalemate",
            title: "Draw",
            summary: `${getDisplaySideName(nextSide)} has no legal moves.`,
          });
        }
      } else if (hasInsufficientMaterial2p("w") && hasInsufficientMaterial2p("b")) {
        gameOver = true;
        stopClocks();
        updateStatus("Draw by insufficient material.");
        playSound("move");
        showGameOverPopup({
          reason: "Draw",
          title: "Draw",
          summary: "Insufficient mating material.",
        });
      } else if (repCount >= 5) {
        gameOver = true;
        stopClocks();
        updateStatus("Draw by fivefold repetition.");
        playSound("move");
        showGameOverPopup({
          reason: "Draw",
          title: "Draw",
          summary: "Fivefold repetition.",
        });
      } else if (halfmoveClock >= 150) {
        gameOver = true;
        stopClocks();
        updateStatus("Draw by 75-move rule.");
        playSound("move");
        showGameOverPopup({
          reason: "Draw",
          title: "Draw",
          summary: "75-move rule reached.",
        });
      } else {
        updateStatus(
          inCheck ? `${getDisplaySideName(nextSide)} is in check` : `${getDisplaySideName(nextSide)} to move`
        );
        if (inCheck) {
          playSound("check");
        } else if (capturedPiece) {
          playSound("capture");
        } else if (move.castle) {
          playSound("castle");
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
              const candKingPos = findKing(board, candidate);
              const checkingSides = candKingPos
                ? getActiveAttackersForKing(candidate).filter((att) =>
                    isSquareAttacked(board, candKingPos.r, candKingPos.c, att)
                  )
                : [];
              if (isTeamsMode()) {
                if (inCheckCandidate) {
                  const winningTeam = TEAMS_4P[candidate] === "RY" ? "BG" : "RY";
                  eliminatePlayer4p(candidate, "checkmated", { keepKingActive: false });
                  gameOver = true;
                  stopClocks();
                  winnerSide =
                    (checkingSides.find((s) => TEAMS_4P[s] === winningTeam)) ||
                    FOUR_ORDER.find((s) => TEAMS_4P[s] === winningTeam) ||
                    actor;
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
                  const creditSides = checkingSides.includes(actor)
                    ? [actor]
                    : checkingSides.length > 0
                      ? checkingSides
                      : [actor];
                  const baseShare = Math.floor(FFA_SCORING.checkmateBonus / creditSides.length);
                  let remainder = FFA_SCORING.checkmateBonus - baseShare * creditSides.length;
                  const creditNotes = [];
                  for (const cs of creditSides) {
                    const pts = baseShare + (remainder > 0 ? 1 : 0);
                    if (remainder > 0) remainder -= 1;
                    scores4p[cs] = (scores4p[cs] || 0) + pts;
                    creditNotes.push(`+${pts} ${getDisplaySideName(cs)}`);
                  }
                  eliminatePlayer4p(candidate, `checkmated; ${creditNotes.join(", ")}`, {
                    keepKingActive: false,
                  });
                } else {
                  if (candidate === actor) {
                    scores4p[actor] = (scores4p[actor] || 0) + FFA_SCORING.selfStalemateBonus;
                  } else {
                    for (const s of FOUR_ORDER) {
                      if (s !== candidate && !eliminated4p[s]) {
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
              nowInCheck ? `${getDisplaySideName(turn)} is in check` : `${getDisplaySideName(turn)} to move`
            );
            if (nowInCheck) {
              playSound("check");
            } else if (capturedPiece) {
              playSound("capture");
            } else if (move.castle) {
              playSound("castle");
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
      scheduleBotMove(false);
    }
  }

  // =========================================================================
  // Strong Self-Contained Chess Engine (PeSTO + Iterative-Deepening Alpha-Beta
  // + Quiescence + Transposition Table + Null-Move Pruning + Opening Book)
  // Zero external dependencies; runs 100% offline inside WebView & browsers.
  // =========================================================================
  const ENG_PHASE_INC = [0, 0, 1, 1, 2, 4, 0];
  const ENG_MG_VAL = [0, 82, 337, 365, 477, 1025, 0];
  const ENG_EG_VAL = [0, 94, 281, 297, 512, 936, 0];
  const ENG_MVV_VAL = [0, 100, 320, 330, 500, 950, 20000];
  const ENG_MATE = 30000;

  // PeSTO piece-square tables from White's perspective (index 0 = a8, 63 = h1)
  const ENG_MG_PST = [
    null,
    [
        0,   0,   0,   0,   0,   0,   0,   0,
       98, 134,  61,  95,  68, 126,  34, -11,
       -6,   7,  26,  31,  65,  56,  25, -20,
      -14,  13,   6,  21,  23,  12,  17, -23,
      -27,  -2,  -5,  12,  17,   6,  10, -25,
      -26,  -4,  -4, -10,   3,   3,  33, -12,
      -35,  -1, -20, -23, -15,  24,  38, -22,
        0,   0,   0,   0,   0,   0,   0,   0,
    ],
    [
      -167, -89, -34, -49,  61, -97, -15,-107,
       -73, -41,  72,  36,  23,  62,   7, -17,
       -47,  60,  37,  65,  84, 129,  73,  44,
        -9,  17,  19,  53,  37,  69,  18,  22,
       -13,   4,  16,  13,  28,  19,  21,  -8,
       -23,  -9,  12,  10,  19,  17,  25, -16,
       -29, -53, -12,  -3,  -1,  18, -14, -19,
      -105, -21, -58, -33, -17, -28, -19, -23,
    ],
    [
      -29,   4, -82, -37, -25, -42,   7,  -8,
      -26,  16, -18, -13,  30,  59,  18, -47,
      -16,  37,  43,  40,  35,  50,  37,  -2,
       -4,   5,  19,  50,  37,  37,   7,  -2,
       -6,  13,  13,  26,  34,  12,  10,   4,
        0,  15,  15,  15,  14,  27,  18,  10,
        4,  15,  16,   0,   7,  21,  33,   1,
      -33,  -3, -14, -21, -13, -12, -39, -21,
    ],
    [
       32,  42,  32,  51,  63,   9,  31,  43,
       27,  32,  58,  62,  80,  67,  26,  44,
       -5,  19,  26,  36,  17,  45,  61,  16,
      -24, -11,   7,  26,  24,  35,  -8, -20,
      -36, -26, -12,  -1,   9,  -7,   6, -23,
      -45, -25, -16, -17,   3,   0,  -5, -33,
      -44, -16, -20,  -9,  -1,  11,  -6, -71,
      -19, -13,   1,  17,  16,   7, -37, -26,
    ],
    [
      -28,   0,  29,  12,  59,  44,  43,  45,
      -24, -39,  -5,   1, -16,  57,  28,  54,
      -13, -17,   7,   8,  29,  56,  47,  57,
      -27, -27, -16, -16,  -1,  17,  -2,   1,
       -9, -26,  -9, -10,  -2,  -4,   3,  -3,
      -14,   2, -11,  -2,  -5,   2,  14,   5,
      -35,  -8,  11,   2,   8,  15,  -3,   1,
       -1, -18,  -9,  10, -15, -25, -31, -50,
    ],
    [
      -65,  23,  16, -15, -56, -34,   2,  13,
       29,  -1, -20,  -7,  -8,  -4, -38, -29,
       -9,  24,   2, -16, -20,   6,  22, -22,
      -17, -20, -12, -27, -30, -25, -14, -36,
      -49,  -1, -27, -39, -46, -44, -33, -51,
      -14, -14, -22, -46, -44, -30, -15, -27,
        1,   7,  -8, -64, -43, -16,   9,   8,
      -15,  36,  12, -54,   8, -28,  24,  14,
    ],
  ];

  const ENG_EG_PST = [
    null,
    [
        0,   0,   0,   0,   0,   0,   0,   0,
      178, 173, 158, 134, 147, 132, 165, 187,
       94, 100,  85,  67,  56,  53,  82,  84,
       32,  24,  13,   5,  -2,   4,  17,  17,
       13,   9,  -3,  -7,  -7,  -8,   3,  -1,
        4,   7,  -6,   1,   0,  -5,  -1,  -8,
       13,   8,   8,  10,  13,   0,   2,  -7,
        0,   0,   0,   0,   0,   0,   0,   0,
    ],
    [
      -58, -38, -13, -28, -31, -27, -63, -99,
      -25,  -8, -25,  -2,  -9, -25, -24, -52,
      -24, -20,  10,   9,  -1,  -9, -19, -41,
      -17,   3,  22,  22,  22,  11,   8, -18,
      -18,  -6,  16,  25,  16,  17,   4, -18,
      -23,  -3,  -1,  15,  10,  -3, -20, -22,
      -42, -20, -10,  -5,  -2, -20, -23, -44,
      -29, -51, -23, -15, -22, -18, -50, -64,
    ],
    [
      -14, -21, -11,  -8,  -7,  -9, -17, -24,
       -8,  -4,   7, -12,  -3, -13,  -4, -14,
        2,  -8,   0,  -1,  -2,   6,   0,   4,
       -3,   9,  12,   9,  14,  10,   3,   2,
       -6,   3,  13,  19,   7,  10,  -3,  -9,
      -12,  -3,   8,  10,  13,   3,  -7, -15,
      -14, -18,  -7,  -1,   4,  -9, -15, -27,
      -23,  -9, -23,  -5,  -9, -16,  -5, -17,
    ],
    [
       13,  10,  18,  15,  12,  12,   8,   5,
       11,  13,  13,  11,  -3,   3,   8,   3,
        7,   7,   7,   5,   4,  -3,  -5,  -3,
        4,   3,  13,   1,   2,   1,  -1,   2,
        3,   5,   8,   4,  -5,  -6,  -8, -11,
       -4,   0,  -5,  -1,  -7, -12,  -8, -16,
       -6,  -6,   0,   2,  -9,  -9, -11,  -3,
       -9,   2,   3,  -1,  -5, -13,   4, -20,
    ],
    [
       -9,  22,  22,  27,  27,  19,  10,  20,
      -17,  20,  32,  41,  58,  25,  30,   0,
      -20,   6,   9,  49,  47,  35,  19,   9,
        3,  22,  24,  45,  57,  40,  57,  36,
      -18,  28,  19,  47,  31,  34,  39,  23,
      -16, -27,  15,   6,   9,  17,  10,   5,
      -22, -23, -30, -16, -16, -23, -36, -32,
      -33, -28, -22, -43,  -5, -32, -20, -41,
    ],
    [
      -74, -35, -18, -18, -11,  15,   4, -17,
      -12,  17,  14,  17,  17,  38,  23,  11,
       10,  17,  23,  15,  20,  45,  44,  13,
       -8,  22,  24,  27,  26,  33,  26,   3,
      -18,  -4,  21,  24,  27,  23,   9, -11,
      -19,  -3,  11,  21,  23,  16,   7,  -9,
      -27, -11,   4,  13,  14,   4,  -5, -17,
      -53, -34, -21, -11, -28, -14, -24, -43,
    ],
  ];

  // Compact opening book (UCI space-separated move lines -> next candidate moves)
  const ENG_OPENING_BOOK = {
    "": ["e2e4", "d2d4", "c2c4", "g1f3"],
    "e2e4": ["e7e5", "c7c5", "e7e6", "c7c6"],
    "d2d4": ["d7d5", "g8f6", "e7e6"],
    "c2c4": ["e7e5", "g8f6", "c7c5"],
    "g1f3": ["d7d5", "g8f6", "c7c5"],
    "e2e4 e7e5": ["g1f3", "f1c4"],
    "e2e4 e7e5 g1f3": ["b8c6", "g8f6"],
    "e2e4 e7e5 g1f3 b8c6": ["f1b5", "f1c4", "d2d4"],
    "e2e4 e7e5 g1f3 b8c6 f1b5": ["a7a6", "g8f6"],
    "e2e4 e7e5 g1f3 b8c6 f1b5 a7a6": ["b5a4"],
    "e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5a4": ["g8f6"],
    "e2e4 e7e5 g1f3 b8c6 f1c4": ["f8c5", "g8f6"],
    "e2e4 e7e5 g1f3 b8c6 f1c4 f8c5": ["c2c3", "d2d3", "b1c3"],
    "e2e4 e7e5 g1f3 b8c6 f1c4 g8f6": ["d2d3", "b1c3"],
    "e2e4 e7e5 g1f3 g8f6": ["f3e5", "b1c3", "d2d4"],
    "e2e4 c7c5": ["g1f3", "b1c3"],
    "e2e4 c7c5 g1f3": ["d7d6", "b8c6", "e7e6"],
    "e2e4 c7c5 g1f3 d7d6": ["d2d4", "f1b5"],
    "e2e4 c7c5 g1f3 d7d6 d2d4": ["c5d4"],
    "e2e4 c7c5 g1f3 d7d6 d2d4 c5d4": ["f3d4"],
    "e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4": ["g8f6"],
    "e2e4 c7c5 g1f3 b8c6": ["d2d4", "f1b5"],
    "e2e4 e7e6": ["d2d4"],
    "e2e4 e7e6 d2d4": ["d7d5"],
    "e2e4 e7e6 d2d4 d7d5": ["b1c3", "b1d2", "e4e5"],
    "e2e4 c7c6": ["d2d4"],
    "e2e4 c7c6 d2d4": ["d7d5"],
    "e2e4 c7c6 d2d4 d7d5": ["b1c3", "b1d2", "e4e5"],
    "d2d4 d7d5": ["c2c4", "g1f3"],
    "d2d4 d7d5 c2c4": ["e7e6", "c7c6", "d5c4"],
    "d2d4 d7d5 c2c4 e7e6": ["b1c3", "g1f3"],
    "d2d4 d7d5 c2c4 c7c6": ["g1f3", "b1c3"],
    "d2d4 d7d5 g1f3": ["g8f6", "e7e6"],
    "d2d4 d7d5 g1f3 g8f6": ["c2c4", "c1f4"],
    "d2d4 g8f6": ["c2c4", "g1f3"],
    "d2d4 g8f6 c2c4": ["e7e6", "g7g6"],
    "d2d4 g8f6 c2c4 e7e6": ["b1c3", "g1f3"],
    "d2d4 g8f6 c2c4 g7g6": ["b1c3"],
    "d2d4 g8f6 c2c4 g7g6 b1c3": ["f8g7", "d7d5"],
  };

  // Deterministic Zobrist keys (dual 32-bit for low collision rate without BigInt)
  let engZobrist = null;
  function initEngZobrist() {
    if (engZobrist) return engZobrist;
    let seed = 0x9e3779b9;
    const next = () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return (t ^ (t >>> 14)) >>> 0;
    };
    const mk = (n) => {
      const a = new Int32Array(n);
      for (let i = 0; i < n; i++) a[i] = next() | 0;
      return a;
    };
    engZobrist = {
      p1: mk(13 * 64),
      p2: mk(13 * 64),
      c1: mk(16),
      c2: mk(16),
      e1: mk(65),
      e2: mk(65),
      s1: next() | 0,
      s2: next() | 0,
    };
    return engZobrist;
  }

  const ENG_TT_SIZE = 1 << 16;
  const ENG_TT_MASK = ENG_TT_SIZE - 1;
  const engTTK1 = new Int32Array(ENG_TT_SIZE);
  const engTTK2 = new Int32Array(ENG_TT_SIZE);
  const engTTScore = new Int32Array(ENG_TT_SIZE);
  const engTTMove = new Int32Array(ENG_TT_SIZE);
  const engTTDepth = new Int8Array(ENG_TT_SIZE);
  const engTTFlag = new Int8Array(ENG_TT_SIZE); // 0=empty, 1=exact, 2=lower, 3=upper

  const ENG_KNIGHT_D = [
    [-2, -1], [-2, 1], [-1, -2], [-1, 2],
    [1, -2], [1, 2], [2, -1], [2, 1],
  ];
  const ENG_BISHOP_D = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  const ENG_ROOK_D = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const ENG_KING_D = [
    [-1, -1], [-1, 0], [-1, 1], [0, -1],
    [0, 1], [1, -1], [1, 0], [1, 1],
  ];

  // Move bit layout: from(0..5) | to(6..11) | flag(12..15) | promo(16..18)
  // flags: 0=normal, 1=ep, 2=castle, 3=promo
  const encMove = (from, to, flag = 0, promo = 0) =>
    (from & 63) | ((to & 63) << 6) | ((flag & 15) << 12) | ((promo & 7) << 16);

  function engCreateState(b, sideStr, castleObj, epObj) {
    const z = initEngZobrist();
    const sq = new Int8Array(64);
    const typeMap = { p: 1, n: 2, b: 3, r: 4, q: 5, k: 6 };
    let wk = -1;
    let bk = -1;
    let h1 = 0;
    let h2 = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = b[r]?.[c];
        if (!piece) continue;
        const t = typeMap[piece.type] || 0;
        const v = piece.color === "w" ? t : -t;
        const i = r * 8 + c;
        sq[i] = v;
        if (v === 6) wk = i;
        else if (v === -6) bk = i;
        const idx = (v + 6) * 64 + i;
        h1 ^= z.p1[idx];
        h2 ^= z.p2[idx];
      }
    }
    let castle = 0;
    if (castleObj?.w?.k) castle |= 1;
    if (castleObj?.w?.q) castle |= 2;
    if (castleObj?.b?.k) castle |= 4;
    if (castleObj?.b?.q) castle |= 8;
    const ep = epObj && epObj.r >= 0 && epObj.r < 8 && epObj.c >= 0 && epObj.c < 8
      ? epObj.r * 8 + epObj.c
      : -1;
    const side = sideStr === "w" ? 1 : -1;
    h1 ^= z.c1[castle] ^ z.e1[ep < 0 ? 64 : ep];
    h2 ^= z.c2[castle] ^ z.e2[ep < 0 ? 64 : ep];
    if (side === -1) {
      h1 ^= z.s1;
      h2 ^= z.s2;
    }
    return { sq, side, castle, ep, wk, bk, h1: h1 | 0, h2: h2 | 0, z };
  }

  function engIsAttacked(st, idx, bySide) {
    const sq = st.sq;
    const r = idx >> 3;
    const c = idx & 7;

    // Pawns
    const pr = bySide === 1 ? r + 1 : r - 1;
    if (pr >= 0 && pr < 8) {
      const pVal = bySide;
      if (c > 0 && sq[pr * 8 + c - 1] === pVal) return true;
      if (c < 7 && sq[pr * 8 + c + 1] === pVal) return true;
    }

    // Knights
    const nVal = bySide * 2;
    for (let i = 0; i < 8; i++) {
      const nr = r + ENG_KNIGHT_D[i][0];
      const nc = c + ENG_KNIGHT_D[i][1];
      if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && sq[nr * 8 + nc] === nVal) {
        return true;
      }
    }

    // King
    const kVal = bySide * 6;
    for (let i = 0; i < 8; i++) {
      const kr = r + ENG_KING_D[i][0];
      const kc = c + ENG_KING_D[i][1];
      if (kr >= 0 && kr < 8 && kc >= 0 && kc < 8 && sq[kr * 8 + kc] === kVal) {
        return true;
      }
    }

    // Bishops / Queens
    const bVal = bySide * 3;
    const qVal = bySide * 5;
    for (let i = 0; i < 4; i++) {
      const dr = ENG_BISHOP_D[i][0];
      const dc = ENG_BISHOP_D[i][1];
      let rr = r + dr;
      let cc = c + dc;
      while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) {
        const v = sq[rr * 8 + cc];
        if (v !== 0) {
          if (v === bVal || v === qVal) return true;
          break;
        }
        rr += dr;
        cc += dc;
      }
    }

    // Rooks / Queens
    const rVal = bySide * 4;
    for (let i = 0; i < 4; i++) {
      const dr = ENG_ROOK_D[i][0];
      const dc = ENG_ROOK_D[i][1];
      let rr = r + dr;
      let cc = c + dc;
      while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) {
        const v = sq[rr * 8 + cc];
        if (v !== 0) {
          if (v === rVal || v === qVal) return true;
          break;
        }
        rr += dr;
        cc += dc;
      }
    }

    return false;
  }

  function engInCheck(st, side) {
    const kIdx = side === 1 ? st.wk : st.bk;
    if (kIdx < 0) return false;
    return engIsAttacked(st, kIdx, -side);
  }

  function engGenMoves(st, out, capturesOnly) {
    let count = 0;
    const sq = st.sq;
    const side = st.side;
    const dir = side === 1 ? -1 : 1;
    const startRank = side === 1 ? 6 : 1;
    const promoRank = side === 1 ? 0 : 7;

    for (let i = 0; i < 64; i++) {
      const p = sq[i];
      if (p === 0 || (p > 0 ? 1 : -1) !== side) continue;
      const t = p > 0 ? p : -p;
      const r = i >> 3;
      const c = i & 7;

      if (t === 1) {
        const nr = r + dir;
        if (nr >= 0 && nr < 8) {
          // Push
          const fwd = nr * 8 + c;
          if (sq[fwd] === 0) {
            if (nr === promoRank) {
              out[count++] = encMove(i, fwd, 3, 5);
              if (!capturesOnly) {
                out[count++] = encMove(i, fwd, 3, 4);
                out[count++] = encMove(i, fwd, 3, 3);
                out[count++] = encMove(i, fwd, 3, 2);
              }
            } else if (!capturesOnly) {
              out[count++] = encMove(i, fwd, 0, 0);
              if (r === startRank) {
                const fwd2 = (r + dir * 2) * 8 + c;
                if (sq[fwd2] === 0) out[count++] = encMove(i, fwd2, 0, 0);
              }
            }
          }
          // Captures
          for (const dc of [-1, 1]) {
            const nc = c + dc;
            if (nc < 0 || nc > 7) continue;
            const to = nr * 8 + nc;
            const target = sq[to];
            if (target !== 0 && (target > 0 ? 1 : -1) === -side) {
              if (nr === promoRank) {
                out[count++] = encMove(i, to, 3, 5);
                if (!capturesOnly) {
                  out[count++] = encMove(i, to, 3, 2);
                }
              } else {
                out[count++] = encMove(i, to, 0, 0);
              }
            } else if (to === st.ep) {
              out[count++] = encMove(i, to, 1, 0);
            }
          }
        }
      } else if (t === 2) {
        for (let k = 0; k < 8; k++) {
          const nr = r + ENG_KNIGHT_D[k][0];
          const nc = c + ENG_KNIGHT_D[k][1];
          if (nr < 0 || nr > 7 || nc < 0 || nc > 7) continue;
          const to = nr * 8 + nc;
          const target = sq[to];
          if (target === 0) {
            if (!capturesOnly) out[count++] = encMove(i, to, 0, 0);
          } else if ((target > 0 ? 1 : -1) === -side) {
            out[count++] = encMove(i, to, 0, 0);
          }
        }
      } else if (t === 3 || t === 4 || t === 5) {
        const dirs = t === 3 ? ENG_BISHOP_D : t === 4 ? ENG_ROOK_D : ENG_KING_D;
        for (let k = 0; k < dirs.length; k++) {
          const dr = dirs[k][0];
          const dc = dirs[k][1];
          let nr = r + dr;
          let nc = c + dc;
          while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
            const to = nr * 8 + nc;
            const target = sq[to];
            if (target === 0) {
              if (!capturesOnly) out[count++] = encMove(i, to, 0, 0);
            } else {
              if ((target > 0 ? 1 : -1) === -side) out[count++] = encMove(i, to, 0, 0);
              break;
            }
            nr += dr;
            nc += dc;
          }
        }
      } else if (t === 6) {
        for (let k = 0; k < 8; k++) {
          const nr = r + ENG_KING_D[k][0];
          const nc = c + ENG_KING_D[k][1];
          if (nr < 0 || nr > 7 || nc < 0 || nc > 7) continue;
          const to = nr * 8 + nc;
          const target = sq[to];
          if (target === 0) {
            if (!capturesOnly) out[count++] = encMove(i, to, 0, 0);
          } else if ((target > 0 ? 1 : -1) === -side) {
            out[count++] = encMove(i, to, 0, 0);
          }
        }
        // Castling
        if (!capturesOnly) {
          if (side === 1 && i === 60) {
            if (
              (st.castle & 1) &&
              sq[61] === 0 && sq[62] === 0 && sq[63] === 4 &&
              !engIsAttacked(st, 60, -1) &&
              !engIsAttacked(st, 61, -1) &&
              !engIsAttacked(st, 62, -1)
            ) {
              out[count++] = encMove(60, 62, 2, 0);
            }
            if (
              (st.castle & 2) &&
              sq[59] === 0 && sq[58] === 0 && sq[57] === 0 && sq[56] === 4 &&
              !engIsAttacked(st, 60, -1) &&
              !engIsAttacked(st, 59, -1) &&
              !engIsAttacked(st, 58, -1)
            ) {
              out[count++] = encMove(60, 58, 2, 0);
            }
          } else if (side === -1 && i === 4) {
            if (
              (st.castle & 4) &&
              sq[5] === 0 && sq[6] === 0 && sq[7] === -4 &&
              !engIsAttacked(st, 4, 1) &&
              !engIsAttacked(st, 5, 1) &&
              !engIsAttacked(st, 6, 1)
            ) {
              out[count++] = encMove(4, 6, 2, 0);
            }
            if (
              (st.castle & 8) &&
              sq[3] === 0 && sq[2] === 0 && sq[1] === 0 && sq[0] === -4 &&
              !engIsAttacked(st, 4, 1) &&
              !engIsAttacked(st, 3, 1) &&
              !engIsAttacked(st, 2, 1)
            ) {
              out[count++] = encMove(4, 2, 2, 0);
            }
          }
        }
      }
    }
    return count;
  }

  function engMakeMove(st, mv) {
    const z = st.z;
    const sq = st.sq;
    const from = mv & 63;
    const to = (mv >> 6) & 63;
    const flag = (mv >> 12) & 15;
    const promo = (mv >> 16) & 7;
    const piece = sq[from];
    const cap = sq[to];
    const prevCastle = st.castle;
    const prevEp = st.ep;
    const prevH1 = st.h1;
    const prevH2 = st.h2;
    const prevWk = st.wk;
    const prevBk = st.bk;
    let epCapIdx = -1;
    let epCapPiece = 0;

    // Remove old castle/ep/side from hash
    let h1 = st.h1 ^ z.c1[prevCastle] ^ z.e1[prevEp < 0 ? 64 : prevEp] ^ z.s1;
    let h2 = st.h2 ^ z.c2[prevCastle] ^ z.e2[prevEp < 0 ? 64 : prevEp] ^ z.s2;

    const fromIdx = (piece + 6) * 64 + from;
    h1 ^= z.p1[fromIdx];
    h2 ^= z.p2[fromIdx];
    sq[from] = 0;

    if (cap !== 0) {
      const capIdx = (cap + 6) * 64 + to;
      h1 ^= z.p1[capIdx];
      h2 ^= z.p2[capIdx];
    }

    if (flag === 1) {
      epCapIdx = st.side === 1 ? to + 8 : to - 8;
      epCapPiece = sq[epCapIdx];
      sq[epCapIdx] = 0;
      const eIdx = (epCapPiece + 6) * 64 + epCapIdx;
      h1 ^= z.p1[eIdx];
      h2 ^= z.p2[eIdx];
    }

    const placed = flag === 3 ? st.side * promo : piece;
    sq[to] = placed;
    const toIdx = (placed + 6) * 64 + to;
    h1 ^= z.p1[toIdx];
    h2 ^= z.p2[toIdx];

    if (piece === 6) st.wk = to;
    else if (piece === -6) st.bk = to;

    // Castling rook move
    if (flag === 2) {
      let rf = -1;
      let rt = -1;
      if (to === 62) { rf = 63; rt = 61; }
      else if (to === 58) { rf = 56; rt = 59; }
      else if (to === 6) { rf = 7; rt = 5; }
      else if (to === 2) { rf = 0; rt = 3; }
      if (rf >= 0) {
        const rp = sq[rf];
        sq[rf] = 0;
        sq[rt] = rp;
        const rfIdx = (rp + 6) * 64 + rf;
        const rtIdx = (rp + 6) * 64 + rt;
        h1 ^= z.p1[rfIdx] ^ z.p1[rtIdx];
        h2 ^= z.p2[rfIdx] ^ z.p2[rtIdx];
      }
    }

    // Update castling rights
    let nc = prevCastle;
    if (from === 60 || to === 60) nc &= ~3;
    if (from === 63 || to === 63) nc &= ~1;
    if (from === 56 || to === 56) nc &= ~2;
    if (from === 4 || to === 4) nc &= ~12;
    if (from === 7 || to === 7) nc &= ~4;
    if (from === 0 || to === 0) nc &= ~8;
    st.castle = nc;

    // Update en passant square
    let nep = -1;
    if ((piece === 1 && from - to === 16) || (piece === -1 && to - from === 16)) {
      nep = (from + to) >> 1;
    }
    st.ep = nep;
    st.side = -st.side;

    h1 ^= z.c1[nc] ^ z.e1[nep < 0 ? 64 : nep];
    h2 ^= z.c2[nc] ^ z.e2[nep < 0 ? 64 : nep];
    st.h1 = h1 | 0;
    st.h2 = h2 | 0;

    return { mv, piece, cap, epCapIdx, epCapPiece, prevCastle, prevEp, prevH1, prevH2, prevWk, prevBk };
  }

  function engUnmakeMove(st, undo) {
    const sq = st.sq;
    const mv = undo.mv;
    const from = mv & 63;
    const to = (mv >> 6) & 63;
    const flag = (mv >> 12) & 15;
    st.side = -st.side;
    sq[from] = undo.piece;
    sq[to] = undo.cap;
    if (flag === 1 && undo.epCapIdx >= 0) {
      sq[undo.epCapIdx] = undo.epCapPiece;
    } else if (flag === 2) {
      if (to === 62) { sq[63] = sq[61]; sq[61] = 0; }
      else if (to === 58) { sq[56] = sq[59]; sq[59] = 0; }
      else if (to === 6) { sq[7] = sq[5]; sq[5] = 0; }
      else if (to === 2) { sq[0] = sq[3]; sq[3] = 0; }
    }
    st.castle = undo.prevCastle;
    st.ep = undo.prevEp;
    st.h1 = undo.prevH1;
    st.h2 = undo.prevH2;
    st.wk = undo.prevWk;
    st.bk = undo.prevBk;
  }

  function engEvaluate(st) {
    const sq = st.sq;
    let mgW = 0;
    let mgB = 0;
    let egW = 0;
    let egB = 0;
    let phase = 0;
    let wBishops = 0;
    let bBishops = 0;
    const wPawnFiles = [0, 0, 0, 0, 0, 0, 0, 0];
    const bPawnFiles = [0, 0, 0, 0, 0, 0, 0, 0];
    const wPawnMinR = [8, 8, 8, 8, 8, 8, 8, 8];
    const bPawnMaxR = [-1, -1, -1, -1, -1, -1, -1, -1];
    const wRooks = [];
    const bRooks = [];

    for (let i = 0; i < 64; i++) {
      const p = sq[i];
      if (p === 0) continue;
      const r = i >> 3;
      const c = i & 7;
      if (p > 0) {
        mgW += ENG_MG_VAL[p] + ENG_MG_PST[p][i];
        egW += ENG_EG_VAL[p] + ENG_EG_PST[p][i];
        phase += ENG_PHASE_INC[p];
        if (p === 1) {
          wPawnFiles[c] += 1;
          if (r < wPawnMinR[c]) wPawnMinR[c] = r;
        } else if (p === 3) {
          wBishops += 1;
        } else if (p === 4) {
          wRooks.push(c);
        }
      } else {
        const t = -p;
        const mi = i ^ 56;
        mgB += ENG_MG_VAL[t] + ENG_MG_PST[t][mi];
        egB += ENG_EG_VAL[t] + ENG_EG_PST[t][mi];
        phase += ENG_PHASE_INC[t];
        if (t === 1) {
          bPawnFiles[c] += 1;
          if (r > bPawnMaxR[c]) bPawnMaxR[c] = r;
        } else if (t === 3) {
          bBishops += 1;
        } else if (t === 4) {
          bRooks.push(c);
        }
      }
    }

    // Bishop pair
    if (wBishops >= 2) { mgW += 32; egW += 48; }
    if (bBishops >= 2) { mgB += 32; egB += 48; }

    // Pawn structure & passed pawns
    for (let c = 0; c < 8; c++) {
      if (wPawnFiles[c] > 1) {
        const pen = 14 * (wPawnFiles[c] - 1);
        mgW -= pen; egW -= pen;
      }
      if (bPawnFiles[c] > 1) {
        const pen = 14 * (bPawnFiles[c] - 1);
        mgB -= pen; egB -= pen;
      }
      if (wPawnFiles[c] > 0) {
        const adj = (c > 0 ? wPawnFiles[c - 1] : 0) + (c < 7 ? wPawnFiles[c + 1] : 0);
        if (adj === 0) { mgW -= 12; egW -= 18; }
        // Passed pawn bonus for most advanced white pawn on file
        const wr = wPawnMinR[c];
        let blocked = false;
        for (let cc = Math.max(0, c - 1); cc <= Math.min(7, c + 1); cc++) {
          if (bPawnMaxR[cc] > wr) { blocked = true; break; }
        }
        if (!blocked) {
          const rankAdv = 6 - wr; // 0..5
          const passBonus = [0, 8, 16, 30, 52, 90, 140][rankAdv] || 0;
          mgW += passBonus >> 1;
          egW += passBonus;
        }
      }
      if (bPawnFiles[c] > 0) {
        const adj = (c > 0 ? bPawnFiles[c - 1] : 0) + (c < 7 ? bPawnFiles[c + 1] : 0);
        if (adj === 0) { mgB -= 12; egB -= 18; }
        const br = bPawnMaxR[c];
        let blocked = false;
        for (let cc = Math.max(0, c - 1); cc <= Math.min(7, c + 1); cc++) {
          if (wPawnMinR[cc] < br) { blocked = true; break; }
        }
        if (!blocked) {
          const rankAdv = br - 1;
          const passBonus = [0, 8, 16, 30, 52, 90, 140][rankAdv] || 0;
          mgB += passBonus >> 1;
          egB += passBonus;
        }
      }
    }

    // Rook on open / semi-open files
    for (let i = 0; i < wRooks.length; i++) {
      const c = wRooks[i];
      if (wPawnFiles[c] === 0) {
        mgW += bPawnFiles[c] === 0 ? 22 : 12;
        egW += bPawnFiles[c] === 0 ? 12 : 6;
      }
    }
    for (let i = 0; i < bRooks.length; i++) {
      const c = bRooks[i];
      if (bPawnFiles[c] === 0) {
        mgB += wPawnFiles[c] === 0 ? 22 : 12;
        egB += wPawnFiles[c] === 0 ? 12 : 6;
      }
    }

    // Subtle king pawn shield during middlegame
    if (st.wk >= 56) {
      const kc = st.wk & 7;
      if (kc >= 5) {
        if (sq[53] === 1) mgW += 12;
        if (sq[54] === 1) mgW += 14;
        if (sq[55] === 1) mgW += 10;
      } else if (kc <= 2) {
        if (sq[48] === 1) mgW += 10;
        if (sq[49] === 1) mgW += 14;
        if (sq[50] === 1) mgW += 12;
      }
    }
    if (st.bk >= 0 && st.bk <= 7) {
      const kc = st.bk & 7;
      if (kc >= 5) {
        if (sq[13] === -1) mgB += 12;
        if (sq[14] === -1) mgB += 14;
        if (sq[15] === -1) mgB += 10;
      } else if (kc <= 2) {
        if (sq[8] === -1) mgB += 10;
        if (sq[9] === -1) mgB += 14;
        if (sq[10] === -1) mgB += 12;
      }
    }

    const mgScore = mgW - mgB;
    const egScore = egW - egB;
    const clampedPhase = phase > 24 ? 24 : phase;
    const score = ((mgScore * clampedPhase) + (egScore * (24 - clampedPhase))) / 24;
    // Slight tempo bonus for side to move
    return (st.side === 1 ? score : -score) + 8;
  }

  function engPickBestMove(elo, legalMoves) {
    const numMoves = legalMoves.length;
    if (numMoves === 1) return legalMoves[0];

    // 1. Opening book for 950+ Elo (first ~8 plies)
    if (elo >= 950 && moveRecords.length <= 8 && size === 8 && !isThreePlayerMode() && !isFourPlayerMode()) {
      const played = [];
      let validBook = true;
      for (const rec of moveRecords) {
        const m = String(rec.text || "").match(/([a-h][1-8])→([a-h][1-8])/);
        if (!m) { validBook = false; break; }
        played.push(`${m[1]}${m[2]}`);
      }
      if (validBook) {
        const key = played.join(" ");
        const bookOpts = ENG_OPENING_BOOK[key];
        if (bookOpts && bookOpts.length) {
          const candidates = [];
          for (const uci of bookOpts) {
            const fc = uci.charCodeAt(0) - 97;
            const fr = 8 - (uci.charCodeAt(1) - 48);
            const tc = uci.charCodeAt(2) - 97;
            const tr = 8 - (uci.charCodeAt(3) - 48);
            const found = legalMoves.find(
              (mv) => mv.from.r === fr && mv.from.c === fc && mv.to.r === tr && mv.to.c === tc
            );
            if (found) candidates.push(found);
          }
          if (candidates.length) {
            // Higher Elo favors sharper main-line book picks
            const pick = elo >= 1550
              ? candidates[Math.random() < 0.7 ? 0 : Math.floor(Math.random() * candidates.length)]
              : candidates[Math.floor(Math.random() * candidates.length)];
            return pick;
          }
        }
      }
    }

    // 2. Calibrate search depth, quiescence, time budget, and human-like noise to Elo (600–1900)
    let maxDepth = 4;
    let qLimit = 6;
    let timeBudgetMs = 420;
    let noiseCp = 0;
    let useNullMove = true;

    if (elo <= 700) {
      maxDepth = 1; qLimit = 0; timeBudgetMs = 80; noiseCp = 210; useNullMove = false;
    } else if (elo <= 850) {
      maxDepth = 2; qLimit = 1; timeBudgetMs = 110; noiseCp = 130; useNullMove = false;
    } else if (elo <= 1000) {
      maxDepth = 2; qLimit = 2; timeBudgetMs = 140; noiseCp = 75; useNullMove = false;
    } else if (elo <= 1150) {
      maxDepth = 2; qLimit = 3; timeBudgetMs = 160; noiseCp = 42; useNullMove = false;
    } else if (elo <= 1300) {
      maxDepth = 3; qLimit = 4; timeBudgetMs = 220; noiseCp = 24; useNullMove = false;
    } else if (elo <= 1450) {
      maxDepth = 3; qLimit = 5; timeBudgetMs = 280; noiseCp = 12; useNullMove = true;
    } else if (elo <= 1600) {
      maxDepth = 4; qLimit = 5; timeBudgetMs = 380; noiseCp = 5; useNullMove = true;
    } else if (elo <= 1750) {
      maxDepth = 4; qLimit = 6; timeBudgetMs = 520; noiseCp = 0; useNullMove = true;
    } else {
      maxDepth = 5; qLimit = 6; timeBudgetMs = 760; noiseCp = 0; useNullMove = true;
    }

    const st = engCreateState(board, botSide, castlingRights, enPassantTarget);

    // Count non-pawn pieces so simplified endgames search deeper automatically!
    let pieceCount = 0;
    for (let i = 0; i < 64; i++) {
      const a = Math.abs(st.sq[i]);
      if (a >= 2 && a <= 5) pieceCount += 1;
    }
    if (elo >= 1450 && pieceCount <= 6) maxDepth += 1;
    if (elo >= 1650 && pieceCount <= 4) maxDepth += 1;

    // Clear TT occasionally between games
    engTTFlag.fill(0);

    const MAX_PLY = 24;
    const moveLists = Array.from({ length: MAX_PLY }, () => new Int32Array(256));
    const scoreLists = Array.from({ length: MAX_PLY }, () => new Int32Array(256));
    const killer1 = new Int32Array(MAX_PLY);
    const killer2 = new Int32Array(MAX_PLY);

    let nodes = 0;
    let aborted = false;
    const deadline = (typeof performance !== "undefined" ? performance.now() : Date.now()) + timeBudgetMs;
    const nowMs = () => (typeof performance !== "undefined" ? performance.now() : Date.now());

    const orderMoves = (moves, scores, count, ply, ttMove) => {
      const sq = st.sq;
      for (let i = 0; i < count; i++) {
        const mv = moves[i];
        if (mv === ttMove) {
          scores[i] = 1000000;
          continue;
        }
        const from = mv & 63;
        const to = (mv >> 6) & 63;
        const flag = (mv >> 12) & 15;
        const promo = (mv >> 16) & 7;
        let s = 0;
        if (flag === 3) {
          s = 90000 + promo * 1000;
        } else if (flag === 1) {
          s = 50900;
        } else {
          const cap = sq[to];
          if (cap !== 0) {
            const victim = cap > 0 ? cap : -cap;
            const att = sq[from] > 0 ? sq[from] : -sq[from];
            s = 50000 + ENG_MVV_VAL[victim] * 10 - ENG_MVV_VAL[att];
          } else if (mv === killer1[ply]) {
            s = 40000;
          } else if (mv === killer2[ply]) {
            s = 39000;
          } else if (flag === 2) {
            s = 3500;
          } else {
            // Mild center bias for quiet moves
            const tr = to >> 3;
            const tc = to & 7;
            const dist = Math.abs(tr - 3.5) + Math.abs(tc - 3.5);
            s = 100 - Math.round(dist * 10);
          }
        }
        scores[i] = s;
      }
    };

    const pickNextMove = (moves, scores, count, start) => {
      let bestIdx = start;
      let bestScore = scores[start];
      for (let i = start + 1; i < count; i++) {
        if (scores[i] > bestScore) {
          bestScore = scores[i];
          bestIdx = i;
        }
      }
      if (bestIdx !== start) {
        const tm = moves[start]; moves[start] = moves[bestIdx]; moves[bestIdx] = tm;
        const ts = scores[start]; scores[start] = scores[bestIdx]; scores[bestIdx] = ts;
      }
      return moves[start];
    };

    const qsearch = (alpha, beta, ply, qLeft) => {
      nodes += 1;
      if ((nodes & 2047) === 0 && nowMs() >= deadline) {
        aborted = true;
        return 0;
      }
      const inCheck = engInCheck(st, st.side);
      if (!inCheck) {
        const standPat = engEvaluate(st);
        if (standPat >= beta) return beta;
        if (standPat > alpha) alpha = standPat;
        if (qLeft <= 0 || ply >= MAX_PLY - 1) return standPat;
        // Delta pruning guard (skip when promoting or very close)
        if (standPat + 1100 < alpha) return alpha;
      } else if (ply >= MAX_PLY - 1) {
        return engEvaluate(st);
      }

      const moves = moveLists[ply];
      const scores = scoreLists[ply];
      const count = engGenMoves(st, moves, !inCheck);
      orderMoves(moves, scores, count, ply, 0);

      let legalCount = 0;
      for (let i = 0; i < count; i++) {
        const mv = pickNextMove(moves, scores, count, i);
        const undo = engMakeMove(st, mv);
        if (engInCheck(st, -st.side)) {
          engUnmakeMove(st, undo);
          continue;
        }
        legalCount += 1;
        const sc = -qsearch(-beta, -alpha, ply + 1, qLeft - 1);
        engUnmakeMove(st, undo);
        if (aborted) return 0;
        if (sc >= beta) return beta;
        if (sc > alpha) alpha = sc;
      }
      if (inCheck && legalCount === 0) return -ENG_MATE + ply;
      return alpha;
    };

    const negamax = (depth, alpha, beta, ply, allowNull, extLeft) => {
      nodes += 1;
      if ((nodes & 2047) === 0 && nowMs() >= deadline) {
        aborted = true;
        return 0;
      }

      const inCheck = engInCheck(st, st.side);
      if (inCheck && extLeft > 0 && ply < MAX_PLY - 2) {
        depth += 1;
        extLeft -= 1;
      }

      if (depth <= 0 || ply >= MAX_PLY - 1) {
        return qLimit > 0 ? qsearch(alpha, beta, ply, qLimit) : engEvaluate(st);
      }

      const origAlpha = alpha;
      const ttIdx = ((st.h1 ^ (st.h2 >>> 1)) & ENG_TT_MASK);
      let ttMove = 0;
      if (engTTFlag[ttIdx] !== 0 && engTTK1[ttIdx] === st.h1 && engTTK2[ttIdx] === st.h2) {
        ttMove = engTTMove[ttIdx];
        if (engTTDepth[ttIdx] >= depth && ply > 0) {
          let ttSc = engTTScore[ttIdx];
          if (ttSc > ENG_MATE - 100) ttSc -= ply;
          else if (ttSc < -ENG_MATE + 100) ttSc += ply;
          const flag = engTTFlag[ttIdx];
          if (flag === 1) return ttSc;
          if (flag === 2 && ttSc > alpha) alpha = ttSc;
          else if (flag === 3 && ttSc < beta) beta = ttSc;
          if (alpha >= beta) return ttSc;
        }
      }

      // Null-move pruning (safe guard: non-pawn material on board & not in check)
      if (useNullMove && allowNull && !inCheck && depth >= 3 && ply > 0 && pieceCount >= 6) {
        const z = st.z;
        const prevEp = st.ep;
        const prevH1 = st.h1;
        const prevH2 = st.h2;
        st.h1 = (st.h1 ^ z.e1[prevEp < 0 ? 64 : prevEp] ^ z.e1[64] ^ z.s1) | 0;
        st.h2 = (st.h2 ^ z.e2[prevEp < 0 ? 64 : prevEp] ^ z.e2[64] ^ z.s2) | 0;
        st.ep = -1;
        st.side = -st.side;
        const nmScore = -negamax(depth - 3, -beta, -beta + 1, ply + 1, false, extLeft);
        st.side = -st.side;
        st.ep = prevEp;
        st.h1 = prevH1;
        st.h2 = prevH2;
        if (aborted) return 0;
        if (nmScore >= beta && nmScore < ENG_MATE - 100) return beta;
      }

      const moves = moveLists[ply];
      const scores = scoreLists[ply];
      const count = engGenMoves(st, moves, false);
      orderMoves(moves, scores, count, ply, ttMove);

      let legalCount = 0;
      let bestScore = -Infinity;
      let bestMove = 0;

      for (let i = 0; i < count; i++) {
        const mv = pickNextMove(moves, scores, count, i);
        const isQuiet = ((mv >> 12) & 15) === 0 && st.sq[(mv >> 6) & 63] === 0;
        const undo = engMakeMove(st, mv);
        if (engInCheck(st, -st.side)) {
          engUnmakeMove(st, undo);
          continue;
        }
        legalCount += 1;

        let sc;
        if (legalCount === 1) {
          sc = -negamax(depth - 1, -beta, -alpha, ply + 1, true, extLeft);
        } else {
          // Late move reduction for quiet non-checking moves deep in list
          let red = 0;
          if (depth >= 3 && legalCount >= 6 && isQuiet && !inCheck && !engInCheck(st, st.side)) {
            red = 1;
          }
          sc = -negamax(depth - 1 - red, -alpha - 1, -alpha, ply + 1, true, extLeft);
          if (!aborted && sc > alpha && (red > 0 || sc < beta)) {
            sc = -negamax(depth - 1, -beta, -alpha, ply + 1, true, extLeft);
          }
        }

        engUnmakeMove(st, undo);
        if (aborted) return 0;

        if (sc > bestScore) {
          bestScore = sc;
          bestMove = mv;
          if (sc > alpha) {
            alpha = sc;
            if (alpha >= beta) {
              if (isQuiet) {
                killer2[ply] = killer1[ply];
                killer1[ply] = mv;
              }
              break;
            }
          }
        }
      }

      if (legalCount === 0) {
        return inCheck ? -ENG_MATE + ply : 0;
      }

      // Store in transposition table
      let storeSc = bestScore;
      if (storeSc > ENG_MATE - 100) storeSc += ply;
      else if (storeSc < -ENG_MATE + 100) storeSc -= ply;
      engTTK1[ttIdx] = st.h1;
      engTTK2[ttIdx] = st.h2;
      engTTScore[ttIdx] = storeSc | 0;
      engTTMove[ttIdx] = bestMove;
      engTTDepth[ttIdx] = depth;
      engTTFlag[ttIdx] = bestScore <= origAlpha ? 3 : bestScore >= beta ? 2 : 1;

      return bestScore;
    };

    // Root iterative deepening
    const rootMoves = moveLists[0];
    const rootScores = scoreLists[0];
    const rawRootCount = engGenMoves(st, rootMoves, false);
    const legalRoot = [];
    for (let i = 0; i < rawRootCount; i++) {
      const mv = rootMoves[i];
      const undo = engMakeMove(st, mv);
      const ok = !engInCheck(st, -st.side);
      engUnmakeMove(st, undo);
      if (ok) legalRoot.push(mv);
    }
    if (!legalRoot.length) return legalMoves[0];

    let bestRootMove = legalRoot[0];
    let lastScoredMoves = legalRoot.map((mv) => ({ mv, sc: 0 }));

    for (let d = 1; d <= maxDepth; d++) {
      aborted = false;
      const scored = [];
      const orderArr = new Int32Array(legalRoot.length);
      const ordSc = new Int32Array(legalRoot.length);
      for (let i = 0; i < legalRoot.length; i++) orderArr[i] = legalRoot[i];
      orderMoves(orderArr, ordSc, legalRoot.length, 0, bestRootMove);

      let alpha = -Infinity;
      const beta = Infinity;
      let iterBest = orderArr[0];
      let iterBestSc = -Infinity;

      for (let i = 0; i < legalRoot.length; i++) {
        const mv = pickNextMove(orderArr, ordSc, legalRoot.length, i);
        const undo = engMakeMove(st, mv);
        const sc = -negamax(d - 1, -beta, -alpha, 1, true, 2);
        engUnmakeMove(st, undo);
        if (aborted) break;

        scored.push({ mv, sc });
        if (sc > iterBestSc) {
          iterBestSc = sc;
          iterBest = mv;
          if (sc > alpha) alpha = sc;
        }
      }

      if (!aborted && scored.length === legalRoot.length) {
        bestRootMove = iterBest;
        lastScoredMoves = scored;
        // Stop early on forced mate found!
        if (iterBestSc > ENG_MATE - 20) break;
      } else {
        break;
      }
      if (nowMs() >= deadline) break;
    }

    // Apply calibrated noise ONLY for lower Elo tiers (1600+ plays pure engine!)
    let chosenCode = bestRootMove;
    if (noiseCp > 0 && lastScoredMoves.length > 1) {
      let bestSc = -Infinity;
      for (const item of lastScoredMoves) {
        if (item.sc > bestSc) bestSc = item.sc;
      }
      let bestNoisy = -Infinity;
      for (const item of lastScoredMoves) {
        // Don't randomly throw away forced checkmates even at medium Elo
        if (bestSc > ENG_MATE - 50 && item.sc < ENG_MATE - 50 && elo >= 1000) continue;
        const noisy = item.sc + (Math.random() * 2 - 1) * noiseCp;
        if (noisy > bestNoisy) {
          bestNoisy = noisy;
          chosenCode = item.mv;
        }
      }
    }

    const fr = (chosenCode & 63) >> 3;
    const fc = chosenCode & 7;
    const tr = ((chosenCode >> 6) & 63) >> 3;
    const tc = (chosenCode >> 6) & 7;
    const flag = (chosenCode >> 12) & 15;
    const promoIdx = (chosenCode >> 16) & 7;
    const promoMap = { 2: "n", 3: "b", 4: "r", 5: "q" };
    const promoStr = flag === 3 ? (promoMap[promoIdx] || "q") : "q";

    const matched = legalMoves.find(
      (mv) => mv.from.r === fr && mv.from.c === fc && mv.to.r === tr && mv.to.c === tc
    );
    if (matched) return { move: matched, promo: promoStr };
    return { move: legalMoves[0], promo: "q" };
  }

  function makeBotMove() {
    botTimer = null;
    if (gameOver || mode !== "1vbot" || turn !== botSide) return;
    const moves = getAllLegalMovesForSide(botSide);
    if (!moves.length) return;

    const elo = getActiveElo();
    const res = engPickBestMove(elo, moves);
    const chosenMove = res && res.move ? res.move : res;
    const chosenPromo = (res && res.promo) || "q";
    applyMove(chosenMove, chosenPromo, false);
  }

  function shouldPromptPromotion4p(move) {
    if (!move || !move.promotion) return false;
    return isFfaMode() || isTeamsMode();
  }

  function openPromotionModal(move) {
    pendingPromotion = move;
    if (!hasDom || !promoModal || !promoChoices) {
      if (move) {
        pendingPromotion = null;
        if (isThreePlayerMode()) applyMove3p(move, "q", false);
        else applyMove(move, "q", false);
      }
      return;
    }
    const PROMO_LABELS = { q: "Queen", r: "Rook", b: "Bishop", n: "Knight" };
    const colorClass = isThreePlayerMode()
      ? `p-${turn}`
      : getPieceColorClass(turn);
    promoChoices.innerHTML = "";
    for (const pType of ["q", "r", "b", "n"]) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "promo-btn";
      btn.title = PROMO_LABELS[pType];
      btn.setAttribute("aria-label", `Promote to ${PROMO_LABELS[pType]}`);

      const glyph = document.createElement("span");
      glyph.className = `promo-glyph ${colorClass}`;
      if (isCustomSvgPieceStyle()) {
        const pal = isThreePlayerMode()
          ? { fill: getSectorPalette3p(turn).pieceFill, stroke: getSectorPalette3p(turn).pieceStroke }
          : getPiecePalette2p4p(turn);
        glyph.innerHTML = buildCustomPieceSvgHtml(pType, currentPieceStyle, pal.fill, pal.stroke, 3.6);
      } else {
        glyph.textContent = getPieceGlyphForStyle(pType);
      }

      const lbl = document.createElement("span");
      lbl.className = "promo-label";
      lbl.textContent = PROMO_LABELS[pType];

      btn.appendChild(glyph);
      btn.appendChild(lbl);
      btn.addEventListener("click", () => {
        const mv = pendingPromotion;
        pendingPromotion = null;
        closeModalSheet(promoModal);
        if (mv) {
          if (isThreePlayerMode()) applyMove3p(mv, pType, false);
          else applyMove(mv, pType, false);
        }
      });
      promoChoices.appendChild(btn);
    }
    openModalSheet(promoModal);
  }

  function cancelActiveDrag(shouldRerender = false) {
    if (!dragState) return;
    const ds = dragState;
    dragState = null;

    if (typeof window !== "undefined") {
      window.removeEventListener("pointermove", onWindowPointerMove);
      window.removeEventListener("pointerup", onWindowPointerUp);
      window.removeEventListener("pointercancel", onWindowPointerUp);
      window.removeEventListener("blur", onWindowDragBlur);
    }

    if (ds.ghostEl && ds.ghostEl.parentNode) {
      ds.ghostEl.parentNode.removeChild(ds.ghostEl);
    }
    if (ds.originEl) {
      ds.originEl.classList.remove("is-drag-origin");
    }
    if (ds.hoverEl) {
      ds.hoverEl.classList.remove("drag-over");
    }
    if (ds.tempDots && ds.tempDots.length) {
      for (const dot of ds.tempDots) {
        if (dot && dot.parentNode) dot.parentNode.removeChild(dot);
      }
    }
    if (hasDom && document.body) {
      document.body.classList.remove("is-dragging-piece");
    }
    if (shouldRerender && hasDom) {
      render();
    }
  }

  function onWindowDragBlur() {
    cancelActiveDrag(true);
  }

  function canDrag2p4p(r, c) {
    if (gameOver || Boolean(pendingPromotion) || isThreePlayerMode()) return false;
    if (!inBounds(r, c)) return false;
    if (mode === "1vbot" && turn !== playerSide) return false;
    if (isWifiMode() && mySeat && turn !== mySeat) return false;
    if (size === 14 && eliminated4p[turn] && !autoKing4p[turn]) return false;
    const p = board[r][c];
    if (!p || p.color !== turn) return false;
    if (size === 14 && !isPieceActive4p(p)) return false;
    return true;
  }

  function canDrag3p(sector, row, col) {
    if (gameOver || Boolean(pendingPromotion) || !isThreePlayerMode()) return false;
    if (!isValid3pCoord(sector, row, col)) return false;
    if (eliminated3p[turn]) return false;
    if (isWifiMode() && mySeat && turn !== mySeat) return false;
    const p = sectorBoard.get(square3pKey(sector, row, col));
    return Boolean(p && !p.neutral && p.color === turn);
  }

  function positionDragGhost(ghostEl, clientX, clientY, boxSize) {
    const half = boxSize / 2;
    ghostEl.style.transform = `translate3d(${(clientX - half).toFixed(1)}px, ${(clientY - half).toFixed(1)}px, 0) scale(1.16)`;
  }

  function createDragGhost(ds) {
    const ghost = document.createElement("div");
    ghost.className = "drag-piece-ghost";
    const boxSize = Math.max(36, Math.round(ds.sqPx));
    ghost.style.width = `${boxSize}px`;
    ghost.style.height = `${boxSize}px`;

    if (ds.is3p) {
      const pPal = getSectorPalette3p(ds.piece.color);
      if (isCustomSvgPieceStyle()) {
        ghost.classList.add("is-3p-svg");
        ghost.innerHTML = buildCustomPieceSvgHtml(
          ds.piece.type,
          currentPieceStyle,
          pPal.pieceFill,
          pPal.pieceStroke,
          4.2
        );
      } else {
        ghost.classList.add("is-3p-glyph");
        ghost.style.color = pPal.pieceFill;
        ghost.style.webkitTextStroke = `0.9px ${pPal.pieceStroke}`;
        ghost.style.paintOrder = "stroke fill";
        ghost.style.fontSize = `${Math.round(boxSize * 0.86)}px`;
        ghost.textContent = getPieceGlyphForStyle(ds.piece.type);
      }
    } else {
      const span = document.createElement("span");
      span.className = `piece ${getPieceColorClass(ds.piece.color)}`;
      span.style.transform = `rotate(${ds.rotDeg}deg)`;
      span.style.lineHeight = "1";
      if (isCustomSvgPieceStyle()) {
        const pal = getPiecePalette2p4p(ds.piece.color);
        span.innerHTML = buildCustomPieceSvgHtml(
          ds.piece.type,
          currentPieceStyle,
          pal.fill,
          pal.stroke,
          3.8
        );
      } else {
        span.style.fontSize = `${Math.round(boxSize * 0.78)}px`;
        span.textContent = getPieceGlyphForStyle(ds.piece.type);
      }
      ghost.appendChild(span);
    }

    document.body.appendChild(ghost);
    ds.ghostSize = boxSize;
    return ghost;
  }

  function activateDrag(ds, clientX, clientY) {
    ds.active = true;
    getAudioContext();
    selected = ds.is3p
      ? { sector: ds.from.sector, row: ds.from.row, col: ds.from.col }
      : { r: ds.from.r, c: ds.from.c };
    legalMovesForSelected = ds.legalMoves;

    if (document.body) {
      document.body.classList.add("is-dragging-piece");
    }

    if (ds.is3p && boardEl) {
      const key = square3pKey(ds.from.sector, ds.from.row, ds.from.col);
      const originSq = boardEl.querySelector(`polygon[data-sq-3p="${key}"]`);
      if (originSq) originSq.classList.add("selected");
      const originPieceG = boardEl.querySelector(`g[data-piece-3p="${key}"]`);
      ds.originEl = originPieceG || null;
      if (ds.originEl) ds.originEl.classList.add("is-drag-origin");

      const svg = boardEl.querySelector("svg");
      const ns = "http://www.w3.org/2000/svg";
      ds.tempDots = [];
      if (svg) {
        const layer = svg.querySelector("g") || svg;
        for (const m of ds.legalMoves) {
          const mp = mapCellToKite(m.to.sector, m.to.row, m.to.col);
          const q = getKiteQuad(mp.kiteIdx, mp.uIdx, mp.vIdx, HEX_OUTER_RADIUS);
          const targetPiece = sectorBoard.get(square3pKey(m.to.sector, m.to.row, m.to.col));
          const el = document.createElementNS(ns, "circle");
          el.setAttribute("cx", q.cx.toFixed(2));
          el.setAttribute("cy", q.cy.toFixed(2));
          if (targetPiece && (targetPiece.neutral || targetPiece.color !== turn)) {
            el.setAttribute("r", "9");
            el.setAttribute("fill", "none");
            el.setAttribute("stroke", "#b91c1c");
            el.setAttribute("stroke-width", "2.5");
          } else {
            el.setAttribute("r", "5.2");
            el.setAttribute("fill", "#1f2937");
            el.setAttribute("fill-opacity", "0.78");
          }
          el.style.pointerEvents = "none";
          layer.appendChild(el);
          ds.tempDots.push(el);
        }
      }
    } else if (boardEl) {
      const originSq = boardEl.querySelector(`.sq[data-r="${ds.from.r}"][data-c="${ds.from.c}"]`);
      ds.originEl = originSq || null;
      if (ds.originEl) {
        ds.originEl.classList.add("selected", "is-drag-origin");
      }
      for (const m of ds.legalMoves) {
        const destSq = boardEl.querySelector(`.sq[data-r="${m.to.r}"][data-c="${m.to.c}"]`);
        if (destSq) destSq.classList.add("legal-dot");
      }
    }

    ds.ghostEl = createDragGhost(ds);
    positionDragGhost(ds.ghostEl, clientX, clientY, ds.ghostSize);
  }

  function findDropSquare(clientX, clientY, is3p) {
    if (typeof document === "undefined" || !document.elementFromPoint) return null;
    const hit = document.elementFromPoint(clientX, clientY);
    if (!hit) return null;
    if (is3p) {
      const poly = hit.closest ? hit.closest("polygon[data-sq-3p]") : null;
      if (!poly) return null;
      const key = poly.getAttribute("data-sq-3p");
      const m = key && key.match(/^([a-z]+):(\d+),(\d+)$/);
      if (!m) return null;
      return { el: poly, sector: m[1], row: Number(m[2]), col: Number(m[3]) };
    }
    const sq = hit.closest ? hit.closest(".sq[data-r][data-c]") : null;
    if (!sq) return null;
    return { el: sq, r: Number(sq.getAttribute("data-r")), c: Number(sq.getAttribute("data-c")) };
  }

  function onWindowPointerMove(ev) {
    if (!dragState || ev.pointerId !== dragState.pointerId) return;
    const ds = dragState;
    if (!ds.active) {
      if (Math.hypot(ev.clientX - ds.startX, ev.clientY - ds.startY) < 5) return;
      activateDrag(ds, ev.clientX, ev.clientY);
    }
    ev.preventDefault();
    if (ds.ghostEl) {
      positionDragGhost(ds.ghostEl, ev.clientX, ev.clientY, ds.ghostSize);
    }
    const target = findDropSquare(ev.clientX, ev.clientY, ds.is3p);
    const isLegalHover = Boolean(
      target &&
        (ds.is3p
          ? ds.legalMoves.some(
              (m) =>
                m.to.sector === target.sector &&
                m.to.row === target.row &&
                m.to.col === target.col
            )
          : ds.legalMoves.some((m) => m.to.r === target.r && m.to.c === target.c))
    );
    const nextHover = isLegalHover ? target.el : null;
    if (ds.hoverEl !== nextHover) {
      if (ds.hoverEl) ds.hoverEl.classList.remove("drag-over");
      ds.hoverEl = nextHover;
      if (ds.hoverEl) ds.hoverEl.classList.add("drag-over");
    }
  }

  function onWindowPointerUp(ev) {
    if (!dragState || ev.pointerId !== dragState.pointerId) return;
    const ds = dragState;
    if (!ds.active) {
      cancelActiveDrag(false);
      return;
    }

    suppressClickUntil = Date.now() + 260;
    const target = ev.type === "pointerup" ? findDropSquare(ev.clientX, ev.clientY, ds.is3p) : null;
    cancelActiveDrag(false);

    if (target) {
      if (ds.is3p) {
        const matched = ds.legalMoves.find(
          (m) =>
            m.to.sector === target.sector &&
            m.to.row === target.row &&
            m.to.col === target.col
        );
        if (matched) {
          skipNextMoveAnim = true;
          if (matched.promotion) {
            openPromotionModal(matched);
          } else {
            applyMove3p(matched, "q", false);
          }
          return;
        }
        const sameSq =
          target.sector === ds.from.sector &&
          target.row === ds.from.row &&
          target.col === ds.from.col;
        if (!sameSq) playSound("invalid");
      } else {
        const matched = ds.legalMoves.find(
          (m) => m.to.r === target.r && m.to.c === target.c
        );
        if (matched) {
          skipNextMoveAnim = true;
          if (size === 8 && matched.promotion) {
            openPromotionModal(matched);
          } else if (size === 14 && shouldPromptPromotion4p(matched)) {
            openPromotionModal(matched);
          } else {
            applyMove(matched, "q", false);
          }
          return;
        }
        const sameSq = target.r === ds.from.r && target.c === ds.from.c;
        if (!sameSq) playSound("invalid");
      }
    }

    render();
  }

  function startPotentialDrag(ev, opts) {
    if (!hasDom || dragState) return;
    if (ev.pointerType === "mouse" && ev.button !== 0) return;

    dragState = {
      pointerId: ev.pointerId,
      is3p: opts.is3p,
      from: opts.from,
      piece: opts.piece,
      legalMoves: opts.legalMoves,
      sqPx: opts.sqPx,
      rotDeg: opts.rotDeg || 0,
      startX: ev.clientX,
      startY: ev.clientY,
      active: false,
      ghostEl: null,
      ghostSize: 44,
      originEl: null,
      hoverEl: null,
      tempDots: null,
    };

    window.addEventListener("pointermove", onWindowPointerMove, { passive: false });
    window.addEventListener("pointerup", onWindowPointerUp);
    window.addEventListener("pointercancel", onWindowPointerUp);
    window.addEventListener("blur", onWindowDragBlur);
  }

  function onSquare3pClick(sector, row, col) {
    if (Date.now() < suppressClickUntil) return;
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
    if (Date.now() < suppressClickUntil) return;
    if (isThreePlayerMode()) return;
    getAudioContext();
    if (gameOver || Boolean(pendingPromotion)) return;
    if (!inBounds(r, c)) return;
    if (mode === "1vbot" && turn !== playerSide) return;
    if (isWifiMode() && mySeat && turn !== mySeat) return;
    if (size === 14 && eliminated4p[turn] && !autoKing4p[turn]) return;

    const clickedPiece = board[r][c];

    if (selected) {
      const matched = legalMovesForSelected.find((m) => m.to.r === r && m.to.c === c);
      if (matched) {
        if (size === 8 && matched.promotion) {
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
    if (isWifiMode() && !gameOver && disconnectGrace.size > 0) {
      statusText.textContent = getDisconnectCountdownText();
      return;
    }
    if (isWifiMode() && ws && ws.readyState === WebSocket.OPEN && mySeat && !gameOver) {
      const turnHint = turn === mySeat ? "Your turn" : "Waiting";
      statusText.textContent = `${getDisplaySideName(turn)} to move · ${turnHint}`;
    } else if (isThreePlayerMode() || isFourPlayerMode()) {
      statusText.textContent = `${getDisplaySideName(turn)} to move`;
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

  function captureUndoSnapshot() {
    return {
      mode,
      fourPlayerVariant,
      size,
      turn,
      board: cloneBoard(board),
      sectorBoard: cloneSectorBoard(sectorBoard),
      castlingRights: JSON.parse(JSON.stringify(castlingRights)),
      enPassantTarget: enPassantTarget ? { ...enPassantTarget } : null,
      halfmoveClock,
      positionCounts: new Map(positionCounts),
      scores4p: { ...scores4p },
      eliminated4p: { ...eliminated4p },
      eliminationReason4p: { ...eliminationReason4p },
      resigned4p: { ...resigned4p },
      autoKing4p: { ...autoKing4p },
      castling4p: JSON.parse(JSON.stringify(castling4p)),
      ep4p: ep4p ? JSON.parse(JSON.stringify(ep4p)) : null,
      halfmoveClock4p,
      positionCounts4p: new Map(positionCounts4p),
      awardedCheckBonusKeys: new Set(awardedCheckBonusKeys),
      eliminated3p: { ...eliminated3p },
      eliminationReason3p: { ...eliminationReason3p },
      eliminationOrder3p: [...eliminationOrder3p],
      resigned3p: { ...resigned3p },
      castling3p: JSON.parse(JSON.stringify(castling3p)),
      ep3p: ep3p ? JSON.parse(JSON.stringify(ep3p)) : null,
      halfmoveClock3p,
      positionCounts3p: new Map(positionCounts3p),
      finalScores3p: { ...finalScores3p },
      lastEndReason3p,
      lastEndSummary,
      lastMove: lastMove ? JSON.parse(JSON.stringify(lastMove)) : null,
      moveHistory: [...moveHistory],
      moveRecords: moveRecords.map((r) => ({ ...r })),
      gameOver,
      winnerSide,
      clocks: { ...clocks },
    };
  }

  function pushUndoSnapshot() {
    undoStack.push(captureUndoSnapshot());
    redoStack = [];
  }

  function restoreUndoSnapshot(snap) {
    if (!snap) return;
    mode = snap.mode;
    fourPlayerVariant = snap.fourPlayerVariant;
    size = snap.size;
    turn = snap.turn;
    board = cloneBoard(snap.board);
    sectorBoard = cloneSectorBoard(snap.sectorBoard);
    castlingRights = JSON.parse(JSON.stringify(snap.castlingRights));
    enPassantTarget = snap.enPassantTarget ? { ...snap.enPassantTarget } : null;
    halfmoveClock = snap.halfmoveClock;
    positionCounts = new Map(snap.positionCounts);
    scores4p = { ...snap.scores4p };
    eliminated4p = { ...snap.eliminated4p };
    eliminationReason4p = { ...snap.eliminationReason4p };
    resigned4p = { ...snap.resigned4p };
    autoKing4p = { ...snap.autoKing4p };
    castling4p = JSON.parse(JSON.stringify(snap.castling4p));
    ep4p = snap.ep4p ? JSON.parse(JSON.stringify(snap.ep4p)) : null;
    halfmoveClock4p = snap.halfmoveClock4p;
    positionCounts4p = new Map(snap.positionCounts4p);
    awardedCheckBonusKeys = new Set(snap.awardedCheckBonusKeys);
    eliminated3p = { ...snap.eliminated3p };
    eliminationReason3p = { ...snap.eliminationReason3p };
    eliminationOrder3p = [...snap.eliminationOrder3p];
    resigned3p = { ...snap.resigned3p };
    castling3p = JSON.parse(JSON.stringify(snap.castling3p));
    ep3p = snap.ep3p ? JSON.parse(JSON.stringify(snap.ep3p)) : null;
    halfmoveClock3p = snap.halfmoveClock3p;
    positionCounts3p = new Map(snap.positionCounts3p);
    finalScores3p = { ...snap.finalScores3p };
    lastEndReason3p = snap.lastEndReason3p;
    lastEndSummary = snap.lastEndSummary;
    lastMove = snap.lastMove ? JSON.parse(JSON.stringify(snap.lastMove)) : null;
    moveHistory = [...snap.moveHistory];
    moveRecords = snap.moveRecords.map((r) => ({ ...r }));
    gameOver = snap.gameOver;
    winnerSide = snap.winnerSide;
    clocks = { ...snap.clocks };
  }

  function syncUndoButtonState() {
    if (!hasDom) return;
    if (dockMovesBtn) {
      dockMovesBtn.disabled = !(undoStack.length > 0 && !isWifiMode());
    }
    if (dockRedoBtn) {
      dockRedoBtn.disabled = !(redoStack.length > 0 && !isWifiMode());
    }
  }

  function finishHistoryStepTransition() {
    cancelActiveDrag(false);
    pendingMoveAnim = null;
    selected = null;
    legalMovesForSelected = [];

    if (gameOver) {
      stopClocks();
      if (standingsBanner && lastEndSummary) {
        standingsBanner.textContent = lastEndSummary;
        standingsBanner.hidden = false;
      }
    } else {
      hideGameOverPopup();
      if (standingsBanner) standingsBanner.hidden = true;
      if (getActiveTimePreset()) {
        lastTickTime = Date.now();
        if (clockIntervalId === null) {
          clockIntervalId = setInterval(stepClocks, 100);
        }
      }
    }

    updateStatus();
    renderHistory();
    renderScores4p();
    renderScores3p();
    paintClocks();
    render();
    playSound("move");
  }

  function undoLastMove() {
    if (isWifiMode() || undoStack.length === 0) return;
    clearBotTimer();
    pendingPromotion = null;
    if (promoModal && !promoModal.hidden) {
      promoModal.classList.remove("is-open");
      promoModal.hidden = true;
    }

    // In Solo vs. Engine, reverse both the engine's reply and the player's move when it's the player's turn.
    const popCount =
      mode === "1vbot" && turn === playerSide && undoStack.length >= 2 ? 2 : 1;

    for (let i = 0; i < popCount && undoStack.length > 0; i++) {
      redoStack.push(captureUndoSnapshot());
      const prevSnap = undoStack.pop();
      restoreUndoSnapshot(prevSnap);
    }

    finishHistoryStepTransition();
  }

  function redoLastMove() {
    if (isWifiMode() || redoStack.length === 0) return;
    clearBotTimer();
    pendingPromotion = null;
    if (promoModal && !promoModal.hidden) {
      promoModal.classList.remove("is-open");
      promoModal.hidden = true;
    }

    const redoCount =
      mode === "1vbot" && turn === playerSide && redoStack.length >= 2 ? 2 : 1;

    for (let i = 0; i < redoCount && redoStack.length > 0; i++) {
      undoStack.push(captureUndoSnapshot());
      const nextSnap = redoStack.pop();
      restoreUndoSnapshot(nextSnap);
    }

    finishHistoryStepTransition();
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

  function populateHistoryTable(tbody, scrollWrap) {
    if (!tbody) return;
    tbody.innerHTML = "";
    if (!moveRecords.length) {
      const tr = document.createElement("tr");
      tr.className = "history-table-empty";
      const td = document.createElement("td");
      td.colSpan = 2;
      td.textContent = "No moves yet.";
      tr.appendChild(td);
      tbody.appendChild(tr);
      return;
    }

    const total = moveRecords.length;
    for (let i = 0; i < total; i += 2) {
      const moveNo = Math.floor(i / 2) + 1;
      const whiteRec = moveRecords[i];
      const blackRec = moveRecords[i + 1];

      const tr = document.createElement("tr");

      const tdW = document.createElement("td");
      if (whiteRec) {
        const numSpan = document.createElement("span");
        numSpan.className = "move-num-inline";
        numSpan.textContent = `${moveNo}.`;
        tdW.appendChild(numSpan);
        tdW.appendChild(document.createTextNode(whiteRec.shortText));
        if (i === total - 1) tdW.classList.add("is-latest");
      }
      tr.appendChild(tdW);

      const tdB = document.createElement("td");
      if (blackRec) {
        tdB.textContent = blackRec.shortText;
        if (i + 1 === total - 1) tdB.classList.add("is-latest");
      }
      tr.appendChild(tdB);

      tbody.appendChild(tr);
    }

    if (scrollWrap) {
      scrollWrap.scrollTop = scrollWrap.scrollHeight;
    }
  }

  function populateMobileHistoryStrip() {
    if (!mobileHistoryStrip) return;
    mobileHistoryStrip.innerHTML = "";
    if (!moveRecords.length) {
      const empty = document.createElement("span");
      empty.className = "mobile-history-empty";
      empty.textContent = "No moves yet";
      mobileHistoryStrip.appendChild(empty);
      return;
    }

    const total = moveRecords.length;
    for (let i = 0; i < total; i++) {
      const rec = moveRecords[i];
      const sideKey = rec.side === "b" && size === 14 ? "b4" : rec.side || "w";
      const sideLabel = getDisplaySideName(sideKey);
      const rawGlyph = PIECE_GLYPHS[rec.pieceType] || "";
      const shortStr = String(rec.shortText || "");
      const hasLeadingGlyph = Boolean(rawGlyph && shortStr.startsWith(rawGlyph));
      const moveLabel = hasLeadingGlyph ? shortStr.slice(rawGlyph.length) : shortStr;

      const chip = document.createElement("span");
      chip.className = `mobile-move-chip side-${sideKey}${i === total - 1 ? " is-latest" : ""}`;
      chip.setAttribute("aria-label", `${i + 1}. ${sideLabel} ${moveLabel}`);

      const num = document.createElement("span");
      num.className = "mobile-move-num";
      num.textContent = `${i + 1}.`;
      chip.appendChild(num);

      if (rawGlyph) {
        const pieceBadge = document.createElement("span");
        pieceBadge.className = `mobile-move-piece side-${sideKey}`;
        pieceBadge.setAttribute("title", sideLabel);
        // Append U+FE0E text presentation selector so mobile OSes respect CSS color
        // instead of substituting a fixed-color emoji glyph.
        pieceBadge.textContent = `${rawGlyph}\uFE0E`;
        chip.appendChild(pieceBadge);
      }

      chip.appendChild(document.createTextNode(moveLabel));
      mobileHistoryStrip.appendChild(chip);
    }
    mobileHistoryStrip.scrollLeft = mobileHistoryStrip.scrollWidth;
  }

  function renderHistory() {
    if (!hasDom) return;
    if (moveCountLabel) {
      moveCountLabel.textContent = `${moveHistory.length} ${moveHistory.length === 1 ? "move" : "moves"}`;
    }

    const useTwoColTable = size === 8 && !isThreePlayerMode() && !isFourPlayerMode();

    populateMobileHistoryStrip();

    if (isThreePlayerMode()) {
      if (historyCard) historyCard.hidden = true;
      if (historyList) historyList.innerHTML = "";
      if (historyTableBody) historyTableBody.innerHTML = "";
    } else if (useTwoColTable) {
      if (historyCard) historyCard.hidden = false;
      if (historyTableWrap) historyTableWrap.hidden = false;
      if (historyList) historyList.hidden = true;
      populateHistoryTable(historyTableBody, historyTableWrap);
    } else {
      if (historyCard) historyCard.hidden = false;
      if (historyTableWrap) historyTableWrap.hidden = true;
      if (historyList) historyList.hidden = false;
      populateHistoryTarget(historyList);
    }

    if (useTwoColTable) {
      if (modalHistoryTableWrap) modalHistoryTableWrap.hidden = false;
      if (modalHistoryList) modalHistoryList.hidden = true;
      populateHistoryTable(modalHistoryTableBody, modalHistoryTableWrap);
    } else {
      if (modalHistoryTableWrap) modalHistoryTableWrap.hidden = true;
      if (modalHistoryList) modalHistoryList.hidden = false;
      populateHistoryTarget(modalHistoryList);
    }

    syncUndoButtonState();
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
    grid.appendChild(makeRow("Mode", mSel));

    const vSel = document.createElement("select");
    for (const opt of Array.from(fourPlayerVariantSelect?.options || [])) {
      const o = document.createElement("option");
      o.value = opt.value;
      o.textContent = opt.textContent;
      o.selected = opt.value === (fourPlayerVariantSelect?.value || fourPlayerVariant);
      vSel.appendChild(o);
    }
    const vWrap = makeRow("Format", vSel);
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

    optionsModalBody.appendChild(grid);

    const customTimePanel = document.createElement("div");
    customTimePanel.className = "sub-panel";
    customTimePanel.hidden = mSel.value === "1vbot" || tSel.value !== "custom";
    const customGrid = document.createElement("div");
    customGrid.className = "form-grid";
    const customMinsInp = document.createElement("input");
    customMinsInp.type = "number";
    customMinsInp.min = "1";
    customMinsInp.max = "180";
    customMinsInp.step = "1";
    customMinsInp.inputMode = "numeric";
    customMinsInp.value = String(customTimeConfig.minutes);
    customGrid.appendChild(makeRow("Minutes per side", customMinsInp));
    const customIncInp = document.createElement("input");
    customIncInp.type = "number";
    customIncInp.min = "0";
    customIncInp.max = "60";
    customIncInp.step = "1";
    customIncInp.inputMode = "numeric";
    customIncInp.value = String(customTimeConfig.incSec);
    customGrid.appendChild(makeRow("Increment (seconds)", customIncInp));
    customTimePanel.appendChild(customGrid);
    optionsModalBody.appendChild(customTimePanel);

    const botPanel = document.createElement("div");
    botPanel.className = "sub-panel";
    botPanel.hidden = mSel.value !== "1vbot";
    const botGrid = document.createElement("div");
    botGrid.className = "form-grid";

    const sideSel = document.createElement("select");
    for (const [val, txt] of [
      ["w", "White"],
      ["b", "Black"],
      ["random", "Random"],
    ]) {
      const o = document.createElement("option");
      o.value = val;
      o.textContent = txt;
      o.selected = val === (botSideSelect?.value || playerSidePref);
      sideSel.appendChild(o);
    }
    botGrid.appendChild(makeRow("Side", sideSel));

    botPanel.appendChild(botGrid);
    optionsModalBody.appendChild(botPanel);

    mSel.addEventListener("change", () => {
      const val = mSel.value;
      vWrap.hidden = !(val === "4p" || val === "wifi4");
      tWrap.hidden = val === "1vbot";
      customTimePanel.hidden = val === "1vbot" || tSel.value !== "custom";
      botPanel.hidden = val !== "1vbot";
    });
    tSel.addEventListener("change", () => {
      customTimePanel.hidden = mSel.value === "1vbot" || tSel.value !== "custom";
    });

    optionsModal._readDraft = () => {
      if (modeSelect) modeSelect.value = mSel.value;
      if (fourPlayerVariantSelect) fourPlayerVariantSelect.value = vSel.value;
      if (mSel.value !== "1vbot" && tSel.value === "custom") {
        const rawMins = Number(customMinsInp.value);
        const rawInc = Number(customIncInp.value);
        if (
          Number.isFinite(rawMins) &&
          Number.isInteger(rawMins) &&
          rawMins >= 1 &&
          rawMins <= 180 &&
          Number.isFinite(rawInc) &&
          Number.isInteger(rawInc) &&
          rawInc >= 0 &&
          rawInc <= 60
        ) {
          customTimeConfig = { minutes: rawMins, incSec: rawInc };
          if (typeof localStorage !== "undefined") {
            try {
              localStorage.setItem(CUSTOM_TIME_STORAGE_KEY, JSON.stringify(customTimeConfig));
            } catch {
              // Ignore storage errors
            }
          }
        }
      }
      if (timeControlSelect && mSel.value !== "1vbot") {
        activeTimeKey = tSel.value;
        timeControlSelect.value = tSel.value;
      }
      if (botSideSelect) botSideSelect.value = sideSel.value;
      syncConfigUI();
    };

    openModalSheet(optionsModal);
  }

  function openMovesModal() {
    if (!hasDom || !movesModal) return;
    renderHistory();
    openModalSheet(movesModal);
  }

  function getPieceBacklightClass() {
    return "";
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
      pieceFill: "#facc15",
      pieceStroke: "#3b2504",
    },
    azure: {
      light: "#dceaf8",
      dark: "#6b9ed4",
      tokenFill: "#6ba4e8",
      tokenStroke: "#10325e",
      pieceFill: "#2563eb",
      pieceStroke: "#0b1e40",
    },
    crimson: {
      light: "#f4d8dc",
      dark: "#c46b73",
      tokenFill: "#e06c75",
      tokenStroke: "#5c1117",
      pieceFill: "#dc2626",
      pieceStroke: "#3f090e",
    },
  };

  const BOARD_STYLE_PALETTES_3P = {
    classic: SECTOR_PALETTE_3P,
    emerald: {
      gold: {
        ...SECTOR_PALETTE_3P.gold,
        light: "#eeeed2",
        dark: "#9fa862",
      },
      azure: {
        ...SECTOR_PALETTE_3P.azure,
        light: "#e4f0e8",
        dark: "#6f9b78",
      },
      crimson: {
        ...SECTOR_PALETTE_3P.crimson,
        light: "#f0e8df",
        dark: "#b07b6b",
      },
    },
    slate: {
      gold: {
        ...SECTOR_PALETTE_3P.gold,
        light: "#e7e4dc",
        dark: "#8e9489",
      },
      azure: {
        ...SECTOR_PALETTE_3P.azure,
        light: "#dce6f2",
        dark: "#5d7ea3",
      },
      crimson: {
        ...SECTOR_PALETTE_3P.crimson,
        light: "#e6dde4",
        dark: "#856a7c",
      },
    },
    midnight: {
      gold: {
        ...SECTOR_PALETTE_3P.gold,
        light: "#d4ccb6",
        dark: "#6b5d3e",
      },
      azure: {
        ...SECTOR_PALETTE_3P.azure,
        light: "#c4d0de",
        dark: "#3b526b",
      },
      crimson: {
        ...SECTOR_PALETTE_3P.crimson,
        light: "#d6c2c6",
        dark: "#643a41",
      },
    },
  };

  function getSectorPalette3p(sector) {
    const themeMap = BOARD_STYLE_PALETTES_3P[currentBoardStyle] || SECTOR_PALETTE_3P;
    return themeMap[sector] || SECTOR_PALETTE_3P[sector] || SECTOR_PALETTE_3P.gold;
  }

  function renderSquareHexBoard3p() {
    if (!hasDom || !boardEl) return;
    boardEl.className = "board square-hex-board board-96-3p dekle-96-board";
    boardEl.innerHTML = "";

    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "-232 -232 464 464");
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
      const pal = getSectorPalette3p(sector);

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
          const isLastFrom =
            lastMove &&
            lastMove.from.sector === sector &&
            lastMove.from.row === row &&
            lastMove.from.col === col;
          const isLastTo =
            lastMove &&
            lastMove.to.sector === sector &&
            lastMove.to.row === row &&
            lastMove.to.col === col;
          const isLast = Boolean(isLastFrom || isLastTo);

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
          const polyFill = isSelected
            ? "#ffe066"
            : isLastTo
              ? "#f2c94c"
              : isLastFrom
                ? "#e0be62"
                : isLight
                  ? pal.light
                  : pal.dark;
          poly.setAttribute("fill", polyFill);
          poly.setAttribute("stroke", isLastTo ? "#b45309" : isLastFrom ? "#ca8a04" : "#2a180d");
          poly.setAttribute("stroke-width", isLastTo ? "2.4" : isLastFrom ? "1.9" : "1.05");

          const classes = [
            "sq-3p",
            `sq-3p-${sector}`,
            `wedge-${kiteIdx}`,
            isLight ? "light" : "dark",
          ];
          if (isLast) classes.push("last-move");
          if (isLastFrom) classes.push("last-move-from");
          if (isLastTo) classes.push("last-move-to");
          if (isSelected) classes.push("selected");
          if (isCheckedKing) classes.push("in-check");
          poly.setAttribute("class", classes.join(" "));
          poly.addEventListener("click", () => onSquare3pClick(sector, row, col));
          if (canDrag3p(sector, row, col)) {
            poly.style.cursor = "grab";
            poly.addEventListener("pointerdown", (ev) => {
              if (!canDrag3p(sector, row, col)) return;
              const p = sectorBoard.get(square3pKey(sector, row, col));
              if (!p) return;
              const svgEl = boardEl?.querySelector("svg");
              const rect = svgEl ? svgEl.getBoundingClientRect() : null;
              const approxSqPx = rect ? rect.width / 12.5 : 32;
              startPotentialDrag(ev, {
                is3p: true,
                from: { sector, row, col },
                piece: p,
                legalMoves: getLegalMoves3pForCoord(sector, row, col),
                sqPx: approxSqPx,
                rotDeg: 0,
              });
            });
          }
          sectorGroup.appendChild(poly);

          const isLegalDest = legalMovesForSelected.some(
            (m) => m.to.sector === sector && m.to.row === row && m.to.col === col
          );
          if (isLegalDest) {
            if (piece && (piece.neutral || piece.color !== turn)) {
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
            const cellSpan = Math.max(15, Math.min(26, Math.min(wEdge, hEdge) * 0.8));
            const pPal = getSectorPalette3p(piece.color);
            const glyphFill = piece.neutral ? "#64748b" : pPal.pieceFill;
            const glyphStroke = piece.neutral ? "#1e293b" : pPal.pieceStroke;

            const tokenG = document.createElementNS(ns, "g");
            tokenG.setAttribute("data-piece-3p", square3pKey(sector, row, col));
            const pieceClasses = ["sq-3p-piece-img", "is-glyph-only"];
            if (piece.neutral) pieceClasses.push("neutral-piece");
            if (isCustomSvgPieceStyle()) pieceClasses.push("is-custom-svg");
            tokenG.setAttribute("class", pieceClasses.join(" "));
            tokenG.style.pointerEvents = "none";

            if (isCustomSvgPieceStyle()) {
              const svgSize = cellSpan * 1.02;
              const scale = svgSize / 100;
              const innerG = document.createElementNS(ns, "g");
              innerG.setAttribute(
                "transform",
                `translate(${(cx - svgSize / 2).toFixed(2)}, ${(cy - svgSize / 2).toFixed(2)}) scale(${scale.toFixed(4)})`
              );
              innerG.setAttribute("fill", glyphFill);
              innerG.setAttribute("stroke", glyphStroke);
              innerG.setAttribute("stroke-width", "4.5");
              innerG.setAttribute("stroke-linejoin", "round");
              innerG.setAttribute("stroke-linecap", "round");
              innerG.innerHTML = getCustomPieceInnerSvg(piece.type, currentPieceStyle, glyphStroke);
              tokenG.appendChild(innerG);
            } else {
              const glyph = getPieceGlyphForStyle(piece.type);
              const fontSize = cellSpan * 0.98;
              const text = document.createElementNS(ns, "text");
              text.setAttribute("x", cx.toFixed(2));
              text.setAttribute("y", (cy + fontSize * 0.34).toFixed(2));
              text.setAttribute("text-anchor", "middle");
              text.setAttribute("font-size", fontSize.toFixed(2));
              text.setAttribute("font-weight", "700");
              text.setAttribute("font-family", "system-ui, -apple-system, sans-serif");
              text.setAttribute("fill", glyphFill);
              text.setAttribute("stroke", glyphStroke);
              text.setAttribute("stroke-width", "0.95");
              text.setAttribute("paint-order", "stroke fill");
              text.setAttribute("stroke-linejoin", "round");
              text.textContent = glyph;
              tokenG.appendChild(text);
            }

            const shouldAnim3p =
              pendingMoveAnim &&
              pendingMoveAnim.is3p &&
              pendingMoveAnim.to.sector === sector &&
              pendingMoveAnim.to.row === row &&
              pendingMoveAnim.to.col === col &&
              !(typeof window !== "undefined" &&
                window.matchMedia &&
                window.matchMedia("(prefers-reduced-motion: reduce)").matches);
            if (shouldAnim3p) {
              const fromMap = mapCellToKite(
                pendingMoveAnim.from.sector,
                pendingMoveAnim.from.row,
                pendingMoveAnim.from.col
              );
              const fromQuad = getKiteQuad(
                fromMap.kiteIdx,
                fromMap.uIdx,
                fromMap.vIdx,
                HEX_OUTER_RADIUS
              );
              const dx = fromQuad.cx - cx;
              const dy = fromQuad.cy - cy;
              pendingMoveAnim = null;
              tokenG.style.transform = `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px)`;
              tokenG.style.transition = "none";
              if (typeof requestAnimationFrame === "function") {
                requestAnimationFrame(() => {
                  tokenG.style.transition = "transform 170ms cubic-bezier(0.22, 1, 0.36, 1)";
                  tokenG.style.transform = "translate(0px, 0px)";
                });
              }
            }

            sectorGroup.appendChild(tokenG);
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

    const activeAnim =
      pendingMoveAnim &&
      !pendingMoveAnim.is3p &&
      !(
        typeof window !== "undefined" &&
        window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        ? pendingMoveAnim
        : null;
    if (pendingMoveAnim && !pendingMoveAnim.is3p) {
      pendingMoveAnim = null;
    }

    const cells = getBoardCells();
    const total = cells.length;
    const boardDimPx =
      boardEl.clientWidth || parseFloat(boardEl.style.width) || 440;
    const sqPx = boardDimPx / size;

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
      sq.dataset.r = String(r);
      sq.dataset.c = String(c);

      const isLastFrom =
        lastMove && lastMove.from.r === r && lastMove.from.c === c;
      const isLastTo =
        lastMove && lastMove.to.r === r && lastMove.to.c === c;
      if (isLastFrom || isLastTo) {
        sq.classList.add("last-move");
        if (isLastFrom) sq.classList.add("last-move-from");
        if (isLastTo) sq.classList.add("last-move-to");
      }

      if (selected && selected.r === r && selected.c === c) {
        sq.classList.add("selected");
      }

      if (legalMovesForSelected.some((m) => m.to.r === r && m.to.c === c)) {
        sq.classList.add("legal-dot");
      }

      const piece = board[r][c];
      const rotDeg = getPieceRotationDeg();
      if (piece) {
        if (piece.type === "k" && checkedSides.has(piece.color)) {
          sq.classList.add("in-check");
        }
        const span = document.createElement("span");
        span.className = `piece ${getPieceColorClass(piece.color)}`;
        if (size === 14 && eliminated4p[piece.color] && !isPieceActive4p(piece)) {
          span.classList.add("eliminated-piece");
        }
        span.style.setProperty("--piece-rot", `${rotDeg}deg`);
        if (isCustomSvgPieceStyle()) {
          const pal =
            size === 14 && eliminated4p[piece.color] && !isPieceActive4p(piece)
              ? PIECE_PALETTE_2P4P.neutral
              : getPiecePalette2p4p(piece.color);
          span.classList.add("is-custom-svg");
          span.innerHTML = buildCustomPieceSvgHtml(
            piece.type,
            currentPieceStyle,
            pal.fill,
            pal.stroke,
            3.6
          );
        } else {
          span.textContent = getPieceGlyphForStyle(piece.type);
        }

        if (activeAnim && activeAnim.to.r === r && activeAnim.to.c === c) {
          const fromR = rotated ? size - 1 - activeAnim.from.r : activeAnim.from.r;
          const fromC = rotated ? size - 1 - activeAnim.from.c : activeAnim.from.c;
          const toR = rotated ? size - 1 - activeAnim.to.r : activeAnim.to.r;
          const toC = rotated ? size - 1 - activeAnim.to.c : activeAnim.to.c;
          const dx = (fromC - toC) * sqPx;
          const dy = (fromR - toR) * sqPx;
          if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
            sq.classList.add("is-animating-to");
            span.classList.add("piece-gliding");
            span.style.transition = "none";
            span.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) rotate(${rotDeg}deg)`;
            if (typeof requestAnimationFrame === "function") {
              requestAnimationFrame(() => {
                span.style.transition = "transform 170ms cubic-bezier(0.22, 1, 0.36, 1)";
                span.style.transform = `translate3d(0px, 0px, 0) rotate(${rotDeg}deg)`;
                setTimeout(() => {
                  sq.classList.remove("is-animating-to");
                  span.classList.remove("piece-gliding");
                  span.style.transition = "";
                  span.style.transform = "";
                }, 190);
              });
            }
          }
        }

        sq.appendChild(span);

        if (canDrag2p4p(r, c)) {
          sq.classList.add("is-draggable");
          sq.addEventListener("pointerdown", (ev) => {
            if (!canDrag2p4p(r, c)) return;
            const currentPiece = board[r][c];
            if (!currentPiece) return;
            const liveSqPx = sq.getBoundingClientRect().width || sqPx;
            startPotentialDrag(ev, {
              is3p: false,
              from: { r, c },
              piece: currentPiece,
              legalMoves: getLegalMovesForSquare(r, c),
              sqPx: liveSqPx,
              rotDeg,
            });
          });
        }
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

  function getHotspotPlugin() {
    if (typeof window === "undefined") return null;
    return window.Capacitor?.Plugins?.ChesspotHotspot || null;
  }

  function generateRoomCode() {
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "";
    for (let i = 0; i < 4; i++) {
      code += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
    return code;
  }

  function ensureRoomCode() {
    const existing = (roomInput?.value || "").trim().toUpperCase();
    if (existing) return existing;
    const generated = generateRoomCode();
    if (roomInput) roomInput.value = generated;
    return generated;
  }

  function getSavedHotspotHost() {
    if (typeof localStorage === "undefined") return "";
    try {
      return (localStorage.getItem(HOTSPOT_HOST_KEY) || "").trim();
    } catch {
      return "";
    }
  }

  function saveHotspotHost(val) {
    if (typeof localStorage === "undefined") return;
    try {
      localStorage.setItem(HOTSPOT_HOST_KEY, String(val || "").trim());
    } catch {
      // Ignore storage errors
    }
  }

  function normalizeWsUrl(rawInput) {
    const trimmed = String(rawInput || "").trim();
    if (!trimmed) {
      if (typeof location !== "undefined" && /^https?:$/.test(location.protocol)) {
        const isLocalBundled =
          location.hostname === "localhost" ||
          location.hostname === "127.0.0.1" ||
          location.hostname === "";
        if (!isLocalBundled || !getHotspotPlugin()) {
          const proto = location.protocol === "https:" ? "wss:" : "ws:";
          return `${proto}//${location.host}`;
        }
      }
      return `ws://192.168.43.1:${HOTSPOT_DEFAULT_PORT}`;
    }

    if (/^wss?:\/\//i.test(trimmed)) {
      return trimmed.replace(/\/+$/, "");
    }
    if (/^https?:\/\//i.test(trimmed)) {
      return trimmed.replace(/^http/i, "ws").replace(/\/+$/, "");
    }
    // Strip accidental path/trailing slash and append default port if omitted.
    const hostPart = trimmed.split("/")[0].trim();
    if (!hostPart) return `ws://192.168.43.1:${HOTSPOT_DEFAULT_PORT}`;
    const hasPort = /:\d+$/.test(hostPart);
    return `ws://${hasPort ? hostPart : `${hostPart}:${HOTSPOT_DEFAULT_PORT}`}`;
  }

  function setMpStatus(text, kind = "idle") {
    mpStatusMessage = text;
    mpConnectionState = kind;
    if (mpStatus) mpStatus.textContent = text;
    const applyDot = (dot) => {
      if (!dot) return;
      dot.classList.toggle("is-connecting", kind === "connecting");
      dot.classList.toggle("is-connected", kind === "connected");
      dot.classList.toggle("is-error", kind === "error");
    };
    applyDot(mpStatusDot);
    applyDot(hotspotBannerDot);
    syncHotspotLandingBanner();
  }

  function syncHotspotLandingBanner() {
    if (!hasDom || !hotspotLandingBanner) return;
    const show = isWifiMode();
    hotspotLandingBanner.hidden = !show;
    if (!show) return;

    const isConnected = Boolean(ws && ws.readyState === WebSocket.OPEN);
    let label = "Tap to host or join a hotspot match";
    if (hotspotServerRunning && hotspotHostInfo) {
      const count = roomPlayersCount || (isConnected ? 1 : 0);
      const roomTag = currentRoomCode ? ` · Room ${currentRoomCode}` : "";
      label = `Hosting ${hotspotHostInfo.primaryIp}:${hotspotHostInfo.port}${roomTag} · ${count} connected`;
    } else if (isConnected) {
      const seatName = mySeat ? getDisplaySideName(mySeat) : "Joined";
      const roomTag = currentRoomCode ? `Room ${currentRoomCode}` : "Connected";
      label = `${roomTag} · ${seatName} · ${roomPlayersCount || 1} connected`;
    } else if (mpConnectionState === "connecting") {
      label = mpStatusMessage || "Connecting to hotspot room...";
    } else if (mpConnectionState === "error") {
      label = mpStatusMessage || "Hotspot disconnected · Tap to reconnect";
    }
    if (hotspotBannerText) hotspotBannerText.textContent = label;
  }

  function syncHotspotUI() {
    if (!hasDom) return;
    const isHost = mpRole === "host";
    const plugin = getHotspotPlugin();
    const isConnected = Boolean(ws && ws.readyState === WebSocket.OPEN);

    if (mpRoleHostBtn) {
      mpRoleHostBtn.classList.toggle("is-active", isHost);
      mpRoleHostBtn.setAttribute("aria-selected", String(isHost));
    }
    if (mpRoleJoinBtn) {
      mpRoleJoinBtn.classList.toggle("is-active", !isHost);
      mpRoleJoinBtn.setAttribute("aria-selected", String(!isHost));
    }
    if (mpHostPanel) mpHostPanel.hidden = !isHost;
    if (mpJoinPanel) mpJoinPanel.hidden = isHost;

    if (hostServerBtn) {
      if (hotspotServerRunning) {
        hostServerBtn.textContent = "Stop Hotspot Server";
        hostServerBtn.classList.remove("btn-primary");
        hostServerBtn.classList.add("btn-secondary");
      } else {
        hostServerBtn.textContent = "Start Hotspot Server";
        hostServerBtn.classList.add("btn-primary");
        hostServerBtn.classList.remove("btn-secondary");
      }
    }

    if (hostServerStateBadge) {
      hostServerStateBadge.textContent = hotspotServerRunning
        ? `Running · ${roomPlayersCount || 0} connected`
        : "Stopped";
    }

    if (hostInfoCard) {
      const showCard = Boolean(hotspotServerRunning && hotspotHostInfo);
      hostInfoCard.hidden = !showCard;
      if (showCard && hotspotHostInfo) {
        if (hostAddressDisplay) {
          hostAddressDisplay.textContent = `${hotspotHostInfo.primaryIp}:${hotspotHostInfo.port}`;
        }
        if (hostBrowserUrlHint) {
          hostBrowserUrlHint.textContent = `No app on a friend's phone? Open ${hotspotHostInfo.httpUrl} in their browser.`;
        }
      }
    }

    if (mpHostNote) {
      mpHostNote.hidden = !isHost || Boolean(plugin && hotspotServerRunning);
      if (isHost) {
        mpHostNote.textContent = plugin
          ? "Turn on Mobile Hotspot first (mobile data can be off), then tap Start Hotspot Server."
          : "Turn on Mobile Hotspot first. In-app hosting runs inside the Android APK; on a browser/PC, run node server.js and use Connect to Room.";
      }
    }

    if (joinBtn) {
      if (isConnected) {
        joinBtn.textContent = "Disconnect";
      } else if (isHost && hotspotServerRunning) {
        joinBtn.textContent = "Reconnect as Host";
      } else {
        joinBtn.textContent = "Connect to Room";
      }
    }

    if (mpStatus) mpStatus.textContent = mpStatusMessage;
    syncHotspotLandingBanner();
  }

  function setMpRole(nextRole) {
    mpRole = nextRole === "join" ? "join" : "host";
    if (typeof localStorage !== "undefined") {
      try {
        localStorage.setItem(HOTSPOT_ROLE_KEY, mpRole);
      } catch {
        // Ignore storage errors
      }
    }
    if (mpRole === "host") {
      ensureRoomCode();
    } else if (hostAddressInput && !hostAddressInput.value.trim()) {
      const saved = getSavedHotspotHost();
      if (saved) hostAddressInput.value = saved;
    }
    syncHotspotUI();
  }

  function applyRemoteTimePreset(timeKey, remoteCustom) {
    if (
      remoteCustom &&
      Number.isInteger(remoteCustom.minutes) &&
      remoteCustom.minutes >= 1 &&
      remoteCustom.minutes <= 180 &&
      Number.isInteger(remoteCustom.incSec) &&
      remoteCustom.incSec >= 0 &&
      remoteCustom.incSec <= 60
    ) {
      customTimeConfig = { minutes: remoteCustom.minutes, incSec: remoteCustom.incSec };
      syncCustomTimeOption();
    }
    if (typeof timeKey === "string" && timeKey) {
      activeTimeKey = timeKey;
      if (timeControlSelect) timeControlSelect.value = timeKey;
    }
  }

  function broadcastStartMatch() {
    if (!isWifiMode() || !ws || ws.readyState !== WebSocket.OPEN) return;
    ws.send(
      JSON.stringify({
        type: "start_match",
        mode,
        ruleset: fourPlayerVariant,
        timeKey: timeControlSelect?.value || activeTimeKey,
        customTime: activeTimeKey === "custom" ? { ...customTimeConfig } : null,
      })
    );
  }

  async function startHotspotServer() {
    const plugin = getHotspotPlugin();
    const room = ensureRoomCode();
    if (!plugin) {
      // Browser/desktop fallback: connect directly to the serving Node server.
      connectWifiRoom(`ws://${location.host}`);
      return;
    }

    setMpStatus("Starting hotspot server...", "connecting");
    try {
      const status = await plugin.startServer({ port: HOTSPOT_DEFAULT_PORT });
      hotspotServerRunning = Boolean(status?.running);
      hotspotHostInfo = status || {
        primaryIp: "192.168.43.1",
        port: HOTSPOT_DEFAULT_PORT,
        wsUrl: `ws://192.168.43.1:${HOTSPOT_DEFAULT_PORT}`,
        httpUrl: `http://192.168.43.1:${HOTSPOT_DEFAULT_PORT}`,
        ips: [],
      };
      syncHotspotUI();
      // Host connects over loopback so it never depends on hotspot hairpin routing.
      connectWifiRoom(`ws://127.0.0.1:${hotspotHostInfo.port}`);
      if (roomInput) roomInput.value = room;
    } catch (err) {
      hotspotServerRunning = false;
      hotspotHostInfo = null;
      const msg = err?.message || "Could not start hotspot server.";
      setMpStatus(msg, "error");
      syncHotspotUI();
    }
  }

  async function stopHotspotServer() {
    closeSocketSafely();
    const plugin = getHotspotPlugin();
    if (plugin) {
      try {
        await plugin.stopServer();
      } catch {
        // Ignore stop errors
      }
    }
    hotspotServerRunning = false;
    hotspotHostInfo = null;
    roomPlayersCount = 0;
    roomTakenSeats = [];
    currentRoomCode = "";
    mySeat = null;
    setMpStatus("Hotspot server stopped", "idle");
    syncConfigUI();
  }

  function isInActiveMatchScreen() {
    return Boolean(hasDom && matchScreen && matchScreen.classList.contains("is-active"));
  }

  function clearDisconnectGrace(seat) {
    if (!seat || !disconnectGrace.has(seat)) return false;
    disconnectGrace.delete(seat);
    if (disconnectGrace.size === 0 && disconnectTickId !== null) {
      clearInterval(disconnectTickId);
      disconnectTickId = null;
    }
    return true;
  }

  function clearAllDisconnectGrace() {
    disconnectGrace.clear();
    if (disconnectTickId !== null) {
      clearInterval(disconnectTickId);
      disconnectTickId = null;
    }
  }

  function getDisconnectCountdownText() {
    const now = Date.now();
    const parts = [];
    for (const [seat, expiresAt] of disconnectGrace.entries()) {
      const remMs = Math.max(0, expiresAt - now);
      parts.push(`${getDisplaySideName(seat)} left · Auto-win in ${formatDuration(remMs)}`);
    }
    return parts.join(" | ");
  }

  function forfeitDisconnectedSeat(seat) {
    clearDisconnectGrace(seat);
    if (gameOver || !isWifiMode() || !isInActiveMatchScreen()) return;
    if (!isSeatValidForCurrentMode(seat) || seat === mySeat) return;

    if (isThreePlayerMode()) {
      if (eliminated3p[seat]) return;
      eliminatePlayer3p(seat, "disconnected");
      const remaining = getActivePlayers3p();
      if (remaining.length === 1) {
        conclude3pLastPlayerWin(remaining[0], seat, "opponent disconnected (1 min timeout)");
      } else if (!gameOver && turn === seat) {
        turn = nextActiveSide3p(seat);
        updateStatus(`${getDisplaySideName(seat)} forfeited. ${getDisplaySideName(turn)} to move`);
      }
      renderHistory();
      renderScores3p();
      paintClocks();
      render();
      return;
    }

    if (isFourPlayerMode()) {
      if (eliminated4p[seat]) return;
      handleResignation4p(seat);
      if (gameOver) {
        updateStatus(`${getDisplaySideName(seat)} left (1 min timeout). Match over.`);
      }
      renderHistory();
      renderScores4p();
      paintClocks();
      render();
      return;
    }

    const winner = seat === "w" ? "b" : "w";
    gameOver = true;
    winnerSide = winner;
    clearAllDisconnectGrace();
    stopClocks();
    moveHistory.push(`${getDisplaySideName(seat)} disconnected (forfeit)`);
    updateStatus(`${getDisplaySideName(seat)} left. ${getDisplaySideName(winner)} wins!`);
    playSound("checkmate");
    renderHistory();
    paintClocks();
    render();
    showGameOverPopup({
      reason: "Disconnect Forfeit",
      title: `${getDisplaySideName(winner)} Wins`,
      summary: `${getDisplaySideName(seat)} left and did not reconnect within 1 minute.`,
    });
  }

  function updateDisconnectCountdowns() {
    if (gameOver || !isWifiMode() || !isInActiveMatchScreen()) {
      clearAllDisconnectGrace();
      return;
    }
    const now = Date.now();
    const expired = [];
    for (const [seat, expiresAt] of disconnectGrace.entries()) {
      if (now >= expiresAt) expired.push(seat);
    }
    for (const seat of expired) {
      forfeitDisconnectedSeat(seat);
    }
    if (!gameOver && disconnectGrace.size > 0) {
      updateStatus();
    } else if (disconnectGrace.size === 0 && disconnectTickId !== null) {
      clearInterval(disconnectTickId);
      disconnectTickId = null;
    }
  }

  function startDisconnectGrace(seat) {
    if (!isWifiMode() || !isInActiveMatchScreen() || gameOver) return;
    if (!seat || seat === mySeat || !isSeatValidForCurrentMode(seat)) return;
    if (isThreePlayerMode() && eliminated3p[seat]) return;
    if (isFourPlayerMode() && eliminated4p[seat]) return;
    if (disconnectGrace.has(seat)) return;

    disconnectGrace.set(seat, Date.now() + DISCONNECT_FORFEIT_MS);
    if (!isThreePlayerMode() && !isFourPlayerMode()) {
      stopClocks();
    }
    updateStatus();
    if (disconnectTickId === null) {
      disconnectTickId = setInterval(updateDisconnectCountdowns, 500);
    }
  }

  function closeSocketSafely() {
    wsSessionId += 1;
    clearAllDisconnectGrace();
    roomPlayersCount = 0;
    roomTakenSeats = [];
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

  function refreshSeatSelectLabels() {
    if (!seatSelect) return;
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
    const prev = seatSelect.value;
    seatSelect.innerHTML = "";
    for (const [val, label] of seats) {
      const opt = document.createElement("option");
      opt.value = val;
      const takenByOther = roomTakenSeats.includes(val) && val !== mySeat;
      opt.textContent = takenByOther ? `${label} (taken)` : label;
      seatSelect.appendChild(opt);
    }
    if (seats.some(([v]) => v === prev)) {
      seatSelect.value = prev;
    }
  }

  function connectWifiRoom(explicitWsUrl) {
    if (!hasDom || typeof WebSocket === "undefined") return;
    const room = ensureRoomCode();
    if (!room) {
      setMpStatus("Enter a room code first.", "error");
      return;
    }
    const chosenSeat = seatSelect?.value;
    if (!isSeatValidForCurrentMode(chosenSeat)) {
      setMpStatus("Select a valid seat for this mode.", "error");
      return;
    }

    let url = typeof explicitWsUrl === "string" ? explicitWsUrl.trim() : "";
    if (!url) {
      if (mpRole === "host" && hotspotServerRunning && hotspotHostInfo) {
        url = `ws://127.0.0.1:${hotspotHostInfo.port}`;
      } else if (mpRole === "join") {
        const rawHost = hostAddressInput?.value?.trim() || "";
        if (rawHost) saveHotspotHost(rawHost);
        url = normalizeWsUrl(rawHost);
      } else {
        url = normalizeWsUrl("");
      }
    }

    closeSocketSafely();
    const sessionId = wsSessionId;
    mySeat = chosenSeat;
    currentRoomCode = room;

    try {
      const socket = new WebSocket(url);
      ws = socket;
      setMpStatus(`Connecting to ${room} as ${getDisplaySideName(mySeat)}...`, "connecting");
      syncHotspotUI();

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
          roomPlayersCount = typeof msg.players === "number" ? msg.players : 1;
          roomTakenSeats = Array.isArray(msg.seats) ? msg.seats : mySeat ? [mySeat] : [];
          if (msg.mode && modeSelect && msg.mode !== mode && msg.mode.startsWith("wifi")) {
            mode = msg.mode;
            modeSelect.value = msg.mode;
          }
          if (msg.ruleset === "ffa" || msg.ruleset === "teams") {
            fourPlayerVariant = msg.ruleset;
            if (fourPlayerVariantSelect) fourPlayerVariantSelect.value = fourPlayerVariant;
          }
          const seatNames = roomTakenSeats.map((s) => getDisplaySideName(s)).join(", ");
          const countText = ` · ${roomPlayersCount} connected${seatNames ? ` (${seatNames})` : ""}`;
          setMpStatus(`Room ${room} · You: ${getDisplaySideName(mySeat)}${countText}`, "connected");
          refreshSeatSelectLabels();
          syncHotspotUI();
        } else if (msg.type === "peer_joined" || msg.type === "peer_left") {
          if (typeof msg.players === "number") roomPlayersCount = msg.players;
          if (Array.isArray(msg.seats)) roomTakenSeats = msg.seats;
          refreshSeatSelectLabels();
          if (msg.type === "peer_left" && msg.seat) {
            startDisconnectGrace(msg.seat);
          } else if (msg.type === "peer_joined" && msg.seat) {
            const wasWaiting = clearDisconnectGrace(msg.seat);
            if (wasWaiting && !gameOver) {
              if (disconnectGrace.size === 0 && !isThreePlayerMode() && !isFourPlayerMode()) {
                resumeClocks();
              }
              updateStatus();
            }
          }
          if (mySeat) {
            const seatNames = roomTakenSeats.map((s) => getDisplaySideName(s)).join(", ");
            const countText = ` · ${roomPlayersCount} connected${seatNames ? ` (${seatNames})` : ""}`;
            const eventNote = msg.type === "peer_left" && msg.seat
              ? ` · ${getDisplaySideName(msg.seat)} left`
              : "";
            setMpStatus(`Room ${room} · You: ${getDisplaySideName(mySeat)}${countText}${eventNote}`, "connected");
          }
          syncHotspotUI();
        } else if (msg.type === "seat_taken") {
          mySeat = null;
          if (typeof msg.players === "number") roomPlayersCount = msg.players;
          if (Array.isArray(msg.seats)) roomTakenSeats = msg.seats;
          refreshSeatSelectLabels();
          setMpStatus(
            `Seat ${getDisplaySideName(msg.seat)} is already taken in room ${room}.`,
            "error"
          );
          syncHotspotUI();
        } else if (msg.type === "start_match") {
          if (msg.mode && modeSelect && msg.mode.startsWith("wifi")) {
            mode = msg.mode;
            modeSelect.value = msg.mode;
          }
          if (msg.ruleset === "ffa" || msg.ruleset === "teams") {
            fourPlayerVariant = msg.ruleset;
            if (fourPlayerVariantSelect) fourPlayerVariantSelect.value = fourPlayerVariant;
          }
          applyRemoteTimePreset(msg.timeKey, msg.customTime);
          closeAllModalSheets();
          syncConfigUI();
          showScreen("match");
          resetMatch();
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
            const resignText = `${getDisplaySideName(msg.seat)} resigned`;
            moveHistory.push(resignText);
            moveRecords.push({ side: msg.seat, pieceType: "k", text: resignText, shortText: "Resign" });
            updateStatus(`${getDisplaySideName(msg.seat)} resigned. ${getDisplaySideName(winner)} wins!`);
            playSound("checkmate");
            renderHistory();
            paintClocks();
            render();
            showGameOverPopup({
              reason: "Resignation",
              title: `${getDisplaySideName(winner)} Wins`,
              summary: `${getDisplaySideName(msg.seat)} resigned.`,
            });
          }
        } else if (msg.type === "claim_victory" && msg.seat && isSeatValidForCurrentMode(msg.seat)) {
          claimVictory4pFfa(msg.seat);
        } else if (msg.type === "restart" || msg.type === "reset") {
          if (msg.ruleset === "ffa" || msg.ruleset === "teams") {
            fourPlayerVariant = msg.ruleset;
            if (fourPlayerVariantSelect) fourPlayerVariantSelect.value = fourPlayerVariant;
          }
          if (msg.timeKey) {
            applyRemoteTimePreset(msg.timeKey, msg.customTime);
          }
          syncConfigUI();
          resetMatch();
        }
      });

      socket.addEventListener("error", () => {
        if (sessionId !== wsSessionId || ws !== socket) return;
        setMpStatus("Could not reach host IP. Check hotspot connection.", "error");
        syncHotspotUI();
      });

      socket.addEventListener("close", () => {
        if (sessionId !== wsSessionId || ws !== socket) return;
        ws = null;
        roomPlayersCount = 0;
        roomTakenSeats = [];
        refreshSeatSelectLabels();
        if (mpConnectionState !== "error") {
          setMpStatus("Disconnected from room.", "idle");
        }
        syncHotspotUI();
      });
    } catch (err) {
      const detail = err && (err.message || err.name) ? ` (${err.message || err.name})` : "";
      setMpStatus(`Could not connect — check the Host IP.${detail}`, "error");
      syncHotspotUI();
    }
  }

  function triggerResignAction() {
    if (gameOver) return;
    pendingPromotion = null;
    if (promoModal && !promoModal.hidden) {
      promoModal.classList.remove("is-open");
      promoModal.hidden = true;
    }
    cancelActiveDrag(false);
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
      if (resigned4p[targetSide] || eliminated4p[targetSide]) return;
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
      const resignText = `${getDisplaySideName(targetSide)} resigned`;
      moveHistory.push(resignText);
      moveRecords.push({ side: targetSide, pieceType: "k", text: resignText, shortText: "Resign" });
      updateStatus(`${getDisplaySideName(targetSide)} resigned. ${getDisplaySideName(winner)} wins!`);
      playSound("checkmate");
      renderHistory();
      paintClocks();
      render();
      showGameOverPopup({
        reason: "Resignation",
        title: `${getDisplaySideName(winner)} Wins`,
        summary: `${getDisplaySideName(targetSide)} resigned.`,
      });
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
      ws.send(
        JSON.stringify({
          type: "restart",
          mode,
          ruleset: fourPlayerVariant,
          timeKey: timeControlSelect?.value || activeTimeKey,
          customTime: activeTimeKey === "custom" ? { ...customTimeConfig } : null,
        })
      );
    }
  }

  function destroy() {
    stopClocks();
    clearBotTimer();
    cancelActiveDrag(false);
    closeSocketSafely();
    const plugin = getHotspotPlugin();
    if (plugin && hotspotServerRunning) {
      try {
        plugin.stopServer();
      } catch {
        // Ignore teardown errors
      }
      hotspotServerRunning = false;
    }
    hideBackExitToast();
  }

  if (hasDom) {
    initThemeAndPreferences();

    themeLightBtn?.addEventListener("click", () => applyTheme("light", true));
    themeDarkBtn?.addEventListener("click", () => applyTheme("dark", true));
    themeSelect?.addEventListener("change", () => applyTheme(themeSelect.value, true));

    if (boardStyleGroup) {
      for (const btn of boardStyleGroup.querySelectorAll("[data-board-style-choice]")) {
        btn.addEventListener("click", () => {
          applyBoardStyle(btn.getAttribute("data-board-style-choice"), true);
        });
      }
    }

    if (pieceStyleGroup) {
      for (const btn of pieceStyleGroup.querySelectorAll("[data-piece-style-choice]")) {
        btn.addEventListener("click", () => {
          applyPieceStyle(btn.getAttribute("data-piece-style-choice"), true);
        });
      }
    }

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

    const launchMatchNow = () => {
      getAudioContext();
      syncConfigUI();
      showScreen("match");
      resetMatch();
      if (isWifiMode()) {
        broadcastStartMatch();
      }
    };

    const goToSetup = leaveMatchToHome;

    // Landing Settings Sheet (Preferences Only)
    const openPreferencesSheet = () => openModalSheet(preferencesModal);
    const closePreferencesSheet = () => closeModalSheet(preferencesModal);
    openConfigBtn?.addEventListener("click", openPreferencesSheet);
    closePreferencesModalBtn?.addEventListener("click", closePreferencesSheet);
    donePreferencesModalBtn?.addEventListener("click", closePreferencesSheet);

    // Adjust Mode Sheet (Match Configuration Only)
    const openConfigSheet = () => openModalSheet(configModal);
    const closeConfigSheet = () => {
      syncConfigUI();
      closeModalSheet(configModal);
    };
    openConfigInlineBtn?.addEventListener("click", openConfigSheet);
    closeConfigModalBtn?.addEventListener("click", closeConfigSheet);
    doneConfigModalBtn?.addEventListener("click", closeConfigSheet);

    const startMatchWithPreset = (presetKey) => {
      const isSolo = mode === "1vbot";
      const resolvedKey = isSolo ? "none" : presetKey || timeControlSelect?.value || activeTimeKey;
      activeTimeKey = resolvedKey;
      if (timeControlSelect) {
        timeControlSelect.value = resolvedKey;
      }
      syncTimerGridUI();
      launchMatchNow();
    };

    // 8-Tile Even Timer Grid (direct start from landing page)
    if (timerGrid) {
      const tiles = timerGrid.querySelectorAll("[data-time-preset]");
      for (const tile of tiles) {
        tile.addEventListener("click", () => {
          const preset = tile.getAttribute("data-time-preset");
          if (preset === "custom") {
            openCustomTimeSheet();
          } else {
            startMatchWithPreset(preset);
          }
        });
      }
    }

    // 8-Tile Even Elo Grid (direct start in Solo vs. Engine)
    if (eloGrid) {
      const eloTiles = eloGrid.querySelectorAll("[data-elo]");
      for (const tile of eloTiles) {
        tile.addEventListener("click", () => {
          const val = Number(tile.getAttribute("data-elo"));
          if (Number.isFinite(val) && val > 0) {
            setActiveElo(val);
            startMatchWithPreset("none");
          }
        });
      }
    }

    // Legacy fallback trigger kept wired if present
    soloStartTriggerBtn?.addEventListener("click", () => {
      startMatchWithPreset("none");
    });

    // Custom Time Control Sheet (direct start after applying)
    customMinutesInput?.addEventListener("input", syncCustomTimePreview);
    customIncrementInput?.addEventListener("input", syncCustomTimePreview);
    const closeCustomSheet = () => closeModalSheet(customTimeModal);
    closeCustomTimeBtn?.addEventListener("click", closeCustomSheet);
    cancelCustomTimeBtn?.addEventListener("click", closeCustomSheet);
    applyCustomTimeBtn?.addEventListener("click", () => {
      const rawMins = Number(customMinutesInput?.value);
      const rawInc = Number(customIncrementInput?.value);
      if (
        !Number.isFinite(rawMins) ||
        rawMins < 1 ||
        rawMins > 180 ||
        !Number.isInteger(rawMins) ||
        !Number.isFinite(rawInc) ||
        rawInc < 0 ||
        rawInc > 60 ||
        !Number.isInteger(rawInc)
      ) {
        if (customTimeError) {
          customTimeError.textContent = "Enter whole minutes (1–180) and increment seconds (0–60).";
          customTimeError.hidden = false;
        }
        return;
      }

      customTimeConfig = { minutes: rawMins, incSec: rawInc };
      if (typeof localStorage !== "undefined") {
        try {
          localStorage.setItem(CUSTOM_TIME_STORAGE_KEY, JSON.stringify(customTimeConfig));
        } catch {
          // Ignore storage errors
        }
      }
      activeTimeKey = "custom";
      if (timeControlSelect) timeControlSelect.value = "custom";
      syncCustomTimeOption();
      syncTimerGridUI();
      closeModalSheet(customTimeModal, () => {
        startMatchWithPreset("custom");
      });
    });

    // Match Confirmation Sheet
    const closeConfirmSheet = () => closeModalSheet(confirmMatchModal);
    closeConfirmModalBtn?.addEventListener("click", closeConfirmSheet);
    cancelConfirmBtn?.addEventListener("click", closeConfirmSheet);
    confirmStartBtn?.addEventListener("click", () => {
      closeModalSheet(confirmMatchModal, launchMatchNow);
    });

    // New Match Confirmation Sheet (for Bottom Dock New button)
    const closeConfirmNewGameSheet = () => closeModalSheet(confirmNewGameModal);
    closeConfirmNewGameBtn?.addEventListener("click", closeConfirmNewGameSheet);
    cancelNewGameBtn?.addEventListener("click", closeConfirmNewGameSheet);
    confirmNewGameBtn?.addEventListener("click", () => {
      closeModalSheet(confirmNewGameModal, () => triggerNewGameAction());
    });

    // Resign Confirmation Sheet
    const openConfirmResignSheet = () => {
      if (gameOver) return;
      const targetSide = isWifiMode() && mySeat ? mySeat : turn;
      if (confirmResignText) {
        confirmResignText.textContent = `Are you sure you want to resign as ${getDisplaySideName(targetSide)}?`;
      }
      openModalSheet(confirmResignModal);
    };
    const closeConfirmResignSheet = () => closeModalSheet(confirmResignModal);
    closeConfirmResignBtn?.addEventListener("click", closeConfirmResignSheet);
    cancelResignBtn?.addEventListener("click", closeConfirmResignSheet);
    confirmResignBtn?.addEventListener("click", () => {
      closeModalSheet(confirmResignModal, () => triggerResignAction());
    });

    // Centered Game Over / Result Popup
    const closeGameOverSheet = () => closeModalSheet(gameOverModal);
    closeGameOverBtn?.addEventListener("click", closeGameOverSheet);
    gameOverRematchBtn?.addEventListener("click", () => {
      triggerNewGameAction();
    });
    gameOverConfigureBtn?.addEventListener("click", () => {
      closeModalSheet(gameOverModal, goToSetup);
    });

    const closePromoSheet = () => {
      pendingPromotion = null;
      closeModalSheet(promoModal);
    };
    cancelPromoBtn?.addEventListener("click", closePromoSheet);

    closeConfirmExitBtn?.addEventListener("click", closeConfirmExitSheet);
    cancelExitBtn?.addEventListener("click", closeConfirmExitSheet);
    confirmExitBtn?.addEventListener("click", confirmExitOrLeave);

    // Backdrop click-to-dismiss for all non-mandatory sheets
    for (const [sheetEl, onClose] of [
      [promoModal, closePromoSheet],
      [confirmExitModal, closeConfirmExitSheet],
      [preferencesModal, closePreferencesSheet],
      [configModal, closeConfigSheet],
      [customTimeModal, closeCustomSheet],
      [confirmMatchModal, closeConfirmSheet],
      [confirmNewGameModal, closeConfirmNewGameSheet],
      [confirmResignModal, closeConfirmResignSheet],
      [gameOverModal, closeGameOverSheet],
      [optionsModal, () => closeModalSheet(optionsModal)],
      [movesModal, () => closeModalSheet(movesModal)],
    ]) {
      sheetEl?.addEventListener("click", (ev) => {
        if (ev.target === sheetEl) onClose();
      });
    }

    // Escape key closes topmost open sheet
    document?.addEventListener("keydown", (ev) => {
      if (ev.key !== "Escape") return;
      const orderedSheets = [
        [promoModal, closePromoSheet],
        [confirmExitModal, closeConfirmExitSheet],
        [confirmResignModal, closeConfirmResignSheet],
        [confirmNewGameModal, closeConfirmNewGameSheet],
        [gameOverModal, closeGameOverSheet],
        [confirmMatchModal, closeConfirmSheet],
        [customTimeModal, closeCustomSheet],
        [preferencesModal, closePreferencesSheet],
        [configModal, closeConfigSheet],
        [optionsModal, () => closeModalSheet(optionsModal)],
        [movesModal, () => closeModalSheet(movesModal)],
      ];
      for (const [el, handler] of orderedSheets) {
        if (el && !el.hidden) {
          ev.preventDefault();
          handler();
          break;
        }
      }
    });

    // Browser / WebView back navigation guard.
    // Chrome Android skips pushState entries created without a user gesture
    // ("History Manipulation Intervention"), so also push once on first tap.
    armBackNavigationGuard();
    document?.addEventListener(
      "pointerdown",
      () => {
        if (!gestureGuardDone && !allowNextBackExit) {
          gestureGuardDone = true;
          backGuardActive = false;
          armBackNavigationGuard();
        }
      },
      { once: true, capture: true, passive: true }
    );
    window?.addEventListener("popstate", () => {
      backGuardActive = false;
      exitGuardDepth = Math.max(0, exitGuardDepth - 1);
      if (allowNextBackExit) {
        allowNextBackExit = false;
        return;
      }
      handleBackButtonAction();
    });

    // Expose hook so native Android MainActivity.java can invoke it directly without plugins.
    if (typeof window !== "undefined") {
      window.__chesspotHandleBack = handleBackButtonAction;
    }

    // Capacitor Android native hardware/gesture back button (@capacitor/app),
    // with brief retries in case the native plugin bridge attaches after script eval.
    let capBackBound = false;
    const bindCapacitorBackListener = () => {
      if (capBackBound || typeof window === "undefined") return true;
      const capApp = window.Capacitor?.Plugins?.App;
      if (capApp && typeof capApp.addListener === "function") {
        try {
          capApp.addListener("backButton", () => {
            handleBackButtonAction();
          });
          capBackBound = true;
          return true;
        } catch {
          return false;
        }
      }
      return false;
    };
    if (!bindCapacitorBackListener()) {
      window?.addEventListener("load", bindCapacitorBackListener, { once: true });
      document?.addEventListener("deviceready", bindCapacitorBackListener, { once: true });
      for (const delay of [200, 600, 1500]) {
        setTimeout(bindCapacitorBackListener, delay);
      }
    }

    // Cordova / legacy Android WebView backbutton event fallback
    document?.addEventListener(
      "backbutton",
      (ev) => {
        if (ev && typeof ev.preventDefault === "function") ev.preventDefault();
        handleBackButtonAction();
      },
      false
    );

    window?.addEventListener("resize", () => {
      applyResponsiveViewportSizing();
    });

    let modeAutoCloseTimer = null;
    const selectModeFromSheet = (nextMode) => {
      if (modeAutoCloseTimer) {
        clearTimeout(modeAutoCloseTimer);
        modeAutoCloseTimer = null;
      }
      if (modeSelect && nextMode) {
        modeSelect.value = nextMode;
      }
      syncConfigUI();
      if (!isWifiMode() && configModal && !configModal.hidden) {
        modeAutoCloseTimer = setTimeout(() => {
          modeAutoCloseTimer = null;
          if (!isWifiMode() && configModal && !configModal.hidden) {
            closeModalSheet(configModal);
          }
        }, 90);
      }
    };

    modeSelect?.addEventListener("change", () => {
      selectModeFromSheet(modeSelect.value);
    });
    if (modeTileList) {
      for (const tile of modeTileList.querySelectorAll("[data-mode-choice]")) {
        tile.addEventListener("click", () => {
          selectModeFromSheet(tile.getAttribute("data-mode-choice"));
        });
      }
    }

    if (landingSideGroup) {
      for (const btn of landingSideGroup.querySelectorAll("[data-bot-side-choice]")) {
        btn.addEventListener("click", () => {
          const val = btn.getAttribute("data-bot-side-choice");
          if (botSideSelect && val) botSideSelect.value = val;
          syncConfigUI();
        });
      }
    }

    if (landingFormatGroup) {
      for (const btn of landingFormatGroup.querySelectorAll("[data-format-choice]")) {
        btn.addEventListener("click", () => {
          const val = btn.getAttribute("data-format-choice");
          if (fourPlayerVariantSelect && val) fourPlayerVariantSelect.value = val;
          syncConfigUI();
        });
      }
    }

    fourPlayerVariantSelect?.addEventListener("change", syncConfigUI);
    timeControlSelect?.addEventListener("change", () => {
      if (timeControlSelect.value) {
        activeTimeKey = timeControlSelect.value;
      }
      syncTimerGridUI();
      syncGuidingHudVisibility();
    });
    botSideSelect?.addEventListener("change", syncConfigUI);

    // Restore saved Hotspot role and host IP
    try {
      const savedRole = localStorage?.getItem(HOTSPOT_ROLE_KEY);
      if (savedRole === "join" || savedRole === "host") mpRole = savedRole;
    } catch {
      // Ignore storage errors
    }
    if (hostAddressInput && !hostAddressInput.value.trim()) {
      const savedHost = getSavedHotspotHost();
      if (savedHost) hostAddressInput.value = savedHost;
    }
    ensureRoomCode();
    syncHotspotUI();

    hotspotLandingBanner?.addEventListener("click", openConfigSheet);
    mpRoleHostBtn?.addEventListener("click", () => setMpRole("host"));
    mpRoleJoinBtn?.addEventListener("click", () => setMpRole("join"));
    hostAddressInput?.addEventListener("input", () => {
      saveHotspotHost(hostAddressInput.value);
    });
    roomInput?.addEventListener("input", () => {
      const upper = roomInput.value.toUpperCase();
      if (roomInput.value !== upper) roomInput.value = upper;
    });
    hostServerBtn?.addEventListener("click", () => {
      if (hotspotServerRunning) {
        stopHotspotServer();
      } else {
        startHotspotServer();
      }
    });
    copyHostIpBtn?.addEventListener("click", async () => {
      if (!hotspotHostInfo) return;
      const value = `${hotspotHostInfo.primaryIp}:${hotspotHostInfo.port}`;
      try {
        if (navigator?.clipboard?.writeText) {
          await navigator.clipboard.writeText(value);
        } else {
          const ta = document.createElement("textarea");
          ta.value = value;
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          document.body.removeChild(ta);
        }
        copyHostIpBtn.textContent = "Copied";
        setTimeout(() => {
          if (copyHostIpBtn) copyHostIpBtn.textContent = "Copy";
        }, 1600);
      } catch {
        copyHostIpBtn.textContent = value;
      }
    });

    joinBtn?.addEventListener("click", () => {
      if (ws && ws.readyState === WebSocket.OPEN) {
        closeSocketSafely();
        mySeat = null;
        setMpStatus("Disconnected from room.", "idle");
        syncHotspotUI();
        return;
      }
      connectWifiRoom();
    });

    startMatchBtn?.addEventListener("click", launchMatchNow);

    const requestLeaveMatchToHome = () => {
      if (!isInActiveMatchScreen()) return;
      if (gameOver) {
        leaveMatchToHome();
      } else {
        openConfirmExitSheet("leave_match");
      }
    };

    brandHomeBtn?.addEventListener("click", requestLeaveMatchToHome);
    backToConfigBtn?.addEventListener("click", requestLeaveMatchToHome);
    mobileSetupBtn?.addEventListener("click", requestLeaveMatchToHome);

    flipBtn?.addEventListener("click", triggerFlipAction);

    claimWinBtn?.addEventListener("click", triggerClaimAction);
    dockClaimBtn?.addEventListener("click", triggerClaimAction);

    resignBtn?.addEventListener("click", openConfirmResignSheet);
    dockResignBtn?.addEventListener("click", openConfirmResignSheet);

    newGameBtn?.addEventListener("click", triggerNewGameAction);
    dockNewBtn?.addEventListener("click", () => openModalSheet(confirmNewGameModal));

    matchSettingsHeaderBtn?.addEventListener("click", openPreferencesSheet);
    statusOptionsBtn?.addEventListener("click", openOptionsModal);
    dockOptionsBtn?.addEventListener("click", requestLeaveMatchToHome);
    closeOptionsModalBtn?.addEventListener("click", () => closeModalSheet(optionsModal));
    applyOptionsBtn?.addEventListener("click", () => {
      if (optionsModal?._readDraft) optionsModal._readDraft();
      closeModalSheet(optionsModal, () => resetMatch());
    });
    fullSetupFromModalBtn?.addEventListener("click", goToSetup);

    statusMovesBtn?.addEventListener("click", openMovesModal);
    dockMovesBtn?.addEventListener("click", undoLastMove);
    dockRedoBtn?.addEventListener("click", redoLastMove);
    closeMovesModalBtn?.addEventListener("click", () => closeModalSheet(movesModal));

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
      if (opts.ep3p !== undefined) ep3p = opts.ep3p ? JSON.parse(JSON.stringify(opts.ep3p)) : null;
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