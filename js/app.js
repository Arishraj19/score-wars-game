/**
 * NUMBER POWER - Application UI Controller
 * Wires state management, scoring engine, shuffle preview, 3D card flip reveal,
 * Admin Power Editor, history ledger, storage backups, and responsive notifications.
 */
(function () {
  'use strict';

  const Storage = window.NPStorage;
  const Powers = window.NPPowers;
  const Shuffle = window.NPShuffle;
  const Scoring = window.NPScoring;
  const Game = window.NPGame;

  /* ==================== LUCIDE-STYLE INLINE SVG ICONS ==================== */
  const ICONS = {
    zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>',
    sliders: '<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>',
    history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
    database: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>',
    undo: '<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/>',
    play: '<polygon points="6 4 20 12 6 20 6 4"/>',
    'chevron-left': '<polyline points="15 18 9 12 15 6"/>',
    'chevron-right': '<polyline points="9 18 15 12 9 6"/>',
    'chevron-up': '<polyline points="18 15 12 9 6 15"/>',
    'chevron-down': '<polyline points="6 9 12 15 18 9"/>',
    sparkles: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M19 3v4"/><path d="M21 5h-4"/>',
    shuffle: '<polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/>',
    trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
    'rotate-ccw': '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/>',
    activity: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    unlock: '<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
    'plus-circle': '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/>',
    'minus-circle': '<circle cx="12" cy="12" r="10"/><line x1="8" y1="12" x2="16" y2="12"/>',
    repeat: '<polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>',
    'arrow-left-right': '<polyline points="17 11 21 7 17 3"/><line x1="21" y1="7" x2="9" y2="7"/><polyline points="7 21 3 17 7 13"/><line x1="15" y1="17" x2="3" y2="17"/>',
    'refresh-cw': '<polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>',
    'trending-up': '<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>',
    gift: '<polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/>',
    search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    edit: '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
    save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>',
    'file-json': '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>',
  };

  function svgIcon(name, extraClass) {
    const body = ICONS[name] || ICONS.zap;
    return `<svg class="icon ${extraClass || ''}" viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
  }

  function hydrateIcons(root) {
    const els = (root || document).querySelectorAll('[data-icon]');
    els.forEach((el) => {
      el.innerHTML = svgIcon(el.getAttribute('data-icon'));
    });
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function fmt(n) {
    return Number(n || 0).toLocaleString('en-US');
  }

  function formatTime(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    } catch (_) {
      return '';
    }
  }

  function formatDateTime(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleString([], {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch (_) {
      return '';
    }
  }

  /* ==================== APPLICATION STATE ==================== */
  let state;
  let activeView = 'board';
  let activeAdminTab = 'teams';
  let pendingShuffle = null;
  let shuffleViewMode = 'changed';
  let editingPowerNumber = null;
  let duplicateSourceNumber = null;
  let confirmCallback = null;
  let lastPoppedTeamIds = new Set();

  // Active reveal workflow context (guarded against double-apply)
  let revealCtx = null;

  function loadOrCreateState() {
    const saved = Storage.loadState();
    if (saved) {
      return Game.normalizeState(saved);
    }
    const fresh = Game.createInitialState({ teamCount: 4 });
    // Generate a clean initial shuffle for first load
    const sh = Shuffle.generateShuffle(fresh.powers, { mixCategories: false });
    if (sh.verification.valid) fresh.powers = sh.powers;
    return fresh;
  }

  function persistState(silent) {
    const res = Storage.saveState(state);
    const indicator = document.getElementById('saveIndicator');
    if (indicator) {
      if (res.ok) {
        indicator.textContent = `Saved ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
      } else {
        indicator.textContent = 'Save unavailable';
      }
    }
    if (!res.ok && !silent) {
      toast(res.error || 'Could not auto-save to localStorage.', 'warn');
    }
  }

  /* ==================== TOAST & CONFIRM ==================== */
  function toast(message, type) {
    const container = document.getElementById('toastContainer');
    const el = document.createElement('div');
    el.className = `toast ${type ? 'toast-' + type : ''}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateX(20px)';
      el.style.transition = 'all 0.2s ease';
      setTimeout(() => el.remove(), 220);
    }, 3400);
  }

  function openConfirm(title, message, okLabel, onOk, isDanger) {
    document.getElementById('confirmTitle').textContent = title;
    document.getElementById('confirmMessage').textContent = message;
    const okBtn = document.getElementById('btnConfirmOk');
    okBtn.textContent = okLabel || 'Confirm';
    okBtn.className = `btn ${isDanger ? 'btn-danger' : 'btn-primary'}`;
    confirmCallback = onOk;
    document.getElementById('confirmModal').classList.remove('hidden');
  }

  function closeConfirm() {
    document.getElementById('confirmModal').classList.add('hidden');
    confirmCallback = null;
  }

  function triggerSuperFlash() {
    const el = document.getElementById('superFlashOverlay');
    el.classList.remove('hidden');
    // Restart animation
    void el.offsetWidth;
    setTimeout(() => el.classList.add('hidden'), 900);
  }

  /* ==================== NAVIGATION ==================== */
  function switchView(viewName) {
    activeView = viewName;
    document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
    const target = document.getElementById(`view-${viewName}`);
    if (target) target.classList.add('active');
    document.querySelectorAll('.nav-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.view === viewName);
    });
    renderAll();
  }

  function switchAdminTab(tabName) {
    activeAdminTab = tabName;
    document.querySelectorAll('.subtab').forEach((b) => {
      b.classList.toggle('active', b.dataset.admintab === tabName);
    });
    document.querySelectorAll('.admintab-panel').forEach((p) => {
      p.classList.toggle('active', p.id === `admintab-${tabName}`);
    });
    if (tabName === 'teams') renderTeamsEditor();
    if (tabName === 'powers') renderPowersTable();
    if (tabName === 'shuffle') renderShufflePanel();
    if (tabName === 'settings') renderSettingsPanel();
  }

  /* ==================== RENDERING ==================== */
  function renderHeader() {
    document.getElementById('headerGameName').textContent = state.gameName || 'NUMBER POWER';
    const pill = document.getElementById('gameStatusPill');
    pill.className = 'status-pill';
    if (state.status === 'setup') {
      pill.classList.add('status-setup');
      pill.textContent = 'SETUP';
    } else if (state.status === 'playing') {
      pill.classList.add('status-playing');
      pill.textContent = 'LIVE • LOCKED';
    } else {
      pill.classList.add('status-ended');
      pill.textContent = 'COMPLETE';
    }

    document.getElementById('historyCountBadge').textContent = String(state.history.length);

    const startBtn = document.getElementById('btnStartOrNew');
    if (state.status === 'setup') {
      startBtn.innerHTML = `${svgIcon('play')}<span>Start Game</span>`;
      startBtn.className = 'btn btn-sm btn-primary';
    } else {
      startBtn.innerHTML = `${svgIcon('rotate-ccw')}<span>New Game</span>`;
      startBtn.className = 'btn btn-sm btn-gold-outline';
    }

    document.getElementById('btnQuickUndo').disabled = state.history.length === 0;
  }

  function renderBoard() {
    const activeTeam = Game.getActiveTeam(state);
    const usedSet = new Set(state.selectedNumbers);

    // Telemetry strip
    document.getElementById('turnNumberDisplay').textContent = String(state.turnNumber);
    const turnDot = document.getElementById('turnDot');
    const turnSpot = document.getElementById('turnSpotlight');
    if (activeTeam) {
      turnDot.style.background = activeTeam.color;
      turnDot.style.color = activeTeam.color;
      turnSpot.style.borderColor = `${activeTeam.color}66`;
      document.getElementById('turnTeamName').textContent = activeTeam.name;
      document.getElementById('turnTeamScore').textContent = `${fmt(activeTeam.score)} pts`;
    }

    let normalLeft = 0;
    let superLeft = 0;
    state.powers.forEach((p) => {
      if (!usedSet.has(Number(p.number))) {
        if (p.category === 'SUPER') superLeft++;
        else normalLeft++;
      }
    });

    document.getElementById('statProgress').textContent = `${state.selectedNumbers.length} / 60`;
    document.getElementById('statNormalLeft').textContent = String(normalLeft);
    document.getElementById('statSuperLeft').textContent = String(superLeft);

    const ranked = Scoring.getLeaderboard(state.teams);
    const leaders = ranked.filter((t) => t.isLeader);
    document.getElementById('statLeader').textContent =
      leaders.length === 1 ? leaders[0].name : `${leaders.length}-way Tie`;

    // Banners
    document.getElementById('setupBanner').classList.toggle('hidden', state.status !== 'setup');
    const endedBanner = document.getElementById('endedBanner');
    endedBanner.classList.toggle('hidden', state.status !== 'ended');
    if (state.status === 'ended') {
      const winnerNames = leaders.map((l) => l.name).join(' & ');
      document.getElementById('endedBannerTitle').textContent =
        leaders.length > 1 ? `Co-Winners: ${winnerNames}` : `Winner: ${winnerNames}`;
      document.getElementById('endedBannerSub').textContent = ` with ${fmt(leaders[0].score)} points!`;
    }

    // Category indicator toggle
    const showTier = Boolean(state.settings.showCategoryOnGrid);
    document.getElementById('toggleShowCategory').checked = showTier;
    document.getElementById('gridLegend').style.opacity = showTier ? '1' : '0.45';
    document.getElementById('btnEndGameEarly').disabled = state.status === 'ended';

    // Grid 1–60
    const grid = document.getElementById('numberGrid');
    const sortedPowers = state.powers.slice().sort((a, b) => Number(a.number) - Number(b.number));
    grid.innerHTML = sortedPowers
      .map((p) => {
        const num = Number(p.number);
        const isUsed = usedSet.has(num);
        if (isUsed) {
          const picked = state.pickedByMap && state.pickedByMap[num];
          const badge = picked && picked.skipped ? 'SKIP' : Powers.formatPowerBadge(p);
          return `
            <button class="tile-card is-used" disabled aria-label="Number ${num} already used">
              <span class="tile-num">${num}</span>
              <span class="tile-used-badge">${esc(badge)}</span>
              ${
                picked
                  ? `<span class="tile-used-team"><i style="background:${esc(picked.color)}"></i>${esc(picked.teamName)}</span>`
                  : ''
              }
            </button>
          `;
        }

        const tierClass = showTier
          ? p.category === 'SUPER'
            ? 'tier-super'
            : 'tier-normal'
          : 'tier-mystery';
        const subText = showTier
          ? p.category === 'SUPER'
            ? 'SUPER'
            : 'NORMAL'
          : 'MYSTERY';
        const disabledAttr = state.status === 'ended' ? 'disabled' : '';
        return `
          <button
            class="tile-card ${tierClass}"
            data-number="${num}"
            ${disabledAttr}
            aria-label="Number ${num} ${showTier ? p.category : 'mystery'} power"
          >
            ${showTier ? '<span class="tile-tier-dot"></span>' : ''}
            <span class="tile-num">${num}</span>
            <span class="tile-sub">${subText}</span>
          </button>
        `;
      })
      .join('');

    renderScoreboard();
    renderRecentActions();
  }

  function renderScoreboard() {
    const activeTeam = Game.getActiveTeam(state);
    const byRank = Boolean(state.settings.sortScoreboardByRank);
    document.getElementById('sortModeLabel').textContent = byRank ? 'Rank' : 'Turn Order';

    const rankedList = Scoring.getLeaderboard(state.teams);
    const rankMap = new Map(rankedList.map((t) => [t.id, t]));
    const displayList = byRank ? rankedList : state.teams.map((t) => rankMap.get(t.id));

    const listEl = document.getElementById('scoreboardList');
    listEl.innerHTML = displayList
      .map((team, idx) => {
        const isTurn = activeTeam && team.id === activeTeam.id && state.status !== 'ended';
        const isPopped = lastPoppedTeamIds.has(team.id);
        const turnOrderNum = state.teams.findIndex((t) => t.id === team.id) + 1;
        return `
          <div class="score-row ${isTurn ? 'is-turn' : ''} ${isPopped ? 'score-pop' : ''}"
               style="--turn-color:${esc(team.color)}"
               data-team-id="${esc(team.id)}">
            <div class="score-rank ${team.rank === 1 ? 'rank-1' : ''}">#${byRank ? team.rank : turnOrderNum}</div>
            <div class="score-color-bar" style="background:${esc(team.color)}"></div>
            <div class="score-meta">
              <div class="score-name-line">
                <span class="score-name">${esc(team.name)}</span>
                ${team.isLeader && state.history.length > 0 ? '<span class="mini-tag tag-lead">LEAD</span>' : ''}
                ${isTurn ? '<span class="mini-tag tag-turn">TURN</span>' : ''}
              </div>
              <div class="score-sub">Turn #${turnOrderNum}${idx === 0 && byRank ? ' • Top Score' : ''}</div>
            </div>
            <div class="score-value ${team.score < 0 ? 'is-negative' : ''}">${fmt(team.score)}</div>
          </div>
        `;
      })
      .join('');

    if (lastPoppedTeamIds.size > 0) {
      setTimeout(() => lastPoppedTeamIds.clear(), 650);
    }
  }

  function renderRecentActions() {
    const container = document.getElementById('recentActionsList');
    const recent = state.history.slice(-6).reverse();
    if (recent.length === 0) {
      container.innerHTML = '<div class="empty-state">No powers triggered yet. Pick a number from 1–60 to begin!</div>';
      return;
    }
    container.innerHTML = recent
      .map((entry) => {
        const isSuper = entry.category === 'SUPER';
        return `
          <div class="recent-item ${isSuper ? 'is-super' : ''}">
            <div class="recent-top">
              <span class="recent-team">
                <i class="color-dot" style="background:${esc(entry.actingTeamColor)}"></i>
                <span>${esc(entry.actingTeamName)}</span>
              </span>
              <span class="tier-badge ${isSuper ? 'tier-super' : 'tier-normal'}">#${entry.number}</span>
            </div>
            <div class="recent-summary">${esc(entry.summary)}</div>
          </div>
        `;
      })
      .join('');
  }

  function renderAdmin() {
    document.getElementById('adminLockBanner').classList.toggle('hidden', !state.isLocked);
    if (activeAdminTab === 'teams') renderTeamsEditor();
    if (activeAdminTab === 'powers') renderPowersTable();
    if (activeAdminTab === 'shuffle') renderShufflePanel();
    if (activeAdminTab === 'settings') renderSettingsPanel();
  }

  function renderTeamsEditor() {
    const locked = state.isLocked;
    const container = document.getElementById('teamsEditorList');
    document.getElementById('btnAddTeam').disabled = state.teams.length >= 10;
    document.getElementById('btnShuffleTurns').disabled = state.teams.length < 2;

    container.innerHTML = state.teams
      .map((team, idx) => {
        const isActive = idx === state.currentTurnIndex;
        return `
          <div class="team-editor-row" data-team-id="${esc(team.id)}">
            <div class="order-num">#${idx + 1}</div>
            <input type="color" class="color-picker js-team-color" value="${esc(team.color)}" aria-label="Team ${idx + 1} color" />
            <input type="text" class="input js-team-name" value="${esc(team.name)}" maxlength="32" placeholder="Team Name" />
            <div class="team-score-field">
              <label>Starting Score</label>
              <input type="number" class="input mono js-team-init" value="${team.initialScore}" ${locked ? 'disabled' : ''} />
            </div>
            <div class="team-score-field">
              <label>Current Score</label>
              <input type="number" class="input mono js-team-score" value="${team.score}" />
            </div>
            <div class="team-row-actions">
              <button class="btn-icon js-team-up" title="Move Up" ${idx === 0 ? 'disabled' : ''}>${svgIcon('chevron-up')}</button>
              <button class="btn-icon js-team-down" title="Move Down" ${idx === state.teams.length - 1 ? 'disabled' : ''}>${svgIcon('chevron-down')}</button>
              <button class="btn btn-xs ${isActive ? 'btn-primary' : 'btn-ghost'} js-team-set-turn" title="Set as Current Turn">${isActive ? 'Active' : 'Set Turn'}</button>
              <button class="btn-icon js-team-remove" title="Remove Team" ${state.teams.length <= 2 || locked ? 'disabled' : ''}>${svgIcon('trash')}</button>
            </div>
          </div>
        `;
      })
      .join('');
  }

  function getTargetModeLabel(modeId) {
    const found = Powers.TARGET_MODES.find((m) => m.id === modeId);
    return found ? found.label : modeId;
  }

  function renderPowersTable() {
    const locked = state.isLocked;
    const counts = Powers.countCategories(state.powers);
    document.getElementById('powerSummaryCounts').textContent =
      `(${counts.normal} Normal • ${counts.super} Super${counts.cleared ? ` • ${counts.cleared} Cleared` : ''})`;

    document.getElementById('btnResetAllPowers').disabled = locked;
    const search = document.getElementById('powerSearchInput').value.trim().toLowerCase();
    const catFilter = document.getElementById('powerFilterCategory').value;
    const typeFilter = document.getElementById('powerFilterType').value;
    const statusFilter = document.getElementById('powerFilterStatus').value;
    const usedSet = new Set(state.selectedNumbers);

    const rows = state.powers
      .slice()
      .sort((a, b) => Number(a.number) - Number(b.number))
      .filter((p) => {
        if (catFilter !== 'ALL' && p.category !== catFilter) return false;
        if (typeFilter !== 'ALL' && p.type !== typeFilter) return false;
        const isUsed = usedSet.has(Number(p.number));
        if (statusFilter === 'AVAILABLE' && isUsed) return false;
        if (statusFilter === 'USED' && !isUsed) return false;
        if (statusFilter === 'CLEARED' && !p.isCleared) return false;
        if (search) {
          const hay = `${p.number} ${p.name} ${p.description} ${p.type} ${p.category}`.toLowerCase();
          if (!hay.includes(search)) return false;
        }
        return true;
      });

    const body = document.getElementById('powersTableBody');
    if (rows.length === 0) {
      body.innerHTML = '<tr><td colspan="8" class="empty-state">No numbers match the current filter.</td></tr>';
      return;
    }

    body.innerHTML = rows
      .map((p) => {
        const isUsed = usedSet.has(Number(p.number));
        const isSuper = p.category === 'SUPER';
        const statusHtml = isUsed
          ? '<span class="state-badge state-used">Used</span>'
          : p.isCleared
          ? '<span class="state-badge state-cleared">Cleared</span>'
          : '<span class="state-badge state-open">Open</span>';
        const restrictTag =
          Array.isArray(p.eligibleTeamIds) && p.eligibleTeamIds.length > 0
            ? ` <span class="muted-sm">(${p.eligibleTeamIds.length} team)</span>`
            : '';
        return `
          <tr class="${isSuper ? 'row-super' : ''} ${isUsed ? 'row-used' : ''}">
            <td class="mono"><strong>#${p.number}</strong></td>
            <td><span class="tier-badge ${isSuper ? 'tier-super' : 'tier-normal'}">${p.category}</span></td>
            <td>
              <strong>${esc(p.name)}</strong>
              <div class="muted-sm">${esc(p.description)}</div>
            </td>
            <td><span class="type-badge">${esc(p.type)}</span></td>
            <td class="mono"><strong>${esc(Powers.formatPowerBadge(p))}</strong></td>
            <td>${esc(getTargetModeLabel(p.targetMode))}${restrictTag}</td>
            <td>${statusHtml}</td>
            <td class="text-right">
              <div class="row-actions">
                <button class="btn-icon js-pwr-edit" data-num="${p.number}" title="Edit #${p.number}" ${locked ? 'disabled' : ''}>${svgIcon('edit')}</button>
                <button class="btn-icon js-pwr-dup" data-num="${p.number}" title="Duplicate #${p.number}" ${locked ? 'disabled' : ''}>${svgIcon('copy')}</button>
                <button class="btn-icon js-pwr-reset" data-num="${p.number}" title="Reset #${p.number} to default" ${locked ? 'disabled' : ''}>${svgIcon('rotate-ccw')}</button>
                <button class="btn-icon js-pwr-clear" data-num="${p.number}" title="Clear/Delete power on #${p.number}" ${locked ? 'disabled' : ''}>${svgIcon('trash')}</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join('');
  }

  function renderShufflePanel() {
    const locked = state.isLocked;
    const mixToggle = document.getElementById('shuffleMixToggle');
    mixToggle.checked = Boolean(state.settings.mixCategoriesOnShuffle);
    mixToggle.disabled = locked;
    document.getElementById('btnPreviewShuffle').disabled = locked;

    const previewArea = document.getElementById('shufflePreviewArea');
    const confirmBtn = document.getElementById('btnConfirmShuffle');
    const discardBtn = document.getElementById('btnDiscardShuffle');
    const genLabel = document.getElementById('btnPreviewShuffleLabel');

    if (!pendingShuffle || locked) {
      previewArea.classList.add('hidden');
      confirmBtn.classList.add('hidden');
      discardBtn.classList.add('hidden');
      genLabel.textContent = 'Generate Shuffle Preview';
      return;
    }

    previewArea.classList.remove('hidden');
    confirmBtn.classList.remove('hidden');
    discardBtn.classList.remove('hidden');
    confirmBtn.disabled = !pendingShuffle.verification.valid;
    genLabel.textContent = 'Reshuffle Preview';

    const v = pendingShuffle.verification;
    const integrity = document.getElementById('shuffleIntegrityBanner');
    if (v.valid) {
      integrity.className = 'integrity-banner integrity-ok';
      integrity.innerHTML = `${svgIcon('check')} Verified: ${v.stats.total}/60 powers preserved • ${v.stats.normalCount} Normal, ${v.stats.superCount} Super • 0 Lost • 0 Duplicated • ${v.stats.changedCount} moved${
        pendingShuffle.mixCategories ? ` (${v.stats.categoryMovedCount} changed tier)` : ' (tiers kept separate)'
      }`;
    } else {
      integrity.className = 'integrity-banner integrity-err';
      integrity.innerHTML = `${svgIcon('x')} Integrity check failed: ${esc(v.errors.join(' '))}`;
    }

    document.getElementById('shuffleViewChanged').classList.toggle('active', shuffleViewMode === 'changed');
    document.getElementById('shuffleViewAll').classList.toggle('active', shuffleViewMode === 'all');

    const rows =
      shuffleViewMode === 'changed'
        ? pendingShuffle.changes.filter((c) => c.changed)
        : pendingShuffle.changes;
    document.getElementById('shuffleDiffSummary').textContent = `Showing ${rows.length} of 60 tiles`;

    const body = document.getElementById('shufflePreviewBody');
    body.innerHTML = rows
      .map((c) => {
        const b = c.before;
        const a = c.after;
        return `
          <tr class="${c.categoryChanged ? 'row-super' : ''}">
            <td class="mono"><strong>#${c.number}</strong></td>
            <td>
              <span class="tier-badge ${b.category === 'SUPER' ? 'tier-super' : 'tier-normal'}">${b.category}</span>
              <strong style="margin-left:6px;">${esc(b.name)}</strong>
              <span class="muted-sm mono">(${esc(Powers.formatPowerBadge(b))})</span>
            </td>
            <td class="arrow-cell">→</td>
            <td>
              <span class="tier-badge ${a.category === 'SUPER' ? 'tier-super' : 'tier-normal'}">${a.category}</span>
              <strong style="margin-left:6px;">${esc(a.name)}</strong>
              <span class="muted-sm mono">(${esc(Powers.formatPowerBadge(a))})</span>
            </td>
          </tr>
        `;
      })
      .join('');
  }

  function renderSettingsPanel() {
    document.getElementById('settingGameName').value = state.gameName || 'NUMBER POWER';
    document.getElementById('settingAllowNegative').checked = Boolean(state.settings.allowNegativeScores);
    document.getElementById('settingShowCategory').checked = Boolean(state.settings.showCategoryOnGrid);
    document.getElementById('settingAutoAdvance').checked = Boolean(state.settings.autoAdvanceTurn);
    document.getElementById('btnUnlockSetup').disabled = !state.isLocked;
  }

  function renderHistory() {
    const stats = Scoring.getGameStats(state);
    document.getElementById('historyStatsRow').innerHTML = `
      <div class="metric-box"><span>Total Moves</span><strong class="mono">${stats.totalMoves} / 60</strong></div>
      <div class="metric-box"><span>Super Powers Used</span><strong class="mono" style="color:var(--gold)">${stats.superCount}</strong></div>
      <div class="metric-box"><span>Total Point Swing</span><strong class="mono" style="color:var(--blue)">${fmt(stats.totalSwing)}</strong></div>
      <div class="metric-box">
        <span>Biggest Gain</span>
        <strong class="mono" style="color:var(--green)">${stats.biggestGain ? '+' + fmt(stats.biggestGain.delta) : '—'}</strong>
        <small>${stats.biggestGain ? esc(stats.biggestGain.teamName + ' (#' + stats.biggestGain.number + ')') : 'None yet'}</small>
      </div>
    `;

    document.getElementById('btnHistoryUndo').disabled = state.history.length === 0;

    const search = document.getElementById('historySearchInput').value.trim().toLowerCase();
    const cat = document.getElementById('historyFilterCategory').value;

    const items = state.history
      .slice()
      .reverse()
      .filter((entry) => {
        if (cat !== 'ALL' && entry.category !== cat) return false;
        if (search) {
          const hay = `${entry.number} ${entry.powerName} ${entry.actingTeamName} ${entry.summary} ${(entry.targetTeamNames || []).join(' ')}`.toLowerCase();
          if (!hay.includes(search)) return false;
        }
        return true;
      });

    const listEl = document.getElementById('historyList');
    if (items.length === 0) {
      listEl.innerHTML = '<div class="empty-state">No matching history records yet.</div>';
      return;
    }

    listEl.innerHTML = items
      .map((entry) => {
        const isSuper = entry.category === 'SUPER';
        const changePills = (entry.changes || [])
          .map((ch) => {
            const cls = ch.delta > 0 ? 'delta-pos' : ch.delta < 0 ? 'delta-neg' : 'delta-zero';
            const sign = ch.delta > 0 ? '+' : '';
            return `
              <span class="change-pill">
                <i class="color-dot" style="background:${esc(ch.color)}"></i>
                <strong>${esc(ch.teamName)}</strong>
                <span class="mono muted-sm">${fmt(ch.before)} → ${fmt(ch.after)}</span>
                <span class="mono ${cls}">(${sign}${fmt(ch.delta)})</span>
              </span>
            `;
          })
          .join('');
        return `
          <div class="history-card ${isSuper ? 'is-super' : ''}">
            <div class="history-card-top">
              <div class="history-card-title">
                <span class="tier-badge ${isSuper ? 'tier-super' : 'tier-normal'}">${entry.category}</span>
                <span class="type-badge">${esc(entry.type)}</span>
                <strong class="mono">#${entry.number}</strong>
                <strong>${esc(entry.powerName)}</strong>
                <span class="muted-sm">by</span>
                <span class="recent-team"><i class="color-dot" style="background:${esc(entry.actingTeamColor)}"></i>${esc(entry.actingTeamName)}</span>
              </div>
              <span class="history-time mono">Turn ${entry.turnNumber} • ${formatTime(entry.timestamp)}</span>
            </div>
            <div class="muted-sm">${esc(entry.summary)}</div>
            ${changePills ? `<div class="history-changes">${changePills}</div>` : ''}
          </div>
        `;
      })
      .join('');
  }

  function renderSaves() {
    const saves = Storage.listSaves();
    const el = document.getElementById('savesList');
    if (saves.length === 0) {
      el.innerHTML = '<div class="empty-state">No manual save snapshots yet. Auto-save is always active!</div>';
      return;
    }
    el.innerHTML = saves
      .map(
        (s) => `
        <div class="save-slot">
          <div>
            <strong>${esc(s.name)}</strong>
            <small>${formatDateTime(s.savedAt)} • ${s.teamCount} teams • ${s.selectedCount}/60 tiles • Lead: ${esc(s.leaderName)} (${fmt(s.leaderScore)})</small>
          </div>
          <div class="row-actions">
            <button class="btn btn-sm btn-primary js-save-load" data-id="${esc(s.id)}">Load</button>
            <button class="btn-icon js-save-del" data-id="${esc(s.id)}" title="Delete snapshot">${svgIcon('trash')}</button>
          </div>
        </div>
      `
      )
      .join('');
  }

  function renderAll() {
    renderHeader();
    if (activeView === 'board') renderBoard();
    if (activeView === 'admin') renderAdmin();
    if (activeView === 'history') renderHistory();
    if (activeView === 'storage') renderSaves();
  }

  /* ==================== 6-STEP NUMBER SELECTION & REVEAL FLOW ==================== */
  function startTileSelection(number, tileEl) {
    if (state.status === 'ended') {
      toast('Game is already complete. Start a New Game to play again.', 'warn');
      return;
    }
    if (state.selectedNumbers.includes(number)) {
      toast(`Number #${number} has already been used.`, 'warn');
      return;
    }
    const power = Game.getPowerByNumber(state, number);
    const actingTeam = Game.getActiveTeam(state);
    if (!power || !actingTeam) return;

    // Step 1: Highlight the selected number
    if (tileEl) tileEl.classList.add('is-selecting');

    const spec = Scoring.getSelectionSpec(state, power, actingTeam.id);
    const defaultTargets = [];
    // Pre-select first valid option for smoother UX when only 1 opponent exists
    if (spec.required && spec.mode === 'SINGLE' && spec.eligible.length === 1) {
      defaultTargets.push(spec.eligible[0].id);
    } else if (spec.required && spec.mode === 'TWO' && spec.eligible.length === 2) {
      defaultTargets.push(spec.eligible[0].id, spec.eligible[1].id);
    }

    revealCtx = {
      number,
      power,
      actingTeamId: actingTeam.id,
      spec,
      flipped: false,
      applied: false,
      selectedTargetIds: defaultTargets,
      transferDirection: power.transferDirection || 'FROM_ACTING',
      lastSimulation: null,
    };

    // Brief highlight beat before opening the Mystery Card (Step 2)
    setTimeout(() => {
      if (tileEl) tileEl.classList.remove('is-selecting');
      openRevealModal();
    }, 220);
  }

  function openRevealModal() {
    if (!revealCtx) return;
    const { power, actingTeamId } = revealCtx;
    const actingTeam = Scoring.getTeamById(state.teams, actingTeamId);
    const isSuper = power.category === 'SUPER';

    // Reset flip state
    const flipCard = document.getElementById('flipCard');
    flipCard.classList.remove('is-flipped');

    document.getElementById('revealActingDot').style.background = actingTeam.color;
    document.getElementById('revealActingTeamName').textContent = actingTeam.name;
    document.getElementById('revealTileBadge').textContent = `#${power.number}`;
    document.getElementById('btnRevealClose').classList.remove('hidden');

    // Step 2: Mystery card front face
    const front = document.getElementById('flipFront');
    front.className = `flip-face flip-front ${isSuper ? 'is-super' : 'is-normal'}`;
    document.getElementById('mysteryNumber').textContent = String(power.number);
    document.getElementById('mysteryTierPill').textContent = isSuper ? 'SUPER POWER' : 'NORMAL POWER';
    document.getElementById('mysterySubtitle').textContent = isSuper
      ? 'High-impact Super Power detected! Click to flip the card.'
      : 'Mystery card locked in — click to reveal its power!';

    // Step 4: Prepare back face content
    const back = document.getElementById('flipBack');
    back.className = `flip-face flip-back ${isSuper ? 'is-super' : 'is-normal'}`;
    const tierBadge = document.getElementById('revealedTierBadge');
    tierBadge.className = `tier-badge ${isSuper ? 'tier-super' : 'tier-normal'}`;
    tierBadge.textContent = isSuper ? 'SUPER POWER' : 'NORMAL POWER';
    document.getElementById('revealedTypeBadge').textContent = power.type;
    document.getElementById('revealedTileNum').textContent = `#${power.number}`;
    const meta = Powers.POWER_TYPES[power.type] || Powers.POWER_TYPES.ADD;
    document.getElementById('revealedPowerIcon').innerHTML = svgIcon(meta.icon);
    document.getElementById('revealModalTitle').textContent = power.name;
    document.getElementById('revealedValuePill').textContent = Powers.formatPowerBadge(power);
    document.getElementById('revealedDesc').textContent = power.description;

    const rulesEl = document.getElementById('revealedRules');
    if (power.customRules && power.customRules.trim()) {
      rulesEl.textContent = power.customRules;
      rulesEl.classList.remove('hidden');
    } else {
      rulesEl.classList.add('hidden');
    }

    renderRevealTargetsAndPreview();
    document.getElementById('revealModal').classList.remove('hidden');
  }

  function flipRevealCard() {
    if (!revealCtx || revealCtx.flipped) return;
    // Lock configuration the moment the first mystery card is revealed
    if (state.status === 'setup') {
      Game.startGame(state);
      pendingShuffle = null;
      persistState(true);
      renderHeader();
      toast('Game started! Power configuration is now locked.', 'gold');
    }
    revealCtx.flipped = true;
    // Step 3: Trigger smooth 3D rotation
    document.getElementById('flipCard').classList.add('is-flipped');
    // Hide cancel button once revealed so players cannot peek and back out
    document.getElementById('btnRevealClose').classList.add('hidden');
    renderRevealTargetsAndPreview();
  }

  function renderRevealTargetsAndPreview() {
    if (!revealCtx) return;
    const { power, spec, actingTeamId, selectedTargetIds, transferDirection } = revealCtx;

    // Step 5: Targets
    const targetSection = document.getElementById('revealTargetSection');
    const dirToggle = document.getElementById('revealDirectionToggle');

    if (spec.required) {
      targetSection.classList.remove('hidden');
      const promptMap = {
        SINGLE: 'Select Target Team',
        TWO: 'Select 2 Distinct Teams to Exchange',
        MULTI: 'Select One or More Target Teams',
      };
      document.getElementById('revealTargetPrompt').textContent = promptMap[spec.mode] || 'Select Target Team';

      if (power.type === 'TRANSFER') {
        dirToggle.classList.remove('hidden');
        dirToggle.querySelectorAll('.dir-btn').forEach((btn) => {
          btn.classList.toggle('active', btn.dataset.dir === transferDirection);
        });
      } else {
        dirToggle.classList.add('hidden');
      }

      const chipsEl = document.getElementById('revealTargetChips');
      if (spec.eligible.length === 0) {
        chipsEl.innerHTML = '<div class="muted-sm">No eligible target teams available.</div>';
      } else {
        chipsEl.innerHTML = spec.eligible
          .map((t) => {
            const selected = selectedTargetIds.includes(t.id);
            return `
              <button type="button" class="target-chip ${selected ? 'selected' : ''}" data-target-id="${esc(t.id)}">
                <i class="color-dot" style="background:${esc(t.color)}"></i>
                <span class="target-chip-info">
                  <span class="target-chip-name">${esc(t.name)}</span>
                  <span class="target-chip-score">${fmt(t.score)} pts</span>
                </span>
              </button>
            `;
          })
          .join('');
      }
    } else {
      targetSection.classList.add('hidden');
    }

    // Dry-run score simulation
    const sim = Scoring.simulateAction(state, power, actingTeamId, {
      targetTeamIds: selectedTargetIds,
      transferDirection,
    });
    revealCtx.lastSimulation = sim;

    const previewEl = document.getElementById('revealImpactPreview');
    if (sim.changes.length === 0) {
      previewEl.innerHTML = power.isCleared
        ? '<div class="impact-row"><span class="muted-sm">No score change — Admin cleared this tile.</span></div>'
        : '<div class="impact-row"><span class="muted-sm">Select target team(s) above to preview exact score changes.</span></div>';
    } else {
      previewEl.innerHTML = sim.changes
        .map((ch) => {
          const cls = ch.delta > 0 ? 'delta-pos' : ch.delta < 0 ? 'delta-neg' : 'delta-zero';
          const sign = ch.delta > 0 ? '+' : '';
          return `
            <div class="impact-row">
              <span class="impact-team">
                <i class="color-dot" style="background:${esc(ch.color)}"></i>
                <span>${esc(ch.teamName)}</span>
              </span>
              <span class="impact-nums">
                <span class="muted">${fmt(ch.before)}</span>
                <span class="impact-arrow">→</span>
                <strong>${fmt(ch.after)}</strong>
                <span class="${cls}">(${sign}${fmt(ch.delta)})</span>
              </span>
              ${ch.note ? `<span class="impact-note">${esc(ch.note)}</span>` : ''}
            </div>
          `;
        })
        .join('');
    }

    const fb = document.getElementById('revealFeedback');
    if (sim.errors.length > 0) {
      fb.className = 'inline-feedback feedback-error';
      fb.textContent = sim.errors[0];
      fb.classList.remove('hidden');
    } else if (sim.warnings.length > 0) {
      fb.className = 'inline-feedback feedback-warn';
      fb.textContent = sim.warnings[0];
      fb.classList.remove('hidden');
    } else {
      fb.classList.add('hidden');
    }

    const confirmBtn = document.getElementById('btnConfirmApply');
    confirmBtn.disabled = !sim.valid || revealCtx.applied;

    const skipBtn = document.getElementById('btnForceSkipTile');
    skipBtn.classList.toggle('hidden', !(sim.canForceSkip && !sim.valid));
  }

  function confirmRevealAction(forceSkip) {
    // Idempotency guard: NEVER apply twice
    if (!revealCtx || revealCtx.applied) return;
    revealCtx.applied = true;
    document.getElementById('btnConfirmApply').disabled = true;

    const { power, actingTeamId, lastSimulation } = revealCtx;
    const res = Scoring.applyAction(state, power, actingTeamId, lastSimulation, { forceSkip });

    if (!res.ok) {
      revealCtx.applied = false;
      toast(res.error || 'Could not apply power.', 'error');
      renderRevealTargetsAndPreview();
      return;
    }

    // Track teams whose scores changed for visual pop animation
    lastPoppedTeamIds = new Set((res.entry.changes || []).map((c) => c.teamId));

    const isSuper = power.category === 'SUPER' && !forceSkip;
    if (isSuper) triggerSuperFlash();

    document.getElementById('revealModal').classList.add('hidden');
    revealCtx = null;

    persistState();
    renderAll();

    if (forceSkip) {
      toast(`Tile #${power.number} marked used (no valid target).`, 'warn');
    } else {
      toast(`${res.entry.powerName}: ${res.entry.summary}`, isSuper ? 'gold' : 'success');
    }

    if (state.status === 'ended') {
      setTimeout(openWinnerModal, 420);
    }
  }

  function cancelRevealBeforeFlip() {
    if (revealCtx && revealCtx.flipped) return;
    document.getElementById('revealModal').classList.add('hidden');
    revealCtx = null;
  }

  /* ==================== ADMIN POWER EDITOR MODAL ==================== */
  function populateEditorSelects() {
    const typeSel = document.getElementById('editType');
    typeSel.innerHTML = Object.values(Powers.POWER_TYPES)
      .map((t) => `<option value="${t.id}">${t.label} — ${t.title}</option>`)
      .join('');

    const modeSel = document.getElementById('editTargetMode');
    modeSel.innerHTML = Powers.TARGET_MODES.map(
      (m) => `<option value="${m.id}">${esc(m.label)}</option>`
    ).join('');

    const strip = document.getElementById('quickTemplateStrip');
    strip.innerHTML = Powers.QUICK_TEMPLATES.map(
      (tpl, idx) =>
        `<button type="button" class="template-btn ${tpl.category === 'SUPER' ? 'is-super' : ''}" data-tpl="${idx}">${esc(tpl.label)}</button>`
    ).join('');
  }

  function syncEditorDynamicFields() {
    const type = document.getElementById('editType').value;
    const meta = Powers.POWER_TYPES[type] || Powers.POWER_TYPES.ADD;
    const isFull = document.getElementById('editIsFull').checked;

    document.getElementById('editIsFullGroup').classList.toggle('hidden', !meta.supportsFull);
    document.getElementById('editTransferDirGroup').classList.toggle('hidden', type !== 'TRANSFER');
    const valGroup = document.getElementById('editValueGroup');
    valGroup.style.opacity = !meta.needsValue || (meta.supportsFull && isFull) ? '0.45' : '1';
    document.getElementById('editValue').disabled = !meta.needsValue || (meta.supportsFull && isFull);
    document.getElementById('editValueLabel').textContent = meta.valueLabel;
  }

  function openPowerEditor(number) {
    if (state.isLocked) {
      toast('Power editor is locked during gameplay.', 'warn');
      return;
    }
    const power = Game.getPowerByNumber(state, number);
    if (!power) return;
    editingPowerNumber = Number(number);

    document.getElementById('editPowerNumberLabel').textContent = String(number);
    document.getElementById('editCategory').value = power.category;
    document.getElementById('editType').value = power.type;
    document.getElementById('editName').value = power.name;
    document.getElementById('editValue').value = power.value;
    document.getElementById('editTargetMode').value = power.targetMode;
    document.getElementById('editTransferDir').value = power.transferDirection || 'FROM_ACTING';
    document.getElementById('editIsFull').checked = Boolean(power.isFull);
    document.getElementById('editDescription').value = power.description || '';
    document.getElementById('editCustomRules').value = power.customRules || '';

    const restrictedSet = new Set(power.eligibleTeamIds || []);
    document.getElementById('editEligibleTeams').innerHTML = state.teams
      .map(
        (t) => `
        <label class="eligible-check">
          <input type="checkbox" value="${esc(t.id)}" ${restrictedSet.has(t.id) ? 'checked' : ''} />
          <i class="color-dot" style="background:${esc(t.color)}"></i>
          <span>${esc(t.name)}</span>
        </label>
      `
      )
      .join('');

    syncEditorDynamicFields();
    document.getElementById('powerEditorModal').classList.remove('hidden');
  }

  function savePowerEditorForm(e) {
    e.preventDefault();
    if (editingPowerNumber === null || state.isLocked) return;

    const checkedTeams = Array.from(
      document.querySelectorAll('#editEligibleTeams input:checked')
    ).map((cb) => cb.value);

    const payload = {
      category: document.getElementById('editCategory').value,
      type: document.getElementById('editType').value,
      name: document.getElementById('editName').value.trim() || 'Power',
      value: Number(document.getElementById('editValue').value || 0),
      targetMode: document.getElementById('editTargetMode').value,
      transferDirection: document.getElementById('editTransferDir').value,
      isFull: document.getElementById('editIsFull').checked,
      eligibleTeamIds: checkedTeams,
      description: document.getElementById('editDescription').value.trim(),
      customRules: document.getElementById('editCustomRules').value.trim(),
      isCleared: false,
    };

    const errs = Powers.validatePower(payload);
    if (errs.length > 0) {
      toast(errs[0], 'error');
      return;
    }

    state.powers = Powers.updatePower(state.powers, editingPowerNumber, payload);
    pendingShuffle = null;
    persistState();
    document.getElementById('powerEditorModal').classList.add('hidden');
    toast(`Saved power configuration for #${editingPowerNumber}.`, 'success');
    editingPowerNumber = null;
    renderAll();
  }

  /* ==================== DUPLICATE MODAL ==================== */
  function openDuplicateModal(num) {
    if (state.isLocked) return;
    const src = Game.getPowerByNumber(state, num);
    if (!src) return;
    duplicateSourceNumber = Number(num);
    document.getElementById('dupSourceNum').textContent = String(num);
    document.getElementById('dupSourceSummary').textContent = `${src.category} • ${src.name} (${Powers.formatPowerBadge(src)})`;
    const suggested = num < 60 ? num + 1 : 1;
    document.getElementById('dupTargetNum').value = String(suggested);
    document.getElementById('duplicateModal').classList.remove('hidden');
  }

  /* ==================== WINNER MODAL ==================== */
  function openWinnerModal() {
    const ranked = Scoring.getLeaderboard(state.teams);
    const winners = ranked.filter((t) => t.isLeader);
    document.getElementById('winnerTitle').textContent =
      winners.length > 1
        ? `Tie! ${winners.map((w) => w.name).join(' & ')}`
        : `${winners[0].name} Wins!`;
    document.getElementById('winnerSubtitle').textContent =
      winners.length > 1
        ? `Shared victory with ${fmt(winners[0].score)} points each.`
        : `Victory secured with ${fmt(winners[0].score)} points!`;

    const podium = ranked.slice(0, Math.min(3, ranked.length));
    document.getElementById('winnerPodium').innerHTML = podium
      .map(
        (t) => `
        <div class="podium-card ${t.rank === 1 ? 'rank-1' : ''}">
          <div class="podium-rank">#${t.rank} ${t.rank === 1 ? 'CHAMPION' : 'PLACE'}</div>
          <div class="podium-name" style="color:${esc(t.color)}">${esc(t.name)}</div>
          <div class="podium-score">${fmt(t.score)}</div>
        </div>
      `
      )
      .join('');

    const stats = Scoring.getGameStats(state);
    document.getElementById('winnerStats').innerHTML = `
      <div class="metric-box"><span>Tiles Played</span><strong class="mono">${state.selectedNumbers.length}/60</strong></div>
      <div class="metric-box"><span>Super Powers</span><strong class="mono" style="color:var(--gold)">${stats.superCount}</strong></div>
      <div class="metric-box"><span>Point Swing</span><strong class="mono" style="color:var(--blue)">${fmt(stats.totalSwing)}</strong></div>
      <div class="metric-box"><span>Biggest Gain</span><strong class="mono" style="color:var(--green)">${stats.biggestGain ? '+' + fmt(stats.biggestGain.delta) : '—'}</strong></div>
    `;

    document.getElementById('winnerModal').classList.remove('hidden');
  }

  /* ==================== UNDO HELPER ==================== */
  function handleUndo() {
    if (state.history.length === 0) return;
    const res = Scoring.undoLastAction(state);
    if (!res.ok) {
      toast(res.error || 'Undo failed.', 'error');
      return;
    }
    lastPoppedTeamIds = new Set((res.undoneEntry.changes || []).map((c) => c.teamId));
    persistState();
    renderAll();
    toast(`Undid #${res.undoneEntry.number} (${res.undoneEntry.powerName}). Scores & turn restored.`, 'info');
  }

  /* ==================== EVENT BINDING ==================== */
  function bindEvents() {
    // Nav
    document.getElementById('brandHome').addEventListener('click', () => switchView('board'));
    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.dataset.view));
    });
    document.querySelectorAll('[data-goto]').forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.dataset.goto));
    });
    document.querySelectorAll('.subtab').forEach((btn) => {
      btn.addEventListener('click', () => switchAdminTab(btn.dataset.admintab));
    });

    // Header actions
    document.getElementById('btnQuickUndo').addEventListener('click', handleUndo);
    document.getElementById('btnHistoryUndo').addEventListener('click', handleUndo);
    document.getElementById('btnStartOrNew').addEventListener('click', () => {
      if (state.status === 'setup') {
        Game.startGame(state);
        pendingShuffle = null;
        persistState();
        renderAll();
        toast('Game started! Power configuration is now locked.', 'gold');
      } else {
        document.getElementById('newGameMixToggle').checked = Boolean(state.settings.mixCategoriesOnShuffle);
        document.getElementById('newGameModal').classList.remove('hidden');
      }
    });

    // Board controls
    document.getElementById('btnBannerStart').addEventListener('click', () => {
      Game.startGame(state);
      pendingShuffle = null;
      persistState();
      renderAll();
      toast('Game started! Configuration locked.', 'gold');
    });
    document.getElementById('btnBannerShuffle').addEventListener('click', () => {
      switchView('admin');
      switchAdminTab('shuffle');
      pendingShuffle = Shuffle.generateShuffle(state.powers, {
        mixCategories: Boolean(state.settings.mixCategoriesOnShuffle),
      });
      renderShufflePanel();
    });
    document.getElementById('btnPrevTurn').addEventListener('click', () => {
      Game.prevTurn(state);
      persistState(true);
      renderBoard();
    });
    document.getElementById('btnNextTurn').addEventListener('click', () => {
      Game.nextTurn(state);
      persistState(true);
      renderBoard();
    });
    document.getElementById('toggleShowCategory').addEventListener('change', (e) => {
      state.settings.showCategoryOnGrid = e.target.checked;
      persistState(true);
      renderBoard();
    });
    document.getElementById('btnToggleSort').addEventListener('click', () => {
      state.settings.sortScoreboardByRank = !state.settings.sortScoreboardByRank;
      persistState(true);
      renderScoreboard();
    });
    document.getElementById('btnEndGameEarly').addEventListener('click', () => {
      openConfirm(
        'End Game Now?',
        'Calculates final rankings from current scores and displays the Winner Podium. You can still Undo or Review the board afterwards.',
        'End Game',
        () => {
          Game.endGameNow(state);
          persistState();
          renderAll();
          openWinnerModal();
        }
      );
    });
    document.getElementById('btnShowWinnerModal').addEventListener('click', openWinnerModal);
    document.getElementById('btnEndedNewGame').addEventListener('click', () => {
      document.getElementById('newGameModal').classList.remove('hidden');
    });

    // Number Grid Click
    document.getElementById('numberGrid').addEventListener('click', (e) => {
      const tile = e.target.closest('.tile-card[data-number]');
      if (!tile || tile.disabled) return;
      startTileSelection(Number(tile.dataset.number), tile);
    });

    // Reveal modal events
    document.getElementById('btnFlipCard').addEventListener('click', (e) => {
      e.stopPropagation();
      flipRevealCard();
    });
    document.getElementById('flipFront').addEventListener('click', flipRevealCard);
    document.getElementById('btnRevealClose').addEventListener('click', cancelRevealBeforeFlip);

    document.getElementById('revealTargetChips').addEventListener('click', (e) => {
      const chip = e.target.closest('.target-chip[data-target-id]');
      if (!chip || !revealCtx) return;
      const tid = chip.dataset.targetId;
      const { mode } = revealCtx.spec;
      if (mode === 'SINGLE') {
        revealCtx.selectedTargetIds = [tid];
      } else if (mode === 'TWO') {
        const cur = revealCtx.selectedTargetIds.slice();
        const idx = cur.indexOf(tid);
        if (idx >= 0) cur.splice(idx, 1);
        else {
          if (cur.length >= 2) cur.shift();
          cur.push(tid);
        }
        revealCtx.selectedTargetIds = cur;
      } else if (mode === 'MULTI') {
        const cur = revealCtx.selectedTargetIds.slice();
        const idx = cur.indexOf(tid);
        if (idx >= 0) cur.splice(idx, 1);
        else cur.push(tid);
        revealCtx.selectedTargetIds = cur;
      }
      renderRevealTargetsAndPreview();
    });

    document.getElementById('revealDirectionToggle').addEventListener('click', (e) => {
      const btn = e.target.closest('.dir-btn[data-dir]');
      if (!btn || !revealCtx) return;
      revealCtx.transferDirection = btn.dataset.dir;
      renderRevealTargetsAndPreview();
    });

    document.getElementById('btnConfirmApply').addEventListener('click', () => confirmRevealAction(false));
    document.getElementById('btnForceSkipTile').addEventListener('click', () => confirmRevealAction(true));

    // Admin Team Editor
    document.getElementById('btnAddTeam').addEventListener('click', () => {
      const res = Game.addTeam(state);
      if (!res.ok) return toast(res.error, 'warn');
      persistState();
      renderTeamsEditor();
      toast(`Added ${res.team.name}.`, 'success');
    });
    document.getElementById('btnShuffleTurns').addEventListener('click', () => {
      Game.shuffleTurnOrder(state);
      persistState();
      renderTeamsEditor();
      toast('Team turn order shuffled!', 'info');
    });
    document.getElementById('teamsEditorList').addEventListener('change', (e) => {
      const row = e.target.closest('.team-editor-row');
      if (!row) return;
      const tid = row.dataset.teamId;
      if (e.target.classList.contains('js-team-name')) {
        Game.updateTeam(state, tid, { name: e.target.value });
      } else if (e.target.classList.contains('js-team-color')) {
        Game.updateTeam(state, tid, { color: e.target.value });
      } else if (e.target.classList.contains('js-team-init')) {
        Game.updateTeam(state, tid, { initialScore: Number(e.target.value) });
      } else if (e.target.classList.contains('js-team-score')) {
        Game.updateTeam(state, tid, { score: Number(e.target.value) });
      }
      persistState();
      renderHeader();
    });
    document.getElementById('teamsEditorList').addEventListener('click', (e) => {
      const row = e.target.closest('.team-editor-row');
      if (!row) return;
      const tid = row.dataset.teamId;
      if (e.target.closest('.js-team-up')) {
        Game.moveTeamOrder(state, tid, 'up');
        persistState();
        renderTeamsEditor();
      } else if (e.target.closest('.js-team-down')) {
        Game.moveTeamOrder(state, tid, 'down');
        persistState();
        renderTeamsEditor();
      } else if (e.target.closest('.js-team-set-turn')) {
        const idx = state.teams.findIndex((t) => t.id === tid);
        Game.setTurnIndex(state, idx);
        persistState();
        renderTeamsEditor();
        toast('Current turn updated.', 'info');
      } else if (e.target.closest('.js-team-remove')) {
        const res = Game.removeTeam(state, tid);
        if (!res.ok) return toast(res.error, 'warn');
        persistState();
        renderTeamsEditor();
        toast('Team removed.', 'info');
      }
    });

    // Admin Power Table filters & actions
    ['powerSearchInput', 'powerFilterCategory', 'powerFilterType', 'powerFilterStatus'].forEach((id) => {
      document.getElementById(id).addEventListener('input', renderPowersTable);
      document.getElementById(id).addEventListener('change', renderPowersTable);
    });
    document.getElementById('btnGoShuffleTab').addEventListener('click', () => switchAdminTab('shuffle'));
    document.getElementById('btnResetAllPowers').addEventListener('click', () => {
      openConfirm(
        'Reset All 60 Powers?',
        'Restores every number from 1 to 60 back to the default balanced 45 Normal / 15 Super preset.',
        'Reset All',
        () => {
          state.powers = Powers.createDefaultPowers();
          pendingShuffle = null;
          persistState();
          renderPowersTable();
          toast('All 60 powers reset to default preset.', 'success');
        },
        true
      );
    });
    document.getElementById('powersTableBody').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-num]');
      if (!btn) return;
      const num = Number(btn.dataset.num);
      if (btn.classList.contains('js-pwr-edit')) {
        openPowerEditor(num);
      } else if (btn.classList.contains('js-pwr-dup')) {
        openDuplicateModal(num);
      } else if (btn.classList.contains('js-pwr-reset')) {
        state.powers = Powers.resetSinglePower(state.powers, num);
        pendingShuffle = null;
        persistState();
        renderPowersTable();
        toast(`Reset #${num} to default power.`, 'info');
      } else if (btn.classList.contains('js-pwr-clear')) {
        state.powers = Powers.clearPower(state.powers, num);
        pendingShuffle = null;
        persistState();
        renderPowersTable();
        toast(`Cleared power on #${num}.`, 'warn');
      }
    });

    // Power Editor Modal
    document.getElementById('editType').addEventListener('change', syncEditorDynamicFields);
    document.getElementById('editIsFull').addEventListener('change', syncEditorDynamicFields);
    document.getElementById('powerEditorForm').addEventListener('submit', savePowerEditorForm);
    document.getElementById('btnClosePowerEditor').addEventListener('click', () =>
      document.getElementById('powerEditorModal').classList.add('hidden')
    );
    document.getElementById('btnEditorCancel').addEventListener('click', () =>
      document.getElementById('powerEditorModal').classList.add('hidden')
    );
    document.getElementById('btnEditorResetOne').addEventListener('click', () => {
      if (editingPowerNumber === null) return;
      state.powers = Powers.resetSinglePower(state.powers, editingPowerNumber);
      persistState();
      openPowerEditor(editingPowerNumber);
      renderPowersTable();
      toast(`Restored default for #${editingPowerNumber}.`, 'info');
    });
    document.getElementById('btnEditorClearOne').addEventListener('click', () => {
      if (editingPowerNumber === null) return;
      state.powers = Powers.clearPower(state.powers, editingPowerNumber);
      persistState();
      document.getElementById('powerEditorModal').classList.add('hidden');
      renderPowersTable();
      toast(`Cleared #${editingPowerNumber}.`, 'warn');
    });
    document.getElementById('quickTemplateStrip').addEventListener('click', (e) => {
      const btn = e.target.closest('.template-btn[data-tpl]');
      if (!btn) return;
      const tpl = Powers.QUICK_TEMPLATES[Number(btn.dataset.tpl)];
      if (!tpl) return;
      document.getElementById('editCategory').value = tpl.category;
      document.getElementById('editType').value = tpl.type;
      document.getElementById('editName').value = tpl.name;
      document.getElementById('editValue').value = tpl.value;
      document.getElementById('editTargetMode').value = tpl.targetMode;
      document.getElementById('editTransferDir').value = tpl.transferDirection || 'FROM_ACTING';
      document.getElementById('editIsFull').checked = Boolean(tpl.isFull);
      document.getElementById('editDescription').value = tpl.description;
      document.getElementById('editCustomRules').value = tpl.customRules || '';
      syncEditorDynamicFields();
    });

    // Duplicate Modal
    document.getElementById('btnCloseDuplicate').addEventListener('click', () =>
      document.getElementById('duplicateModal').classList.add('hidden')
    );
    document.getElementById('btnCancelDuplicate').addEventListener('click', () =>
      document.getElementById('duplicateModal').classList.add('hidden')
    );
    document.getElementById('btnConfirmDuplicate').addEventListener('click', () => {
      const dst = Number(document.getElementById('dupTargetNum').value);
      if (!duplicateSourceNumber || dst < 1 || dst > 60 || dst === duplicateSourceNumber) {
        return toast('Choose a valid target number (1–60) different from source.', 'error');
      }
      state.powers = Powers.duplicatePower(state.powers, duplicateSourceNumber, dst);
      pendingShuffle = null;
      persistState();
      document.getElementById('duplicateModal').classList.add('hidden');
      renderPowersTable();
      toast(`Duplicated #${duplicateSourceNumber} → #${dst}.`, 'success');
    });

    // Shuffle Tab
    document.getElementById('shuffleMixToggle').addEventListener('change', (e) => {
      state.settings.mixCategoriesOnShuffle = e.target.checked;
      persistState(true);
      if (pendingShuffle) {
        pendingShuffle = Shuffle.generateShuffle(state.powers, { mixCategories: e.target.checked });
        renderShufflePanel();
      }
    });
    document.getElementById('btnPreviewShuffle').addEventListener('click', () => {
      if (state.isLocked) return;
      const mix = document.getElementById('shuffleMixToggle').checked;
      pendingShuffle = Shuffle.generateShuffle(state.powers, { mixCategories: mix });
      renderShufflePanel();
      toast('Shuffle preview ready! Verify and click Confirm to apply.', 'info');
    });
    document.getElementById('btnConfirmShuffle').addEventListener('click', () => {
      if (!pendingShuffle || !pendingShuffle.verification.valid || state.isLocked) return;
      state.powers = pendingShuffle.powers;
      state.lastShuffleAt = new Date().toISOString();
      pendingShuffle = null;
      persistState();
      renderAll();
      toast('Power Shuffle applied! All 60 powers verified.', 'gold');
    });
    document.getElementById('btnDiscardShuffle').addEventListener('click', () => {
      pendingShuffle = null;
      renderShufflePanel();
    });
    document.getElementById('shuffleViewChanged').addEventListener('click', () => {
      shuffleViewMode = 'changed';
      renderShufflePanel();
    });
    document.getElementById('shuffleViewAll').addEventListener('click', () => {
      shuffleViewMode = 'all';
      renderShufflePanel();
    });

    // Settings Tab
    document.getElementById('settingGameName').addEventListener('change', (e) => {
      state.gameName = e.target.value.trim() || 'NUMBER POWER';
      persistState();
      renderHeader();
    });
    document.getElementById('settingAllowNegative').addEventListener('change', (e) => {
      state.settings.allowNegativeScores = e.target.checked;
      persistState();
      toast(`Negative scores ${e.target.checked ? 'enabled' : 'disabled'}.`, 'info');
    });
    document.getElementById('settingShowCategory').addEventListener('change', (e) => {
      state.settings.showCategoryOnGrid = e.target.checked;
      persistState();
    });
    document.getElementById('settingAutoAdvance').addEventListener('change', (e) => {
      state.settings.autoAdvanceTurn = e.target.checked;
      persistState();
    });
    document.getElementById('btnAdminResetMatch').addEventListener('click', () => {
      openConfirm(
        'Reset Match to Edit?',
        'Resets scores to starting values, clears selected numbers/history, and unlocks Setup mode so you can edit or shuffle powers.',
        'Reset & Unlock',
        () => {
          Game.resetMatch(state, { keepSetup: true, shufflePowers: false });
          persistState();
          renderAll();
          toast('Match reset and configuration unlocked.', 'info');
        },
        true
      );
    });
    document.getElementById('btnUnlockSetup').addEventListener('click', () => {
      openConfirm(
        'Unlock Setup Mode?',
        'Unlocks the Power Editor and team removal. Use carefully during an active match.',
        'Unlock',
        () => {
          Game.unlockToSetup(state);
          persistState();
          renderAll();
          toast('Setup mode unlocked.', 'warn');
        }
      );
    });
    document.getElementById('btnResetMatchOnly').addEventListener('click', () => {
      openConfirm(
        'Reset Match?',
        'Resets all team scores to starting values and clears all selected tiles and history. Keeps teams and power assignments.',
        'Reset Match',
        () => {
          Game.resetMatch(state, { keepSetup: true, shufflePowers: false });
          persistState();
          renderAll();
          toast('Match reset cleanly.', 'success');
        },
        true
      );
    });
    document.getElementById('btnFactoryReset').addEventListener('click', () => {
      openConfirm(
        'Factory Reset Everything?',
        'Clears auto-save and resets teams, settings, powers, scores, and history back to brand-new defaults.',
        'Factory Reset',
        () => {
          Storage.clearAutoSave();
          state = Game.createInitialState({ teamCount: 4 });
          pendingShuffle = null;
          persistState();
          renderAll();
          toast('Factory reset complete.', 'info');
        },
        true
      );
    });

    // History filters & export
    document.getElementById('historySearchInput').addEventListener('input', renderHistory);
    document.getElementById('historyFilterCategory').addEventListener('change', renderHistory);
    document.getElementById('btnExportHistory').addEventListener('click', () => {
      const json = Storage.exportJson(state, 'full');
      Storage.triggerDownload(`number-power-full-${Date.now()}.json`, json);
      toast('Full game state & history exported.', 'success');
    });

    // Storage view
    document.getElementById('btnCreateSave').addEventListener('click', () => {
      const input = document.getElementById('saveNameInput');
      const res = Storage.createNamedSave(input.value, state);
      if (!res.ok) return toast(res.error, 'error');
      input.value = '';
      renderSaves();
      toast(`Saved snapshot "${res.slot.name}".`, 'success');
    });
    document.getElementById('savesList').addEventListener('click', (e) => {
      const loadBtn = e.target.closest('.js-save-load');
      const delBtn = e.target.closest('.js-save-del');
      if (loadBtn) {
        const res = Storage.loadNamedSave(loadBtn.dataset.id);
        if (!res.ok) return toast(res.error, 'error');
        state = Game.normalizeState(res.state);
        pendingShuffle = null;
        persistState();
        switchView('board');
        toast(`Loaded "${res.name}".`, 'success');
      } else if (delBtn) {
        Storage.deleteNamedSave(delBtn.dataset.id);
        renderSaves();
        toast('Snapshot deleted.', 'info');
      }
    });
    document.getElementById('btnNewGameModal').addEventListener('click', () => {
      document.getElementById('newGameMixToggle').checked = Boolean(state.settings.mixCategoriesOnShuffle);
      document.getElementById('newGameModal').classList.remove('hidden');
    });
    document.getElementById('btnExportConfig').addEventListener('click', () => {
      const json = Storage.exportJson(state, 'config');
      Storage.triggerDownload(`number-power-config-${Date.now()}.json`, json);
      toast('Configuration JSON downloaded.', 'success');
    });
    document.getElementById('btnExportFull').addEventListener('click', () => {
      const json = Storage.exportJson(state, 'full');
      Storage.triggerDownload(`number-power-full-${Date.now()}.json`, json);
      toast('Full backup JSON downloaded.', 'success');
    });
    document.getElementById('importFileInput').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const res = Storage.parseImportJson(String(reader.result || ''));
        if (!res.ok) return toast(res.error, 'error');
        state = Game.normalizeState(res.data);
        if (res.exportType === 'config') {
          Game.resetMatch(state, { keepSetup: true, shufflePowers: false });
        }
        pendingShuffle = null;
        persistState();
        switchView('board');
        toast(
          res.exportType === 'config'
            ? 'Configuration imported! Review in Admin or Start Game.'
            : 'Full game state restored from backup!',
          'success'
        );
      };
      reader.readAsText(file);
    });

    // New Game Modal
    document.getElementById('btnCloseNewGame').addEventListener('click', () =>
      document.getElementById('newGameModal').classList.add('hidden')
    );
    document.getElementById('btnCancelNewGame').addEventListener('click', () =>
      document.getElementById('newGameModal').classList.add('hidden')
    );
    document.getElementById('btnConfirmNewGame').addEventListener('click', () => {
      const shouldShuffle = document.getElementById('newGameShuffleToggle').checked;
      const mix = document.getElementById('newGameMixToggle').checked;
      Game.resetMatch(state, { shufflePowers: shouldShuffle, mixCategories: mix, keepSetup: false });
      pendingShuffle = null;
      persistState();
      document.getElementById('newGameModal').classList.add('hidden');
      document.getElementById('winnerModal').classList.add('hidden');
      switchView('board');
      toast(shouldShuffle ? 'New game launched with fresh shuffled powers!' : 'New game launched!', 'gold');
    });

    // Winner Modal
    document.getElementById('btnWinnerClose').addEventListener('click', () =>
      document.getElementById('winnerModal').classList.add('hidden')
    );
    document.getElementById('btnWinnerNewGame').addEventListener('click', () => {
      document.getElementById('winnerModal').classList.add('hidden');
      document.getElementById('newGameShuffleToggle').checked = true;
      document.getElementById('newGameModal').classList.remove('hidden');
    });

    // Confirm Modal
    document.getElementById('btnConfirmClose').addEventListener('click', closeConfirm);
    document.getElementById('btnConfirmCancel').addEventListener('click', closeConfirm);
    document.getElementById('btnConfirmOk').addEventListener('click', () => {
      const cb = confirmCallback;
      closeConfirm();
      if (typeof cb === 'function') cb();
    });

    // Keyboard Escape support (does not allow escaping flipped reveal card)
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (!document.getElementById('confirmModal').classList.contains('hidden')) return closeConfirm();
      if (!document.getElementById('duplicateModal').classList.contains('hidden'))
        return document.getElementById('duplicateModal').classList.add('hidden');
      if (!document.getElementById('powerEditorModal').classList.contains('hidden'))
        return document.getElementById('powerEditorModal').classList.add('hidden');
      if (!document.getElementById('newGameModal').classList.contains('hidden'))
        return document.getElementById('newGameModal').classList.add('hidden');
      if (!document.getElementById('winnerModal').classList.contains('hidden'))
        return document.getElementById('winnerModal').classList.add('hidden');
      if (!document.getElementById('revealModal').classList.contains('hidden'))
        return cancelRevealBeforeFlip();
    });
  }

  /* ==================== INIT ==================== */
  function init() {
    hydrateIcons(document);
    populateEditorSelects();
    state = loadOrCreateState();
    persistState(true);
    bindEvents();
    renderAll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
