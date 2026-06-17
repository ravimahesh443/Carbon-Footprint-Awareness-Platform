/**
 * EcoTrace — Data Layer Tests
 * Tests for actions data, insights data, and community data integrity
 */

// Load data by requiring as module
const fs = require('fs');
const path = require('path');

// Parse data.js: append module.exports and require as node module
const dataPath = path.join(__dirname, '../js/data.js');
let dataFile = fs.readFileSync(dataPath, 'utf8');

// Wrap in a function scope that exports all globals
const wrappedCode = dataFile + `
\nif (typeof module !== 'undefined') {
  module.exports = {
    ACTIONS_DATA: typeof ACTIONS_DATA !== 'undefined' ? ACTIONS_DATA : undefined,
    INSIGHTS_DATA: typeof INSIGHTS_DATA !== 'undefined' ? INSIGHTS_DATA : undefined,
    LEADERBOARD_DATA: typeof LEADERBOARD_DATA !== 'undefined' ? LEADERBOARD_DATA : undefined,
    CHALLENGES_DATA: typeof CHALLENGES_DATA !== 'undefined' ? CHALLENGES_DATA : undefined,
    PLEDGES: typeof PLEDGES !== 'undefined' ? PLEDGES : undefined,
    TIPS_DATA: typeof TIPS_DATA !== 'undefined' ? TIPS_DATA : undefined,
    ACTIVITY_DATA: typeof ACTIVITY_DATA !== 'undefined' ? ACTIVITY_DATA : undefined,
    TREND_DATA: typeof TREND_DATA !== 'undefined' ? TREND_DATA : undefined,
  };
}`;

const tmpPath = path.join(__dirname, '../js/_data_test_tmp.js');
fs.writeFileSync(tmpPath, wrappedCode);
const dataModule = require(tmpPath);
// cleanup
try { fs.unlinkSync(tmpPath); } catch(e) {}

const {
  ACTIONS_DATA, INSIGHTS_DATA, LEADERBOARD_DATA,
  CHALLENGES_DATA, PLEDGES, TIPS_DATA, ACTIVITY_DATA, TREND_DATA
} = dataModule;

// ─────────────────────────────────────────
// ACTIONS DATA
// ─────────────────────────────────────────
describe('ACTIONS_DATA integrity', () => {
  test('should contain at least 15 actions', () => {
    expect(ACTIONS_DATA.length).toBeGreaterThanOrEqual(15);
  });

  test('every action has required fields', () => {
    ACTIONS_DATA.forEach(action => {
      expect(action).toHaveProperty('id');
      expect(action).toHaveProperty('cat');
      expect(action).toHaveProperty('emoji');
      expect(action).toHaveProperty('title');
      expect(action).toHaveProperty('desc');
      expect(action).toHaveProperty('saving');
      expect(action).toHaveProperty('impact');
      expect(action).toHaveProperty('trees');
    });
  });

  test('all action IDs are unique', () => {
    const ids = ACTIONS_DATA.map(a => a.id);
    const unique = new Set(ids);
    expect(unique.size).toBe(ids.length);
  });

  test('all savings are positive numbers', () => {
    ACTIONS_DATA.forEach(action => {
      expect(typeof action.saving).toBe('number');
      expect(action.saving).toBeGreaterThan(0);
    });
  });

  test('impact levels are valid values', () => {
    const validImpacts = ['low', 'medium', 'high'];
    ACTIONS_DATA.forEach(action => {
      expect(validImpacts).toContain(action.impact);
    });
  });

  test('categories cover all four areas', () => {
    const cats = new Set(ACTIONS_DATA.map(a => a.cat));
    expect(cats).toContain('transport');
    expect(cats).toContain('home');
    expect(cats).toContain('food');
    expect(cats).toContain('lifestyle');
  });

  test('trees value is proportional to saving (roughly saving/22)', () => {
    ACTIONS_DATA.forEach(action => {
      const expectedTrees = Math.round(action.saving / 22);
      // Allow ±5 trees tolerance
      expect(Math.abs(action.trees - expectedTrees)).toBeLessThanOrEqual(5);
    });
  });

  test('high-impact actions save more than low-impact', () => {
    const highAvg = ACTIONS_DATA
      .filter(a => a.impact === 'high')
      .reduce((sum, a) => sum + a.saving, 0) / ACTIONS_DATA.filter(a => a.impact === 'high').length;
    const lowAvg = ACTIONS_DATA
      .filter(a => a.impact === 'low')
      .reduce((sum, a) => sum + a.saving, 0) / ACTIONS_DATA.filter(a => a.impact === 'low').length;
    expect(highAvg).toBeGreaterThan(lowAvg);
  });

  test('all actions have non-empty title and desc', () => {
    ACTIONS_DATA.forEach(action => {
      expect(action.title.length).toBeGreaterThan(3);
      expect(action.desc.length).toBeGreaterThan(10);
    });
  });
});

// ─────────────────────────────────────────
// INSIGHTS DATA
// ─────────────────────────────────────────
describe('INSIGHTS_DATA integrity', () => {
  test('should have at least 4 insights', () => {
    expect(INSIGHTS_DATA.length).toBeGreaterThanOrEqual(4);
  });

  test('every insight has required fields', () => {
    INSIGHTS_DATA.forEach(insight => {
      expect(insight).toHaveProperty('icon');
      expect(insight).toHaveProperty('title');
      expect(insight).toHaveProperty('body');
      expect(insight).toHaveProperty('tag');
    });
  });

  test('insight body texts are meaningful (> 50 chars)', () => {
    INSIGHTS_DATA.forEach(insight => {
      expect(insight.body.length).toBeGreaterThan(50);
    });
  });

  test('insight titles are unique', () => {
    const titles = INSIGHTS_DATA.map(i => i.title);
    const unique = new Set(titles);
    expect(unique.size).toBe(titles.length);
  });
});

