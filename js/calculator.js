// =============================================
//   ECOTRACE — Calculator Engine (calculator.js)
// =============================================

// State: user selections
const calcState = {
  vehicleType: 'petrol',
  weeklyDrive: 150,
  flights: 0,
  publicTransport: 1,
  elecBill: 1500,
  homeSize: 1,
  renewable: 0,
  householdSize: 1,
  diet: 3,
  localFood: 0,
  foodWaste: 2,
  shopping: 3000,
  streaming: 1,
  recycling: 1,
  currentStep: 1
};

// Emission factors
const EF = {
  vehicleType: { petrol: 0.21, diesel: 0.27, hybrid: 0.12, electric: 0.05, none: 0 },
  flightFactor: 90,        // kg CO2 per flight (avg)
  elecFactor: 0.82,        // kg CO2 per kWh (India grid)
  elecKwhPerRupee: 0.05,   // kWh per rupee (approx)
  dietBase: { 1: 400, 1.5: 500, 2: 600, 3: 850, 5: 1350 },
  shoppingFactor: 0.005    // kg CO2 per rupee
};

function updateCalc() {
  // Read sliders
  calcState.weeklyDrive = parseInt(document.getElementById('weeklyDrive').value) || 0;
  calcState.elecBill = parseInt(document.getElementById('elecBill').value) || 0;
  calcState.shopping = parseInt(document.getElementById('shopping').value) || 0;

  // Update slider gradient visual
  updateSliderGradient('weeklyDrive', 0, 1000);
  updateSliderGradient('elecBill', 0, 10000);
  updateSliderGradient('shopping', 0, 50000);
}

function updateSliderGradient(id, min, max) {
  const slider = document.getElementById(id);
  if (!slider) return;
  const pct = ((slider.value - min) / (max - min)) * 100;
  slider.style.background = `linear-gradient(to right, var(--green) ${pct}%, var(--bg3) ${pct}%)`;
}

// Pill click handlers
document.addEventListener('click', function(e) {
  const pill = e.target.closest('.pill');
  if (!pill) return;
  const parent = pill.closest('.select-pills');
  if (!parent) return;
  parent.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
  pill.classList.add('active');
  const field = parent.dataset.field;
  const value = parseFloat(pill.dataset.value) || pill.dataset.value;
  calcState[field] = value;
});

// Filter buttons
document.addEventListener('click', function(e) {
  const btn = e.target.closest('.filter-btn');
  if (!btn) return;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  filterActions(btn.dataset.cat);
});

// Chart toggle
document.addEventListener('click', function(e) {
  const ct = e.target.closest('.ctoggle');
  if (!ct) return;
  document.querySelectorAll('.ctoggle').forEach(b => b.classList.remove('active'));
  ct.classList.add('active');
  updateTrendChart(ct.dataset.period);
});

function computeFootprint() {
  // Transport
  const carKm = calcState.weeklyDrive * 52;
  const carEF = EF.vehicleType[calcState.vehicleType] || 0.21;
  const carCO2 = carKm * carEF;
  const flightCO2 = (parseFloat(calcState.flights) || 0) * EF.flightFactor;
  const ptReduction = (parseFloat(calcState.publicTransport) || 0) * 60;
  const transportTotal = Math.max(0, carCO2 + flightCO2 - ptReduction);

  // Home
  const monthlyKwh = calcState.elecBill * EF.elecKwhPerRupee;
  const annualKwh = monthlyKwh * 12;
  const renewableReduction = [0, 0.15, 0.5, 0.9][Math.min(parseInt(calcState.renewable) || 0, 3)];
  const homeSizeMult = [1, 1.3, 1.8][Math.min(parseInt(calcState.homeSize) - 1 || 0, 2)];
  const householdDiv = Math.max(1, parseFloat(calcState.householdSize) || 1);
  const homeCO2 = (annualKwh * EF.elecFactor * homeSizeMult * (1 - renewableReduction)) / householdDiv;

  // Food
  const dietKey = parseFloat(calcState.diet) || 3;
  const dietCO2 = EF.dietBase[dietKey] || 850;
  const localReduction = (parseFloat(calcState.localFood) || 0) * 30;
  const wasteAdd = (parseFloat(calcState.foodWaste) || 2) * 40;
  const foodCO2 = dietCO2 - localReduction + wasteAdd;

  // Lifestyle
  const shoppingCO2 = calcState.shopping * 12 * EF.shoppingFactor;
  const streamingCO2 = (parseFloat(calcState.streaming) || 1) * 20;
  const recyclingReduction = (parseFloat(calcState.recycling) || 1) * 15;
  const lifestyleCO2 = Math.max(0, shoppingCO2 + streamingCO2 - recyclingReduction);

  const total = transportTotal + homeCO2 + foodCO2 + lifestyleCO2;

  return {
    transport: Math.round(transportTotal),
    home: Math.round(homeCO2),
    food: Math.round(foodCO2),
    lifestyle: Math.round(lifestyleCO2),
    total: Math.round(total),
    totalTonnes: (total / 1000).toFixed(1)
  };
}

