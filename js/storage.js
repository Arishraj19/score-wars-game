/**
 * NUMBER POWER - Storage Module
 * Handles localStorage auto-save, named save slots, and JSON export/import.
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'number_power_state_v1';
  const SAVES_KEY = 'number_power_saves_v1';
  const SCHEMA_VERSION = 1;

  function isAvailable() {
    try {
      const testKey = '__np_test__';
      global.localStorage.setItem(testKey, '1');
      global.localStorage.removeItem(testKey);
      return true;
    } catch (_) {
      return false;
    }
  }

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function validateStateShape(data) {
    if (!data || typeof data !== 'object') {
      return { valid: false, error: 'File does not contain a valid JSON object.' };
    }
    if (!Array.isArray(data.teams) || data.teams.length < 2 || data.teams.length > 10) {
      return { valid: false, error: 'Teams must be an array with 2 to 10 teams.' };
    }
    if (!Array.isArray(data.powers) || data.powers.length !== 60) {
      return { valid: false, error: 'Powers configuration must contain exactly 60 numbers.' };
    }
    if (!data.settings || typeof data.settings !== 'object') {
      return { valid: false, error: 'Missing game settings object.' };
    }
    const nums = new Set(data.powers.map((p) => Number(p.number)));
    if (nums.size !== 60) {
      return { valid: false, error: 'Powers must cover all unique numbers 1 through 60.' };
    }
    for (let i = 1; i <= 60; i++) {
      if (!nums.has(i)) {
        return { valid: false, error: `Missing power configuration for number ${i}.` };
      }
    }
    return { valid: true };
  }

  function saveState(state) {
    if (!isAvailable()) {
      return { ok: false, error: 'localStorage is unavailable in this browser context.' };
    }
    try {
      const payload = {
        schemaVersion: SCHEMA_VERSION,
        savedAt: new Date().toISOString(),
        state: deepClone(state),
      };
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      return { ok: true, savedAt: payload.savedAt };
    } catch (err) {
      return { ok: false, error: err && err.message ? err.message : 'Failed to save game state.' };
    }
  }

  function loadState() {
    if (!isAvailable()) return null;
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      const state = parsed && parsed.state ? parsed.state : parsed;
      const check = validateStateShape(state);
      if (!check.valid) return null;
      return state;
    } catch (_) {
      return null;
    }
  }

  function clearAutoSave() {
    if (!isAvailable()) return false;
    try {
      global.localStorage.removeItem(STORAGE_KEY);
      return true;
    } catch (_) {
      return false;
    }
  }

  function listSaves() {
    if (!isAvailable()) return [];
    try {
      const raw = global.localStorage.getItem(SAVES_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  }

  function createNamedSave(name, state) {
    if (!isAvailable()) {
      return { ok: false, error: 'localStorage is unavailable.' };
    }
    const cleanName = String(name || '').trim() || `Save ${new Date().toLocaleString()}`;
    const leader = state.teams.slice().sort((a, b) => b.score - a.score)[0];
    const slot = {
      id: `save_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name: cleanName,
      savedAt: new Date().toISOString(),
      teamCount: state.teams.length,
      selectedCount: Array.isArray(state.selectedNumbers) ? state.selectedNumbers.length : 0,
      status: state.status || 'setup',
      leaderName: leader ? leader.name : '-',
      leaderScore: leader ? leader.score : 0,
      state: deepClone(state),
    };
    const saves = listSaves();
    saves.unshift(slot);
    const trimmed = saves.slice(0, 20);
    try {
      global.localStorage.setItem(SAVES_KEY, JSON.stringify(trimmed));
      return { ok: true, slot };
    } catch (err) {
      return { ok: false, error: err && err.message ? err.message : 'Storage quota exceeded.' };
    }
  }

  function loadNamedSave(saveId) {
    const saves = listSaves();
    const found = saves.find((s) => s.id === saveId);
    if (!found) return { ok: false, error: 'Save slot not found.' };
    const check = validateStateShape(found.state);
    if (!check.valid) return { ok: false, error: check.error };
    return { ok: true, state: deepClone(found.state), name: found.name };
  }

  function deleteNamedSave(saveId) {
    if (!isAvailable()) return { ok: false, error: 'localStorage is unavailable.' };
    const saves = listSaves().filter((s) => s.id !== saveId);
    try {
      global.localStorage.setItem(SAVES_KEY, JSON.stringify(saves));
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err && err.message ? err.message : 'Failed to delete save.' };
    }
  }

  function exportJson(data, mode) {
    const exportType = mode === 'config' ? 'config' : 'full';
    const payload = {
      app: 'NUMBER POWER',
      schemaVersion: SCHEMA_VERSION,
      exportType,
      exportedAt: new Date().toISOString(),
      data:
        exportType === 'config'
          ? {
              gameName: data.gameName,
              teams: data.teams.map((t) => ({
                id: t.id,
                name: t.name,
                color: t.color,
                initialScore: t.initialScore,
                score: t.initialScore,
              })),
              settings: deepClone(data.settings),
              powers: deepClone(data.powers),
            }
          : deepClone(data),
    };
    return JSON.stringify(payload, null, 2);
  }

  function parseImportJson(jsonText) {
    let parsed;
    try {
      parsed = JSON.parse(jsonText);
    } catch (_) {
      return { ok: false, error: 'Invalid JSON file. Could not parse contents.' };
    }
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'Import file must be a JSON object.' };
    }
    const candidate = parsed.data && typeof parsed.data === 'object' ? parsed.data : parsed;
    const exportType = parsed.exportType === 'config' ? 'config' : 'full';
    const check = validateStateShape(candidate);
    if (!check.valid) {
      return { ok: false, error: check.error };
    }
    return {
      ok: true,
      exportType,
      data: deepClone(candidate),
    };
  }

  function triggerDownload(filename, content) {
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const Storage = {
    STORAGE_KEY,
    SAVES_KEY,
    SCHEMA_VERSION,
    isAvailable,
    deepClone,
    validateStateShape,
    saveState,
    loadState,
    clearAutoSave,
    listSaves,
    createNamedSave,
    loadNamedSave,
    deleteNamedSave,
    exportJson,
    parseImportJson,
    triggerDownload,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Storage;
  } else {
    global.NPStorage = Storage;
  }
})(typeof window !== 'undefined' ? window : globalThis);
