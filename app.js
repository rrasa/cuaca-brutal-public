"use strict";

const $ = (id) => document.getElementById(id);
const all = (selector) => [...document.querySelectorAll(selector)];
const iconPaths = {
  bolt: '<path d="M13 2 4 14h7l-1 8 10-12h-7z" fill="currentColor"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18Z"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  pin: '<path d="M20 10c0 5-8 11-8 11s-8-6-8-11a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="1"/><path d="M7 3v4m10-4v4M3 10h18m-13 5h2m4 0h2m-8 3h2"/>',
  sun: '<circle cx="12" cy="12" r="4.5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4.2 4.2l2 2m11.6 11.6 2 2m0-15.6-2 2M6.2 17.8l-2 2"/>',
  cloud: '<path d="M7 18a4 4 0 1 1 .5-8A5.8 5.8 0 0 1 19 11a3.5 3.5 0 0 1-.6 7Z"/>',
  rain: '<path d="M6 14a3.5 3.5 0 1 1 .5-7 5.5 5.5 0 0 1 10.7 1A3 3 0 1 1 19 14H6Zm2 3-1.5 3m6-3-1.5 3m6-3-1.5 3"/>',
  storm: '<path d="M7 15H6a3.5 3.5 0 1 1 .6-7 5.5 5.5 0 0 1 10.5 1A3 3 0 1 1 19 15h-1m-5-3-3 5h4l-3 5"/>',
  snow: '<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 3 3-3m-6 16 3-3 3 3M4 10l4-1-1-4m13 9-4 1 1 4M4 14l4 1-1 4m13-9-4-1 1-4"/>',
  drop: '<path d="M12 2c3 4 7 8.3 7 12.6A7 7 0 0 1 5 14.6C5 10.3 9 6 12 2Z"/><path d="M8 15a4 4 0 0 0 3 3"/>',
  wind: '<path d="M3 8h12a2 2 0 1 0-2-2m-10 6h16a2 2 0 1 0-2-2M3 16h10a2 2 0 1 1-2 2"/>',
  gauge: '<path d="M4 19a9 9 0 1 1 16 0H4Zm8-3 4-6M6 13h1m5-6v1m5 5h1"/>',
  radar: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="m12 12 7-7"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
  thermometer: '<path d="M9 14V5a3 3 0 0 1 6 0v9a5 5 0 1 1-6 0Zm3-6v9"/><circle cx="12" cy="18" r="1.2"/>',
  target: '<circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  star: '<path d="m12 3 2.8 5.8 6.4.9-4.6 4.5 1.1 6.4-5.7-3-5.7 3 1.1-6.4-4.6-4.5 6.4-.9z"/>',
  compare: '<path d="M3 4h18v16H3zM12 4v16M6 9h3m-3 4h3m6-4h3m-3 4h3"/>',
};
function icon(name) {
  return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name] || iconPaths.cloud}</svg>`;
}
all("[data-icon]").forEach((element) => { element.innerHTML = icon(element.dataset.icon); });

const cities = [
  ["Surabaya", "Jawa Timur", "Indonesia", "ID", -7.2575, 112.7521, "Asia/Jakarta", 32],
  ["Jakarta", "DKI Jakarta", "Indonesia", "ID", -6.2088, 106.8456, "Asia/Jakarta", 31],
  ["Bali", "Denpasar", "Indonesia", "ID", -8.6705, 115.2126, "Asia/Makassar", 30],
  ["Jayapura", "Papua", "Indonesia", "ID", -2.5337, 140.7181, "Asia/Jayapura", 29],
  ["Tokyo", "Tokyo", "Jepang", "JP", 35.6762, 139.6503, "Asia/Tokyo", 17],
  ["London", "Inggris", "Britania Raya", "GB", 51.5072, -0.1276, "Europe/London", 12],
  ["New York", "New York", "Amerika Serikat", "US", 40.7128, -74.006, "America/New_York", 10],
  ["Reykjavik", "Höfuðborgarsvæðið", "Islandia", "IS", 64.1466, -21.9426, "Atlantic/Reykjavik", 2],
].map(([name, admin1, country, country_code, latitude, longitude, timezone, sampleTemperature]) => ({
  name, admin1, country, country_code, latitude, longitude, timezone, sampleTemperature,
}));

const currentFields = [
  "temperature_2m", "relative_humidity_2m", "apparent_temperature", "weather_code",
  "surface_pressure", "wind_speed_10m", "wind_direction_10m", "precipitation",
];
const hourlyFields = ["temperature_2m", "precipitation", "wind_speed_10m", "wind_direction_10m", "weather_code", "uv_index"];
const dailyFields = ["weather_code", "temperature_2m_max", "temperature_2m_min"];
const memory = new Map();
const searchCache = new Map();
const number = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 });
const coordinateNumber = new Intl.NumberFormat("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const dateLong = new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const dateShort = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", timeZone: "UTC" });
const weekday = new Intl.DateTimeFormat("id-ID", { weekday: "long", timeZone: "UTC" });
const state = { location: cities[0], unit: getPreference(), hour: 0, layer: "temperature", data: null, mode: "loading" };
let weatherRequest;
let searchRequest;

function getPreference() {
  try { return localStorage.getItem("cuaca-unit") === "F" ? "F" : "C"; }
  catch { return "C"; }
}
function setPreference(unit) {
  state.unit = unit;
  try { localStorage.setItem("cuaca-unit", unit); } catch { /* Restricted storage. */ }
  renderWeather();
  document.dispatchEvent(new Event("cuacaunitchange"));
}
function localDateAndTime(zone) {
  const options = { timeZone: zone || "UTC", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" };
  let parts;
  try { parts = new Intl.DateTimeFormat("en-CA", options).formatToParts(); }
  catch { parts = new Intl.DateTimeFormat("en-CA", { ...options, timeZone: "UTC" }).formatToParts(); }
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}T${values.hour}:${values.minute}`;
}
function formatDate(value, formatter) {
  return formatter.format(new Date(`${value.slice(0, 10)}T12:00:00Z`));
}
function temperature(value) {
  return Number.isFinite(value) ? Math.round(state.unit === "F" ? value * 1.8 + 32 : value) : "—";
}
function measure(value, suffix) {
  return Number.isFinite(value) ? `${number.format(value)}${suffix}` : "—";
}
function describe(code) {
  if (!Number.isFinite(code)) return ["Belum tersedia", "cloud", "sunny"];
  if (code === 0) return ["Cerah", "sun", "sunny"];
  if (code < 3) return ["Cerah berawan", "cloud", "cloudy"];
  if (code === 3) return ["Berawan", "cloud", "cloudy"];
  if (code < 50) return ["Kabut", "cloud", "cloudy"];
  if (code >= 95) return ["Badai petir", "storm", "storm"];
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return ["Salju", "snow", "snow"];
  if (code <= 57) return ["Gerimis", "rain", "rain"];
  return [code === 65 || code === 82 ? "Hujan lebat" : "Hujan", "rain", "rain"];
}

