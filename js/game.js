/**
 * NUMBER POWER - Game State Manager
 * Centralizes state creation, team management, turn rotation, lock control, and lifecycle actions.
 */
(function (global) {
  'use strict';

  const TEAM_COLORS = [
    '#38bdf8', // Neon Blue
    '#a855f7', // Electric Purple
    '#fb923c', // Neon Orange
    '#10b981', // Emerald
    '#f43f5e', // Rose
    '#facc15', // Gold
    '#06b6d4', // Cyan
    '#ec4899', // Pink
    '#84cc16', // Lime
    '#6366f1', // Indigo
  ];

  const DEFAULT_TEAM_NAMES = [
    'Neon Titans',
    'Quantum Pulse',
    'Solar Strike',
    'Apex Vanguard',
    'Crimson Nova',
    'Gold Rush',
    'Cyber Frost',
    'Shadow Flux',
    'Volt Surge',
    'Astral Core',
  ];

  function getDeps() {
    const Powers = typeof global.NPPowers !== 'undefined' ? global.NPPowers : require('./powers.js');
    const Shuffle = typeof global.NPShuffle !== 'undefined' ? global.NPShuffle : require('./shuffle.js');
    const Scoring = typeof global.NPScoring !== 'undefined' ? global.NPScoring : require('./scoring.js');
    const Storage = typeof global.NPStorage !== 'undefined' ? global.NPStorage : require('./storage.js');
    return { Powers, Shuffle, Scoring, Storage };
  }

  function createTeam(index, overrides) {
    const id = (overrides && overrides.id) || `team_${Date.now()}_${index}_${Math.random().toString(36).slice(2, 6)}`;
    const initialScore =
      overrides && typeof overrides.initialScore === 'number' && !Number.isNaN(overrides.initialScore)
        ? Math.trunc(overrides.initialScore)
        : 5000;
    return {
      id,
      name: (overrides && overrides.name) || DEFAULT_TEAM_NAMES[index % DEFAULT_TEAM_NAMES.length],
      color: (overrides && overrides.color) || TEAM_COLORS[index % TEAM_COLORS.length],
      initialScore,
      score:
        overrides && typeof overrides.score === 'number' && !Number.isNaN(overrides.score)
          ? Math.trunc(overrides.score)
          : initialScore,
    };
  }

  function createDefaultSettings() {
    return {
      allowNegativeScores: false,
      showCategoryOnGrid: true,
      autoAdvanceTurn: true,
      mixCategoriesOnShuffle: false,
      sortScoreboardByRank: true,
    };
  }

  function createInitialState(options) {
    const { Powers } = getDeps();
    const teamCount = Math.min(10, Math.max(2, (options && options.teamCount) || 4));
    const teams = [];
    for (let i = 0; i < teamCount; i++) {
      teams.push(createTeam(i, { initialScore: 5000, score: 5000 }));
    }
    return {
      gameName: 'NUMBER POWER',
      status: 'setup', // 'setup' | 'playing' | 'ended'
      isLocked: false,
      createdAt: new Date().toISOString(),
      teams,
      settings: createDefaultSettings(),
      powers: Powers.createDefaultPowers(),
      selectedNumbers: [],
      pickedByMap: {},
      currentTurnIndex: 0,
      turnNumber: 1,
      history: [],
      winnerTeamIds: [],
      lastShuffleAt: null,
    };
  }

  function normalizeState(raw) {
    const { Powers } = getDeps();
    const base = createInitialState({ teamCount: 2 });
    if (!raw || typeof raw !== 'object') return base;
    const state = Object.assign({}, base, raw);
    state.settings = Object.assign({}, createDefaultSettings(), raw.settings || {});
    state.teams = (Array.isArray(raw.teams) ? raw.teams : base.teams).map((t, idx) =>
      createTeam(idx, t)
    );
    state.powers = Array.isArray(raw.powers) && raw.powers.length === 60
      ? raw.powers.map((p) => Powers.createPowerObject(p.number, p))
      : Powers.createDefaultPowers();
    state.selectedNumbers = Array.isArray(raw.selectedNumbers)
      ? Array.from(new Set(raw.selectedNumbers.map(Number))).filter((n) => n >= 1 && n <= 60)
      : [];
    state.pickedByMap = raw.pickedByMap && typeof raw.pickedByMap === 'object' ? Object.assign({}, raw.pickedByMap) : {};
    state.history = Array.isArray(raw.history) ? raw.history.slice() : [];
    state.winnerTeamIds = Array.isArray(raw.winnerTeamIds) ? raw.winnerTeamIds.slice() : [];
    state.currentTurnIndex = Math.min(
      Math.max(0, Number(raw.currentTurnIndex) || 0),
      Math.max(0, state.teams.length - 1)
    );
    state.turnNumber = Math.max(1, Number(raw.turnNumber) || 1);
    state.status = ['setup', 'playing', 'ended'].includes(raw.status) ? raw.status : 'setup';
    state.isLocked = state.status === 'playing' || state.status === 'ended' ? true : Boolean(raw.isLocked);
    return state;
  }

  function getActiveTeam(state) {
    if (!state.teams || state.teams.length === 0) return null;
    const idx = ((state.currentTurnIndex % state.teams.length) + state.teams.length) % state.teams.length;
    return state.teams[idx];
  }

  function getPowerByNumber(state, number) {
    const num = Number(number);
    return state.powers.find((p) => Number(p.number) === num) || null;
  }

  function startGame(state) {
    if (state.teams.length < 2) {
      return { ok: false, error: 'At least 2 teams are required to start.' };
    }
    state.status = 'playing';
    state.isLocked = true;
    state.winnerTeamIds = [];
    if (state.currentTurnIndex >= state.teams.length) state.currentTurnIndex = 0;
    return { ok: true };
  }

  function resetMatch(state, options) {
    const { Shuffle } = getDeps();
    const shouldShuffle = Boolean(options && options.shufflePowers);
    const mixCategories = Boolean(
      options && typeof options.mixCategories === 'boolean'
        ? options.mixCategories
        : state.settings.mixCategoriesOnShuffle
    );
    state.teams.forEach((t) => {
      t.score = Number(t.initialScore || 0);
    });
    state.selectedNumbers = [];
    state.pickedByMap = {};
    state.history = [];
    state.currentTurnIndex = 0;
    state.turnNumber = 1;
    state.winnerTeamIds = [];
    state.status = options && options.keepSetup ? 'setup' : 'playing';
    state.isLocked = state.status === 'playing';

    if (shouldShuffle) {
      const sh = Shuffle.generateShuffle(state.powers, { mixCategories });
      if (sh.verification.valid) {
        state.powers = sh.powers;
        state.lastShuffleAt = new Date().toISOString();
      }
    }
    return { ok: true };
  }

  function unlockToSetup(state) {
    state.status = 'setup';
    state.isLocked = false;
    return { ok: true };
  }

  function endGameNow(state) {
    state.status = 'ended';
    state.isLocked = true;
    const maxScore = Math.max(...state.teams.map((t) => t.score));
    state.winnerTeamIds = state.teams.filter((t) => t.score === maxScore).map((t) => t.id);
    return { ok: true, winnerTeamIds: state.winnerTeamIds };
  }

  function addTeam(state, name, color, initialScore) {
    if (state.teams.length >= 10) {
      return { ok: false, error: 'Maximum of 10 teams allowed.' };
    }
    const idx = state.teams.length;
    const scoreVal = typeof initialScore === 'number' && !Number.isNaN(initialScore)
      ? Math.trunc(initialScore)
      : (state.teams[0] ? state.teams[0].initialScore : 5000);
    const team = createTeam(idx, {
      name: String(name || '').trim() || DEFAULT_TEAM_NAMES[idx % DEFAULT_TEAM_NAMES.length],
      color: color || TEAM_COLORS[idx % TEAM_COLORS.length],
      initialScore: scoreVal,
      score: state.status === 'setup' ? scoreVal : scoreVal,
    });
    state.teams.push(team);
    return { ok: true, team };
  }

  function removeTeam(state, teamId) {
    if (state.teams.length <= 2) {
      return { ok: false, error: 'At least 2 teams are required.' };
    }
    if (state.isLocked) {
      return { ok: false, error: 'Teams cannot be removed while gameplay is locked.' };
    }
    const idx = state.teams.findIndex((t) => t.id === teamId);
    if (idx === -1) return { ok: false, error: 'Team not found.' };
    state.teams.splice(idx, 1);
    // Clean deleted team id from eligibleTeamIds
    state.powers.forEach((p) => {
      if (Array.isArray(p.eligibleTeamIds)) {
        p.eligibleTeamIds = p.eligibleTeamIds.filter((id) => id !== teamId);
      }
    });
    if (state.currentTurnIndex >= state.teams.length) {
      state.currentTurnIndex = 0;
    }
    return { ok: true };
  }

  function updateTeam(state, teamId, updates) {
    const team = state.teams.find((t) => t.id === teamId);
    if (!team) return { ok: false, error: 'Team not found.' };
    if (typeof updates.name === 'string' && updates.name.trim()) {
      team.name = updates.name.trim().slice(0, 32);
    }
    if (typeof updates.color === 'string' && updates.color.trim()) {
      team.color = updates.color.trim();
    }
    if (typeof updates.initialScore === 'number' && !Number.isNaN(updates.initialScore)) {
      team.initialScore = Math.trunc(updates.initialScore);
      if (state.status === 'setup' && state.selectedNumbers.length === 0) {
        team.score = team.initialScore;
      }
    }
    if (typeof updates.score === 'number' && !Number.isNaN(updates.score)) {
      team.score = Math.trunc(updates.score);
    }
    return { ok: true, team };
  }

  function moveTeamOrder(state, teamId, direction) {
    const idx = state.teams.findIndex((t) => t.id === teamId);
    if (idx === -1) return { ok: false };
    const newIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (newIdx < 0 || newIdx >= state.teams.length) return { ok: false };
    const activeTeam = getActiveTeam(state);
    const tmp = state.teams[idx];
    state.teams[idx] = state.teams[newIdx];
    state.teams[newIdx] = tmp;
    if (activeTeam) {
      state.currentTurnIndex = state.teams.findIndex((t) => t.id === activeTeam.id);
    }
    return { ok: true };
  }

  function shuffleTurnOrder(state) {
    const { Shuffle } = getDeps();
    const activeTeam = getActiveTeam(state);
    state.teams = Shuffle.fisherYates(state.teams);
    if (activeTeam && state.status === 'playing') {
      state.currentTurnIndex = state.teams.findIndex((t) => t.id === activeTeam.id);
    } else {
      state.currentTurnIndex = 0;
    }
    return { ok: true };
  }

  function nextTurn(state) {
    if (state.teams.length === 0) return;
    state.currentTurnIndex = (state.currentTurnIndex + 1) % state.teams.length;
  }

  function prevTurn(state) {
    if (state.teams.length === 0) return;
    state.currentTurnIndex = (state.currentTurnIndex - 1 + state.teams.length) % state.teams.length;
  }

  function setTurnIndex(state, idx) {
    if (idx >= 0 && idx < state.teams.length) {
      state.currentTurnIndex = idx;
    }
  }

  const Game = {
    TEAM_COLORS,
    DEFAULT_TEAM_NAMES,
    createTeam,
    createDefaultSettings,
    createInitialState,
    normalizeState,
    getActiveTeam,
    getPowerByNumber,
    startGame,
    resetMatch,
    unlockToSetup,
    endGameNow,
    addTeam,
    removeTeam,
    updateTeam,
    moveTeamOrder,
    shuffleTurnOrder,
    nextTurn,
    prevTurn,
    setTurnIndex,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Game;
  } else {
    global.NPGame = Game;
  }
})(typeof window !== 'undefined' ? window : globalThis);
