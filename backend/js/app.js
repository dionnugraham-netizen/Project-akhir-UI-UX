const SEED_DATA = {
  pendaftar: [
    { id: 1, noDaftar: "PPDB-001", nama: "Ahmad Fauzan", nisn: "0081234561", jalur: "Domisili", status: "Diterima" },
    { id: 2, noDaftar: "PPDB-002", nama: "Siti Nurhaliza", nisn: "0081234562", jalur: "Prestasi", status: "Menunggu Verifikasi" },
    { id: 3, noDaftar: "PPDB-003", nama: "Budi Santoso", nisn: "0081234563", jalur: "Afirmasi", status: "Diterima" },
    { id: 4, noDaftar: "PPDB-004", nama: "Rina Marlina", nisn: "0081234564", jalur: "Mutasi", status: "Ditolak" }
  ],
  jalur: [
    { id: 1, nama: "Domisili", kuota: 120, syarat: "KK minimal 1 tahun", status: "Aktif" },
    { id: 2, nama: "Afirmasi", kuota: 50, syarat: "KIP / PKH / SKTM", status: "Aktif" },
    { id: 3, nama: "Prestasi", kuota: 80, syarat: "Nilai rapor / sertifikat lomba", status: "Aktif" },
    { id: 4, nama: "Mutasi", kuota: 20, syarat: "Surat pindah tugas orang tua", status: "Aktif" }
  ],
  pengumuman: [
    { id: 1, judul: "Pembukaan Pendaftaran PPDB Gelombang 1", tanggal: "2026-12-01", isi: "Pendaftaran dibuka secara online.", status: "Dipublikasikan" },
    { id: 2, judul: "Jadwal Verifikasi Berkas Fisik", tanggal: "2026-12-10", isi: "Membawa berkas asli ke sekolah.", status: "Dipublikasikan" },
    { id: 3, judul: "Pengumuman Hasil Seleksi Akhir", tanggal: "2026-12-20", isi: "Cek hasil menggunakan nomor pendaftaran.", status: "Draft" }
  ]
};

function getStore(key) {
  const raw = localStorage.getItem(`ppdb_v2_${key}`);
  if (!raw) {
    localStorage.setItem(`ppdb_v2_${key}`, JSON.stringify(SEED_DATA[key]));
    return [...SEED_DATA[key]];
  }
  return JSON.parse(raw);
}

function setStore(key, data) {
  localStorage.setItem(`ppdb_v2_${key}`, JSON.stringify(data));
}

function resetForm(formId, hiddenId) {
  document.getElementById(formId).reset();
  document.getElementById(hiddenId).value = "";
}

function fokusForm(formId, hiddenId, inputFocusId) {
  resetForm(formId, hiddenId);
  const el = document.getElementById(inputFocusId);
  el.scrollIntoView({ behavior: "smooth", block: "center" });
  el.focus();
}

// =========================================================
// HALAMAN 03: LOGIN
// =========================================================
function initLogin() {
  const form = document.getElementById("formLogin");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const user = document.getElementById("loginUser").value.trim().toLowerCase();
    if (user.includes("admin")) {
      window.location.href = "dashboard.html";
    } else {
      alert("Login siswa berhasil! Untuk masuk halaman Admin, klik tombol 'Masuk sebagai admin (demo)' di bawah.");
    }
  });
}

// =========================================================
// HALAMAN 06: DASHBOARD
// =========================================================
function initDashboard() {
  const pendaftar = getStore("pendaftar");
  document.getElementById("statTotal").textContent = pendaftar.length;
  document.getElementById("statMenunggu").textContent = pendaftar.filter((x) => x.status === "Menunggu Verifikasi").length;
  document.getElementById("statDiterima").textContent = pendaftar.filter((x) => x.status === "Diterima").length;
  document.getElementById("statDitolak").textContent = pendaftar.filter((x) => x.status === "Ditolak").length;

  const container = document.getElementById("listPendaftarTerbaru");
  container.innerHTML = pendaftar.slice(-4).reverse().map((p) => `
    <div class="d-flex justify-content-between align-items-center rounded px-3 py-2 mb-2" style="background:#f8fafc;">
      <span class="font-weight-bold text-dark">${p.nama}</span>
      <span class="text-muted">${p.jalur}</span>
      <span class="text-primary font-weight-bold">${p.status}</span>
    </div>
  `).join("");

  const labels = ["Domisili", "Afirmasi", "Prestasi", "Mutasi"];
  const counts = labels.map((j) => pendaftar.filter((p) => p.jalur.toLowerCase() === j.toLowerCase()).length);

  const ctx = document.getElementById("chartJalur").getContext("2d");
  new Chart(ctx, {
    type: "bar",
    data: {
      labels: labels,
      datasets: [{
        data: counts,
        backgroundColor: ["#1d6ce0", "#6ea8fe", "#4f8df9", "#9ec5fe"],
        borderRadius: 10,
        barThickness: 56
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { display: false } },
        y: { beginAtZero: true, ticks: { stepSize: 1 }, grid: { color: "#f1f5f9" } }
      }
    }
  });
}

