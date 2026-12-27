/**
 * NUMBER POWER - Intelligent Score Engine
 * Pure simulation, validation, idempotent application, full history tracking, and reliable undo.
 */
(function (global) {
  'use strict';

  function formatNum(n) {
    return Number(n || 0).toLocaleString('en-US');
  }

  function reverseDigits(num) {
    const intVal = Math.trunc(Number(num) || 0);
    if (intVal === 0) return 0;
    const isNeg = intVal < 0;
    const reversedStr = String(Math.abs(intVal)).split('').reverse().join('');
    const parsed = parseInt(reversedStr, 10) || 0;
    return isNeg ? -parsed : parsed;
  }

  function getTeamById(teams, teamId) {
    return teams.find((t) => t.id === teamId) || null;
  }

  /**
   * Returns eligible teams based on power.eligibleTeamIds and power.targetMode.
   */
  function getEligibleTeams(state, power, actingTeamId) {
    const teams = state.teams || [];
    const restricted =
      Array.isArray(power.eligibleTeamIds) && power.eligibleTeamIds.length > 0
        ? new Set(power.eligibleTeamIds)
        : null;

    let pool = restricted ? teams.filter((t) => restricted.has(t.id)) : teams.slice();

    switch (power.targetMode) {
      case 'SELF':
        return pool.filter((t) => t.id === actingTeamId);
      case 'SINGLE_OTHER':
      case 'ALL_OTHERS':
        return pool.filter((t) => t.id !== actingTeamId);
      case 'LEADER': {
        if (pool.length === 0) return [];
        const maxScore = Math.max(...pool.map((t) => t.score));
        return pool.filter((t) => t.score === maxScore);
      }
      case 'LAST_PLACE': {
        if (pool.length === 0) return [];
        const minScore = Math.min(...pool.map((t) => t.score));
        return pool.filter((t) => t.score === minScore);
      }
      case 'SINGLE_ANY':
      case 'TWO_TEAMS':
      case 'MULTI_SELECTED':
      case 'ALL_TEAMS':
      default:
        return pool;
    }
  }

  /**
   * Determines whether the UI must prompt the player to pick target team(s).
   */
  function getSelectionSpec(state, power, actingTeamId) {
    if (power.isCleared) {
      return { required: false, mode: 'NONE', min: 0, max: 0, eligible: [] };
    }
    const eligible = getEligibleTeams(state, power, actingTeamId);
    switch (power.targetMode) {
      case 'SINGLE_OTHER':
      case 'SINGLE_ANY':
        return { required: true, mode: 'SINGLE', min: 1, max: 1, eligible };
      case 'TWO_TEAMS':
        return { required: true, mode: 'TWO', min: 2, max: 2, eligible };
      case 'MULTI_SELECTED':
        return { required: true, mode: 'MULTI', min: 1, max: eligible.length, eligible };
      case 'SELF':
      case 'ALL_OTHERS':
      case 'ALL_TEAMS':
      case 'LEADER':
      case 'LAST_PLACE':
      default:
        return { required: false, mode: 'AUTO', min: 0, max: 0, eligible };
    }
  }

  function makeChange(team, afterScore, note) {
    const before = Number(team.score);
    const after = Math.trunc(Number(afterScore));
    return {
      teamId: team.id,
      teamName: team.name,
      color: team.color,
      before,
      after,
      delta: after - before,
      note: note || '',
    };
  }

  /**
   * Dry-run simulation of a power action without mutating state.
   * selection: { targetTeamIds?: string[], transferDirection?: 'FROM_ACTING'|'TO_ACTING' }
   */
  function simulateAction(state, power, actingTeamId, selection) {
    const errors = [];
    const warnings = [];
    const allowNeg = Boolean(state.settings && state.settings.allowNegativeScores);
    const actingTeam = getTeamById(state.teams, actingTeamId);

    if (!actingTeam) {
      return {
        valid: false,
        errors: ['Active team could not be found.'],
        warnings,
        changes: [],
        targetTeamIds: [],
        summary: 'Invalid acting team',
        canForceSkip: true,
      };
    }

    if (!power) {
      return {
        valid: false,
        errors: ['Power configuration is missing.'],
        warnings,
        changes: [],
        targetTeamIds: [],
        summary: 'Missing power',
        canForceSkip: true,
      };
    }

    if (power.isCleared) {
      return {
        valid: true,
        errors: [],
        warnings: ['This slot was cleared by the Admin. No scores will change.'],
        changes: [],
        targetTeamIds: [],
        summary: `No effect on #${power.number}`,
        canForceSkip: true,
      };
    }

    const spec = getSelectionSpec(state, power, actingTeamId);
    const rawSelectedIds =
      selection && Array.isArray(selection.targetTeamIds)
        ? Array.from(new Set(selection.targetTeamIds))
        : [];
    const eligibleIds = new Set(spec.eligible.map((t) => t.id));

    let resolvedTargets = [];
    if (spec.required) {
      if (spec.eligible.length < spec.min) {
        errors.push(
          spec.min === 2
            ? 'At least 2 eligible teams are required for this power.'
            : 'No eligible target teams are available for this power.'
        );
      } else {
        resolvedTargets = rawSelectedIds
          .filter((id) => eligibleIds.has(id))
          .map((id) => getTeamById(state.teams, id))
          .filter(Boolean);

        if (resolvedTargets.length < spec.min) {
          errors.push(
            spec.min === 2
              ? 'Please select 2 distinct teams.'
              : 'Please select at least 1 eligible team.'
          );
        } else if (resolvedTargets.length > spec.max) {
          errors.push(`Please select at most ${spec.max} team(s).`);
        }
      }
    } else {
      resolvedTargets = spec.eligible.slice();
      if (resolvedTargets.length === 0) {
        errors.push('No eligible team matches the configured target rule.');
      }
      if ((power.targetMode === 'LEADER' || power.targetMode === 'LAST_PLACE') && resolvedTargets.length > 1) {
        warnings.push(
          `Tie detected: ${resolvedTargets.length} teams share this position and are affected.`
        );
      }
    }

    if (errors.length > 0) {
      return {
        valid: false,
        errors,
        warnings,
        changes: [],
        targetTeamIds: resolvedTargets.map((t) => t.id),
        summary: 'Awaiting valid target selection',
        canForceSkip: spec.eligible.length < spec.min || resolvedTargets.length === 0,
      };
    }

    const changes = [];
    let summary = '';
    let canForceSkip = false;
    const rawValue = Number(power.value || 0);

    const powerCases = global.NPPowerCases || {};
    const powerCase = powerCases[power.type];

    if (!powerCase || typeof powerCase.simulate !== 'function') {
      errors.push(`Unsupported power type: ${power.type}`);
      canForceSkip = true;
    } else {
      const result = powerCase.simulate({
        power,
        actingTeam,
        resolvedTargets,
        selection,
        spec,
        allowNeg,
        rawValue,
        changes,
        errors,
        warnings,
        makeChange,
        formatNum,
        reverseDigits,
      });
      if (result) {
        if (result.summary) summary = result.summary;
        if (result.canForceSkip) canForceSkip = true;
      }
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings,
      changes,
      targetTeamIds: resolvedTargets.map((t) => t.id),
      summary: summary || power.description,
      canForceSkip,
    };
  }

  function createSnapshot(state) {
    return {
      teams: state.teams.map((t) => ({ id: t.id, score: Number(t.score) })),
      selectedNumbers: state.selectedNumbers.slice(),
      currentTurnIndex: Number(state.currentTurnIndex),
      turnNumber: Number(state.turnNumber),
      status: state.status,
      winnerTeamIds: Array.isArray(state.winnerTeamIds) ? state.winnerTeamIds.slice() : [],
      pickedByMap: Object.assign({}, state.pickedByMap || {}),
    };
  }

  /**
   * Applies a validated simulation to state with strict idempotency protection.
   * Returns { ok, error?, entry? }
   */
  function applyAction(state, power, actingTeamId, simulation, options) {
    const number = Number(power && power.number);
    const forceSkip = Boolean(options && options.forceSkip);

    if (!number || number < 1 || number > 60) {
      return { ok: false, error: 'Invalid tile number.' };
    }
    if (state.selectedNumbers.includes(number)) {
      return { ok: false, error: `Number #${number} has already been used.` };
    }
    if (!forceSkip && (!simulation || !simulation.valid)) {
      return {
        ok: false,
        error: (simulation && simulation.errors && simulation.errors[0]) || 'Action is invalid.',
      };
    }

    const actingTeam = getTeamById(state.teams, actingTeamId);
    if (!actingTeam) {
      return { ok: false, error: 'Acting team not found.' };
    }

    const snapshotBefore = createSnapshot(state);
    const changes = forceSkip ? [] : simulation.changes;

    // Apply all score updates atomically
    for (const ch of changes) {
      const team = getTeamById(state.teams, ch.teamId);
      if (team) {
        team.score = ch.after;
      }
    }

    // Mark number as used & record picker metadata
    state.selectedNumbers.push(number);
    if (!state.pickedByMap) state.pickedByMap = {};
    state.pickedByMap[number] = {
      teamId: actingTeam.id,
      teamName: actingTeam.name,
      color: actingTeam.color,
      category: power.category,
      powerName: power.name,
      type: power.type,
      skipped: forceSkip,
    };

    const targetIds = forceSkip ? [] : simulation.targetTeamIds;
    const targetNames = targetIds
      .map((id) => {
        const t = getTeamById(state.teams, id);
        return t ? t.name : id;
      });

    const entry = {
      id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      timestamp: new Date().toISOString(),
      turnNumber: state.turnNumber,
      number,
      powerId: power.id,
      powerName: power.name,
      category: power.category,
      type: power.type,
      value: power.value,
      isFull: Boolean(power.isFull),
      actingTeamId: actingTeam.id,
      actingTeamName: actingTeam.name,
      actingTeamColor: actingTeam.color,
      targetTeamIds: targetIds,
      targetTeamNames: targetNames,
      changes: changes.map((c) => Object.assign({}, c)),
      summary: forceSkip
        ? `Skipped #${number} (${power.name}) — no valid target available`
        : simulation.summary,
      skipped: forceSkip,
      snapshotBefore,
    };

    state.history.push(entry);

    // Check game completion
    if (state.selectedNumbers.length >= 60) {
      state.status = 'ended';
      const maxScore = Math.max(...state.teams.map((t) => t.score));
      state.winnerTeamIds = state.teams.filter((t) => t.score === maxScore).map((t) => t.id);
    } else {
      state.turnNumber += 1;
      if (state.settings && state.settings.autoAdvanceTurn) {
        state.currentTurnIndex = (state.currentTurnIndex + 1) % state.teams.length;
      }
    }

    return { ok: true, entry };
  }

  /**
   * Restores the exact state prior to the last applied action.
   */
  function undoLastAction(state) {
    if (!Array.isArray(state.history) || state.history.length === 0) {
      return { ok: false, error: 'No actions to undo.' };
    }
    const last = state.history.pop();
    const snap = last.snapshotBefore;
    if (!snap) {
      return { ok: false, error: 'Missing undo snapshot for last action.' };
    }

    for (const savedTeam of snap.teams) {
      const team = getTeamById(state.teams, savedTeam.id);
      if (team) {
        team.score = Number(savedTeam.score);
      }
    }

    state.selectedNumbers = snap.selectedNumbers.slice();
    state.currentTurnIndex = Number(snap.currentTurnIndex);
    state.turnNumber = Number(snap.turnNumber);
    state.status = snap.status;
    state.winnerTeamIds = Array.isArray(snap.winnerTeamIds) ? snap.winnerTeamIds.slice() : [];
    state.pickedByMap = Object.assign({}, snap.pickedByMap || {});

    return { ok: true, undoneEntry: last };
  }

  function getLeaderboard(teams) {
    const sorted = teams.slice().sort((a, b) => b.score - a.score);
    let rank = 1;
    return sorted.map((team, idx) => {
      if (idx > 0 && team.score < sorted[idx - 1].score) {
        rank = idx + 1;
      }
      return Object.assign({}, team, {
        rank,
        isLeader: sorted.length > 0 && team.score === sorted[0].score,
      });
    });
  }

  function getGameStats(state) {
    const history = state.history || [];
    let superCount = 0;
    let normalCount = 0;
    let biggestGain = null;
    let biggestLoss = null;
    let totalSwing = 0;

    for (const entry of history) {
      if (entry.category === 'SUPER') superCount++;
      else normalCount++;
      for (const ch of entry.changes || []) {
        totalSwing += Math.abs(ch.delta);
        if (ch.delta > 0 && (!biggestGain || ch.delta > biggestGain.delta)) {
          biggestGain = Object.assign({}, ch, { number: entry.number, powerName: entry.powerName });
        }
        if (ch.delta < 0 && (!biggestLoss || ch.delta < biggestLoss.delta)) {
          biggestLoss = Object.assign({}, ch, { number: entry.number, powerName: entry.powerName });
        }
      }
    }

    return {
      totalMoves: history.length,
      superCount,
      normalCount,
      biggestGain,
      biggestLoss,
      totalSwing,
    };
  }

  const Scoring = {
    formatNum,
    reverseDigits,
    getTeamById,
    getEligibleTeams,
    getSelectionSpec,
    simulateAction,
    applyAction,
    undoLastAction,
    getLeaderboard,
    getGameStats,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Scoring;
  } else {
    global.NPScoring = Scoring;
  }
})(typeof window !== 'undefined' ? window : globalThis);