async function getJson(url, signal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}
function readCache(key, persistent) {
  if (memory.has(key)) return memory.get(key);
  if (!persistent) return null;
  try {
    const cached = JSON.parse(localStorage.getItem("cuaca-v1:" + key));
    if (cached?.data?.current && Number.isFinite(cached.savedAt)) return cached;
  } catch { /* Restricted storage or invalid cache. */ }
  return null;
}
function saveCache(key, data, persistent) {
  const record = { data, savedAt: Date.now() };
  memory.set(key, record);
  if (!persistent) return;
  try { localStorage.setItem("cuaca-v1:" + key, JSON.stringify(record)); } catch { /* Storage quota or permissions. */ }
}
function sampleForecast(location) {
  if (!Number.isFinite(location.sampleTemperature)) return null;
  const now = localDateAndTime(location.timezone);
  const date = now.slice(0, 10);
  const midnight = Date.parse(`${date}T00:00:00Z`);
  const hour = 3_600_000;
  const base = location.sampleTemperature;
  const iso = (hours) => new Date(midnight + hours * hour).toISOString().slice(0, 16);
  const pattern = [2, 61, 3, 1, 80, 2];
  const hours = Array.from({ length: 144 }, (_, i) => i);
  return {
    timezone: location.timezone,
    current: { time: now, temperature_2m: base, relative_humidity_2m: 72, apparent_temperature: base + 3, weather_code: 2, surface_pressure: 1010, wind_speed_10m: 14, wind_direction_10m: 130, precipitation: 0 },
    hourly: {
      time: hours.map(iso),
      temperature_2m: hours.map((i) => +(base - 3 + 4 * Math.cos((i - 14) * Math.PI / 12)).toFixed(1)),
      weather_code: hours.map((i) => (i % 24 >= 15 && i % 24 <= 19 ? 61 : 2)),
      precipitation: hours.map((i) => (i % 24 >= 15 && i % 24 <= 19 ? 0.6 + (i % 3) * 0.4 : 0)),
      wind_speed_10m: hours.map((i) => 8 + i % 13),
      wind_direction_10m: hours.map((i) => (125 + i * 5) % 360),
      uv_index: hours.map((i) => Math.max(0, +(6 * Math.cos((i - 12) * Math.PI / 12)).toFixed(1))),
    },
    daily: {
      time: pattern.map((_, i) => iso(i * 24).slice(0, 10)),
      weather_code: pattern,
      temperature_2m_min: pattern.map((_, i) => base - 6 + i % 3),
      temperature_2m_max: pattern.map((_, i) => base + 1 - i % 3),
    },
  };
}

