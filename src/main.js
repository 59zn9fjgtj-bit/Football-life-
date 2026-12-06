
/* =========================================================
   FOOTBALL LIFE
   CAREER ENGINE — VERSION 3.0
   Mobile First | Automatic Save | Career | Match Engine
========================================================= */


/* =========================================================
   1. CONFIGURATION
========================================================= */

const STORAGE_KEY = "football_life_save_v1";

const CONFIG = {
  MAX_STAT: 99,
  MAX_ENERGY: 100,
  TRAINING_COST: 15,
  REST_RECOVERY: 35,
  MATCH_ENERGY_COST: 20,
  MATCH_DURATION: 90,
  MAX_HISTORY: 30,
  XP_PER_TRAINING: 12,
  XP_PER_MATCH: 30
};

const POSITIONS = {
  ATT: "Attaquant",
  MIL: "Milieu",
  DEF: "Défenseur"
};

const STAT_LABELS = {
  pace: "Vitesse",
  shooting: "Tir",
  passing: "Passe",
  dribbling: "Dribble",
  defending: "Défense",
  physical: "Physique"
};

const TRAINING_ICONS = {
  pace: "⚡",
  shooting: "🎯",
  passing: "⚽",
  dribbling: "🔥",
  defending: "🛡️",
  physical: "💪"
};

const DEFAULT_STATS = () => ({
  pace: 50,
  shooting: 50,
  passing: 50,
  dribbling: 50,
  defending: 50,
  physical: 50
});

const DEFAULT_PLAYER = (name = "Joueur", position = "ATT", foot = "Droit") => ({
  name,
  position,
  foot,
  age: 18,

  club: "Centre de formation",

  energy: 100,
  level: 1,
  xp: 0,

  stats: DEFAULT_STATS(),

  matchesPlayed: 0,
  wins: 0,
  draws: 0,
  losses: 0,

  goals: 0,
  assists: 0,
  shots: 0,
  passes: 0,
  successfulPasses: 0,
  successfulDribbles: 0,

  createdAt: Date.now()
});

const DEFAULT_STATE = () => ({
  version: 3,
  player: null,
  history: [],
  totalTraining: 0,
  careerStarted: false
});


/* =========================================================
   2. ÉTAT DU JEU
========================================================= */

let state = loadState();
let match = null;

let notificationTimer = null;


/* =========================================================
   3. SAUVEGARDE
========================================================= */

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);

    if (!raw) return DEFAULT_STATE();

    const saved = JSON.parse(raw);

    if (!saved || typeof saved !== "object") {
      return DEFAULT_STATE();
    }

    const player = saved.player;

    if (!player || typeof player !== "object") {
      return DEFAULT_STATE();
    }

    const safePlayer = {
      ...DEFAULT_PLAYER(),
      ...player,

      stats: {
        ...DEFAULT_STATS(),
        ...(player.stats || {})
      }
    };

    Object.keys(DEFAULT_STATS()).forEach(key => {
      safePlayer.stats[key] = clamp(
        safePlayer.stats[key],
        1,
        CONFIG.MAX_STAT
      );
    });

    safePlayer.energy = clamp(safePlayer.energy, 0, 100);
    safePlayer.level = Math.max(1, Number(safePlayer.level) || 1);
    safePlayer.xp = Math.max(0, Number(safePlayer.xp) || 0);

    return {
      ...DEFAULT_STATE(),
      ...saved,
      version: 3,
      player: safePlayer,
      history: Array.isArray(saved.history)
        ? saved.history.slice(0, CONFIG.MAX_HISTORY)
        : [],
      careerStarted: true
    };

  } catch (error) {
    console.error("Erreur de chargement :", error);
    return DEFAULT_STATE();
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (error) {
    console.error("Erreur de sauvegarde :", error);
    notify("Impossible de sauvegarder la carrière.");
    return false;
  }
}


/* =========================================================
   4. OUTILS
========================================================= */

function clamp(value, min, max) {
  const number = Number(value);

  if (!Number.isFinite(number)) return min;

  return Math.min(max, Math.max(min, number));
}