// =========================================================
// HALAMAN 07: DATA PENDAFTAR
// =========================================================
function initPendaftar() {
  const tbody = document.getElementById("tbodyPendaftar");
  const searchInput = document.getElementById("searchPendaftar");

  function render(keyword = "") {
    const list = getStore("pendaftar").filter((item) =>
      item.noDaftar.toLowerCase().includes(keyword.toLowerCase()) ||
      item.nama.toLowerCase().includes(keyword.toLowerCase()) ||
      item.jalur.toLowerCase().includes(keyword.toLowerCase()) ||
      item.status.toLowerCase().includes(keyword.toLowerCase())
    );

    tbody.innerHTML = list.map((p) => `
      <tr>
        <td>${p.noDaftar}</td>
        <td><strong>${p.nama}</strong><br><small class="text-muted">NISN: ${p.nisn}</small></td>
        <td>${p.jalur}</td>
        <td>${p.status}</td>
        <td>
          <a href="#formPendaftar" onclick="editPendaftar(${p.id})" class="action-link">Ubah</a>
          <span class="text-muted mx-1">|</span>
          <a onclick="hapusPendaftar(${p.id})" class="action-link">Hapus</a>
        </td>
      </tr>
    `).join("");
  }

  window.editPendaftar = (id) => {
    const item = getStore("pendaftar").find((x) => x.id === id);
    if (!item) return;
    document.getElementById("pendaftarId").value = item.id;
    document.getElementById("namaPendaftar").value = item.nama;
    document.getElementById("nisnPendaftar").value = item.nisn;
    document.getElementById("jalurPendaftar").value = item.jalur;
    document.getElementById("statusPendaftar").value = item.status;
  };

  window.hapusPendaftar = (id) => {
    if (!confirm("Yakin ingin menghapus data pendaftar ini?")) return;
    setStore("pendaftar", getStore("pendaftar").filter((x) => x.id !== id));
    render(searchInput.value);
  };

  document.getElementById("formPendaftar").addEventListener("submit", (e) => {
    e.preventDefault();
    const id = document.getElementById("pendaftarId").value;
    const list = getStore("pendaftar");
    const payload = {
      nama: document.getElementById("namaPendaftar").value.trim(),
      nisn: document.getElementById("nisnPendaftar").value.trim(),
      jalur: document.getElementById("jalurPendaftar").value,
      status: document.getElementById("statusPendaftar").value
    };

    if (id) {
      const idx = list.findIndex((x) => x.id === Number(id));
      if (idx !== -1) list[idx] = { ...list[idx], ...payload };
    } else {
      const nextId = list.length ? Math.max(...list.map((x) => x.id)) + 1 : 1;
      list.push({ id: nextId, noDaftar: `PPDB-${String(nextId).padStart(3, "0")}`, ...payload });
    }

    setStore("pendaftar", list);
    resetForm("formPendaftar", "pendaftarId");
    render(searchInput.value);
  });

  searchInput.addEventListener("input", () => render(searchInput.value));
  document.getElementById("btnCariPendaftar").addEventListener("click", () => render(searchInput.value));
  render();
}

