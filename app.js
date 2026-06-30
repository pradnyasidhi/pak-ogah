// ==========================================
// INISIALISASI UTAMA
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    // 1. Render semua ikon Lucide
    lucide.createIcons();

    // 2. Tampilkan Nama User dari Login (jika ada)
    const user = localStorage.getItem('pakOgahUser') || 'Admin';
    const userDisplay = document.getElementById('userNameDisplay');
    if (userDisplay) {
        userDisplay.textContent = user;
    }

    // 3. Jalankan fungsi dashboard hanya jika elemen chart tersedia (berada di dashboard.html)
    if (document.getElementById('trendChart')) {
        initCharts();
        initMapPoints();
        loadInitialAlerts();
    }
});

// ==========================================
// BAGIAN GRAFIK (CHART.JS)
// ==========================================
function initCharts() {
    // Grafik Tren Risiko (Line Chart)
    const ctxTrend = document.getElementById('trendChart').getContext('2d');
    new Chart(ctxTrend, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun'],
            datasets: [{
                label: 'Risiko Terdeteksi',
                data: [12, 19, 15, 25, 22, 42],
                borderColor: '#158066', // Warna Primary (Emerald gelap)
                backgroundColor: 'rgba(21, 128, 102, 0.2)',
                borderWidth: 2,
                tension: 0.4, // Garis melengkung
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: { 
                    grid: { color: 'rgba(255,255,255,0.05)' }, 
                    ticks: { color: '#9ca3af', font: { size: 10 } } 
                },
                x: { 
                    grid: { display: false }, 
                    ticks: { color: '#9ca3af', font: { size: 10 } } 
                }
            }
        }
    });

    // Grafik Kategori (Donut Chart)
    const ctxPie = document.getElementById('pieChart').getContext('2d');
    new Chart(ctxPie, {
        type: 'doughnut',
        data: {
            labels: ['Mark-up Harga', 'Fiktif', 'Kualitas Kurang', 'Lainnya'],
            datasets: [{
                data: [45, 25, 20, 10],
                backgroundColor: ['#ef4444', '#f59e0b', '#3b82f6', '#10b981'],
                borderWidth: 0,
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { 
                    position: 'right', 
                    labels: { color: '#d1d5db', font: { size: 11 }, padding: 15 } 
                }
            },
            cutout: '75%'
        }
    });
}

// ==========================================
// BAGIAN PETA & PERINGATAN (MOCK DATA)
// ==========================================
function initMapPoints() {
    const mapContainer = document.getElementById('mapPoints');
    if (!mapContainer) return;

    // Koordinat simulasi titik peringatan di peta
    const points = [
        { x: '25%', y: '45%', color: 'bg-red-500', pulse: true },    // Sumatera
        { x: '45%', y: '65%', color: 'bg-yellow-500', pulse: false }, // Jawa
        { x: '75%', y: '50%', color: 'bg-emerald-500', pulse: false } // Sulawesi
    ];

    points.forEach(pt => {
        const dot = document.createElement('div');
        dot.className = `absolute w-3 h-3 rounded-full ${pt.color} shadow-lg z-10`;
        dot.style.left = pt.x;
        dot.style.top = pt.y;
        
        if (pt.pulse) {
            const pulse = document.createElement('div');
            pulse.className = `absolute -inset-2 rounded-full ${pt.color} opacity-40 animate-ping`;
            dot.appendChild(pulse);
        }
        
        mapContainer.appendChild(dot);
    });
}

// Fungsi untuk membuat elemen HTML peringatan baru
function createAlertElement(title, location, time, isHighRisk = false) {
    const color = isHighRisk ? 'red' : 'yellow';
    const icon = isHighRisk ? 'alert-triangle' : 'alert-circle';
    
    return `
    <div class="bg-white/5 border border-white/10 rounded-xl p-3 flex gap-3 hover:bg-white/10 transition cursor-pointer group">
      <div class="w-10 h-10 rounded-lg bg-${color}-500/20 flex items-center justify-center shrink-0 border border-${color}-500/30 group-hover:bg-${color}-500/30 transition">
        <i data-lucide="${icon}" class="w-5 h-5 text-${color}-400"></i>
      </div>
      <div class="flex-1">
        <div class="flex justify-between items-start">
          <h4 class="text-sm font-bold text-white leading-tight">${title}</h4>
          <span class="text-[10px] text-gray-500 whitespace-nowrap ml-2">${time}</span>
        </div>
        <p class="text-xs text-gray-400 mt-1">${location}</p>
      </div>
    </div>
    `;
}

function loadInitialAlerts() {
    const alertsList = document.getElementById('alertsList');
    if (!alertsList) return;
    
    // Memuat data peringatan statis di awal
    alertsList.innerHTML = 
        createAlertElement('Indikasi Mark-up Pengadaan Alkes', 'RSUD Provinsi, Kode: #892', '10 Menit', true) +
        createAlertElement('Volume Pekerjaan Tidak Sesuai', 'Dinas PUPR, Proyek Jalan', '1 Jam', false) +
        createAlertElement('Dokumen Kontrak Bermasalah', 'Dinas Pendidikan, Tender', '3 Jam', true);
    
    lucide.createIcons(); // Render ikon untuk elemen baru
}

