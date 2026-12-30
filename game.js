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
    wifi2: "Online Room · Two Players",
    wifi3: "Online Room · Three Players",
    wifi4: "Online Room · Four Players",
  };

  const MODE_BADGES = {
    "2p": "Duel",
    "1vbot": "Solo",
    "3p": "Triad",
    "4p": "Quartet",
    wifi2: "Online",
    wifi3: "Online",
    wifi4: "Online",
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
  const soloMetaText = safeEl("soloMetaText");
  const soloStartTriggerBtn = safeEl("soloStartTriggerBtn");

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
  const doubleTapExitToggle = safeEl("doubleTapExitToggle");
  const backExitToast = safeEl("backExitToast");

  const modeSelect = safeEl("modeSelect");
  const fourPlayerVariantGroup = safeEl("fourPlayerVariantGroup");
  const fourPlayerVariantSelect = safeEl("fourPlayerVariantSelect");
  const eloBox = safeEl("eloBox");
  const botSideSelect = safeEl("botSideSelect");
  const eloSlider = safeEl("eloSlider");
  const eloValue = safeEl("eloValue");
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
  let restoredStatusMessage = "";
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
    syncCustomTimeOption();
  }

  function openModalSheet(el) {
    if (!hasDom || !el) return;
    const prevTimer = modalCloseTimers.get(el);
    if (prevTimer) {
      clearTimeout(prevTimer);
      modalCloseTimers.delete(el);
    }
    el.hidden = false;
    // Force reflow so bottom-up slide transition always runs cleanly
    void el.offsetWidth;
    el.classList.add("is-open");
  }

  function closeModalSheet(el, onClosed) {
    if (!hasDom || !el) {
      if (typeof onClosed === "function") onClosed();
      return;
    }
    if (el.hidden) {
      el.classList.remove("is-open");
      if (typeof onClosed === "function") onClosed();
      return;
    }
    const prevTimer = modalCloseTimers.get(el);
    if (prevTimer) clearTimeout(prevTimer);

    el.classList.remove("is-open");
    const timer = setTimeout(() => {
      el.hidden = true;
      modalCloseTimers.delete(el);
      if (typeof onClosed === "function") onClosed();
    }, 360);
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
      gameOverModal,
      optionsModal,
      movesModal,
      promoModal,
    ]) {
      if (modalEl && !modalEl.hidden) {
        closeModalSheet(modalEl);
      }
    }
  }

  function showGameOverPopup({ reason = "Game Over", title = "Match Complete", summary = "" } = {}) {
    if (!hasDom || !gameOverModal) return;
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

  // Real wooden chess piece foley (trimmed & normalized mono MP3, embedded as base64
  // so sounds work offline and with zero extra server routes).
  // Credits:
  // - move (546119), capture (546120), slide (546118): el_boss on Freesound (CC0 1.0)
  // - check (815629), checkmate (815624): Nicholas Judy / designerschoice on Freesound (CC BY 4.0)
  // See SOUNDS_CREDITS.md for full attribution and source links.
  const WOOD_SOUND_DATA = {
    move: "data:audio/mpeg;base64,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",
    capture: "data:audio/mpeg;base64,SUQzBAAAAAAAIlRTU0UAAAAOAAADTGF2ZjYzLjEuMTAyAAAAAAAAAAAAAAD/+1DAAAAAAAAAAAAAAAAAAAAAAABJbmZvAAAADwAAAAkAAAgoADMzMzMzMzMzMzMzTExMTExMTExMTExmZmZmZmZmZmZmZn9/f39/f39/f39/mZmZmZmZmZmZmZmzs7Ozs7Ozs7Ozs8zMzMzMzMzMzMzM5ubm5ubm5ubm5ub//////////////wAAAABMYXZmAAAAAAAAAAAAAAAAAAAAAAAkAkAAAAAAAAAIKIQ+W1kAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//tQxAAACeDfSbQUAAGKlm+3HpAAcIUZAAAAAUAALGO8xjeaf8JTigpTvcJpX6Ikigom7vfv/CVKVLwQKCkhwKVwQKGFgKB4ou5ANA8UGgeGV3wKA3F7RN3gXPsgt4Pvk1v/l7ZJW22kiSQAAAAgbQKPmArYzhtRvs7un1We45pSUk8wDNABQtrpYTiYs2qxNdG3i4xcIokEMepCNdvt3GmKhMkiyWTOJNf7VxbYhbtYT1VQHG1hI8Gayye9uo4c4MjXB3//UpHrUSQCACpfgv/7UsQEgAs8z3e88wAReyAuNPSNOvpcYsh5CRxoxKSYltUp4ncf608XZIBBZeOBI4kgcm9V9x1aiWfOSaqrbcfG7VXbWrPU12Y6VN3sMc/rZj/Cv2O9SyQaI/jXooOt+oPe/+RVJXSWElAAAFXCEJkkyQohTodIeRPS4SeINMGR4SxNnT9sTUjSuCOGJw//yGEq4ebEhRi4yBTE+EuvnrFGyLQOCB9ZrKoIilczk7eUv//8gxAxYmg2AB4IjgFngtExl2xV0ebIAAAABdDCG4Y9//tSxAYAi4TJaaewx9F0Hu009JX6nxJyWIkUWNSihDk6N3S+SXUbzE9q5l6DoBK5AUz/bQTAgkFMSCFebpu3DWRTZqN18l2SLQFJbelnpKSeI+7O5vzOkecqM9IwVWae+pnGnvVdrKUCApRCE7AXFaH8dIo0aW8uzYXyIiFZDNJQti2q0vEoshXVYkRahv57lUxKkpIhbL7U8ZzqwZjSc2Ima6z5zjtPTzaK0lENWZdFMVDMrIj0f/JgUFQE1GyvtbWq8lkJCAAALlBDwjDFhMz/+1LEBwCMBPlpqDzBkXgaLHT0matBhK3SJxtR/WP5zUinQkDQXA409OiFlScGEHt9/mbJFKyTAgfc7u7D9zy0iSW722X2+llXJ4l2zJdpmK7s5wPcYTvs0f633/9++pEoVSktZQW36tyEAgOUKUdpcFLVSn3PATqSTtEiqQ+SlsMORCFet1loiOHhonQJ7V/Chw+2Q8gpBLFkjugx2RDFxt57jMjIK7FokqfvtV8nf/2FnGHh28DiGTVfLUAYEcvQiP5f4dX7W5ooAAAu4SmkWP/7UsQFgIrtA2mnjLMRfZ9rtPSV8tZLcJiQZIn4WM8ybwVAdbtTrKiXM11H6xaR0gSATf/TJBPQ4gxVhH9JVvLE39BOrOwIdEK7o+noPHMYc3arf4hFDIZ1GNHC6LnFDjl3SOEgAqUYJKfpo6HmPGK+IUXI5WpC1CkD+PAWH8VZQS1CkbJFliw21XrxconBy1EIgIyTxqF5dJxnNxyUOxR0YUiMJGERIaQUNOh6pmcMY5o6iqzv/2co7FmuVebVCCHf7REoAAAq4NxcmwvKnIpX//tSxAgAiqylYaeYcJFxn2o89gn4pYnpCVg/LkzbUMZVmZVSMRMU0HeKJJLJvn18MOIoiOhg/DL6wxVI44P/b3YE3Mc4JzLxgdgkFzp+93oXHnXOGBcKPfEFKw7wogAAHgPYydwzRHlOxl7NN02mTo/UPMgiRNMM1pYcFh7ZQG4UnMzM41vozgCRivECN/n5atSzD5KXrmncMX6+/Ew3Ds4wxBhAIdStpHQe2ZE3lKz2/1mOJbYtaodEEAIAAAbwN0QD5gOQicgSIKK6svHQ4tn/+1LEDQCKwMlR5gzcQUAXaXz0jfgtC91ra0l46907IXT871NOFq8ebeSkz97XgjnnWkVqu0TQvMsTOGPBnzQflItenvPGmnA5W086spHtAg04l4cgAAC4HrR4tDiNpQsaRYVDBeorDecoZAyppmeYWU1YQojREia8qTqWOJp6ga3u10r/sKLXsVGqj3bnbjjyW5OZbP2LIG4agKL/zoNn6QR1iWEkAAAGYCZ+xdAqHuCeFQ5ASXiSVykZGRjE0c43RI9s95yie6ZrbLNHROj2Z//7UsQYAIpEzUHmGHhBQpWjADCxARtftj4aCqBgqvcvS6MVIMGH1rTZxKr8oD/sTCmFujQoCxLtSMBQ1qePgJGIlI7mJSA8qZUnQ8o6Lnmj4qqDKjy1hcShGTg1jq0dGT2rU3FU1Mkql5l3zFYfQsHxyhUuOI6j0OzNmYaPMuwoqU3JLwJN/5VMQU1FMy4xMDFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//tSxCSDwAABpAAAACAAADSAAAAEVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVU=",
    slide: "data:audio/mpeg;base64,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",
    check: "data:audio/mpeg;base64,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RhEQYEA04saXTKhmJCKXCIEnkkjVaRw4l684clOf+Wr1tV+aRz+Zav5ysp2p5z+qfAYKJEQkVDQcLA3/+1LESwAKOM0xTYzTgUmT45m0mNh///rOySh63fnjv/+W9SoAEGMw5fiTU4WA5xahENPBcTev6ICxlwWUBgZlw7OxZcH4sLsrFRb+LM1C/FhX/8Ub//xYXZiot/FRI/U3/4rVTEFNRTMuMTAxVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/7UsRWg8fkOt5s4MDAAAA0gAAABFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV",
    checkmate: "data:audio/mpeg;base64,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",
  };

  const woodAudioBuffers = new Map();
  let woodAudioDecoding = false;
  let woodAudioDecodedCtx = null;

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

  function playWoodFallback(key, volume = 0.85, playbackRate = 1.0) {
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

  function playWoodSample(key, { gain = 0.85, playbackRate = 1.0, delaySec = 0, lowpassHz = 0 } = {}) {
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

      if (lowpassHz > 0) {
        const lp = ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.setValueAtTime(lowpassHz, t);
        src.connect(lp);
        lp.connect(env);
      } else {
        src.connect(env);
      }
      env.connect(ctx.destination);
      src.start(t);
    } catch {
      // Ignore audio errors
    }
  }

  function playSound(kind) {
    if (!hasDom) return;
    switch (kind) {
      case "move":
        // Real wooden piece placement on wood board (subtle pitch micro-variation)
        playWoodSample("move", {
          gain: 0.78,
          playbackRate: 0.96 + Math.random() * 0.08,
        });
        break;
      case "capture":
        // Real louder wooden piece capture clack
        playWoodSample("capture", {
          gain: 0.92,
          playbackRate: 0.97 + Math.random() * 0.06,
        });
        break;
      case "castle":
        // Real wooden piece slide followed by crisp rook placement
        playWoodSample("slide", { gain: 0.7, playbackRate: 1.08, delaySec: 0 });
        playWoodSample("move", { gain: 0.76, playbackRate: 0.98, delaySec: 0.095 });
        break;
      case "check":
        // Real firm single wooden piece placement onto board
        playWoodSample("check", {
          gain: 0.95,
          playbackRate: 1.0,
        });
        break;
      case "checkmate":
        // Real chess piece knocking another piece down
        playWoodSample("checkmate", {
          gain: 0.98,
          playbackRate: 1.0,
        });
        break;
      case "invalid":
        // Soft damped wooden tap for illegal/invalid selection
        playWoodSample("move", {
          gain: 0.34,
          playbackRate: 0.68,
          lowpassHz: 520,
        });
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

  function syncTimerGridUI() {
    if (!hasDom) return;
    const isSolo = mode === "1vbot";
    if (timerGridSection) timerGridSection.hidden = isSolo;
    if (soloLaunchSection) soloLaunchSection.hidden = !isSolo;

    if (landingHeading) {
      landingHeading.textContent = isSolo ? "Ready to play" : "Select a time control";
    }

    const modeName = MODE_LABELS[mode] || mode;
    if (landingSummary) {
      if (isFourPlayerMode()) {
        const formatLabel = isTeamsMode() ? "Partnership" : "Free-for-All";
        landingSummary.textContent = `${modeName} · ${formatLabel}`;
      } else {
        landingSummary.textContent = modeName;
      }
    }

    if (isSolo && soloMetaText) {
      const elo = eloSlider ? Number(eloSlider.value) : 1100;
      const sideLabel = playerSide === "b" ? "Black" : "White";
      soloMetaText.textContent = `Playing ${sideLabel} · ${elo} Elo`;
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
        const elo = eloSlider ? Number(eloSlider.value) : 1100;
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
    const vw = window.innerWidth || 1200;
    const vh = window.innerHeight || 800;
    const isMobile = vw <= 820;

    if (gameStage) {
      gameStage.style.width = "100%";
      gameStage.style.maxWidth = isMobile ? "100vw" : "920px";
      gameStage.style.margin = "0 auto";
    }

    if (boardEl) {
      const hasClock = Boolean(getActiveTimePreset());
      const is3p = isThreePlayerMode();
      const is4p = isFourPlayerMode();
      const show2pClocks = !is3p && !is4p && hasClock;
      const show4pClocks = is4p && hasClock;
      const reservedHeight = isMobile
        ? show2pClocks
          ? 270
          : show4pClocks
            ? 290
            : is3p
              ? 248
              : 220
        : show2pClocks
          ? 252
          : show4pClocks
            ? 282
            : is3p
              ? 250
              : 196;
      const horizPad = isMobile ? (show4pClocks ? 72 : 20) : (show4pClocks ? 430 : 360);
      const availH = Math.max(240, vh - reservedHeight);
      const availW = Math.max(240, vw - horizPad);
      const maxCap = is3p ? 660 : 620;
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
    playerSide = botSideSelect?.value === "b" ? "b" : "w";
    botSide = playerSide === "w" ? "b" : "w";

    if (fourPlayerVariantGroup) {
      fourPlayerVariantGroup.hidden = !isFourPlayerMode();
    }

    if (eloBox) eloBox.hidden = mode !== "1vbot";
    if (eloSlider && eloValue) {
      eloValue.textContent = eloSlider.value;
    }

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
        opt.textContent = label;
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
      void incoming.offsetWidth;
      incoming.classList.add("is-active");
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
      armBackNavigationGuard();
    } else {
      stopClocks();
      clearBotTimer();
      backGuardActive = false;
      syncTimerGridUI();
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

    pushUndoSnapshot();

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
                ? `${getDisplaySideName(turn)} is in check${skipNote}`
                : `${getDisplaySideName(turn)} to move${skipNote}`
            );
            if (nowChecked) playSound("check");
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
    selected = null;
    legalMovesForSelected = [];
    lastMove = null;
    moveHistory = [];
    moveRecords = [];
    undoStack = [];
    redoStack = [];
    restoredStatusMessage = "";
    gameOver = false;
    winnerSide = null;
    pendingPromotion = null;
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
        rotated = playerSide === "b";
      } else if (isWifiMode() && mySeat === "b") {
        rotated = true;
      } else {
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
    pushUndoSnapshot();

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
        const mv = pendingPromotion;
        if (!mv) return;
        pendingPromotion = null;
        const prevTimer = modalCloseTimers.get(promoModal);
        if (prevTimer) {
          clearTimeout(prevTimer);
          modalCloseTimers.delete(promoModal);
        }
        promoModal.classList.remove("is-open");
        promoModal.hidden = true;
        if (isThreePlayerMode()) applyMove3p(mv, pType, false);
        else applyMove(mv, pType, false);
      });
      promoChoices.appendChild(btn);
    }
    openModalSheet(promoModal);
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
    if (isThreePlayerMode() || isFourPlayerMode()) {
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
      statusMessage: statusText ? statusText.textContent : "",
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
    restoredStatusMessage = typeof snap.statusMessage === "string" ? snap.statusMessage : "";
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
    selected = null;
    legalMovesForSelected = [];

    if (gameOver) {
      stopClocks();
      if (standingsBanner && lastEndSummary) {
        standingsBanner.textContent = lastEndSummary;
        standingsBanner.hidden = false;
      }
      updateStatus(restoredStatusMessage || lastEndSummary || "Game Over");
    } else {
      hideGameOverPopup();
      if (standingsBanner) standingsBanner.hidden = true;
      if (getActiveTimePreset()) {
        lastTickTime = Date.now();
        if (clockIntervalId === null) {
          clockIntervalId = setInterval(stepClocks, 100);
        }
      }
      const inCheck = isThreePlayerMode()
        ? isKingInCheck3p(sectorBoard, turn)
        : isKingInCheck(board, turn);
      updateStatus(inCheck ? `${getDisplaySideName(turn)} is in check` : undefined);
    }

    renderHistory();
    renderScores4p();
    renderScores3p();
    paintClocks();
    render();
    playSound("move");

    if (!gameOver && mode === "1vbot" && turn === botSide) {
      botTimer = setTimeout(makeBotMove, 260);
    }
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
      const chip = document.createElement("span");
      chip.className = i === total - 1 ? "mobile-move-chip is-latest" : "mobile-move-chip";
      const num = document.createElement("span");
      num.className = "mobile-move-num";
      num.textContent = `${i + 1}.`;
      chip.appendChild(num);
      chip.appendChild(document.createTextNode(rec.shortText));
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
    ]) {
      const o = document.createElement("option");
      o.value = val;
      o.textContent = txt;
      o.selected = val === (botSideSelect?.value || playerSide);
      sideSel.appendChild(o);
    }
    botGrid.appendChild(makeRow("Side", sideSel));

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
      eloLbl.textContent = `Engine Strength: ${eloInp.value} Elo`;
    };
    updateEloLbl();
    eloInp.addEventListener("input", updateEloLbl);
    eloLblWrap.appendChild(eloLbl);
    eloLblWrap.appendChild(eloInp);
    botGrid.appendChild(eloLblWrap);

    botPanel.appendChild(botGrid);
    optionsModalBody.appendChild(botPanel);

    const onlinePanel = document.createElement("div");
    onlinePanel.className = "sub-panel";
    onlinePanel.hidden = !mSel.value.startsWith("wifi");
    const onlineGrid = document.createElement("div");
    onlineGrid.className = "form-grid";

    const roomInp = document.createElement("input");
    roomInp.type = "text";
    roomInp.placeholder = "e.g. CHESS1";
    roomInp.maxLength = 12;
    roomInp.value = roomInput?.value || "";
    onlineGrid.appendChild(makeRow("Room Code", roomInp));

    const onlineSeatSel = document.createElement("select");
    const populateOnlineSeats = (modeVal, preferredSeat) => {
      onlineSeatSel.innerHTML = "";
      const seats =
        modeVal === "wifi3"
          ? [
              ["gold", "Gold"],
              ["azure", "Azure"],
              ["crimson", "Crimson"],
            ]
          : modeVal === "wifi4"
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
        const o = document.createElement("option");
        o.value = val;
        o.textContent = label;
        onlineSeatSel.appendChild(o);
      }
      if (seats.some(([v]) => v === preferredSeat)) {
        onlineSeatSel.value = preferredSeat;
      }
    };
    populateOnlineSeats(mSel.value, seatSelect?.value);
    onlineGrid.appendChild(makeRow("Seat", onlineSeatSel));
    onlinePanel.appendChild(onlineGrid);

    const mpActions = document.createElement("div");
    mpActions.className = "mp-actions";
    const connectBtn = document.createElement("button");
    connectBtn.type = "button";
    connectBtn.className = "btn btn-secondary";
    connectBtn.textContent = "Connect to Room";
    const inlineMpStatus = document.createElement("span");
    inlineMpStatus.className = "mp-status";
    inlineMpStatus.textContent = mpStatus?.textContent || "Ready to connect";
    connectBtn.addEventListener("click", () => {
      if (modeSelect) modeSelect.value = mSel.value;
      if (fourPlayerVariantSelect) fourPlayerVariantSelect.value = vSel.value;
      if (roomInput) roomInput.value = roomInp.value.trim().toUpperCase();
      syncConfigUI();
      if (seatSelect) seatSelect.value = onlineSeatSel.value;
      connectWifiRoom();
      if (mpStatus) inlineMpStatus.textContent = mpStatus.textContent;
    });
    mpActions.appendChild(connectBtn);
    mpActions.appendChild(inlineMpStatus);
    onlinePanel.appendChild(mpActions);
    optionsModalBody.appendChild(onlinePanel);

    mSel.addEventListener("change", () => {
      const val = mSel.value;
      vWrap.hidden = !(val === "4p" || val === "wifi4");
      tWrap.hidden = val === "1vbot";
      customTimePanel.hidden = val === "1vbot" || tSel.value !== "custom";
      botPanel.hidden = val !== "1vbot";
      onlinePanel.hidden = !val.startsWith("wifi");
      if (val.startsWith("wifi")) {
        populateOnlineSeats(val, onlineSeatSel.value || seatSelect?.value);
      }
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
          syncCustomTimeOption();
        }
      }
      if (timeControlSelect && mSel.value !== "1vbot") {
        activeTimeKey = tSel.value;
        timeControlSelect.value = tSel.value;
      }
      if (mSel.value.startsWith("wifi")) {
        if (roomInput) roomInput.value = roomInp.value.trim().toUpperCase();
        syncConfigUI();
        if (seatSelect) seatSelect.value = onlineSeatSel.value;
      }
      if (botSideSelect) botSideSelect.value = sideSel.value;
      if (eloSlider) eloSlider.value = eloInp.value;
      syncConfigUI();
    };

    openModalSheet(optionsModal);
  }

  function openMovesModal() {
    if (!hasDom || !movesModal) return;
    renderHistory();
    openModalSheet(movesModal);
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
    svg.setAttribute("viewBox", "-268 -268 536 536");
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
            const cellSpan = Math.max(15, Math.min(26, Math.min(wEdge, hEdge) * 0.8));
            const pPal = SECTOR_PALETTE_3P[piece.color] || SECTOR_PALETTE_3P.gold;
            const glyph = PIECE_GLYPHS[piece.type] || piece.type.toUpperCase();
            const tokenRadius = cellSpan * 0.44;
            const tokenFill = piece.neutral ? "#cbd5e1" : pPal.tokenFill;
            const tokenStroke = piece.neutral ? "#475569" : pPal.tokenStroke;

            const tokenG = document.createElementNS(ns, "g");
            tokenG.setAttribute(
              "class",
              piece.neutral ? "sq-3p-piece-img neutral-piece" : "sq-3p-piece-img"
            );
            tokenG.style.pointerEvents = "none";

            const circle = document.createElementNS(ns, "circle");
            circle.setAttribute("cx", cx.toFixed(2));
            circle.setAttribute("cy", cy.toFixed(2));
            circle.setAttribute("r", tokenRadius.toFixed(2));
            circle.setAttribute("fill", tokenFill);
            circle.setAttribute("stroke", tokenStroke);
            circle.setAttribute("stroke-width", "1.9");
            tokenG.appendChild(circle);

            const text = document.createElementNS(ns, "text");
            text.setAttribute("x", cx.toFixed(2));
            text.setAttribute("y", (cy + tokenRadius * 0.42).toFixed(2));
            text.setAttribute("text-anchor", "middle");
            text.setAttribute("font-size", (cellSpan * 0.62).toFixed(2));
            text.setAttribute("font-weight", "700");
            text.setAttribute("font-family", "system-ui, -apple-system, sans-serif");
            text.setAttribute("fill", tokenStroke);
            text.textContent = glyph;
            tokenG.appendChild(text);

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
      if (!isWifiMode()) pushUndoSnapshot();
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
      if (!isWifiMode()) pushUndoSnapshot();
      handleResignation4p(targetSide);
      renderHistory();
      renderScores4p();
      paintClocks();
      render();
    } else {
      if (!isWifiMode()) pushUndoSnapshot();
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

    const launchMatchNow = () => {
      getAudioContext();
      syncConfigUI();
      showScreen("match");
      resetMatch();
    };

    const goToSetup = () => {
      stopClocks();
      clearBotTimer();
      closeAllModalSheets();
      showScreen("config");
    };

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

    // 8-Tile Even Timer Grid
    if (timerGrid) {
      const tiles = timerGrid.querySelectorAll("[data-time-preset]");
      for (const tile of tiles) {
        tile.addEventListener("click", () => {
          const preset = tile.getAttribute("data-time-preset");
          if (preset === "custom") {
            openCustomTimeSheet();
          } else {
            openConfirmMatchSheet(preset);
          }
        });
      }
    }

    // Solo vs. Engine Minimal Launch
    soloStartTriggerBtn?.addEventListener("click", () => {
      openConfirmMatchSheet("none");
    });

    // Custom Time Control Sheet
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
        openConfirmMatchSheet("custom");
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

    // Backdrop click-to-dismiss for all non-mandatory sheets
    for (const [sheetEl, onClose] of [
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
          closeAllModalSheets();
          showScreen("config");
        } else {
          lastBackPressAt = now;
          armBackNavigationGuard();
          showBackExitToast();
        }
      } else if (inMatch) {
        stopClocks();
        clearBotTimer();
        closeAllModalSheets();
        showScreen("config");
      }
    });

    window?.addEventListener("resize", () => {
      applyResponsiveViewportSizing();
    });

    modeSelect?.addEventListener("change", syncConfigUI);
    fourPlayerVariantSelect?.addEventListener("change", syncConfigUI);
    timeControlSelect?.addEventListener("change", () => {
      if (timeControlSelect.value) {
        activeTimeKey = timeControlSelect.value;
      }
      syncTimerGridUI();
      syncGuidingHudVisibility();
    });
    botSideSelect?.addEventListener("change", syncConfigUI);
    eloSlider?.addEventListener("input", () => {
      if (eloValue) eloValue.textContent = eloSlider.value;
      syncTimerGridUI();
    });

    joinBtn?.addEventListener("click", connectWifiRoom);

    startMatchBtn?.addEventListener("click", launchMatchNow);

    brandHomeBtn?.addEventListener("click", goToSetup);

    flipBtn?.addEventListener("click", triggerFlipAction);

    dockClaimBtn?.addEventListener("click", triggerClaimAction);

    dockResignBtn?.addEventListener("click", openConfirmResignSheet);

    dockNewBtn?.addEventListener("click", () => openModalSheet(confirmNewGameModal));

    matchSettingsHeaderBtn?.addEventListener("click", openPreferencesSheet);
    dockOptionsBtn?.addEventListener("click", openOptionsModal);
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