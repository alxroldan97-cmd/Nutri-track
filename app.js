/* ---------- Iconos propios (SVG inline, sin depender de internet) ---------- */
const ICONS = {
  carrot: '<path d="M12 8l4 12-8 0z"/><path d="M12 8V3"/><path d="M9 4l2 2"/><path d="M15 4l-2 2"/>',
  apple: '<circle cx="12" cy="13" r="7"/><path d="M12 6V3"/><path d="M12 4c1.5-1.5 3-1.5 4 0"/>',
  bread: '<rect x="3" y="9" width="18" height="10" rx="5"/><path d="M8 9c0-3 1-6 4-6s4 3 4 6"/>',
  seeding: '<circle cx="12" cy="17" r="2"/><path d="M12 15V9"/><path d="M12 9c-3 0-5-2-5-5 3 0 5 2 5 5z"/>',
  meat: '<path d="M8 3c4-2 9 1 9 6 0 3-2 5-5 6l-3 6-3-1 2-5c-2-1-3-3-3-6 0-2 1-4 3-6z"/>',
  milk: '<path d="M9 2h6v3l2 3v12a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V8l2-3z"/>',
  droplet: '<path d="M12 2s7 8.5 7 13a7 7 0 0 1-14 0c0-4.5 7-13 7-13z"/>',
  candy: '<rect x="9" y="9" width="6" height="6" transform="rotate(45 12 12)"/>',
  check: '<path d="M20 6L9 17l-5-5"/>',
  xmark: '<path d="M18 6L6 18"/><path d="M6 6l12 12"/>',
  pin: '<path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/>',
  pencil: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z"/><path d="M15 5l4 4"/>',
  chevronDown: '<path d="M6 9l6 6 6-6"/>'
};

