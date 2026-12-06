
/* =========================================================
   FOOTBALL LIFE — CAREER ENGINE V3
   Simulation de carrière de footballeur
   Sauvegarde • Matchs • Clubs • Transferts • Saison
========================================================= */

const STORAGE_KEY = "football_life_save_v2";
const SAVE_VERSION = 3;

const STAT_NAMES = {
  pace: "Vitesse",
  shooting: "Tir",
  passing: "Passe",
  dribbling: "Dribble",
  defending: "Défense",
  physical: "Physique"
};

const DAYS = [
  ["monday", "Lundi"],
  ["tuesday", "Mardi"],
  ["wednesday", "Mercredi"],
  ["thursday", "Jeudi"],
  ["friday", "Vendredi"],
  ["saturday", "Samedi"]
];

const CLUBS = [
  { name: "FC Nord", level: 48, salary: 100 },
  { name: "AS Littoral", level: 53, salary: 160 },
  { name: "RC Frontière", level: 58, salary: 230 },
  { name: "Olympique Métropole", level: 64, salary: 350 },
  { name: "Sporting Alpes", level: 70, salary: 500 },
  { name: "Atlético Horizon", level: 76, salary: 750 },
  { name: "Royal United", level: 82, salary: 1100 },
  { name: "FC Imperial", level: 88, salary: 1600 }
];

const OPPONENTS = [
  { name: "FC Nord", level: 52 },
  { name: "AS Littoral", level: 56 },
  { name: "RC Frontière", level: 60 },
  { name: "Olympique Métropole", level: 65 },
  { name: "Sporting Alpes", level: 70 },
  { name: "Atlético Horizon", level: 75 },
  { name: "Royal United", level: 80 },
  { name: "FC Imperial", level: 85 },
  { name: "Union Centrale", level: 72 },
  { name: "Étoile du Sud", level: 68 }
];

const DEFAULT_PLAYER = () => ({
  name: "Joueur",
  position: "ATT",
  foot: "Droit",
  club: "FC Espoir",

  age: 18,
  number: 9,
  status: "Remplaçant",
  contractYears: 2,

  level: 1,
  xp: 0,
  points: 0,

  energy: 100,
  fitness: 100,
  morale: 85,
  confidence: 60,
  fatigue: 0,
  discipline: 75,
  popularity: 0,

  followers: 25,
  posts: 0,

  money: 500,
  salary: 120,
  marketValue: 5000,

  stats: {
    pace: 50,
    shooting: 50,
    passing: 50,
    dribbling: 50,
    defending: 50,
    physical: 50
  },

  matchesPlayed: 0,
  goals: 0,
  assists: 0,
  wins: 0,
  losses: 0,
  draws: 0,

  cleanSheets: 0,
  yellowCards: 0,
  redCards: 0,
  manOfTheMatch: 0,

  totalMatchRating: 0,
  bestMatchRating: 0,

  week: 1,
  season: 1,

  history: [],
  postsHistory: [],
  trophies: [],
  awards: [],
  offers: [],

  objectives: {
    training: 0,
    matches: 0,
    goals: 0,
    claimed: false
  },

  seasonStats: {
    matches: 0,
    goals: 0,
    assists: 0,
    wins: 0
  },

  league: {
    played: 0,
    wins: 0,
    draws: 0,
    losses: 0,
    points: 0,
    goalsFor: 0,
    goalsAgainst: 0
  }
});

const ACTIVITIES = {
  rest: {
    name: "Repos",
    energy: 30,
    fitness: 8,
    morale: 4,
    fatigue: -25
  },
  pace: {
    name: "Vitesse",
    energy: -16,
    fitness: 2,
    morale: 1,
    fatigue: 12,
    stat: "pace"
  },
  shooting: {
    name: "Tir",
    energy: -15,
    fitness: 1,
    morale: 2,
    fatigue: 11,
    stat: "shooting"
  },
  passing: {
    name: "Passe",
    energy: -13,
    fitness: 1,
    morale: 1,
    fatigue: 9,
    stat: "passing"
  },
  dribbling: {
    name: "Dribble",
    energy: -15,
    fitness: 1,
    morale: 2,
    fatigue: 11,
    stat: "dribbling"
  },
  physical: {
    name: "Physique",
    energy: -20,
    fitness: 5,
    morale: 0,
    fatigue: 18,
    stat: "physical"
  },
  defending: {
    name: "Défense",
    energy: -15,
    fitness: 1,
    morale: 1,
    fatigue: 11,
    stat: "defending"
  },
  light: {
    name: "Entraînement léger",
    energy: -8,
    fitness: 3,
    morale: 2,
    fatigue: 3
  },
  social: {
    name: "Réseaux sociaux",
    energy: -2,
    fitness: 0,
    morale: 3,
    fatigue: 0
  },
  friends: {
    name: "Voir des amis",
    energy: -5,
    fitness: 0,
    morale: 12,
    fatigue: 0,
    money: -15
  },
  party: {
    name: "Sortie",
    energy: -15,
    fitness: -3,
    morale: 12,
    fatigue: 10,
    money: -50
  }
};