// ==========================================
// BAGIAN LOGIKA MODAL & ANALISIS AI
// ==========================================
let currentAnalyzedProject = "";

function toggleInputModal() {
    const modal = document.getElementById('inputModal');
    
    if (modal.classList.contains('hidden')) {
        // Buka modal
        modal.classList.remove('hidden');
        modal.classList.add('flex');
        
        // Reset tampilan kembali ke Form input
        document.getElementById('aiForm').classList.remove('hidden');
        document.getElementById('aiLoadingState').classList.add('hidden');
        document.getElementById('aiLoadingState').classList.remove('flex');
        document.getElementById('aiResultState').classList.add('hidden');
        
        // Bersihkan isian form
        document.getElementById('aiForm').reset();
    } else {
        // Tutup modal
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }
}

function processAiAnalysis(e) {
    e.preventDefault(); // Mencegah reload halaman
    
    // Ambil data dari form
    currentAnalyzedProject = document.getElementById('aiProjectName').value;
    
    // Elemen state
    const form = document.getElementById('aiForm');
    const loading = document.getElementById('aiLoadingState');
    const result = document.getElementById('aiResultState');
    
    // Transisi: Sembunyikan form, tampilkan loading animasi
    form.classList.add('hidden');
    loading.classList.remove('hidden');
    loading.classList.add('flex');
    
    // Simulasi waktu proses AI (2.5 detik)
    setTimeout(() => {
        // Sembunyikan loading
        loading.classList.add('hidden');
        loading.classList.remove('flex');
        
        // Mempersiapkan Hasil (Simulasi Skor Acak 60 - 98)
        document.getElementById('resProjectName').textContent = currentAnalyzedProject;
        const score = Math.floor(Math.random() * 39) + 60; 
        document.getElementById('resScore').textContent = score;
        
        const badge = document.getElementById('resBadge');
        const reason = document.getElementById('resReason');
        
        // Logika warna & pesan berdasarkan skor risiko
        if (score >= 85) {
            badge.className = "px-4 py-1.5 rounded-lg font-black text-sm uppercase tracking-wider flex items-center gap-2 bg-red-500/20 text-red-500 border border-red-500/30";
            badge.innerHTML = '<i data-lucide="alert-triangle" class="w-4 h-4"></i> RISIKO TINGGI';
            reason.className = "text-sm text-white font-medium bg-red-500/10 p-3 rounded-lg border border-red-500/20";
            reason.textContent = "AI mendeteksi anomali parah! Terdapat mark-up harga barang 350% di atas Harga Perkiraan Sendiri (HPS) dan spesifikasi fiktif.";
        } else if (score >= 70) {
            badge.className = "px-4 py-1.5 rounded-lg font-black text-sm uppercase tracking-wider flex items-center gap-2 bg-yellow-500/20 text-yellow-500 border border-yellow-500/30";
            badge.innerHTML = '<i data-lucide="alert-circle" class="w-4 h-4"></i> RISIKO SEDANG';
            reason.className = "text-sm text-white font-medium bg-yellow-500/10 p-3 rounded-lg border border-yellow-500/20";
            reason.textContent = "Volume rincian pekerjaan perlu ditinjau ulang. Terdapat perbedaan spesifikasi dengan dokumen kerangka acuan kerja.";
        } else {
            badge.className = "px-4 py-1.5 rounded-lg font-black text-sm uppercase tracking-wider flex items-center gap-2 bg-emerald-500/20 text-emerald-500 border border-emerald-500/30";
            badge.innerHTML = '<i data-lucide="shield-check" class="w-4 h-4"></i> AMAN TERKENDALI';
            reason.className = "text-sm text-white font-medium bg-emerald-500/10 p-3 rounded-lg border border-emerald-500/20";
            reason.textContent = "Dokumen terverifikasi. Pola anggaran sesuai dengan standar kewajaran historis dan nilai pasar.";
        }
        
        // Tampilkan hasil akhir
        result.classList.remove('hidden');
        result.classList.add('block');
        
        // Render ikon di dalam badge yang baru diganti
        lucide.createIcons();
        
    }, 2500); // 2500ms = 2.5 detik
}

function saveAndCloseModal() {
    // Ambil list peringatan dan skor untuk menentukan warna
    const alertsList = document.getElementById('alertsList');
    const score = parseInt(document.getElementById('resScore').textContent);
    const isHighRisk = score >= 85;
    
    // Jika risiko sedang atau tinggi, masukkan ke log Peringatan Terkini
    if (score >= 70) {
        const newAlertHTML = createAlertElement(
            `Investigasi AI: ${currentAnalyzedProject}`, 
            `Skor Risiko: ${score}/100`, 
            'Baru Saja', 
            isHighRisk
        );
        // Sisipkan ke urutan paling atas
        alertsList.insertAdjacentHTML('afterbegin', newAlertHTML);
        lucide.createIcons();
    }
    
    // Tutup modal
    toggleInputModal();
}