function iconSvg(name, size) {
  const s = size || 18;
  return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ''}</svg>`;
}

/* ---------- Estado y persistencia ---------- */
const STORAGE_KEY = 'nutriTrackData';

function makeId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

/* Construye la fecha en horario LOCAL (no UTC). Antes usabamos toISOString(),
   que convierte a UTC y adelantaba el "dia" varias horas antes de la
   medianoche real, provocando que los registros parecieran borrarse. */
function todayStr(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function dateFromStr(str) {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function defaultData() {
  return {
    profile: {
      setupComplete: false,
      sex: 'M',
      age: 28,
      height: 175,
      targetWeight: 74,
      pace: 0.5,
      restingHR: null,
      bodyFatCurrent: 22.9,
      bodyFatTarget: 19,
      autoBackupEnabled: true,
      lastBackupPromptDate: null,
      notificationsEnabled: false
    },
    weights: [],
    meals: [],
    workouts: [],
    smaeLog: [],
    reminderChecks: [],
    notifiedLog: [],
    mealPresets: [],
    pinnedFoods: []
  };
}

const DIET_PRESETS_SEED = [
  {
    "key": "desayuno",
    "name": "Desayuno (Dieta 1)",
    "items": [
      {
        "name": "Huevo",
        "kcal": 68,
        "protein": 6,
        "carbs": 1,
        "fat": 5,
        "group": "Origen animal",
        "qty": 0.87
      },
      {
        "name": "Claras de huevo (2)",
        "kcal": 29,
        "protein": 6,
        "carbs": 0,
        "fat": 0,
        "group": "Origen animal",
        "qty": 0.57
      },
      {
        "name": "Champiñon",
        "kcal": 16,
        "protein": 2,
        "carbs": 2,
        "fat": 0,
        "group": "Verduras",
        "qty": 0.87
      },
      {
        "name": "Tortilla de maiz (2)",
        "kcal": 114,
        "protein": 3,
        "carbs": 23,
        "fat": 1,
        "group": "Cereales y tuberculos",
        "qty": 1.73
      },
      {
        "name": "Aguacate (1/3 pieza)",
        "kcal": 56,
        "protein": 1,
        "carbs": 3,
        "fat": 5,
        "group": "Aceites y grasas",
        "qty": 0.58
      },
      {
        "name": "Leche de almendra (1/2 taza)",
        "kcal": 17,
        "protein": 1,
        "carbs": 1,
        "fat": 1,
        "group": "Leche",
        "qty": 0.43
      },
      {
        "name": "Fresa",
        "kcal": 39,
        "protein": 1,
        "carbs": 10,
        "fat": 0,
        "group": "Frutas",
        "qty": 0.87
      }
    ]
  },
  {
    "key": "colacion_am",
    "name": "Colación media mañana (Dieta 1)",
    "items": [
      {
        "name": "Tostada horneada (2)",
        "kcal": 134,
        "protein": 3,
        "carbs": 27,
        "fat": 1,
        "group": "Cereales y tuberculos",
        "qty": 1.73
      },
      {
        "name": "Atun en agua (1 sobre)",
        "kcal": 61,
        "protein": 14,
        "carbs": 0,
        "fat": 1,
        "group": "Origen animal",
        "qty": 1.04
      }
    ]
  },
  {
    "key": "comida",
    "name": "Comida (Dieta 1)",
    "items": [
      {
        "name": "Pechuga de pollo",
        "kcal": 215,
        "protein": 41,
        "carbs": 0,
        "fat": 4,
        "group": "Origen animal",
        "qty": 1.86
      },
      {
        "name": "Calabaza",
        "kcal": 23,
        "protein": 1,
        "carbs": 6,
        "fat": 0,
        "group": "Verduras",
        "qty": 0.87
      },
      {
        "name": "Espinaca (2 tazas)",
        "kcal": 24,
        "protein": 3,
        "carbs": 4,
        "fat": 0,
        "group": "Verduras",
        "qty": 1.73
      },
      {
        "name": "Arroz al vapor (1 taza)",
        "kcal": 101,
        "protein": 2,
        "carbs": 22,
        "fat": 0,
        "group": "Cereales y tuberculos",
        "qty": 0.87
      },
      {
        "name": "Tortilla de maiz",
        "kcal": 56,
        "protein": 2,
        "carbs": 11,
        "fat": 1,
        "group": "Cereales y tuberculos",
        "qty": 0.87
      },
      {
        "name": "Lenteja cocida (1/2 taza)",
        "kcal": 61,
        "protein": 4,
        "carbs": 10,
        "fat": 0,
        "group": "Leguminosas",
        "qty": 0.43
      },
      {
        "name": "Melon",
        "kcal": 44,
        "protein": 1,
        "carbs": 10,
        "fat": 0,
        "group": "Frutas",
        "qty": 0.87
      },
      {
        "name": "Almendra (10 piezas)",
        "kcal": 75,
        "protein": 3,
        "carbs": 3,
        "fat": 7,
        "group": "Aceites y grasas",
        "qty": 0.87
      }
    ]
  },
  {
    "key": "colacion_pm",
    "name": "Colación media tarde (Dieta 1)",
    "items": [
      {
        "name": "Manzana verde",
        "kcal": 59,
        "protein": 0,
        "carbs": 16,
        "fat": 0,
        "group": "Frutas",
        "qty": 0.87
      },
      {
        "name": "Jicama rallada (1 taza)",
        "kcal": 33,
        "protein": 1,
        "carbs": 8,
        "fat": 0,
        "group": "Verduras",
        "qty": 0.87
      }
    ]
  },
  {
    "key": "cena",
    "name": "Cena (Dieta 1)",
    "items": [
      {
        "name": "Avena (1/2 taza)",
        "kcal": 68,
        "protein": 3,
        "carbs": 11,
        "fat": 1,
        "group": "Cereales y tuberculos",
        "qty": 0.43
      },
      {
        "name": "Leche de almendra (1/2 taza)",
        "kcal": 17,
        "protein": 1,
        "carbs": 1,
        "fat": 1,
        "group": "Leche",
        "qty": 0.43
      },
      {
        "name": "Almendra (10 piezas)",
        "kcal": 75,
        "protein": 3,
        "carbs": 3,
        "fat": 7,
        "group": "Aceites y grasas",
        "qty": 0.87
      },
      {
        "name": "Lechuga (3 tazas)",
        "kcal": 31,
        "protein": 3,
        "carbs": 6,
        "fat": 0,
        "group": "Verduras",
        "qty": 2.6
      },
      {
        "name": "Jitomate (1 rebanado)",
        "kcal": 16,
        "protein": 1,
        "carbs": 3,
        "fat": 0,
        "group": "Verduras",
        "qty": 0.87
      },
      {
        "name": "Huevo duro (2)",
        "kcal": 134,
        "protein": 11,
        "carbs": 1,
        "fat": 10,
        "group": "Origen animal",
        "qty": 1.73
      },
      {
        "name": "Tostada horneada (2)",
        "kcal": 134,
        "protein": 3,
        "carbs": 27,
        "fat": 1,
        "group": "Cereales y tuberculos",
        "qty": 1.73
      }
    ]
  }
];


function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultData();
    const parsed = JSON.parse(raw);
    const merged = Object.assign(defaultData(), parsed, {
      profile: Object.assign(defaultData().profile, parsed.profile || {})
    });
    /* Migracion unica: aplica la meta de tu consulta del 01-ago-2026
       (peso objetivo -6kg, grasa corporal 22.9% -> 19%). No pisa nada si
       ya la aplicaste o la ajustaste tu mismo despues. */
    if (!merged.profile.nutriConsultApplied) {
      merged.profile.targetWeight = 68.8;
      merged.profile.bodyFatCurrent = 22.9;
      merged.profile.bodyFatTarget = 19;
      merged.profile.nutriConsultApplied = true;
    }
    /* Migracion: asegura que cada registro tenga id, para poder editarlo/borrarlo. */
    merged.meals.forEach(m => { if (!m.id) m.id = makeId(); });
    merged.workouts.forEach(w => { if (!w.id) w.id = makeId(); });
    merged.weights.forEach(w => { if (!w.id) w.id = makeId(); });
    merged.mealPresets.forEach(p => { if (!p.id) p.id = makeId(); });
    merged.pinnedFoods = merged.pinnedFoods || [];
    /* Migracion unica: precarga tus 5 comidas de la Dieta 1 (1700 kcal) como
       "Comidas" guardadas, listas para agregar con un toque. Solo se hace una
       vez; si despues borras alguna, no vuelve a aparecer sola. */
    if (!merged.profile.dietPresetsSeeded) {
      merged.mealPresets = DIET_PRESETS_SEED.map(p => ({
        id: makeId(),
        name: p.name,
        source: 'diet',
        dietKey: p.key,
        pinned: true,
        items: p.items.map(i => ({ ...i }))
      })).concat(merged.mealPresets);
      merged.profile.dietPresetsSeeded = true;
    }
    /* Migracion: "pinned" controla si una comida guardada se muestra en el
       panel configurable de "Tu dieta de hoy" del dashboard. Las 5 comidas
       de la Dieta 1 ya se mostraban ahi, asi que quedan ancladas por
       default; el resto de tus comidas guardadas no, hasta que las anclas
       tu mismo con el boton de pin. */
    merged.mealPresets.forEach(p => { if (typeof p.pinned !== 'boolean') p.pinned = (p.source === 'diet'); });
    return merged;
  } catch (e) {
    return defaultData();
  }
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

let state = loadData();

/* Refresca todo lo que puede haber cambiado tras agregar/editar/borrar un
   registro, incluyendo el modal de detalle de dia si esta abierto. */
function afterDataChange(dateStr) {
  saveData();
  renderDashboard();
  renderRecentMeals();
  renderRecentWorkouts();
  renderFrequentFoods();
  renderMealPresets();
  renderGroups();
  const historyScreen = document.getElementById('screen-history');
  if (historyScreen && historyScreen.classList.contains('active')) renderHistory();
  const modal = document.getElementById('day-detail-modal');
  if (modal && modal.classList.contains('open') && dateStr && modal.dataset.date === dateStr) {
    openDayDetail(dateStr);
  }
}

/* ---------- Fecha seleccionada para registrar (Agregar comida / Entrenamiento) ---------- */
/* Permite navegar a dias anteriores para registrar ahi en vez de forzosamente "hoy". */
let selectedDate = todayStr();

function formatDateLabel(str) {
  const today = todayStr();
  if (str === today) return 'Hoy';
  const y = dateFromStr(today);
  y.setDate(y.getDate() - 1);
  if (str === todayStr(y)) return 'Ayer';
  return dateFromStr(str).toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric', month: 'short' });
}

function shiftSelectedDate(delta) {
  const d = dateFromStr(selectedDate);
  d.setDate(d.getDate() + delta);
  const next = todayStr(d);
  if (next > todayStr()) return; // no se permite navegar al futuro
  selectedDate = next;
  refreshDateNav();
}

function refreshDateNav() {
  const label = formatDateLabel(selectedDate);
  const isToday = selectedDate === todayStr();
  document.querySelectorAll('.date-nav-label').forEach(el => { el.textContent = label; });
  document.querySelectorAll('.date-nav-next').forEach(el => { el.classList.toggle('disabled', isToday); });
  const recentLabel = document.getElementById('recent-meals-label');
  if (recentLabel) recentLabel.textContent = isToday ? 'Hoy' : label;
  const workoutLabel = document.getElementById('recent-workouts-label');
  if (workoutLabel) workoutLabel.textContent = isToday ? 'Entrenamientos de hoy' : `Entrenamientos - ${label}`;
  renderRecentMeals();
  renderRecentWorkouts();
  renderFrequentFoods();
  renderMealPresets();
  renderGroups();
}

/* ---------- Utilidades de fecha ---------- */
function startOfWeek(date = new Date()) {
  const d = new Date(date);
  const day = (d.getDay() + 6) % 7; // lunes = 0
  d.setDate(d.getDate() - day);
  d.setHours(0, 0, 0, 0);
  return d;
}

function weekDates(date = new Date()) {
  const start = startOfWeek(date);
  const arr = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    arr.push(todayStr(d));
  }
  return arr;
}

const DAY_LETTERS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

/* ---------- Calculos nutricionales ---------- */
function getLatestWeight() {
  if (state.weights.length === 0) return null;
  const sorted = [...state.weights].sort((a, b) => a.date.localeCompare(b.date));
  return sorted[sorted.length - 1].kg;
}

function calcBMR(profile, weightKg) {
  const base = 10 * weightKg + 6.25 * profile.height - 5 * profile.age;
  return profile.sex === 'M' ? base + 5 : base - 161;
}

function workoutsThisWeekCount() {
  const days = weekDates();
  const daysWithWorkout = new Set(
    state.workouts.filter(w => days.includes(w.date)).map(w => w.date)
  );
  return daysWithWorkout.size;
}

function activityFactor(count) {
  if (count >= 5) return 1.725;
  if (count >= 3) return 1.55;
  if (count >= 1) return 1.375;
  return 1.2;
}

function calcDeficitPerDay(profile) {
  return (profile.pace * 7700) / 7;
}

/* Plan calibrado a tu dieta real (Gerardo Gonzalez, personal trainer and
   nutritional coach, consulta del 01-ago-2026): 1700 kcal/dia con deficit
   calorico para quema de grasa, y porciones exactas por grupo del dia. */
function calcPlan() {
  const profile = state.profile;
  const weight = getLatestWeight() || profile.targetWeight;
  const bmr = calcBMR(profile, weight);
  const factor = activityFactor(workoutsThisWeekCount());
  const tdee = bmr * factor;
  const deficitPerDay = calcDeficitPerDay(profile);
  const direction = profile.targetWeight < weight - 0.1 ? -1 : (profile.targetWeight > weight + 0.1 ? 1 : 0);

  const dailyGoal = 1700;

  const proteinG = Math.round((dailyGoal * 0.3) / 4);
  const carbsG = Math.round((dailyGoal * 0.4) / 4);
  const fatG = Math.round((dailyGoal * 0.3) / 9);

  const cerealesPortions = 8;
  const leguminosasPortions = 1;
  const lacteosPortions = 2;
  const animalPortions = 7;
  const verdurasPortions = 7;
  const frutasPortions = 3;
  const aceitesPortions = 3;
  const azucaresPortions = 0;

  const weightDiff = Math.abs(weight - profile.targetWeight);
  const daysToGoal =
    deficitPerDay > 0 && weightDiff > 0.1
      ? Math.ceil((weightDiff * 7700) / deficitPerDay)
      : 0;

  const maxHR = 208 - 0.7 * profile.age;
  let hrLow, hrHigh;
  if (profile.restingHR) {
    hrLow = Math.round(profile.restingHR + 0.6 * (maxHR - profile.restingHR));
    hrHigh = Math.round(profile.restingHR + 0.75 * (maxHR - profile.restingHR));
  } else {
    hrLow = Math.round(maxHR * 0.6);
    hrHigh = Math.round(maxHR * 0.75);
  }

  return {
    weight, bmr: Math.round(bmr), tdee: Math.round(tdee), deficitPerDay: Math.round(deficitPerDay),
    dailyGoal, direction, proteinG, carbsG, fatG,
    cerealesPortions, lacteosPortions, verdurasPortions, frutasPortions,
    leguminosasPortions, animalPortions, aceitesPortions, azucaresPortions,
    daysToGoal, hrLow, hrHigh
  };
}

/* ---------- Totales del dia ---------- */
function mealsForDate(date) {
  return state.meals.filter(m => m.date === date);
}

function dayTotals(date) {
  const meals = mealsForDate(date);
  return meals.reduce(
    (acc, m) => {
      acc.kcal += m.kcal || 0;
      acc.protein += m.protein || 0;
      acc.carbs += m.carbs || 0;
      acc.fat += m.fat || 0;
      return acc;
    },
    { kcal: 0, protein: 0, carbs: 0, fat: 0 }
  );
}

function smaeCountForDate(date, group) {
  return state.smaeLog
    .filter(s => s.date === date && s.group === group)
    .reduce((acc, s) => acc + s.count, 0);
}

function workoutsForDate(date) {
  return state.workouts.filter(w => w.date === date);
}

function METS() {
  return {
    Pecho: 5, Biceps: 4, Triceps: 4, Pierna: 6,
    Espalda: 5, Hombro: 4, Cardio: 8, Natacion: 9
  };
}

function estimateKcalBurned(muscles, durationMin, weightKg) {
  const mets = METS();
  if (!muscles.length) return 0;
  const avgMet = muscles.reduce((a, m) => a + (mets[m] || 5), 0) / muscles.length;
  return Math.round((avgMet * 3.5 * weightKg / 200) * durationMin);
}

/* ---------- Render: dot indicators ---------- */
function dots(current, goal) {
  const total = 5;
  const filled = Math.max(0, Math.min(total, Math.round((current / goal) * total)));
  return '●'.repeat(filled) + '○'.repeat(total - filled);
}

/* ---------- Navegacion ---------- */
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const el = document.getElementById(id);
  if (el) el.classList.add('active');
  document.querySelectorAll('.tab-item').forEach(t => t.classList.remove('active'));
  const tab = document.querySelector(`.tab-item[data-target="${id}"]`);
  if (tab) tab.classList.add('active');
  if (id === 'screen-dashboard') renderDashboard();
  if (id === 'screen-groups') renderGroups();
  if (id === 'screen-history') renderHistory();
  if (id === 'screen-settings') renderSettings();
  if (id === 'screen-add' || id === 'screen-workout') refreshDateNav();
  window.scrollTo(0, 0);
}

/* ---------- Render: Dashboard ---------- */
function renderDashboard() {
  const plan = calcPlan();
  const today = todayStr();
  const totals = dayTotals(today);

  const pct = Math.max(0, Math.min(1, totals.kcal / plan.dailyGoal));
  const circumference = 326.7;
  const offset = circumference * (1 - pct);
  document.getElementById('ring-progress').setAttribute('stroke-dashoffset', offset.toFixed(1));
  document.getElementById('ring-kcal').textContent = Math.round(totals.kcal);
  document.getElementById('ring-goal').textContent = `de ${plan.dailyGoal} kcal`;

  renderMacroPortions(plan, today);

  document.getElementById('weight-value').textContent = plan.weight ? `${plan.weight.toFixed(1)} kg` : 'Sin datos';
  const wSpark = document.getElementById('weight-sparkline');
  const sorted = [...state.weights].sort((a, b) => a.date.localeCompare(b.date)).slice(-7);
  if (sorted.length > 1) {
    const vals = sorted.map(w => w.kg);
    const min = Math.min(...vals), max = Math.max(...vals);
    const range = max - min || 1;
    const pts = sorted.map((w, i) => {
      const x = (i / (sorted.length - 1)) * 100;
      const y = 24 - ((w.kg - min) / range) * 20 - 2;
      return `${x},${y.toFixed(1)}`;
    }).join(' ');
    wSpark.setAttribute('points', pts);
  } else {
    wSpark.setAttribute('points', '0,14 100,14');
  }

  document.getElementById('hr-zone').textContent = `${plan.hrLow}-${plan.hrHigh}`;

  document.getElementById('days-to-goal').textContent = plan.daysToGoal > 0 ? `${plan.daysToGoal} dias para tu meta` : 'Meta alcanzada';

  const streakEl = document.getElementById('streak-list');
  streakEl.innerHTML = '';
  const days = weekDates();
  let weekKcal = 0;
  days.forEach((d, i) => {
    const workouts = workoutsForDate(d);
    const trained = workouts.length > 0;
    const muscles = [...new Set(workouts.flatMap(w => w.muscles))];
    const kcalDay = workouts.reduce((a, w) => a + (w.kcal || 0), 0);
    weekKcal += kcalDay;
    const row = document.createElement('div');
    row.className = 'streak-row';
    row.innerHTML = `
      <div class="day-badge ${trained ? 'trained' : ''}">${DAY_LETTERS[i]}</div>
      <div class="streak-chips">${trained ? muscles.map(m => `<span class="chip">${m}</span>`).join('') : '<span class="muted-text">Descanso</span>'}</div>
      <span class="streak-kcal">${trained ? kcalDay + ' kcal' : '-'}</span>
    `;
    streakEl.appendChild(row);
  });
  document.getElementById('week-kcal-total').textContent = `Semana: ${Math.round(weekKcal)} kcal`;
  document.getElementById('week-objective').textContent = `Objetivo -${Math.round(plan.deficitPerDay * 7)} kcal/sem`;

  renderMacroDonut(totals);
  renderCalorieWeekBars(plan);
  renderWorkoutWeekBars();
  renderMacroTrend(plan);
  renderReminders(today);
  renderDietChecklist(today);
  maybeShowBackupBanner();
  checkDueReminders();
}

/* ---------- Dona de macros de hoy (grasa / carbohidratos / proteina) ---------- */
function renderMacroDonut(totals) {
  const svg = document.getElementById('macro-donut-svg');
  const legend = document.getElementById('macro-donut-legend');
  if (!svg) return;
  const proteinKcal = Math.max(0, (totals.protein || 0) * 4);
  const carbsKcal = Math.max(0, (totals.carbs || 0) * 4);
  const fatKcal = Math.max(0, (totals.fat || 0) * 9);
  const sum = proteinKcal + carbsKcal + fatKcal;
  const segs = [
    { label: 'Proteina', kcal: proteinKcal, color: '#4F8A2E' },
    { label: 'Carbohidratos', kcal: carbsKcal, color: '#A06A0E' },
    { label: 'Grasa', kcal: fatKcal, color: '#1D6FB0' }
  ];
  const r = 26, cx = 31, cy = 31, strokeW = 9;
  const circumference = 2 * Math.PI * r;
  let offsetAcc = 0;
  svg.innerHTML = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--border)" stroke-width="${strokeW}"/>`;
  if (sum > 0) {
    segs.forEach(s => {
      const frac = s.kcal / sum;
      if (frac <= 0) return;
      const len = circumference * frac;
      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('cx', cx); circle.setAttribute('cy', cy); circle.setAttribute('r', r);
      circle.setAttribute('fill', 'none'); circle.setAttribute('stroke', s.color);
      circle.setAttribute('stroke-width', strokeW);
      circle.setAttribute('stroke-dasharray', `${len.toFixed(1)} ${(circumference - len).toFixed(1)}`);
      circle.setAttribute('stroke-dashoffset', (-offsetAcc).toFixed(1));
      circle.setAttribute('transform', `rotate(-90 ${cx} ${cy})`);
      svg.appendChild(circle);
      offsetAcc += len;
    });
  }
  if (legend) {
    legend.innerHTML = segs.map(s => {
      const pct = sum > 0 ? Math.round((s.kcal / sum) * 100) : 0;
      return `<div class="macro-donut-item"><span class="macro-donut-name"><span class="macro-donut-dot" style="background:${s.color}"></span>${s.label}</span><span class="macro-donut-pct">${pct}%</span></div>`;
    }).join('');
  }
}

/* ---------- Barras semanales (Calorias y Entrenamiento), L-M-X-J-V-S-D ---------- */
function renderCalorieWeekBars(plan) {
  const days = weekDates();
  const bars = days.map((d, i) => {
    const t = dayTotals(d);
    return { label: DAY_LETTERS[i], ratio: t.kcal > 0 ? t.kcal / plan.dailyGoal : null };
  });
  renderBarsInto('calorie-week-bars', bars);
  renderCalorieWeekCheck(bars);
}

/* Paloma por dia cuando cierras entre -10% y +10% de tu meta de calorias,
   para ver de un vistazo que dias de la semana diste en el objetivo. */
function renderCalorieWeekCheck(bars) {
  const el = document.getElementById('calorie-week-check');
  if (!el) return;
  el.innerHTML = '';
  bars.forEach(b => {
    const hasData = b.ratio !== null;
    const ok = hasData && b.ratio >= 0.9 && b.ratio <= 1.1;
    const dot = document.createElement('div');
    dot.className = 'compliance-dot-col';
    dot.innerHTML = `<span class="compliance-dot ${hasData ? (ok ? 'ok' : 'bad') : 'empty'}">${hasData ? iconSvg(ok ? 'check' : 'xmark', 9) : ''}</span>`;
    el.appendChild(dot);
  });
}

