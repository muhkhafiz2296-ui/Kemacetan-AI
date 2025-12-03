const form = document.getElementById("traffic-form");
const resultSection = document.getElementById("result");
const resultLabel = document.getElementById("result-label");
const resultDetail = document.getElementById("result-detail");

// Fungsi "AI" sederhana (rule-based) sebagai placeholder
function simpleRuleBasedPrediction({ roadId, date, weather }) {
  const hour = date.getHours();
  const day = date.getDay(); // 0=Minggu, 1=Senin, ...
  let score = 0;

  // Jam sibuk pagi & sore
  const isMorningRush = hour >= 6 && hour <= 9;
  const isEveningRush = hour >= 16 && hour <= 19;
  if (isMorningRush || isEveningRush) {
    score += 2;
  }

  // Weekend biasanya lebih longgar (kecuali beberapa jalan)
  const isWeekend = day === 0 || day === 6;
  if (isWeekend) {
    score -= 1;
  }

  // Dampak cuaca
  if (weather === "rain") score += 1;
  if (weather === "heavy_rain") score += 2;

  // Beberapa jalan diasumsikan lebih padat
  if (roadId === "JALAN_SUDIRMAN" || roadId === "JALAN_THAMRIN") {
    score += 1.5;
  }

  // Normalisasi ke kategori
  // skor <= 1 -> lancar, 1 < skor <= 3 -> padat, > 3 -> macet
  let kelas;
  if (score <= 1) {
    kelas = 0;
  } else if (score <= 3) {
    kelas = 1;
  } else {
    kelas = 2;
  }

  return kelas;
}

// Mapping label
const labelMap = {
  0: {
    text: "LANCAR 🚗💨",
    detail:
      "Lalu lintas relatif lancar. Kecepatan kendaraan diperkirakan di atas 40 km/jam.",
    badgeClass: "badge-lancar"
  },
  1: {
    text: "PADAT ⚠️",
    detail:
      "Lalu lintas padat. Kecepatan turun, kemungkinan sering stop & go.",
    badgeClass: "badge-padat"
  },
  2: {
    text: "MACET PARAH 🚨",
    detail:
      "Kemungkinan kemacetan tinggi. Pergerakan kendaraan sangat lambat (< 20 km/jam).",
    badgeClass: "badge-macet"
  }
};

// Handler submit form
form.addEventListener("submit", (e) => {
  e.preventDefault();

  const roadId = document.getElementById("road").value;
  const datetimeStr = document.getElementById("datetime").value;
  const weather = document.getElementById("weather").value;

  if (!roadId || !datetimeStr) {
    alert("Mohon isi semua field.");
    return;
  }

  const date = new Date(datetimeStr);

  // === DI SINI NANTI BISA DIGANTI JADI CALL API AI ===
  // Contoh nanti:
  // fetch("https://api-kamu.com/predict", {
  //   method: "POST",
  //   headers: { "Content-Type": "application/json" },
  //   body: JSON.stringify({ road_id: roadId, datetime: datetimeStr, weather })
  // })
  //   .then(res => res.json())
  //   .then(data => { /* tampilkan hasil */ });

  const predClass = simpleRuleBasedPrediction({ roadId, date, weather });
  const info = labelMap[predClass];

  // Render hasil
  renderResult(info);
});

function renderResult(info) {
  // Bersihkan kelas lama
  resultLabel.className = "result-label";
  resultDetail.className = "result-detail";

  // Tambah badge di atas label
  const badgeSpan = document.createElement("span");
  badgeSpan.className = `result-badge ${info.badgeClass}`;
  badgeSpan.textContent = info.text.split(" ")[0]; // ambil kata utama

  resultLabel.innerHTML = "";
  resultLabel.appendChild(badgeSpan);
  resultLabel.innerHTML += " " + info.text;

  resultDetail.textContent = info.detail;

  resultSection.classList.remove("hidden");
}
