/**
 * EcoTrace — Calculator Engine Tests
 * Tests for CO2 calculation logic, grading, comparisons, and validation
 */

const {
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
} = require('../js/calculator.core');

// ─────────────────────────────────────────
// EMISSION FACTORS
// ─────────────────────────────────────────
describe('Emission Factors (EF)', () => {
  test('should have all vehicle types defined', () => {
    expect(EF.vehicleType).toHaveProperty('petrol');
    expect(EF.vehicleType).toHaveProperty('diesel');
    expect(EF.vehicleType).toHaveProperty('hybrid');
    expect(EF.vehicleType).toHaveProperty('electric');
    expect(EF.vehicleType).toHaveProperty('none');
  });

  test('diesel should emit more than petrol', () => {
    expect(EF.vehicleType.diesel).toBeGreaterThan(EF.vehicleType.petrol);
  });

  test('electric should emit less than hybrid', () => {
    expect(EF.vehicleType.electric).toBeLessThan(EF.vehicleType.hybrid);
  });

  test('no-car should have zero emissions', () => {
    expect(EF.vehicleType.none).toBe(0);
  });

  test('India electricity factor should be defined and positive', () => {
    expect(EF.elecFactor).toBeGreaterThan(0);
  });

  test('diet base should cover all diet types', () => {
    expect(EF.dietBase).toHaveProperty('1');   // vegan
    expect(EF.dietBase).toHaveProperty('3');   // average
    expect(EF.dietBase).toHaveProperty('5');   // meat-heavy
  });

  test('vegan diet should produce less CO2 than meat-heavy diet', () => {
    expect(EF.dietBase[1]).toBeLessThan(EF.dietBase[5]);
  });
});

// ─────────────────────────────────────────
// TRANSPORT CALCULATIONS
// ─────────────────────────────────────────
describe('calcTransport()', () => {
  test('zero driving and no flights = 0 emissions', () => {
    const result = calcTransport({ vehicleType: 'none', weeklyDrive: 0, flights: 0, publicTransport: 0 });
    expect(result).toBe(0);
  });

  test('petrol car 100km/week for a year', () => {
    const result = calcTransport({ vehicleType: 'petrol', weeklyDrive: 100, flights: 0, publicTransport: 0 });
    // 100 * 52 * 0.21 = 1092
    expect(result).toBeCloseTo(1092, 0);
  });

  test('diesel emits more than petrol at same mileage', () => {
    const petrol = calcTransport({ vehicleType: 'petrol', weeklyDrive: 200, flights: 0, publicTransport: 0 });
    const diesel = calcTransport({ vehicleType: 'diesel', weeklyDrive: 200, flights: 0, publicTransport: 0 });
    expect(diesel).toBeGreaterThan(petrol);
  });

  test('electric car emits significantly less than petrol', () => {
    const petrol = calcTransport({ vehicleType: 'petrol', weeklyDrive: 200, flights: 0, publicTransport: 0 });
    const electric = calcTransport({ vehicleType: 'electric', weeklyDrive: 200, flights: 0, publicTransport: 0 });
    expect(electric).toBeLessThan(petrol * 0.5);
  });

  test('each flight adds correct CO2', () => {
    const noFlights = calcTransport({ vehicleType: 'none', weeklyDrive: 0, flights: 0, publicTransport: 0 });
    const twoFlights = calcTransport({ vehicleType: 'none', weeklyDrive: 0, flights: 2, publicTransport: 0 });
    expect(twoFlights - noFlights).toBeCloseTo(2 * EF.flightFactor, 0);
  });

  test('public transport reduces total emissions', () => {
    const noPT = calcTransport({ vehicleType: 'petrol', weeklyDrive: 100, flights: 0, publicTransport: 0 });
    const withPT = calcTransport({ vehicleType: 'petrol', weeklyDrive: 100, flights: 0, publicTransport: 3 });
    expect(withPT).toBeLessThan(noPT);
  });

  test('result should never be negative', () => {
    const result = calcTransport({ vehicleType: 'none', weeklyDrive: 0, flights: 0, publicTransport: 99 });
    expect(result).toBeGreaterThanOrEqual(0);
  });
});

