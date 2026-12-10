"use strict";

(() => {
  const comparison = $("comparison");
  const chart = $("trend-chart");
  const picker = $("compare-picker");
  const queryInput = $("compare-query");
  const cardFrames = all("[data-compare-card]");
  const steps = Array.from({ length: 9 }, (_, index) => index * 3);
  const slots = [
    { location: cities[0], data: null, mode: "idle", color: "#225eb8" },
    { location: cities[4], data: null, mode: "idle", color: "#7843a8" },
  ];
  const metrics = [
    { label: "Terasa", value: (current) => displayTemperature(current?.apparent_temperature) },
    { label: "Kelembapan", value: (current) => measure(current?.relative_humidity_2m, "%") },
    { label: "Angin", value: (current) => measure(current?.wind_speed_10m, " km/j") },
    { label: "Tekanan", value: (current) => measure(current?.surface_pressure, " hPa") },
  ];
  let variable = "temperature";
  let pickerSlot = 0;
  let pickerRequest;
  let chartWidth = 0;

  function displayTemperature(value) {
    return Number.isFinite(value) ? `${temperature(value)}°${state.unit}` : "—";
  }

  function initializeCard(index) {
    const card = cardFrames[index];
    card.innerHTML = `<div class="compare-card-head">
      <div><span class="compare-badge mono">KOTA ${index === 0 ? "A" : "B"}</span><h3></h3><p class="compare-region"></p></div>
      <button type="button" class="compare-change" aria-haspopup="dialog">Ganti kota ${index === 0 ? "A" : "B"}</button>
    </div><div class="compare-current" aria-live="polite"></div>`;
    card.querySelector(".compare-change").addEventListener("click", () => openPicker(index));
  }

  function renderCard(index) {
    const card = cardFrames[index];
    const { location, data, mode } = slots[index];
    card.querySelector("h3").textContent = location.name;
    card.querySelector(".compare-region").textContent = location.source === "gps" ? regionalCoordinates(location) :
      [location.admin1 !== location.name && location.admin1, location.country].filter(Boolean).join(", ");
    const current = data?.current;
    const container = card.querySelector(".compare-current");
    const summary = document.createElement("div");
    summary.className = "compare-reading";
    const temperatureText = document.createElement("strong");
    temperatureText.textContent = displayTemperature(current?.temperature_2m);
    const conditions = document.createElement("span");
    const [caption, symbol] = describe(current?.weather_code);
    if (current) conditions.innerHTML = `${icon(symbol)}${caption}`;
    else conditions.textContent = mode === "error" ? "Data tidak tersedia" : "Memuat cuaca…";
    summary.append(temperatureText, conditions);
    const stats = document.createElement("dl");
    stats.className = "compare-metrics";
    for (const metric of metrics) {
      const entry = document.createElement("div");
      const label = document.createElement("dt");
      const value = document.createElement("dd");
      label.textContent = metric.label;
      value.textContent = metric.value(current);
      entry.append(label, value);
      stats.append(entry);
    }
    const notes = document.createElement("div");
    notes.className = "compare-notes";
    if (current) {
      const source = { live: "Open-Meteo", cached: "Data tersimpan", demo: "Data contoh" }[mode];
      const date = formatDate(current.time, dateShort);
      notes.textContent = `${source} · ${date}, ${current.time.slice(11, 16)} waktu setempat`;
    }
    if (["cached", "demo", "error"].includes(mode)) {
      const retry = document.createElement("button");
      retry.type = "button";
      retry.textContent = "Coba lagi";
      retry.addEventListener("click", () => {
        fetchCard(index, location, true);
        card.querySelector(".compare-change").focus({ preventScroll: true });
      });
      notes.append(retry);
    }
    container.replaceChildren(summary, stats, notes);
    card.setAttribute("aria-busy", String(mode === "loading" || mode === "idle"));
  }

  async function fetchCard(index, location, force = false) {
    const slot = slots[index];
    slot.request?.abort();
    const request = new AbortController();
    Object.assign(slot, { location, data: null, mode: "loading", request });
    renderCard(index);
    renderChart();
    const result = await loadForecast(location, request.signal, force).catch(() => null);
    if (!result || slot.request !== request) return;
    Object.assign(slot, result);
    renderCard(index);
    renderChart();
  }

  function cancelPickerSearch() {
    pickerRequest?.abort();
    pickerRequest = null;
  }

  function pickerMessage(message) {
    const status = $("compare-picker-status");
    status.hidden = !message;
    status.textContent = message;
  }

  function pickerOptions(locations, showCurrent = false) {
    const other = slots[1 - pickerSlot].location;
    const options = locations.map((location) => {
      const button = document.createElement("button");
      const title = document.createElement("strong");
      const detail = document.createElement("small");
      const key = locationKey(location);
      const duplicate = Math.abs(other.latitude - location.latitude) < .01 &&
        Math.abs(other.longitude - location.longitude) < .01;
      button.type = "button";
      button.disabled = duplicate;
      title.textContent = location.name;
      const region = location.source === "gps" ? regionalCoordinates(location) :
        [location.admin1 !== location.name && location.admin1, location.country].filter(Boolean).join(", ");
      const tags = [showCurrent && key === locationKey(state.location) && "Aktif",
        favoriteLocations.some((city) => locationKey(city) === key) && "Favorit",
        duplicate && "Dipakai di kolom lain"].filter(Boolean);
      detail.textContent = [...tags, region].filter(Boolean).join(" · ");
      button.append(title, detail);
      button.addEventListener("click", () => {
        cancelPickerSearch();
        fetchCard(pickerSlot, location);
        picker.close();
      });
      return button;
    });
    $("compare-options").replaceChildren(...options);
  }

  function defaultPickerOptions() {
    const options = [...new Map([state.location, ...favoriteLocations, ...cities].map((location) => [locationKey(location), location])).values()];
    pickerOptions(options, true);
  }

  function openPicker(index) {
    pickerSlot = index;
    cancelPickerSearch();
    queryInput.value = "";
    $("compare-picker-title").textContent = index === 0 ? "PILIH KOTA A" : "PILIH KOTA B";
    pickerMessage("");
    defaultPickerOptions();
    picker.showModal();
    queryInput.focus();
  }

  async function submitPicker(event) {
    event.preventDefault();
    cancelPickerSearch();
    const query = queryInput.value.trim();
    if (query.length < 2) {
      pickerMessage("Masukkan setidaknya dua karakter.");
      return;
    }
    const request = new AbortController();
    pickerRequest = request;
    pickerMessage("Mencari kota…");
    $("compare-options").replaceChildren();
    try {
      const results = await findLocations(query, request.signal, favoriteLocations);
      if (pickerRequest !== request || !picker.open) return;
      pickerOptions(results);
      pickerMessage(results.length ? `${results.length} hasil pencarian.` : "Kota tidak ditemukan. Coba ejaan lain.");
    } catch {
      if (pickerRequest !== request || !picker.open) return;
      pickerMessage("Pencarian global tidak tersedia. Pilih lokasi dari daftar.");
      defaultPickerOptions();
    }
  }

  function seriesFor(slot) {
    const start = forecastHourIndex(slot.data);
    const field = variable === "rain" ? "precipitation" : "temperature_2m";
    return steps.map((offset) => {
      const value = start < 0 ? null : slot.data.hourly[field]?.[start + offset];
      if (!Number.isFinite(value)) return null;
      return variable === "rain" ? value : temperature(value);
    });
  }

  function drawLegend() {
    const entries = slots.map((slot, index) => {
      const item = document.createElement("span");
      const line = document.createElement("i");
      line.style.setProperty("--series-color", slot.color);
      if (index === 1) line.className = "dashed";
      item.append(line, `${index === 0 ? "A" : "B"} · ${slot.location.name}`);
      return item;
    });
    const unit = document.createElement("span");
    unit.className = "trend-unit";
    unit.textContent = variable === "rain" ? "mm" : `°${state.unit}`;
    $("trend-legend").replaceChildren(...entries, unit);
  }

  function renderChart() {
    drawLegend();
    const series = slots.map(seriesFor);
    const values = series.flat().filter(Number.isFinite);
    $("trend-details").hidden = !values.length;
    if (!values.length) {
      chart.textContent = slots.some((slot) => ["idle", "loading"].includes(slot.mode)) ? "Memuat data tren…" : "Data tren tidak tersedia.";
      return;
    }
    const rain = variable === "rain";
    const unit = rain ? "mm" : "°" + state.unit;
    const min = rain ? 0 : Math.min(...values) - 1;
    const max = rain ? Math.max(1, ...values) : Math.max(...values) + 1;
    const width = Math.max(260, chart.clientWidth);
    const height = 192;
    const plot = { left: 41, right: width - 19, top: 13, bottom: height - 29 };
    const x = (index) => plot.left + (plot.right - plot.left) * index / (steps.length - 1);
    const y = (value) => plot.bottom - (value - min) * (plot.bottom - plot.top) / (max - min);
    const axis = Array.from({ length: 5 }, (_, index) => {
      const value = min + (max - min) * index / 4;
      const ordinate = y(value);
      return `<line x1="${plot.left}" y1="${ordinate}" x2="${plot.right}" y2="${ordinate}" class="trend-gridline"/>
        <text x="${plot.left - 8}" y="${ordinate + 4}" text-anchor="end">${number.format(value)}</text>`;
    }).join("");
    const ticks = steps.map((step, index) => (width < 460 && index % 2 ? "" :
      `<text x="${x(index)}" y="${height - 6}" text-anchor="middle">+${step}j</text>`)).join("");
    const shapes = series.map((points, index) => {
      const stroke = slots[index].color;
      const path = points.map((value, i) => value === null ? "" :
        `${i > 0 && points[i - 1] !== null ? "L" : "M"}${x(i)} ${y(value)}`).join(" ");
      const dots = points.map((value, i) => value === null ? "" :
        `<circle cx="${x(i)}" cy="${y(value)}" r="3" fill="${stroke}" />`).join("");
      return `<path d="${path}" fill="none" stroke="${stroke}" stroke-width="2.5" ${index === 1 ? 'stroke-dasharray="6 4"' : ""}/>${dots}`;
    }).join("");
    chart.innerHTML = `<svg viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="trend-svg-title">
      <title id="trend-svg-title">Grafik ${rain ? "curah hujan" : "suhu"} per tiga jam dalam ${unit}. Angka lengkap tersedia di tabel.</title>
      ${axis}${ticks}${shapes}</svg>`;
    renderTrendTable(series, unit);
  }

  function renderTrendTable(series, unit) {
    const table = document.createElement("table");
    const header = table.createTHead().insertRow();
    for (const name of ["Jam", ...slots.map((slot, index) => `${index === 0 ? "A" : "B"} · ${slot.location.name} (${unit})`)]) {
      const cell = document.createElement("th");
      cell.scope = "col";
      cell.textContent = name;
      header.append(cell);
    }
    const rows = table.createTBody();
    for (const [index, hour] of steps.entries()) {
      const row = rows.insertRow();
      const label = document.createElement("th");
      label.scope = "row";
      label.textContent = `+${hour} jam`;
      row.append(label);
      for (const values of series) row.insertCell().textContent = measure(values[index], "");
    }
    $("trend-table").replaceChildren(table);
  }

  for (const index of slots.keys()) {
    initializeCard(index);
    renderCard(index);
  }
  renderChart();
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    for (const [index, slot] of slots.entries()) {
      if (slot.mode === "idle") fetchCard(index, slot.location);
    }
  }, { rootMargin: "160px" });
  observer.observe(comparison);
  new ResizeObserver(([entry]) => {
    const width = Math.floor(entry.contentRect.width);
    if (chartWidth === width) return;
    chartWidth = width;
    renderChart();
  }).observe(chart);
  $("compare-search").addEventListener("submit", submitPicker);
  queryInput.addEventListener("input", () => {
    cancelPickerSearch();
    pickerMessage("");
    defaultPickerOptions();
  });
  picker.addEventListener("close", cancelPickerSearch);
  for (const button of all("[data-trend]")) button.addEventListener("click", () => {
    variable = button.dataset.trend;
    for (const option of all("[data-trend]")) option.setAttribute("aria-pressed", String(option === button));
    renderChart();
  });
  document.addEventListener("cuacaunitchange", () => {
    for (const index of slots.keys()) renderCard(index);
    renderChart();
  });
})();
