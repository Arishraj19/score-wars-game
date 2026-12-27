/**
 * NUMBER POWER - Power Case: SUBTRACT
 * Deducts points from target team(s). Respects negative-score rule.
 */
(function (global) {
  'use strict';

  const powerCase = {
    meta: {
      id: 'SUBTRACT',
      label: 'SUBTRACT',
      title: 'Subtract Points',
      icon: 'minus-circle',
      accent: 'orange',
      defaultValue: 3000,
      defaultTargetMode: 'SELF',
      needsValue: true,
      supportsFull: false,
      valueLabel: 'Points to Subtract',
      hint: 'Deducts points from target team(s). Respects negative-score rule.',
    },

    formatBadge(power, formatNum) {
      return `-${formatNum(Math.abs(power.value))}`;
    },

    validate(power) {
      if (Number.isNaN(Number(power.value))) {
        return ['Point value must be a valid number.'];
      }
      return [];
    },

    simulate(ctx) {
      const { resolvedTargets, allowNeg, rawValue, changes, warnings, makeChange, formatNum } = ctx;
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
      return {
        summary: `-${formatNum(amt)} pts from ${names}`,
      };
    },
  };

  global.NPPowerCases = global.NPPowerCases || {};
  global.NPPowerCases.SUBTRACT = powerCase;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = powerCase;
  }
})(typeof window !== 'undefined' ? window : globalThis);