function useWeather(data, mode) {
  state.data = data;
  state.mode = mode;
  const type = describe(data?.current?.weather_code)[2];
  const windy = ["sunny", "cloudy"].includes(type) && data?.current?.wind_speed_10m >= 35;
  window.CuacaAnimation.setCondition(windy ? "windy" : type);
  renderWeather({ moveMap: true });
}
function locationKey(location) {
  return [location.latitude, location.longitude].map((value) => value.toFixed(4)).join(",");
}
async function loadForecast(location, signal, force = false) {
  const persistent = location.source !== "gps";
  const key = locationKey(location);
  const cached = readCache(key, persistent);
  if (!force && cached && Date.now() - cached.savedAt < 15 * 60_000) {
    return { data: cached.data, mode: "live" };
  }
  const query = new URLSearchParams({
    latitude: location.latitude, longitude: location.longitude, timezone: "auto", forecast_days: 6,
    current: currentFields.join(","), hourly: hourlyFields.join(","), daily: dailyFields.join(","),
  });
  try {
    const data = await getJson(`https://api.open-meteo.com/v1/forecast?${query}`, AbortSignal.any([signal, AbortSignal.timeout(6500)]));
    if (!data.current?.time || !data.hourly?.time?.length || !data.daily?.time?.length) throw new Error("Data prakiraan tidak lengkap");
    signal.throwIfAborted();
    saveCache(key, data, persistent);
    return { data, mode: "live" };
  } catch {
    signal.throwIfAborted();
    if (cached && Date.now() - cached.savedAt < 24 * 60 * 60_000) return { data: cached.data, mode: "cached" };
    const sample = sampleForecast(location);
    return { data: sample, mode: sample ? "demo" : "error" };
  }
}
async function selectLocation(location, force = false) {
  weatherRequest?.abort();
  const controller = new AbortController();
  weatherRequest = controller;
  state.location = location;
  state.hour = 0;
  $("hours").value = "0";
  document.dispatchEvent(new Event("cuacalocationchange"));
  useWeather(null, "loading");
  const result = await loadForecast(location, controller.signal, force).catch(() => null);
  if (result && weatherRequest === controller) useWeather(result.data, result.mode);
}

