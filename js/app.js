// =============================================
//   ECOTRACE — Main App (app.js)
// =============================================

document.addEventListener('DOMContentLoaded', function () {
  initNav();
  initHeroStats();
  renderActions();
  renderInsights();
  renderCommunity();
  renderActivityFeed();
  initCharts();
  initScrollAnimations();
  updateSliderGradient('weeklyDrive', 0, 1000);
  updateSliderGradient('elecBill', 0, 10000);
  updateSliderGradient('shopping', 0, 50000);
});

// ── NAV ──
function initNav() {
  const nav = document.getElementById('nav');
  const links = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);

    // Active link based on scroll position
    const sections = ['hero', 'calculator', 'dashboard', 'actions', 'community'];
    let current = '';
    sections.forEach(id => {
      const el = document.getElementById(id);
      if (el && window.scrollY >= el.offsetTop - 120) current = id;
    });
    links.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === '#' + current);
    });
  });

  // Hamburger (mobile)
  const hamburger = document.getElementById('hamburger');
  if (hamburger) {
    hamburger.addEventListener('click', () => {
      const navLinks = document.querySelector('.nav-links');
      navLinks.style.display = navLinks.style.display === 'flex' ? 'none' : 'flex';
    });
  }
}

function scrollToSection(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ── HERO STAT COUNTER ──
function initHeroStats() {
  const nums = document.querySelectorAll('.stat-num[data-target]');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseFloat(el.dataset.target);
        const suffix = el.dataset.suffix || '';
        const decimals = target % 1 !== 0 ? 1 : 0;
        animateNumber(el.id || null, 0, target, 1.8, decimals, suffix, el);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });
  nums.forEach(n => observer.observe(n));
}