function random(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function chance(probability) {
  return Math.random() < probability;
}

function formatDate(timestamp) {
  return new Date(timestamp).toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function getPlayer() {
  return state.player;
}

function getOverall(stats) {
  const keys = Object.keys(DEFAULT_STATS());

  const total = keys.reduce((sum, key) => {
    return sum + clamp(stats[key], 1, 99);
  }, 0);

  return Math.round(total / keys.length);
}

function getLevelProgress() {
  const player = getPlayer();

  if (!player) return 0;

  return Math.min(100, Math.round(
    (player.xp / getNextLevelXP()) * 100
  ));
}

function getNextLevelXP() {
  return 100 + (getPlayer().level - 1) * 50;
}


/* =========================================================
   5. NOTIFICATIONS
========================================================= */

function notify(message) {
  let element = document.getElementById("game-notification");

  if (!element) {
    element = document.createElement("div");
    element.id = "game-notification";

    Object.assign(element.style, {
      position: "fixed",
      zIndex: "9999",
      top: "80px",
      left: "50%",
      transform: "translateX(-50%) translateY(-10px)",
      maxWidth: "90%",
      padding: "13px 18px",
      background: "#142b25",
      color: "#ffffff",
      border: "1px solid #48df91",
      borderRadius: "12px",
      fontSize: "13px",
      fontWeight: "700",
      textAlign: "center",
      opacity: "0",
      transition: "all .2s ease",
      pointerEvents: "none"
    });

    document.body.appendChild(element);
  }

  element.textContent = message;
  element.style.opacity = "1";
  element.style.transform = "translateX(-50%) translateY(0)";

  clearTimeout(notificationTimer);

  notificationTimer = setTimeout(() => {
    element.style.opacity = "0";
    element.style.transform =
      "translateX(-50%) translateY(-10px)";
  }, 2500);
}


/* =========================================================
   6. NAVIGATION
========================================================= */

function showScreen(screenId) {
  const target = document.getElementById(screenId);

  if (!target) return;

  if (screenId !== "home-screen" &&
      screenId !== "create-screen" &&
      !getPlayer()) {
    notify("Crée d'abord ton joueur.");
    return;
  }

  document.querySelectorAll(".screen").forEach(screen => {
    screen.classList.toggle("active", screen.id === screenId);
  });

  if (screenId === "match-screen" && (!match || match.finished)) {
    initMatch();
  }

  render();

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}


/* =========================================================
   7. CRÉATION DU JOUEUR
========================================================= */

function createPlayer(formData) {
  const name = String(formData.name || "").trim();
  const position = formData.position || "ATT";
  const foot = formData.foot || "Droit";

  if (name.length < 2) {
    notify("Le nom doit contenir au moins 2 caractères.");
    return;
  }

  if (!POSITIONS[position]) {
    notify("Poste invalide.");
    return;
  }

  if (!["Droit", "Gauche"].includes(foot)) {
    notify("Pied préféré invalide.");
    return;
  }

  if (state.player &&
      !confirm("Créer une nouvelle carrière remplacera l'ancienne. Continuer ?")) {
    return;
  }

  state = DEFAULT_STATE();

  state.player = DEFAULT_PLAYER(name, position, foot);
  state.careerStarted = true;

  match = null;

  saveState();

  showScreen("hub-screen");

  notify("Bienvenue dans FOOTBALL LIFE !");
}


/* =========================================================
   8. EXPÉRIENCE ET NIVEAUX
========================================================= */

function addXP(amount) {
  const player = getPlayer();

  if (!player) return;

  player.xp += Math.max(0, amount);

  let leveledUp = false;

  while (player.xp >= getNextLevelXP()) {
    player.xp -= getNextLevelXP();
    player.level++;
    leveledUp = true;
  }

  if (leveledUp) {
    player.energy = Math.min(100, player.energy + 15);

    notify(`NIVEAU ${player.level} ! +15 énergie`);
  }
}


/* =========================================================
   9. ENTRAÎNEMENT
========================================================= */

function train(stat) {
  const player = getPlayer();

  if (!player) return;

  if (!Object.hasOwn(DEFAULT_STATS(), stat)) {
    return;
  }

  if (player.energy < CONFIG.TRAINING_COST) {
    notify("Pas assez d'énergie. Repose-toi.");
    return;
  }

  if (player.stats[stat] >= CONFIG.MAX_STAT) {
    notify("Cette compétence est déjà au maximum.");
    return;
  }

  const gain = random(1, 2);

  player.energy -= CONFIG.TRAINING_COST;

  player.stats[stat] = Math.min(
    CONFIG.MAX_STAT,
    player.stats[stat] + gain
  );

  state.totalTraining++;

  addXP(CONFIG.XP_PER_TRAINING);

  saveState();
  render();

  notify(`${STAT_LABELS[stat]} +${gain} !`);
}

function restPlayer() {
  const player = getPlayer();

  if (!player) return;

  if (player.energy >= CONFIG.MAX_ENERGY) {
    notify("Ton énergie est déjà au maximum.");
    return;
  }

  const previous = player.energy;

  player.energy = Math.min(
    CONFIG.MAX_ENERGY,
    player.energy + CONFIG.REST_RECOVERY
  );

  const recovered = player.energy - previous;

  saveState();
  render();

  notify(`Récupération : +${recovered}% énergie.`);
}


/* =========================================================
   10. MATCH ENGINE
========================================================= */

function initMatch() {
  const player = getPlayer();

  if (!player) return;

  if (player.energy < 20) {
    notify("Tu dois récupérer de l'énergie avant le match.");
    showScreen("hub-screen");
    return;
  }

  match = {
    minute: 0,

    playerGoals: 0,
    opponentGoals: 0,

    finished: false,

    momentum: 0,

    possession: "player",

    stats: {
      shots: 0,
      shotsOnTarget: 0,
      passes: 0,
      successfulPasses: 0,
      dribbles: 0,
      successfulDribbles: 0,
      possession: 0
    },

    events: []
  };

  const log = document.getElementById("match-log");

  if (log) log.innerHTML = "";

  appendLog("0' — Coup d'envoi !");
  appendLog("Le match commence. À toi de jouer.");

  renderMatch();
}


/* =========================================================
   11. JOURNAL DU MATCH
========================================================= */

function appendLog(message) {
  const log = document.getElementById("match-log");

  if (!log) return;

  const line = document.createElement("div");

  line.textContent = message;
  line.style.padding = "5px 0";
  line.style.borderBottom = "1px solid rgba(255,255,255,.04)";

  log.appendChild(line);

  while (log.children.length > 35) {
    log.removeChild(log.firstChild);
  }

  log.scrollTop = log.scrollHeight;
}


/* =========================================================
   12. TEMPS DE JEU
========================================================= */

function advanceTime(minutes) {
  if (!match || match.finished) return;

  match.minute = Math.min(
    CONFIG.MATCH_DURATION,
    match.minute + minutes
  );

  if (match.minute >= CONFIG.MATCH_DURATION) {
    finishMatch();
    return;
  }

  if (chance(.32)) {
    opponentAction();
  }
}


/* =========================================================
   13. ACTIONS ADVERSAIRES
========================================================= */

function opponentAction() {
  if (!match || match.finished) return;

  match.possession = "opponent";

  const event = random(1, 100);

  if (event <= 15) {
    appendLog(`${match.minute}' — L'adversaire tente sa chance !`);

    const defense = getPlayer().stats.defending;
    const physical = getPlayer().stats.physical;

    const success = Math.random() <
      .30 + (100 - defense) / 400 - physical / 700;

    if (success) {
      match.opponentGoals++;
      appendLog(`${match.minute}' — BUT adverse !`);
    } else {
      appendLog(`${match.minute}' — Notre équipe résiste !`);
    }

  } else if (event <= 55) {
    appendLog(`${match.minute}' — L'adversaire construit son attaque.`);

  } else {
    appendLog(`${match.minute}' — Ballon récupéré par notre équipe !`);
  }

  match.possession = "player";

  renderMatch();
}


/* =========================================================
   14. PASSE
========================================================= */

function playPass() {
  if (!canPlay()) return;

  const player = getPlayer();

  const quality = player.stats.passing;

  const successChance = clamp(
    .45 + quality / 200 + match.momentum / 250,
    .25,
    .94
  );

  match.stats.passes++;
  player.passes++;

  const success = chance(successChance);

  advanceTime(random(4, 7));

  if (!match || match.finished) return;

  if (success) {
    match.stats.successfulPasses++;
    player.successfulPasses++;

    match.momentum = clamp(match.momentum + 8, -30, 30);

    appendLog(`${match.minute}' — Belle passe réussie !`);
  } else {
    match.momentum = clamp(match.momentum - 8, -30, 30);

    appendLog(`${match.minute}' — Passe interceptée.`);
  }

  renderMatch();
  saveState();
}


/* =========================================================
   15. DRIBBLE
========================================================= */

function playDribble() {
  if (!canPlay()) return;

  const player = getPlayer();

  const quality = player.stats.dribbling;
  const speed = player.stats.pace;

  const successChance = clamp(
    .35 + quality / 220 + speed / 600,
    .20,
    .90
  );

  match.stats.dribbles++;

  const success = chance(successChance);

  advanceTime(random(3, 6));

  if (!match || match.finished) return;

  if (success) {
    match.stats.successfulDribbles++;
    player.successfulDribbles++;

    match.momentum = clamp(match.momentum + 12, -30, 30);

    appendLog(`${match.minute}' — Excellent dribble !`);
  } else {
    match.momentum = clamp(match.momentum - 12, -30, 30);

    appendLog(`${match.minute}' — Dribble perdu.`);
  }

  renderMatch();
  saveState();
}


/* =========================================================
   16. TIR
========================================================= */

function playShoot() {
  if (!canPlay()) return;

  const player = getPlayer();

  const shooting = player.stats.shooting;
  const position = player.position;

  match.stats.shots++;
  player.shots++;

  let bonus = 0;

  if (position === "ATT") bonus += .12;
  if (position === "MIL") bonus += .04;
  if (position === "DEF") bonus -= .12;

  const goalChance = clamp(
    .08 + shooting / 250 + match.momentum / 250 + bonus,
    .04,
    .75
  );

  const onTargetChance = clamp(
    .30 + shooting / 150,
    .25,
    .95
  );

  const goal = chance(goalChance);
  const onTarget = goal || chance(onTargetChance);

  advanceTime(random(3, 6));

  if (!match || match.finished) return;

  if (goal) {
    match.playerGoals++;
    player.goals++;

    match.momentum = clamp(match.momentum + 18, -30, 30);

    appendLog(`${match.minute}' — ⚽ BUT ! INCROYABLE !`);

  } else if (onTarget) {
    match.stats.shotsOnTarget++;

    match.momentum = clamp(match.momentum + 4, -30, 30);

    appendLog(`${match.minute}' — Tir cadré, arrêté par le gardien !`);

  } else {
    match.momentum = clamp(match.momentum - 5, -30, 30);

    appendLog(`${match.minute}' — Tir manqué.`);
  }

  renderMatch();
  saveState();
}


/* =========================================================
   17. CONTRÔLE DU MATCH
========================================================= */

function canPlay() {
  if (!match || match.finished) {
    notify("Aucun match en cours.");
    return false;
  }

  return true;
}


/* =========================================================
   18. FIN DU MATCH
========================================================= */

function finishMatch() {
  if (!match || match.finished) return;

  match.finished = true;

  const player = getPlayer();

  player.matchesPlayed++;

  player.energy = Math.max(
    0,
    player.energy - CONFIG.MATCH_ENERGY_COST
  );

  let result = "Nul";

  if (match.playerGoals > match.opponentGoals) {
    player.wins++;
    result = "Victoire";

  } else if (match.playerGoals < match.opponentGoals) {
    player.losses++;
    result = "Défaite";

  } else {
    player.draws++;
  }

  const xpReward =
    CONFIG.XP_PER_MATCH +
    (result === "Victoire" ? 30 : result === "Nul" ? 15 : 5) +
    match.playerGoals * 10;

  addXP(xpReward);

  state.history.unshift({
    date: Date.now(),
    result,
    score: `${match.playerGoals} - ${match.opponentGoals}`,
    goals: match.playerGoals,
    opponentGoals: match.opponentGoals,
    xp: xpReward
  });

  state.history = state.history.slice(
    0,
    CONFIG.MAX_HISTORY
  );

  saveState();

  appendLog("90' — FIN DU MATCH !");
  appendLog(`${result} : ${match.playerGoals} - ${match.opponentGoals}`);
  appendLog(`Récompense : +${xpReward} XP.`);

  renderMatch();

  notify(`${result} ! Match terminé.`);
}


/* =========================================================
   19. AFFICHAGE DU MATCH
========================================================= */

function renderMatch() {
  if (!match) return;

  const score = document.getElementById("match-score");
  const minute = document.getElementById("match-minute");

  if (score) {
    score.textContent =
      `${match.playerGoals} - ${match.opponentGoals}`;
  }

  if (minute) {
    minute.textContent = `${match.minute}'`;
  }

  const controls = document.querySelectorAll("[data-action]");

  controls.forEach(button => {
    button.disabled = match.finished;
  });

  renderPitch();
}


/* =========================================================
   20. TERRAIN 2D
========================================================= */

function renderPitch() {
  const teammates = document.getElementById("teammates");
  const opponents = document.getElementById("opponents");
  const ball = document.getElementById("ball");

  if (!teammates || !opponents || !match) return;

  const positions = [
    [28, 35],
    [70, 38],
    [35, 62],
    [65, 66]
  ];

  const enemyPositions = [
    [20, 23],
    [78, 28],
    [26, 48],
    [72, 53],
    [48, 24]
  ];

  teammates.innerHTML = positions.map(([x, y]) => `
    <span style="
      position:absolute;
      left:${x}%;
      top:${y}%;
      width:11px;
      height:11px;
      border-radius:50%;
      background:#55b8ff;
      border:2px solid white;
      transform:translate(-50%,-50%);
      box-shadow:0 0 7px rgba(85,184,255,.5);
    "></span>
  `).join("");

  opponents.innerHTML = enemyPositions.map(([x, y]) => `
    <span style="
      position:absolute;
      left:${x}%;
      top:${y}%;
      width:11px;
      height:11px;
      border-radius:50%;
      background:#ff626b;
      border:2px solid white;
      transform:translate(-50%,-50%);
    "></span>
  `).join("");

  if (ball) {
    const ballX = match.momentum >= 10 ? 56 :
      match.momentum <= -10 ? 44 : 50;

    ball.style.left = `${ballX}%`;
    ball.style.bottom = match.possession === "player" ? "65px" : "125px";
  }
}


/* =========================================================
   21. AFFICHAGE DU HUD
========================================================= */

function renderHud() {
  const hud = document.getElementById("hud");

  if (!hud) return;

  const player = getPlayer();

  if (!player) {
    hud.textContent = "Aucune carrière";
    return;
  }

  hud.textContent =
    `${player.name} • GEN ${getOverall(player.stats)} • ⚡ ${player.energy}%`;
}


/* =========================================================
   22. ACCUEIL
========================================================= */

function renderHome() {
  const button = document.getElementById("btn-continue");

  if (!button) return;

  button.disabled = !getPlayer();
  button.style.opacity = getPlayer() ? "1" : ".45";
}


/* =========================================================
   23. CARTE DU JOUEUR
========================================================= */

function renderHub() {
  const card = document.getElementById("player-card");

  if (!card || !getPlayer()) return;

  const player = getPlayer();
  const overall = getOverall(player.stats);

  const statsHTML = Object.entries(player.stats)
    .map(([key, value]) => `
      <div style="margin-top:11px">
        <div style="
          display:flex;
          justify-content:space-between;
          font-size:11px;
          color:#b4c1d1;
          margin-bottom:5px;
        ">
          <span>${STAT_LABELS[key]}</span>
          <strong>${value}</strong>
        </div>

        <div style="
          height:6px;
          background:#263952;
          border-radius:10px;
          overflow:hidden;
        ">
          <div style="
            height:100%;
            width:${value}%;
            background:#48df91;
            border-radius:10px;
          "></div>
        </div>
      </div>
    `).join("");

  card.innerHTML = `
    <div style="
      display:flex;
      justify-content:space-between;
      align-items:center;
      gap:10px;
    ">
      <div>
        <span style="font-size:10px;color:#48df91;font-weight:900">
          ${escapeHtml(player.club)}
        </span>
        <h3>${escapeHtml(player.name)}</h3>
        <p>${POSITIONS[player.position]} • Pied ${escapeHtml(player.foot)}</p>
      </div>

      <div style="text-align:center">
        <strong style="font-size:32px;color:#48df91">${overall}</strong>
        <div style="font-size:9px;color:#b4c1d1">GÉNÉRAL</div>
      </div>
    </div>

    <div style="margin-top:18px">
      <div style="
        display:flex;
        justify-content:space-between;
        font-size:11px;
        margin-bottom:6px;
      ">
        <span>Niveau ${player.level}</span>
        <span>${player.xp} / ${getNextLevelXP()} XP</span>
      </div>

      <div style="height:7px;background:#263952;border-radius:10px;overflow:hidden">
        <div style="
          height:100%;
          width:${getLevelProgress()}%;
          background:#55b8ff;
        "></div>
      </div>
    </div>

    <div style="
      display:grid;
      grid-template-columns:repeat(3,1fr);
      gap:8px;
      margin-top:17px;
      text-align:center;
    ">
      <div><strong>${player.matchesPlayed}</strong><p>Matchs</p></div>
      <div><strong>${player.goals}</strong><p>Buts</p></div>
      <div><strong>${player.wins}</strong><p>Victoires</p></div>
    </div>

    <div style="margin-top:17px">
      <div style="display:flex;justify-content:space-between;font-size:11px">
        <span>Énergie</span>
        <strong>${player.energy}%</strong>
      </div>
      <div style="height:7px;background:#263952;border-radius:10px;margin-top:6px;overflow:hidden">
        <div style="height:100%;width:${player.energy}%;background:#48df91"></div>
      </div>
    </div>

    <div style="margin-top:17px">
      <h4 style="font-size:12px;margin-bottom:12px">ATTRIBUTS</h4>
      ${statsHTML}
    </div>
  `;
}


/* =========================================================
   24. ENTRAÎNEMENT — AFFICHAGE
========================================================= */

function renderTraining() {
  const player = getPlayer();

  if (!player) return;

  const info = document.getElementById("energy-info");

  if (info) {
    info.innerHTML = `
      <div style="display:flex;justify-content:space-between">
        <strong>⚡ Énergie disponible</strong>
        <strong>${player.energy}%</strong>
      </div>

      <div style="
        height:8px;
        margin-top:10px;
        background:#263952;
        border-radius:10px;
        overflow:hidden;
      ">
        <div style="
          width:${player.energy}%;
          height:100%;
          background:#48df91;
        "></div>
      </div>

      <p style="font-size:10px;color:#78899e;margin-top:8px">
        Entraînement : -${CONFIG.TRAINING_COST}% •
        Repos : +${CONFIG.REST_RECOVERY}%
      </p>
    `;
  }

  document.querySelectorAll("[data-train]").forEach(button => {
    const stat = button.dataset.train;

    button.disabled =
      player.energy < CONFIG.TRAINING_COST ||
      !Object.hasOwn(DEFAULT_STATS(), stat) ||
      player.stats[stat] >= CONFIG.MAX_STAT;
  });

  const restButton = document.getElementById("btn-rest");

  if (restButton) {
    restButton.disabled = player.energy >= CONFIG.MAX_ENERGY;
  }
}


/* =========================================================
   25. HISTORIQUE ET CARRIÈRE
========================================================= */

function renderCareer() {
  const statistics = document.getElementById("career-statistics");
  const history = document.getElementById("career-history");

  const player = getPlayer();

  if (!player) return;

  if (statistics) {
    statistics.innerHTML = `
      <h3 style="margin-bottom:13px">BILAN DE CARRIÈRE</h3>

      <div style="
        display:grid;
        grid-template-columns:repeat(2,1fr);
        gap:13px;
      ">
        ${[
          ["Matchs joués", player.matchesPlayed],
          ["Victoires", player.wins],
          ["Nuls", player.draws],
          ["Défaites", player.losses],
          ["Buts", player.goals],
          ["Passes", player.passes],
          ["Dribbles réussis", player.successfulDribbles],
          ["Entraînements", state.totalTraining]
        ].map(([label, value]) => `
          <div style="padding:10px;background:#0b1523;border-radius:10px">
            <strong style="font-size:20px;color:#48df91">${value}</strong>
            <p style="font-size:10px;color:#b4c1d1">${label}</p>
          </div>
        `).join("")}
      </div>
    `;
  }

  if (history) {
    history.innerHTML = `
      <h3 style="margin-bottom:13px">HISTORIQUE DES MATCHS</h3>

      ${state.history.length
        ? state.history.map(item => `
          <div style="
            display:flex;
            justify-content:space-between;
            align-items:center;
            gap:8px;
            padding:12px 0;
            border-bottom:1px solid rgba(255,255,255,.07);
          ">
            <div>
              <strong style="font-size:13px">${item.result}</strong>
              <p style="font-size:10px;color:#78899e">
                ${formatDate(item.date)}
              </p>
            </div>

            <div style="text-align:right">
              <strong style="font-size:18px">${escapeHtml(item.score)}</strong>
              <p style="font-size:10px;color:#48df91">+${item.xp} XP</p>
            </div>
          </div>
        `).join("")
        : `<p style="font-size:12px;color:#78899e">Aucun match joué pour le moment.</p>`
      }
    `;
  }
}


/* =========================================================
   26. RENDU GLOBAL
========================================================= */

function render() {
  renderHud();
  renderHome();
  renderHub();
  renderTraining();
  renderCareer();
  renderMatch();
}


/* =========================================================
   27. RÉINITIALISATION
========================================================= */

function resetCareer() {
  if (!getPlayer()) return;

  const confirmed = confirm(
    "Attention : cette action supprimera définitivement ta carrière sauvegardée. Continuer ?"
  );

  if (!confirmed) return;

  localStorage.removeItem(STORAGE_KEY);

  state = DEFAULT_STATE();
  match = null;

  showScreen("home-screen");

  notify("Carrière réinitialisée.");
}


/* =========================================================
   28. ÉVÉNEMENTS — NAVIGATION ET ACTIONS
========================================================= */

document.addEventListener("click", event => {
  const button = event.target.closest("button");

  if (!button) return;

  if (button.disabled) return;

  if (button.dataset.go) {
    event.preventDefault();
    showScreen(button.dataset.go);
    return;
  }

  if (button.dataset.train) {
    train(button.dataset.train);
    return;
  }

  if (button.dataset.action) {
    switch (button.dataset.action) {
      case "pass":
        playPass();
        break;

      case "dribble":
        playDribble();
        break;

      case "shoot":
        playShoot();
        break;
    }

    return;
  }
});


/* =========================================================
   29. BOUTONS PRINCIPAUX
========================================================= */

document.getElementById("btn-new-career")
  ?.addEventListener("click", () => {
    showScreen("create-screen");
  });

document.getElementById("btn-continue")
  ?.addEventListener("click", () => {
    if (!getPlayer()) {
      notify("Aucune carrière à continuer.");
      return;
    }

    showScreen("hub-screen");
  });

document.getElementById("btn-rest")
  ?.addEventListener("click", restPlayer);

document.getElementById("btn-reset-save")
  ?.addEventListener("click", resetCareer);


/* =========================================================
   30. FORMULAIRE DE CRÉATION
========================================================= */

document.getElementById("create-form")
  ?.addEventListener("submit", event => {
    event.preventDefault();

    const name = document.getElementById("player-name")?.value;
    const position = document.getElementById("player-position")?.value;
    const foot = document.getElementById("player-foot")?.value || "Droit";

    createPlayer({
      name,
      position,
      foot
    });
  });


/* =========================================================
   31. DÉMARRAGE DU JEU
========================================================= */

function bootGame() {
  render();

  if (getPlayer()) {
    showScreen("hub-screen");
  } else {
    showScreen("home-screen");
  }

  console.log("⚽ FOOTBALL LIFE — Career Engine loaded.");
}

bootGame();
