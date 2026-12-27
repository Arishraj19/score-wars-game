/**
 * NUMBER POWER - Powers Configuration Module
 * Defines all 9 power types, categories, defaults, presets for numbers 1-60, and CRUD helpers.
 */
(function (global) {
  'use strict';

  const TOTAL_NUMBERS = 60;

  const CATEGORIES = {
    NORMAL: 'NORMAL',
    SUPER: 'SUPER',
  };

  const POWER_TYPES = {
    ADD: {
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
    SUBTRACT: {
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
    EXCHANGE: {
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
    TRANSFER: {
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
    REVERSE: {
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
    RESET: {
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
    STEAL: {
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
    MULTIPLIER: {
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
    BONUS: {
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
  };

  const TARGET_MODES = [
    { id: 'SELF', label: 'Acting Team (Self)' },
    { id: 'SINGLE_OTHER', label: 'One Opponent Team' },
    { id: 'SINGLE_ANY', label: 'Any One Team' },
    { id: 'TWO_TEAMS', label: 'Any Two Teams (Exchange)' },
    { id: 'MULTI_SELECTED', label: 'Multiple Selected Teams' },
    { id: 'ALL_OTHERS', label: 'All Opponent Teams' },
    { id: 'ALL_TEAMS', label: 'All Teams' },
    { id: 'LEADER', label: 'Current Leader' },
    { id: 'LAST_PLACE', label: 'Lowest Scoring Team' },
  ];

  const TRANSFER_DIRECTIONS = [
    { id: 'FROM_ACTING', label: 'From Acting Team → Target' },
    { id: 'TO_ACTING', label: 'From Target → Acting Team' },
  ];

  const QUICK_TEMPLATES = [
    {
      label: '+5000 Normal',
      category: 'NORMAL',
      type: 'ADD',
      name: 'Score Surge',
      value: 5000,
      isFull: false,
      targetMode: 'SELF',
      transferDirection: 'FROM_ACTING',
      description: 'Add +5,000 points to your team score.',
      customRules: 'Applies immediately upon confirmation.',
    },
    {
      label: '+8000 Normal',
      category: 'NORMAL',
      type: 'ADD',
      name: 'Power Boost',
      value: 8000,
      isFull: false,
      targetMode: 'SELF',
      transferDirection: 'FROM_ACTING',
      description: 'Add +8,000 points to your team score.',
      customRules: 'High-value normal boost.',
    },
    {
      label: '-3000 Normal',
      category: 'NORMAL',
      type: 'SUBTRACT',
      name: 'Penalty Hit',
      value: 3000,
      isFull: false,
      targetMode: 'SELF',
      transferDirection: 'FROM_ACTING',
      description: 'Subtract 3,000 points from your team score.',
      customRules: 'Clamped at 0 if negative scores are disabled.',
    },
    {
      label: 'Full Score Steal',
      category: 'SUPER',
      type: 'STEAL',
      name: 'FULL SCORE STEAL',
      value: 0,
      isFull: true,
      targetMode: 'SINGLE_OTHER',
      transferDirection: 'TO_ACTING',
      description: 'Transfer all eligible points from one opponent team to your team.',
      customRules: 'Select any eligible opponent. Target score becomes 0.',
    },
    {
      label: 'Score Exchange',
      category: 'SUPER',
      type: 'EXCHANGE',
      name: 'SCORE EXCHANGE',
      value: 0,
      isFull: false,
      targetMode: 'SINGLE_OTHER',
      transferDirection: 'FROM_ACTING',
      description: 'Exchange total scores between your team and a chosen opponent.',
      customRules: 'Both teams keep their new swapped totals.',
    },
    {
      label: 'Team Reset',
      category: 'SUPER',
      type: 'RESET',
      name: 'TEAM RESET',
      value: 0,
      isFull: false,
      targetMode: 'SINGLE_OTHER',
      transferDirection: 'FROM_ACTING',
      description: "Reset a selected opponent team's score to zero.",
      customRules: 'Cannot target your own team.',
    },
    {
      label: 'Power Reversal',
      category: 'SUPER',
      type: 'REVERSE',
      name: 'POWER REVERSAL',
      value: 0,
      isFull: false,
      targetMode: 'SINGLE_ANY',
      transferDirection: 'FROM_ACTING',
      description: "Reverse the digits of any selected team's score.",
      customRules: 'Example: 1234 becomes 4321; trailing zeros are dropped (1200 → 21).',
    },
    {
      label: 'Multi Team Bonus',
      category: 'SUPER',
      type: 'BONUS',
      name: 'MULTI TEAM BONUS',
      value: 5000,
      isFull: false,
      targetMode: 'MULTI_SELECTED',
      transferDirection: 'FROM_ACTING',
      description: 'Give +5,000 bonus points to selected teams.',
      customRules: 'Choose one or more eligible teams before confirming.',
    },
    {
      label: '2x Score Multiplier',
      category: 'SUPER',
      type: 'MULTIPLIER',
      name: 'DOUBLE SCORE',
      value: 2,
      isFull: false,
      targetMode: 'SELF',
      transferDirection: 'FROM_ACTING',
      description: "Multiply your team's current score by 2×.",
      customRules: 'If score is 0 or negative, multiplier applies mathematically.',
    },
  ];

  function makePowerId(num) {
    return `pwr_${String(num).padStart(2, '0')}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function createPowerObject(number, overrides) {
    const type = overrides && POWER_TYPES[overrides.type] ? overrides.type : 'ADD';
    const meta = POWER_TYPES[type];
    return {
      id: (overrides && overrides.id) || makePowerId(number),
      number: Number(number),
      category: overrides && overrides.category === 'SUPER' ? 'SUPER' : 'NORMAL',
      type,
      name: (overrides && overrides.name) || meta.title,
      value: overrides && typeof overrides.value === 'number' && !Number.isNaN(overrides.value)
        ? overrides.value
        : meta.defaultValue,
      isFull: Boolean(overrides && overrides.isFull),
      targetMode: (overrides && overrides.targetMode) || meta.defaultTargetMode,
      transferDirection: (overrides && overrides.transferDirection) || 'FROM_ACTING',
      eligibleTeamIds: Array.isArray(overrides && overrides.eligibleTeamIds)
        ? overrides.eligibleTeamIds.slice()
        : [],
      description: (overrides && overrides.description) || meta.hint,
      customRules: (overrides && overrides.customRules) || '',
      isCleared: Boolean(overrides && overrides.isCleared),
    };
  }

  /**
   * Generates a well-balanced preset across numbers 1-60:
   * - 45 NORMAL POWERS
   * - 15 SUPER POWERS
   */
  function createDefaultPowers() {
    const presets = [
      // --- 45 NORMAL POWERS ---
      { category: 'NORMAL', type: 'ADD', name: 'Score Boost', value: 5000, targetMode: 'SELF', description: 'Add +5,000 points to your team.' },
      { category: 'NORMAL', type: 'ADD', name: 'Score Boost', value: 5000, targetMode: 'SELF', description: 'Add +5,000 points to your team.' },
      { category: 'NORMAL', type: 'ADD', name: 'Score Boost', value: 5000, targetMode: 'SELF', description: 'Add +5,000 points to your team.' },
      { category: 'NORMAL', type: 'ADD', name: 'Quick Points', value: 2000, targetMode: 'SELF', description: 'Add +2,000 points to your team.' },
      { category: 'NORMAL', type: 'ADD', name: 'Quick Points', value: 2000, targetMode: 'SELF', description: 'Add +2,000 points to your team.' },
      { category: 'NORMAL', type: 'ADD', name: 'Lucky Gain', value: 3000, targetMode: 'SELF', description: 'Add +3,000 points to your team.' },
      { category: 'NORMAL', type: 'ADD', name: 'Lucky Gain', value: 3000, targetMode: 'SELF', description: 'Add +3,000 points to your team.' },
      { category: 'NORMAL', type: 'ADD', name: 'Lucky Gain', value: 3000, targetMode: 'SELF', description: 'Add +3,000 points to your team.' },
      { category: 'NORMAL', type: 'ADD', name: 'Strong Gain', value: 4000, targetMode: 'SELF', description: 'Add +4,000 points to your team.' },
      { category: 'NORMAL', type: 'ADD', name: 'Strong Gain', value: 4000, targetMode: 'SELF', description: 'Add +4,000 points to your team.' },
      { category: 'NORMAL', type: 'ADD', name: 'Big Gain', value: 6000, targetMode: 'SELF', description: 'Add +6,000 points to your team.' },
      { category: 'NORMAL', type: 'ADD', name: 'Mega Boost', value: 8000, targetMode: 'SELF', description: 'Add +8,000 points to your team.' },
      { category: 'NORMAL', type: 'ADD', name: 'Mega Boost', value: 8000, targetMode: 'SELF', description: 'Add +8,000 points to your team.' },
      { category: 'NORMAL', type: 'ADD', name: 'Small Plus', value: 1000, targetMode: 'SELF', description: 'Add +1,000 points to your team.' },
      { category: 'NORMAL', type: 'ADD', name: 'Small Plus', value: 1500, targetMode: 'SELF', description: 'Add +1,500 points to your team.' },

      { category: 'NORMAL', type: 'SUBTRACT', name: 'Minor Slip', value: 500, targetMode: 'SELF', description: 'Lose 500 points from your team.' },
      { category: 'NORMAL', type: 'SUBTRACT', name: 'Minor Slip', value: 500, targetMode: 'SELF', description: 'Lose 500 points from your team.' },
      { category: 'NORMAL', type: 'SUBTRACT', name: 'Small Penalty', value: 1000, targetMode: 'SELF', description: 'Lose 1,000 points from your team.' },
      { category: 'NORMAL', type: 'SUBTRACT', name: 'Small Penalty', value: 1500, targetMode: 'SELF', description: 'Lose 1,500 points from your team.' },
      { category: 'NORMAL', type: 'SUBTRACT', name: 'Tax Cut', value: 2000, targetMode: 'SELF', description: 'Lose 2,000 points from your team.' },
      { category: 'NORMAL', type: 'SUBTRACT', name: 'Penalty Drop', value: 3000, targetMode: 'SELF', description: 'Lose 3,000 points from your team.' },
      { category: 'NORMAL', type: 'SUBTRACT', name: 'Penalty Drop', value: 3000, targetMode: 'SELF', description: 'Lose 3,000 points from your team.' },
      { category: 'NORMAL', type: 'SUBTRACT', name: 'Heavy Fine', value: 4000, targetMode: 'SELF', description: 'Lose 4,000 points from your team.' },
      { category: 'NORMAL', type: 'SUBTRACT', name: 'Rival Tax', value: 2000, targetMode: 'SINGLE_OTHER', description: 'Subtract 2,000 points from a chosen opponent.' },
      { category: 'NORMAL', type: 'SUBTRACT', name: 'Leader Penalty', value: 2500, targetMode: 'LEADER', description: 'Subtract 2,500 points from the current leader.' },

      { category: 'NORMAL', type: 'BONUS', name: 'Team Bonus', value: 2500, targetMode: 'SELF', description: 'Award +2,500 bonus points to your team.' },
      { category: 'NORMAL', type: 'BONUS', name: 'Team Bonus', value: 3500, targetMode: 'SELF', description: 'Award +3,500 bonus points to your team.' },
      { category: 'NORMAL', type: 'BONUS', name: 'Underdog Boost', value: 4000, targetMode: 'LAST_PLACE', description: 'Give +4,000 bonus points to the lowest scoring team.' },
      { category: 'NORMAL', type: 'BONUS', name: 'Friendly Gift', value: 1500, targetMode: 'SINGLE_OTHER', description: 'Gift +1,500 bonus points to an opponent team.' },
      { category: 'NORMAL', type: 'BONUS', name: 'Fair Play Bonus', value: 1000, targetMode: 'ALL_TEAMS', description: 'Every team receives +1,000 bonus points!' },
      { category: 'NORMAL', type: 'BONUS', name: 'Crowd Bonus', value: 1500, targetMode: 'ALL_OTHERS', description: 'All opponent teams receive +1,500 points.' },
      { category: 'NORMAL', type: 'BONUS', name: 'Team Spirit', value: 3000, targetMode: 'SELF', description: 'Award +3,000 bonus points to your team.' },

      { category: 'NORMAL', type: 'TRANSFER', name: 'Small Transfer', value: 1500, targetMode: 'SINGLE_OTHER', transferDirection: 'FROM_ACTING', description: 'Transfer 1,500 points from your team to an opponent.' },
      { category: 'NORMAL', type: 'TRANSFER', name: 'Support Transfer', value: 2000, targetMode: 'SINGLE_OTHER', transferDirection: 'FROM_ACTING', description: 'Transfer 2,000 points from your team to an opponent.' },
      { category: 'NORMAL', type: 'TRANSFER', name: 'Collect Debt', value: 2000, targetMode: 'SINGLE_OTHER', transferDirection: 'TO_ACTING', description: 'Collect 2,000 points from a chosen opponent.' },
      { category: 'NORMAL', type: 'TRANSFER', name: 'Collect Debt', value: 1500, targetMode: 'SINGLE_OTHER', transferDirection: 'TO_ACTING', description: 'Collect 1,500 points from a chosen opponent.' },
      { category: 'NORMAL', type: 'TRANSFER', name: 'Quick Trade', value: 1000, targetMode: 'SINGLE_OTHER', transferDirection: 'TO_ACTING', description: 'Pull 1,000 points from an opponent to your team.' },

      { category: 'NORMAL', type: 'STEAL', name: 'Pocket Steal', value: 1500, targetMode: 'SINGLE_OTHER', description: 'Steal 1,500 points from a chosen opponent.' },
      { category: 'NORMAL', type: 'STEAL', name: 'Quick Snatch', value: 2500, targetMode: 'SINGLE_OTHER', description: 'Steal 2,500 points from a chosen opponent.' },
      { category: 'NORMAL', type: 'STEAL', name: 'Sneaky Steal', value: 2000, targetMode: 'SINGLE_OTHER', description: 'Steal 2,000 points from a chosen opponent.' },

      { category: 'NORMAL', type: 'MULTIPLIER', name: 'Small Boost ×1.2', value: 1.2, targetMode: 'SELF', description: 'Multiply your current score by 1.2×.' },
      { category: 'NORMAL', type: 'MULTIPLIER', name: 'Steady ×1.25', value: 1.25, targetMode: 'SELF', description: 'Multiply your current score by 1.25×.' },
      { category: 'NORMAL', type: 'MULTIPLIER', name: 'Trim ×0.9', value: 0.9, targetMode: 'SINGLE_OTHER', description: 'Reduce an opponent score to 90% (×0.9).' },
      { category: 'NORMAL', type: 'ADD', name: 'Spark Points', value: 2500, targetMode: 'SELF', description: 'Add +2,500 points to your team.' },
      { category: 'NORMAL', type: 'SUBTRACT', name: 'Oops! -1000', value: 1000, targetMode: 'SELF', description: 'Subtract 1,000 points from your team.' },

      // --- 15 SUPER POWERS ---
      { category: 'SUPER', type: 'STEAL', name: 'FULL SCORE STEAL', value: 0, isFull: true, targetMode: 'SINGLE_OTHER', description: 'Transfer ALL eligible points from one opponent team to your team.', customRules: 'Target score drops to zero. Maximum strategic impact!' },
      { category: 'SUPER', type: 'STEAL', name: 'FULL SCORE STEAL', value: 0, isFull: true, targetMode: 'SINGLE_OTHER', description: 'Transfer ALL eligible points from one opponent team to your team.', customRules: 'Target score drops to zero. Maximum strategic impact!' },
      { category: 'SUPER', type: 'EXCHANGE', name: 'SCORE EXCHANGE', value: 0, targetMode: 'SINGLE_OTHER', description: 'Exchange total scores between your team and a chosen opponent.', customRules: 'Both teams trade their complete current totals.' },
      { category: 'SUPER', type: 'EXCHANGE', name: 'GRAND SWAP', value: 0, targetMode: 'TWO_TEAMS', description: 'Swap scores between ANY two teams on the scoreboard!', customRules: 'You may pick two opponents or include your own team.' },
      { category: 'SUPER', type: 'EXCHANGE', name: 'SCORE EXCHANGE', value: 0, targetMode: 'SINGLE_OTHER', description: 'Exchange total scores between your team and a chosen opponent.', customRules: 'Great comeback card when trailing.' },
      { category: 'SUPER', type: 'RESET', name: 'TEAM RESET', value: 0, targetMode: 'SINGLE_OTHER', description: "Set a chosen opponent team's score to zero.", customRules: 'Cannot target your own team.' },
      { category: 'SUPER', type: 'RESET', name: 'ZERO OUT', value: 0, targetMode: 'LEADER', description: "Reset the current leader's score to zero!", customRules: 'Automatically targets the highest-scoring team.' },
      { category: 'SUPER', type: 'TRANSFER', name: 'MEGA TRANSFER', value: 0, isFull: true, targetMode: 'SINGLE_OTHER', transferDirection: 'TO_ACTING', description: 'Transfer an opponent team’s full score directly to your team.', customRules: 'Applies only if target has eligible points.' },
      { category: 'SUPER', type: 'TRANSFER', name: 'HEAVY TRANSFER', value: 6000, isFull: false, targetMode: 'SINGLE_OTHER', transferDirection: 'TO_ACTING', description: 'Pull 6,000 points from an opponent to your team.', customRules: 'Blocked if opponent has fewer than 6,000 points and negatives are off.' },
      { category: 'SUPER', type: 'BONUS', name: 'MULTI TEAM BONUS', value: 5000, targetMode: 'MULTI_SELECTED', description: 'Grant +5,000 bonus points to multiple selected teams.', customRules: 'Select one or more teams to reward.' },
      { category: 'SUPER', type: 'BONUS', name: 'JACKPOT BONUS', value: 12000, targetMode: 'SELF', description: 'Massive +12,000 jackpot added to your score!', customRules: 'Instant game changer.' },
      { category: 'SUPER', type: 'REVERSE', name: 'POWER REVERSAL', value: 0, targetMode: 'SINGLE_ANY', description: "Reverse the digits of a selected team's score (e.g. 1234 → 4321).", customRules: 'Trailing zeros drop after reversal (1200 → 21).' },
      { category: 'SUPER', type: 'REVERSE', name: 'POWER REVERSAL', value: 0, targetMode: 'SINGLE_OTHER', description: "Reverse the digits of an opponent team's score!", customRules: 'Example: 9000 becomes 9; 2459 becomes 9542.' },
      { category: 'SUPER', type: 'MULTIPLIER', name: 'DOUBLE SCORE ×2', value: 2, targetMode: 'SELF', description: "Double your team's current score (×2)!", customRules: 'Rounds to the nearest whole number.' },
      { category: 'SUPER', type: 'MULTIPLIER', name: 'HALF STRIKE ×0.5', value: 0.5, targetMode: 'SINGLE_OTHER', description: "Cut a chosen opponent's score in half (×0.5)!", customRules: 'Rounds to the nearest whole number.' },
    ];

    // Interleave cleanly so initial default layout feels spread out before shuffling
    const normals = presets.filter((p) => p.category === 'NORMAL');
    const supers = presets.filter((p) => p.category === 'SUPER');
    const arranged = [];
    let ni = 0;
    let si = 0;
    for (let num = 1; num <= TOTAL_NUMBERS; num++) {
      // Every 4th slot is a Super Power initially (15 total)
      if (num % 4 === 0 && si < supers.length) {
        arranged.push(createPowerObject(num, supers[si++]));
      } else if (ni < normals.length) {
        arranged.push(createPowerObject(num, normals[ni++]));
      } else if (si < supers.length) {
        arranged.push(createPowerObject(num, supers[si++]));
      }
    }
    return arranged;
  }

  function updatePower(powers, number, updates) {
    const num = Number(number);
    return powers.map((p) => {
      if (Number(p.number) !== num) return p;
      const merged = Object.assign({}, p, updates, { number: num, id: p.id });
      if (!POWER_TYPES[merged.type]) merged.type = 'ADD';
      merged.category = merged.category === 'SUPER' ? 'SUPER' : 'NORMAL';
      merged.value = Number(merged.value);
      if (Number.isNaN(merged.value)) merged.value = 0;
      merged.isFull = Boolean(merged.isFull);
      merged.isCleared = Boolean(updates.isCleared === true);
      if (!Array.isArray(merged.eligibleTeamIds)) merged.eligibleTeamIds = [];
      return merged;
    });
  }

  function clearPower(powers, number) {
    return updatePower(powers, number, {
      category: 'NORMAL',
      type: 'ADD',
      name: 'No Power',
      value: 0,
      isFull: false,
      targetMode: 'SELF',
      transferDirection: 'FROM_ACTING',
      eligibleTeamIds: [],
      description: 'This number currently has no effect (cleared by Admin).',
      customRules: 'Configure this slot before starting if desired.',
      isCleared: true,
    });
  }

  function duplicatePower(powers, sourceNumber, targetNumber) {
    const srcNum = Number(sourceNumber);
    const dstNum = Number(targetNumber);
    const src = powers.find((p) => Number(p.number) === srcNum);
    if (!src || dstNum < 1 || dstNum > TOTAL_NUMBERS || srcNum === dstNum) {
      return powers;
    }
    return powers.map((p) => {
      if (Number(p.number) !== dstNum) return p;
      return Object.assign({}, src, {
        id: makePowerId(dstNum),
        number: dstNum,
        eligibleTeamIds: Array.isArray(src.eligibleTeamIds) ? src.eligibleTeamIds.slice() : [],
      });
    });
  }

  function resetSinglePower(powers, number) {
    const num = Number(number);
    const defaults = createDefaultPowers();
    const def = defaults.find((p) => Number(p.number) === num);
    if (!def) return powers;
    return powers.map((p) => (Number(p.number) === num ? Object.assign({}, def, { id: p.id }) : p));
  }

  function formatPowerBadge(power) {
    if (!power) return '';
    if (power.isCleared) return 'NONE';
    switch (power.type) {
      case 'ADD':
      case 'BONUS':
        return `${power.value >= 0 ? '+' : ''}${formatNum(power.value)}`;
      case 'SUBTRACT':
        return `-${formatNum(Math.abs(power.value))}`;
      case 'TRANSFER':
        return power.isFull ? 'FULL MOVE' : `⇄ ${formatNum(Math.abs(power.value))}`;
      case 'STEAL':
        return power.isFull ? 'FULL STEAL' : `STEAL ${formatNum(Math.abs(power.value))}`;
      case 'EXCHANGE':
        return 'SWAP';
      case 'REVERSE':
        return 'REVERSE';
      case 'RESET':
        return `→ ${formatNum(power.value)}`;
      case 'MULTIPLIER':
        return `×${power.value}`;
      default:
        return power.type;
    }
  }

  function formatNum(n) {
    return Number(n || 0).toLocaleString('en-US');
  }

  function countCategories(powers) {
    let normal = 0;
    let superCount = 0;
    let cleared = 0;
    for (const p of powers) {
      if (p.isCleared) cleared++;
      if (p.category === 'SUPER') superCount++;
      else normal++;
    }
    return { normal, super: superCount, cleared, total: powers.length };
  }

  function validatePower(power) {
    const errors = [];
    if (!POWER_TYPES[power.type]) errors.push('Invalid power type.');
    if (power.type === 'MULTIPLIER' && (Number.isNaN(Number(power.value)) || Number(power.value) < -100 || Number(power.value) > 100)) {
      errors.push('Multiplier must be a number between -100 and 100.');
    }
    if ((power.type === 'ADD' || power.type === 'SUBTRACT' || power.type === 'BONUS') && Number.isNaN(Number(power.value))) {
      errors.push('Point value must be a valid number.');
    }
    if ((power.type === 'TRANSFER' || power.type === 'STEAL') && !power.isFull && (Number(power.value) < 0 || Number.isNaN(Number(power.value)))) {
      errors.push('Transfer/Steal amount must be 0 or positive (or enable Full Score).');
    }
    return errors;
  }

  const Powers = {
    TOTAL_NUMBERS,
    CATEGORIES,
    POWER_TYPES,
    TARGET_MODES,
    TRANSFER_DIRECTIONS,
    QUICK_TEMPLATES,
    makePowerId,
    createPowerObject,
    createDefaultPowers,
    updatePower,
    clearPower,
    duplicatePower,
    resetSinglePower,
    formatPowerBadge,
    formatNum,
    countCategories,
    validatePower,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Powers;
  } else {
    global.NPPowers = Powers;
  }
})(typeof window !== 'undefined' ? window : globalThis);