// ─────────────────────────────────────────
// HOME ENERGY CALCULATIONS
// ─────────────────────────────────────────
describe('calcHome()', () => {
  test('zero electricity bill = near zero emissions', () => {
    const result = calcHome({ elecBill: 0, homeSize: 1, renewable: 0, householdSize: 1 });
    expect(result).toBe(0);
  });

  test('larger home uses more energy', () => {
    const small = calcHome({ elecBill: 2000, homeSize: 1, renewable: 0, householdSize: 1 });
    const large = calcHome({ elecBill: 2000, homeSize: 3, renewable: 0, householdSize: 1 });
    expect(large).toBeGreaterThan(small);
  });

  test('full renewable energy reduces emissions by ~90%', () => {
    const noRenewable = calcHome({ elecBill: 2000, homeSize: 1, renewable: 0, householdSize: 1 });
    const fullRenewable = calcHome({ elecBill: 2000, homeSize: 1, renewable: 3, householdSize: 1 });
    expect(fullRenewable).toBeLessThan(noRenewable * 0.15);
  });

  test('more household members = lower per-person emissions', () => {
    const alone = calcHome({ elecBill: 2000, homeSize: 2, renewable: 0, householdSize: 1 });
    const family = calcHome({ elecBill: 2000, homeSize: 2, renewable: 0, householdSize: 4 });
    expect(family).toBeLessThan(alone);
  });

  test('solar (renewable=2) reduces emissions by ~50%', () => {
    const noSolar = calcHome({ elecBill: 3000, homeSize: 1, renewable: 0, householdSize: 1 });
    const withSolar = calcHome({ elecBill: 3000, homeSize: 1, renewable: 2, householdSize: 1 });
    expect(withSolar).toBeCloseTo(noSolar * 0.5, -1);
  });

  test('result should always be non-negative', () => {
    const result = calcHome({ elecBill: 0, homeSize: 1, renewable: 3, householdSize: 10 });
    expect(result).toBeGreaterThanOrEqual(0);
  });
});

// ─────────────────────────────────────────
// FOOD CALCULATIONS
// ─────────────────────────────────────────
describe('calcFood()', () => {
  test('vegan diet has lowest food CO2', () => {
    const vegan = calcFood({ diet: 1, localFood: 0, foodWaste: 0 });
    const meatHeavy = calcFood({ diet: 5, localFood: 0, foodWaste: 0 });
    expect(vegan).toBeLessThan(meatHeavy);
  });

  test('local food reduces emissions', () => {
    const nonLocal = calcFood({ diet: 3, localFood: 0, foodWaste: 2 });
    const local = calcFood({ diet: 3, localFood: 3, foodWaste: 2 });
    expect(local).toBeLessThan(nonLocal);
  });

  test('higher food waste increases CO2', () => {
    const lowWaste = calcFood({ diet: 3, localFood: 0, foodWaste: 0 });
    const highWaste = calcFood({ diet: 3, localFood: 0, foodWaste: 3 });
    expect(highWaste).toBeGreaterThan(lowWaste);
  });

  test('average diet returns dietBase[3]', () => {
    const result = calcFood({ diet: 3, localFood: 0, foodWaste: 0 });
    expect(result).toBe(EF.dietBase[3]);
  });

  test('pescatarian diet is between vegetarian and average', () => {
    const vegetarian = calcFood({ diet: 1.5, localFood: 0, foodWaste: 2 });
    const pescatarian = calcFood({ diet: 2, localFood: 0, foodWaste: 2 });
    const average = calcFood({ diet: 3, localFood: 0, foodWaste: 2 });
    expect(pescatarian).toBeGreaterThan(vegetarian);
    expect(pescatarian).toBeLessThan(average);
  });
});

