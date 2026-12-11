document.addEventListener("DOMContentLoaded", () => {
  Chart.defaults.font.family = '"Noto Sans Thai", sans-serif';
  Chart.defaults.color = "#4b5563";

  // ==================== DATA ====================
  const disasterItems = [
    { name: "ภัยจากมนุษย์ / อาชญากรรม", cases: "6,778", pct: 55, color: "#f57c1f" },
    { name: "ภัยจากอุบัติเหตุ / การเดินทาง", cases: "3,451", pct: 28, color: "#cbd5e1" },
    { name: "ภัยจากสิ่งแวดล้อม / ธรรมชาติ", cases: "1,725", pct: 14, color: "#94a3b8" },
    { name: "ภัยจากสารเคมี / เทคโนโลยี", cases: "493", pct: 4, color: "#64748b" },
    { name: "ภัยจากโครงสร้าง / สาธารณูปโภค", cases: "554", pct: 4.5, color: "#475569" },
    { name: "ภัยจากสุขภาพ / ชีวภาพ", cases: "554", pct: 4.5, color: "#334155" }
  ];

  const disasterCategories = [
    {
      group: "ภัยธรรมชาติ",
      totalPct: "49.3%",
      items: [
        { name: "อุทกภัยและดินโคลนถล่ม", pct: "45.1%", color: "#ea580c" },
        { name: "ภัยจากพายุหมุนเขตร้อน", pct: "3.2%", color: "#60a5fa" },
        { name: "ภัยจากไฟป่าและหมอกควัน", pct: "0.3%", color: "#c084fc" },
        { name: "ภัยแล้ง", pct: "0.7%", color: "#34d399" }
      ]
    },
    {
      group: "อุบัติเหตุ/โครงสร้างพื้นฐาน",
      totalPct: "33.1%",
      items: [
        { name: "ภัยจากการคมนาคมและขนส่ง", pct: "21.9%", color: "#e57373" },
        { name: "ภัยทางอากาศ", pct: "11.2%", color: "#e5e7eb" }
      ]
    },
    {
      group: "ภัยความมั่นคง",
      totalPct: "11.6%",
      items: [
        { name: "ภัยจากการก่อวินาศกรรม", pct: "9.7%", color: "#4db6ac" },
        { name: "ภัยจากทุ่นระเบิดกับระเบิด", pct: "1.9%", color: "#9575cd" }
      ]
    },
    {
      group: "ภัยทางสังคม",
      totalPct: "5.6%",
      items: [
        { name: "ภัยจากการชุมนุมประท้วงและก่อการจลาจล", pct: "5.4%", color: "#e0f2fe" },
        { name: "ภาวะวิกฤตทางสังคม(social crisis)", pct: "0.2%", color: "#fbbf24" }
      ]
    },
    {
      group: "ภัยความมั่นคง",
      totalPct: "0.4%",
      items: [
        { name: "ภัยจากโรคระบาดสัตว์และสัตว์น้ำ", pct: "0.4%", color: "#5c6bc0" }
      ]
    }
  ];

  const overviewDatasets = {
    person: [
      { region: "เขต 1", incidents: null, affected: null, high: null, medium: null, low: null, full: null, partial: null, none: null },
      { region: "เขต 2", incidents: 1, affected: 5, high: 2, medium: 3, low: 3, full: 2, partial: null, none: null },
      { region: "เขต 3", incidents: 1, affected: 2, high: 2, medium: null, low: null, full: null, partial: 2, none: null },
      { region: "เขต 4", incidents: 1, affected: 18, high: 18, medium: null, low: null, full: null, partial: 18, none: null },
      { region: "เขต 5", incidents: null, affected: null, high: null, medium: null, low: null, full: null, partial: null, none: null },
      { region: "เขต 6", incidents: 1, affected: 5, high: 5, medium: null, low: null, full: null, partial: 5, none: null },
      { region: "เขต 7", incidents: null, affected: null, high: null, medium: null, low: null, full: null, partial: null, none: null },
      { region: "เขต 8", incidents: 2, affected: 4, high: 4, medium: null, low: null, full: null, partial: 4, none: null },
      { region: "เขต 9", incidents: 8, affected: 14, high: 8, medium: 5, low: 1, full: 1, partial: 13, none: null },
      { region: "เขต 10", incidents: 1, affected: 3, high: 3, medium: null, low: null, full: null, partial: 3, none: null },
      { region: "เขต 11", incidents: 3, affected: 8, high: 5, medium: 2, low: 1, full: 1, partial: 7, none: null },
      { region: "เขต 12", incidents: 2, affected: 18, high: 1, medium: 15, low: 2, full: 2, partial: 16, none: null },
      { region: "เขต 13", incidents: null, affected: null, high: null, medium: null, low: null, full: null, partial: null, none: null }
    ],
    phase1: [
      { region: "เขต 1", incidents: null, affected: null, high: null, medium: null, low: null, full: null, partial: null, none: null },
      { region: "เขต 2", incidents: 1, affected: 5, high: 2, medium: 2, low: 1, full: 2, partial: 2, none: 1 },
      { region: "เขต 4", incidents: 1, affected: 12, high: 10, medium: 2, low: null, full: 4, partial: 8, none: null },
      { region: "เขต 9", incidents: 6, affected: 11, high: 6, medium: 4, low: 1, full: 3, partial: 8, none: null },
      { region: "เขต 11", incidents: 2, affected: 6, high: 4, medium: 1, low: 1, full: 2, partial: 4, none: null },
      { region: "เขต 12", incidents: 2, affected: 14, high: 1, medium: 11, low: 2, full: 5, partial: 9, none: null }
    ],
    phase2: [
      { region: "เขต 2", incidents: 1, affected: 3, high: 1, medium: 1, low: 1, full: 2, partial: 1, none: null },
      { region: "เขต 8", incidents: 2, affected: 4, high: 3, medium: 1, low: null, full: 1, partial: 3, none: null },
      { region: "เขต 9", incidents: 4, affected: 9, high: 5, medium: 3, low: 1, full: 4, partial: 5, none: null },
      { region: "เขต 12", incidents: 1, affected: 10, high: 1, medium: 8, low: 1, full: 4, partial: 6, none: null }
    ],
    phase3: [
      { region: "เขต 4", incidents: 1, affected: 6, high: 4, medium: 2, low: null, full: 5, partial: 1, none: null },
      { region: "เขต 9", incidents: 3, affected: 5, high: 3, medium: 2, low: null, full: 4, partial: 1, none: null },
      { region: "เขต 11", incidents: 1, affected: 3, high: 2, medium: 1, low: null, full: 2, partial: 1, none: null }
    ]
  };

  const topRegions = [
    { name: "เขต 5", width: 92, color: "#f97316", pct: "100 %" },
    { name: "เขต 5", width: 62, color: "#fb923c", pct: "100 %" },
    { name: "เขต 5", width: 49, color: "#fdba74", pct: "100 %" },
    { name: "เขต 5", width: 48, color: "#fed7aa", pct: "100 %" },
    { name: "เขต 5", width: 40, color: "#ffedd5", pct: "100 %" }
  ];

  const affectedPeopleList = [
    { name: "นายสมชาย ใจดี", region: "เขต 9", gender: "ชาย", ageGroup: "ผู้ใหญ่", phase: "phase1", phaseLabel: "ตั้งแต่เกิดเหตุ - 2 สัปดาห์", risk: "เสี่ยงสูง", riskClass: "badge-high", status: "ติดตามครบ", updated: "23 มี.ค. 2569" },
    { name: "นางสาวกัญญา รักสุข", region: "เขต 4", gender: "หญิง", ageGroup: "ผู้ใหญ่", phase: "phase1", phaseLabel: "ตั้งแต่เกิดเหตุ - 2 สัปดาห์", risk: "เสี่ยงสูง", riskClass: "badge-high", status: "ติดตามไม่ครบ", updated: "23 มี.ค. 2569" },
    { name: "ด.ช.ธนพล มั่นคง", region: "เขต 12", gender: "ชาย", ageGroup: "เด็ก", phase: "phase1", phaseLabel: "ตั้งแต่เกิดเหตุ - 2 สัปดาห์", risk: "เสี่ยงปานกลาง", riskClass: "badge-medium", status: "ติดตามครบ", updated: "22 มี.ค. 2569" },
    { name: "นางมาลี สว่างจิต", region: "เขต 2", gender: "หญิง", ageGroup: "ผู้ใหญ่", phase: "phase1", phaseLabel: "ตั้งแต่เกิดเหตุ - 2 สัปดาห์", risk: "เสี่ยงต่ำ", riskClass: "badge-low", status: "ติดตามครบ", updated: "22 มี.ค. 2569" },
    { name: "นายวิชัย แสงทอง", region: "เขต 11", gender: "ชาย", ageGroup: "ผู้ใหญ่", phase: "phase2", phaseLabel: "หลังเกิดเหตุ 2 สัปดาห์ - 3 เดือน", risk: "เสี่ยงสูง", riskClass: "badge-high", status: "ติดตามไม่ครบ", updated: "20 มี.ค. 2569" },
    { name: "นางสาวพิมพ์ชนก ศรีสุข", region: "เขต 9", gender: "หญิง", ageGroup: "ผู้ใหญ่", phase: "phase2", phaseLabel: "หลังเกิดเหตุ 2 สัปดาห์ - 3 เดือน", risk: "เสี่ยงปานกลาง", riskClass: "badge-medium", status: "ติดตามครบ", updated: "19 มี.ค. 2569" },
    { name: "ด.ญ.นภาวรรณ พูลสวัสดิ์", region: "เขต 12", gender: "หญิง", ageGroup: "เด็ก", phase: "phase2", phaseLabel: "หลังเกิดเหตุ 2 สัปดาห์ - 3 เดือน", risk: "เสี่ยงต่ำ", riskClass: "badge-low", status: "ติดตามครบ", updated: "18 มี.ค. 2569" },
    { name: "นายประเสริฐ บุญมี", region: "เขต 8", gender: "ชาย", ageGroup: "ผู้ใหญ่", phase: "phase2", phaseLabel: "หลังเกิดเหตุ 2 สัปดาห์ - 3 เดือน", risk: "เสี่ยงสูง", riskClass: "badge-high", status: "ติดตามไม่ครบ", updated: "17 มี.ค. 2569" },
    { name: "นางวรรณา เจริญผล", region: "เขต 4", gender: "หญิง", ageGroup: "ผู้ใหญ่", phase: "phase3", phaseLabel: "หลังเกิดเหตุ 3 เดือนขึ้นไป", risk: "เสี่ยงสูง", riskClass: "badge-high", status: "ติดตามครบ", updated: "15 มี.ค. 2569" },
    { name: "นายอนุชา แก้วใส", region: "เขต 9", gender: "ชาย", ageGroup: "ผู้ใหญ่", phase: "phase3", phaseLabel: "หลังเกิดเหตุ 3 เดือนขึ้นไป", risk: "เสี่ยงปานกลาง", riskClass: "badge-medium", status: "ติดตามครบ", updated: "14 มี.ค. 2569" },
    { name: "นางสาวสุดารัตน์ มีชัย", region: "เขต 11", gender: "หญิง", ageGroup: "ผู้ใหญ่", phase: "phase3", phaseLabel: "หลังเกิดเหตุ 3 เดือนขึ้นไป", risk: "เสี่ยงปานกลาง", riskClass: "badge-medium", status: "ติดตามไม่ครบ", updated: "12 มี.ค. 2569" }
  ];

  // ==================== NAVIGATION & UI STATE ====================
  const sidebar = document.getElementById("sidebar");
  const sidebarToggle = document.getElementById("sidebarToggle");
  const backBtn = document.getElementById("backBtn");
  const userProfileMenu = document.getElementById("userProfileMenu");
  const profileDropdown = document.getElementById("profileDropdown");
  const regionSelect = document.getElementById("regionSelect");
  const searchBtn = document.getElementById("searchBtn");
  const refreshBtn = document.getElementById("refreshBtn");
  const exportBtn = document.getElementById("exportBtn");

  let currentView = "main";
  let currentOverviewMode = "chart";
  let currentPhase = "all";
  let affectedTrendChart = null;
  let affectedDonutChart = null;

  const trendChartContainer = document.getElementById("trendChartContainer");
  const overviewTableContainer = document.getElementById("overviewTableContainer");
  const modeChartBtn = document.getElementById("modeChartBtn");
  const modeTableBtn = document.getElementById("modeTableBtn");
  const phaseChipButtons = document.querySelectorAll("#phaseChipGroup .chip-btn");
  const riskFilterSelect = document.getElementById("riskFilterSelect");
  const statusFilterSelect = document.getElementById("statusFilterSelect");
  const genderFilterSelect = document.getElementById("genderFilterSelect");
  const ageGroupFilterSelect = document.getElementById("ageGroupFilterSelect");

  sidebarToggle.addEventListener("click", () => {
    sidebar.classList.toggle("expanded");
  });

  userProfileMenu.addEventListener("click", (e) => {
    e.stopPropagation();
    profileDropdown.classList.toggle("hidden");
  });

  document.addEventListener("click", () => {
    profileDropdown.classList.add("hidden");
  });

  function switchView(viewName) {
    currentView = viewName;
    document.querySelectorAll(".view-section").forEach((sec) => {
      sec.classList.toggle("active", sec.id === `view-${viewName}`);
    });

    // Show "< กลับ" on sub-detail views only
    backBtn.classList.toggle("hidden", viewName === "main");

    // Update sidebar active state
    document.querySelectorAll(".sidebar-nav .nav-item").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === viewName);
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.querySelectorAll(".btn-see-more").forEach((btn) => {
    btn.addEventListener("click", () => {
      switchView(btn.dataset.target);
    });
  });

  backBtn.addEventListener("click", () => switchView("main"));

  document.querySelectorAll(".sidebar-nav .nav-item[data-view]").forEach((btn) => {
    btn.addEventListener("click", () => {
      switchView(btn.dataset.view);
    });
  });

  // ==================== RENDER STATIC/DYNAMIC LISTS ====================
  function renderDisasterLegends(containerId, showCaseCount) {
    const el = document.getElementById(containerId);
    el.innerHTML = disasterItems
      .map((item) => {
        const labelText = showCaseCount
          ? `${item.name} (จำนวนเคส ${item.cases})`
          : item.name;
        const barWidth = Math.max(item.pct, 8);
        return `
          <li class="bar-legend-item">
            <div class="bar-legend-top">
              <span class="bar-legend-name">
                <span class="dot" style="background:${item.color}"></span>
                <span>${labelText}</span>
              </span>
              <span class="legend-pct text-blue">${item.pct} %</span>
            </div>
            <div class="bar-legend-track">
              <div class="bar-legend-fill" style="width:${barWidth}%; background:${item.color};"></div>
            </div>
          </li>
        `;
      })
      .join("");
  }

  function renderDisasterCategories() {
    const container = document.getElementById("disasterCategoryList");
    container.innerHTML = disasterCategories
      .map(
        (cat) => `
      <div class="cat-group">
        <div class="cat-group-header">
          <span>${cat.group}</span>
          <span class="cat-group-pct">${cat.totalPct}</span>
        </div>
        ${cat.items
          .map(
            (sub) => `
          <div class="cat-sub-item">
            <div class="cat-sub-left">
              <span class="cat-color-pill" style="background:${sub.color};"></span>
              <span>${sub.name}</span>
            </div>
            <span>${sub.pct}</span>
          </div>
        `
          )
          .join("")}
      </div>
    `
      )
      .join("");
  }

  function renderTopRegions() {
    const container = document.getElementById("topRegionsList");
    container.innerHTML = topRegions
      .map(
        (r) => `
      <div class="top-region-item">
        <div class="top-region-head">
          <span>${r.name}</span>
          <span class="top-region-pct">${r.pct}</span>
        </div>
        <div class="top-region-track">
          <div class="top-region-fill" style="width:${r.width}%; background:${r.color};"></div>
        </div>
      </div>
    `
      )
      .join("");
  }

  function getFilteredRows(datasetKey) {
    const selectedRegion = regionSelect.value;
    const rows = overviewDatasets[datasetKey] || [];
    return selectedRegion === "all"
      ? rows
      : rows.filter((r) => r.region === selectedRegion);
  }

  function sumMetric(datasetKey, field) {
    return getFilteredRows(datasetKey).reduce(
      (sum, row) => sum + (row[field] ? Number(row[field]) : 0),
      0
    );
  }

  function renderAffectedTrendChart() {
    const phases = [
      { key: "phase1", label: "ตั้งแต่เกิดเหตุ - 2 สัปดาห์" },
      { key: "phase2", label: "หลังเกิดเหตุ 2 สัปดาห์ - 3 เดือน" },
      { key: "phase3", label: "หลังเกิดเหตุ 3 เดือนขึ้นไป" }
    ];
    const labels = phases.map((p) => p.label);

    const datasets = [
      {
        label: "ผู้ได้รับผลกระทบ",
        data: phases.map((p) => sumMetric(p.key, "affected")),
        borderColor: "#2563eb",
        backgroundColor: "rgba(37, 99, 235, 0.12)",
        borderWidth: 2.5,
        tension: 0.3,
        pointRadius: 5,
        pointBackgroundColor: "#ffffff",
        pointBorderColor: "#2563eb"
      },
      {
        label: "เสี่ยงสูง",
        data: phases.map((p) => sumMetric(p.key, "high")),
        borderColor: "#dc2626",
        backgroundColor: "rgba(220, 38, 38, 0.08)",
        borderWidth: 2,
        tension: 0.3,
        pointRadius: 4,
        pointBackgroundColor: "#ffffff",
        pointBorderColor: "#dc2626"
      },
      {
        label: "เสี่ยงปานกลาง",
        data: phases.map((p) => sumMetric(p.key, "medium")),
        borderColor: "#f57c1f",
        backgroundColor: "rgba(245, 124, 31, 0.08)",
        borderWidth: 2,
        tension: 0.3,
        pointRadius: 4,
        pointBackgroundColor: "#ffffff",
        pointBorderColor: "#f57c1f"
      },
      {
        label: "เสี่ยงต่ำ",
        data: phases.map((p) => sumMetric(p.key, "low")),
        borderColor: "#16a34a",
        backgroundColor: "rgba(22, 163, 74, 0.08)",
        borderWidth: 2,
        tension: 0.3,
        pointRadius: 4,
        pointBackgroundColor: "#ffffff",
        pointBorderColor: "#16a34a"
      },
      {
        label: "ติดตามครบ",
        data: phases.map((p) => sumMetric(p.key, "full")),
        borderColor: "#0d9488",
        backgroundColor: "rgba(13, 148, 136, 0.08)",
        borderWidth: 2,
        borderDash: [5, 4],
        tension: 0.3,
        pointRadius: 4,
        pointBackgroundColor: "#ffffff",
        pointBorderColor: "#0d9488"
      }
    ];

    if (affectedTrendChart) {
      affectedTrendChart.data.labels = labels;
      affectedTrendChart.data.datasets = datasets;
      affectedTrendChart.update();
      return;
    }

    const ctx = document.getElementById("affectedTrendChart").getContext("2d");
    affectedTrendChart = new Chart(ctx, {
      type: "line",
      data: { labels, datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: {
            position: "top",
            labels: { usePointStyle: true, boxWidth: 8, font: { size: 11.5 } }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            title: {
              display: true,
              text: "จำนวนผู้ได้รับผลกระทบ (ราย)",
              font: { size: 11.5, weight: "500" },
              color: "#4b5563"
            },
            ticks: { precision: 0, font: { size: 11 } },
            grid: { color: "#f1f5f9" }
          },
          x: {
            title: {
              display: true,
              text: "ระยะเวลา",
              font: { size: 11.5, weight: "500" },
              color: "#4b5563"
            },
            ticks: { font: { size: 11.5 } },
            grid: { color: "#f8fafc" }
          }
        }
      }
    });
  }

  function renderOverviewTable() {
    const tbody = document.getElementById("overviewTableBody");
    const filtered = getFilteredRows("person");
    const fmt = (val) => (val === null || val === undefined ? "-" : val);

    tbody.innerHTML = filtered
      .map(
        (r) => `
      <tr>
        <td>${r.region}</td>
        <td>${fmt(r.incidents)}</td>
        <td>${fmt(r.affected)}</td>
        <td class="${r.high ? "cell-red" : ""}">${fmt(r.high)}</td>
        <td class="${r.medium ? "cell-orange" : ""}">${fmt(r.medium)}</td>
        <td class="${r.low ? "cell-green" : ""}">${fmt(r.low)}</td>
        <td>${fmt(r.full)}</td>
        <td>${fmt(r.partial)}</td>
        <td>${fmt(r.none)}</td>
      </tr>
    `
      )
      .join("");
  }

  function renderAffectedDonutChart() {
    const selectedPhase = currentPhase;
    const phaseKeys =
      selectedPhase === "all" ? ["phase1", "phase2", "phase3"] : [selectedPhase];

    const sumOverPhases = (field) =>
      phaseKeys.reduce((acc, key) => acc + sumMetric(key, field), 0);

    const high = sumOverPhases("high");
    const medium = sumOverPhases("medium");
    const low = sumOverPhases("low");
    const total = high + medium + low;

    document.getElementById("affectedDonutTotal").textContent =
      total.toLocaleString("en-US");

    const pct = (val) => (total > 0 ? ((val / total) * 100).toFixed(1) : "0.0");

    const legendItems = [
      { label: "เสี่ยงสูง", value: high, pct: pct(high), color: "#dc2626" },
      { label: "เสี่ยงปานกลาง", value: medium, pct: pct(medium), color: "#f57c1f" },
      { label: "เสี่ยงต่ำ", value: low, pct: pct(low), color: "#16a34a" }
    ];

    document.getElementById("affectedDonutLegend").innerHTML = legendItems
      .map(
        (item) => `
      <li>
        <span class="legend-left">
          <span class="dot" style="background:${item.color};"></span>
          <span>${item.label} (${item.value})</span>
        </span>
        <span class="legend-pct text-blue">${item.pct}%</span>
      </li>
    `
      )
      .join("");

    const dataValues = [high, medium, low];

    if (affectedDonutChart) {
      affectedDonutChart.data.datasets[0].data = dataValues;
      affectedDonutChart.update();
      return;
    }

    const ctx = document.getElementById("affectedDonutChart").getContext("2d");
    affectedDonutChart = new Chart(ctx, {
      type: "doughnut",
      data: {
        labels: ["เสี่ยงสูง", "เสี่ยงปานกลาง", "เสี่ยงต่ำ"],
        datasets: [
          {
            data: dataValues,
            backgroundColor: ["#dc2626", "#f57c1f", "#16a34a"],
            borderWidth: 0
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "70%",
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (item) => `${item.label}: ${item.parsed} ราย (${pct(item.parsed)}%)`
            }
          }
        }
      }
    });
  }

  function renderPhaseChangeSummary() {
    const container = document.getElementById("phaseChangeSummary");
    const p1 = sumMetric("phase1", "affected");
    const p2 = sumMetric("phase2", "affected");
    const p3 = sumMetric("phase3", "affected");

    const buildBreakdown = (key) => {
      const rows = getFilteredRows(key).filter((r) => r.affected && r.affected > 0);
      const incidents = sumMetric(key, "incidents");
      const high = sumMetric(key, "high");
      const med = sumMetric(key, "medium");
      const low = sumMetric(key, "low");
      const regionParts = rows.map((r) => `${r.region} (${r.affected})`).join(" + ");
      const total = rows.reduce((s, r) => s + r.affected, 0);
      const formula = regionParts
        ? `ที่มา: ${regionParts} = ${total} ราย`
        : "ไม่มีข้อมูลผู้ได้รับผลกระทบในเขตที่เลือก";
      return {
        subHtml: `
          <div class="phase-sub-row">
            <span class="phase-sub-label">จากเหตุการณ์</span>
            <span class="phase-sub-val">${incidents} เหตุการณ์</span>
          </div>
          <div class="phase-sub-row">
            <span class="phase-sub-label"><span class="dot bg-red"></span>เสี่ยงสูง</span>
            <span class="phase-sub-val">${high} ราย</span>
          </div>
          <div class="phase-sub-row">
            <span class="phase-sub-label"><span class="dot bg-orange"></span>เสี่ยงปานกลาง</span>
            <span class="phase-sub-val">${med} ราย</span>
          </div>
          <div class="phase-sub-row">
            <span class="phase-sub-label"><span class="dot bg-green"></span>เสี่ยงต่ำ</span>
            <span class="phase-sub-val">${low} ราย</span>
          </div>
        `,
        tooltip: formula
      };
    };

    const formatDelta = (curr, prev) => {
      if (prev === 0 && curr === 0) return { text: "คงที่ 0%", cls: "base" };
      if (prev === 0) return { text: "▲ เพิ่มขึ้น 100%", cls: "up" };
      const diffPct = (((curr - prev) / prev) * 100).toFixed(1);
      if (curr < prev) {
        return { text: `▼ ลดลง ${Math.abs(diffPct)}%`, cls: "down" };
      }
      if (curr > prev) {
        return { text: `▲ เพิ่มขึ้น ${diffPct}%`, cls: "up" };
      }
      return { text: "คงที่ 0.0%", cls: "base" };
    };

    const b1 = buildBreakdown("phase1");
    const b2 = buildBreakdown("phase2");
    const b3 = buildBreakdown("phase3");

    const items = [
      {
        label: "เกิดเหตุ - 2 สัปดาห์",
        count: p1,
        delta: { text: "ระยะเริ่มต้น", cls: "base" },
        ...b1
      },
      {
        label: "2 สัปดาห์ - 3 เดือน",
        count: p2,
        delta: formatDelta(p2, p1),
        ...b2
      },
      {
        label: "3 เดือนขึ้นไป",
        count: p3,
        delta: formatDelta(p3, p2),
        ...b3
      }
    ];

    container.innerHTML = items
      .map(
        (item) => `
      <div class="phase-change-item" title="${item.tooltip}">
        <div class="phase-change-head">
          <span class="phase-change-title">${item.label}</span>
          <span class="phase-info-icon" title="${item.tooltip}" aria-label="${item.tooltip}">i</span>
        </div>
        <div class="phase-change-bottom">
          <span class="phase-change-count">${item.count} ราย</span>
          <span class="phase-delta ${item.delta.cls}">${item.delta.text}</span>
        </div>
        <div class="phase-change-sub">${item.subHtml}</div>
      </div>
    `
      )
      .join("");
  }

  function renderAffectedPeopleTable() {
    const tbody = document.getElementById("affectedPeopleTableBody");
    const selectedPhase = currentPhase;
    const selectedRegion = regionSelect.value;
    const selectedRisk = riskFilterSelect.value;
    const selectedStatus = statusFilterSelect.value;
    const selectedGender = genderFilterSelect.value;
    const selectedAgeGroup = ageGroupFilterSelect.value;

    const filtered = affectedPeopleList.filter((person) => {
      const matchPhase = selectedPhase === "all" || person.phase === selectedPhase;
      const matchRegion = selectedRegion === "all" || person.region === selectedRegion;
      const matchRisk = selectedRisk === "all" || person.risk === selectedRisk;
      const matchStatus = selectedStatus === "all" || person.status === selectedStatus;
      const matchGender = selectedGender === "all" || person.gender === selectedGender;
      const matchAgeGroup = selectedAgeGroup === "all" || person.ageGroup === selectedAgeGroup;
      return matchPhase && matchRegion && matchRisk && matchStatus && matchGender && matchAgeGroup;
    });

    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="9" style="padding:20px; color:#9ca3af;">ไม่พบข้อมูลรายชื่อผู้ได้รับผลกระทบตามเงื่อนไขที่เลือก</td></tr>`;
      return;
    }

    const checkIcon = `<span class="status-icon ok" title="ติดตามครบ" aria-label="ติดตามครบ"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12" /></svg></span>`;
    const crossIcon = (label) => `<span class="status-icon no" title="${label}" aria-label="${label}"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg></span>`;

    tbody.innerHTML = filtered
      .map(
        (p, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td>${p.updated}</td>
        <td>${p.name}</td>
        <td>${p.region}</td>
        <td>${p.gender} / ${p.ageGroup}</td>
        <td>${p.phaseLabel}</td>
        <td><span class="badge-pill ${p.riskClass}">${p.risk}</span></td>
        <td>${p.status === "ติดตามครบ" ? checkIcon : crossIcon(p.status)}</td>
        <td><button type="button" class="btn-detail" data-person-idx="${idx}">ดูรายละเอียด</button></td>
      </tr>
    `
      )
      .join("");

    tbody.querySelectorAll(".btn-detail").forEach((btn) => {
      btn.addEventListener("click", () => {
        const person = filtered[Number(btn.dataset.personIdx)];
        if (person) openPersonModal(person);
      });
    });
  }

  const personDetailModal = document.getElementById("personDetailModal");
  const modalBody = document.getElementById("modalBody");
  const closeModalBtn = document.getElementById("closeModalBtn");

  function openPersonModal(p) {
    modalBody.innerHTML = `
      <div class="modal-detail-row"><span class="modal-detail-label">ชื่อ - นามสกุล</span><span class="modal-detail-val">${p.name}</span></div>
      <div class="modal-detail-row"><span class="modal-detail-label">วันที่อัปเดต</span><span class="modal-detail-val">${p.updated}</span></div>
      <div class="modal-detail-row"><span class="modal-detail-label">เขต</span><span class="modal-detail-val">${p.region}</span></div>
      <div class="modal-detail-row"><span class="modal-detail-label">เพศ / ช่วงวัย</span><span class="modal-detail-val">${p.gender} / ${p.ageGroup}</span></div>
      <div class="modal-detail-row"><span class="modal-detail-label">ระยะเวลา</span><span class="modal-detail-val">${p.phaseLabel}</span></div>
      <div class="modal-detail-row"><span class="modal-detail-label">ระดับความเสี่ยง</span><span class="badge-pill ${p.riskClass}">${p.risk}</span></div>
      <div class="modal-detail-row"><span class="modal-detail-label">สถานะการติดตาม</span><span class="modal-detail-val">${p.status}</span></div>
    `;
    personDetailModal.classList.remove("hidden");
  }

  closeModalBtn.addEventListener("click", () => {
    personDetailModal.classList.add("hidden");
  });

  personDetailModal.addEventListener("click", (e) => {
    if (e.target === personDetailModal) {
      personDetailModal.classList.add("hidden");
    }
  });

  function syncOverviewSection() {
    renderOverviewTable();
    renderAffectedTrendChart();
    renderAffectedDonutChart();
    renderPhaseChangeSummary();
    renderAffectedPeopleTable();
  }

  function setOverviewMode(mode) {
    currentOverviewMode = mode;
    const isChart = mode === "chart";
    modeChartBtn.classList.toggle("active", isChart);
    modeTableBtn.classList.toggle("active", !isChart);
    trendChartContainer.classList.toggle("hidden", !isChart);
    overviewTableContainer.classList.toggle("hidden", isChart);
    if (isChart) {
      if (affectedTrendChart) affectedTrendChart.resize();
      if (affectedDonutChart) affectedDonutChart.resize();
    }
  }

  modeChartBtn.addEventListener("click", () => setOverviewMode("chart"));
  modeTableBtn.addEventListener("click", () => setOverviewMode("table"));
  function setActivePhase(phase) {
    currentPhase = phase;
    phaseChipButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.phase === phase);
    });
    renderAffectedPeopleTable();
    renderAffectedDonutChart();
  }

  phaseChipButtons.forEach((btn) => {
    btn.addEventListener("click", () => setActivePhase(btn.dataset.phase));
  });

  [riskFilterSelect, statusFilterSelect, genderFilterSelect, ageGroupFilterSelect].forEach((el) => {
    el.addEventListener("change", renderAffectedPeopleTable);
  });

  searchBtn.addEventListener("click", syncOverviewSection);
  refreshBtn.addEventListener("click", () => {
    regionSelect.value = "all";
    currentPhase = "all";
    phaseChipButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.phase === "all");
    });
    riskFilterSelect.value = "all";
    statusFilterSelect.value = "all";
    genderFilterSelect.value = "all";
    ageGroupFilterSelect.value = "all";
    syncOverviewSection();
  });

  exportBtn.addEventListener("click", () => {
    const rows = getFilteredRows("person");
    const header = [
      "รายการ",
      "เหตุการณ์",
      "ผู้ได้รับผลกระทบ",
      "เสี่ยงสูง",
      "เสี่ยงปานกลาง",
      "เสี่ยงต่ำ",
      "ติดตามครบ",
      "ติดตามไม่ครบ",
      "ไม่ติดตาม"
    ];
    const csvLines = [
      header.join(","),
      ...rows.map((r) =>
        [
          r.region,
          r.incidents ?? "-",
          r.affected ?? "-",
          r.high ?? "-",
          r.medium ?? "-",
          r.low ?? "-",
          r.full ?? "-",
          r.partial ?? "-",
          r.none ?? "-"
        ].join(",")
      )
    ];
    const blob = new Blob(["\uFEFF" + csvLines.join("\n")], {
      type: "text/csv;charset=utf-8;"
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `cms-summary-${currentView}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  });

  // ==================== CHARTS ====================
  function createCharts() {
    // 1. Main Risk Donut
    new Chart(document.getElementById("mainRiskDonut"), {
      type: "doughnut",
      data: {
        labels: ["ความเสี่ยงสูง", "ความเสี่ยงปานกลาง", "ความเสี่ยงต่ำ", "ไม่ได้ประเมิน"],
        datasets: [
          {
            data: [64, 21, 11, 4],
            backgroundColor: ["#c80000", "#f57c1f", "#4ade80", "#a5f3fc"],
            borderWidth: 0
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "72%",
        plugins: { legend: { display: false } }
      }
    });

    // 2. Main Disaster Donut & Detail Disaster Donut
    const disasterDonutConfig = {
      type: "doughnut",
      data: {
        labels: disasterItems.map((d) => d.name),
        datasets: [
          {
            data: disasterItems.map((d) => d.pct),
            backgroundColor: disasterItems.map((d) => d.color),
            borderWidth: 0
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "72%",
        plugins: { legend: { display: false } }
      }
    };
    new Chart(document.getElementById("mainDisasterDonut"), disasterDonutConfig);
    new Chart(document.getElementById("detailDisasterDonut"), disasterDonutConfig);

    // 3. Main Horizontal Incident Chart (เขต 1 - เขต 13)
    const incidentLabelsPlugin = {
      id: "incidentLabelsPlugin",
      afterDatasetsDraw(chart) {
        const { ctx } = chart;
        ctx.save();
        ctx.font = "500 10px 'Noto Sans Thai', sans-serif";
        ctx.fillStyle = "#4b5563";
        ctx.textBaseline = "middle";
        chart.getDatasetMeta(0).data.forEach((bar, idx) => {
          const val = chart.data.datasets[0].data[idx];
          ctx.fillText(String(val), bar.x + 5, bar.y);
        });
        ctx.restore();
      }
    };

    new Chart(document.getElementById("mainIncidentHorizChart"), {
      type: "bar",
      data: {
        labels: [
          "เขต 1", "เขต 2", "เขต 3", "เขต 4", "เขต 5", "เขต 6", "เขต 7",
          "เขต 8", "เขต 9", "เขต 10", "เขต 11", "เขต 12", "เขต 13"
        ],
        datasets: [
          {
            data: [0, 1, 1, 1, 0, 1, 0, 2, 8, 1, 3, 2, 0],
            backgroundColor: "#f57c1f",
            borderRadius: 4,
            barThickness: 7
          }
        ]
      },
      options: {
        indexAxis: "y",
        responsive: true,
        maintainAspectRatio: false,
        layout: { padding: { right: 16 } },
        plugins: { legend: { display: false } },
        scales: {
          x: {
            position: "top",
            min: 0,
            max: 8,
            ticks: { stepSize: 1, font: { size: 10 } },
            grid: { color: "#f1f5f9" }
          },
          y: {
            ticks: { font: { size: 10 } },
            grid: { display: false }
          }
        }
      },
      plugins: [incidentLabelsPlugin]
    });

    // 4. Main Age Group Bar Chart
    new Chart(document.getElementById("mainAgeGroupChart"), {
      type: "bar",
      data: {
        labels: ["0-5 ปี", "6-12 ปี", "13-17 ปี", "18-24 ปี", "25-34 ปี", "35-44 ปี", "45-54 ปี", "55-59 ปี", "มากกว่า 60 ปี"],
        datasets: [
          {
            label: "ชาย",
            data: [7, 3, 10, 3, 7, 2, 6, 1, 0],
            backgroundColor: "#8b5cf6",
            borderRadius: 3,
            barPercentage: 0.72
          },
          {
            label: "หญิง",
            data: [0, 5, 0, 2, 6, 0, 3, 3, 0],
            backgroundColor: "#f472b6",
            borderRadius: 3,
            barPercentage: 0.72
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: "top",
            labels: { boxWidth: 10, boxHeight: 10, font: { size: 11 } }
          }
        },
        scales: {
          y: {
            min: 0,
            max: 10,
            ticks: { stepSize: 2, font: { size: 10 } },
            grid: { color: "#f1f5f9" }
          },
          x: {
            ticks: { font: { size: 9.5 }, maxRotation: 40, minRotation: 40 },
            grid: { display: false }
          }
        }
      }
    });

    // 5. Sub-Detail 1: Risk Vertical Bar Chart with Gradients
    const riskCtx = document.getElementById("riskBarChart").getContext("2d");
    const makeGrad = (top, bottom) => {
      const g = riskCtx.createLinearGradient(0, 0, 0, 300);
      g.addColorStop(0, top);
      g.addColorStop(1, bottom);
      return g;
    };

    new Chart(riskCtx, {
      type: "bar",
      data: {
        labels: ["เสี่ยงสูง", "เสี่ยงปานกลาง", "เสี่ยงต่ำ", "รอประเมิน"],
        datasets: [
          {
            data: [2633, 279, 9841, 243],
            backgroundColor: [
              makeGrad("#d9534f", "#7f1d1d"),
              makeGrad("#f59e0b", "#b45309"),
              makeGrad("#4ade80", "#166534"),
              makeGrad("#38bdf8", "#1e3a8a")
            ],
            borderRadius: 3,
            barPercentage: 0.58
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: {
            min: 0,
            max: 10000,
            ticks: { stepSize: 2000, font: { size: 11 } },
            grid: { color: "#f1f5f9" }
          },
          x: {
            ticks: { font: { size: 12 } },
            grid: { color: "#f1f5f9" }
          }
        }
      }
    });

    // 6. Sub-Detail 3: Incident Time Spline Area Chart
    const timeCtx = document.getElementById("incidentTimeChart").getContext("2d");
    const areaGrad = timeCtx.createLinearGradient(0, 0, 0, 240);
    areaGrad.addColorStop(0, "rgba(249, 115, 22, 0.55)");
    areaGrad.addColorStop(1, "rgba(249, 115, 22, 0.04)");

    new Chart(timeCtx, {
      type: "line",
      data: {
        labels: ["12:00", "13:00", "14:00", "15:00", "16:00"],
        datasets: [
          {
            data: [30, 0, 78, 51, 14],
            borderColor: "#ea580c",
            borderWidth: 2,
            backgroundColor: areaGrad,
            fill: true,
            tension: 0.42,
            pointBackgroundColor: "#ffffff",
            pointBorderColor: "#ea580c",
            pointRadius: 3.5
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: {
            min: 0,
            max: 100,
            ticks: { stepSize: 20, font: { size: 11 } },
            grid: { color: "#f1f5f9" }
          },
          x: {
            ticks: { font: { size: 11 } },
            grid: { color: "#f1f5f9" }
          }
        }
      }
    });

    // 7. Sub-Detail 3: Incident Status Bar Chart
    const statusCtx = document.getElementById("incidentStatusChart").getContext("2d");
    const makeStatusGrad = (top, bottom) => {
      const g = statusCtx.createLinearGradient(0, 0, 0, 220);
      g.addColorStop(0, top);
      g.addColorStop(1, bottom);
      return g;
    };

    new Chart(statusCtx, {
      type: "bar",
      data: {
        labels: ["ระยะฟื้นฟู", "ระยะหลังได้รับผลกระทบ", "ระยะแรก"],
        datasets: [
          {
            data: [81, 4, 16],
            backgroundColor: [
              makeStatusGrad("#86efac", "#4b5563"),
              makeStatusGrad("#fde047", "#ca8a04"),
              makeStatusGrad("#fda4af", "#7f1d1d")
            ],
            barPercentage: 0.92,
            categoryPercentage: 0.92
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: {
            min: 0,
            max: 100,
            ticks: { stepSize: 20, font: { size: 11 } },
            grid: { color: "#f1f5f9" }
          },
          x: {
            ticks: { font: { size: 12.5 } },
            grid: { color: "#f1f5f9" }
          }
        }
      }
    });
  }

  // ==================== INIT ====================
  renderDisasterLegends("mainDisasterLegend", false);
  renderDisasterLegends("detailDisasterLegend", true);
  renderDisasterCategories();
  renderTopRegions();
  syncOverviewSection();
  createCharts();
});
