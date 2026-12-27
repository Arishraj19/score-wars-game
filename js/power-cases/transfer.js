/**
 * NUMBER POWER - Power Case: TRANSFER
 * Moves points from one team to another (fixed amount or full score).
 */
(function (global) {
  'use strict';

  const powerCase = {
    meta: {
      id: 'TRANSFER',
      label: 'TRANSFER',
      title: 'Score Transfer',
      icon: 'arrow-left-right',
      accent: 'purple',
      defaultValue: 2500,
      defaultTargetMode: 'SINGLE_OTHER',
      needsValue: true,
      supportsFull: true,
      valueLabel: 'Transfer Amount',
      hint: 'Moves points from one team to another (fixed amount or full score).',
    },

    formatBadge(power, formatNum) {
      return power.isFull ? 'FULL MOVE' : `⇄ ${formatNum(Math.abs(power.value))}`;
    },

    validate(power) {
      if (!power.isFull && (Number(power.value) < 0 || Number.isNaN(Number(power.value)))) {
        return ['Transfer/Steal amount must be 0 or positive (or enable Full Score).'];
      }
      return [];
    },

    simulate(ctx) {
      const {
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
      } = ctx;

      const target = resolvedTargets[0];
      if (!target || target.id === actingTeam.id) {
        errors.push('Transfer requires selecting another team.');
        return { summary: '', canForceSkip: true };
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
        return {
          summary: `Transferred FULL score (${formatNum(amt)}) from ${fromTeam.name} → ${toTeam.name}`,
        };
      }

      const amt = Math.abs(Math.trunc(rawValue));
      if (!allowNeg && fromTeam.score < amt) {
        errors.push(
          `Invalid transfer: ${fromTeam.name} only has ${formatNum(fromTeam.score)} pts, cannot transfer ${formatNum(amt)} pts (enable negative scores in Settings to allow).`
        );
        const anyValid =
          direction === 'TO_ACTING'
            ? spec.eligible.some((t) => t.score >= amt)
            : false;
        return { summary: '', canForceSkip: !anyValid };
      }

      changes.push(makeChange(fromTeam, fromTeam.score - amt, `Transferred to ${toTeam.name}`));
      changes.push(makeChange(toTeam, toTeam.score + amt, `Received from ${fromTeam.name}`));
      return {
        summary: `Transferred ${formatNum(amt)} from ${fromTeam.name} → ${toTeam.name}`,
      };
    },
  };

  global.NPPowerCases = global.NPPowerCases || {};
  global.NPPowerCases.TRANSFER = powerCase;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = powerCase;
  }
})(typeof window !== 'undefined' ? window : globalThis);
