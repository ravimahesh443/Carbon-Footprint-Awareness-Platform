/**
 * EcoTrace — Utility & Edge Case Tests
 * Tests for utility functions, edge cases, and boundary conditions
 */

const {
  calcTransport,
  calcHome,
  calcFood,
  calcLifestyle,
  computeFootprintFromState,
  getGrade,
  compareToAverage,
  calcTreesEquivalent,
  validateState,
  EF
} = require('../js/calculator.core');

// ─────────────────────────────────────────
// EDGE CASES
// ─────────────────────────────────────────
describe('Edge cases and boundary values', () => {
  test('handles all-zero state without crashing', () => {
    const state = {
      vehicleType: 'none', weeklyDrive: 0, flights: 0, publicTransport: 0,
      elecBill: 0, homeSize: 1, renewable: 0, householdSize: 1,
      diet: 1, localFood: 0, foodWaste: 0,
      shopping: 0, streaming: 0, recycling: 0
    };
    expect(() => computeFootprintFromState(state)).not.toThrow();
  });

  test('handles maximum realistic values without crashing', () => {
    const state = {
      vehicleType: 'diesel', weeklyDrive: 1000, flights: 12, publicTransport: 0,
      elecBill: 10000, homeSize: 3, renewable: 0, householdSize: 1,
      diet: 5, localFood: 0, foodWaste: 3,
      shopping: 50000, streaming: 3, recycling: 0
    };
    expect(() => computeFootprintFromState(state)).not.toThrow();
    const result = computeFootprintFromState(state);
    expect(result.total).toBeGreaterThan(0);
    expect(isNaN(result.total)).toBe(false);
    expect(isFinite(result.total)).toBe(true);
  });

  test('getGrade handles 0 tonnes', () => {
    expect(() => getGrade(0)).not.toThrow();
    expect(getGrade(0).grade).toBe('A+');
  });

  test('getGrade handles very large value', () => {
    expect(() => getGrade(999)).not.toThrow();
    expect(getGrade(999).grade).toBe('F');
  });

  test('compareToAverage handles equal values (no division by zero issues)', () => {
    expect(() => compareToAverage(4.8, 4.8)).not.toThrow();
  });

  test('calcTreesEquivalent(0) returns 0', () => {
    expect(calcTreesEquivalent(0)).toBe(0);
  });

  test('calcHome with householdSize=1 has no division errors', () => {
    expect(() => calcHome({ elecBill: 1000, homeSize: 1, renewable: 0, householdSize: 1 })).not.toThrow();
  });

  test('calcFood with all-zero reductions uses base diet value', () => {
    const result = calcFood({ diet: 3, localFood: 0, foodWaste: 0 });
    expect(result).toBe(EF.dietBase[3]);
  });
});

// ─────────────────────────────────────────
// CONSISTENCY TESTS
// ─────────────────────────────────────────
describe('Consistency and determinism', () => {
  test('same input always produces same output (deterministic)', () => {
    const state = {
      vehicleType: 'hybrid', weeklyDrive: 200, flights: 3, publicTransport: 1,
      elecBill: 2500, homeSize: 2, renewable: 1, householdSize: 2,
      diet: 2, localFood: 2, foodWaste: 1,
      shopping: 4000, streaming: 2, recycling: 2
    };
    const result1 = computeFootprintFromState(state);
    const result2 = computeFootprintFromState(state);
    expect(result1.total).toBe(result2.total);
    expect(result1.totalTonnes).toBe(result2.totalTonnes);
  });

  test('increasing weekly drive monotonically increases transport CO2', () => {
    const drives = [0, 50, 100, 200, 500];
    let prev = -1;
    drives.forEach(drive => {
      const co2 = calcTransport({ vehicleType: 'petrol', weeklyDrive: drive, flights: 0, publicTransport: 0 });
      expect(co2).toBeGreaterThanOrEqual(prev);
      prev = co2;
    });
  });

  test('increasing renewable level monotonically decreases home CO2', () => {
    const renewables = [0, 1, 2, 3];
    let prev = Infinity;
    renewables.forEach(r => {
      const co2 = calcHome({ elecBill: 3000, homeSize: 2, renewable: r, householdSize: 1 });
      expect(co2).toBeLessThanOrEqual(prev);
      prev = co2;
    });
  });

  test('individual category totals add up to overall total', () => {
    const state = {
      vehicleType: 'petrol', weeklyDrive: 300, flights: 4, publicTransport: 1,
      elecBill: 3000, homeSize: 2, renewable: 1, householdSize: 2,
      diet: 3, localFood: 1, foodWaste: 2,
      shopping: 5000, streaming: 2, recycling: 1
    };
    const transport = calcTransport(state);
    const home = calcHome(state);
    const food = calcFood(state);
    const lifestyle = calcLifestyle(state);
    const expectedTotal = transport + home + food + lifestyle;
    const result = computeFootprintFromState(state);
    expect(result.total).toBeCloseTo(expectedTotal, 0);
  });
});