function renderWorkoutWeekBars() {
  const el = document.getElementById('workout-week-bars');
  if (!el) return;
  const days = weekDates();
  const REF = 500; // kcal de referencia para escalar la altura de la barra
  el.innerHTML = '';
  days.forEach((d, i) => {
    const kcal = workoutsForDate(d).reduce((a, w) => a + (w.kcal || 0), 0);
    const height = kcal > 0 ? Math.max(4, Math.min(56, (kcal / REF) * 56)) : 4;
    const cls = kcal > 0 ? 'bar-ok' : 'bar-empty';
    const col = document.createElement('div');
    col.className = 'bar-col';
    col.innerHTML = `<div class="bar ${cls}" style="height:${height}px;"></div><span class="bar-label">${DAY_LETTERS[i]}</span>`;
    el.appendChild(col);
  });
}

/* ---------- Grasa corporal (meta de tu ultima consulta) ---------- */
function renderBodyFat(plan) {
  const el = document.getElementById('bodyfat-value');
  if (!el) return;
  const p = state.profile;
  el.textContent = `${p.bodyFatCurrent}% → ${p.bodyFatTarget}%`;
}

/* ---------- Recordatorios diarios de tu plan ---------- */
const REMINDERS = [
  { key: 'agua_despertar', label: '1 vaso de agua al despertar', time: '07:00' },
  { key: 'te_verde_ayunas', label: 'Te verde cargado en ayunas', time: '07:15' },
  { key: 'te_verde_entreno', label: 'Te verde antes de entrenar', time: null },
  { key: 'te_jengibre', label: 'Te de jengibre con canela (medio dia)', time: '13:00' },
  { key: 'agua_3l', label: 'Tomar 3 litros de agua en el dia', time: null }
];

function isReminderDone(date, key) {
  return state.reminderChecks.some(r => r.date === date && r.key === key);
}

function toggleReminder(date, key) {
  const idx = state.reminderChecks.findIndex(r => r.date === date && r.key === key);
  if (idx >= 0) state.reminderChecks.splice(idx, 1);
  else state.reminderChecks.push({ date, key });
  saveData();
  renderReminders(date);
}

function renderReminders(date) {
  const el = document.getElementById('reminders-list');
  if (!el) return;
  el.innerHTML = '';
  REMINDERS.forEach(r => {
    const done = isReminderDone(date, r.key);
    const row = document.createElement('div');
    row.className = 'reminder-row' + (done ? ' done' : '');
    row.innerHTML = `
      <span class="reminder-check">${done ? iconSvg('check', 13) : ''}</span>
      <span class="reminder-label">${r.label}${r.time ? `<span class="reminder-time">${r.time}</span>` : ''}</span>
    `;
    row.addEventListener('click', () => toggleReminder(date, r.key));
    el.appendChild(row);
  });
}

/* ---------- Notificaciones locales (mientras la app esta abierta) ---------- */
function requestNotifPermission() {
  if (!('Notification' in window)) {
    toast('Tu navegador no soporta notificaciones.');
    return;
  }
  Notification.requestPermission().then(perm => {
    state.profile.notificationsEnabled = perm === 'granted';
    saveData();
    renderSettings();
    toast(perm === 'granted' ? 'Notificaciones activadas.' : 'No se activaron las notificaciones.');
  });
}

function checkDueReminders() {
  if (!('Notification' in window)) return;
  if (Notification.permission !== 'granted' || !state.profile.notificationsEnabled) return;
  const today = todayStr();
  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  let changed = false;
  REMINDERS.forEach(r => {
    if (!r.time) return;
    if (isReminderDone(today, r.key)) return;
    const [h, m] = r.time.split(':').map(Number);
    if (nowMinutes < h * 60 + m) return;
    const already = state.notifiedLog.some(n => n.date === today && n.key === r.key);
    if (already) return;
    try { new Notification('AlexFit', { body: r.label, tag: r.key }); } catch (e) { /* ignore */ }
    state.notifiedLog.push({ date: today, key: r.key });
    changed = true;
  });
  if (changed) saveData();
}

/* ---------- Porciones disponibles por grupo (dashboard) ---------- */
const DOT_COLORS = ['dots-green', 'dots-coral', 'dots-amber', 'dots-purple', 'dots-teal', 'dots-blue', 'dots-gray', 'dots-pink'];

function renderMacroPortions(plan, today) {
  const listEl = document.getElementById('macro-list-groups');
  if (!listEl) return;
  listEl.innerHTML = '';
  SMAE_GROUPS.forEach((g, i) => {
    const goal = goalForGroup(plan, g.key);
    if (goal <= 0) return;
    const current = smaeCountForDate(today, g.key);
    const row = document.createElement('div');
    row.className = 'macro';
    row.innerHTML = `
      <div class="macro-top"><span class="macro-label">${g.label}</span><span class="macro-dots ${DOT_COLORS[i % DOT_COLORS.length]}">${dots(current, goal)}</span></div>
      <p class="macro-detail" style="display:none;">${current} de ${goal} porciones · quedan ${Math.max(0, goal - current)}</p>
    `;
    listEl.appendChild(row);
  });
}

/* ---------- Grafica de progreso global (peso vs meta, en el tiempo real) ---------- */
function renderProgressChart(plan) {
  const sorted = [...state.weights].sort((a, b) => a.date.localeCompare(b.date));
  const W = 340, H = 110, PAD = 6;
  const line = document.getElementById('progress-line');
  const area = document.getElementById('progress-area');
  const goalLine = document.getElementById('progress-goal-line');
  const startLabel = document.getElementById('progress-start-label');
  const goalLabel = document.getElementById('progress-goal-label');
  const summary = document.getElementById('progress-summary');

  if (sorted.length < 2) {
    line.setAttribute('points', '');
    area.setAttribute('d', '');
    goalLine.setAttribute('y1', H / 2);
    goalLine.setAttribute('y2', H / 2);
    startLabel.textContent = 'Registra tu peso varios dias';
    goalLabel.textContent = `Meta: ${state.profile.targetWeight} kg`;
    summary.textContent = 'Agrega mas registros de peso para ver tu progreso graficado en el tiempo.';
    return;
  }

  const vals = sorted.map(w => w.kg).concat([state.profile.targetWeight]);
  const min = Math.min(...vals), max = Math.max(...vals);
  const range = (max - min) || 1;
  const yFor = kg => H - PAD - ((kg - min) / range) * (H - PAD * 2);

  /* Corregido: el eje X ahora es proporcional al tiempo real transcurrido
     entre registros, no al indice. Antes, si pesabas el dia 1 y el dia 30,
     se veian pegados como si fueran consecutivos. */
  const firstTime = dateFromStr(sorted[0].date).getTime();
  const lastTime = dateFromStr(sorted[sorted.length - 1].date).getTime();
  const totalSpan = Math.max(1, lastTime - firstTime);
  const xFor = dateStr => ((dateFromStr(dateStr).getTime() - firstTime) / totalSpan) * W;

  const pts = sorted.map(w => `${xFor(w.date).toFixed(1)},${yFor(w.kg).toFixed(1)}`);
  line.setAttribute('points', pts.join(' '));

  const areaPath = `M0,${H} L${pts.join(' L')} L${W},${H} Z`;
  area.setAttribute('d', areaPath);

  const goalY = yFor(state.profile.targetWeight);
  goalLine.setAttribute('y1', goalY.toFixed(1));
  goalLine.setAttribute('y2', goalY.toFixed(1));

  const first = sorted[0].kg;
  const current = sorted[sorted.length - 1].kg;
  startLabel.textContent = `Inicio: ${first.toFixed(1)} kg`;
  goalLabel.textContent = `Meta: ${state.profile.targetWeight} kg`;

  const totalToLose = Math.abs(first - state.profile.targetWeight);
  const doneSoFar = Math.abs(first - current);
  const pctDone = totalToLose > 0 ? Math.min(100, Math.round((doneSoFar / totalToLose) * 100)) : 100;
  const direction = state.profile.targetWeight < first ? 'perdido' : 'ganado';
  summary.textContent = `Has ${direction} ${doneSoFar.toFixed(1)} kg de ${totalToLose.toFixed(1)} kg (${pctDone}% de tu meta)`;
}

/* ---------- Grafica de macros en el tiempo (ultimos 7 dias, en gramos reales) ---------- */
/* Antes se normalizaba cada macro como % de su propia meta, lo que hacia
   imposible comparar la variacion real entre proteina/carbos/grasa (cada
   una tiene una meta distinta). Ahora las 3 se grafican en una sola escala
   de gramos, con su eje vertical marcado, para ver su variacion real. */
function niceAxisStep(rough) {
  if (rough <= 0) return 10;
  const mag = Math.pow(10, Math.floor(Math.log10(rough)));
  const norm = rough / mag;
  let niceNorm;
  if (norm < 1.5) niceNorm = 1;
  else if (norm < 3) niceNorm = 2;
  else if (norm < 7) niceNorm = 5;
  else niceNorm = 10;
  return niceNorm * mag;
}

function renderMacroTrend(plan) {
  const el = document.getElementById('macro-trend-protein');
  if (!el) return;
  const dayLabels = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
  const days = [];
  const weekdays = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(todayStr(d));
    weekdays.push(dayLabels[d.getDay()]);
  }
  const protein = days.map(d => dayTotals(d).protein);
  const carbs = days.map(d => dayTotals(d).carbs);
  const fat = days.map(d => dayTotals(d).fat);

  const W = 300, H = 98, leftPad = 26, rightPad = 4, topPad = 6, bottomPad = 16;
  const plotW = W - leftPad - rightPad;
  const plotH = H - topPad - bottomPad;

  const rawMax = Math.max(1, ...protein, ...carbs, ...fat);
  const LINES = 4;
  const step = niceAxisStep(rawMax / LINES);
  const topValue = Math.ceil(rawMax / step) * step || step;

  const yFor = v => topPad + plotH - (Math.min(v, topValue) / topValue) * plotH;
  const xFor = i => leftPad + (days.length > 1 ? (i / (days.length - 1)) * plotW : plotW / 2);

  function pointsFor(vals) {
    return vals.map((v, i) => `${xFor(i).toFixed(1)},${yFor(v).toFixed(1)}`).join(' ');
  }
  document.getElementById('macro-trend-protein').setAttribute('points', pointsFor(protein));
  document.getElementById('macro-trend-carbs').setAttribute('points', pointsFor(carbs));
  document.getElementById('macro-trend-fat').setAttribute('points', pointsFor(fat));

  const gridEl = document.getElementById('macro-trend-gridlines');
  if (gridEl) {
    let html = '';
    for (let i = 0; i <= LINES; i++) {
      const val = (topValue / LINES) * i;
      const y = yFor(val);
      html += `<line x1="${leftPad}" y1="${y.toFixed(1)}" x2="${(W - rightPad).toFixed(1)}" y2="${y.toFixed(1)}" stroke="var(--border)" stroke-width="1" stroke-dasharray="${i === 0 ? '0' : '3 3'}"/>`;
      html += `<text x="${leftPad - 4}" y="${(y + 3).toFixed(1)}" text-anchor="end" font-size="8" fill="var(--text-muted)">${Math.round(val)}g</text>`;
    }
    gridEl.innerHTML = html;
  }

  const xLabelsEl = document.getElementById('macro-trend-xlabels');
  if (xLabelsEl) {
    const y = H - 3;
    xLabelsEl.innerHTML = weekdays.map((w, i) =>
      `<text x="${xFor(i).toFixed(1)}" y="${y}" text-anchor="middle" font-size="8" fill="var(--text-muted)">${w}</text>`
    ).join('');
  }
}

function openMacroTrendModal() {
  document.getElementById('macro-trend-modal').classList.add('open');
}
function closeMacroTrendModal() {
  document.getElementById('macro-trend-modal').classList.remove('open');
}

/* ---------- Toggle de macros (mostrar gramos al tocar) ---------- */
document.addEventListener('click', e => {
  const macro = e.target.closest('.macro');
  if (macro) {
    const detail = macro.querySelector('.macro-detail');
    if (detail) detail.style.display = detail.style.display === 'none' ? 'block' : 'none';
  }
});

/* ---------- Render: Grupos y equivalentes ---------- */
const SMAE_GROUPS = [
  { key: 'Verduras', label: 'Verduras', icon: 'carrot', example: '1 porcion ≈ 1 taza cruda' },
  { key: 'Frutas', label: 'Frutas', icon: 'apple', example: '1 porcion ≈ 1 pieza mediana' },
  { key: 'Cereales y tuberculos', label: 'Cereales y tuberculos', icon: 'bread', example: '1 porcion ≈ 1 tortilla o 1/2 taza' },
  { key: 'Leguminosas', label: 'Leguminosas', icon: 'seeding', example: '1 porcion ≈ 1/2 taza cocida' },
  { key: 'Origen animal', label: 'Origen animal', icon: 'meat', example: '1 porcion ≈ 30g carne/pollo/pescado' },
  { key: 'Leche', label: 'Leche', icon: 'milk', example: '1 porcion ≈ 1 taza (240ml)' },
  { key: 'Aceites y grasas', label: 'Aceites y grasas', icon: 'droplet', example: '1 porcion ≈ 1 cucharadita' },
  { key: 'Azucares', label: 'Azucares', icon: 'candy', example: '1 porcion ≈ 1 cucharada' }
];

function goalForGroup(plan, key) {
  const map = {
    'Verduras': plan.verdurasPortions,
    'Frutas': plan.frutasPortions,
    'Cereales y tuberculos': plan.cerealesPortions,
    'Leguminosas': plan.leguminosasPortions,
    'Origen animal': plan.animalPortions,
    'Leche': plan.lacteosPortions,
    'Aceites y grasas': plan.aceitesPortions,
    'Azucares': plan.azucaresPortions
  };
  return map[key] || 0;
}