const MATCH_SITUATIONS = [
  {
    description: "Tu reçois le ballon dans l'axe. Un défenseur arrive rapidement.",
    choices: [
      { label: "Passe à droite", action: "pass", difficulty: 25 },
      { label: "Tenter un dribble", action: "dribble", difficulty: 45 },
      { label: "Protéger le ballon", action: "protect", difficulty: 18 }
    ]
  },
  {
    description: "Tu approches de la surface. Ton coéquipier est démarqué.",
    choices: [
      { label: "Passe en profondeur", action: "pass", difficulty: 32 },
      { label: "Frapper au but", action: "shoot", difficulty: 52 },
      { label: "Conserver le ballon", action: "protect", difficulty: 20 }
    ]
  },
  {
    description: "Un adversaire te presse. Tu dois réagir rapidement.",
    choices: [
      { label: "Dribbler l'adversaire", action: "dribble", difficulty: 43 },
      { label: "Passe rapide", action: "pass", difficulty: 25 },
      { label: "Dégager le ballon", action: "clear", difficulty: 15 }
    ]
  },
  {
    description: "Tu récupères le ballon et tu as de l'espace devant toi.",
    choices: [
      { label: "Accélérer vers le but", action: "dribble", difficulty: 35 },
      { label: "Passe longue", action: "pass", difficulty: 38 },
      { label: "Frappe lointaine", action: "shoot", difficulty: 58 }
    ]
  },
  {
    description: "Tu es dans la surface. Le gardien est devant toi.",
    choices: [
      { label: "Frappe puissante", action: "shoot", difficulty: 48 },
      { label: "Frappe placée", action: "shoot", difficulty: 38 },
      { label: "Décaler un coéquipier", action: "pass", difficulty: 28 }
    ]
  },
  {
    description: "Tu récupères le ballon au milieu du terrain.",
    choices: [
      { label: "Passe vers l'avant", action: "pass", difficulty: 24 },
      { label: "Percée individuelle", action: "dribble", difficulty: 42 },
      { label: "Conserver le ballon", action: "protect", difficulty: 16 }
    ]
  }
];

/* =========================================================
   ÉTAT DU JEU ET SAUVEGARDE
========================================================= */

function createDefaultWeekPlan() {
  return {
    monday: "rest",
    tuesday: "physical",
    wednesday: "shooting",
    thursday: "passing",
    friday: "dribbling",
    saturday: "light"
  };
}

function clamp(value, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Number(value) || 0));
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function getDefaultPlan() {
  return createDefaultWeekPlan();
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        player: null,
        weekPlan: getDefaultPlan(),
        weekValidated: false,
        activeMatch: null
      };
    }

    const parsed = JSON.parse(raw);

    if (!parsed || !parsed.player) {
      return {
        player: null,
        weekPlan: getDefaultPlan(),
        weekValidated: false,
        activeMatch: null
      };
    }

    const defaults = DEFAULT_PLAYER();
    const old = parsed.player;

    const player = {
      ...defaults,
      ...old,

      stats: {
        ...defaults.stats,
        ...(old.stats || {})
      },

      objectives: {
        ...defaults.objectives,
        ...(old.objectives || {})
      },

      seasonStats: {
        ...defaults.seasonStats,
        ...(old.seasonStats || {})
      },

      league: {
        ...defaults.league,
        ...(old.league || {})
      },

      history: Array.isArray(old.history) ? old.history : [],
      postsHistory: Array.isArray(old.postsHistory) ? old.postsHistory : [],
      trophies: Array.isArray(old.trophies) ? old.trophies : [],
      awards: Array.isArray(old.awards) ? old.awards : [],
      offers: Array.isArray(old.offers) ? old.offers : []
    };

    return {
      player,
      weekPlan: {
        ...getDefaultPlan(),
        ...(parsed.weekPlan || {})
      },
      weekValidated: Boolean(parsed.weekValidated),
      activeMatch: parsed.activeMatch || null
    };
  } catch (error) {
    console.error("Erreur de chargement :", error);
    return {
      player: null,
      weekPlan: getDefaultPlan(),
      weekValidated: false,
      activeMatch: null
    };
  }
}

let state = loadState();
let match = state.activeMatch;
let currentWeekPlan = state.weekPlan;
let weekValidated = state.weekValidated;
let lastMessage = "";

function saveState() {
  try {
    state.weekPlan = currentWeekPlan;
    state.weekValidated = weekValidated;
    state.activeMatch = match;

    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.warn("Sauvegarde impossible :", error);
    notify("Impossible de sauvegarder. Vérifie l'espace disponible.");
  }
}

/* =========================================================
   OUTILS D'AFFICHAGE
========================================================= */

function setText(id, value) {
  const element = document.getElementById(id);
  if (element) element.textContent = value;
}

function setHTML(id, value) {
  const element = document.getElementById(id);
  if (element) element.innerHTML = value;
}