// ─────────────────────────────────────────
// BUSINESS LOGIC TESTS
// ─────────────────────────────────────────
describe('Business logic correctness', () => {
  test('India electricity factor is higher than global clean average', () => {
    // India grid ~0.82 kgCO2/kWh vs global ~0.49
    expect(EF.elecFactor).toBeGreaterThan(0.5);
  });

  test('flight emissions factor is realistic (kg per flight)', () => {
    // Average domestic flight ~90kg, should be between 50 and 500
    expect(EF.flightFactor).toBeGreaterThan(50);
    expect(EF.flightFactor).toBeLessThan(500);
  });

  test('shopping factor produces realistic annual CO2 for avg spend', () => {
    // ₹3000/month × 12 × 0.005 = 180 kg/year — reasonable
    const annualShopping = calcLifestyle({ shopping: 3000, streaming: 0, recycling: 0 });
    expect(annualShopping).toBeGreaterThan(100);
    expect(annualShopping).toBeLessThan(500);
  });

  test('vegan saves at least 600 kg vs meat-heavy (same conditions)', () => {
    const vegan = calcFood({ diet: 1, localFood: 0, foodWaste: 2 });
    const meat  = calcFood({ diet: 5, localFood: 0, foodWaste: 2 });
    expect(meat - vegan).toBeGreaterThanOrEqual(600);
  });

  test('switching from petrol to electric saves at least 1 tonne/yr at 200km/week', () => {
    const petrol   = calcTransport({ vehicleType: 'petrol',   weeklyDrive: 200, flights: 0, publicTransport: 0 });
    const electric = calcTransport({ vehicleType: 'electric', weeklyDrive: 200, flights: 0, publicTransport: 0 });
    const saving = petrol - electric;
    expect(saving).toBeGreaterThan(1000); // > 1 tonne
  });

  test('grade A+ user is below 2030 climate target of 2.5t', () => {
    const { grade } = getGrade(1.2);
    expect(grade).toBe('A+');
    expect(1.2).toBeLessThan(2.5); // Below 2030 target
  });
});

// ─────────────────────────────────────────
// VALIDATION COVERAGE
// ─────────────────────────────────────────
describe('validateState() comprehensive', () => {
  test('all valid vehicle types pass', () => {
    const types = ['petrol', 'diesel', 'hybrid', 'electric', 'none'];
    types.forEach(vt => {
      const result = validateState({
        vehicleType: vt, weeklyDrive: 100, flights: 1, elecBill: 1000, householdSize: 2
      });
      expect(result.valid).toBe(true);
    });
  });

  test('multiple errors are all captured', () => {
    const result = validateState({
      vehicleType: 'spaceship', weeklyDrive: -100, flights: -5, elecBill: -1000, householdSize: 0
    });
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(1);
  });

  test('exactly zero weekly drive is valid', () => {
    const result = validateState({
      vehicleType: 'none', weeklyDrive: 0, flights: 0, elecBill: 0, householdSize: 1
    });
    expect(result.valid).toBe(true);
  });
});
