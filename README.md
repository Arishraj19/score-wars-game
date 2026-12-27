# NUMBER POWER

A lightweight, modern, team-based strategy game built with **HTML5, CSS3, Vanilla JavaScript, and localStorage**. Teams take turns selecting numbers from **1 to 60**, revealing animated mystery cards (**NORMAL POWER** or **SUPER POWER**), and triggering strategic score-changing effects backed by a centralized, undo-safe Score Engine.

---

## Table of Contents

1. [Game Overview](#game-overview)
2. [Features & Rules](#features--rules)
3. [Installation & Running Instructions](#installation--running-instructions)
4. [Project Folder Structure](#project-folder-structure)
5. [Admin Panel Usage](#admin-panel-usage)
6. [Power Configuration Guide](#power-configuration-guide)
7. [Power Shuffle Explanation](#power-shuffle-explanation)
8. [Normal vs Super Power Explanation](#normal-vs-super-power-explanation)
9. [Score Calculation Rules](#score-calculation-rules)
10. [LocalStorage & Backup Details](#localstorage--backup-details)
11. [Technology Stack](#technology-stack)
12. [Screenshots](#screenshots)
13. [How to Add New Powers](#how-to-add-new-powers)
14. [Future Improvements](#future-improvements)
15. [Troubleshooting](#troubleshooting)

---

## Game Overview

**NUMBER POWER** is designed for classrooms, game nights, corporate workshops, hackathons, and live competitions. An admin configures 2–10 teams and all 60 hidden power tiles (or uses the balanced default preset of **45 Normal Powers** and **15 Super Powers**). Once gameplay starts, configuration locks to guarantee fairness while teams battle for the highest score.

---

## Features & Rules

- **2–10 Teams** with custom names, distinct colors, starting scores, and editable turn order.
- **Interactive 1–60 Grid** with Normal (neon blue) and Super (gold shimmer) tier indicators, plus a **Show Tiers** toggle for pure blind mystery mode.
- **Admin Power Editor** to edit, duplicate, clear (delete), reset individually, or reset all 60 numbers.
- **Intelligent Power Shuffle** with integrity checks (`0 lost`, `0 duplicated`), preview diff table, separate vs mixed category toggle, reshuffle before starting, and automatic lock during gameplay.
- **6-Step Selection & 3D Flip Reveal**:
  1. Selected number highlights on the grid.
  2. Mystery card appears displaying **NORMAL POWER** or **SUPER POWER**.
  3. Smooth pure-CSS 3D rotation flips the card.
  4. Actual power, icon, value badge, description, and custom rules are revealed.
  5. Eligible targets (if needed) and live **Before → After** score preview appear.
  6. **Confirm & Apply** executes atomically with double-click / idempotency protection.
- **Centralized Score Engine** with validation, complete transaction ledger, and exact **Undo Last Action**.
- **Automatic Persistence** via `localStorage`, plus manual save slots and JSON export/import.
- **Winner Announcement Podium** with automatic tie/co-winner detection and match statistics.
- **Zero External JS Frameworks or Heavy Libraries** — fast, clean, and works offline (Google Fonts fall back gracefully to system fonts).

### Core Rules
- Each number (`1–60`) can only be picked **once** per match.
- Once a mystery card is **flipped**, it cannot be cancelled to peek at another tile.
- Invalid transfers/steals that would make a score negative are blocked unless **Allow Negative Scores** is enabled in Admin → Game Rules.
- If no eligible target can satisfy a power (e.g., all opponents have fewer points than a fixed transfer requires), the game offers **Mark Used & Skip** so a match never soft-locks.
- When all 60 numbers are used (or the admin clicks **End Game**), the team(s) with the highest score win.

---

## Installation & Running Instructions

No build step or package installation is required.

1. Clone this repository or download the project folder:
   ```bash
   git clone https://github.com/Arishraj19/score-wars-game.git
   cd score-wars-game
   ```
2. Double-click **`index.html`** to launch it directly in any modern browser (Chrome, Edge, Firefox, Safari).

*Optional:* Serve locally with any static server if you prefer an `http://` origin (recommended for isolated browser storage per origin):
```bash
# Python 3
python -m http.server 8080

# Node (npx serve)
npx serve .
```
Then visit `http://localhost:8080`.

---

## Project Folder Structure

```text
SCORE WARS GAME/
├── index.html          # App shell, navigation views, modals, 3D reveal card markup
├── css/
│   └── style.css       # Dark neon theme, glassmorphism, 3D flip & responsive layouts
├── js/
│   ├── power-cases/    # Individual power type handlers (meta, badge, validate, simulate)
│   │   ├── add.js
│   │   ├── subtract.js
│   │   ├── exchange.js
│   │   ├── transfer.js
│   │   ├── reverse.js
│   │   ├── reset.js
│   │   ├── steal.js
│   │   ├── multiplier.js
│   │   └── bonus.js
│   ├── storage.js      # localStorage auto-save, named snapshots, JSON export/import
│   ├── powers.js       # 60-tile default preset, CRUD helpers, power-case registry bridge
│   ├── shuffle.js      # Fisher-Yates shuffle, category separation, integrity verifier
│   ├── scoring.js      # Pure simulation, validation, idempotent apply, undo & stats
│   ├── game.js         # Centralized game state, teams, turn order, lock & lifecycle
│   └── app.js          # DOM rendering, inline SVG icons, event wiring, modals & toasts
├── .gitignore          # Excludes local temp files, secrets, IDE caches & OS files
└── README.md           # Documentation
```

---

## Technology Stack

- **HTML5** — Semantic structure, accessible modals, and game grid markup.
- **CSS3** — Custom properties, dark neon glassmorphism theme, 3D card flip animations, responsive CSS Grid / Flexbox layouts, and `prefers-reduced-motion` support.
- **Vanilla JavaScript (ES6+)** — Modular zero-dependency architecture split across storage, powers, shuffle, scoring, game state, and UI rendering.
- **Web Storage API (`localStorage`)** — Automatic persistence, named save snapshots, and JSON backup/restore.

---

## Screenshots

No screenshots are bundled yet. To showcase the UI on GitHub, place captures in a `screenshots/` folder and link them here (for example: Game Board, 3D Power Reveal, Admin Power Editor, and Winner Podium).

---

## Admin Panel Usage

Navigate to **Admin** in the top bar. It has four sub-tabs:

1. **Teams & Turns**
   - Add up to 10 teams or remove down to 2 (unlocked in Setup mode).
   - Change team names, colors, starting scores, or manually adjust current scores.
   - Reorder turns with **Up / Down**, click **Shuffle Order**, or press **Set Turn** to jump to any team.
2. **Power Editor (60)**
   - Search by tile number, name, or description.
   - Filter by category (`NORMAL` / `SUPER`), power type, or status (`Open` / `Used` / `Cleared`).
   - Click **Edit** to customize any tile (including one-click quick templates), **Duplicate** to clone a power to another number, **Reset** to restore a tile's default, or **Clear** to remove the power on that tile.
3. **Power Shuffle**
   - Generate a shuffle preview, inspect **Changed Only** or **All 60 Tiles**, check the green integrity banner, reshuffle if desired, and click **Confirm & Apply Shuffle**.
4. **Game Rules**
   - Rename the game session.
   - Toggle **Allow Negative Scores & Transfers** (off by default).
   - Toggle **Show Normal / Super Indicators on Grid** (off = blind mystery mode).
   - Toggle **Auto-Advance Turn After Power**.
   - Use **Unlock Setup**, **Reset Match**, or **Factory Reset**.

---

## Power Configuration Guide

Every number `1–60` stores:
- **`id`** — Unique identifier used by the shuffle verifier to ensure zero duplicates or losses.
- **`category`** — `NORMAL` or `SUPER`.
- **`type`** — One of the 9 supported power types.
- **`name`** — Display title on the reveal card and Admin table.
- **`value`** — Point amount, multiplier factor (e.g., `2`, `1.5`, `0.5`), or reset target score.
- **`isFull`** — For `STEAL` and `TRANSFER`, moves 100% of eligible points instead of a fixed `value`.
- **`targetMode`** — `SELF`, `SINGLE_OTHER`, `SINGLE_ANY`, `TWO_TEAMS`, `MULTI_SELECTED`, `ALL_OTHERS`, `ALL_TEAMS`, `LEADER`, or `LAST_PLACE`.
- **`transferDirection`** — For `TRANSFER`: `FROM_ACTING` (give) or `TO_ACTING` (take).
- **`eligibleTeamIds`** — Optional whitelist restricting which teams can be targeted.
- **`description`** & **`customRules`** — Text shown on the revealed card.

### Supported Power Types

| Type | Effect |
| :--- | :--- |
| `ADD` | Adds `value` points to target team(s). |
| `SUBTRACT` | Deducts `value` points from target team(s). |
| `EXCHANGE` | Swaps exact total scores between two teams. |
| `TRANSFER` | Moves a fixed amount (or full eligible score) between two teams. |
| `REVERSE` | Reverses the digits of the target team's score. |
| `RESET` | Sets the target team's score to `0` (or custom `value`). |
| `STEAL` | Steals a fixed amount (or full eligible score) from an opponent to the acting team. |
| `MULTIPLIER` | Multiplies the target team's score by `value`, rounded to the nearest integer. |
| `BONUS` | Awards bonus points to self, selected teams, leader, last place, all others, or all teams. |

---

## Power Shuffle Explanation

Implemented in `js/shuffle.js` using the **Fisher-Yates** unbiased shuffle algorithm:

- **Separate Categories (Default):** Collects all NORMAL slot numbers and shuffles only NORMAL powers across them, then does the same for SUPER slot numbers. Category positions remain balanced while specific effects become unpredictable.
- **Mix Categories (Optional):** Shuffles all 60 powers together across slots `1–60`.
- **Integrity Verification (`verifyIntegrity`):** Before previewing or confirming, the module compares a multiset signature of every power ID before and after shuffling and confirms:
  - Total count is strictly `60`.
  - Numbers `1–60` appear exactly once each.
  - `0` powers lost, `0` powers duplicated.
  - Category counts match before and after (and no tile switched tier if mixing is disabled).
- **Locking:** Once gameplay begins (clicking **Start Game** or flipping the first card), shuffling and power editing are locked.

---

## Normal vs Super Power Explanation

- **NORMAL POWER (Blue/Cyan — 45 default tiles):** Everyday tactical swings such as `+1,000` to `+8,000`, `-500` to `-4,000`, small steals, small transfers, minor multipliers (`×1.2`, `×1.25`, `×0.9`), and fair-play bonuses.
- **SUPER POWER (Gold — 15 default tiles):** Game-changing strategic cards including **Full Score Steal**, **Score Exchange**, **Grand Swap (any 2 teams)**, **Team Reset**, **Leader Zero Out**, **Mega/Heavy Transfer**, **Multi Team Bonus**, **Jackpot +12,000**, **Power Reversal**, **Double Score (×2)**, and **Half Strike (×0.5)**.

---

## Score Calculation Rules

All score math runs inside `js/scoring.js` (`NPScoring.simulateAction`):

1. **Dry-Run Simulation:** Computes every affected team's `before`, `after`, and `delta` without mutating state.
2. **Negative Score Protection** (when `allowNegativeScores` is `false`):
   - `SUBTRACT` and negative `ADD`/`BONUS`/`RESET`/`MULTIPLIER` clamp the final score at `0` with a clear warning note.
   - Fixed `TRANSFER` and fixed `STEAL` validate that the source team has enough points; if not, the action is blocked with an explanation.
   - `isFull` `STEAL` and `TRANSFER` move `Math.max(0, source.score)` (all eligible positive points).
3. **Digit Reversal (`REVERSE`):**
   - Converts score to an integer, reverses digits of its magnitude, strips leading zeros, and preserves sign:
     - `1234` → `4321`
     - `1200` → `21`
     - `9000` → `9`
     - `0` → `0`
     - `-450` → `-54`
4. **Multiplier (`MULTIPLIER`):** Rounds `score × factor` to the nearest whole integer using `Math.round`.
5. **Ties on `LEADER` / `LAST_PLACE`:** All teams tied for the extreme score are included and a tie warning is displayed.
6. **Idempotent Application:** `applyAction` checks that the tile is not already in `selectedNumbers`, and the UI locks the Confirm button immediately on click so no power can ever execute twice.
7. **Undo Last Action:** Pops the latest history entry and restores the exact pre-action snapshot (`teams` scores, `selectedNumbers`, `pickedByMap`, `currentTurnIndex`, `turnNumber`, `status`, and `winnerTeamIds`) — even if the game had just ended!

---

## LocalStorage & Backup Details

Managed by `js/storage.js`:

- **Auto-save key:** `number_power_state_v1` — updated automatically after every important action (team changes, power edits, shuffles, tile applications, undo, settings changes).
- **Named save snapshots key:** `number_power_saves_v1` — stores up to 20 manual snapshots created in the **Saves** tab.
- **Refresh Recovery:** Reloading the browser automatically restores the latest valid state from `localStorage`.
- **Export Configuration:** Downloads a JSON file with `gameName`, `teams` (at initial scores), `settings`, and all 60 `powers`.
- **Export Full Game State:** Downloads the entire live match including current scores, used tiles, turn state, and complete history ledger.
- **Import JSON:** Validates schema version, team count (`2–10`), and exact unique coverage of numbers `1–60` before loading.

---

## How to Add New Powers

1. **Create a new file in `js/power-cases/`** (e.g., `js/power-cases/your-type.js`) that registers `{ meta, formatBadge, validate, simulate }` on `global.NPPowerCases`.
2. **Load the script in `index.html`** alongside the other `js/power-cases/*.js` files before `js/powers.js`.
3. **Add an icon (if new) in `js/app.js`:** Add the SVG path markup to the `ICONS` map.
4. **Add a filter option in `index.html`:** Append `<option value="YOUR_TYPE">YOUR_TYPE</option>` to `#powerFilterType`.
5. *(Optional)* Add a preset card to `QUICK_TEMPLATES` in `js/powers.js` so admins can apply it in one click.

---

## Future Improvements

- Optional sound effects and mute toggle for card flips and Super Power reveals.
- Built-in turn countdown timer with configurable duration.
- Keyboard navigation across the 1–60 number grid for presenter/projector play.
- Exportable CSV/PDF match summary report alongside JSON backups.
- Optional real-time multiplayer / host-display mode using WebSockets.
- Custom preset packs (e.g., Classroom Edition, High-Stakes Mode, Chaos Mode).

---

## Troubleshooting

- **Changes don't persist after refresh:** Ensure your browser isn't blocking `localStorage` (some private/incognito modes or strict `file://` policies restrict storage). Serving over `http://localhost` resolves most restrictions.
- **Can't edit powers or shuffle:** Configuration locks automatically once gameplay begins. Use **Admin → Reset Match to Edit** or **Admin → Game Rules → Unlock Setup** to modify powers.
- **Confirm button is disabled during reveal:** Either you still need to select target team(s), or a fixed `TRANSFER`/`STEAL` exceeds the source team's available points while negative scores are disabled. Choose a different eligible team, click **Mark Used & Skip** (if shown), or enable **Allow Negative Scores** in Settings.
- **Imported JSON rejected:** Check that the file is valid JSON, includes 2–10 teams, and covers all unique numbers `1` through `60`.
- **Want to start completely fresh:** Open **Admin → Game Rules → Factory Reset** to wipe auto-save and restore the default preset.
