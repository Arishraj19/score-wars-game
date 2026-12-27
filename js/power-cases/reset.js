/**
 * NUMBER POWER - Power Case: RESET
 * Sets the selected team score to zero (or custom reset value).
 */
(function (global) {
  'use strict';

  const powerCase = {
    meta: {
      id: 'RESET',
      label: 'RESET',
      title: 'Team Reset',
      icon: 'rotate-ccw',
      accent: 'orange',
      defaultValue: 0,
      defaultTargetMode: 'SINGLE_OTHER',
      needsValue: true,
      supportsFull: false,
      valueLabel: 'Reset Score To',
      hint: 'Sets the selected team score to zero (or custom reset value).',
    },

    formatBadge(power, formatNum) {
      return `→ ${formatNum(power.value)}`;
    },

    validate() {
      return [];
    },

    simulate(ctx) {
      const { resolvedTargets, allowNeg, rawValue, changes, warnings, makeChange, formatNum } = ctx;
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
      return {
        summary: `Reset ${names} score to ${formatNum(resetTo)}`,
      };
    },
  };

  global.NPPowerCases = global.NPPowerCases || {};
  global.NPPowerCases.RESET = powerCase;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = powerCase;
  }
})(typeof window !== 'undefined' ? window : globalThis);