function animateNumber(id, from, to, duration, decimals, suffix, elDirect) {
  const el = elDirect || (id ? document.getElementById(id) : null);
  if (!el) return;
  const start = performance.now();
  function update(now) {
    const t = Math.min((now - start) / (duration * 1000), 1);
    const ease = 1 - Math.pow(1 - t, 3);
    const val = from + (to - from) * ease;
    el.textContent = (decimals ? val.toFixed(decimals) : Math.round(val)) + (suffix || '');
    if (t < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

// ── ACTIONS ──
let doneActions = new Set();

function renderActions(filter = 'all') {
  const grid = document.getElementById('actionsGrid');
  if (!grid) return;

  const filtered = filter === 'all'
    ? ACTIONS_DATA
    : ACTIONS_DATA.filter(a => a.cat === filter);

  grid.innerHTML = filtered.map(action => `
    <div class="action-card ${doneActions.has(action.id) ? 'done' : ''}"
      data-id="${action.id}" data-saving="${action.saving}"
      onclick="toggleAction('${action.id}')">
      <div class="action-top">
        <span class="action-emoji">${action.emoji}</span>
        <span class="action-impact impact-${action.impact}">
          ${action.impact === 'high' ? '🔥 High' : action.impact === 'medium' ? '⚡ Medium' : '✅ Easy'}
        </span>
      </div>
      <div class="action-title">${action.title}</div>
      <div class="action-desc">${action.desc}</div>
      <div class="action-bottom">
        <span class="action-saving">−${action.saving}kg CO₂/yr</span>
        <div class="action-check">${doneActions.has(action.id) ? '✓' : ''}</div>
      </div>
    </div>
  `).join('');

  recalcImpact();
}

function filterActions(cat) {
  renderActions(cat);
}

function toggleAction(id) {
  if (doneActions.has(id)) {
    doneActions.delete(id);
  } else {
    doneActions.add(id);
    const action = ACTIONS_DATA.find(a => a.id === id);
    if (action) showToast(`✅ Logged: ${action.title} — saved ${action.saving}kg CO₂/yr`);
  }
  const activeFilter = document.querySelector('.filter-btn.active');
  renderActions(activeFilter ? activeFilter.dataset.cat : 'all');
}

function recalcImpact() {
  let totalSaving = 0, totalTrees = 0;
  doneActions.forEach(id => {
    const action = ACTIONS_DATA.find(a => a.id === id);
    if (action) { totalSaving += action.saving; totalTrees += action.trees; }
  });
  const result = window._lastResult;
  const totalKg = result ? result.total : 3100;

  document.getElementById('totalSaving').textContent = totalSaving.toLocaleString();
  document.getElementById('totalTrees').textContent = totalTrees;
  document.getElementById('totalPercent').textContent =
    Math.min(Math.round(totalSaving / totalKg * 100), 100) + '%';
}

// ── INSIGHTS ──
function renderInsights() {
  const grid = document.getElementById('insightsGrid');
  if (!grid) return;
  grid.innerHTML = INSIGHTS_DATA.map(insight => `
    <div class="insight-card">
      <div class="insight-header">
        <div class="insight-icon" style="background:${insight.color}">
          <span>${insight.icon}</span>
        </div>
        <div class="insight-title">${insight.title}</div>
      </div>
      <div class="insight-body">${insight.body}</div>
      <span class="insight-tag"
        style="background:${insight.tagColor};color:${insight.tagText}">
        ${insight.tag}
      </span>
    </div>
  `).join('');
}

// ── COMMUNITY ──
function renderCommunity() {
  renderLeaderboard();
  renderChallenges();
  renderPledges();
  renderTips();
}

function renderLeaderboard() {
  const el = document.getElementById('leaderboard');
  if (!el) return;
  el.innerHTML = LEADERBOARD_DATA.map(item => `
    <div class="lb-item">
      <span class="lb-rank" style="color:${item.rank <= 3 ? '#fbbf24' : 'var(--text3)'}">${item.rank}</span>
      <div class="lb-avatar">${item.avatar}</div>
      <div style="flex:1">
        <div class="lb-name">${item.name}</div>
        <div style="font-size:11px;color:var(--text3)">${item.city}</div>
      </div>
      <span class="lb-score">${item.score}</span>
      <span class="lb-badge">${item.badge}</span>
    </div>
  `).join('');
}

function renderChallenges() {
  const el = document.getElementById('challengesList');
  if (!el) return;
  el.innerHTML = CHALLENGES_DATA.map(c => `
    <div class="challenge-item">
      <div class="challenge-name">${c.name}</div>
      <div class="challenge-desc">${c.desc}</div>
      <div class="challenge-progress">
        <div class="challenge-fill" style="width:${c.progress}%"></div>
      </div>
      <div class="challenge-meta">
        <span>${c.participants} participants</span>
        <span>${c.daysLeft}</span>
      </div>
    </div>
  `).join('');
}

let selectedPledge = null;
function renderPledges() {
  const el = document.getElementById('pledgeOptions');
  if (!el) return;
  el.innerHTML = PLEDGES.map((p, i) => `
    <div class="pledge-option" data-index="${i}" onclick="selectPledge(${i})">
      <span>${p.emoji}</span>
      <span>${p.text}</span>
    </div>
  `).join('');
}

function selectPledge(index) {
  selectedPledge = index;
  document.querySelectorAll('.pledge-option').forEach((el, i) => {
    el.classList.toggle('selected', i === index);
  });
}

function makePledge() {
  if (selectedPledge === null) {
    showToast('👆 Please select a pledge first!');
    return;
  }
  const pledge = PLEDGES[selectedPledge];
  const countEl = document.getElementById('pledgeTotal');
  if (countEl) {
    const current = parseInt(countEl.textContent.replace(/,/g, '')) || 12847;
    countEl.textContent = (current + 1).toLocaleString();
  }
  showToast(`🌿 Pledge made: "${pledge.text}". The planet thanks you!`);
  document.querySelectorAll('.pledge-option').forEach(el => el.classList.remove('selected'));
  selectedPledge = null;
}

function renderTips() {
  const el = document.getElementById('tipsCarousel');
  if (!el) return;
  el.innerHTML = TIPS_DATA.map(tip => `
    <div class="tip-item">
      <span class="tip-emoji">${tip.emoji}</span>
      <span class="tip-text">${tip.text}</span>
    </div>
  `).join('');
}

// ── ACTIVITY FEED ──
function renderActivityFeed() {
  const el = document.getElementById('activityFeed');
  if (!el) return;
  el.innerHTML = ACTIVITY_DATA.map(a => `
    <div class="activity-item">
      <span class="activity-emoji">${a.emoji}</span>
      <div class="activity-text">
        <div class="activity-title">${a.title}</div>
        <div class="activity-time">${a.time}</div>
      </div>
      <span class="activity-pts">${a.pts}</span>
    </div>
  `).join('');
}

// ── SHARE RESULT ──
function shareResult() {
  const result = window._lastResult;
  if (!result) { showToast('Complete the calculator first!'); return; }
  const text = `I just calculated my carbon footprint: ${result.totalTonnes} tonnes CO₂/year on EcoTrace! 🌍 Join me in reducing our impact.`;
  if (navigator.share) {
    navigator.share({ title: 'My Carbon Footprint — EcoTrace', text, url: window.location.href });
  } else if (navigator.clipboard) {
    navigator.clipboard.writeText(text).then(() => showToast('📋 Result copied to clipboard!'));
  } else {
    showToast('📊 Your footprint: ' + result.totalTonnes + ' tonnes CO₂/year');
  }
}

// ── TOAST ──
function showToast(msg) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toast._timeout);
  toast._timeout = setTimeout(() => toast.classList.remove('show'), 3500);
}

// ── SCROLL ANIMATIONS ──
function initScrollAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

  const animatables = document.querySelectorAll(
    '.dash-card, .kpi-card, .action-card, .insight-card, ' +
    '.leaderboard-card, .challenge-card, .pledge-card, .tips-card'
  );

  animatables.forEach((el, i) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(28px)';
    el.style.transition = `opacity 0.5s ease ${i * 0.05}s, transform 0.5s ease ${i * 0.05}s`;
    observer.observe(el);
  });
}