function buildQuickCities() {
  for (const [index, city] of cities.entries()) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.city = index;
    button.innerHTML = `<span class="flag" aria-hidden="true">${city.country_code}</span>${city.name}`;
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", () => {
      clearSearch();
      $("query").value = "";
      selectLocation(city);
    });
    $("quick-cities").append(button);
  }
}
function clearSearch() {
  searchRequest?.abort();
  searchRequest = null;
  $("search-results").hidden = true;
  $("search-results").replaceChildren();
}
function showSearchMessage(message) {
  const paragraph = document.createElement("p");
  paragraph.setAttribute("role", "status");
  paragraph.textContent = message;
  $("search-results").replaceChildren(paragraph);
  $("search-results").hidden = false;
}
function normalized(value) {
  return value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}
async function findLocations(text, signal, additional = []) {
  const key = normalized(text);
  const local = [...new Map([...cities, ...additional].map((city) => [locationKey(city), city])).values()]
    .filter((city) => [city.name, city.admin1].some((value) => value && normalized(value).startsWith(key)));
  try {
    if (!searchCache.has(key)) {
      const query = new URLSearchParams({ name: text, count: 8, language: "id" });
      const data = await getJson(`https://geocoding-api.open-meteo.com/v1/search?${query}`, AbortSignal.any([signal, AbortSignal.timeout(6000)]));
      signal.throwIfAborted();
      const online = (data.results || []).filter(({ latitude, longitude, name }) => Number.isFinite(latitude) && Number.isFinite(longitude) && name);
      searchCache.set(key, online);
    }
    const online = searchCache.get(key);
    return [...local, ...online.filter((result) => !local.some((city) =>
      Math.abs(city.latitude - result.latitude) < .1 && Math.abs(city.longitude - result.longitude) < .1))].slice(0, 8);
  } catch (error) {
    signal.throwIfAborted();
    if (local.length) return local;
    throw error;
  }
}
function showSearchResults(matches) {
  if (!matches.length) {
    showSearchMessage("Lokasi tidak ditemukan. Coba nama kota, kode pos, atau ejaan lain.");
    return;
  }
  const results = matches.map((match) => {
    const button = document.createElement("button");
    button.type = "button";
    const name = document.createElement("strong");
    name.textContent = match.name;
    const region = document.createElement("small");
    region.textContent = [match.admin1 !== match.name && match.admin1, match.country].filter(Boolean).join(", ");
    button.append(name, region);
    button.addEventListener("click", () => {
      $("query").value = match.name;
      clearSearch();
      $("query").focus();
      selectLocation(match);
    });
    return button;
  });
  $("search-results").replaceChildren(...results);
  $("search-results").hidden = false;
  results[0].focus();
}
async function searchLocations(event) {
  event.preventDefault();
  clearSearch();
  const text = $("query").value.trim();
  if (text.length < 2) {
    showSearchMessage("Masukkan setidaknya dua karakter.");
    return;
  }
  const controller = new AbortController();
  searchRequest = controller;
  showSearchMessage("Mencari lokasi…");
  try {
    const matches = await findLocations(text, controller.signal);
    if (searchRequest === controller) showSearchResults(matches);
  } catch {
    if (searchRequest === controller) showSearchMessage("Pencarian global tidak tersedia. Coba lagi atau gunakan pilihan cepat.");
  }
}

