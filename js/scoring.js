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

    switch (power.type) {
      case 'ADD':
      case 'BONUS': {
        const delta = Math.trunc(rawValue);
        for (const t of resolvedTargets) {
          let after = t.score + delta;
          let note = power.type === 'BONUS' ? 'Bonus points' : 'Points added';
          if (!allowNeg && after < 0) {
            after = 0;
            note = 'Clamped to 0 (negatives disabled)';
            warnings.push(`${t.name} score clamped to 0 (negative scores disabled).`);
          }
          changes.push(makeChange(t, after, note));
        }
        const names = resolvedTargets.map((t) => t.name).join(', ');
        summary = `${delta >= 0 ? '+' : ''}${formatNum(delta)} ${power.type === 'BONUS' ? 'bonus' : 'pts'} to ${names}`;
        break;
      }

      case 'SUBTRACT': {
        const amt = Math.abs(Math.trunc(rawValue));
        for (const t of resolvedTargets) {
          let after = t.score - amt;
          let note = 'Points deducted';
          if (!allowNeg && after < 0) {
            after = 0;
            note = `Clamped to 0 (shortfall ${formatNum(Math.abs(t.score - amt))})`;
            warnings.push(`${t.name} clamped at 0 because negative scores are disabled.`);
          }
          changes.push(makeChange(t, after, note));
        }
        const names = resolvedTargets.map((t) => t.name).join(', ');
        summary = `-${formatNum(amt)} pts from ${names}`;
        break;
      }

      case 'RESET': {
        let resetTo = Math.trunc(rawValue);
        let clampedNote = '';
        if (!allowNeg && resetTo < 0) {
          resetTo = 0;
          clampedNote = ' (clamped to 0)';
          warnings.push('Negative reset value clamped to 0.');
        }
        for (const t of resolvedTargets) {
          changes.push(makeChange(t, resetTo, `Score reset to ${formatNum(resetTo)}${clampedNote}`));
        }
        const names = resolvedTargets.map((t) => t.name).join(', ');
        summary = `Reset ${names} score to ${formatNum(resetTo)}`;
        break;
      }

      case 'REVERSE': {
        for (const t of resolvedTargets) {
          const rev = reverseDigits(t.score);
          changes.push(makeChange(t, rev, `Digits reversed (${t.score} → ${rev})`));
        }
        if (resolvedTargets.length === 1) {
          const c = changes[0];
          summary = `Reversed ${c.teamName}: ${formatNum(c.before)} → ${formatNum(c.after)}`;
        } else {
          summary = `Reversed digits for ${resolvedTargets.length} team(s)`;
        }
        break;
      }

      case 'MULTIPLIER': {
        const factor = Number(power.value);
        for (const t of resolvedTargets) {
          let after = Math.round(t.score * factor);
          let note = `Multiplied by ×${factor}`;
          if (!allowNeg && after < 0) {
            after = 0;
            note = `×${factor} clamped to 0`;
            warnings.push(`${t.name} score clamped to 0 (negative scores disabled).`);
          }
          changes.push(makeChange(t, after, note));
        }
        const names = resolvedTargets.map((t) => t.name).join(', ');
        summary = `Multiplied ${names} by ×${factor}`;
        break;
      }

      case 'EXCHANGE': {
        let teamA;
        let teamB;
        if (power.targetMode === 'TWO_TEAMS') {
          teamA = resolvedTargets[0];
          teamB = resolvedTargets[1];
        } else {
          teamA = actingTeam;
          teamB = resolvedTargets[0];
        }
        if (!teamA || !teamB || teamA.id === teamB.id) {
          errors.push('Exchange requires two different teams.');
          canForceSkip = true;
          break;
        }
        changes.push(makeChange(teamA, teamB.score, `Swapped with ${teamB.name}`));
        changes.push(makeChange(teamB, teamA.score, `Swapped with ${teamA.name}`));
        summary = `Exchanged scores between ${teamA.name} (${formatNum(teamA.score)}) and ${teamB.name} (${formatNum(teamB.score)})`;
        break;
      }

      case 'STEAL': {
        const target = resolvedTargets[0];
        if (!target || target.id === actingTeam.id) {
          errors.push('Steal requires selecting an opponent team.');
          canForceSkip = true;
          break;
        }
        const eligiblePoints = Math.max(0, target.score);
        if (power.isFull) {
          const amt = eligiblePoints;
          if (amt === 0) {
            warnings.push(`${target.name} has no positive points to steal (0 transferred).`);
          }
          changes.push(makeChange(target, target.score - amt, amt > 0 ? 'All eligible points stolen' : 'No positive points available'));
          changes.push(makeChange(actingTeam, actingTeam.score + amt, amt > 0 ? `Stolen from ${target.name}` : 'No points gained'));
          summary = `${actingTeam.name} stole FULL score (${formatNum(amt)}) from ${target.name}`;
        } else {
          const amt = Math.abs(Math.trunc(rawValue));
          if (!allowNeg && target.score < amt) {
            errors.push(
              `Invalid steal: ${target.name} only has ${formatNum(target.score)} pts, which is less than ${formatNum(amt)} pts (negative scores are disabled).`
            );
            // Allow force skip if no eligible opponent has enough
            const someoneCanPay = spec.eligible.some((t) => t.score >= amt);
            if (!someoneCanPay) canForceSkip = true;
            break;
          }
          changes.push(makeChange(target, target.score - amt, `Stolen by ${actingTeam.name}`));
          changes.push(makeChange(actingTeam, actingTeam.score + amt, `Stolen from ${target.name}`));
          summary = `${actingTeam.name} stole ${formatNum(amt)} from ${target.name}`;
        }
        break;
      }

      case 'TRANSFER': {
        const target = resolvedTargets[0];
        if (!target || target.id === actingTeam.id) {
          errors.push('Transfer requires selecting another team.');
          canForceSkip = true;
          break;
        }
        const direction =
          (selection && selection.transferDirection) || power.transferDirection || 'FROM_ACTING';
        const fromTeam = direction === 'TO_ACTING' ? target : actingTeam;
        const toTeam = direction === 'TO_ACTING' ? actingTeam : target;

        if (power.isFull) {
          const amt = Math.max(0, fromTeam.score);
          if (amt === 0) {
            warnings.push(`${fromTeam.name} has no positive points to transfer (0 moved).`);
          }
          changes.push(makeChange(fromTeam, fromTeam.score - amt, `Full score transferred to ${toTeam.name}`));
          changes.push(makeChange(toTeam, toTeam.score + amt, `Full score received from ${fromTeam.name}`));
          summary = `Transferred FULL score (${formatNum(amt)}) from ${fromTeam.name} → ${toTeam.name}`;
        } else {
          const amt = Math.abs(Math.trunc(rawValue));
          if (!allowNeg && fromTeam.score < amt) {
            errors.push(
              `Invalid transfer: ${fromTeam.name} only has ${formatNum(fromTeam.score)} pts, cannot transfer ${formatNum(amt)} pts (enable negative scores in Settings to allow).`
            );
            const anyValid =
              direction === 'TO_ACTING'
                ? spec.eligible.some((t) => t.score >= amt)
                : false;
            if (!anyValid) canForceSkip = true;
            break;
          }
          changes.push(makeChange(fromTeam, fromTeam.score - amt, `Transferred to ${toTeam.name}`));
          changes.push(makeChange(toTeam, toTeam.score + amt, `Received from ${fromTeam.name}`));
          summary = `Transferred ${formatNum(amt)} from ${fromTeam.name} → ${toTeam.name}`;
        }
        break;
      }

      default:
        errors.push(`Unsupported power type: ${power.type}`);
        canForceSkip = true;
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
