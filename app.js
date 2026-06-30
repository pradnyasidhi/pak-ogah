// Initialize Lucide icons
lucide.createIcons();

// Retrieve user from local storage
document.addEventListener('DOMContentLoaded', () => {
  const user = localStorage.getItem('pakOgahUser') || 'Tamu';
  const nameDisplay = document.getElementById('userNameDisplay');
  if(nameDisplay) nameDisplay.textContent = user;
  
  initCharts();
  renderAlerts();
  renderMapPoints();
});

// Mock Data for Dashboard
const alertsData = [
  { id: 1, title: 'Pengadaan Alat Kesehatan', instansi: 'Dinas Kesehatan Prov. X', risk: 'Sangat Tinggi', score: 92, type: 'critical' },
  { id: 2, title: 'Pembangunan Jalan Desa', instansi: 'Kab. Y - Dinas PUPR', risk: 'Tinggi', score: 78, type: 'high' },
  { id: 3, title: 'Belanja Modal Peralatan', instansi: 'Dinas Pendidikan Kota Z', risk: 'Tinggi', score: 75, type: 'high' }
];

function renderAlerts() {
  const list = document.getElementById('alertsList');
  if(!list) return;
  
  list.innerHTML = alertsData.map(alert => {
    const isCritical = alert.type === 'critical';
    return `
      <div class="bg-white/5 rounded-xl p-3 border border-white/5 flex gap-3 cursor-pointer hover:bg-white/10 transition group relative overflow-hidden">
        ${isCritical ? '<div class="absolute left-0 top-0 bottom-0 w-1 bg-red-500"></div>' : '<div class="absolute left-0 top-0 bottom-0 w-1 bg-orange-500"></div>'}
        <div class="w-10 h-10 rounded-lg ${isCritical ? 'bg-red-500/20 text-red-500' : 'bg-orange-500/20 text-orange-400'} flex items-center justify-center shrink-0">
          <i data-lucide="alert-triangle"></i>
        </div>
        <div class="flex-1">
          <p class="text-xs font-bold text-white mb-0.5 group-hover:text-emerald-400 transition">${alert.title}</p>
          <p class="text-[10px] text-gray-400">${alert.instansi}</p>
        </div>
        <div class="text-right">
          <p class="text-[10px] ${isCritical ? 'text-red-400' : 'text-orange-400'} font-bold">Risiko ${alert.risk}</p>
          <p class="text-xs text-white font-bold">Skor ${alert.score}<span class="text-[10px] text-gray-500">/100</span></p>
        </div>
      </div>
    `;
  }).join('');
  lucide.createIcons();
}