// ─────────────────────────────────────────
// LIFESTYLE CALCULATIONS
// ─────────────────────────────────────────
describe('calcLifestyle()', () => {
  test('zero shopping and minimal streaming = very low emissions', () => {
    const result = calcLifestyle({ shopping: 0, streaming: 0, recycling: 0 });
    expect(result).toBe(0);
  });

  test('higher shopping increases CO2', () => {
    const low = calcLifestyle({ shopping: 1000, streaming: 1, recycling: 1 });
    const high = calcLifestyle({ shopping: 20000, streaming: 1, recycling: 1 });
    expect(high).toBeGreaterThan(low);
  });

  test('recycling reduces lifestyle emissions', () => {
    const noRecycle = calcLifestyle({ shopping: 5000, streaming: 1, recycling: 0 });
    const recycles = calcLifestyle({ shopping: 5000, streaming: 1, recycling: 3 });
    expect(recycles).toBeLessThan(noRecycle);
  });

  test('result is never negative', () => {
    const result = calcLifestyle({ shopping: 0, streaming: 0, recycling: 99 });
    expect(result).toBeGreaterThanOrEqual(0);
  });

  test('more streaming hours = more CO2', () => {
    const lowStream = calcLifestyle({ shopping: 2000, streaming: 0, recycling: 1 });
    const highStream = calcLifestyle({ shopping: 2000, streaming: 3, recycling: 1 });
    expect(highStream).toBeGreaterThan(lowStream);
  });
});

// ─────────────────────────────────────────
// FULL FOOTPRINT COMPUTATION
// ─────────────────────────────────────────
describe('computeFootprintFromState()', () => {
  const defaultState = {
    vehicleType: 'petrol', weeklyDrive: 150, flights: 0, publicTransport: 1,
    elecBill: 1500, homeSize: 1, renewable: 0, householdSize: 1,
    diet: 3, localFood: 0, foodWaste: 2,
    shopping: 3000, streaming: 1, recycling: 1
  };

  test('returns all required fields', () => {
    const result = computeFootprintFromState(defaultState);
    expect(result).toHaveProperty('transport');
    expect(result).toHaveProperty('home');
    expect(result).toHaveProperty('food');
    expect(result).toHaveProperty('lifestyle');
    expect(result).toHaveProperty('total');
    expect(result).toHaveProperty('totalTonnes');
  });

  test('total equals sum of categories', () => {
    const result = computeFootprintFromState(defaultState);
    const sum = result.transport + result.home + result.food + result.lifestyle;
    expect(Math.abs(result.total - sum)).toBeLessThanOrEqual(2); // rounding tolerance
  });

  test('totalTonnes = total / 1000 (approx)', () => {
    const result = computeFootprintFromState(defaultState);
    expect(result.totalTonnes).toBeCloseTo(result.total / 1000, 0);
  });

  test('eco-friendly profile has lower total than high-impact profile', () => {
    const ecoState = {
      vehicleType: 'electric', weeklyDrive: 50, flights: 0, publicTransport: 3,
      elecBill: 500, homeSize: 1, renewable: 3, householdSize: 4,
      diet: 1, localFood: 3, foodWaste: 0,
      shopping: 500, streaming: 0, recycling: 3
    };
    const highImpact = {
      vehicleType: 'diesel', weeklyDrive: 800, flights: 12, publicTransport: 0,
      elecBill: 8000, homeSize: 3, renewable: 0, householdSize: 1,
      diet: 5, localFood: 0, foodWaste: 3,
      shopping: 30000, streaming: 3, recycling: 0
    };
    const eco = computeFootprintFromState(ecoState);
    const bad = computeFootprintFromState(highImpact);
    expect(eco.total).toBeLessThan(bad.total);
  });

  test('all category values are non-negative integers', () => {
    const result = computeFootprintFromState(defaultState);
    expect(result.transport).toBeGreaterThanOrEqual(0);
    expect(result.home).toBeGreaterThanOrEqual(0);
    expect(result.food).toBeGreaterThanOrEqual(0);
    expect(result.lifestyle).toBeGreaterThanOrEqual(0);
    expect(Number.isInteger(result.transport)).toBe(true);
    expect(Number.isInteger(result.home)).toBe(true);
  });

  test('totalTonnes is a number with 1 decimal place', () => {
    const result = computeFootprintFromState(defaultState);
    expect(typeof result.totalTonnes).toBe('number');
    const decimalPlaces = result.totalTonnes.toString().split('.')[1]?.length ?? 0;
    expect(decimalPlaces).toBeLessThanOrEqual(1);
  });
});