function renderGroups() {
  const list = document.getElementById('groups-list');
  if (!list) return;
  const plan = calcPlan();
  const date = selectedDate;
  list.innerHTML = '';
  SMAE_GROUPS.forEach(g => {
    const goal = goalForGroup(plan, g.key);
    const current = smaeCountForDate(date, g.key);
    const row = document.createElement('div');
    row.className = 'group-row';
    row.innerHTML = `
      <span class="group-icon">${iconSvg(g.icon, 18)}</span>
      <div class="group-info">
        <p class="group-name">${g.label}</p>
        <p class="group-example">${g.example}</p>
      </div>
      <span class="group-count">${current}/${goal}</span>
      <button class="add-portion-btn" data-group="${g.key}" aria-label="Agregar porcion de ${g.label}">+</button>
    `;
    list.appendChild(row);
  });
}

document.addEventListener('click', e => {
  const btn = e.target.closest('.add-portion-btn');
  if (btn) {
    state.smaeLog.push({ date: selectedDate, group: btn.dataset.group, count: 1 });
    saveData();
    renderGroups();
  }
});

/* ---------- Render: Historial (cumplimiento calorico) ---------- */
function complianceFor(date, plan) {
  const totals = dayTotals(date);
  if (totals.kcal <= 0) return null;
  const ratio = totals.kcal / plan.dailyGoal;
  return ratio >= 0.85 && ratio <= 1.1;
}

function renderHistory() {
  const plan = calcPlan();
  const listEl = document.getElementById('compliance-list');
  listEl.innerHTML = '';
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = todayStr(d);
    const totals = dayTotals(dateStr);
    const hasData = totals.kcal > 0;
    const ok = hasData ? complianceFor(dateStr, plan) : null;
    const row = document.createElement('div');
    row.className = 'compliance-row';
    row.dataset.date = dateStr;
    const label = d.toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric' });
    row.innerHTML = `
      <span class="compliance-icon ${hasData ? (ok ? 'ok' : 'bad') : 'empty'}">${hasData ? iconSvg(ok ? 'check' : 'xmark', 14) : '—'}</span>
      <span class="compliance-day">${label}</span>
      <span class="compliance-kcal muted-text">${hasData ? Math.round(totals.kcal) + ' / ' + plan.dailyGoal + ' kcal' : 'Sin registros'}</span>
    `;
    listEl.appendChild(row);
  }
  renderMonthlyBars(plan);
  renderYearlyBars(plan);
  renderProgressChart(plan);
  renderBodyFat(plan);
}

function barsForRange(startDate, endDate, plan) {
  let sum = 0, count = 0;
  const d = new Date(startDate);
  while (d <= endDate) {
    const t = dayTotals(todayStr(d));
    if (t.kcal > 0) { sum += t.kcal; count++; }
    d.setDate(d.getDate() + 1);
  }
  if (count === 0) return null;
  return (sum / count) / plan.dailyGoal;
}

function renderBarsInto(elId, bars) {
  const el = document.getElementById(elId);
  el.innerHTML = '';
  bars.forEach(b => {
    const height = b.ratio === null ? 4 : Math.max(4, Math.min(56, b.ratio * 48));
    const cls = b.ratio === null ? 'bar-empty' : (b.ratio >= 0.85 && b.ratio <= 1.1 ? 'bar-ok' : 'bar-bad');
    const col = document.createElement('div');
    col.className = 'bar-col';
    col.innerHTML = `<div class="bar ${cls}" style="height:${height}px;"></div><span class="bar-label">${b.label}</span>`;
    el.appendChild(col);
  });
}

function renderMonthlyBars(plan) {
  const now = new Date();
  const year = now.getFullYear(), month = now.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const bars = [];
  let cur = new Date(firstDay);
  let weekNum = 1;
  while (cur <= lastDay) {
    const weekStart = new Date(cur);
    const weekEnd = new Date(cur);
    weekEnd.setDate(weekEnd.getDate() + (6 - ((weekEnd.getDay() + 6) % 7)));
    if (weekEnd > lastDay) weekEnd.setTime(lastDay.getTime());
    const ratio = barsForRange(weekStart, weekEnd, plan);
    bars.push({ label: `S${weekNum}`, ratio });
    cur = new Date(weekEnd);
    cur.setDate(cur.getDate() + 1);
    weekNum++;
  }
  renderBarsInto('monthly-bars', bars);
}

