"use strict";

const favoriteStorageKey = "cuaca-favorites-v1";
let favoriteLocations = readFavorites();
let activeGpsRequest = null;

function favoriteEntry(location) {
  const { name, latitude, longitude, country, country_code, admin1, timezone, source, sampleTemperature } = location;
  return { name, latitude, longitude, country, country_code, admin1, timezone, source, sampleTemperature };
}

function readFavorites() {
  try {
    const entries = JSON.parse(localStorage.getItem(favoriteStorageKey)) || [];
    if (!Array.isArray(entries)) return [];
    return entries.filter((entry) => typeof entry?.name === "string" &&
      typeof entry.latitude === "number" && Math.abs(entry.latitude) <= 90 &&
      typeof entry.longitude === "number" && Math.abs(entry.longitude) <= 180).map(favoriteEntry);
  } catch {
    return [];
  }
}

function renderFavorites() {
  const activeKey = locationKey(state.location);
  const list = $("favorites-list");
  const isFavorite = favoriteLocations.some((city) => locationKey(city) === activeKey);
  const toggle = $("favorite-current");
  toggle.setAttribute("aria-pressed", String(isFavorite));
  toggle.setAttribute("aria-label", isFavorite ? "Hapus lokasi aktif dari favorit" : "Favoritkan lokasi ini");
  toggle.title = toggle.getAttribute("aria-label");
  if (!favoriteLocations.length) {
    const empty = document.createElement("span");
    empty.className = "favorites-empty";
    empty.textContent = "Tekan bintang di kartu cuaca untuk menyimpan lokasi.";
    list.replaceChildren(empty);
    return;
  }
  list.replaceChildren(...favoriteLocations.map((city) => {
    const chip = document.createElement("div");
    chip.className = "favorite-chip";
    const label = city.source === "gps" ? `${city.name} · ${regionalCoordinates(city)}` : city.name;
    const open = document.createElement("button");
    open.type = "button";
    open.textContent = label;
    open.setAttribute("aria-pressed", String(locationKey(city) === activeKey));
    open.addEventListener("click", () => {
      $("query").value = "";
      clearSearch();
      selectLocation(city);
      $("city-name").focus({ preventScroll: true });
    });
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "×";
    remove.setAttribute("aria-label", `Hapus ${label} dari favorit`);
    remove.addEventListener("click", () => {
      const index = favoriteLocations.findIndex((item) => locationKey(item) === locationKey(city));
      if (!updateFavorites(city, false)) return;
      const next = list.children[Math.min(index, favoriteLocations.length - 1)]?.firstElementChild;
      (next || toggle).focus();
    });
    chip.append(open, remove);
    return chip;
  }));
}

function updateFavorites(location, add) {
  const next = favoriteLocations.filter((city) => locationKey(city) !== locationKey(location));
  if (add) next.push(favoriteEntry(location));
  const status = $("favorites-status");
  try {
    localStorage.setItem(favoriteStorageKey, JSON.stringify(next));
  } catch {
    status.classList.remove("sr-only");
    status.textContent = "Favorit tidak dapat disimpan di browser ini.";
    return false;
  }
  favoriteLocations = next;
  status.classList.add("sr-only");
  status.textContent = add ? `${location.name} ditambahkan ke favorit.` : `${location.name} dihapus dari favorit.`;
  renderFavorites();
  return true;
}

function gpsStatus(message, error = false) {
  const status = $("gps-status");
  status.hidden = !message;
  status.textContent = message;
  status.classList.toggle("is-error", error);
}

function resetGps() {
  activeGpsRequest = null;
  $("gps-button").disabled = false;
  $("gps-label").textContent = "Gunakan GPS";
  gpsStatus("");
}

function detectLocation() {
  if (activeGpsRequest) return;
  if (!window.isSecureContext || !navigator.geolocation) {
    gpsStatus("GPS memerlukan browser yang mendukung dan halaman HTTPS atau localhost.", true);
    return;
  }
  const request = {};
  activeGpsRequest = request;
  $("gps-button").disabled = true;
  $("gps-label").textContent = "Mencari GPS…";
  gpsStatus("Menunggu izin dan lokasi dari browser.");
  navigator.geolocation.getCurrentPosition(({ coords }) => {
    if (activeGpsRequest !== request) return;
    const location = {
      name: "Lokasi saya",
      latitude: Number(coords.latitude.toFixed(2)),
      longitude: Number(coords.longitude.toFixed(2)),
      source: "gps",
    };
    $("query").value = "";
    clearSearch();
    selectLocation(location);
    gpsStatus(`Lokasi perkiraan ditemukan · ${regionalCoordinates(location)}`);
  }, ({ code }) => {
    if (activeGpsRequest !== request) return;
    resetGps();
    const messages = {
      1: "Akses lokasi diblokir. Periksa izin situs di browser atau cari kota secara manual.",
      2: "Perangkat belum bisa menentukan lokasi. Coba lagi atau cari kota secara manual.",
      3: "Pencarian GPS kehabisan waktu. Coba lagi atau cari kota secara manual.",
    };
    gpsStatus(messages[code] || "Lokasi tidak tersedia. Coba cari kota secara manual.", true);
  }, { enableHighAccuracy: false, maximumAge: 60_000, timeout: 10_000 });
}

$("city-name").setAttribute("tabindex", "-1");
$("gps-button").addEventListener("click", detectLocation);
$("favorite-current").addEventListener("click", () => {
  const alreadySaved = favoriteLocations.some((city) => locationKey(city) === locationKey(state.location));
  updateFavorites(state.location, !alreadySaved);
});
document.addEventListener("cuacalocationchange", () => {
  resetGps();
  renderFavorites();
});
window.addEventListener("storage", (event) => {
  if (event.key !== favoriteStorageKey && event.key !== null) return;
  favoriteLocations = readFavorites();
  renderFavorites();
});
renderFavorites();