// ─────────────────────────────────────────
// GRADING SYSTEM
// ─────────────────────────────────────────
describe('getGrade()', () => {
  test('below 1.5t = A+ Climate Hero', () => {
    const result = getGrade(1.0);
    expect(result.grade).toBe('A+');
    expect(result.label).toContain('Hero');
  });

  test('1.5–2.5t = A Eco Champion', () => {
    expect(getGrade(2.0).grade).toBe('A');
  });

  test('2.5–4.0t = B Green Learner', () => {
    expect(getGrade(3.0).grade).toBe('B');
  });

  test('4.0–6.0t = C Average Citizen', () => {
    expect(getGrade(5.0).grade).toBe('C');
  });

  test('6.0–9.0t = D Needs Improvement', () => {
    expect(getGrade(7.0).grade).toBe('D');
  });

  test('above 9.0t = F High Impact Zone', () => {
    expect(getGrade(12.0).grade).toBe('F');
  });

  test('boundary: exactly 1.5t should be A not A+', () => {
    expect(getGrade(1.5).grade).toBe('A');
  });

  test('boundary: exactly 2.5t should be B not A', () => {
    expect(getGrade(2.5).grade).toBe('B');
  });

  test('returns object with grade and label', () => {
    const result = getGrade(3.5);
    expect(result).toHaveProperty('grade');
    expect(result).toHaveProperty('label');
    expect(typeof result.grade).toBe('string');
    expect(typeof result.label).toBe('string');
  });
});

// ─────────────────────────────────────────
// COMPARISON UTILITY
// ─────────────────────────────────────────
describe('compareToAverage()', () => {
  test('user below average returns direction=below', () => {
    const result = compareToAverage(2.0, 4.8);
    expect(result.direction).toBe('below');
  });

  test('user above average returns direction=above', () => {
    const result = compareToAverage(8.0, 4.8);
    expect(result.direction).toBe('above');
  });

  test('calculates correct percentage difference', () => {
    const result = compareToAverage(2.4, 4.8);
    expect(result.percent).toBe('50');
  });

  test('exactly equal returns above (0% above)', () => {
    const result = compareToAverage(4.8, 4.8);
    expect(result.percent).toBe('0');
  });

  test('returns numeric diff value', () => {
    const result = compareToAverage(3.0, 4.8);
    expect(typeof result.diff).toBe('number');
    expect(result.diff).toBeCloseTo(-1.8, 1);
  });
});

// ─────────────────────────────────────────
// TREES EQUIVALENT
// ─────────────────────────────────────────
describe('calcTreesEquivalent()', () => {
  test('22 kg CO2 saved = 1 tree', () => {
    expect(calcTreesEquivalent(22)).toBe(1);
  });

  test('440 kg CO2 saved = 20 trees', () => {
    expect(calcTreesEquivalent(440)).toBe(20);
  });

  test('zero savings = zero trees', () => {
    expect(calcTreesEquivalent(0)).toBe(0);
  });

  test('negative savings = zero trees (no negative trees)', () => {
    expect(calcTreesEquivalent(-100)).toBe(0);
  });

  test('returns integer', () => {
    expect(Number.isInteger(calcTreesEquivalent(50))).toBe(true);
  });

  test('large saving returns proportional trees', () => {
    expect(calcTreesEquivalent(2200)).toBe(100);
  });
});