function nextStep(step) {
  // Hide current
  document.querySelectorAll('.calc-step').forEach(s => s.classList.remove('active'));
  // Show target
  const target = document.getElementById('step' + step);
  if (target) target.classList.add('active');

  // Update progress
  document.querySelectorAll('.prog-step').forEach(s => {
    const n = parseInt(s.dataset.step);
    s.classList.toggle('active', n === step);
    s.classList.toggle('done', n < step);
  });

  const pct = ((step - 1) / 4) * 100;
  document.getElementById('progressFill').style.width = pct + '%';
  calcState.currentStep = step;

  // Scroll to calculator
  const el = document.getElementById('calculator');
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function calculateAndShow() {
  const result = computeFootprint();
  window._lastResult = result;

  // Show step 5
  nextStep(5);

  // Animate score circle
  const tonnes = parseFloat(result.totalTonnes);
  const maxTonnes = 12;
  const pct = Math.min(tonnes / maxTonnes, 1);
  const circumference = 502;
  const offset = circumference - (pct * circumference);

  setTimeout(() => {
    const circle = document.getElementById('scoreCircle');
    if (circle) {
      circle.style.transition = 'stroke-dashoffset 1.5s cubic-bezier(0.4,0,0.2,1)';
      circle.style.strokeDashoffset = offset;
    }

    // Animate number
    animateNumber('scoreNumber', 0, parseFloat(result.totalTonnes), 1.5, 1);

    // Set comparisons
    const worldAvg = 4.8;
    const indiaAvg = 1.9;
    const target2030 = 2.5;
    const t = parseFloat(result.totalTonnes);

    setComparison('vsWorld', t, worldAvg);
    setComparison('vsIndia', t, indiaAvg);
    setComparison('vs2030', t, target2030);

    // Grade
    let grade, label, icon;
    if (t < 1.5) { grade = 'A+'; label = 'Climate Hero 🌟'; icon = '🌟'; }
    else if (t < 2.5) { grade = 'A'; label = 'Eco Champion 🌿'; icon = '🌿'; }
    else if (t < 4.0) { grade = 'B'; label = 'Green Learner 🌱'; icon = '🌱'; }
    else if (t < 6.0) { grade = 'C'; label = 'Average Citizen 🌍'; icon = '🌍'; }
    else if (t < 9.0) { grade = 'D'; label = 'Needs Improvement ⚠️'; icon = '⚠️'; }
    else { grade = 'F'; label = 'High Impact Zone 🔴'; icon = '🔴'; }

    document.getElementById('resultGrade').textContent = grade;
    document.getElementById('resultLabel').textContent = label;
    document.getElementById('resultIcon').textContent = icon;

    // Grade color
    const gradeEl = document.getElementById('resultGrade');
    const colors = { 'A+': '#22c55e', 'A': '#4ade80', 'B': '#84cc16', 'C': '#eab308', 'D': '#f97316', 'F': '#ef4444' };
    gradeEl.style.background = colors[grade] || '#22c55e';

    const gradeDescs = {
      'A+': 'Outstanding! Your footprint is well below the 2030 climate target. You\'re a true climate champion.',
      'A': 'Excellent! You\'re below the 2030 target. Keep up the great work and inspire others.',
      'B': 'Good effort! You\'re below the world average. A few more changes will get you to A grade.',
      'C': 'Average impact. You\'re near the world average. Our action plan can help you improve significantly.',
      'D': 'Above average emissions. Don\'t worry — our personalised actions can help cut this by 30–50%.',
      'F': 'High footprint. But you\'re here, which means you want to change. Start with the high-impact actions.'
    };
    document.getElementById('gradeDesc').textContent = gradeDescs[grade];

    // Breakdown bars
    renderBreakdownBars(result);

    // Update dashboard KPIs
    updateDashboardFromResult(result);

  }, 300);
}

function setComparison(id, yours, avg) {
  const el = document.getElementById(id);
  if (!el) return;
  const diff = ((yours - avg) / avg * 100).toFixed(0);
  if (yours < avg) {
    el.textContent = `${Math.abs(diff)}% below ✅`;
    el.style.color = 'var(--green)';
  } else {
    el.textContent = `${diff}% above ⚠️`;
    el.style.color = '#f87171';
  }
}

function renderBreakdownBars(result) {
  const container = document.getElementById('breakdownBars');
  if (!container) return;

  const categories = [
    { name: '🚗 Transport', val: result.transport, color: '#ef4444' },
    { name: '🏠 Home', val: result.home, color: '#3b82f6' },
    { name: '🍽️ Food', val: result.food, color: '#eab308' },
    { name: '🛍️ Lifestyle', val: result.lifestyle, color: '#a855f7' }
  ];

  const max = Math.max(...categories.map(c => c.val));
  container.innerHTML = categories.map(c => `
    <div class="bar-item">
      <div class="bar-label">
        <span>${c.name}</span>
        <span>${(c.val / 1000).toFixed(2)}t</span>
      </div>
      <div class="bar-track">
        <div class="bar-fill" style="width:0%;background:${c.color}"
          data-width="${(c.val / max * 100).toFixed(1)}%"></div>
      </div>
    </div>
  `).join('');

  // Animate bars
  setTimeout(() => {
    container.querySelectorAll('.bar-fill').forEach(bar => {
      bar.style.width = bar.dataset.width;
    });
  }, 100);
}

function animateNumber(id, from, to, duration, decimals = 0) {
  const el = document.getElementById(id);
  if (!el) return;
  const start = performance.now();
  function update(now) {
    const t = Math.min((now - start) / (duration * 1000), 1);
    const ease = 1 - Math.pow(1 - t, 3);
    const val = from + (to - from) * ease;
    el.textContent = decimals ? val.toFixed(decimals) : Math.round(val);
    if (t < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

function updateDashboardFromResult(result) {
  const t = parseFloat(result.totalTonnes);
  // trees saved (rough: 1 tree = 22kg/yr CO₂)
  const trees = Math.round(((4.8 - t) * 1000) / 22);
  const kpiTrees = document.getElementById('kpiTrees');
  if (kpiTrees && trees > 0) kpiTrees.textContent = trees;

  // Update actions potential
  updateActionImpact(result.total);
}

function updateActionImpact(totalKg) {
  let totalSaving = 0;
  document.querySelectorAll('.action-card.done').forEach(card => {
    totalSaving += parseInt(card.dataset.saving) || 0;
  });
  const totalSavingEl = document.getElementById('totalSaving');
  const totalTreesEl = document.getElementById('totalTrees');
  const totalPctEl = document.getElementById('totalPercent');
  if (totalSavingEl) totalSavingEl.textContent = totalSaving.toLocaleString();
  if (totalTreesEl) totalTreesEl.textContent = Math.round(totalSaving / 22);
  if (totalPctEl && totalKg) totalPctEl.textContent = Math.min(Math.round(totalSaving / totalKg * 100), 100) + '%';
}
