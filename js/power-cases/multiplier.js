/**
 * NUMBER POWER - Power Case: MULTIPLIER
 * Multiplies the target team score by the given factor (rounded to integer).
 */
(function (global) {
  'use strict';

  const powerCase = {
    meta: {
      id: 'MULTIPLIER',
      label: 'MULTIPLIER',
      title: 'Score Multiplier',
      icon: 'trending-up',
      accent: 'purple',
      defaultValue: 2,
      defaultTargetMode: 'SELF',
      needsValue: true,
      supportsFull: false,
      valueLabel: 'Multiplier Factor (e.g. 2, 1.5, 0.5)',
      hint: 'Multiplies the target team score by the given factor (rounded to integer).',
    },

    formatBadge(power) {
      return `×${power.value}`;
    },

    validate(power) {
      if (Number.isNaN(Number(power.value)) || Number(power.value) < -100 || Number(power.value) > 100) {
        return ['Multiplier must be a number between -100 and 100.'];
      }
      return [];
    },

    simulate(ctx) {
      const { power, resolvedTargets, allowNeg, changes, warnings, makeChange } = ctx;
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
      return {
        summary: `Multiplied ${names} by ×${factor}`,
      };
    },
  };

  global.NPPowerCases = global.NPPowerCases || {};
  global.NPPowerCases.MULTIPLIER = powerCase;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = powerCase;
  }
})(typeof window !== 'undefined' ? window : globalThis);