function renderYearlyBars(plan) {
  const year = new Date().getFullYear();
  const MESES = ['E', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
  const bars = MESES.map((label, m) => {
    const first = new Date(year, m, 1);
    const last = new Date(year, m + 1, 0);
    if (first > new Date()) return { label, ratio: null };
    const ratio = barsForRange(first, last, plan);
    return { label, ratio };
  });
  renderBarsInto('yearly-bars', bars);
}

function openDayDetail(dateStr) {
  const totals = dayTotals(dateStr);
  const meals = mealsForDate(dateStr);
  const workouts = workoutsForDate(dateStr);
  const weightEntry = state.weights.find(w => w.date === dateStr);
  document.getElementById('day-detail-title').textContent = dateFromStr(dateStr).toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' });
  document.getElementById('day-detail-summary').textContent = totals.kcal > 0
    ? `${Math.round(totals.kcal)} kcal · P ${Math.round(totals.protein)}g · C ${Math.round(totals.carbs)}g · G ${Math.round(totals.fat)}g`
    : 'Sin comidas registradas';
  const list = document.getElementById('day-detail-list');
  list.innerHTML = '';

  if (weightEntry) {
    const row = document.createElement('div');
    row.className = 'food-row';
    row.innerHTML = `<span class="food-name">Peso registrado</span><div style="display:flex;align-items:center;gap:6px;"><span class="group-example">${weightEntry.kg} kg</span><button class="row-delete-btn" data-delete-weight="${weightEntry.id}" aria-label="Eliminar">${iconSvg('xmark', 13)}</button></div>`;
    list.appendChild(row);
  }
  if (meals.length === 0 && workouts.length === 0 && !weightEntry) {
    list.innerHTML = '<p class="muted-text" style="padding:8px 4px;">Sin registros ese dia.</p>';
  } else {
    meals.forEach(m => {
      const row = document.createElement('div');
      row.className = 'food-row editable-row';
      row.innerHTML = `<span class="food-name" data-edit="${m.id}">${m.name}</span><div style="display:flex;align-items:center;gap:6px;"><span class="group-example">${m.kcal} kcal</span><button class="row-delete-btn" data-delete-meal="${m.id}" aria-label="Eliminar">${iconSvg('xmark', 13)}</button></div>`;
      list.appendChild(row);
    });
    workouts.forEach(w => {
      const row = document.createElement('div');
      row.className = 'food-row';
      row.innerHTML = `<span class="food-name">Entreno: ${w.muscles.join(', ')}</span><div style="display:flex;align-items:center;gap:6px;"><span class="group-example">${w.kcal} kcal · ${w.duration} min</span><button class="row-delete-btn" data-delete-workout="${w.id}" aria-label="Eliminar">${iconSvg('xmark', 13)}</button></div>`;
      list.appendChild(row);
    });
  }
  const weightBtn = document.getElementById('day-detail-weight-btn');
  weightBtn.textContent = weightEntry ? 'Editar peso de este dia' : 'Agregar peso de este dia';
  weightBtn.dataset.date = dateStr;

  const modal = document.getElementById('day-detail-modal');
  modal.dataset.date = dateStr;
  modal.classList.add('open');
}

document.addEventListener('click', e => {
  const row = e.target.closest('.compliance-row');
  if (row) openDayDetail(row.dataset.date);
});

/* ---------- Editar / borrar registros ---------- */
function deleteMeal(id) {
  const m = state.meals.find(x => x.id === id);
  state.meals = state.meals.filter(x => x.id !== id);
  /* Si este registro vino de marcar un alimento de tu dieta en el dashboard,
     tambien se desmarca para que el checklist quede consistente. */
  state.reminderChecks = state.reminderChecks.filter(r => r.mealId !== id);
  afterDataChange(m ? m.date : null);
  toast('Comida eliminada.');
}

function deleteWorkout(id) {
  const w = state.workouts.find(x => x.id === id);
  state.workouts = state.workouts.filter(x => x.id !== id);
  afterDataChange(w ? w.date : null);
  toast('Entrenamiento eliminado.');
}

function deleteWeight(id) {
  const w = state.weights.find(x => x.id === id);
  state.weights = state.weights.filter(x => x.id !== id);
  afterDataChange(w ? w.date : null);
  toast('Peso eliminado.');
}

let editingMealId = null;

function openMealEdit(id) {
  const m = state.meals.find(x => x.id === id);
  if (!m) return;
  editingMealId = id;
  document.getElementById('meal-edit-name').value = m.name;
  document.getElementById('meal-edit-kcal').value = m.kcal;
  document.getElementById('meal-edit-protein').value = m.protein;
  document.getElementById('meal-edit-carbs').value = m.carbs;
  document.getElementById('meal-edit-fat').value = m.fat;
  document.getElementById('meal-edit-modal').classList.add('open');
}

function closeMealEdit() {
  document.getElementById('meal-edit-modal').classList.remove('open');
  editingMealId = null;
}

function saveMealEdit() {
  const m = state.meals.find(x => x.id === editingMealId);
  if (!m) return;
  m.name = document.getElementById('meal-edit-name').value.trim() || m.name;
  m.kcal = Number(document.getElementById('meal-edit-kcal').value) || 0;
  m.protein = Number(document.getElementById('meal-edit-protein').value) || 0;
  m.carbs = Number(document.getElementById('meal-edit-carbs').value) || 0;
  m.fat = Number(document.getElementById('meal-edit-fat').value) || 0;
  const dateStr = m.date;
  closeMealEdit();
  afterDataChange(dateStr);
  toast('Comida actualizada.');
}

function deleteMealEdit() {
  if (editingMealId) {
    const id = editingMealId;
    closeMealEdit();
    deleteMeal(id);
  }
}

document.addEventListener('click', e => {
  const delMeal = e.target.closest('[data-delete-meal]');
  if (delMeal) { e.stopPropagation(); deleteMeal(delMeal.dataset.deleteMeal); return; }
  const delWorkout = e.target.closest('[data-delete-workout]');
  if (delWorkout) { e.stopPropagation(); deleteWorkout(delWorkout.dataset.deleteWorkout); return; }
  const delWeight = e.target.closest('[data-delete-weight]');
  if (delWeight) { e.stopPropagation(); deleteWeight(delWeight.dataset.deleteWeight); return; }
  const editEl = e.target.closest('[data-edit]');
  if (editEl) { openMealEdit(editEl.dataset.edit); return; }
});

/* ---------- Render: Ajustes ---------- */
function renderSettings() {
  const p = state.profile;
  document.getElementById('set-sex').value = p.sex;
  document.getElementById('set-age').value = p.age;
  document.getElementById('set-height').value = p.height;
  document.getElementById('set-target').value = p.targetWeight;
  document.getElementById('set-pace').value = p.pace;
  document.getElementById('set-hr').value = p.restingHR || '';
  document.getElementById('set-bodyfat-current').value = p.bodyFatCurrent;
  document.getElementById('set-bodyfat-target').value = p.bodyFatTarget;
  document.getElementById('set-autobackup').value = p.autoBackupEnabled ? '1' : '0';

  const statusEl = document.getElementById('notif-status');
  if (statusEl) {
    if (!('Notification' in window)) {
      statusEl.textContent = 'Tu navegador no soporta notificaciones.';
    } else if (Notification.permission === 'granted' && p.notificationsEnabled) {
      statusEl.textContent = 'Activadas. Te aviso cuando abras la app despues de la hora de un recordatorio pendiente (no funciona con el telefono bloqueado sin abrir la app).';
    } else if (Notification.permission === 'denied') {
      statusEl.textContent = 'Bloqueadas por iOS. Actívalas en Ajustes del sistema > AlexFit > Notificaciones.';
    } else {
      statusEl.textContent = 'No activadas.';
    }
  }
}

function saveSettingsForm(prefix) {
  state.profile.sex = document.getElementById(prefix + '-sex').value;
  state.profile.age = Number(document.getElementById(prefix + '-age').value) || state.profile.age;
  state.profile.height = Number(document.getElementById(prefix + '-height').value) || state.profile.height;
  state.profile.targetWeight = Number(document.getElementById(prefix + '-target').value) || state.profile.targetWeight;
  state.profile.pace = Number(document.getElementById(prefix + '-pace').value) || state.profile.pace;
  const hr = Number(document.getElementById(prefix + '-hr').value);
  state.profile.restingHR = hr > 0 ? hr : null;
  const bfCurrent = document.getElementById(prefix + '-bodyfat-current');
  const bfTarget = document.getElementById(prefix + '-bodyfat-target');
  if (bfCurrent) state.profile.bodyFatCurrent = Number(bfCurrent.value) || state.profile.bodyFatCurrent;
  if (bfTarget) state.profile.bodyFatTarget = Number(bfTarget.value) || state.profile.bodyFatTarget;
  const ab = document.getElementById(prefix + '-autobackup');
  if (ab) state.profile.autoBackupEnabled = ab.value === '1';
  const w = Number(document.getElementById(prefix + '-weight')?.value);
  if (w > 0) {
    state.weights.push({ id: makeId(), date: todayStr(), kg: w });
  }
  state.profile.setupComplete = true;
  saveData();
}

/* ---------- Base de datos local de alimentos ---------- */
/* [nombre, grupo, kcal/100g, proteina/100g, carbos/100g, grasa/100g, porcion sugerida en gramos]
   Porciones corregidas y ampliadas con la tabla de equivalentes de tu nutriologo
   (Gerardo Gonzalez - TABLA DE ALIMENTOS). */
const FOOD_DB = [
  ['Manzana', 'Frutas', 52, 0.3, 14, 0.2, 130],
  ['Platano', 'Frutas', 89, 1.1, 23, 0.3, 90],
  ['Naranja', 'Frutas', 47, 0.9, 12, 0.1, 130],
  ['Fresa', 'Frutas', 32, 0.7, 8, 0.3, 140],
  ['Uva', 'Frutas', 69, 0.7, 18, 0.2, 90],
  ['Sandia', 'Frutas', 30, 0.6, 8, 0.2, 150],
  ['Melon', 'Frutas', 34, 0.8, 8, 0.2, 150],
  ['Papaya', 'Frutas', 43, 0.5, 11, 0.3, 150],
  ['Mango', 'Frutas', 60, 0.8, 15, 0.4, 100],
  ['Piña', 'Frutas', 50, 0.5, 13, 0.1, 100],
  ['Pera', 'Frutas', 57, 0.4, 15, 0.1, 130],
  ['Kiwi', 'Frutas', 61, 1.1, 15, 0.5, 140],
  ['Durazno', 'Frutas', 39, 0.9, 10, 0.3, 100],
  ['Guayaba', 'Frutas', 68, 2.6, 14, 1, 100],
  ['Mandarina', 'Frutas', 53, 0.8, 13, 0.3, 100],
  ['Limon', 'Frutas', 29, 1.1, 9, 0.3, 50],
  ['Toronja', 'Frutas', 42, 0.8, 11, 0.1, 150],
  ['Ciruela', 'Frutas', 46, 0.7, 11, 0.3, 100],
  ['Higo', 'Frutas', 74, 0.8, 19, 0.3, 60],
  ['Zarzamora', 'Frutas', 43, 1.4, 10, 0.5, 100],
  ['Arandano', 'Frutas', 57, 0.7, 14, 0.3, 100],
  ['Guanabana', 'Frutas', 66, 1, 17, 0.3, 150],
  ['Mamey', 'Frutas', 92, 1.6, 22, 0.5, 100],
  ['Zapote negro', 'Frutas', 106, 2.8, 24, 0.4, 100],
  ['Granada roja', 'Frutas', 83, 1.7, 19, 1.2, 100],

  ['Lechuga', 'Verduras', 15, 1.4, 3, 0.2, 80],
  ['Jitomate', 'Verduras', 18, 0.9, 4, 0.2, 100],
  ['Zanahoria', 'Verduras', 41, 0.9, 10, 0.2, 80],
  ['Pepino', 'Verduras', 15, 0.7, 4, 0.1, 100],
  ['Brocoli', 'Verduras', 34, 2.8, 7, 0.4, 90],
  ['Coliflor', 'Verduras', 25, 1.9, 5, 0.3, 90],
  ['Espinaca', 'Verduras', 23, 2.9, 4, 0.4, 60],
  ['Calabacita', 'Verduras', 17, 1.2, 3, 0.3, 100],
  ['Chayote', 'Verduras', 19, 0.8, 4, 0.1, 100],
  ['Apio', 'Verduras', 16, 0.7, 3, 0.2, 60],
  ['Champiñon', 'Verduras', 22, 3.1, 3, 0.3, 80],
  ['Pimiento', 'Verduras', 31, 1, 6, 0.3, 80],
  ['Cebolla', 'Verduras', 40, 1.1, 9, 0.1, 50],
  ['Col', 'Verduras', 25, 1.3, 6, 0.1, 80],
  ['Betabel', 'Verduras', 43, 1.6, 10, 0.2, 80],
  ['Ejote', 'Verduras', 31, 1.8, 7, 0.1, 80],
  ['Nopal', 'Verduras', 16, 1.3, 3, 0.1, 100],
  ['Rabano', 'Verduras', 16, 0.7, 3, 0.1, 50],
  ['Calabaza', 'Verduras', 26, 1, 7, 0.1, 100],
  ['Esparragos', 'Verduras', 20, 2.2, 4, 0.1, 90],
  ['Jicama', 'Verduras', 38, 0.7, 9, 0.1, 100],

  ['Tortilla de maiz', 'Cereales y tuberculos', 218, 5.7, 44, 2.3, 30],
  ['Tortilla de harina', 'Cereales y tuberculos', 312, 8, 50, 8, 35],
  ['Pan blanco', 'Cereales y tuberculos', 265, 9, 49, 3.2, 30],
  ['Pan integral', 'Cereales y tuberculos', 247, 13, 41, 3.4, 30],
  ['Arroz cocido', 'Cereales y tuberculos', 130, 2.7, 28, 0.3, 90],
  ['Pasta cocida', 'Cereales y tuberculos', 131, 5, 25, 1.1, 90],
  ['Avena', 'Cereales y tuberculos', 389, 17, 66, 7, 40],
  ['Papa cocida', 'Cereales y tuberculos', 87, 2, 20, 0.1, 90],
  ['Camote', 'Cereales y tuberculos', 86, 1.6, 20, 0.1, 80],
  ['Elote', 'Cereales y tuberculos', 96, 3.4, 21, 1.5, 80],
  ['Galletas marias', 'Cereales y tuberculos', 433, 8, 75, 10, 25],
  ['Cereal de caja', 'Cereales y tuberculos', 380, 7, 84, 1, 30],
  ['Quinoa cocida', 'Cereales y tuberculos', 120, 4.4, 21, 1.9, 90],
  ['Bolillo', 'Cereales y tuberculos', 274, 9, 55, 1.7, 20],
  ['Granola', 'Cereales y tuberculos', 471, 10, 64, 20, 25],
  ['Tostada horneada', 'Cereales y tuberculos', 384, 10, 78, 2.5, 20],

  ['Frijol cocido', 'Leguminosas', 127, 8.7, 23, 0.5, 120],
  ['Garbanzo cocido', 'Leguminosas', 164, 8.9, 27, 2.6, 120],
  ['Lenteja cocida', 'Leguminosas', 116, 9, 20, 0.4, 120],
  ['Haba cocida', 'Leguminosas', 110, 7.6, 20, 0.5, 120],
  ['Soya cocida', 'Leguminosas', 173, 16.6, 9.9, 9, 100],
  ['Chicharo cocido', 'Leguminosas', 84, 5.4, 15, 0.4, 120],

  ['Pechuga de pollo', 'Origen animal', 165, 31, 0, 3.6, 70],
  ['Pierna de pollo sin piel', 'Origen animal', 172, 24, 0, 8, 80],
  ['Carne de res molida', 'Origen animal', 250, 26, 0, 15, 50],
  ['Bistec de res', 'Origen animal', 217, 26, 0, 12, 70],
  ['Huevo', 'Origen animal', 155, 13, 1.1, 11, 50],
  ['Claras de huevo', 'Origen animal', 52, 11, 0.7, 0.2, 100],
  ['Atun en agua', 'Origen animal', 116, 26, 0, 1, 50],
  ['Atun fresco', 'Origen animal', 144, 23, 0, 5, 50],
  ['Salmon', 'Origen animal', 208, 20, 0, 13, 70],
  ['Pescado blanco', 'Origen animal', 96, 20, 0, 1.5, 90],
  ['Camaron', 'Origen animal', 99, 24, 0.2, 0.3, 80],
  ['Cecina', 'Origen animal', 155, 28, 0, 4, 40],
  ['Jamon', 'Origen animal', 145, 18, 2, 7, 40],
  ['Jamon de pavo', 'Origen animal', 105, 17, 3, 2.5, 40],
  ['Queso panela', 'Origen animal', 250, 18, 2, 19, 50],
  ['Queso oaxaca', 'Origen animal', 344, 25, 2, 27, 30],
  ['Queso cottage', 'Origen animal', 98, 11, 3.4, 4.3, 100],
  ['Tofu', 'Origen animal', 76, 8, 1.9, 4.8, 100],

  ['Leche entera', 'Leche', 61, 3.2, 4.8, 3.3, 240],
  ['Leche descremada', 'Leche', 34, 3.4, 5, 0.1, 240],
  ['Leche deslactosada', 'Leche', 50, 3.4, 5, 1.6, 240],
  ['Yogurt natural', 'Leche', 61, 3.5, 4.7, 3.3, 200],
  ['Yogurt griego', 'Leche', 59, 10, 3.6, 0.4, 170],
  ['Jocoque', 'Leche', 62, 3.3, 4.7, 3.5, 200],
  ['Leche de almendra', 'Leche', 17, 0.6, 0.6, 1.2, 240],

  ['Aceite de oliva', 'Aceites y grasas', 884, 0, 0, 100, 13],
  ['Aceite vegetal', 'Aceites y grasas', 884, 0, 0, 100, 13],
  ['Aguacate', 'Aceites y grasas', 160, 2, 9, 15, 60],
  ['Mantequilla', 'Aceites y grasas', 717, 0.9, 0.1, 81, 10],
  ['Mayonesa', 'Aceites y grasas', 680, 1, 2, 75, 15],
  ['Crema', 'Aceites y grasas', 292, 2.2, 3, 30, 15],
  ['Almendra', 'Aceites y grasas', 579, 21, 22, 50, 15],
  ['Cacahuate', 'Aceites y grasas', 567, 26, 16, 49, 15],
  ['Nuez', 'Aceites y grasas', 654, 15, 14, 65, 15],
  ['Aceituna', 'Aceites y grasas', 115, 0.8, 6, 11, 20],
  ['Semilla de calabaza', 'Aceites y grasas', 559, 30, 11, 49, 15],

  ['Azucar', 'Azucares', 387, 0, 100, 0, 10],
  ['Miel', 'Azucares', 304, 0.3, 82, 0, 15],
  ['Mermelada', 'Azucares', 250, 0.4, 65, 0.1, 20],
  ['Chocolate', 'Azucares', 546, 4.9, 61, 31, 20],
  ['Cajeta', 'Azucares', 315, 6, 60, 6, 15],
  ['Piloncillo', 'Azucares', 380, 0, 98, 0, 10]
];

function normalizeText(s) {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

function searchLocalFoods(query) {
  const q = normalizeText(query);
  return FOOD_DB.filter(f => normalizeText(f[0]).includes(q)).slice(0, 15);
}

/* ---------- Mis alimentos: todo lo que ya usaste antes, agregar de nuevo en un toque ---------- */
/* Excluye los registros marcados como "oneOff" (cuando desmarcaste la casilla
   de guardar al agregarlo manual), y ordena por el uso mas reciente primero. */
function frequentFoods(limit = Infinity) {
  const map = new Map();
  state.meals.forEach(m => {
    if (m.oneOff) return;
    const entry = map.get(m.name) || { name: m.name, kcal: m.kcal, protein: m.protein, carbs: m.carbs, fat: m.fat, group: m.group || null, qty: m.qty || null, count: 0, lastDate: m.date };
    entry.count++;
    entry.kcal = m.kcal; entry.protein = m.protein; entry.carbs = m.carbs; entry.fat = m.fat;
    entry.group = m.group || entry.group; entry.qty = m.qty || entry.qty;
    if (m.date >= entry.lastDate) entry.lastDate = m.date;
    map.set(m.name, entry);
  });
  return [...map.values()].sort((a, b) => b.lastDate.localeCompare(a.lastDate)).slice(0, limit);
}

let myFoodsFilterQuery = '';
let myFoodsRendered = [];

function isFoodPinned(name) {
  return state.pinnedFoods.some(f => f.name === name);
}

function renderFrequentFoods() {
  const el = document.getElementById('my-foods-list');
  if (!el) return;
  const freq = frequentFoods();
  if (freq.length === 0) {
    el.innerHTML = '<p class="muted-text" style="font-size:11px;padding:2px 4px 4px;">Cuando registres alimentos, apareceran aqui para agregarlos de nuevo en un toque.</p>';
    myFoodsRendered = [];
    return;
  }
  const q = myFoodsFilterQuery.trim().toLowerCase();
  const list = q ? freq.filter(f => f.name.toLowerCase().includes(q)) : freq;
  myFoodsRendered = list;
  if (list.length === 0) {
    el.innerHTML = '<p class="muted-text" style="font-size:11px;padding:2px 4px 4px;">Sin resultados.</p>';
    return;
  }
  el.innerHTML = '';
  list.forEach((f, idx) => {
    const pinned = isFoodPinned(f.name);
    const row = document.createElement('div');
    row.className = 'food-row pinnable-row';
    row.innerHTML = `
      <div class="food-info">
        <p class="food-name">${f.name}</p>
        <p class="group-example">${f.kcal} kcal · usado ${f.count}x</p>
      </div>
      <button class="pin-btn${pinned ? ' pinned' : ''}" data-toggle-pin-food="${idx}" aria-label="Anclar al dashboard">${iconSvg('pin', 15)}</button>
      <button class="preset-add-btn repeat-food-btn" aria-label="Agregar ${f.name}">+</button>
    `;
    row.querySelector('.repeat-food-btn').addEventListener('click', () => repeatFood(f));
    el.appendChild(row);
  });
}

function repeatFood(f) {
  const meal = { id: makeId(), date: selectedDate, name: f.name, kcal: f.kcal, protein: f.protein, carbs: f.carbs, fat: f.fat, group: f.group, qty: f.qty };
  state.meals.push(meal);
  if (f.group && f.qty) {
    state.smaeLog.push({ date: selectedDate, group: f.group, count: f.qty });
  }
  afterDataChange(selectedDate);
  toast(`Agregado de nuevo: ${f.name} (${f.kcal} kcal)`);
}

/* ---------- Comidas guardadas (presets): precargadas de tu dieta + las que tu crees ---------- */
function presetTotals(items) {
  return items.reduce((a, i) => ({ kcal: a.kcal + i.kcal, protein: a.protein + i.protein, carbs: a.carbs + i.carbs, fat: a.fat + i.fat }), { kcal: 0, protein: 0, carbs: 0, fat: 0 });
}

function dietItemKey(groupKey, idx) { return `diet_${groupKey}_${idx}`; }

/* Clave estable para agrupar los items de una comida en el checklist del
   dashboard: usa dietKey para las 5 comidas originales de la Dieta 1 (para
   no perder los checks que ya hiciste con ese formato de llave), y el id
   de la comida para cualquier otra que tu ancles despues. */
function groupKeyFor(preset) { return preset.dietKey || preset.id; }

function pinnedMealGroups() {
  return state.mealPresets.filter(p => p.pinned);
}

function isDietItemLogged(date, key) {
  return state.reminderChecks.some(r => r.date === date && r.key === key);
}

function logDietItem(date, key, item) {
  const meal = { id: makeId(), date, name: item.name, kcal: item.kcal, protein: item.protein, carbs: item.carbs, fat: item.fat, group: item.group || null, qty: item.qty || null };
  state.meals.push(meal);
  if (item.group && item.qty) state.smaeLog.push({ date, group: item.group, count: item.qty });
  state.reminderChecks.push({ date, key, mealId: meal.id });
  return meal;
}

function unlogDietItem(date, key) {
  const idx = state.reminderChecks.findIndex(r => r.date === date && r.key === key);
  if (idx < 0) return;
  const check = state.reminderChecks[idx];
  state.reminderChecks.splice(idx, 1);
  if (check.mealId) state.meals = state.meals.filter(m => m.id !== check.mealId);
}

function toggleDietItem(date, groupKey, idx, item) {
  const key = dietItemKey(groupKey, idx);
  if (isDietItemLogged(date, key)) unlogDietItem(date, key);
  else logDietItem(date, key, item);
  afterDataChange(date);
}

/* Marca o desmarca TODA una comida de un toque (en vez de alimento por
   alimento): si falta algo por registrar, registra lo que falte; si ya
   esta todo registrado, lo quita todo. */
function toggleDietGroup(date, groupKey) {
  const p = state.mealPresets.find(x => groupKeyFor(x) === groupKey);
  if (!p) return;
  const allDone = p.items.every((item, idx) => isDietItemLogged(date, dietItemKey(groupKey, idx)));
  p.items.forEach((item, idx) => {
    const key = dietItemKey(groupKey, idx);
    const done = isDietItemLogged(date, key);
    if (allDone && done) unlogDietItem(date, key);
    else if (!allDone && !done) logDietItem(date, key, item);
  });
  afterDataChange(date);
}

function togglePinnedFoodLog(date, f) {
  const key = `pf_${f.id}`;
  if (isDietItemLogged(date, key)) unlogDietItem(date, key);
  else logDietItem(date, key, f);
  afterDataChange(date);
}

function togglePinPreset(id) {
  const p = state.mealPresets.find(x => x.id === id);
  if (!p) return;
  p.pinned = !p.pinned;
  saveData();
  renderMealPresets();
  renderDietChecklist(todayStr());
  toast(p.pinned ? `"${p.name}" anclada a tu dashboard.` : `"${p.name}" ya no esta anclada.`);
}

function togglePinFood(f) {
  const idx = state.pinnedFoods.findIndex(x => x.name === f.name);
  if (idx >= 0) {
    state.pinnedFoods.splice(idx, 1);
    saveData();
    renderFrequentFoods();
    renderDietChecklist(todayStr());
    toast(`"${f.name}" ya no esta anclado.`);
  } else {
    state.pinnedFoods.push({ id: makeId(), name: f.name, kcal: f.kcal, protein: f.protein, carbs: f.carbs, fat: f.fat, group: f.group || null, qty: f.qty || null });
    saveData();
    renderFrequentFoods();
    renderDietChecklist(todayStr());
    toast(`"${f.name}" anclado a tu dashboard.`);
  }
}

let comidasFilterQuery = '';

function renderMealPresets() {
  const el = document.getElementById('meal-presets-list');
  if (!el) return;
  if (state.mealPresets.length === 0) {
    el.innerHTML = '<p class="muted-text" style="font-size:11px;padding:2px 4px 4px;">Aun no tienes comidas guardadas.</p>';
    return;
  }
  const q = comidasFilterQuery.trim().toLowerCase();
  const list = q ? state.mealPresets.filter(p => p.name.toLowerCase().includes(q)) : state.mealPresets;
  if (list.length === 0) {
    el.innerHTML = '<p class="muted-text" style="font-size:11px;padding:2px 4px 4px;">Sin resultados.</p>';
    return;
  }
  el.innerHTML = '';
  list.forEach(p => {
    const t = presetTotals(p.items);
    const row = document.createElement('div');
    row.className = 'preset-row';
    row.innerHTML = `
      <div class="preset-info">
        <p class="preset-name">${p.name}</p>
        <p class="preset-sub">${Math.round(t.kcal)} kcal · P${Math.round(t.protein)} C${Math.round(t.carbs)} G${Math.round(t.fat)} · ${p.items.length} alimento${p.items.length === 1 ? '' : 's'}</p>
      </div>
      <button class="pin-btn${p.pinned ? ' pinned' : ''}" data-toggle-pin-preset="${p.id}" aria-label="Anclar al dashboard">${iconSvg('pin', 15)}</button>
      <button class="preset-del-btn" data-edit-preset="${p.id}" aria-label="Editar comida">${iconSvg('pencil', 14)}</button>
      <button class="preset-del-btn" data-delete-preset="${p.id}" aria-label="Eliminar comida">${iconSvg('xmark', 14)}</button>
      <button class="preset-add-btn" data-log-preset="${p.id}" aria-label="Agregar ${p.name}">+</button>
    `;
    el.appendChild(row);
  });
}

function logPreset(id) {
  const p = state.mealPresets.find(x => x.id === id);
  if (!p) return;
  const date = selectedDate;
  if (p.pinned) {
    const groupKey = groupKeyFor(p);
    let added = 0, addedKcal = 0;
    p.items.forEach((item, idx) => {
      const key = dietItemKey(groupKey, idx);
      if (!isDietItemLogged(date, key)) {
        logDietItem(date, key, item);
        added++; addedKcal += item.kcal;
      }
    });
    afterDataChange(date);
    toast(added > 0 ? `${p.name}: agregado (${addedKcal} kcal).` : `${p.name} ya estaba registrada hoy.`);
  } else {
    let totalKcal = 0;
    p.items.forEach(item => {
      const meal = { id: makeId(), date, name: item.name, kcal: item.kcal, protein: item.protein, carbs: item.carbs, fat: item.fat, group: item.group || null, qty: item.qty || null };
      state.meals.push(meal);
      if (item.group && item.qty) state.smaeLog.push({ date, group: item.group, count: item.qty });
      totalKcal += item.kcal;
    });
    afterDataChange(date);
    toast(`${p.name}: agregado (${totalKcal} kcal).`);
  }
}

function deletePreset(id) {
  state.mealPresets = state.mealPresets.filter(p => p.id !== id);
  saveData();
  renderMealPresets();
  renderDietChecklist(todayStr());
  toast('Comida eliminada de tus guardadas.');
}

/* ---------- Checklist configurable de tu dieta en el dashboard ---------- */
/* Se arma con lo que tu ancles: comidas completas (desde "Comidas") y/o
   alimentos sueltos (desde "Mis alimentos"). Las 5 comidas de la Dieta 1
   vienen ancladas desde el inicio; el resto lo decides tu con el pin. */
/* Cada comida empieza cerrada (solo se ve el nombre y "Marcar todo"); se
   expande con el toque para ver/marcar sus alimentos uno por uno. Este
   estado es solo de la pantalla (no se guarda), asi que al reabrir la app
   todas las comidas vuelven a verse cerradas. */
let dietGroupsExpanded = new Set();
function toggleDietGroupExpanded(groupKey) {
  if (dietGroupsExpanded.has(groupKey)) dietGroupsExpanded.delete(groupKey);
  else dietGroupsExpanded.add(groupKey);
  renderDietChecklist(todayStr());
}

function renderDietChecklist(date) {
  const el = document.getElementById('diet-checklist');
  const totalsEl = document.getElementById('diet-checklist-total');
  if (!el) return;
  const groups = pinnedMealGroups();
  const pinnedFoods = state.pinnedFoods;
  if (groups.length === 0 && pinnedFoods.length === 0) {
    el.innerHTML = '<p class="muted-text" style="font-size:11px;padding:2px 4px 4px;">Ancla comidas o alimentos desde "Agregar comida" (boton de pin) para armar aqui tu dieta del dia.</p>';
    if (totalsEl) totalsEl.textContent = '';
    return;
  }
  el.innerHTML = '';
  let totalKcal = 0, doneKcal = 0;
  groups.forEach(p => {
    const groupKey = groupKeyFor(p);
    const t = presetTotals(p.items);
    totalKcal += t.kcal;
    let groupDoneKcal = 0;
    const doneFlags = p.items.map((item, idx) => {
      const d = isDietItemLogged(date, dietItemKey(groupKey, idx));
      if (d) groupDoneKcal += item.kcal;
      return d;
    });
    const allDone = doneFlags.every(Boolean);
    const expanded = dietGroupsExpanded.has(groupKey);
    const header = document.createElement('div');
    header.className = 'diet-group-header';
    header.innerHTML = `
      <button class="diet-group-toggle" data-toggle-group-expand="${groupKey}" aria-label="${expanded ? 'Ocultar alimentos' : 'Ver alimentos'}">
        <span class="diet-group-chevron${expanded ? ' open' : ''}">${iconSvg('chevronDown', 13)}</span>
        <span class="diet-group-title">
          <span class="diet-group-label">${p.name}</span>
          <span class="diet-group-kcal">${Math.round(groupDoneKcal)}/${Math.round(t.kcal)} kcal</span>
        </span>
      </button>
      <button class="diet-group-check-all${allDone ? ' done' : ''}" data-toggle-group="${groupKey}">${allDone ? 'Hecho' : 'Marcar todo'}</button>
    `;
    el.appendChild(header);
    p.items.forEach((item, idx) => {
      const done = doneFlags[idx];
      if (done) doneKcal += item.kcal;
      if (!expanded) return;
      const row = document.createElement('div');
      row.className = 'diet-item-row' + (done ? ' done' : '');
      row.innerHTML = `
        <span class="reminder-check">${done ? iconSvg('check', 12) : ''}</span>
        <span class="diet-item-label">${item.name}</span>
        <span class="diet-item-kcal">${item.kcal} kcal</span>
      `;
      row.addEventListener('click', () => toggleDietItem(date, groupKey, idx, item));
      el.appendChild(row);
    });
  });
  if (pinnedFoods.length > 0) {
    const header = document.createElement('p');
    header.className = 'diet-group-label';
    header.textContent = 'Alimentos anclados';
    el.appendChild(header);
    pinnedFoods.forEach(f => {
      const key = `pf_${f.id}`;
      const done = isDietItemLogged(date, key);
      totalKcal += f.kcal;
      if (done) doneKcal += f.kcal;
      const row = document.createElement('div');
      row.className = 'diet-item-row' + (done ? ' done' : '');
      row.innerHTML = `
        <span class="reminder-check">${done ? iconSvg('check', 12) : ''}</span>
        <span class="diet-item-label">${f.name}</span>
        <span class="diet-item-kcal">${f.kcal} kcal</span>
      `;
      row.addEventListener('click', () => togglePinnedFoodLog(date, f));
      el.appendChild(row);
    });
  }
  if (totalsEl) totalsEl.textContent = `${Math.round(doneKcal)} / ${Math.round(totalKcal)} kcal de tu dieta anclada`;
}

/* ---------- Crear una comida nueva (preset) ---------- */
let presetDraftItems = [];
let editingPresetId = null;

function openPresetModal(presetId) {
  editingPresetId = presetId || null;
  const existing = editingPresetId ? state.mealPresets.find(p => p.id === editingPresetId) : null;
  presetDraftItems = existing ? existing.items.map(i => ({ ...i })) : [];
  document.getElementById('preset-name-input').value = existing ? existing.name : '';
  document.getElementById('preset-search-input').value = '';
  document.getElementById('preset-search-results').innerHTML = '';
  document.getElementById('preset-modal-title').textContent = existing ? 'Editar comida' : 'Nueva comida';
  document.getElementById('preset-save').textContent = existing ? 'Guardar cambios' : 'Guardar comida';
  renderPresetDraftItems();
  document.getElementById('preset-modal').classList.add('open');
}

function closePresetModal() {
  document.getElementById('preset-modal').classList.remove('open');
  editingPresetId = null;
}

function renderPresetDraftItems() {
  const list = document.getElementById('preset-items-list');
  const totalsEl = document.getElementById('preset-totals');
  if (presetDraftItems.length === 0) {
    list.innerHTML = '<p class="muted-text" style="font-size:11px;">Busca abajo y agrega los alimentos de esta comida.</p>';
  } else {
    list.innerHTML = '';
    presetDraftItems.forEach((item, idx) => {
      const row = document.createElement('div');
      row.className = 'draft-item-row';
      row.innerHTML = `<span>${item.name}</span><span style="display:flex;align-items:center;gap:8px;"><span class="muted-text">${item.kcal} kcal</span><button class="row-delete-btn" data-remove-draft="${idx}">${iconSvg('xmark', 12)}</button></span>`;
      list.appendChild(row);
    });
  }
  const t = presetTotals(presetDraftItems);
  totalsEl.textContent = presetDraftItems.length ? `Total: ${Math.round(t.kcal)} kcal · P${Math.round(t.protein)} C${Math.round(t.carbs)} G${Math.round(t.fat)}` : '';
}

function searchPresetFood(query) {
  const resultsEl = document.getElementById('preset-search-results');
  resultsEl.innerHTML = '';
  const qNorm = normalizeText(query);
  /* Tus propios alimentos (los que has registrado antes, incluidos los que
     armas a mano en "Agregar alimento manual") tambien se pueden usar como
     ingrediente de una comida nueva, no solo el catalogo SMAE. */
  const mine = frequentFoods().filter(f => normalizeText(f.name).includes(qNorm)).slice(0, 8);
  mine.forEach(f => {
    const row = document.createElement('div');
    row.className = 'food-row';
    row.innerHTML = `
      <div class="food-info">
        <p class="food-name">${f.name}</p>
        <p class="group-example">${f.kcal} kcal · tuyo</p>
      </div>
      <button class="add-food-btn">Agregar</button>
    `;
    row.querySelector('.add-food-btn').addEventListener('click', () => {
      presetDraftItems.push({ name: f.name, kcal: f.kcal, protein: f.protein, carbs: f.carbs, fat: f.fat, group: f.group || null, qty: f.qty || null });
      renderPresetDraftItems();
      toast(`Agregado a la comida: ${f.name}`);
    });
    resultsEl.appendChild(row);
  });
  const local = searchLocalFoods(query);
  local.forEach(f => {
    const [name, group, kcal100, protein100, carbs100, fat100, defGrams] = f;
    const product = { product_name: name, nutriments: { 'energy-kcal_100g': kcal100, 'proteins_100g': protein100, 'carbohydrates_100g': carbs100, 'fat_100g': fat100 } };
    const kcalPortion = Math.round(kcal100 * defGrams / 100);
    const row = document.createElement('div');
    row.className = 'food-row';
    row.innerHTML = `
      <div class="food-info">
        <p class="food-name">${name}</p>
        <p class="group-example">1 porcion ≈ ${defGrams}g · ${kcalPortion} kcal</p>
      </div>
      <button class="add-food-btn">Agregar</button>
    `;
    row.querySelector('.add-food-btn').addEventListener('click', () => {
      qtyModalMode = 'preset';
      openFoodQtyModal(product, defGrams, group);
    });
    resultsEl.appendChild(row);
  });
  if (mine.length === 0 && local.length === 0) {
    resultsEl.innerHTML = '<p class="muted-text" style="padding:8px 4px;">Sin resultados en tu base local.</p>';
  }
}

function savePreset() {
  const name = document.getElementById('preset-name-input').value.trim();
  if (!name) { toast('Ponle un nombre a la comida.'); return; }
  if (presetDraftItems.length === 0) { toast('Agrega al menos un alimento.'); return; }
  const existing = editingPresetId ? state.mealPresets.find(p => p.id === editingPresetId) : null;
  if (existing) {
    existing.name = name;
    existing.items = presetDraftItems.map(i => ({ ...i }));
  } else {
    state.mealPresets.push({ id: makeId(), name, source: 'custom', pinned: false, items: presetDraftItems.map(i => ({ ...i })) });
  }
  saveData();
  closePresetModal();
  renderMealPresets();
  renderDietChecklist(todayStr());
  toast(existing ? `"${name}" actualizada.` : `"${name}" guardada en Comidas.`);
}

/* ---------- Agregar comida ---------- */
let selectedFood = null;

function foodRow(name, kcal100, grams, onAdd) {
  const row = document.createElement('div');
  row.className = 'food-row';
  row.innerHTML = `
    <div class="food-info">
      <p class="food-name">${name}</p>
      <p class="group-example">${Math.round(kcal100)} kcal / 100g</p>
    </div>
    <button class="add-food-btn">Agregar</button>
  `;
  row.querySelector('.add-food-btn').addEventListener('click', onAdd);
  return row;
}

async function searchFood(query) {
  const resultsEl = document.getElementById('food-results');
  resultsEl.innerHTML = '';

  const local = searchLocalFoods(query);
  local.forEach(f => {
    const [name, group, kcal100, protein100, carbs100, fat100, defGrams] = f;
    const product = {
      product_name: name,
      nutriments: {
        'energy-kcal_100g': kcal100,
        'proteins_100g': protein100,
        'carbohydrates_100g': carbs100,
        'fat_100g': fat100
      }
    };
    const kcalPortion = Math.round(kcal100 * defGrams / 100);
    const row = document.createElement('div');
    row.className = 'food-row';
    row.innerHTML = `
      <div class="food-info">
        <p class="food-name">${name}</p>
        <p class="group-example">1 porcion ≈ ${defGrams}g · ${kcalPortion} kcal</p>
      </div>
      <button class="add-food-btn">Agregar</button>
    `;
    row.querySelector('.add-food-btn').addEventListener('click', () => openFoodQtyModal(product, defGrams, group));
    resultsEl.appendChild(row);
  });

  if (local.length === 0) {
    resultsEl.innerHTML = '<p class="muted-text" style="padding:8px 4px;">Sin resultados locales. Buscando en linea...</p>';
  }

  try {
    const url = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(query)}&search_simple=1&action=process&json=1&page_size=8`;
    const res = await fetch(url);
    const data = await res.json();
    const products = (data.products || []).filter(p => p.product_name && p.nutriments && p.nutriments['energy-kcal_100g']);
    if (local.length === 0) resultsEl.innerHTML = '';
    products.slice(0, 8).forEach(p => {
      const kcal100 = p.nutriments['energy-kcal_100g'] || 0;
      resultsEl.appendChild(foodRow(p.product_name, kcal100, 100, () => openFoodQtyModal(p, null, null)));
    });
    if (local.length === 0 && products.length === 0) {
      resultsEl.innerHTML = '<p class="muted-text" style="padding:8px 4px;">Sin resultados. Prueba otro termino o agrega manual abajo.</p>';
    }
  } catch (err) {
    if (local.length === 0) {
      resultsEl.innerHTML = '<p class="muted-text" style="padding:8px 4px;">Sin resultados locales y sin conexion. Prueba otro termino o agrega manual abajo.</p>';
    }
  }
}

let pendingProduct = null;
let pendingDefGrams = null;
let pendingGroup = null;
let qtyModalMode = 'log'; // 'log' agrega directo al diario; 'preset' agrega al borrador de una comida nueva

function openFoodQtyModal(product, defGrams, group) {
  pendingProduct = product;
  pendingDefGrams = defGrams || null;
  pendingGroup = group || null;
  document.getElementById('qty-modal-title').textContent = product.product_name;
  const label = document.getElementById('qty-label');
  const hint = document.getElementById('qty-hint');
  const input = document.getElementById('qty-input');
  if (pendingDefGrams) {
    label.textContent = 'Porciones';
    input.value = 1;
    input.step = '0.25';
    const n = product.nutriments;
    const kcalPortion = Math.round((n['energy-kcal_100g'] || 0) * pendingDefGrams / 100);
    hint.textContent = `1 porcion ≈ ${pendingDefGrams}g · ${kcalPortion} kcal`;
  } else {
    label.textContent = 'Gramos';
    input.value = 100;
    input.step = '1';
    hint.textContent = '';
  }
  document.getElementById('qty-modal').classList.add('open');
  input.focus();
}

function closeQtyModal() {
  document.getElementById('qty-modal').classList.remove('open');
  pendingProduct = null;
  pendingDefGrams = null;
  pendingGroup = null;
  qtyModalMode = 'log';
}

function confirmQtyModal() {
  if (!pendingProduct) return;
  const qty = Number(document.getElementById('qty-input').value);
  if (!qty || qty <= 0) {
    toast('Escribe una cantidad valida.');
    return;
  }
  const grams = pendingDefGrams ? qty * pendingDefGrams : qty;
  const n = pendingProduct.nutriments;
  const factor = grams / 100;
  const item = {
    name: pendingProduct.product_name,
    kcal: Math.round((n['energy-kcal_100g'] || 0) * factor),
    protein: Math.round((n['proteins_100g'] || 0) * factor),
    carbs: Math.round((n['carbohydrates_100g'] || 0) * factor),
    fat: Math.round((n['fat_100g'] || 0) * factor),
    group: pendingGroup || null,
    qty: pendingDefGrams ? qty : null
  };

  if (qtyModalMode === 'preset') {
    presetDraftItems.push(item);
    closeQtyModal();
    renderPresetDraftItems();
    toast(`Agregado a la comida: ${item.name}`);
    return;
  }

  const meal = { id: makeId(), date: selectedDate, ...item };
  state.meals.push(meal);
  if (pendingGroup && pendingDefGrams) {
    state.smaeLog.push({ date: selectedDate, group: pendingGroup, count: qty });
  }
  const qtyLabel = pendingDefGrams ? `${qty} porcion${qty === 1 ? '' : 'es'}` : `${grams}g`;
  const dateLabel = selectedDate === todayStr() ? '' : ` (${formatDateLabel(selectedDate)})`;
  closeQtyModal();
  afterDataChange(selectedDate);
  toast(`Agregado: ${meal.name} (${qtyLabel}, ${meal.kcal} kcal)${dateLabel}`);
}

function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => el.remove(), 300);
  }, 2200);
}

function renderRecentMeals() {
  const list = document.getElementById('recent-meals');
  if (!list) return;
  list.innerHTML = '';
  mealsForDate(selectedDate).slice().reverse().forEach(m => {
    const row = document.createElement('div');
    row.className = 'food-row editable-row';
    row.innerHTML = `
      <span class="food-name" data-edit="${m.id}">${m.name}</span>
      <div style="display:flex;align-items:center;gap:6px;">
        <span class="group-example">${m.kcal} kcal</span>
        <button class="row-delete-btn" data-delete-meal="${m.id}" aria-label="Eliminar">${iconSvg('xmark', 13)}</button>
      </div>
    `;
    list.appendChild(row);
  });
}

function addManualFood() {
  const name = document.getElementById('manual-name').value.trim();
  const kcal = Number(document.getElementById('manual-kcal').value);
  const protein = Number(document.getElementById('manual-protein').value) || 0;
  const carbs = Number(document.getElementById('manual-carbs').value) || 0;
  const fat = Number(document.getElementById('manual-fat').value) || 0;
  const saveFood = document.getElementById('manual-save-food');
  const oneOff = saveFood && !saveFood.checked;
  if (!name || !kcal) {
    toast('Escribe al menos el nombre y las calorias.');
    return;
  }
  const meal = { id: makeId(), date: selectedDate, name, kcal, protein, carbs, fat };
  if (oneOff) meal.oneOff = true;
  state.meals.push(meal);
  document.getElementById('manual-name').value = '';
  document.getElementById('manual-kcal').value = '';
  document.getElementById('manual-protein').value = '';
  document.getElementById('manual-carbs').value = '';
  document.getElementById('manual-fat').value = '';
  afterDataChange(selectedDate);
  toast(oneOff ? `Agregado: ${name} (solo por hoy).` : `Agregado: ${name} (guardado en Mis alimentos).`);
}

/* ---------- Registrar entrenamiento ---------- */
let selectedMuscles = [];

function toggleMuscle(chip) {
  const m = chip.dataset.muscle;
  if (selectedMuscles.includes(m)) {
    selectedMuscles = selectedMuscles.filter(x => x !== m);
    chip.classList.remove('selected');
  } else {
    selectedMuscles.push(m);
    chip.classList.add('selected');
  }
  updateWorkoutEstimate();
}

function updateWorkoutEstimate() {
  const duration = Number(document.getElementById('workout-duration').value) || 0;
  const weight = getLatestWeight() || 75;
  const est = estimateKcalBurned(selectedMuscles, duration, weight);
  document.getElementById('workout-kcal-input').value = est;
}

function saveWorkout() {
  if (selectedMuscles.length === 0) {
    toast('Selecciona al menos un musculo o cardio.');
    return;
  }
  const duration = Number(document.getElementById('workout-duration').value) || 0;
  const kcal = Number(document.getElementById('workout-kcal-input').value) || 0;
  state.workouts.push({
    id: makeId(), date: selectedDate, muscles: [...selectedMuscles], duration, kcal
  });
  selectedMuscles = [];
  document.querySelectorAll('.muscle-chip').forEach(c => c.classList.remove('selected'));
  document.getElementById('workout-duration').value = '';
  document.getElementById('workout-kcal-input').value = '';
  const wasToday = selectedDate === todayStr();
  const d = selectedDate;
  afterDataChange(d);
  toast('Entrenamiento guardado' + (wasToday ? '.' : ` (${formatDateLabel(d)}).`));
}

function renderRecentWorkouts() {
  const list = document.getElementById('recent-workouts');
  if (!list) return;
  list.innerHTML = '';
  workoutsForDate(selectedDate).slice().reverse().forEach(w => {
    const row = document.createElement('div');
    row.className = 'food-row';
    row.innerHTML = `
      <span class="food-name">${w.muscles.join(', ')}</span>
      <div style="display:flex;align-items:center;gap:6px;">
        <span class="group-example">${w.kcal} kcal · ${w.duration} min</span>
        <button class="row-delete-btn" data-delete-workout="${w.id}" aria-label="Eliminar">${iconSvg('xmark', 13)}</button>
      </div>
    `;
    list.appendChild(row);
  });
}

/* ---------- Registro rapido de peso (desde la tarjeta del dashboard o el detalle de un dia) ---------- */
let pendingWeightDate = null;

function openWeightModal(date) {
  pendingWeightDate = date || todayStr();
  const isToday = pendingWeightDate === todayStr();
  document.getElementById('weight-modal-title').textContent = isToday ? 'Registrar peso' : `Registrar peso - ${formatDateLabel(pendingWeightDate)}`;
  const input = document.getElementById('weight-modal-input');
  const existing = state.weights.find(w => w.date === pendingWeightDate);
  input.value = existing ? existing.kg : (getLatestWeight() || '');
  document.getElementById('weight-modal').classList.add('open');
  input.focus();
}

function closeWeightModal() {
  document.getElementById('weight-modal').classList.remove('open');
  pendingWeightDate = null;
}

function confirmWeightModal() {
  const v = Number(document.getElementById('weight-modal-input').value);
  if (!v || v <= 0) {
    toast('Escribe un peso valido.');
    return;
  }
  const date = pendingWeightDate || todayStr();
  const existing = state.weights.find(w => w.date === date);
  if (existing) existing.kg = v;
  else state.weights.push({ id: makeId(), date, kg: v });
  closeWeightModal();
  afterDataChange(date);
  toast('Peso guardado.');
}

/* ---------- Respaldo automatico a iCloud (via panel de compartir de iOS) ---------- */
function makeBackupBlob() {
  return new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
}

async function shareBackupToFiles() {
  const filename = `alexfit-respaldo-${todayStr()}.json`;
  const blob = makeBackupBlob();
  try {
    if (window.File && navigator.canShare) {
      const file = new File([blob], filename, { type: 'application/json' });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: 'Respaldo AlexFit' });
        toast('Elige "Guardar en Archivos" y despues iCloud Drive.');
        markBackupDoneToday();
        return;
      }
    }
  } catch (e) {
    if (e && e.name === 'AbortError') return; // el usuario cerro el panel de compartir
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
  toast('Respaldo descargado. Muevelo a iCloud Drive desde la app Archivos.');
  markBackupDoneToday();
}

function markBackupDoneToday() {
  state.profile.lastBackupPromptDate = todayStr();
  saveData();
  hideBackupBanner();
}

function hideBackupBanner() {
  const b = document.getElementById('backup-banner');
  if (b) b.style.display = 'none';
}

function maybeShowBackupBanner() {
  const p = state.profile;
  const banner = document.getElementById('backup-banner');
  if (!banner) return;
  const hasData = state.meals.length || state.workouts.length || state.weights.length;
  if (p.autoBackupEnabled && hasData && p.lastBackupPromptDate !== todayStr()) {
    banner.style.display = 'flex';
  } else {
    banner.style.display = 'none';
  }
}

/* ---------- Export / Import ---------- */
function importBackup(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      state = Object.assign(defaultData(), parsed);
      state.meals.forEach(m => { if (!m.id) m.id = makeId(); });
      state.workouts.forEach(w => { if (!w.id) w.id = makeId(); });
      state.weights.forEach(w => { if (!w.id) w.id = makeId(); });
      saveData();
      toast('Respaldo restaurado.');
      showScreen('screen-dashboard');
    } catch (e) {
      toast('Archivo invalido.');
    }
  };
  reader.readAsText(file);
}

function loadXLSXLib() {
  return new Promise((resolve, reject) => {
    if (window.XLSX) return resolve();
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('No se pudo cargar Excel. Revisa tu conexion.'));
    document.head.appendChild(s);
  });
}

async function exportExcel() {
  try {
    await loadXLSXLib();
    const wb = XLSX.utils.book_new();
    const mealsData = [...state.meals].sort((a, b) => a.date.localeCompare(b.date)).map(m => ({
      Fecha: m.date, Alimento: m.name, Kcal: m.kcal, 'Proteina (g)': m.protein, 'Carbohidratos (g)': m.carbs, 'Grasa (g)': m.fat
    }));
    const workoutsData = [...state.workouts].sort((a, b) => a.date.localeCompare(b.date)).map(w => ({
      Fecha: w.date, Musculos: w.muscles.join(', '), 'Duracion (min)': w.duration, 'Kcal quemadas': w.kcal
    }));
    const weightsData = [...state.weights].sort((a, b) => a.date.localeCompare(b.date)).map(w => ({
      Fecha: w.date, 'Peso (kg)': w.kg
    }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(mealsData.length ? mealsData : [{ Fecha: '', Alimento: '', Kcal: '', 'Proteina (g)': '', 'Carbohidratos (g)': '', 'Grasa (g)': '' }]), 'Comidas');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(workoutsData.length ? workoutsData : [{ Fecha: '', Musculos: '', 'Duracion (min)': '', 'Kcal quemadas': '' }]), 'Entrenamientos');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(weightsData.length ? weightsData : [{ Fecha: '', 'Peso (kg)': '' }]), 'Peso');
    XLSX.writeFile(wb, `alexfit-datos-${todayStr()}.xlsx`);
    toast('Excel descargado.');
  } catch (e) {
    toast(e.message || 'No se pudo exportar.');
  }
}

/* ---------- Inicializacion ---------- */
function init() {
  document.querySelectorAll('.tab-item').forEach(tab => {
    tab.addEventListener('click', () => showScreen(tab.dataset.target));
  });
  document.querySelectorAll('[data-nav]').forEach(el => {
    el.addEventListener('click', () => showScreen(el.dataset.nav));
  });

  document.getElementById('food-search-input').addEventListener('input', e => {
    const q = e.target.value.trim();
    if (q.length >= 3) searchFood(q);
    else document.getElementById('food-results').innerHTML = '';
  });
  document.getElementById('manual-add-btn').addEventListener('click', addManualFood);

  /* Pestañas de "Agregar comida": Todo / Mis alimentos / Comidas */
  document.querySelectorAll('.add-tab').forEach(tabBtn => {
    tabBtn.addEventListener('click', () => {
      document.querySelectorAll('.add-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.add-tab-panel').forEach(p => p.classList.remove('active'));
      tabBtn.classList.add('active');
      document.getElementById('addtab-' + tabBtn.dataset.addtab).classList.add('active');
      if (tabBtn.dataset.addtab === 'mis') renderFrequentFoods();
      if (tabBtn.dataset.addtab === 'comidas') renderMealPresets();
    });
  });

  document.getElementById('create-preset-btn').addEventListener('click', () => openPresetModal());
  document.getElementById('preset-cancel').addEventListener('click', closePresetModal);
  document.getElementById('preset-save').addEventListener('click', savePreset);
  document.getElementById('preset-search-input').addEventListener('input', e => {
    const q = e.target.value.trim();
    if (q.length >= 2) searchPresetFood(q);
    else document.getElementById('preset-search-results').innerHTML = '';
  });

  document.getElementById('my-foods-filter-input').addEventListener('input', e => {
    myFoodsFilterQuery = e.target.value;
    renderFrequentFoods();
  });
  document.getElementById('comidas-filter-input').addEventListener('input', e => {
    comidasFilterQuery = e.target.value;
    renderMealPresets();
  });

  document.addEventListener('click', e => {
    const logBtn = e.target.closest('[data-log-preset]');
    if (logBtn) { logPreset(logBtn.dataset.logPreset); return; }
    const delPreset = e.target.closest('[data-delete-preset]');
    if (delPreset) { e.stopPropagation(); deletePreset(delPreset.dataset.deletePreset); return; }
    const editPreset = e.target.closest('[data-edit-preset]');
    if (editPreset) { e.stopPropagation(); openPresetModal(editPreset.dataset.editPreset); return; }
    const delDraft = e.target.closest('[data-remove-draft]');
    if (delDraft) { presetDraftItems.splice(Number(delDraft.dataset.removeDraft), 1); renderPresetDraftItems(); return; }
    const pinPreset = e.target.closest('[data-toggle-pin-preset]');
    if (pinPreset) { e.stopPropagation(); togglePinPreset(pinPreset.dataset.togglePinPreset); return; }
    const pinFood = e.target.closest('[data-toggle-pin-food]');
    if (pinFood) {
      e.stopPropagation();
      const f = myFoodsRendered[Number(pinFood.dataset.togglePinFood)];
      if (f) togglePinFood(f);
      return;
    }
    const toggleGroup = e.target.closest('[data-toggle-group]');
    if (toggleGroup) { e.stopPropagation(); toggleDietGroup(todayStr(), toggleGroup.dataset.toggleGroup); return; }
    const toggleGroupExpand = e.target.closest('[data-toggle-group-expand]');
    if (toggleGroupExpand) { e.stopPropagation(); toggleDietGroupExpanded(toggleGroupExpand.dataset.toggleGroupExpand); return; }
  });

  document.querySelectorAll('.muscle-chip').forEach(chip => {
    chip.addEventListener('click', () => toggleMuscle(chip));
  });
  document.getElementById('workout-duration').addEventListener('input', updateWorkoutEstimate);
  document.getElementById('save-workout-btn').addEventListener('click', saveWorkout);

  document.getElementById('weight-card').addEventListener('click', () => openWeightModal(todayStr()));
  document.getElementById('weight-modal-cancel').addEventListener('click', closeWeightModal);
  document.getElementById('weight-modal-confirm').addEventListener('click', confirmWeightModal);
  document.getElementById('day-detail-weight-btn').addEventListener('click', e => openWeightModal(e.target.dataset.date));

  document.getElementById('meal-edit-cancel').addEventListener('click', closeMealEdit);
  document.getElementById('meal-edit-save').addEventListener('click', saveMealEdit);
  document.getElementById('meal-edit-delete').addEventListener('click', deleteMealEdit);

  document.getElementById('settings-save-btn').addEventListener('click', () => {
    saveSettingsForm('set');
    showScreen('screen-dashboard');
  });
  document.getElementById('notif-enable-btn').addEventListener('click', requestNotifPermission);

  document.getElementById('qty-modal-cancel').addEventListener('click', closeQtyModal);
  document.getElementById('qty-modal-confirm').addEventListener('click', confirmQtyModal);

  document.getElementById('open-macro-trend-btn').addEventListener('click', openMacroTrendModal);
  document.getElementById('macro-trend-close').addEventListener('click', closeMacroTrendModal);

  document.getElementById('day-detail-close').addEventListener('click', () => {
    document.getElementById('day-detail-modal').classList.remove('open');
  });

  document.querySelectorAll('.date-nav-prev').forEach(btn => btn.addEventListener('click', () => shiftSelectedDate(-1)));
  document.querySelectorAll('.date-nav-next').forEach(btn => btn.addEventListener('click', () => shiftSelectedDate(1)));

  document.getElementById('export-btn').addEventListener('click', shareBackupToFiles);
  document.getElementById('export-excel-btn').addEventListener('click', exportExcel);
  document.getElementById('import-input').addEventListener('change', e => {
    if (e.target.files[0]) importBackup(e.target.files[0]);
  });
  document.getElementById('backup-banner-save').addEventListener('click', shareBackupToFiles);
  document.getElementById('backup-banner-dismiss').addEventListener('click', markBackupDoneToday);

  document.getElementById('onboarding-save-btn').addEventListener('click', () => {
    saveSettingsForm('ob');
    showScreen('screen-dashboard');
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && state.profile.setupComplete) {
      checkDueReminders();
      if (document.getElementById('screen-dashboard').classList.contains('active')) renderDashboard();
    }
  });

  if (!state.profile.setupComplete) {
    showScreen('screen-onboarding');
  } else {
    showScreen('screen-dashboard');
  }
  refreshDateNav();

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}

document.addEventListener('DOMContentLoaded', init);
