// =============================================
//   ECOTRACE — Pure Calculator Logic
//   Extracted for testability (no DOM deps)
// =============================================

const EF = {
  vehicleType: { petrol: 0.21, diesel: 0.27, hybrid: 0.12, electric: 0.05, none: 0 },
  flightFactor: 90,
  elecFactor: 0.82,
  elecKwhPerRupee: 0.05,
  dietBase: { 1: 400, 1.5: 500, 2: 600, 3: 850, 5: 1350 },
  shoppingFactor: 0.005
};

/**
 * Calculate transport CO2 emissions in kg/year
 */
function calcTransport({ vehicleType = 'petrol', weeklyDrive = 0, flights = 0, publicTransport = 0 }) {
  const carKm = weeklyDrive * 52;
  const carEF = EF.vehicleType[vehicleType] ?? EF.vehicleType.petrol;
  const carCO2 = carKm * carEF;
  const flightCO2 = parseFloat(flights) * EF.flightFactor;
  const ptReduction = parseFloat(publicTransport) * 60;
  return Math.max(0, carCO2 + flightCO2 - ptReduction);
}

/**
 * Calculate home energy CO2 emissions in kg/year
 */
function calcHome({ elecBill = 0, homeSize = 1, renewable = 0, householdSize = 1 }) {
  const monthlyKwh = elecBill * EF.elecKwhPerRupee;
  const annualKwh = monthlyKwh * 12;
  const renewableReductions = [0, 0.15, 0.5, 0.9];
  const homeSizeMultipliers = [1, 1.3, 1.8];
  const renewableReduction = renewableReductions[Math.min(parseInt(renewable) || 0, 3)];
  const homeSizeMult = homeSizeMultipliers[Math.min(parseInt(homeSize) - 1 || 0, 2)];
  const householdDiv = Math.max(1, parseFloat(householdSize) || 1);
  return (annualKwh * EF.elecFactor * homeSizeMult * (1 - renewableReduction)) / householdDiv;
}

/**
 * Calculate food CO2 emissions in kg/year
 */
function calcFood({ diet = 3, localFood = 0, foodWaste = 2 }) {
  const dietKey = parseFloat(diet);
  const dietCO2 = EF.dietBase[dietKey] ?? 850;
  const localReduction = parseFloat(localFood) * 30;
  const wasteAdd = parseFloat(foodWaste) * 40;
  return dietCO2 - localReduction + wasteAdd;
}

/**
 * Calculate lifestyle CO2 emissions in kg/year
 */
function calcLifestyle({ shopping = 0, streaming = 1, recycling = 1 }) {
  const shoppingCO2 = parseFloat(shopping) * 12 * EF.shoppingFactor;
  const streamingCO2 = parseFloat(streaming) * 20;
  const recyclingReduction = parseFloat(recycling) * 15;
  return Math.max(0, shoppingCO2 + streamingCO2 - recyclingReduction);
}

/**
 * Calculate full carbon footprint from state object
 */
function computeFootprintFromState(state) {
  const transport = calcTransport(state);
  const home = calcHome(state);
  const food = calcFood(state);
  const lifestyle = calcLifestyle(state);
  const total = transport + home + food + lifestyle;
  return {
    transport: Math.round(transport),
    home: Math.round(home),
    food: Math.round(food),
    lifestyle: Math.round(lifestyle),
    total: Math.round(total),
    totalTonnes: parseFloat((total / 1000).toFixed(1))
  };
}

/**
 * Get eco grade from total tonnes CO2
 */
function getGrade(totalTonnes) {
  if (totalTonnes < 1.5) return { grade: 'A+', label: 'Climate Hero' };
  if (totalTonnes < 2.5) return { grade: 'A',  label: 'Eco Champion' };
  if (totalTonnes < 4.0) return { grade: 'B',  label: 'Green Learner' };
  if (totalTonnes < 6.0) return { grade: 'C',  label: 'Average Citizen' };
  if (totalTonnes < 9.0) return { grade: 'D',  label: 'Needs Improvement' };
  return                        { grade: 'F',  label: 'High Impact Zone' };
}

/**
 * Compare user footprint to benchmark
 * Returns { diff: number, direction: 'above'|'below', percent: string }
 */
function compareToAverage(userTonnes, avgTonnes) {
  const diff = userTonnes - avgTonnes;
  const percent = Math.abs((diff / avgTonnes) * 100).toFixed(0);
  return {
    diff,
    direction: diff < 0 ? 'below' : 'above',
    percent
  };
}

/**
 * Calculate trees equivalent (1 tree absorbs ~22 kg CO2/year)
 */
function calcTreesEquivalent(kgCO2Saved) {
  return Math.round(Math.max(0, kgCO2Saved) / 22);
}

/**
 * Validate calculator state object
 */
function validateState(state) {
  const errors = [];
  if (state.weeklyDrive < 0) errors.push('weeklyDrive cannot be negative');
  if (state.weeklyDrive > 10000) errors.push('weeklyDrive seems unreasonably high');
  if (parseFloat(state.flights) < 0) errors.push('flights cannot be negative');
  if (state.elecBill < 0) errors.push('elecBill cannot be negative');
  if (state.householdSize < 1) errors.push('householdSize must be at least 1');
  if (!EF.vehicleType.hasOwnProperty(state.vehicleType)) errors.push(`Unknown vehicleType: ${state.vehicleType}`);
  return { valid: errors.length === 0, errors };
}

module.exports = {
  EF,
  calcTransport,
  calcHome,
  calcFood,
  calcLifestyle,
  computeFootprintFromState,
  getGrade,
  compareToAverage,
  calcTreesEquivalent,
  validateState
};
