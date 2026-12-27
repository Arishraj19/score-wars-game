/**
 * NUMBER POWER - Power Case: BONUS
 * Awards bonus points to self, selected teams, leader, last place, or all.
 */
(function (global) {
  'use strict';

  const powerCase = {
    meta: {
      id: 'BONUS',
      label: 'BONUS',
      title: 'Team Bonus',
      icon: 'gift',
      accent: 'blue',
      defaultValue: 4000,
      defaultTargetMode: 'SELF',
      needsValue: true,
      supportsFull: false,
      valueLabel: 'Bonus Points',
      hint: 'Awards bonus points to self, selected teams, leader, last place, or all.',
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
        let note = 'Bonus points';
        if (!allowNeg && after < 0) {
          after = 0;
          note = 'Clamped to 0 (negatives disabled)';
          warnings.push(`${t.name} score clamped to 0 (negative scores disabled).`);
        }
        changes.push(makeChange(t, after, note));
      }
      const names = resolvedTargets.map((t) => t.name).join(', ');
      return {
        summary: `${delta >= 0 ? '+' : ''}${formatNum(delta)} bonus to ${names}`,
      };
    },
  };

  global.NPPowerCases = global.NPPowerCases || {};
  global.NPPowerCases.BONUS = powerCase;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = powerCase;
  }
})(typeof window !== 'undefined' ? window : globalThis);
