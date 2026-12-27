/**
 * NUMBER POWER - Power Case: EXCHANGE
 * Swaps total scores between two selected teams.
 */
(function (global) {
  'use strict';

  const powerCase = {
    meta: {
      id: 'EXCHANGE',
      label: 'EXCHANGE',
      title: 'Score Exchange',
      icon: 'repeat',
      accent: 'gold',
      defaultValue: 0,
      defaultTargetMode: 'SINGLE_OTHER',
      needsValue: false,
      supportsFull: false,
      valueLabel: 'Not Required',
      hint: 'Swaps total scores between two selected teams.',
    },

    formatBadge() {
      return 'SWAP';
    },

    validate() {
      return [];
    },

    simulate(ctx) {
      const { power, actingTeam, resolvedTargets, changes, errors, makeChange, formatNum } = ctx;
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
        return { summary: '', canForceSkip: true };
      }
      changes.push(makeChange(teamA, teamB.score, `Swapped with ${teamB.name}`));
      changes.push(makeChange(teamB, teamA.score, `Swapped with ${teamA.name}`));
      return {
        summary: `Exchanged scores between ${teamA.name} (${formatNum(teamA.score)}) and ${teamB.name} (${formatNum(teamB.score)})`,
      };
    },
  };

  global.NPPowerCases = global.NPPowerCases || {};
  global.NPPowerCases.EXCHANGE = powerCase;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = powerCase;
  }
})(typeof window !== 'undefined' ? window : globalThis);