function regionalCoordinates(location) {
  const { latitude, longitude } = location;
  return `${coordinateNumber.format(Math.abs(latitude))}° ${latitude < 0 ? "LS" : "LU"} / ${coordinateNumber.format(Math.abs(longitude))}° ${longitude < 0 ? "BB" : "BT"}`;
}
function forecastHourIndex(data) {
  const hour = data?.current.time.slice(0, 13);
  return data ? data.hourly.time.findIndex((time) => time.slice(0, 13) === hour) : -1;
}
function currentPoint(data) {
  if (!data?.current) return null;
  const times = data.hourly.time;
  const baseIndex = forecastHourIndex(data);
  const index = baseIndex + state.hour;
  if (state.hour === 0) return { ...data.current, uv_index: baseIndex >= 0 ? data.hourly.uv_index?.[baseIndex] : null };
  if (baseIndex < 0 || !times[index]) return null;
  return Object.fromEntries([["time", times[index]], ...hourlyFields.map((field) => [field, data.hourly[field]?.[index]])]);
}
function renderForecast(data) {
  const container = $("forecast-grid");
  if (!data) {
    const message = document.createElement("p");
    message.textContent = state.mode === "loading" ? "Memuat prakiraan…" : "Prakiraan tidak tersedia.";
    container.replaceChildren(message);
    return;
  }
  const daily = data.daily;
  const articles = daily.time.slice(1, 6).map((date, offset) => {
    const index = offset + 1;
    const [label, symbol] = describe(daily.weather_code[index]);
    const article = document.createElement("article");
    article.className = "day";
    article.style.setProperty("--day-position", offset);
    article.innerHTML = `<div class="day-head"><h3>${formatDate(date, weekday)}</h3><time datetime="${date}">${formatDate(date, dateShort)}</time></div>
      <div class="day-weather"><span data-icon="${symbol}">${icon(symbol)}</span><strong>${temperature(daily.temperature_2m_max[index])}° <small>/ ${temperature(daily.temperature_2m_min[index])}°</small></strong></div><p>${label}</p>`;
    return article;
  });
  container.replaceChildren(...articles);
}

function renderWeather({ moveMap = false } = {}) {
  const { location, data, mode, unit } = state;
  const current = data?.current;
  const date = localDateAndTime(data?.timezone || location.timezone);
  $("local-date").dateTime = date.slice(0, 10);
  $("local-date").textContent = formatDate(date, dateLong);
  $("city-name").textContent = location.name;
  $("city-region").textContent = location.source === "gps" ? "LOKASI GPS" :
    [location.country, location.admin1 !== location.name && location.admin1].filter(Boolean).join(" / ").toUpperCase();
  $("coordinates").textContent = regionalCoordinates(location);
  $("map-location").textContent = location.name;
  $("forecast-location").textContent = `${location.name} · ${mode === "demo" ? "Data contoh" : "Waktu setempat"} · °${unit}`;
  $("current-panel").setAttribute("aria-busy", String(mode === "loading"));
  const conditions = { loading: "MEMUAT DATA", live: "OPEN-METEO", cached: "DATA TERSIMPAN", demo: "MODE DEMO", error: "DATA GAGAL DIMUAT" };
  $("source-status").dataset.state = mode;
  $("source-status").querySelector("b").textContent = conditions[mode];
  window.CuacaAnimation.rollTemperature(temperature(current?.temperature_2m), unit);
  $("condition").textContent = mode === "loading" ? "Memuat cuaca" : describe(current?.weather_code)[0];
  $("feels-like").textContent = `Terasa ${temperature(current?.apparent_temperature)}${Number.isFinite(current?.apparent_temperature) ? "°" + unit : ""}`;
  $("humidity").textContent = measure(current?.relative_humidity_2m, "%");
  $("wind").textContent = measure(current?.wind_speed_10m, " km/j");
  $("uv").textContent = measure(currentPointForUV(data), "");
  $("pressure").textContent = measure(current?.surface_pressure, " hPa");
  const time = current?.time.slice(11, 16);
  const notes = {
    loading: "Menghubungi Open-Meteo…",
    live: `Data model · ${time} waktu setempat`,
    cached: `Data tersimpan · ${current?.time.replace("T", " ")} waktu setempat`,
    demo: "Open-Meteo tidak terjangkau. Angka di halaman ini adalah contoh.",
    error: "Open-Meteo tidak terjangkau.",
  };
  $("weather-note").textContent = notes[mode];
  const telemetry = current ? [
    location.name, conditions[mode], `${describe(current.weather_code)[0]} · ${temperature(current.temperature_2m)}°${unit}`,
    `Angin ${measure(current.wind_speed_10m, " km/j")}`, `Kelembapan ${measure(current.relative_humidity_2m, "%")}`,
    `Tekanan ${measure(current.surface_pressure, " hPa")}`, regionalCoordinates(location),
    `${time} waktu setempat`,
  ].join("  /  ") : `${location.name}  /  ${conditions[mode]}`;
  $("telemetry-reading").textContent = telemetry;
  $("telemetry-repeat").textContent = telemetry;
  $("retry-weather").hidden = !["cached", "demo", "error"].includes(mode);
  all("[data-unit]").forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.unit === unit)));
  all("[data-city]").forEach((button) => button.setAttribute("aria-pressed", String(locationKey(cities[Number(button.dataset.city)]) === locationKey(location))));
  renderForecast(data);
  renderMap(moveMap);
}
function currentPointForUV(data) {
  return data?.hourly.uv_index?.[forecastHourIndex(data)] ?? null;
}

