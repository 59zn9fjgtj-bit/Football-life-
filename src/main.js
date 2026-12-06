const STORAGE_KEY = "football_life_save_v2";

const STAT_NAMES = {
  pace: "Vitesse",
  shooting: "Tir",
  passing: "Passe",
  dribbling: "Dribble",
  defending: "Défense",
  physical: "Physique"
};

const OPPONENTS = [
  { name: "FC Nord", level: 52, style: "équilibré" },
  { name: "AS Littoral", level: 56, style: "offensif" },
  { name: "RC Frontière", level: 60, style: "défensif" },
  { name: "Olympique Métropole", level: 65, style: "pressing" },
  { name: "Sporting Alpes", level: 70, style: "contre-attaque" },
  { name: "Atlético Horizon", level: 75, style: "possession" }
];

const DEFAULT_PLAYER = () => ({
  name: "Joueur",
  position: "ATT",
  foot: "Droit",
  club: "FC Espoir",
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
  week: 1,
  season: 1,
  history: [],
  postsHistory: [],
  objectives: {
    training: 0,
    matches: 0,
    goals: 0,
    claimed: false
  }
});

const DAYS = [
  ["monday", "Lundi"],
  ["tuesday", "Mardi"],
  ["wednesday", "Mercredi"],
  ["thursday", "Jeudi"],
  ["friday", "Vendredi"],
  ["saturday", "Samedi"]
];

const ACTIVITIES = {
  rest: { name: "Repos", energy: 22, fitness: 10, morale: 4, fatigue: -20, money: 0 },
  pace: { name: "Vitesse", energy: -16, fitness: 2, morale: 1, fatigue: 15, stat: "pace", money: 0 },
  shooting: { name: "Tir", energy: -15, fitness: 1, morale: 2, fatigue: 13, stat: "shooting", money: 0 },
  passing: { name: "Passe", energy: -13, fitness: 1, morale: 1, fatigue: 11, stat: "passing", money: 0 },
  dribbling: { name: "Dribble", energy: -15, fitness: 1, morale: 2, fatigue: 14, stat: "dribbling", money: 0 },
  physical: { name: "Physique", energy: -20, fitness: 5, morale: 0, fatigue: 21, stat: "physical", money: 0 },
  defending: { name: "Défense", energy: -15, fitness: 1, morale: 1, fatigue: 13, stat: "defending", money: 0 },
  light: { name: "Entraînement léger", energy: -8, fitness: 2, morale: 2, fatigue: 5, money: 0 },
  social: { name: "Réseaux sociaux", energy: -2, fitness: 0, morale: 3, fatigue: 0, money: 0 },
  friends: { name: "Voir des amis", energy: -5, fitness: 0, morale: 12, fatigue: 0, money: -15 },
  party: { name: "Sortie", energy: -20, fitness: -3, morale: 15, fatigue: 12, money: -50 }
};

const MATCH_SITUATIONS = [
  {
    description: "Tu reçois le ballon dans l'axe. Un défenseur arrive rapidement.",
    choices: [
      { label: "Faire une passe à droite", action: "pass", difficulty: 32 },
      { label: "Tenter un dribble", action: "dribble", difficulty: 52 },
      { label: "Protéger le ballon", action: "protect", difficulty: 24 }
    ]
  },
  {
    description: "Tu es proche de la surface. Ton coéquipier est démarqué.",
    choices: [
      { label: "Passe en profondeur", action: "pass", difficulty