function notify(message) {
  lastMessage = message;

  const target = document.getElementById("life-consequences");
  if (target) target.textContent = message;

  let toast = document.getElementById("fl-toast");

  if (!toast) {
    toast = document.createElement("div");
    toast.id = "fl-toast";

    toast.style.cssText = `
      position:fixed;
      bottom:calc(18px + env(safe-area-inset-bottom));
      left:50%;
      transform:translateX(-50%);
      width:max-content;
      max-width:90%;
      padding:13px 18px;
      border-radius:13px;
      background:#142335;
      color:#f8fafc;
      border:1px solid #42e58c;
      font-size:.88rem;
      font-weight:650;
      z-index:9999;
      box-shadow:0 10px 35px #0008;
      text-align:center;
    `;

    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.style.display = "block";

  clearTimeout(notify.timer);

  notify.timer = setTimeout(() => {
    toast.style.display = "none";
  }, 3000);
}

function showScreen(screenId) {
  const target = document.getElementById(screenId);
  if (!target) return;

  if (!state.player && screenId !== "home-screen" && screenId !== "create-screen") {
    notify("Commence une carrière avant de continuer.");
    return;
  }

  document.querySelectorAll(".screen").forEach(screen => {
    screen.classList.toggle("active", screen.id === screenId);
  });

  render();

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

/* =========================================================
   CALCULS DU JOUEUR
========================================================= */

function getOverall(stats) {
  const p = state.player;
  if (!p) return 50;

  const weights = {
    ATT: {
      pace: 0.20,
      shooting: 0.25,
      passing: 0.10,
      dribbling: 0.20,
      defending: 0.05,
      physical: 0.20
    },
    MIL: {
      pace: 0.12,
      shooting: 0.12,
      passing: 0.25,
      dribbling: 0.20,
      defending: 0.13,
      physical: 0.18
    },
    DEF: {
      pace: 0.12,
      shooting: 0.04,
      passing: 0.14,
      dribbling: 0.08,
      defending: 0.36,
      physical: 0.26
    }
  };

  const profile = weights[p.position] || weights.ATT;

  return Math.round(
    Object.entries(profile).reduce((total, [key, weight]) => {
      return total + (Number(stats[key]) || 0) * weight;
    }, 0)
  );
}

function getXPRequired() {
  if (!state.player) return 100;
  return 100 + (state.player.level - 1) * 30;
}

function addXP(amount) {
  const p = state.player;
  if (!p) return;

  p.xp += Math.max(0, amount);

  let levels = 0;

  while (p.xp >= getXPRequired() && p.level < 100) {
    p.xp -= getXPRequired();
    p.level += 1;
    p.points += 3;
    levels++;
  }

  if (levels > 0) {
    p.morale = clamp(p.morale + 5);
    notify(`Niveau ${p.level} atteint ! +${levels * 3} points d'amélioration.`);
  }
}

function updateMarketValue() {
  const p = state.player;
  if (!p) return;

  const overall = getOverall(p.stats);

  p.marketValue = Math.round(
    1000 +
    overall * overall * 3 +
    p.level * 500 +
    p.goals * 100 +
    p.assists * 70
  );
}

/* =========================================================
   ADVERSAIRES ET SAISON
========================================================= */

function getCurrentOpponent() {
  const p = state.player;
  if (!p) return OPPONENTS[0];

  const index = (p.week - 1) % OPPONENTS.length;
  const base = OPPONENTS[index];

  const bonus =
    (p.season - 1) * 3 +
    Math.floor((p.week - 1) / 4);

  return {
    name: base.name,
    level: Math.min(95, base.level + bonus)
  };
}

function getSeasonName() {
  const p = state.player;
  const start = 2026 + (p.season - 1);
  return `${start}/${start + 1}`;
}

/* =========================================================
   OBJECTIFS HEBDOMADAIRES
========================================================= */

function checkWeeklyObjectives() {
  const p = state.player;
  if (!p || p.objectives.claimed) return;

  if (p.objectives.training >= 3 && p.objectives.matches >= 1) {
    p.objectives.claimed = true;
    p.money += 150;
    p.points += 1;

    addXP(25);

    p.history.push(
      `Objectif hebdomadaire terminé : +150 €, +1 point et +25 XP.`
    );

    notify("Objectifs terminés ! Récompenses récupérées.");
  }
}

/* =========================================================
   INTERFACE : ACCUEIL ET TABLEAU DE BORD
========================================================= */

function renderHud() {
  const p = state.player;

  if (!p) {
    setText("hud", "Aucune carrière");
    return;
  }

  setText(
    "hud",
    `${p.name} • S${p.season}J${p.week} • GEN ${getOverall(p.stats)}`
  );
}

function renderHome() {
  const button = document.getElementById("btn-continue");
  if (button) button.disabled = !state.player;
}

function renderHub() {
  const p = state.player;
  if (!p) return;

  const opponent = getCurrentOpponent();

  setHTML("player-card", `
    <div>
      <span class="badge">${escapeHtml(p.status)}</span>
      <h2>${escapeHtml(p.name)}</h2>
      <p>${escapeHtml(p.club)} • ${escapeHtml(p.position)} • ${p.age} ans</p>

      <div class="status-grid">
        <div><span>GEN</span><strong>${getOverall(p.stats)}</strong></div>
        <div><span>Niveau</span><strong>${p.level}</strong></div>
        <div><span>Énergie</span><strong>${p.energy}%</strong></div>
        <div><span>Forme</span><strong>${p.fitness}%</strong></div>
      </div>

      <p>⚽ ${p.matchesPlayed} matchs • ${p.goals} buts • ${p.assists} passes D</p>
      <p>💰 ${p.money.toLocaleString("fr-FR")} € • Salaire : ${p.salary} €/semaine</p>
      <p>📅 Saison ${getSeasonName()} • Journée ${p.week}/10</p>
      <p>Prochain adversaire : <strong>${escapeHtml(opponent.name)}</strong></p>
    </div>
  `);

  setText("dashboard-level", p.level);
  setText("dashboard-overall", getOverall(p.stats));
  setText("dashboard-energy", `${p.energy}%`);
  setText("dashboard-money", `${p.money.toLocaleString("fr-FR")} €`);
}

/* =========================================================
   ENTRAÎNEMENT
========================================================= */

function renderTraining() {
  const p = state.player;
  if (!p) return;

  setText(
    "energy-info",
    `Énergie : ${p.energy}% • Forme : ${p.fitness}% • Fatigue : ${p.fatigue}% • Moral : ${p.morale}%`
  );

  document.querySelectorAll("[data-train]").forEach(button => {
    const activity = ACTIVITIES[button.dataset.train];

    button.disabled = !activity ||
      p.energy < Math.abs(activity.energy) ||
      p.stats[button.dataset.train] >= 99;
  });

  const restButton = document.getElementById("btn-rest");
  if (restButton) restButton.disabled = p.energy >= 100 && p.fatigue <= 0;
}

function performActivity(key, options = {}) {
  const p = state.player;
  const activity = ACTIVITIES[key];

  if (!p || !activity) return false;

  if (activity.energy < 0 && p.energy < Math.abs(activity.energy)) {
    if (!options.silent) notify("Pas assez d'énergie pour cette activité.");
    return false;
  }

  if (activity.money < 0 && p.money < Math.abs(activity.money)) {
    if (!options.silent) notify("Tu n'as pas assez d'argent.");
    return false;
  }

  p.energy = clamp(p.energy + activity.energy);
  p.fitness = clamp(p.fitness + activity.fitness);
  p.morale = clamp(p.morale + activity.morale);
  p.fatigue = clamp(p.fatigue + activity.fatigue);
  p.money = Math.max(0, p.money + (activity.money || 0));

  let message = `${activity.name} effectué.`;

  if (activity.stat) {
    const stat = activity.stat;

    p.objectives.training++;
    addXP(10);

    const chance = clamp(
      60 + (p.fitness - 50) * 0.2 - p.fatigue * 0.3,
      15,
      85
    );

    if (p.stats[stat] < 99 && Math.random() * 100 < chance) {
      p.stats[stat]++;
      message = `${activity.name} réussi : +1 ${STAT_NAMES[stat]} et +10 XP.`;
    } else {
      message = `${activity.name} terminé : +10 XP.`;
    }

    if (p.fatigue > 75) {
      message += " Tu es très fatigué.";
    }
  }

  if (key === "rest") {
    message = "Repos effectué. Tu récupères de l'énergie.";
  }

  if (key === "friends") {
    p.confidence = clamp(p.confidence + 3);
    message = "Moment entre amis. Ton moral augmente.";
  }

  if (key === "party") {
    p.discipline = clamp(p.discipline - 4);
    message = "Sortie terminée. Pense à récupérer avant le match.";
  }

  checkWeeklyObjectives();
  updateMarketValue();
  saveState();
  render();

  if (!options.silent) notify(message);

  return true;
}

/* =========================================================
   PROGRAMME HEBDOMADAIRE
========================================================= */

function buildWeekDaysUI() {
  const container = document.getElementById("week-days");
  if (!container || container.dataset.built === "true") return;

  container.dataset.built = "true";

  container.innerHTML = DAYS.map(([key, label]) => `
    <label>
      ${label}
      <select data-day="${key}">
        ${Object.entries(ACTIVITIES).map(([activityKey, activity]) => `
          <option value="${activityKey}">
            ${escapeHtml(activity.name)}
          </option>
        `).join("")}
      </select>
    </label>
  `).join("");

  container.querySelectorAll("[data-day]").forEach(select => {
    select.addEventListener("change", () => {
      currentWeekPlan[select.dataset.day] = select.value;
      saveState();
    });
  });
}

function renderWeek() {
  const p = state.player;
  if (!p) return;

  buildWeekDaysUI();

  const opponent = getCurrentOpponent();

  setText("week-number", p.week);
  setText(
    "next-match",
    `Prochain match : ${opponent.name} • GEN ${opponent.level} • Dimanche`
  );

  DAYS.forEach(([key]) => {
    const select = document.querySelector(`[data-day="${key}"]`);
    if (select) {
      select.value = currentWeekPlan[key] || "rest";
      select.disabled = weekValidated;
    }
  });

  const button = document.getElementById("btn-confirm-week");

  if (button) {
    button.disabled = weekValidated;
    button.textContent = weekValidated
      ? "SEMAINE VALIDÉE"
      : "VALIDER MA SEMAINE";
  }
}

function validateWeek() {
  const p = state.player;
  if (!p || weekValidated) return;

  DAYS.forEach(([key]) => {
    const select = document.querySelector(`[data-day="${key}"]`);
    if (select) currentWeekPlan[key] = select.value;
  });

  let trainingCount = 0;

  DAYS.forEach(([key]) => {
    const activity = currentWeekPlan[key] || "rest";

    if (ACTIVITIES[activity]?.stat) trainingCount++;

    if (!performActivity(activity, { silent: true })) {
      performActivity("rest", { silent: true });
    }
  });

  p.money += p.salary;

  if (trainingCount >= 5) {
    p.fatigue = clamp(p.fatigue + 8);
    p.morale = clamp(p.morale - 3);
  }

  if (trainingCount === 0) {
    p.discipline = clamp(p.discipline - 4);
  }

  weekValidated = true;

  saveState();
  render();

  notify(`Semaine validée ! Salaire reçu : +${p.salary} €.`);
}

/* =========================================================
   VIE SOCIALE ET RÉSEAUX
========================================================= */

function renderLife() {
  const p = state.player;
  if (!p) return;

  setHTML("life-profile", `
    <h3>${escapeHtml(p.name)}</h3>
    <p>${escapeHtml(p.club)}</p>
    <p>Énergie : ${p.energy}% • Forme : ${p.fitness}%</p>
    <p>Moral : ${p.morale}% • Confiance : ${p.confidence}%</p>
    <p>Fatigue : ${p.fatigue}% • Discipline : ${p.discipline}%</p>
    <p>Argent : ${p.money} €</p>
    <p>Salaire : ${p.salary} €/semaine</p>
  `);

  setText("social-player-name", p.name);
  setText("social-followers", p.followers.toLocaleString("fr-FR"));
  setText("social-popularity", p.popularity);
  setText("social-posts", p.posts);

  setHTML(
    "social-feed",
    p.postsHistory.slice(-10).reverse().map(post => `
      <article class="box">
        <strong>${escapeHtml(p.name)}</strong>
        <p>${escapeHtml(post.message)}</p>
        <small>${post.likes} J'aime • ${escapeHtml(post.date)}</small>
      </article>
    `).join("") || "<p>Aucune publication pour le moment.</p>"
  );
}

function publishPost(type) {
  const p = state.player;
  if (!p) return;

  const messages = {
    training: "Nouvelle séance d'entraînement. On continue de travailler ! 💪",
    match: "Prêt pour le prochain match ! ⚽",
    victory: "Victoire de l'équipe ! Quelle performance ! 🏆",
    personal: "Un moment de détente en dehors du terrain. 📸"
  };

  const message = messages[type];
  if (!message) return;

  const likes = randomInt(10, 70) + Math.floor(p.followers * 0.04);

  p.posts++;
  p.followers += Math.max(2, Math.floor(likes * 0.25));
  p.popularity = clamp(p.popularity + 2);
  p.morale = clamp(p.morale + 1);

  p.postsHistory.push({
    message,
    likes,
    date: `Saison ${p.season} • Semaine ${p.week}`
  });

  addXP(6);
  saveState();
  render();

  notify(`Publication réussie ! +${likes} J'aime.`);
}

/* =========================================================
   PROGRESSION ET STATISTIQUES
========================================================= */

function renderCareer() {
  const p = state.player;
  if (!p) return;

  setText("season-name", getSeasonName());
  setText("season-round", p.matchesPlayed + 1);
  setText("player-level", p.level);
  setText("player-xp", `${p.xp}/${getXPRequired()}`);
  setText("player-overall", getOverall(p.stats));
  setText("available-points", p.points);

  const percentage = clamp(p.xp / getXPRequired() * 100);

  setHTML("career-progress", `
    <h3>Niveau ${p.level}</h3>
    <p>${p.xp} / ${getXPRequired()} XP</p>
    <progress value="${percentage}" max="100"></progress>
    <p>Prochain niveau : +3 points d'amélioration.</p>
  `);

  const winRate = p.matchesPlayed
    ? Math.round(p.wins / p.matchesPlayed * 100)
    : 0;

  setHTML("career-statistics", `
    <h3>Statistiques générales</h3>
    <p>Club : <strong>${escapeHtml(p.club)}</strong></p>
    <p>Matchs : <strong>${p.matchesPlayed}</strong></p>
    <p>Buts : <strong>${p.goals}</strong></p>
    <p>Passes décisives : <strong>${p.assists}</strong></p>
    <p>Victoires : ${p.wins} • Nuls : ${p.draws} • Défaites : ${p.losses}</p>
    <p>Pourcentage de victoires : ${winRate}%</p>
    <p>Note moyenne : ${p.matchesPlayed ? (p.totalMatchRating / p.matchesPlayed).toFixed(1) : "0.0"}/10</p>
    <p>Meilleure note : ${p.bestMatchRating.toFixed(1)}/10</p>
    <p>Homme du match : ${p.manOfTheMatch}</p>
  `);

  const status = [
    ["Énergie", p.energy],
    ["Forme", p.fitness],
    ["Moral", p.morale],
    ["Fatigue", p.fatigue],
    ["Confiance", p.confidence],
    ["Discipline", p.discipline]
  ];

  setHTML("week-status", status.map(([label, value]) => `
    <div>
      <span>${label}</span>
      <strong>${value}%</strong>
    </div>
  `).join(""));

  Object.keys(STAT_NAMES).forEach(key => {
    setText(`upgrade-${key}`, p.stats[key]);
  });

  document.querySelectorAll("[data-upgrade]").forEach(button => {
    const key = button.dataset.upgrade;
    button.disabled = p.points <= 0 || p.stats[key] >= 99;
  });

  setHTML(
    "career-history-detail",
    p.history.slice(-15).reverse().map(item => `
      <p>${escapeHtml(item)}</p>
    `).join("") || "<p>Aucun événement enregistré.</p>"
  );
}

function upgradeStat(stat) {
  const p = state.player;

  if (!p || !STAT_NAMES[stat]) return;

  if (p.points <= 0) {
    notify("Tu n'as pas de points disponibles.");
    return;
  }

  if (p.stats[stat] >= 99) {
    notify("Cette compétence a atteint son maximum.");
    return;
  }

  p.stats[stat]++;
  p.points--;

  updateMarketValue();
  saveState();
  render();

  notify(`${STAT_NAMES[stat]} amélioré à ${p.stats[stat]} !`);
}

/* =========================================================
   MATCH : INITIALISATION
========================================================= */

function appendLog(message) {
  const log = document.getElementById("match-log");
  if (!log) return;

  const line = document.createElement("div");
  line.textContent = message;
  log.appendChild(line);
  log.scrollTop = log.scrollHeight;
}

function initMatch() {
  const p = state.player;
  if (!p) return;

  if (match && !match.finished) {
    notify("Un match est déjà en cours.");
    return;
  }

  if (!weekValidated) {
    validateWeek();
  }

  const opponent = getCurrentOpponent();

  match = {
    opponent,
    minute: 0,
    playerGoals: 0,
    opponentGoals: 0,
    finished: false,
    actions: 0,
    assists: 0,
    matchXP: 0,
    pendingAssist: false,
    shots: 0,
    shotsOnTarget: 0,
    successfulActions: 0,
    rating: 6
  };

  setHTML("match-log", "");

  appendLog(`Coup d'envoi contre ${opponent.name} !`);
  appendLog(`Ton équipe : ${getOverall(p.stats)} GEN • Adversaire : ${opponent.level} GEN.`);

  setText("match-opponent", opponent.name);
  setText("match-venue", `Championnat • Saison ${getSeasonName()}`);

  saveState();
  nextSituation();
  renderMatch();
}

/* =========================================================
   MATCH : ACTIONS ET SITUATIONS
========================================================= */

function nextSituation() {
  if (!match || match.finished) return;

  const situation = MATCH_SITUATIONS[
    randomInt(0, MATCH_SITUATIONS.length - 1)
  ];

  setText("situation-description", situation.description);

  const container = document.getElementById("match-choices");
  if (!container) return;

  container.innerHTML = "";

  situation.choices.forEach(choice => {
    const button = document.createElement("button");

    button.type = "button";
    button.className = "btn primary";
    button.textContent = choice.label;

    button.addEventListener("click", () => handleSituation(choice));

    container.appendChild(button);
  });
}

function getActionStat(action, p) {
  switch (action) {
    case "pass":
      return p.stats.passing;

    case "dribble":
      return (p.stats.dribbling + p.stats.pace) / 2;

    case "shoot":
      return p.stats.shooting;

    case "protect":
      return (p.stats.physical + p.stats.passing) / 2;

    case "clear":
      return p.stats.defending;

    default:
      return 50;
  }
}

function handleSituation(choice) {
  if (!match || match.finished || !state.player) return;

  const p = state.player;

  if (p.energy < 3) {
    appendLog("Tu n'as plus assez d'énergie pour continuer.");
    finishMatch();
    return;
  }

  const stat = getActionStat(choice.action, p);

  const opponentDifference =
    (match.opponent.level - getOverall(p.stats)) * 0.35;

  const fatiguePenalty = p.fatigue * 0.17;
  const energyPenalty = (100 - p.energy) * 0.12;
  const confidenceBonus = (p.confidence - 50) * 0.08;
  const moraleBonus = (p.morale - 50) * 0.06;

  const chance = clamp(
    76 +
    (stat - 50) * 0.65 -
    choice.difficulty -
    opponentDifference -
    fatiguePenalty -
    energyPenalty +
    confidenceBonus +
    moraleBonus,
    8,
    92
  );

  const success = Math.random() * 100 < chance;

  match.minute = Math.min(90, match.minute + randomInt(8, 14));
  match.actions++;
  p.energy = clamp(p.energy - randomInt(4, 7));

  if (success) {
    match.successfulActions++;
    match.matchXP += 12;

    p.confidence = clamp(p.confidence + 1);

    if (choice.action === "shoot") {
      match.shots++;

      const goalChance = clamp(
        25 +
        (p.stats.shooting - 50) * 1.1 +
        (p.confidence - 50) * 0.15 -
        opponentDifference * 0.3,
        12,
        78
      );

      if (Math.random() * 100 < goalChance) {
        match.playerGoals++;
        p.goals++;

        if (match.pendingAssist) {
          match.assists++;
          match.pendingAssist = false;
          appendLog(`${match.minute}' BUT ! Passe décisive de ton coéquipier.`);
        } else {
          appendLog(`${match.minute}' BUUUT de ${p.name} !`);
        }

        p.confidence = clamp(p.confidence + 5);
        p.morale = clamp(p.morale + 4);
        match.matchXP += 20;
      } else {
        match.shotsOnTarget++;
        appendLog(`${match.minute}' Frappe cadrée ! Le gardien réalise l'arrêt.`);
      }
    } else if (choice.action === "pass") {
      match.pendingAssist = true;
      appendLog(`${match.minute}' Passe réussie. Belle construction !`);
    } else {
      appendLog(`${match.minute}' Action réussie ! Tu conserves le ballon.`);
    }
  } else {
    match.matchXP += 5;
    p.confidence = clamp(p.confidence - 1);

    appendLog(`${match.minute}' Action manquée. L'adversaire récupère le ballon.`);

    const opponentChance = clamp(
      15 + (match.opponent.level - getOverall(p.stats)) * 0.65,
      5,
      42
    );

    if (Math.random() * 100 < opponentChance) {
      match.opponentGoals++;
      appendLog(`${match.minute}' But de ${match.opponent.name}.`);
    }
  }

  if (match.minute >= 90) {
    finishMatch();
  } else {
    nextSituation();
  }

  saveState();
  render();
}

/* =========================================================
   MATCH : AFFICHAGE
========================================================= */

function renderMatch() {
  if (!match) return;

  setText(
    "match-score",
    `${match.playerGoals} - ${match.opponentGoals}`
  );

  setText("match-minute", `${match.minute}'`);
  setText("match-opponent", match.opponent.name);

  const controls = document.getElementById("match-controls");
  if (controls) controls.style.display = "none";

  const endButton = document.getElementById("btn-end-match");
  if (endButton) endButton.disabled = match.finished;

  const choices = document.getElementById("match-choices");

  if (match.finished && choices) {
    choices.innerHTML = `
      <div class="box">
        <h3>Match terminé</h3>
        <p>${match.playerGoals} - ${match.opponentGoals}</p>
        <p>Note : ${match.rating.toFixed(1)}/10</p>
      </div>
      <button type="button" class="btn primary" id="btn-match-return">
        Retour au menu
      </button>
    `;

    document.getElementById("btn-match-return")?.addEventListener(
      "click",
      () => showScreen("hub-screen")
    );
  }
}

/* =========================================================
   MATCH : FIN ET RÉSULTATS
========================================================= */

function finishMatch() {
  if (!match || match.finished || !state.player) return;

  const p = state.player;
  const opponent = match.opponent;

  match.finished = true;

  const difference = match.playerGoals - match.opponentGoals;

  let result = "Match nul";
  let reward = 50;
  let rating = 6;

  if (difference > 0) {
    result = "Victoire";
    reward = 100;

    p.wins++;
    p.seasonStats.wins++;

    p.morale = clamp(p.morale + 8);
    p.confidence = clamp(p.confidence + 8);
    p.popularity = clamp(p.popularity + 2);
  } else if (difference < 0) {
    result = "Défaite";
    reward = 20;

    p.losses++;
    p.morale = clamp(p.morale - 5);
    p.confidence = clamp(p.confidence - 4);
  } else {
    p.draws++;
    p.morale = clamp(p.morale + 2);
  }

  rating += match.successfulActions * 0.3;
  rating += match.playerGoals * 0.8;
  rating += match.assists * 0.5;
  rating -= match.actions - match.successfulActions > 0
    ? (match.actions - match.successfulActions) * 0.15
    : 0;

  rating = Math.max(3, Math.min(10, rating));
  rating = Math.round(rating * 10) / 10;

  match.rating = rating;

  if (rating >= 9) {
    p.manOfTheMatch++;
    p.awards.push(`Homme du match — ${getSeasonName()}, journée ${p.week}`);
  }

  p.matchesPlayed++;
  p.seasonStats.matches++;
  p.seasonStats.goals += match.playerGoals;
  p.seasonStats.assists += match.assists;

  p.totalMatchRating += rating;
  p.bestMatchRating = Math.max(p.bestMatchRating, rating);

  p.objectives.matches++;
  p.objectives.goals += match.playerGoals;

  p.league.played++;
  p.league.goalsFor += match.playerGoals;
  p.league.goalsAgainst += match.opponentGoals;

  if (difference > 0) {
    p.league.wins++;
    p.league.points += 3;
  } else if (difference === 0) {
    p.league.draws++;
    p.league.points += 1;
  } else {
    p.league.losses++;
  }

  p.money += reward;

  const earnedXP =
    30 +
    match.matchXP +
    match.playerGoals * 15 +
    match.assists * 10;

  addXP(earnedXP);

  p.energy = clamp(p.energy - 10);
  p.fatigue = clamp(p.fatigue + 12);
  p.fitness = clamp(p.fitness - 4);

  p.history.push(
    `S${p.season} J${p.week} : ${result} ${match.playerGoals}-${match.opponentGoals} contre ${opponent.name} • Note ${rating}/10`
  );

  appendLog(
    `90' FIN DU MATCH : ${result} • Note ${rating}/10 • +${earnedXP} XP • +${reward} €`
  );

  checkWeeklyObjectives();

  notify(`${result} ! Note : ${rating}/10. +${earnedXP} XP.`);

  if (p.week >= 10) {
    finishSeason();
  } else {
    p.week++;
    p.objectives = {
      training: 0,
      matches: 0,
      goals: 0,
      claimed: false
    };
  }

  weekValidated = false;
  currentWeekPlan = createDefaultWeekPlan();

  updateMarketValue();
  generateTransferOffers();

  saveState();
  render();
}

/* =========================================================
   FIN DE SAISON
========================================================= */

function finishSeason() {
  const p = state.player;

  if (!p) return;

  const season = getSeasonName();

  if (p.league.points >= 20) {
    p.trophies.push(`Champion de championnat — ${season}`);
    p.money += 500;
    p.awards.push(`Prime de champion : +500 €`);
    notify("🏆 CHAMPION ! Tu remportes le championnat !");
  } else {
    p.history.push(`Fin de saison ${season}. ${p.league.points} points obtenus.`);
    notify(`Saison terminée : ${p.league.points} points.`);
  }

  if (p.seasonStats.goals >= 10) {
    p.awards.push(`Meilleur buteur — ${season}`);
    p.money += 250;
  }

  if (p.seasonStats.assists >= 7) {
    p.awards.push(`Meilleur passeur — ${season}`);
    p.money += 200;
  }

  p.season++;
  p.week = 1;

  p.age++;

  p.seasonStats = {
    matches: 0,
    goals: 0,
    assists: 0,
    wins: 0
  };

  p.league = {
    played: 0,
    wins: 0,
    draws: 0,
    losses: 0,
    points: 0,
    goalsFor: 0,
    goalsAgainst: 0
  };

  p.contractYears = Math.max(0, p.contractYears - 1);

  p.energy = 100;
  p.fitness = clamp(p.fitness + 20);
  p.fatigue = 0;
  p.morale = clamp(p.morale + 10);

  if (p.contractYears <= 0) {
    p.history.push("Ton contrat arrive à expiration.");
    notify("Ton contrat arrive à expiration. Regarde les offres de transfert.");
  }

  p.objectives = {
    training: 0,
    matches: 0,
    goals: 0,
    claimed: false
  };

  if (p.season > 1) {
    p.trophies.push(`Saison terminée — ${season}`);
  }
}

/* =========================================================
   CLUB
========================================================= */

function renderClub() {
  const p = state.player;
  if (!p) return;

  setText("club-name", p.club);
  setText("club-status", p.status);
  setText("club-position", p.position);
  setText("club-number", p.number);

  const screen = document.getElementById("club-screen");
  if (!screen) return;

  let details = document.getElementById("club-extra");

  if (!details) {
    details = document.createElement("div");
    details.id = "club-extra";
    details.className = "box";
    screen.insertBefore(details, screen.querySelector(".actions"));
  }

  details.innerHTML = `
    <h3>Contrat professionnel</h3>
    <p>Durée restante : ${p.contractYears} saison(s)</p>
    <p>Salaire hebdomadaire : ${p.salary} €</p>
    <p>Valeur marchande : ${p.marketValue.toLocaleString("fr-FR")} €</p>
    <p>Confiance : ${p.confidence}%</p>
    <p>Discipline : ${p.discipline}%</p>
    <h3>Performances au club</h3>
    <p>Matchs : ${p.matchesPlayed}</p>
    <p>Buts : ${p.goals}</p>
    <p>Passes décisives : ${p.assists}</p>
  `;
}

/* =========================================================
   TRANSFERTS
========================================================= */

function generateTransferOffers() {
  const p = state.player;
  if (!p) return;

  if (p.week !== 3 && p.week !== 6 && p.week !== 9) return;

  if (p.offers.length > 0) return;

  const overall = getOverall(p.stats);

  const possible = CLUBS.filter(club =>
    club.name !== p.club &&
    club.level <= overall + 15 &&
    club.level >= overall - 15
  );

  const choices = possible.sort(() => Math.random() - 0.5).slice(0, 2);

  p.offers = choices.map(club => ({
    ...club,
    bonus: Math.round(p.marketValue * 0.15),
    salary: Math.max(p.salary, club.salary),
    accepted: false
  }));

  if (p.offers.length > 0) {
    notify("De nouveaux clubs s'intéressent à toi !");
  }
}

function renderTransfers() {
  const p = state.player;
  if (!p) return;

  setText("transfer-current-club", p.club);
  setText("transfer-status", p.contractYears > 0 ? "Sous contrat" : "Contrat expiré");
  setText("transfer-value", `${p.marketValue.toLocaleString("fr-FR")} €`);

  const container = document.getElementById("transfer-offers");
  if (!container) return;

  if (!p.offers.length) {
    container.innerHTML = `
      <p class="sub-info">Aucune offre disponible pour le moment.</p>
      <p>Les clubs peuvent s'intéresser à toi selon tes performances.</p>
    `;
    return;
  }

  container.innerHTML = p.offers.map((offer, index) => `
    <article class="box">
      <h3>${escapeHtml(offer.name)}</h3>
      <p>Niveau du club : ${offer.level}</p>
      <p>Salaire proposé : ${offer.salary} €/semaine</p>
      <p>Prime : ${offer.bonus} €</p>
      <button type="button" class="btn primary" data-accept-transfer="${index}">
        Accepter l'offre
      </button>
    </article>
  `).join("");

  container.querySelectorAll("[data-accept-transfer]").forEach(button => {
    button.addEventListener("click", () => {
      acceptTransfer(Number(button.dataset.acceptTransfer));
    });
  });
}

function acceptTransfer(index) {
  const p = state.player;
  const offer = p?.offers[index];

  if (!p || !offer) return;

  p.club = offer.name;
  p.salary = offer.salary;
  p.money += offer.bonus;
  p.contractYears = 3;
  p.status = "Joueur";
  p.confidence = clamp(p.confidence + 8);
  p.morale = clamp(p.morale + 5);

  p.history.push(`Transfert : arrivée au ${offer.name}.`);

  p.offers = [];

  saveState();
  render();

  notify(`Transfert confirmé ! Bienvenue au ${p.club}.`);
}

/* =========================================================
   PALMARÈS
========================================================= */

function renderTrophies() {
  const p = state.player;
  if (!p) return;

  setText("trophy-count", p.trophies.length);
  setText("award-count", p.awards.length);

  setHTML(
    "trophy-list",
    p.trophies.length
      ? p.trophies.slice().reverse().map(trophy => `
          <div class="upgrade-row">
            <span>🏆 ${escapeHtml(trophy)}</span>
          </div>
        `).join("")
      : "Aucun trophée remporté pour le moment."
  );

  setHTML(
    "award-list",
    p.awards.length
      ? p.awards.slice().reverse().map(award => `
          <div class="upgrade-row">
            <span>⭐ ${escapeHtml(award)}</span>
          </div>
        `).join("")
      : "Aucune récompense pour le moment."
  );
}

/* =========================================================
   AFFICHAGE GLOBAL
========================================================= */

function render() {
  renderHud();
  renderHome();

  if (!state.player) return;

  renderHub();
  renderTraining();
  renderWeek();
  renderLife();
  renderCareer();
  renderMatch();
  renderClub();
  renderTransfers();
  renderTrophies();
}

/* =========================================================
   CRÉATION DE CARRIÈRE
========================================================= */

function createCareer(event) {
  event.preventDefault();

  const p = DEFAULT_PLAYER();

  p.name =
    document.getElementById("player-name")?.value.trim() || "Joueur";

  p.club =
    document.getElementById("player-club")?.value.trim() || "FC Espoir";

  p.position =
    document.getElementById("player-position")?.value || "ATT";

  p.foot =
    document.getElementById("player-foot")?.value || "Droit";

  state.player = p;

  match = null;
  weekValidated = false;
  currentWeekPlan = createDefaultWeekPlan();

  saveState();
  showScreen("hub-screen");

  notify(`Bienvenue dans ta carrière, ${p.name} !`);
}

/* =========================================================
   RÉINITIALISATION
========================================================= */

function resetCareer() {
  if (!confirm("Attention : supprimer définitivement cette carrière ?")) {
    return;
  }

  state = {
    player: null,
    weekPlan: getDefaultPlan(),
    weekValidated: false,
    activeMatch: null
  };

  match = null;
  currentWeekPlan = getDefaultPlan();
  weekValidated = false;
  lastMessage = "";

  saveState();
  showScreen("home-screen");

  notify("Carrière supprimée.");
}

/* =========================================================
   INITIALISATION ET ÉVÉNEMENTS
========================================================= */

function initializeGame() {
  buildWeekDaysUI();

  document.querySelectorAll("[data-go]").forEach(button => {
    button.addEventListener("click", () => {
      const target = button.dataset.go;

      if (target === "match-screen") {
        if (!match || match.finished) {
          initMatch();
        }

        showScreen("match-screen");
        return;
      }

      showScreen(target);
    });
  });

  document.getElementById("btn-new-career")
    ?.addEventListener("click", () => {
      document.getElementById("create-form")?.reset();
      showScreen("create-screen");
    });

  document.getElementById("btn-continue")
    ?.addEventListener("click", () => {
      if (state.player) {
        showScreen("hub-screen");
      }
    });

  document.getElementById("create-form")
    ?.addEventListener("submit", createCareer);

  document.querySelectorAll("[data-train]").forEach(button => {
    button.addEventListener("click", () => {
      performActivity(button.dataset.train);
    });
  });

  document.getElementById("btn-rest")
    ?.addEventListener("click", () => {
      performActivity("rest");
    });

  document.getElementById("btn-confirm-week")
    ?.addEventListener("click", validateWeek);

  document.querySelectorAll("[data-life]").forEach(button => {
    button.addEventListener("click", () => {
      performActivity(button.dataset.life);
    });
  });

  document.querySelectorAll("[data-post]").forEach(button => {
    button.addEventListener("click", () => {
      publishPost(button.dataset.post);
    });
  });

  document.querySelectorAll("[data-upgrade]").forEach(button => {
    button.addEventListener("click", () => {
      upgradeStat(button.dataset.upgrade);
    });
  });

  document.getElementById("btn-end-match")
    ?.addEventListener("click", () => {
      if (match && !match.finished) {
        finishMatch();
        showScreen("match-screen");
      } else {
        showScreen("hub-screen");
      }
    });

  document.getElementById("btn-reset-save")
    ?.addEventListener("click", resetCareer);

  render();

  // Reprendre automatiquement un match non terminé.
  if (match && !match.finished && state.player) {
    notify("Ton match précédent a été récupéré.");
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeGame, { once: true });
} else {
  initializeGame();
}

/* =========================================================
   FIN DU MOTEUR FOOTBALL LIFE V3
========================================================= */
