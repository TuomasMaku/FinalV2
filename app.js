const APP_KEYS = [
  'progState',
  'cycleStart',
  'dailyState',
  'historyData',
  'streakData',
  'chargesData',
  'prChargesData',
  'runHistory',
  'hardcoreMode',
  'weightModalState',
  'hardcoreBrokenAt',
  'lastShownRank',
  'lastMotivation',
  'achievements',
  'bodyLog',
  'goals',
  'proteinState',
  'rpeData',
  'coachHistory',
  'coachApiKey',
  'proteinStreak',
  'rpeAutoFired'
];

const store = {
  get(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (_error) {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_error) {
      return;
    }
  },
  remove(key) {
    try {
      localStorage.removeItem(key);
    } catch (_error) {
      return;
    }
  }
};

function pad(num) {
  return String(num).padStart(2, '0');
}

function todayStr() {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

function dateToStr(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function parseDate(dateStr) {
  return new Date(`${dateStr}T00:00:00`);
}

function addDays(dateStr, amount) {
  const date = parseDate(dateStr);
  date.setDate(date.getDate() + amount);
  return dateToStr(date);
}

function yesterdayStr() {
  return addDays(todayStr(), -1);
}

function formatDate(dateStr) {
  return parseDate(dateStr).toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  });
}

function monthShort(dateStr) {
  return parseDate(dateStr).toLocaleDateString('fr-FR', { month: 'short' }).replace('.', '');
}

