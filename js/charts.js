// =============================================
//   ECOTRACE — Charts Module (charts.js)
// =============================================

let trendChartInstance = null;
let categoryChartInstance = null;
let compareChartInstance = null;

Chart.defaults.color = '#6b7280';
Chart.defaults.borderColor = 'rgba(34,197,94,0.08)';
Chart.defaults.font.family = "'DM Sans', sans-serif";

function initCharts() {
  initTrendChart('6m');
  initCategoryChart();
  initCompareChart();
}

function initTrendChart(period) {
  const ctx = document.getElementById('trendChart');
  if (!ctx) return;

  if (trendChartInstance) trendChartInstance.destroy();

  const data = TREND_DATA[period];

  trendChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: data.labels,
      datasets: [
        {
          label: 'You',
          data: data.you,
          borderColor: '#22c55e',
          backgroundColor: 'rgba(34,197,94,0.08)',
          borderWidth: 2.5,
          fill: true,
          tension: 0.4,
          pointBackgroundColor: '#22c55e',
          pointBorderColor: '#080e08',
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 7
        },
        {
          label: 'Avg User',
          data: data.avg,
          borderColor: 'rgba(107,114,128,0.5)',
          backgroundColor: 'transparent',
          borderWidth: 1.5,
          fill: false,
          tension: 0.4,
          borderDash: [5, 5],
          pointRadius: 2,
          pointHoverRadius: 5
        }
      ]
    },
    options: {
      responsive: true,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: {
          position: 'top',
          align: 'end',
          labels: {
            boxWidth: 12, boxHeight: 12,
            usePointStyle: true, pointStyle: 'circle',
            color: '#9ca3af', font: { size: 12 }
          }
        },
        tooltip: {
          backgroundColor: 'rgba(13,21,13,0.95)',
          borderColor: 'rgba(34,197,94,0.2)',
          borderWidth: 1,
          titleColor: '#f0fdf4',
          bodyColor: '#9ca3af',
          padding: 12,
          callbacks: {
            label: ctx => ` ${ctx.dataset.label}: ${ctx.parsed.y} kg CO₂`
          }
        }
      },
      scales: {
        x: {
          grid: { color: 'rgba(34,197,94,0.05)' },
          ticks: { color: '#6b7280', font: { size: 11 } }
        },
        y: {
          grid: { color: 'rgba(34,197,94,0.05)' },
          ticks: {
            color: '#6b7280', font: { size: 11 },
            callback: v => v + ' kg'
          }
        }
      }
    }
  });
}

function updateTrendChart(period) {
  initTrendChart(period);
}

function initCategoryChart() {
  const ctx = document.getElementById('categoryChart');
  if (!ctx) return;

  if (categoryChartInstance) categoryChartInstance.destroy();

  const categories = ['Transport', 'Home', 'Food', 'Lifestyle'];
  const values = [45, 22, 23, 10];
  const colors = ['#ef4444', '#3b82f6', '#eab308', '#a855f7'];

  categoryChartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: categories,
      datasets: [{
        data: values,
        backgroundColor: colors.map(c => c + '99'),
        borderColor: colors,
        borderWidth: 2,
        hoverBackgroundColor: colors,
        hoverBorderColor: '#080e08',
        hoverBorderWidth: 3
      }]
    },
    options: {
      responsive: true,
      cutout: '68%',
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: 'rgba(13,21,13,0.95)',
          borderColor: 'rgba(34,197,94,0.2)',
          borderWidth: 1,
          callbacks: {
            label: ctx => ` ${ctx.label}: ${ctx.parsed}%`
          }
        }
      }
    }
  });

  // Custom legend
  const legend = document.getElementById('donutLegend');
  if (legend) {
    legend.innerHTML = categories.map((c, i) => `
      <div class="legend-item">
        <div class="legend-dot" style="background:${colors[i]}"></div>
        <span>${c} ${values[i]}%</span>
      </div>
    `).join('');
  }
}

function initCompareChart() {
  const ctx = document.getElementById('compareChart');
  if (!ctx) return;

  if (compareChartInstance) compareChartInstance.destroy();

  const labels = ['You', 'India Avg', 'World Avg', 'EU Avg', '2030 Target', 'US Avg'];
  const values = [3.1, 1.9, 4.8, 6.4, 2.5, 14.2];
  const colors = ['#22c55e', '#84cc16', '#eab308', '#f97316', '#14b8a6', '#ef4444'];

  compareChartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [{
        data: values,
        backgroundColor: colors.map(c => c + '33'),
        borderColor: colors,
        borderWidth: 2,
        borderRadius: 8,
        borderSkipped: false
      }]
    },
    options: {
      responsive: true,
      indexAxis: 'y',
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: 'rgba(13,21,13,0.95)',
          borderColor: 'rgba(34,197,94,0.2)',
          borderWidth: 1,
          callbacks: {
            label: ctx => ` ${ctx.parsed.x} tonnes CO₂/year`
          }
        }
      },
      scales: {
        x: {
          grid: { color: 'rgba(34,197,94,0.05)' },
          ticks: {
            color: '#6b7280', font: { size: 11 },
            callback: v => v + 't'
          }
        },
        y: {
          grid: { display: false },
          ticks: { color: '#9ca3af', font: { size: 12 } }
        }
      }
    }
  });
}