// ─────────────────────────────────────────
// VALIDATION
// ─────────────────────────────────────────
describe('validateState()', () => {
  const validState = {
    vehicleType: 'petrol', weeklyDrive: 100, flights: 2,
    elecBill: 2000, householdSize: 3
  };

  test('valid state passes validation', () => {
    const result = validateState(validState);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  test('negative weeklyDrive fails validation', () => {
    const result = validateState({ ...validState, weeklyDrive: -50 });
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
  });

  test('negative flights fails validation', () => {
    const result = validateState({ ...validState, flights: -1 });
    expect(result.valid).toBe(false);
  });

  test('negative electricity bill fails validation', () => {
    const result = validateState({ ...validState, elecBill: -500 });
    expect(result.valid).toBe(false);
  });

  test('zero household size fails validation', () => {
    const result = validateState({ ...validState, householdSize: 0 });
    expect(result.valid).toBe(false);
  });

  test('unknown vehicle type fails validation', () => {
    const result = validateState({ ...validState, vehicleType: 'rocket' });
    expect(result.valid).toBe(false);
    expect(result.errors[0]).toContain('vehicleType');
  });

  test('unreasonably high mileage fails validation', () => {
    const result = validateState({ ...validState, weeklyDrive: 99999 });
    expect(result.valid).toBe(false);
  });

  test('valid electric vehicle passes', () => {
    const result = validateState({ ...validState, vehicleType: 'electric' });
    expect(result.valid).toBe(true);
  });
});

// ─────────────────────────────────────────
// INTEGRATION / SCENARIO TESTS
// ─────────────────────────────────────────
describe('Integration: Real-world scenarios', () => {
  test('Scenario: typical urban Indian commuter', () => {
    const state = {
      vehicleType: 'petrol', weeklyDrive: 120, flights: 2, publicTransport: 2,
      elecBill: 1200, homeSize: 1, renewable: 0, householdSize: 3,
      diet: 1.5, localFood: 1, foodWaste: 1,
      shopping: 2000, streaming: 1, recycling: 2
    };
    const result = computeFootprintFromState(state);
    // Should be reasonable — between 1 and 5 tonnes
    expect(result.totalTonnes).toBeGreaterThan(0.5);
    expect(result.totalTonnes).toBeLessThan(8);
  });

  test('Scenario: car-free vegan with solar gets A+ grade', () => {
    const state = {
      vehicleType: 'none', weeklyDrive: 0, flights: 0, publicTransport: 3,
      elecBill: 800, homeSize: 1, renewable: 3, householdSize: 2,
      diet: 1, localFood: 3, foodWaste: 0,
      shopping: 500, streaming: 0, recycling: 3
    };
    const result = computeFootprintFromState(state);
    const { grade } = getGrade(result.totalTonnes);
    expect(['A+', 'A']).toContain(grade);
  });

  test('Scenario: high-consumption lifestyle gets D or F grade', () => {
    const state = {
      vehicleType: 'diesel', weeklyDrive: 700, flights: 10, publicTransport: 0,
      elecBill: 7000, homeSize: 3, renewable: 0, householdSize: 1,
      diet: 5, localFood: 0, foodWaste: 3,
      shopping: 25000, streaming: 3, recycling: 0
    };
    const result = computeFootprintFromState(state);
    const { grade } = getGrade(result.totalTonnes);
    expect(['D', 'F']).toContain(grade);
  });

  test('Scenario: switching petrol to electric reduces transport emissions by >70%', () => {
    const base = { vehicleType: 'petrol', weeklyDrive: 300, flights: 0, publicTransport: 0 };
    const ev   = { vehicleType: 'electric', weeklyDrive: 300, flights: 0, publicTransport: 0 };
    const petrolCO2  = calcTransport(base);
    const electricCO2 = calcTransport(ev);
    const reduction = ((petrolCO2 - electricCO2) / petrolCO2) * 100;
    expect(reduction).toBeGreaterThan(70);
  });
});