const layers = {
  temperature: { field: "temperature_2m", name: "Suhu", colors: ["#72adf6", "#68cfac", "#ffc63b", "#ff6b6b"], stops: [0, 15, 25, 35], thresholds: [8, 21, 29], suffix: "" },
  rain: { field: "precipitation", name: "Curah hujan", colors: ["#ebf6ff", "#91ccfc", "#3b82f6", "#3734a8"], stops: [0, 1, 5, 10], thresholds: [.1, 1, 5], suffix: " mm" },
  wind: { field: "wind_speed_10m", name: "Angin", colors: ["#f1e4fe", "#d8b1f8", "#b770ec", "#7536c6"], stops: [0, 10, 25, 45], thresholds: [8, 18, 35], suffix: " km/j" },
};
const mapLabels = [
  ["JAWA TIMUR", -7.65, 112.15], ["MADURA", -7.04, 113.66],
  ["LAUT JAWA", -6.1, 112.9, true], ["SELAT MADURA", -7.22, 113.65, true],
  ["Gresik", -7.15, 112.57], ["Sidoarjo", -7.49, 112.72], ["Mojokerto", -7.48, 112.43],
  ["Lamongan", -7.12, 112.42], ["Bangkalan", -7.03, 112.75], ["Sampang", -7.19, 113.24],
  ["Sumenep", -7, 113.88], ["Tuban", -6.90, 112.06], ["Bojonegoro", -7.15, 111.88],
  ["Malang", -7.98, 112.63], ["Pasuruan", -7.64, 112.91], ["Probolinggo", -7.76, 113.21],
  ["Jombang", -7.55, 112.23], ["Kediri", -7.82, 112.01], ["Nganjuk", -7.60, 111.90],
  ["Bandung", -6.91, 107.61], ["Yogyakarta", -7.80, 110.37], ["Semarang", -6.97, 110.42],
  ["Medan", 3.59, 98.67], ["Makassar", -5.15, 119.43], ["Singapura", 1.35, 103.82],
  ["Serang", -6.12, 106.15], ["Bogor", -6.60, 106.80], ["Bekasi", -6.23, 107.00],
  ["Tabanan", -8.54, 115.13], ["Gianyar", -8.54, 115.33], ["Klungkung", -8.53, 115.40],
  ["Port Moresby", -9.44, 147.18], ["Yokohama", 35.44, 139.64], ["Saitama", 35.86, 139.64],
  ["Oxford", 51.75, -1.26], ["Cambridge", 52.21, .12], ["Brighton", 50.82, -.14],
  ["Newark", 40.73, -74.17], ["Yonkers", 40.93, -73.90], ["Stamford", 41.05, -73.54],
  ["Akranes", 64.32, -22.07], ["Keflavík", 64.0, -22.56],
];
let map;
let marker;
let overlay;
let windArrow;
let labelLayer;
let centeredLocation;
function initializeMap() {
  if (!window.L) {
    $("map").textContent = "Pustaka peta gagal dimuat.";
    document.querySelector(".map-controls").hidden = true;
    return;
  }
  map = L.map("map", { zoomControl: false, scrollWheelZoom: false, minZoom: 2, maxZoom: 15, preferCanvas: true, maxBounds: [[-85, -540], [85, 540]] });
  map.attributionControl.setPrefix(false);
  map.setView([state.location.latitude, state.location.longitude], 8);
  map.createPane("geography").style.zIndex = 350;
  map.createPane("weather").style.zIndex = 410;
  map.createPane("labels").style.zIndex = 440;
  map.getPane("labels").style.pointerEvents = "none";
  map.getPane("labels").setAttribute("aria-hidden", "true");
  map.getPane("weather").style.pointerEvents = "none";
  labelLayer = L.layerGroup().addTo(map);
  const point = [state.location.latitude, state.location.longitude];
  const markerIcon = L.divIcon({ className: "map-pin", html: `<span class="map-pulse" aria-hidden="true"></span>${icon("pin")}`, iconSize: [28, 28], iconAnchor: [14, 14] });
  marker = L.marker(point, { icon: markerIcon, title: state.location.name }).addTo(map);
  marker.bindPopup(document.createElement("div"), { offset: [0, -8], maxWidth: 240 });
  overlay = L.circle(point, { radius: 17500, pane: "weather", interactive: false, opacity: 0, fillOpacity: 0 }).addTo(map);
  windArrow = L.marker(point, { icon: L.divIcon({ className: "wind-vector" }), pane: "labels", interactive: false, keyboard: false, opacity: 0 }).addTo(map);
  map.on("zoomend", renderLabels);
  map.on("zoomend", updateZoom);
  new ResizeObserver(() => map.invalidateSize({ pan: false })).observe($("map"));
  $("zoom-in").addEventListener("click", () => map.zoomIn());
  $("zoom-out").addEventListener("click", () => map.zoomOut());
  $("recenter").addEventListener("click", () => centerMap(state.location));
  getJson("assets/land.geojson").then((data) => {
    L.geoJSON(data, { pane: "geography", style: { color: "#868d76", weight: 1.25, fillColor: "#eeead7", fillOpacity: 1, interactive: false }, attribution: '<a href="https://www.naturalearthdata.com/">Natural Earth</a>' }).addTo(map);
  }).catch(() => { $("map-location").title = "Garis pantai peta tidak tersedia."; });
  renderLabels();
  updateZoom();
}
function updateZoom() {
  $("zoom-in").disabled = map.getZoom() >= map.getMaxZoom();
  $("zoom-out").disabled = map.getZoom() <= map.getMinZoom();
}
function renderLabels() {
  labelLayer.clearLayers();
  if (map.getZoom() < 6) return;
  for (const [name, lat, lon, sea] of mapLabels) {
    const text = document.createElement("span");
    text.textContent = name;
    const label = L.divIcon({ className: sea ? "map-label sea" : "map-label", html: text, iconSize: [0, 0], iconAnchor: [0, 0] });
    L.marker([lat, lon], { icon: label, pane: "labels", interactive: false, keyboard: false }).addTo(labelLayer);
  }
}
function centerMap(location) {
  map.closePopup();
  map.setView([location.latitude, location.longitude], 9);
}
function showWindArrow(point) {
  const direction = point?.wind_direction_10m;
  const show = state.layer === "wind" && Number.isFinite(direction);
  windArrow.setOpacity(show ? 1 : 0);
  if (!show) return;
  const angle = (direction + 180) % 360;
  const arrow = `<svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true" style="transform:rotate(${angle}deg)"><path d="M16 4 25 15H19V27H13V15H7Z" stroke="#171717" stroke-width="2" fill="#c084fc"/></svg>`;
  windArrow.setIcon(L.divIcon({ className: "wind-vector", html: arrow, iconSize: [32, 32], iconAnchor: [-16, 16] }));
}
function renderMap(moveMap = false) {
  const { location, hour, layer, mode, unit } = state;
  const configuration = layers[layer];
  const point = currentPoint(state.data);
  const value = point?.[configuration.field];
  const layerValue = layer === "temperature" ? (Number.isFinite(value) ? `${temperature(value)}°${unit}` : "—") : measure(value, configuration.suffix);
  $("hour-value").value = `+${hour} JAM`;
  $("hours").style.setProperty("--progress", `${hour / 24 * 100}%`);
  $("hours").setAttribute("aria-valuetext", hour ? `Tambah ${hour} jam` : "Sekarang");
  all("[data-hour]").forEach((button) => button.setAttribute("aria-pressed", String(Number(button.dataset.hour) === hour)));
  all("[data-layer]").forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.layer === layer)));
  const legendUnit = layer === "temperature" ? `°${unit}` : configuration.suffix.trim();
  $("legend-title").textContent = `${configuration.name.toUpperCase()} (${legendUnit})`;
  $("legend-bar").style.background = `linear-gradient(90deg,${configuration.colors.join(",")})`;
  $("legend-labels").replaceChildren(...configuration.stops.map((stop) => {
    const label = document.createElement("span");
    label.textContent = layer === "temperature" ? temperature(stop) : stop;
    return label;
  }));
  const pointTime = point?.time?.slice(11, 16);
  const pointDate = point?.time?.slice(0, 10);
  const timeLabel = pointDate && pointDate !== state.data.current.time.slice(0, 10)
    ? `${formatDate(pointDate, dateShort)}, ${pointTime}`
    : pointTime;
  const modeLabel = mode === "demo" ? "Contoh · " : mode === "cached" ? "Tersimpan · " : "";
  $("timeline-detail").textContent = pointTime
    ? `${modeLabel}${timeLabel} waktu setempat · ${configuration.name} ${layerValue}`
    : mode === "loading" ? "Memuat prakiraan…" : "Prakiraan jam ini tidak tersedia.";
  if (!map) return;
  const coords = [location.latitude, location.longitude];
  if (moveMap && centeredLocation !== location) {
    centeredLocation = location;
    centerMap(location);
    marker.setLatLng(coords);
    marker.getElement()?.setAttribute("title", location.name);
    marker.getElement()?.setAttribute("aria-label", `Detail cuaca ${location.name}`);
    overlay.setLatLng(coords);
    windArrow.setLatLng(coords);
  }
  const level = configuration.thresholds.filter((threshold) => value >= threshold).length;
  const fillColor = configuration.colors[level];
  const visible = Number.isFinite(value);
  const markerElement = marker.getElement();
  markerElement?.classList.toggle("has-forecast", visible);
  markerElement?.style.setProperty("--pulse-color", fillColor);
  overlay.setRadius(10500 + level * 5100);
  overlay.setStyle({ color: "#171717", fillColor, opacity: visible ? .8 : 0, fillOpacity: visible ? .47 : 0, weight: 2, dashArray: "5 4" });
  showWindArrow(point);
  const popup = document.createElement("div");
  const popupTitle = document.createElement("strong");
  popupTitle.textContent = location.name;
  const popupDetails = document.createElement("div");
  const pointTemperature = Number.isFinite(point?.temperature_2m) ? `${temperature(point.temperature_2m)}°${unit}` : "—";
  popupDetails.textContent = point
    ? `${modeLabel}${timeLabel} · ${describe(point.weather_code)[0]} · ${pointTemperature} · Angin ${measure(point.wind_speed_10m, " km/j")} · Hujan ${measure(point.precipitation, " mm")}`
    : "Prakiraan belum tersedia.";
  popup.append(popupTitle, popupDetails);
  marker.setPopupContent(popup);
}

function setHour(hour) {
  state.hour = hour;
  $("hours").value = hour;
  renderMap();
}
buildQuickCities();
initializeMap();
$("search-form").addEventListener("submit", searchLocations);
$("query").addEventListener("input", clearSearch);
$("search-form").addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !$("search-results").hidden) {
    clearSearch();
    $("query").focus();
  }
});
document.addEventListener("click", (event) => {
  if (!$("search-form").contains(event.target)) clearSearch();
});
$("retry-weather").addEventListener("click", () => selectLocation(state.location, true));
$("hours").addEventListener("input", (event) => setHour(Number(event.target.value)));
all("[data-unit]").forEach((button) => button.addEventListener("click", () => setPreference(button.dataset.unit)));
all("[data-hour]").forEach((button) => button.addEventListener("click", () => setHour(Number(button.dataset.hour))));
all("[data-layer]").forEach((button) => button.addEventListener("click", () => { state.layer = button.dataset.layer; renderMap(); }));
selectLocation(cities[0]);
