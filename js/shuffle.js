/**
 * NUMBER POWER - Intelligent Power Shuffle Module
 * Guarantees zero duplicates and zero lost powers across numbers 1-60.
 * Keeps NORMAL and SUPER categories separate by default, with optional mixing.
 */
(function (global) {
  'use strict';

  function clonePower(p) {
    return Object.assign({}, p, {
      eligibleTeamIds: Array.isArray(p.eligibleTeamIds) ? p.eligibleTeamIds.slice() : [],
    });
  }

  function fisherYates(arr, rng) {
    const out = arr.slice();
    const random = typeof rng === 'function' ? rng : Math.random;
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  /**
   * Computes a deterministic signature for integrity verification.
   */
  function buildSignatureMap(powers) {
    const map = new Map();
    for (const p of powers) {
      const key = p.id || `${p.category}|${p.type}|${p.name}|${p.value}|${p.isFull}|${p.targetMode}`;
      map.set(key, (map.get(key) || 0) + 1);
    }
    return map;
  }

  /**
   * Verifies that shuffled powers preserve every single original power exactly once,
   * cover numbers 1-60 uniquely, and respect category separation if requested.
   */
  function verifyIntegrity(beforePowers, afterPowers, options) {
    const keepSeparate = !(options && options.mixCategories === true);
    const errors = [];

    if (!Array.isArray(beforePowers) || !Array.isArray(afterPowers)) {
      return { valid: false, errors: ['Powers lists must be arrays.'], stats: null };
    }
    if (beforePowers.length !== afterPowers.length || afterPowers.length !== 60) {
      errors.push(`Expected 60 powers; before=${beforePowers.length}, after=${afterPowers.length}.`);
    }

    const nums = new Set(afterPowers.map((p) => Number(p.number)));
    if (nums.size !== 60) {
      errors.push(`Numbers are not unique 1-60 (found ${nums.size} unique).`);
    }

    const beforeSig = buildSignatureMap(beforePowers);
    const afterSig = buildSignatureMap(afterPowers);
    let missingCount = 0;
    let duplicateCount = 0;

    for (const [key, count] of beforeSig.entries()) {
      const afterCount = afterSig.get(key) || 0;
      if (afterCount < count) missingCount += count - afterCount;
      if (afterCount > count) duplicateCount += afterCount - count;
    }
    for (const [key, count] of afterSig.entries()) {
      if (!beforeSig.has(key)) duplicateCount += count;
    }

    if (missingCount > 0) errors.push(`${missingCount} power(s) would be lost.`);
    if (duplicateCount > 0) errors.push(`${duplicateCount} power(s) would be duplicated.`);

    let categoryMovedCount = 0;
    let changedCount = 0;
    const beforeByNum = new Map(beforePowers.map((p) => [Number(p.number), p]));
    let normalBefore = 0;
    let superBefore = 0;
    let normalAfter = 0;
    let superAfter = 0;

    for (const p of beforePowers) {
      if (p.category === 'SUPER') superBefore++;
      else normalBefore++;
    }
    for (const p of afterPowers) {
      if (p.category === 'SUPER') superAfter++;
      else normalAfter++;
      const prev = beforeByNum.get(Number(p.number));
      if (prev) {
        if (prev.id !== p.id) changedCount++;
        if (prev.category !== p.category) categoryMovedCount++;
      }
    }

    if (normalBefore !== normalAfter || superBefore !== superAfter) {
      errors.push('Category totals changed during shuffle.');
    }
    if (keepSeparate && categoryMovedCount > 0) {
      errors.push(`${categoryMovedCount} number(s) changed category while separation is enabled.`);
    }

    return {
      valid: errors.length === 0,
      errors,
      stats: {
        total: afterPowers.length,
        normalCount: normalAfter,
        superCount: superAfter,
        missingCount,
        duplicateCount,
        changedCount,
        categoryMovedCount,
      },
    };
  }

  /**
   * Generates a shuffled arrangement of powers without mutating the input array.
   * options: { mixCategories: boolean, rng?: function }
   */
  function generateShuffle(powers, options) {
    const mixCategories = Boolean(options && options.mixCategories);
    const rng = options && options.rng;
    const sorted = powers.slice().sort((a, b) => Number(a.number) - Number(b.number)).map(clonePower);

    let candidate;
    if (mixCategories) {
      const shuffledPayloads = fisherYates(sorted, rng);
      candidate = shuffledPayloads.map((p, idx) =>
        Object.assign(clonePower(p), { number: idx + 1 })
      );
    } else {
      const normalSlots = [];
      const superSlots = [];
      const normalPayloads = [];
      const superPayloads = [];

      sorted.forEach((p) => {
        if (p.category === 'SUPER') {
          superSlots.push(Number(p.number));
          superPayloads.push(clonePower(p));
        } else {
          normalSlots.push(Number(p.number));
          normalPayloads.push(clonePower(p));
        }
      });

      const shNormal = fisherYates(normalPayloads, rng);
      const shSuper = fisherYates(superPayloads, rng);
      const byNum = new Map();

      normalSlots.forEach((slotNum, idx) => {
        byNum.set(slotNum, Object.assign(shNormal[idx], { number: slotNum }));
      });
      superSlots.forEach((slotNum, idx) => {
        byNum.set(slotNum, Object.assign(shSuper[idx], { number: slotNum }));
      });

      candidate = [];
      for (let num = 1; num <= 60; num++) {
        candidate.push(byNum.get(num));
      }
    }

    const verification = verifyIntegrity(sorted, candidate, { mixCategories });
    const changes = candidate.map((after) => {
      const before = sorted.find((b) => Number(b.number) === Number(after.number));
      return {
        number: Number(after.number),
        before,
        after,
        changed: !before || before.id !== after.id,
        categoryChanged: !before || before.category !== after.category,
      };
    });

    return {
      powers: candidate,
      mixCategories,
      verification,
      changes,
    };
  }

  const Shuffle = {
    fisherYates,
    verifyIntegrity,
    generateShuffle,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Shuffle;
  } else {
    global.NPShuffle = Shuffle;
  }
})(typeof window !== 'undefined' ? window : globalThis);
