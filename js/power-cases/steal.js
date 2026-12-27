/**
 * NUMBER POWER - Power Case: STEAL
 * Steals points (or ALL eligible points) from a chosen opponent.
 */
(function (global) {
  'use strict';

  const powerCase = {
    meta: {
      id: 'STEAL',
      label: 'STEAL',
      title: 'Score Steal',
      icon: 'zap',
      accent: 'gold',
      defaultValue: 3000,
      defaultTargetMode: 'SINGLE_OTHER',
      needsValue: true,
      supportsFull: true,
      valueLabel: 'Amount to Steal',
      hint: 'Steals points (or ALL eligible points) from a chosen opponent.',
    },

    formatBadge(power, formatNum) {
      return power.isFull ? 'FULL STEAL' : `STEAL ${formatNum(Math.abs(power.value))}`;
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
        errors.push('Steal requires selecting an opponent team.');
        return { summary: '', canForceSkip: true };
      }

      const eligiblePoints = Math.max(0, target.score);
      if (power.isFull) {
        const amt = eligiblePoints;
        if (amt === 0) {
          warnings.push(`${target.name} has no positive points to steal (0 transferred).`);
        }
        changes.push(
          makeChange(target, target.score - amt, amt > 0 ? 'All eligible points stolen' : 'No positive points available')
        );
        changes.push(
          makeChange(actingTeam, actingTeam.score + amt, amt > 0 ? `Stolen from ${target.name}` : 'No points gained')
        );
        return {
          summary: `${actingTeam.name} stole FULL score (${formatNum(amt)}) from ${target.name}`,
        };
      }

      const amt = Math.abs(Math.trunc(rawValue));
      if (!allowNeg && target.score < amt) {
        errors.push(
          `Invalid steal: ${target.name} only has ${formatNum(target.score)} pts, which is less than ${formatNum(amt)} pts (negative scores are disabled).`
        );
        const someoneCanPay = spec.eligible.some((t) => t.score >= amt);
        return { summary: '', canForceSkip: !someoneCanPay };
      }

      changes.push(makeChange(target, target.score - amt, `Stolen by ${actingTeam.name}`));
      changes.push(makeChange(actingTeam, actingTeam.score + amt, `Stolen from ${target.name}`));
      return {
        summary: `${actingTeam.name} stole ${formatNum(amt)} from ${target.name}`,
      };
    },
  };

  global.NPPowerCases = global.NPPowerCases || {};
  global.NPPowerCases.STEAL = powerCase;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = powerCase;
  }
})(typeof window !== 'undefined' ? window : globalThis);