// ─────────────────────────────────────────
// LEADERBOARD DATA
// ─────────────────────────────────────────
describe('LEADERBOARD_DATA integrity', () => {
  test('should have at least 3 entries', () => {
    expect(LEADERBOARD_DATA.length).toBeGreaterThanOrEqual(3);
  });

  test('ranks are sequential starting from 1', () => {
    LEADERBOARD_DATA.forEach((entry, idx) => {
      expect(entry.rank).toBe(idx + 1);
    });
  });

  test('every entry has name, city, score, and badge', () => {
    LEADERBOARD_DATA.forEach(entry => {
      expect(entry).toHaveProperty('name');
      expect(entry).toHaveProperty('city');
      expect(entry).toHaveProperty('score');
      expect(entry).toHaveProperty('badge');
    });
  });
});

// ─────────────────────────────────────────
// CHALLENGES DATA
// ─────────────────────────────────────────
describe('CHALLENGES_DATA integrity', () => {
  test('should have at least 2 challenges', () => {
    expect(CHALLENGES_DATA.length).toBeGreaterThanOrEqual(2);
  });

  test('progress values are between 0 and 100', () => {
    CHALLENGES_DATA.forEach(c => {
      expect(c.progress).toBeGreaterThanOrEqual(0);
      expect(c.progress).toBeLessThanOrEqual(100);
    });
  });

  test('every challenge has name, desc, progress, participants', () => {
    CHALLENGES_DATA.forEach(c => {
      expect(c).toHaveProperty('name');
      expect(c).toHaveProperty('desc');
      expect(c).toHaveProperty('progress');
      expect(c).toHaveProperty('participants');
    });
  });
});

// ─────────────────────────────────────────
// TREND DATA
// ─────────────────────────────────────────
describe('TREND_DATA integrity', () => {
  test('should have 6m, 1y, and all periods', () => {
    expect(TREND_DATA).toHaveProperty('6m');
    expect(TREND_DATA).toHaveProperty('1y');
    expect(TREND_DATA).toHaveProperty('all');
  });

  test('each period has labels, you, and avg arrays', () => {
    Object.keys(TREND_DATA).forEach(period => {
      expect(TREND_DATA[period]).toHaveProperty('labels');
      expect(TREND_DATA[period]).toHaveProperty('you');
      expect(TREND_DATA[period]).toHaveProperty('avg');
    });
  });

  test('labels and data arrays have matching lengths', () => {
    Object.keys(TREND_DATA).forEach(period => {
      const { labels, you, avg } = TREND_DATA[period];
      expect(you.length).toBe(labels.length);
      expect(avg.length).toBe(labels.length);
    });
  });

  test('6-month period has exactly 6 data points', () => {
    expect(TREND_DATA['6m'].labels.length).toBe(6);
  });

  test('all data values are positive numbers', () => {
    Object.keys(TREND_DATA).forEach(period => {
      TREND_DATA[period].you.forEach(v => expect(v).toBeGreaterThan(0));
      TREND_DATA[period].avg.forEach(v => expect(v).toBeGreaterThan(0));
    });
  });

  test('user trend shows overall reduction over time (first > last)', () => {
    const you = TREND_DATA['1y'].you;
    expect(you[0]).toBeGreaterThan(you[you.length - 1]);
  });
});

// ─────────────────────────────────────────
// PLEDGES & TIPS
// ─────────────────────────────────────────
describe('PLEDGES and TIPS_DATA', () => {
  test('at least 4 pledge options exist', () => {
    expect(PLEDGES.length).toBeGreaterThanOrEqual(4);
  });

  test('every pledge has emoji and text', () => {
    PLEDGES.forEach(p => {
      expect(p).toHaveProperty('emoji');
      expect(p).toHaveProperty('text');
      expect(p.text.length).toBeGreaterThan(5);
    });
  });

  test('at least 3 tips exist', () => {
    expect(TIPS_DATA.length).toBeGreaterThanOrEqual(3);
  });

  test('every tip has emoji and text', () => {
    TIPS_DATA.forEach(tip => {
      expect(tip).toHaveProperty('emoji');
      expect(tip).toHaveProperty('text');
    });
  });
});

// ─────────────────────────────────────────
// ACTIVITY DATA
// ─────────────────────────────────────────
describe('ACTIVITY_DATA integrity', () => {
  test('at least 3 activity entries', () => {
    expect(ACTIVITY_DATA.length).toBeGreaterThanOrEqual(3);
  });

  test('every entry has emoji, title, time, and pts', () => {
    ACTIVITY_DATA.forEach(a => {
      expect(a).toHaveProperty('emoji');
      expect(a).toHaveProperty('title');
      expect(a).toHaveProperty('time');
      expect(a).toHaveProperty('pts');
    });
  });

  test('points format includes + sign', () => {
    ACTIVITY_DATA.forEach(a => {
      expect(a.pts).toMatch(/^\+/);
    });
  });
});