// =========================================================
// HALAMAN 08: JALUR & KUOTA
// =========================================================
function initJalur() {
  const tbody = document.getElementById("tbodyJalur");
  const searchInput = document.getElementById("searchJalur");

  function render(keyword = "") {
    const pendaftar = getStore("pendaftar");
    const list = getStore("jalur").filter((item) =>
      item.nama.toLowerCase().includes(keyword.toLowerCase()) ||
      item.syarat.toLowerCase().includes(keyword.toLowerCase()) ||
      item.status.toLowerCase().includes(keyword.toLowerCase())
    );

    tbody.innerHTML = list.map((j) => {
      const terisi = pendaftar.filter((p) => p.jalur.toLowerCase() === j.nama.toLowerCase()).length;
      return `
        <tr>
          <td><strong>${j.nama}</strong> <span class="badge badge-light border ml-1">${j.status}</span><br><small class="text-muted">${j.syarat}</small></td>
          <td>${j.kuota}</td>
          <td>${terisi}</td>
          <td>
            <a href="#formJalur" onclick="editJalur(${j.id})" class="action-link">Ubah</a>
            <span class="text-muted mx-1">|</span>
            <a onclick="hapusJalur(${j.id})" class="action-link">Hapus</a>
          </td>
        </tr>
      `;
    }).join("");
  }

  window.editJalur = (id) => {
    const item = getStore("jalur").find((x) => x.id === id);
    if (!item) return;
    document.getElementById("jalurId").value = item.id;
    document.getElementById("namaJalur").value = item.nama;
    document.getElementById("kuotaJalur").value = item.kuota;
    document.getElementById("syaratJalur").value = item.syarat;
    document.getElementById("statusJalur").value = item.status;
  };

  window.hapusJalur = (id) => {
    if (!confirm("Yakin ingin menghapus jalur ini?")) return;
    setStore("jalur", getStore("jalur").filter((x) => x.id !== id));
    render(searchInput.value);
  };

  document.getElementById("formJalur").addEventListener("submit", (e) => {
    e.preventDefault();
    const id = document.getElementById("jalurId").value;
    const list = getStore("jalur");
    const payload = {
      nama: document.getElementById("namaJalur").value.trim(),
      kuota: Number(document.getElementById("kuotaJalur").value),
      syarat: document.getElementById("syaratJalur").value.trim(),
      status: document.getElementById("statusJalur").value
    };

    if (id) {
      const idx = list.findIndex((x) => x.id === Number(id));
      if (idx !== -1) list[idx] = { ...list[idx], ...payload };
    } else {
      const nextId = list.length ? Math.max(...list.map((x) => x.id)) + 1 : 1;
      list.push({ id: nextId, ...payload });
    }

    setStore("jalur", list);
    resetForm("formJalur", "jalurId");
    render(searchInput.value);
  });

  searchInput.addEventListener("input", () => render(searchInput.value));
  document.getElementById("btnCariJalur").addEventListener("click", () => render(searchInput.value));
  render();
}

// =========================================================
// HALAMAN 09: PENGUMUMAN
// =========================================================
function initPengumuman() {
  const tbody = document.getElementById("tbodyPengumuman");
  const searchInput = document.getElementById("searchPengumuman");

  function render(keyword = "") {
    const list = getStore("pengumuman").filter((item) =>
      item.judul.toLowerCase().includes(keyword.toLowerCase()) ||
      item.tanggal.includes(keyword) ||
      item.status.toLowerCase().includes(keyword.toLowerCase())
    );

    tbody.innerHTML = list.map((p) => `
      <tr>
        <td><strong>${p.judul}</strong><br><small class="text-muted">${p.isi}</small></td>
        <td>${p.tanggal}</td>
        <td>${p.status}</td>
        <td>
          <a href="#formPengumuman" onclick="editPengumuman(${p.id})" class="action-link">Ubah</a>
          <span class="text-muted mx-1">|</span>
          <a onclick="hapusPengumuman(${p.id})" class="action-link">Hapus</a>
        </td>
      </tr>
    `).join("");
  }

  window.editPengumuman = (id) => {
    const item = getStore("pengumuman").find((x) => x.id === id);
    if (!item) return;
    document.getElementById("pengumumanId").value = item.id;
    document.getElementById("judulPengumuman").value = item.judul;
    document.getElementById("tanggalPengumuman").value = item.tanggal;
    document.getElementById("isiPengumuman").value = item.isi;
    document.getElementById("statusPengumuman").value = item.status;
  };

  window.hapusPengumuman = (id) => {
    if (!confirm("Yakin ingin menghapus pengumuman ini?")) return;
    setStore("pengumuman", getStore("pengumuman").filter((x) => x.id !== id));
    render(searchInput.value);
  };

  document.getElementById("formPengumuman").addEventListener("submit", (e) => {
    e.preventDefault();
    const id = document.getElementById("pengumumanId").value;
    const list = getStore("pengumuman");
    const payload = {
      judul: document.getElementById("judulPengumuman").value.trim(),
      tanggal: document.getElementById("tanggalPengumuman").value,
      isi: document.getElementById("isiPengumuman").value.trim(),
      status: document.getElementById("statusPengumuman").value
    };

    if (id) {
      const idx = list.findIndex((x) => x.id === Number(id));
      if (idx !== -1) list[idx] = { ...list[idx], ...payload };
    } else {
      const nextId = list.length ? Math.max(...list.map((x) => x.id)) + 1 : 1;
      list.push({ id: nextId, ...payload });
    }

    setStore("pengumuman", list);
    resetForm("formPengumuman", "pengumumanId");
    render(searchInput.value);
  });

  searchInput.addEventListener("input", () => render(searchInput.value));
  document.getElementById("btnCariPengumuman").addEventListener("click", () => render(searchInput.value));
  render();
}

document.addEventListener("DOMContentLoaded", () => {
  const page = document.body.dataset.page;
  if (page === "login") initLogin();
  if (page === "dashboard") initDashboard();
  if (page === "pendaftar") initPendaftar();
  if (page === "jalur") initJalur();
  if (page === "pengumuman") initPengumuman();
});