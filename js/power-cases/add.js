/**
 * NUMBER POWER - Power Case: ADD
 * Adds the specified point value to target team(s).
 */
(function (global) {
  'use strict';

  const powerCase = {
    meta: {
      id: 'ADD',
      label: 'ADD',
      title: 'Add Points',
      icon: 'plus-circle',
      accent: 'blue',
      defaultValue: 5000,
      defaultTargetMode: 'SELF',
      needsValue: true,
      supportsFull: false,
      valueLabel: 'Points to Add',
      hint: 'Adds the specified point value to target team(s).',
    },

    formatBadge(power, formatNum) {
      return `${power.value >= 0 ? '+' : ''}${formatNum(power.value)}`;
    },

    validate(power) {
      if (Number.isNaN(Number(power.value))) {
        return ['Point value must be a valid number.'];
      }
      return [];
    },

    simulate(ctx) {
      const { resolvedTargets, allowNeg, rawValue, changes, warnings, makeChange, formatNum } = ctx;
      const delta = Math.trunc(rawValue);
      for (const t of resolvedTargets) {
        let after = t.score + delta;
        let note = 'Points added';
        if (!allowNeg && after < 0) {
          after = 0;
          note = 'Clamped to 0 (negatives disabled)';
          warnings.push(`${t.name} score clamped to 0 (negative scores disabled).`);
        }
        changes.push(makeChange(t, after, note));
      }
      const names = resolvedTargets.map((t) => t.name).join(', ');
      return {
        summary: `${delta >= 0 ? '+' : ''}${formatNum(delta)} pts to ${names}`,
      };
    },
  };

  global.NPPowerCases = global.NPPowerCases || {};
  global.NPPowerCases.ADD = powerCase;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = powerCase;
  }
})(typeof window !== 'undefined' ? window : globalThis);