function initCharts() {
  // Common chart options for dark theme
  Chart.defaults.color = '#9ca3af';
  Chart.defaults.font.family = 'Inter';
  
  // Trend Chart
  const trendCtx = document.getElementById('trendChart');
  if(trendCtx) {
    new Chart(trendCtx, {
      type: 'line',
      data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun'],
        datasets: [
          { label: 'Risiko Tinggi', data: [20, 35, 45, 60, 80, 110], borderColor: '#ef4444', backgroundColor: '#ef4444', tension: 0.4, borderWidth: 2, pointRadius: 2 },
          { label: 'Risiko Sedang', data: [40, 50, 65, 55, 75, 95], borderColor: '#eab308', backgroundColor: '#eab308', tension: 0.4, borderWidth: 2, pointRadius: 2 },
          { label: 'Risiko Rendah', data: [100, 110, 95, 120, 130, 150], borderColor: '#22c55e', backgroundColor: '#22c55e', tension: 0.4, borderWidth: 2, pointRadius: 2 },
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom', labels: { boxWidth: 8, usePointStyle: true, padding: 15, font: { size: 10 } } }
        },
        scales: {
          y: { grid: { color: 'rgba(255,255,255,0.05)' }, beginAtZero: true },
          x: { grid: { display: false } }
        }
      }
    });
  }

  // Pie Chart
  const pieCtx = document.getElementById('pieChart');
  if(pieCtx) {
    new Chart(pieCtx, {
      type: 'doughnut',
      data: {
        labels: ['Pengadaan Barang', 'Penyalahgunaan Anggaran', 'Mark Up', 'Konflik Kepentingan', 'Lainnya'],
        datasets: [{
          data: [45, 25, 15, 10, 5],
          backgroundColor: ['#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#10b981'],
          borderWidth: 0,
          hoverOffset: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '70%',
        plugins: {
          legend: { position: 'right', labels: { boxWidth: 8, usePointStyle: true, font: { size: 10 } } }
        }
      }
    });
  }
}

function renderMapPoints() {
  const container = document.getElementById('mapPoints');
  if(!container) return;

  // Fake points spread across map
  const points = [
    { x: '25%', y: '45%', type: 'high', name: 'Sumatera Utara' },
    { x: '30%', y: '60%', type: 'medium', name: 'Sumatera Selatan' },
    { x: '40%', y: '75%', type: 'critical', name: 'DKI Jakarta' },
    { x: '45%', y: '80%', type: 'high', name: 'Jawa Barat' },
    { x: '50%', y: '75%', type: 'medium', name: 'Jawa Tengah' },
    { x: '55%', y: '85%', type: 'low', name: 'Jawa Timur' },
    { x: '60%', y: '50%', type: 'low', name: 'Kalimantan Timur' },
    { x: '75%', y: '65%', type: 'medium', name: 'Sulawesi Selatan' },
    { x: '90%', y: '70%', type: 'critical', name: 'Papua' }
  ];

  container.innerHTML = points.map(p => {
    let colorClass = 'risk-low';
    if(p.type === 'medium') colorClass = 'risk-medium';
    if(p.type === 'high') colorClass = 'risk-high pulse-point';
    if(p.type === 'critical') colorClass = 'risk-critical pulse-point';
    
    return `
      <div class="risk-point ${colorClass}" style="left: ${p.x}; top: ${p.y};">
        <div class="tooltip">${p.name}<br><span class="font-bold opacity-80">Klik untuk detail</span></div>
      </div>
    `;
  }).join('');
}

// Modal Logic
function toggleInputModal() {
  const modal = document.getElementById('inputModal');
  if(modal.classList.contains('hidden')) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    resetModal();
  } else {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}

function resetModal() {
  document.getElementById('aiForm').style.display = 'block';
  document.getElementById('aiForm').reset();
  document.getElementById('aiLoadingState').classList.add('hidden');
  document.getElementById('aiLoadingState').classList.remove('flex');
  document.getElementById('aiResultState').classList.add('hidden');
}

// AI Simulation Logic
let currentAnalyzedData = null;

function processAiAnalysis(e) {
  e.preventDefault();
  const projectName = document.getElementById('aiProjectName').value;
  const budget = document.getElementById('aiProjectBudget').value;
  
  // Hide form, show loading
  document.getElementById('aiForm').style.display = 'none';
  const loading = document.getElementById('aiLoadingState');
  loading.classList.remove('hidden');
  loading.classList.add('flex');

  // Simulate network request & AI processing
  setTimeout(() => {
    loading.classList.add('hidden');
    loading.classList.remove('flex');
    
    // Generate fake AI response
    let score = Math.floor(Math.random() * 40) + 50; // Random score 50-90
    if(budget > 5000000000) score += 10; // Higher budget = higher fake risk
    
    let riskLabel, riskColor, riskReason;
    if(score >= 80) {
      riskLabel = 'SANGAT TINGGI';
      riskColor = 'text-red-500 border-red-500/30 bg-red-500/20';
      riskReason = 'Indikasi Mark-up harga material mencapai 350% di atas Harga Perkiraan Sendiri (HPS). Pola tender berulang dengan penyedia yang sama.';
    } else if(score >= 60) {
      riskLabel = 'TINGGI';
      riskColor = 'text-orange-500 border-orange-500/30 bg-orange-500/20';
      riskReason = 'Spesifikasi teknis terlalu mengarah pada satu merk tertentu, membatasi persaingan sehat.';
    } else {
      riskLabel = 'SEDANG';
      riskColor = 'text-yellow-500 border-yellow-500/30 bg-yellow-500/20';
      riskReason = 'Dokumen administrasi kurang lengkap namun harga penawaran masih dalam batas kewajaran historis.';
    }

    currentAnalyzedData = {
      id: Date.now(),
      title: projectName,
      instansi: 'Data Baru Diinput',
      risk: riskLabel.toLowerCase().replace(/\b\w/g, l => l.toUpperCase()),
      score: score > 100 ? 99 : score,
      type: score >= 80 ? 'critical' : (score >= 60 ? 'high' : 'medium')
    };

    // Update Result UI
    document.getElementById('resProjectName').textContent = projectName;
    document.getElementById('resScore').textContent = currentAnalyzedData.score;
    document.getElementById('resReason').textContent = riskReason;
    
    const badge = document.getElementById('resBadge');
    badge.className = `px-4 py-1.5 rounded-lg font-black text-sm uppercase tracking-wider flex items-center gap-2 border ${riskColor}`;
    badge.innerHTML = `<i data-lucide="alert-triangle" class="w-4 h-4"></i> ${riskLabel}`;
    
    document.getElementById('aiResultState').classList.remove('hidden');
    lucide.createIcons();
  }, 2500); // 2.5 second fake delay
}

function saveAndCloseModal() {
  if(currentAnalyzedData) {
    alertsData.unshift(currentAnalyzedData);
    if(alertsData.length > 5) alertsData.pop();
    renderAlerts();
  }
  toggleInputModal();
}
