/**
 * NUMBER POWER - Power Case: REVERSE
 * Reverses the digits of the selected team score (e.g. 1234 → 4321).
 */
(function (global) {
  'use strict';

  const powerCase = {
    meta: {
      id: 'REVERSE',
      label: 'REVERSE',
      title: 'Power Reversal',
      icon: 'refresh-cw',
      accent: 'gold',
      defaultValue: 0,
      defaultTargetMode: 'SINGLE_ANY',
      needsValue: false,
      supportsFull: false,
      valueLabel: 'Not Required',
      hint: 'Reverses the digits of the selected team score (e.g. 1234 → 4321).',
    },

    formatBadge() {
      return 'REVERSE';
    },

    validate() {
      return [];
    },

    simulate(ctx) {
      const { resolvedTargets, changes, makeChange, formatNum, reverseDigits } = ctx;
      for (const t of resolvedTargets) {
        const rev = reverseDigits(t.score);
        changes.push(makeChange(t, rev, `Digits reversed (${t.score} → ${rev})`));
      }
      if (resolvedTargets.length === 1) {
        const c = changes[0];
        return {
          summary: `Reversed ${c.teamName}: ${formatNum(c.before)} → ${formatNum(c.after)}`,
        };
      }
      return {
        summary: `Reversed digits for ${resolvedTargets.length} team(s)`,
      };
    },
  };

  global.NPPowerCases = global.NPPowerCases || {};
  global.NPPowerCases.REVERSE = powerCase;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = powerCase;
  }
})(typeof window !== 'undefined' ? window : globalThis);