function compareDateStr(a, b) {
  if (a === b) return 0;
  return a > b ? 1 : -1;
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function vibrate(pattern) {
  if (navigator.vibrate) navigator.vibrate(pattern);
}

const days = [
  {
    type: 'push',
    short: 'Push',
    title: 'Push Alpha',
    focus: 'Pecs · épaules · triceps',
    duration: '55-70 min',
    intensity: 'Force',
    exercises: [
      { name: 'Développé couché barre', sets: '4×6-8', load: true },
      { name: 'Développé incliné haltères', sets: '3×8-10', load: true },
      { name: 'Développé militaire', sets: '3×6-8', load: true },
      { name: 'Élévations latérales', sets: '3×12-15', load: false },
      { name: 'Extensions triceps corde', sets: '3×12-15', load: true }
    ]
  },
  {
    type: 'pull',
    short: 'Pull',
    title: 'Pull Alpha',
    focus: 'Dos · biceps · grip',
    duration: '50-65 min',
    intensity: 'Volume',
    exercises: [
      { name: 'Tractions pronation', sets: '4×6-10', load: false },
      { name: 'Rowing barre', sets: '4×6-8', load: true },
      { name: 'Tirage horizontal', sets: '3×10-12', load: true },
      { name: 'Curl barre', sets: '3×8-10', load: true },
      { name: 'Face pulls', sets: '3×15', load: false }
    ]
  },
  {
    type: 'cardio',
    short: 'Cardio',
    title: 'Cardio Core',
    focus: 'Conditioning · gainage',
    duration: '35-45 min',
    intensity: 'Z2 + finish',
    exercises: [
      { name: 'Vélo ou rameur Z2', sets: '25 min', load: false },
      { name: 'Burpees', sets: '4×12', load: false },
      { name: 'Mountain climbers', sets: '4×40', load: false },
      { name: 'Hollow hold', sets: '4×40s', load: false }
    ]
  },
  {
    type: 'legs',
    short: 'Legs',
    title: 'Legs',
    focus: 'Quadris · ischios · fessiers',
    duration: '60-75 min',
    intensity: 'Lourd',
    exercises: [
      { name: 'Squat barre', sets: '4×5-8', load: true },
      { name: 'Soulevé de terre roumain', sets: '4×6-8', load: true },
      { name: 'Presse à cuisses', sets: '3×10-12', load: true },
      { name: 'Fentes marchées', sets: '3×12/12', load: false },
      { name: 'Mollets debout', sets: '4×15', load: true }
    ]
  },
  {
    type: 'run',
    short: 'Run',
    title: 'Run Focus',
    focus: 'Pace · économie',
    duration: '30-50 min',
    intensity: 'Tempo',
    exercises: [
      { name: 'Footing d’échauffement', sets: '10 min', load: false },
      { name: 'Bloc tempo', sets: '4×4 min', load: false },
      { name: 'Retour au calme + mobilité', sets: '10 min', load: false }
    ]
  },
  {
    type: 'push',
    short: 'Push',
    title: 'Push Volume',
    focus: 'Chest pump · delts',
    duration: '45-60 min',
    intensity: 'Hypertrophie',
    exercises: [
      { name: 'Développé couché haltères', sets: '4×8-10', load: true },
      { name: 'Pompes lestées ou strictes', sets: '3×AMRAP', load: false },
      { name: 'Développé Arnold', sets: '3×10-12', load: true },
      { name: 'Écartés câble', sets: '3×12-15', load: true },
      { name: 'Extensions triceps unilatérales', sets: '3×12-15', load: true }
    ]
  },
  {
    type: 'pull',
    short: 'Pull',
    title: 'Pull Volume',
    focus: 'Lats · upper back',
    duration: '45-60 min',
    intensity: 'Propre',
    exercises: [
      { name: 'Tractions supination', sets: '4×6-10', load: false },
      { name: 'Tirage vertical', sets: '3×8-10', load: true },
      { name: 'Rowing poulie basse', sets: '3×10-12', load: true },
      { name: 'Curl incliné', sets: '3×10-12', load: true },
      { name: 'Shrugs haltères', sets: '3×12-15', load: true }
    ]
  },
  {
    type: 'rest',
    short: 'Rest',
    title: 'Repos Sacré',
    focus: 'Récupération active',
    duration: '20-30 min',
    intensity: 'Mobilité',
    exercises: []
  }
];

const challengeDefs = [
  { key: 'pushups', name: 'Pompes', icon: '💥', target: 100, step: 10, color: 'orange', unit: 'reps' },
  { key: 'squats', name: 'Squats', icon: '🦵', target: 100, step: 10, color: 'green', unit: 'reps' },
  { key: 'lunges', name: 'Fentes', icon: '⚡', target: 60, step: 6, color: 'blue', unit: 'reps' },
  { key: 'abs', name: 'Abdos', icon: '🧱', target: 60, step: 10, color: 'accent', unit: 'reps' },
  { key: 'plank', name: 'Gainage', icon: '🕒', target: 180, step: 30, color: 'pink', unit: 'sec' }
];

const rankDefs = [
  { id: 'rookie', min: 0, name: 'Rookie', badge: '🌱', accent: '#808080' },
  { id: 'worker', min: 3, name: 'Worker', badge: '🪖', accent: '#00b8ff' },
  { id: 'soldier', min: 7, name: 'Soldier', badge: '⚔️', accent: '#c9ff00' },
  { id: 'warrior', min: 14, name: 'Warrior', badge: '🦁', accent: '#ff4520' },
  { id: 'beast', min: 30, name: 'Beast', badge: '🧬', accent: '#ff1a80' },
  { id: 'monster', min: 60, name: 'Monster', badge: '👑', accent: '#ffd84a' }
];

const dailyTotalTarget = challengeDefs.reduce((sum, challenge) => sum + challenge.target, 0);
const cycleExerciseTarget = days.reduce((sum, day) => sum + day.exercises.length, 0);

function newDailyState(dateStr) {
  const counts = {};
  challengeDefs.forEach(challenge => {
    counts[challenge.key] = 0;
  });
  return { date: dateStr, counts };
}

function createProgState() {
  return {
    started: false,
    currentDay: 0,
    openDay: 0,
    completedDays: {},
    skippedDays: {},
    progress: {},
    pendingConfirm: null
  };
}

let cycleStart = store.get('cycleStart', '');
let progState = store.get('progState', createProgState());
let dailyState = store.get('dailyState', newDailyState(todayStr()));
let historyData = store.get('historyData', []);
let streakData = store.get('streakData', { count: 0, best: 0 });
let chargesData = store.get('chargesData', {});
let prChargesData = store.get('prChargesData', {});
let runHistory = store.get('runHistory', []);
let hardcoreMode = store.get('hardcoreMode', false);
let hardcoreBrokenAt = store.get('hardcoreBrokenAt', '');
let weightModalState = store.get('weightModalState', null);
let timerId = null;
let timerEndsAt = 0;

function saveCoreState() {
  store.set('cycleStart', cycleStart);
  store.set('progState', progState);
  store.set('dailyState', dailyState);
  store.set('historyData', historyData);
  store.set('streakData', streakData);
  store.set('chargesData', chargesData);
  store.set('prChargesData', prChargesData);
  store.set('runHistory', runHistory);
  store.set('hardcoreMode', hardcoreMode);
  store.set('hardcoreBrokenAt', hardcoreBrokenAt);
  store.set('weightModalState', weightModalState);
}

function sortHistory() {
  historyData.sort((a, b) => compareDateStr(b.date, a.date));
}

function upsertHistoryEntry(entry) {
  const index = historyData.findIndex(item => item.date === entry.date);
  if (index >= 0) {
    historyData[index] = { ...historyData[index], ...entry };
  } else {
    historyData.push(entry);
  }
  sortHistory();
}

function getChallengeTotals(counts) {
  return challengeDefs.reduce((sum, challenge) => sum + (counts[challenge.key] || 0), 0);
}

function syncTodayHistory() {
  const totalDone = getChallengeTotals(dailyState.counts);
  const pct = Math.round((totalDone / dailyTotalTarget) * 100);
  const done = challengeDefs.every(challenge => (dailyState.counts[challenge.key] || 0) >= challenge.target);
  const items = challengeDefs
    .filter(challenge => (dailyState.counts[challenge.key] || 0) >= challenge.target)
    .map(challenge => challenge.name);

  upsertHistoryEntry({
    date: dailyState.date,
    done,
    pct,
    totalDone,
    totalTarget: dailyTotalTarget,
    items,
    counts: { ...dailyState.counts }
  });

  recomputeStreak();
  saveCoreState();
}

function ensureDailyState() {
  const today = todayStr();
  if (!dailyState || !dailyState.date || !dailyState.counts) {
    dailyState = newDailyState(today);
    syncTodayHistory();
    return;
  }
  if (dailyState.date !== today) {
    dailyState = newDailyState(today);
  }
  challengeDefs.forEach(challenge => {
    if (typeof dailyState.counts[challenge.key] !== 'number') {
      dailyState.counts[challenge.key] = 0;
    }
  });
  syncTodayHistory();
}

function recomputeStreak() {
  const doneEntries = historyData
    .filter(entry => entry.done)
    .sort((a, b) => compareDateStr(a.date, b.date));

  let best = 0;
  let currentRun = 0;
  let previousDate = '';

  doneEntries.forEach(entry => {
    if (!previousDate) {
      currentRun = 1;
    } else if (entry.date === addDays(previousDate, 1)) {
      currentRun += 1;
    } else {
      currentRun = 1;
    }
    best = Math.max(best, currentRun);
    previousDate = entry.date;
  });

  let count = 0;
  if (doneEntries.length > 0) {
    const latest = doneEntries[doneEntries.length - 1].date;
    if (latest === todayStr() || latest === yesterdayStr()) {
      count = 1;
      for (let index = doneEntries.length - 1; index > 0; index -= 1) {
        if (doneEntries[index].date === addDays(doneEntries[index - 1].date, 1)) {
          count += 1;
        } else {
          break;
        }
      }
    }
  }

  if (hardcoreBrokenAt === todayStr()) count = 0;

  streakData = { count, best: Math.max(best, count) };
}

function getRank(streak) {
  let current = rankDefs[0];
  let next = null;

  rankDefs.forEach((rank, index) => {
    if (streak >= rank.min) {
      current = rank;
      next = rankDefs[index + 1] || null;
    }
  });

  const nextMin = next ? next.min : current.min;
  const baseMin = current.min;
  const progress = next
    ? Math.round(((streak - baseMin) / Math.max(nextMin - baseMin, 1)) * 100)
    : 100;

  return {
    ...current,
    next,
    progress: clamp(progress, 0, 100),
    nextLabel: next ? `${next.min - streak} j avant ${next.name}` : 'Rang maximum atteint'
  };
}

function rankImage(rank) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
      <rect width="96" height="96" rx="18" fill="#050505"/>
      <rect x="6" y="6" width="84" height="84" rx="14" fill="${rank.accent}" opacity="0.18"/>
      <text x="48" y="42" text-anchor="middle" font-size="34">${rank.badge}</text>
      <text x="48" y="74" text-anchor="middle" font-size="12" fill="#f5f5f5" font-family="Arial, sans-serif">${rank.name.toUpperCase()}</text>
    </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function maybeShowLevelUp() {
  const rank = getRank(streakData.count);
  const lastShown = store.get('lastShownRank', 'rookie');
  if (rank.id === lastShown) return;
  const previousIndex = rankDefs.findIndex(item => item.id === lastShown);
  const nextIndex = rankDefs.findIndex(item => item.id === rank.id);
  if (nextIndex <= previousIndex) {
    store.set('lastShownRank', rank.id);
    return;
  }

  const overlay = document.getElementById('levelUpOverlay');
  const img = document.getElementById('levelUpImg');
  const title = document.getElementById('levelUpRank');
  const sub = document.getElementById('levelUpSub');

  if (img) img.src = rankImage(rank);
  if (title) title.textContent = rank.name;
  if (sub) sub.innerHTML = `Tu passes au niveau <strong>${escapeHtml(rank.name)}</strong>.<br>Continue comme ça.`;
  if (overlay) overlay.classList.add('show');
  store.set('lastShownRank', rank.id);
  vibrate([80, 50, 120]);
}

function closeLevelUpModal() {
  document.getElementById('levelUpOverlay')?.classList.remove('show');
}

function getDayProgress(dayIndex) {
  const day = days[dayIndex];
  if (!progState.progress[dayIndex]) {
    progState.progress[dayIndex] = new Array(day.exercises.length).fill(false);
  }
  if (progState.progress[dayIndex].length !== day.exercises.length) {
    progState.progress[dayIndex] = new Array(day.exercises.length).fill(false);
  }
  return progState.progress[dayIndex];
}

function isDayComplete(dayIndex) {
  const day = days[dayIndex];
  if (!day) return false;
  if (day.exercises.length === 0) return !!progState.completedDays[dayIndex];
  return getDayProgress(dayIndex).every(Boolean);
}

function syncCurrentDay() {
  if (!progState.started) {
    progState.currentDay = 0;
    return;
  }

  while (progState.currentDay < days.length && (progState.completedDays[progState.currentDay] || progState.skippedDays[progState.currentDay])) {
    progState.currentDay += 1;
  }

  if (progState.currentDay >= days.length) {
    progState.currentDay = days.length;
  }
}

function getCurDayIdx() {
  syncCurrentDay();
  return progState.started && progState.currentDay < days.length ? progState.currentDay : -1;
}

function isCurrentWorkoutDone() {
  const current = getCurDayIdx();
  return current >= 0 ? isDayComplete(current) : false;
}

function cyclePercent() {
  const completedExercises = days.reduce((sum, day, index) => {
    if (day.exercises.length === 0) return sum;
    return sum + getDayProgress(index).filter(Boolean).length;
  }, 0);
  return Math.round((completedExercises / Math.max(cycleExerciseTarget, 1)) * 100);
}

function cycleSummary() {
  const completedExercises = days.reduce((sum, day, index) => {
    if (day.exercises.length === 0) return sum;
    return sum + getDayProgress(index).filter(Boolean).length;
  }, 0);
  return `${completedExercises}/${cycleExerciseTarget} exos`;
}

function setMotivation() {
  const completedDaily = historyData.find(entry => entry.date === todayStr() && entry.done);
  const options = completedDaily
    ? ['Daily verrouillé.', 'Tu l as mérité.', 'Discipline propre aujourd hui.']
    : streakData.count >= 7
      ? ['Tu tiens une vraie série.', 'Pas de relâchement.', 'Encore une journée solide.']
      : ['Discipline > motivation', 'Fais le sale boulot.', 'Pas besoin d envie, juste d action.'];

  const stored = store.get('lastMotivation', '');
  const next = options.includes(stored) ? stored : options[Math.floor(Math.random() * options.length)];
  store.set('lastMotivation', next);
  const el = document.getElementById('motiText');
  if (el) {
    el.textContent = next;
    el.classList.add('active');
  }
}

function renderRank() {
  const rank = getRank(streakData.count);
  const badge = document.getElementById('rankBadge');
  const name = document.getElementById('rankName');
  const next = document.getElementById('rankNext');
  const bar = document.getElementById('rankBar');
  const streak = document.getElementById('streakNum');
  const fire = document.getElementById('streakFire');

  if (badge) badge.textContent = rank.badge;
  if (name) name.textContent = rank.name;
  if (next) next.textContent = rank.nextLabel;
  if (bar) {
    bar.style.width = `${rank.progress}%`;
    bar.style.background = rank.accent;
  }
  if (streak) streak.textContent = streakData.count;
  if (fire) fire.textContent = rank.badge;
}

function renderHomeHeader() {
  const date = document.getElementById('homeDate');
  const title = document.getElementById('homeTitle');
  if (date) date.textContent = formatDate(todayStr());
  if (title) {
    title.innerHTML = streakData.count > 0
      ? `Toujours <span style="color:var(--accent)">dedans ?</span>`
      : `Prêt à<span style="color:var(--accent)">Bosser ?</span>`;
  }
}

function renderHomeCards() {
  const cyclePct = document.getElementById('homeCyclePct');
  const cycleSub = document.getElementById('homeCycleSub');
  const dailyPct = document.getElementById('homeDailyPct');
  const runKm = document.getElementById('homeRunKm');
  const runSub = document.getElementById('homeRunSub');
  const cyclePctLabel = document.getElementById('cyclePctLabel');
  const cycleDots = document.getElementById('cycleDots');
  const nextTitle = document.getElementById('nextTitle');
  const nextMeta = document.getElementById('nextMeta');
  const homeDailyBar = document.getElementById('homeDailyBar');
  const perfectBadge = document.getElementById('perfectBadge');
  const discBar = document.getElementById('discBar');
  const discScore = document.getElementById('discScore');
  const startCycleBtn = document.getElementById('startCycleBtn');
  const skipBtn = document.getElementById('skipBtn');

  const dailyEntry = historyData.find(entry => entry.date === todayStr());
  const dailyPctValue = dailyEntry ? dailyEntry.pct : 0;
  const discipline = historyData.length > 0
    ? Math.round((historyData.filter(entry => entry.done).length / historyData.length) * 100)
    : 0;
  const monthKey = todayStr().slice(0, 7);
  const monthKm = runHistory
    .filter(run => run.date.startsWith(monthKey))
    .reduce((sum, run) => sum + run.dist, 0);

  if (cyclePct) cyclePct.textContent = `${cyclePercent()}%`;
  if (cycleSub) cycleSub.textContent = cycleSummary();
  if (dailyPct) dailyPct.textContent = `${dailyPctValue}%`;
  if (runKm) runKm.textContent = `${monthKm.toFixed(1)} km`;
  if (runSub) runSub.textContent = 'Ce mois';
  if (cyclePctLabel) cyclePctLabel.textContent = progState.started ? `${cyclePercent()}% complété` : 'Non démarré';
  if (homeDailyBar) homeDailyBar.style.width = `${dailyPctValue}%`;
  if (perfectBadge) {
    perfectBadge.className = `perfect-badge ${dailyPctValue === 100 ? 'done' : 'progress'}`;
    perfectBadge.textContent = dailyPctValue === 100 ? '🟢 Terminé' : '🟠 En cours';
  }
  if (discBar) discBar.style.width = `${discipline}%`;
  if (discScore) discScore.textContent = `${discipline}%`;

  const cur = getCurDayIdx();
  if (nextTitle) nextTitle.textContent = cur >= 0 ? days[cur].title : 'Cycle terminé';
  if (nextMeta) nextMeta.textContent = cur >= 0 ? `${days[cur].focus} · ${days[cur].duration}` : 'Relance un nouveau cycle';

  if (cycleDots) {
    cycleDots.innerHTML = days.map((day, index) => {
      const classes = ['cycle-dot'];
      if (progState.completedDays[index]) classes.push('done-day');
      if (cur === index) classes.push('cur-day');
      return `<div class="${classes.join(' ')}"></div>`;
    }).join('');
  }

  if (startCycleBtn) {
    startCycleBtn.textContent = progState.started && cur >= 0
      ? '⟳ Redémarrer le cycle'
      : '⟳ Démarrer un nouveau cycle';
  }
  if (skipBtn) {
    skipBtn.style.display = progState.started && cur >= 0 ? 'block' : 'none';
  }
}

function renderHardcore() {
  const toggle = document.getElementById('hardcoreToggle');
  const sub = document.getElementById('hardcoreSub');
  if (toggle) toggle.classList.toggle('on', hardcoreMode);
  if (sub) {
    sub.textContent = hardcoreMode
      ? 'Skip = streak reset. Zéro pitié.'
      : 'Hardcore off. Tu peux respirer, mais pas trop.';
  }
}

function toggleHardcore() {
  hardcoreMode = !hardcoreMode;
  saveCoreState();
  renderHardcore();
  vibrate(40);
}

function renderSmartRestCard() {
  const card = document.getElementById('smartRestCard');
  const info = document.getElementById('srDayInfo');
  if (!card || !info) return;

  if (!progState.pendingConfirm || progState.pendingConfirm.date === todayStr()) {
    card.style.display = 'none';
    return;
  }

  const pendingDay = days[progState.pendingConfirm.dayIndex];
  if (!pendingDay) {
    progState.pendingConfirm = null;
    saveCoreState();
    card.style.display = 'none';
    return;
  }

  info.innerHTML = `
    <span class="sr-day-tag sr-${pendingDay.type}">${pendingDay.title}</span>
    <span class="sr-date">${escapeHtml(progState.pendingConfirm.date)}</span>`;
  card.style.display = 'flex';
  card.classList.add('sr-appear');
}

function confirmDay(status) {
  if (!progState.pendingConfirm) return;
  if (status === 'skipped' && hardcoreMode) {
    hardcoreBrokenAt = todayStr();
    recomputeStreak();
    showHardcoreFail();
  }
  progState.pendingConfirm = null;
  saveCoreState();
  renderSmartRestCard();
  renderRank();
}

function dayRingOffset(dayIndex) {
  const day = days[dayIndex];
  if (day.exercises.length === 0) return progState.completedDays[dayIndex] ? 0 : 94;
  const done = getDayProgress(dayIndex).filter(Boolean).length;
  const pct = done / day.exercises.length;
  return 94 - (94 * pct);
}

function renderProgramme() {
  const grid = document.getElementById('daysGrid');
  if (!grid) return;

  const current = getCurDayIdx();
  grid.innerHTML = days.map((day, dayIndex) => {
    const isCurrent = current === dayIndex;
    const isOpen = progState.openDay === dayIndex;
    const progress = getDayProgress(dayIndex);
    const doneCount = progress.filter(Boolean).length;
    const total = Math.max(day.exercises.length, 1);
    const completed = progState.completedDays[dayIndex];
    const skipped = progState.skippedDays[dayIndex];

    return `
      <div class="day-card ${isCurrent ? 'cur-day-card' : ''} ${isOpen ? 'open' : ''}" data-type="${day.type}">
        <div class="day-header" onclick="toggleDayOpen(${dayIndex})">
          <div class="day-badge">
            <div class="lbl">J${dayIndex + 1}</div>
            <div class="ring-wrap">
              <svg width="36" height="36" viewBox="0 0 36 36">
                <circle class="ring-bg" cx="18" cy="18" r="15"></circle>
                <circle class="ring-fill" cx="18" cy="18" r="15" style="stroke-dashoffset:${dayRingOffset(dayIndex)}"></circle>
              </svg>
              <div class="ring-num">${doneCount}/${day.exercises.length || 1}</div>
            </div>
            <div class="wd">${completed ? 'DONE' : skipped ? 'SKIP' : day.short}</div>
          </div>
          <div class="day-info">
            <div class="day-tags">
              <span class="tag tag-primary">${day.short}</span>
              <span class="tag tag-secondary">${day.intensity}</span>
              <span class="cur-tag">Aujourd hui</span>
            </div>
            <div class="day-title-text">${escapeHtml(day.title)}</div>
            <div class="day-meta-row">
              <span class="meta-item">${escapeHtml(day.focus)}</span>
              <span class="meta-item">${escapeHtml(day.duration)}</span>
              <span class="meta-item">${Math.round((doneCount / total) * 100)}%</span>
            </div>
          </div>
          <div class="chevron">⌄</div>
        </div>
        <div class="day-detail">
          <div class="detail-section">
            <h3>Exercices</h3>
            ${day.exercises.length === 0 ? `
              <div class="note-box">Repos actif: marche, mobilité, respiration, sommeil propre.</div>
            ` : day.exercises.map((exercise, exIndex) => {
              const hasData = (chargesData[exercise.name] || []).length > 0;
              return `
                <div class="ex-row ${progress[exIndex] ? 'done' : ''}" onclick="toggleExercise(${dayIndex}, ${exIndex})">
                  <div class="ex-name">${escapeHtml(exercise.name)}</div>
                  <div class="ex-sets">${escapeHtml(exercise.sets)}</div>
                  ${exercise.load ? `
                    <button class="ex-kg-btn ${hasData ? 'has-data' : ''}" onclick="openWeightModal(event, ${dayIndex}, ${exIndex})">
                      ${(prChargesData[exercise.name] || {}).kg ? `${prChargesData[exercise.name].kg}kg` : 'KG'}
                    </button>` : ''}
                  <div class="ex-check">✓</div>
                </div>`;
            }).join('')}
          </div>
        </div>
      </div>`;
  }).join('');
}

function toggleDayOpen(dayIndex) {
  progState.openDay = progState.openDay === dayIndex ? -1 : dayIndex;
  saveCoreState();
  renderProgramme();
}

function maybeFinishProgramDay(dayIndex) {
  const day = days[dayIndex];
  if (!day || progState.completedDays[dayIndex] || !isDayComplete(dayIndex)) return;

  progState.completedDays[dayIndex] = todayStr();
  delete progState.skippedDays[dayIndex];
  progState.pendingConfirm = { dayIndex, date: todayStr() };
  if (progState.currentDay === dayIndex) progState.currentDay += 1;
  syncCurrentDay();
  saveCoreState();

  if (typeof openRpeModal === 'function' && day.exercises.length > 0) {
    setTimeout(() => openRpeModal(day.title), 250);
  }

  vibrate([40, 30, 40]);
}

function toggleExercise(dayIndex, exIndex) {
  if (!progState.started) {
    startCycle();
  }

  const day = days[dayIndex];
  if (!day || !day.exercises[exIndex]) return;

  const progress = getDayProgress(dayIndex);
  progress[exIndex] = !progress[exIndex];

  if (!progress[exIndex]) {
    delete progState.completedDays[dayIndex];
  }

  saveCoreState();
  maybeFinishProgramDay(dayIndex);
  updateAllCore();

  if (typeof checkAchievements === 'function') {
    checkAchievements();
  }
}

function startCycle() {
  cycleStart = todayStr();
  progState = createProgState();
  progState.started = true;
  progState.openDay = 0;
  saveCoreState();
  updateAllCore();
  closeModal('modalCycleOverlay');
  vibrate([60, 40, 60]);
}

function skipCurrentWorkout() {
  const current = getCurDayIdx();
  if (current < 0) return;

  progState.skippedDays[current] = todayStr();
  progState.pendingConfirm = { dayIndex: current, date: todayStr() };

  if (hardcoreMode) {
    hardcoreBrokenAt = todayStr();
    recomputeStreak();
    showHardcoreFail();
  }

  progState.currentDay += 1;
  syncCurrentDay();
  saveCoreState();
  closeModal('modalSkipOverlay');
  updateAllCore();
}

function showHardcoreFail() {
  const overlay = document.getElementById('hardcoreOverlay');
  overlay?.classList.add('show');
}

function closeHardcoreFail() {
  document.getElementById('hardcoreOverlay')?.classList.remove('show');
}

function openWeightModal(event, dayIndex, exIndex) {
  event?.stopPropagation();
  const exercise = days[dayIndex]?.exercises?.[exIndex];
  if (!exercise) return;

  weightModalState = {
    dayIndex,
    exIndex,
    name: exercise.name,
    sets: exercise.sets
  };
  store.set('weightModalState', weightModalState);

  const title = document.getElementById('weightModalTitle');
  const sets = document.getElementById('weightModalSets');
  const history = document.getElementById('weightHistory');
  const kg = document.getElementById('weightKg');
  const reps = document.getElementById('weightReps');
  const modal = document.getElementById('weightModal');
  const entries = chargesData[exercise.name] || [];
  const last = entries[entries.length - 1];

  if (title) title.textContent = exercise.name;
  if (sets) sets.textContent = exercise.sets;
  if (kg) kg.value = last ? last.kg : '';
  if (reps) reps.value = last ? last.reps : '';
  if (history) {
    history.innerHTML = entries.length === 0
      ? '<div class="weight-no-history">Aucune charge loggée pour cet exercice.</div>'
      : entries.slice(-5).reverse().map(entry => `
          <div class="weight-hist-row">
            <span class="wh-date">${entry.date}</span>
            <span class="wh-val">${entry.kg}<span class="wh-unit">kg × ${entry.reps}</span></span>
          </div>`).join('');
  }
  if (typeof showWeightSuggestion === 'function') {
    showWeightSuggestion(exercise.name, exercise.sets);
  }
  modal?.classList.add('show');
}

function closeWeightModal() {
  document.getElementById('weightModal')?.classList.remove('show');
}

function calcOneRm(kg, reps) {
  if (typeof calc1RM === 'function') return calc1RM(kg, reps);
  return reps === 1 ? kg : Math.round(kg * (1 + reps / 30));
}

function saveWeightEntry() {
  if (!weightModalState) return;

  const kg = parseFloat(document.getElementById('weightKg')?.value || '');
  const reps = parseInt(document.getElementById('weightReps')?.value || '', 10);
  if (Number.isNaN(kg) || kg <= 0 || Number.isNaN(reps) || reps <= 0) return;

  const entry = { date: todayStr(), kg, reps };
  const exName = weightModalState.name;
  const list = chargesData[exName] || [];
  list.push(entry);
  chargesData[exName] = list.slice(-20);

  const previousPr = prChargesData[exName];
  const previousScore = previousPr ? calcOneRm(previousPr.kg, previousPr.reps) : 0;
  const nextScore = calcOneRm(kg, reps);
  if (!previousPr || nextScore > previousScore || (nextScore === previousScore && kg > previousPr.kg)) {
    prChargesData[exName] = entry;
  }

  saveCoreState();
  closeWeightModal();
  updateAllCore();
}

function challengeValue(key) {
  return dailyState.counts[key] || 0;
}

function renderDaily() {
  const totalDone = getChallengeTotals(dailyState.counts);
  const pct = Math.round((totalDone / dailyTotalTarget) * 100);

  const ringFill = document.getElementById('ringFill');
  const ringPct = document.getElementById('ringPct');
  const totalDoneEl = document.getElementById('totalDone');
  const totalTargetEl = document.getElementById('totalTarget');
  const challenges = document.getElementById('challenges');

  if (ringFill) ringFill.style.strokeDashoffset = `${188 - 188 * (pct / 100)}`;
  if (ringPct) ringPct.textContent = `${pct}%`;
  if (totalDoneEl) totalDoneEl.textContent = String(totalDone);
  if (totalTargetEl) totalTargetEl.textContent = String(dailyTotalTarget);

  if (challenges) {
    challenges.innerHTML = challengeDefs.map(challenge => {
      const current = challengeValue(challenge.key);
      const challengePct = Math.round((current / challenge.target) * 100);
      const done = current >= challenge.target;
      return `
        <div class="challenge-card ${done ? 'completed' : ''}" data-color="${challenge.color}" style="--fill:${challengePct}%">
          <div class="ch-icon">${challenge.icon}</div>
          <div class="ch-body">
            <div class="ch-name">${challenge.name}</div>
            <div class="ch-detail">${challenge.target} ${challenge.unit}</div>
            <div class="ch-bar-wrap"><div class="ch-bar" style="width:${challengePct}%"></div></div>
            <div class="ch-btns">
              <button class="ch-btn minus" onclick="updateChallenge('${challenge.key}', -${challenge.step})">-${challenge.step}</button>
              <button class="ch-btn primary" onclick="updateChallenge('${challenge.key}', ${challenge.step})">+${challenge.step}</button>
            </div>
          </div>
          <div class="ch-right">
            <div class="ch-count">${current}</div>
            <div class="ch-target">/ ${challenge.target}</div>
          </div>
          <div class="done-badge">Terminé</div>
        </div>`;
    }).join('');
  }
}

function updateChallenge(key, delta) {
  const def = challengeDefs.find(challenge => challenge.key === key);
  if (!def) return;

  const previousDone = historyData.find(entry => entry.date === todayStr())?.done;
  const nextValue = clamp((dailyState.counts[key] || 0) + delta, 0, def.target);
  dailyState.counts[key] = nextValue;
  syncTodayHistory();
  updateAllCore();

  const isDone = historyData.find(entry => entry.date === todayStr())?.done;
  if (!previousDone && isDone) {
    maybeShowLevelUp();
    vibrate([90, 60, 90]);
  }
}

function resetDaily() {
  dailyState = newDailyState(todayStr());
  syncTodayHistory();
  updateAllCore();
  closeModal('modalStatsOverlay');
}

function renderHistory() {
  const list = document.getElementById('historyList');
  const heatmap = document.getElementById('heatmapGrid');
  const daysDone = document.getElementById('statDaysDone');
  const bestStreak = document.getElementById('statBestStreak');
  const totalReps = document.getElementById('statTotalReps');
  const discipline = document.getElementById('statDiscipline');

  if (daysDone) daysDone.textContent = String(historyData.filter(entry => entry.done).length);
  if (bestStreak) bestStreak.textContent = String(streakData.best);
  if (totalReps) totalReps.textContent = String(historyData.reduce((sum, entry) => sum + (entry.totalDone || 0), 0));
  if (discipline) {
    const score = historyData.length > 0
      ? Math.round((historyData.filter(entry => entry.done).length / historyData.length) * 100)
      : 0;
    discipline.textContent = `${score}%`;
  }

  if (list) {
    list.innerHTML = historyData.length === 0
      ? '<div class="history-empty">Aucun historique pour le moment.</div>'
      : historyData.map(entry => `
          <div class="hist-row ${entry.done ? 'full' : 'partial'}">
            <div class="hist-date-block">
              <div class="hist-day">${parseDate(entry.date).getDate()}</div>
              <div class="hist-month">${monthShort(entry.date)}</div>
            </div>
            <div class="hist-body">
              <div>${escapeHtml(formatDate(entry.date))}</div>
              <div class="hist-bar-wrap"><div class="hist-bar" style="width:${entry.pct}%"></div></div>
              <div class="hist-exercises">${(entry.items || []).map(item => `<span class="hist-ex-chip">${escapeHtml(item)}</span>`).join('')}</div>
            </div>
            <div class="hist-right">
              <div class="hist-pct">${entry.pct}%</div>
              <div class="hist-badge">${entry.done ? '100%' : 'partiel'}</div>
            </div>
          </div>`).join('');
  }

  if (heatmap) {
    const map = new Map(historyData.map(entry => [entry.date, entry]));
    const today = parseDate(todayStr());
    const start = new Date(today);
    start.setDate(start.getDate() - 90);
    const weeks = [];
    let cursor = new Date(start);

    while (cursor <= today) {
      const week = [];
      for (let index = 0; index < 7; index += 1) {
        const key = dateToStr(cursor);
        const entry = map.get(key);
        const classes = ['hm-cell'];
        if (entry?.done) classes.push('done');
        else if (entry && entry.pct > 0) classes.push('partial');
        else classes.push('empty');
        if (key === todayStr()) classes.push('today');
        week.push(`<div class="${classes.join(' ')}" title="${escapeHtml(key)}"></div>`);
        cursor.setDate(cursor.getDate() + 1);
        if (cursor > today) break;
      }
      weeks.push(`<div class="heatmap-week">${week.join('')}</div>`);
    }

    heatmap.innerHTML = weeks.join('');
  }
}

function renderExTotals() {
  const container = document.getElementById('exTotals');
  if (!container) return;

  const totals = challengeDefs.map(challenge => {
    const total = historyData.reduce((sum, entry) => sum + ((entry.counts || {})[challenge.key] || 0), 0);
    return { ...challenge, total };
  });

  const max = Math.max(...totals.map(item => item.total), 1);
  container.innerHTML = totals.map(item => `
    <div class="ex-total-row">
      <div class="ex-total-icon">${item.icon}</div>
      <div class="ex-total-body">
        <div class="ex-total-name">${item.name}</div>
        <div class="ex-total-bar-wrap"><div class="ex-total-bar" style="width:${Math.round((item.total / max) * 100)}%;background:var(--${item.color})"></div></div>
      </div>
      <div class="ex-total-right">
        <div class="ex-total-val">${item.total}</div>
        <div class="ex-total-unit">${item.unit}</div>
      </div>
    </div>`).join('');
}

function renderChargesStats() {
  const container = document.getElementById('chargesStats');
  if (!container) return;

  const entries = Object.entries(chargesData);
  if (entries.length === 0) {
    container.innerHTML = '<div class="history-empty">Aucune charge loggée pour le moment.</div>';
    return;
  }

  container.innerHTML = entries
    .sort((a, b) => {
      const aLast = a[1][a[1].length - 1]?.kg || 0;
      const bLast = b[1][b[1].length - 1]?.kg || 0;
      return bLast - aLast;
    })
    .map(([name, logs]) => {
      const slice = logs.slice(-6);
      const max = Math.max(...slice.map(item => item.kg), 1);
      const latest = slice[slice.length - 1];
      const previous = slice[slice.length - 2];
      const delta = previous ? latest.kg - previous.kg : 0;
      return `
        <div class="charges-row">
          <div class="charges-name">${escapeHtml(name)}</div>
          <div class="charges-body">
            <div class="charges-bar-wrap">
              ${slice.map((item, index) => `
                <div class="charges-bar-col">
                  <div class="charges-bar-fill ${index === slice.length - 1 ? 'latest' : ''}" style="height:${Math.max(8, Math.round((item.kg / max) * 100))}%"></div>
                </div>`).join('')}
            </div>
          </div>
          <div class="charges-right">
            <div class="charges-max">${latest.kg}<span class="charges-unit">kg</span></div>
            <div class="charges-reps">
              ${latest.reps} reps
              ${previous ? `<span class="charge-delta ${delta >= 0 ? 'up' : 'down'}">${delta >= 0 ? '+' : ''}${delta}kg</span>` : ''}
            </div>
          </div>
        </div>`;
    }).join('');
}

function weekStart(dateStr) {
  const date = parseDate(dateStr);
  const day = date.getDay() || 7;
  date.setDate(date.getDate() - day + 1);
  return dateToStr(date);
}

function formatPace(paceSeconds) {
  if (!Number.isFinite(paceSeconds) || paceSeconds <= 0) return '—';
  const mins = Math.floor(paceSeconds / 60);
  const secs = Math.round(paceSeconds % 60);
  return `${mins}:${pad(secs)}`;
}

function computePace(dist, totalSeconds) {
  if (!dist || !totalSeconds) return null;
  const paceSeconds = totalSeconds / dist;
  return { paceSeconds, pace: formatPace(paceSeconds) };
}

function renderRunPreview() {
  const dist = parseFloat(document.getElementById('runDist')?.value || '');
  const mins = parseInt(document.getElementById('runMin')?.value || '0', 10);
  const secs = parseInt(document.getElementById('runSec')?.value || '0', 10);
  const preview = document.getElementById('runPacePreview');
  const value = document.getElementById('runPaceVal');

  if (!dist || (mins === 0 && secs === 0)) {
    preview?.classList.remove('has-pace');
    if (value) value.textContent = '—';
    return;
  }

  const pace = computePace(dist, mins * 60 + secs);
  preview?.classList.add('has-pace');
  if (value) value.textContent = pace ? pace.pace : '—';
}

function saveRun() {
  const dist = parseFloat(document.getElementById('runDist')?.value || '');
  const mins = parseInt(document.getElementById('runMin')?.value || '0', 10);
  const secs = parseInt(document.getElementById('runSec')?.value || '0', 10);
  const zone = document.getElementById('runZone')?.value || 'z2';
  const note = document.getElementById('runNote')?.value?.trim() || '';
  const totalSeconds = mins * 60 + secs;

  if (!dist || totalSeconds <= 0) return;

  const pace = computePace(dist, totalSeconds);
  runHistory.unshift({
    id: `${Date.now()}`,
    date: todayStr(),
    dist: Math.round(dist * 10) / 10,
    minutes: mins,
    seconds: secs,
    totalSeconds,
    zone,
    note,
    pace: pace ? pace.pace : '—',
    paceSeconds: pace ? pace.paceSeconds : null
  });
  runHistory = runHistory.slice(0, 200);

  saveCoreState();
  updateAllCore();

  ['runDist', 'runMin', 'runSec', 'runNote'].forEach(id => {
    const input = document.getElementById(id);
    if (input) input.value = '';
  });
  const zoneSelect = document.getElementById('runZone');
  if (zoneSelect) zoneSelect.value = 'z2';
  renderRunPreview();

  if (typeof checkAchievements === 'function') {
    checkAchievements();
  }
  vibrate([50, 40, 50]);
}

function deleteRun(id) {
  runHistory = runHistory.filter(run => run.id !== id);
  saveCoreState();
  updateAllCore();
}

function renderRunBoard() {
  const totalKmEl = document.getElementById('runStatTotalKm');
  const totalRunsEl = document.getElementById('runStatTotalRuns');
  const avgPaceEl = document.getElementById('runStatAvgPace');
  const bestPaceEl = document.getElementById('runStatBestPace');
  const monthKmEl = document.getElementById('runStatMonthKm');
  const weekRunsEl = document.getElementById('runStatWeekRuns');
  const streakNumEl = document.getElementById('runStreakNum');
  const streakSubEl = document.getElementById('runStreakSub');
  const prBoard = document.getElementById('prBoard');
  const zoneDistrib = document.getElementById('zoneDistrib');
  const historyList = document.getElementById('runHistoryList');
  const sparkSvg = document.getElementById('runSparkSvg');
  const cycleLink = document.getElementById('runCycleLink');
  const cycleLinkText = document.getElementById('runCycleLinkText');

  const totalKm = runHistory.reduce((sum, run) => sum + run.dist, 0);
  const totalSeconds = runHistory.reduce((sum, run) => sum + run.totalSeconds, 0);
  const avgPace = totalKm > 0 ? formatPace(totalSeconds / totalKm) : '—';
  const bestPace = runHistory.length > 0
    ? formatPace(Math.min(...runHistory.filter(run => run.paceSeconds).map(run => run.paceSeconds)))
    : '—';
  const monthKey = todayStr().slice(0, 7);
  const monthKm = runHistory.filter(run => run.date.startsWith(monthKey)).reduce((sum, run) => sum + run.dist, 0);
  const currentWeek = weekStart(todayStr());
  const weekRuns = runHistory.filter(run => compareDateStr(run.date, currentWeek) >= 0).length;

  if (totalKmEl) totalKmEl.textContent = totalKm.toFixed(1);
  if (totalRunsEl) totalRunsEl.textContent = String(runHistory.length);
  if (avgPaceEl) avgPaceEl.textContent = avgPace;
  if (bestPaceEl) bestPaceEl.textContent = bestPace;
  if (monthKmEl) monthKmEl.textContent = monthKm.toFixed(1);
  if (weekRunsEl) weekRunsEl.textContent = String(weekRuns);
  if (streakNumEl) streakNumEl.textContent = String(weekRuns);
  if (streakSubEl) streakSubEl.textContent = weekRuns >= 3 ? 'Semaine solide' : 'Objectif : 3 runs / semaine';

  const currentDay = getCurDayIdx();
  if (cycleLink && cycleLinkText) {
    const showCycleLink = currentDay >= 0 && days[currentDay].type === 'run';
    cycleLink.style.display = showCycleLink ? 'flex' : 'none';
    cycleLinkText.textContent = showCycleLink ? `${days[currentDay].title} · ${days[currentDay].focus}` : '';
  }

  if (prBoard) {
    const longest = runHistory.reduce((best, run) => (!best || run.dist > best.dist ? run : best), null);
    const latest = runHistory[0] || null;
    const quickest = runHistory.reduce((best, run) => (!best || (run.paceSeconds || Infinity) < (best.paceSeconds || Infinity) ? run : best), null);
    const prItems = [
      { icon: '⚡', name: 'Meilleur pace', value: quickest ? quickest.pace : '—', detail: quickest ? `${quickest.dist}km · ${quickest.date}` : 'Aucun run', unit: '/km' },
      { icon: '📏', name: 'Sortie la plus longue', value: longest ? longest.dist.toFixed(1) : '—', detail: longest ? longest.date : 'Aucun run', unit: 'km' },
      { icon: '📅', name: 'Volume du mois', value: monthKm.toFixed(1), detail: `${monthKey}`, unit: 'km' },
      { icon: '🕘', name: 'Dernier run', value: latest ? latest.pace : '—', detail: latest ? `${latest.dist}km · ${latest.date}` : 'Aucun run', unit: latest ? '/km' : '' }
    ];

    prBoard.innerHTML = prItems.map(item => `
      <div class="pr-card ${item.value !== '—' ? 'has-pr' : ''}">
        <div class="pr-icon">${item.icon}</div>
        <div class="pr-body">
          <div class="pr-name">${item.name}</div>
          <div class="pr-detail">${escapeHtml(item.detail)}</div>
        </div>
        <div class="pr-right">
          <div class="pr-val">${item.value}<span class="pr-val-unit">${item.unit}</span></div>
        </div>
      </div>`).join('');
  }

  if (zoneDistrib) {
    const labels = [
      { key: 'z2', label: 'Z2', color: 'var(--green)' },
      { key: 'tempo', label: 'Tempo', color: 'var(--orange)' },
      { key: 'interval', label: 'Inter', color: 'var(--run)' },
      { key: 'long', label: 'Long', color: 'var(--blue)' }
    ];
    const max = Math.max(...labels.map(label => runHistory.filter(run => run.zone === label.key).length), 1);
    zoneDistrib.innerHTML = labels.map(label => {
      const count = runHistory.filter(run => run.zone === label.key).length;
      const height = Math.max(3, Math.round((count / max) * 100));
      return `
        <div class="zone-bar-item">
          <div class="zone-bar-label">${label.label}</div>
          <div class="zone-bar-visual"><div class="zone-bar-fill-v" style="height:${height}%;background:${label.color}"></div></div>
          <div class="zone-bar-count">${count}</div>
          <div class="zone-bar-sub">runs</div>
        </div>`;
    }).join('');
  }

  if (historyList) {
    historyList.innerHTML = runHistory.length === 0
      ? '<div class="history-empty">Aucun run loggé pour le moment.</div>'
      : runHistory.map(run => `
          <div class="run-hist-row">
            <div class="rh-date-block">
              <div class="rh-day">${parseDate(run.date).getDate()}</div>
              <div class="rh-month">${monthShort(run.date)}</div>
            </div>
            <div class="rh-body">
              <div class="rh-top">
                <span class="rh-zone-tag rh-zone-${run.zone}">${run.zone}</span>
                <span class="rh-dist">${run.dist} km</span>
              </div>
              <div class="rh-note">${escapeHtml(run.note || 'Pas de note')}</div>
            </div>
            <div class="rh-right">
              <div class="rh-pace">${run.pace}</div>
              <div class="rh-time">${run.minutes}m ${run.seconds}s</div>
            </div>
            <button class="rh-delete" onclick="deleteRun('${run.id}')">Suppr</button>
          </div>`).join('');
  }

  if (sparkSvg) {
    const runs = runHistory.slice(0, 20).reverse().filter(run => run.paceSeconds);
    if (runs.length < 2) {
      sparkSvg.innerHTML = '<text x="250" y="34" text-anchor="middle" fill="#484848" font-size="12" font-family="Bebas Neue">Minimum 2 runs pour voir la courbe</text>';
    } else {
      const width = 500;
      const height = 60;
      const pad = 8;
      const min = Math.min(...runs.map(run => run.paceSeconds));
      const max = Math.max(...runs.map(run => run.paceSeconds));
      const range = Math.max(max - min, 1);
      const points = runs.map((run, index) => {
        const x = pad + (index / (runs.length - 1)) * (width - pad * 2);
        const y = pad + ((run.paceSeconds - min) / range) * (height - pad * 2);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      });
      const first = points[0].split(',');
      const last = points[points.length - 1].split(',');
      sparkSvg.innerHTML = `
        <polygon class="spark-area" points="${first[0]},${height} ${points.join(' ')} ${last[0]},${height}"></polygon>
        <polyline points="${points.join(' ')}"></polyline>
      `;
    }
  }
}

function renderBodyShortcut() {
  if (typeof updateBodyHomeCard === 'function') {
    updateBodyHomeCard();
  }
}

function renderCoachShortcut() {
  if (typeof renderCoachMessages === 'function') renderCoachMessages();
  if (typeof updateCoachUI === 'function') updateCoachUI();
}

function updateAllCore() {
  syncCurrentDay();
  renderHomeHeader();
  renderRank();
  renderHardcore();
  renderSmartRestCard();
  renderProgramme();
  renderHomeCards();
  renderDaily();
  renderHistory();
  renderExTotals();
  renderChargesStats();
  renderRunBoard();
  renderRunPreview();
  renderBodyShortcut();
  setMotivation();
}

function switchTab(name) {
  document.querySelectorAll('.tab-content').forEach(tab => {
    tab.classList.toggle('active', tab.id === `tab-${name}`);
  });
  document.querySelectorAll('.nav-btn').forEach(button => {
    button.classList.toggle('active', button.id === `btn-${name}`);
  });
  if (name === 'body' && typeof onBodyTab === 'function') onBodyTab();
  if (name === 'coach' && typeof onCoachTab === 'function') onCoachTab();
  if (name === 'run') renderRunBoard();
  if (name === 'stats') {
    renderHistory();
    renderExTotals();
    renderChargesStats();
  }
}

function startTimer(seconds) {
  stopTimer();
  timerEndsAt = Date.now() + seconds * 1000;
  const display = document.getElementById('timerDisplay');
  display?.classList.add('running');

  const tick = () => {
    const remaining = Math.max(0, Math.ceil((timerEndsAt - Date.now()) / 1000));
    const mins = Math.floor(remaining / 60);
    const secs = remaining % 60;
    if (display) display.textContent = `${pad(mins)}:${pad(secs)}`;
    if (remaining <= 0) {
      stopTimer();
      if (display) display.classList.add('done');
      display && (display.textContent = '00:00');
      vibrate([150, 80, 150]);
      return;
    }
    timerId = window.setTimeout(tick, 250);
  };

  tick();
}

function stopTimer() {
  if (timerId) {
    clearTimeout(timerId);
    timerId = null;
  }
  const display = document.getElementById('timerDisplay');
  if (display) {
    display.classList.remove('running', 'done');
    display.textContent = '00:00';
  }
}

function exportData() {
  const payload = {};
  APP_KEYS.forEach(key => {
    payload[key] = store.get(key, null);
  });

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `arena-backup-${todayStr()}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

function applyImportedState(payload) {
  APP_KEYS.forEach(key => {
    if (key in payload) {
      if (payload[key] === null) store.remove(key);
      else store.set(key, payload[key]);
    }
  });
  location.reload();
}

function handleImport(event) {
  const file = event.target?.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = loaded => {
    try {
      const payload = JSON.parse(loaded.target?.result || '{}');
      applyImportedState(payload);
    } catch (_error) {
      alert('Fichier invalide.');
    }
  };
  reader.readAsText(file);
}

function closeModal(id) {
  document.getElementById(id)?.classList.remove('show');
}

function openModal(id) {
  document.getElementById(id)?.classList.add('show');
}

function resetProgram() {
  cycleStart = '';
  progState = createProgState();
  saveCoreState();
  closeModal('modalCycleOverlay');
  updateAllCore();
}

function resetRuns() {
  runHistory = [];
  saveCoreState();
  closeModal('modalRunsOverlay');
  updateAllCore();
}

function resetStats() {
  historyData = [];
  streakData = { count: 0, best: 0 };
  chargesData = {};
  prChargesData = {};
  dailyState = newDailyState(todayStr());
  hardcoreBrokenAt = '';
  saveCoreState();
  closeModal('modalStatsOverlay');
  updateAllCore();
}

function resetAllData() {
  APP_KEYS.forEach(key => store.remove(key));
  closeModal('modalOverlay');
  location.reload();
}

function bindCoreEvents() {
  document.getElementById('startCycleBtn')?.addEventListener('click', () => {
    if (!progState.started || getCurDayIdx() < 0) startCycle();
    else openModal('modalCycleOverlay');
  });
  document.getElementById('skipBtn')?.addEventListener('click', () => openModal('modalSkipOverlay'));
  document.getElementById('resetProg')?.addEventListener('click', () => openModal('modalCycleOverlay'));
  document.getElementById('resetDefi')?.addEventListener('click', resetDaily);
  document.getElementById('resetRuns')?.addEventListener('click', () => openModal('modalRunsOverlay'));
  document.getElementById('resetStats')?.addEventListener('click', () => openModal('modalStatsOverlay'));
  document.getElementById('resetAll')?.addEventListener('click', () => openModal('modalOverlay'));
  document.getElementById('runSaveBtn')?.addEventListener('click', saveRun);
  document.getElementById('weightModalCancel')?.addEventListener('click', closeWeightModal);
  document.getElementById('weightModalConfirm')?.addEventListener('click', saveWeightEntry);
  document.getElementById('modalSkipCancel')?.addEventListener('click', () => closeModal('modalSkipOverlay'));
  document.getElementById('modalSkipConfirm')?.addEventListener('click', skipCurrentWorkout);
  document.getElementById('modalCycleCancel')?.addEventListener('click', () => closeModal('modalCycleOverlay'));
  document.getElementById('modalCycleConfirm')?.addEventListener('click', resetProgram);
  document.getElementById('modalRunsCancel')?.addEventListener('click', () => closeModal('modalRunsOverlay'));
  document.getElementById('modalRunsConfirm')?.addEventListener('click', resetRuns);
  document.getElementById('modalStatsCancel')?.addEventListener('click', () => closeModal('modalStatsOverlay'));
  document.getElementById('modalStatsConfirm')?.addEventListener('click', resetStats);
  document.getElementById('modalCancel')?.addEventListener('click', () => closeModal('modalOverlay'));
  document.getElementById('modalConfirm')?.addEventListener('click', resetAllData);

  ['runDist', 'runMin', 'runSec'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', renderRunPreview);
  });
}

ensureDailyState();
syncCurrentDay();
recomputeStreak();
bindCoreEvents();
updateAllCore();

window.switchTab = switchTab;
window.toggleHardcore = toggleHardcore;
window.confirmDay = confirmDay;
window.toggleDayOpen = toggleDayOpen;
window.toggleExercise = toggleExercise;
window.openWeightModal = openWeightModal;
window.startTimer = startTimer;
window.stopTimer = stopTimer;
window.exportData = exportData;
window.handleImport = handleImport;
window.closeHardcoreFail = closeHardcoreFail;
window.closeLevelUpModal = closeLevelUpModal;
window.updateChallenge = updateChallenge;
window.deleteRun = deleteRun;
