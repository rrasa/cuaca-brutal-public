"use strict";

(() => {
  const stage = document.getElementById("custom-animation-stage");
  const canvas = document.getElementById("weather-canvas");
  const context = canvas.getContext("2d");
  const customContent = document.getElementById("custom-animation-content");
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  const names = { sunny: "Cerah", cloudy: "Berawan", rain: "Hujan", storm: "Badai petir", snow: "Salju", windy: "Berangin" };
  const presets = [...document.querySelectorAll("[data-animation]")];
  const speeds = [...document.querySelectorAll("[data-speed]")];
  const playButton = document.getElementById("motion-toggle");
  const resetButton = document.getElementById("reset-animation");
  const dialog = document.getElementById("animation-hook");
  const markup = document.getElementById("hook-markup");
  const label = document.getElementById("animation-label");
  const temperature = document.getElementById("temperature");
  const spokenTemperature = document.createElement("span");
  const digits = document.createElement("span");
  const unitLabel = document.createElement("small");
  spokenTemperature.className = "sr-only";
  digits.setAttribute("aria-hidden", "true");
  unitLabel.setAttribute("aria-hidden", "true");
  temperature.replaceChildren(spokenTemperature, digits, unitLabel);

  const state = { type: "sunny", automatic: "sunny", preview: false, playing: !media.matches, speed: 1 };
  let activeHook;
  let disposeHook;
  let inView = true;
  let animationTime = 0;
  let lastTime;
  let frame;
  let temperatureTarget;
  let shownTemperature;
  let roll;
  let width = 0;
  let height = 0;
  let pixelRatio = 1;

  const colors = { ink: "#171717", cream: "#fffdf7", sun: "#ffd600", blue: "#245db6", purple: "#4c326e" };
  const cloudPath = new Path2D("M-58 15C-74 15-77-8-58-11c4-15 22-20 34-12 9-21 38-24 53-7 7 7 9 14 9 19 23-5 34 24 13 31H-58Z");
  const particles = Array.from({ length: 48 }, (_, index) => ({
    x: ((index * 149 + 17) % 271) - 135,
    y: (index * 57 + 13) % 73,
    size: 1 + (index % 4) * .45,
    pace: 1 + (index % 5) * .1,
  }));

  function cloud(x, y, scale, fill) {
    context.save();
    context.translate(x, y);
    context.scale(scale, scale);
    context.translate(4, 4);
    context.fillStyle = colors.ink;
    context.fill(cloudPath);
    context.translate(-4, -4);
    context.fillStyle = fill;
    context.fill(cloudPath);
    context.stroke(cloudPath);
    context.restore();
  }

  function sun(time) {
    context.save();
    context.translate(0, -1);
    context.strokeStyle = "#b38a15";
    context.lineWidth = 1.2;
    context.globalAlpha = .5 - .25 * Math.sin(time * 2);
    context.beginPath();
    context.arc(0, 0, 51 + 5 * Math.sin(time * 2), 0, Math.PI * 2);
    context.stroke();
    context.globalAlpha = 1;
    context.strokeStyle = colors.ink;
    context.lineWidth = 2.6;
    context.rotate(time * .26);
    for (let ray = 0; ray < 12; ray++) {
      context.beginPath();
      context.moveTo(0, 37);
      context.lineTo(0, 46);
      context.stroke();
      context.rotate(Math.PI / 6);
    }
    context.rotate(-time * .26);
    context.fillStyle = colors.sun;
    context.beginPath();
    context.arc(0, 0, 29, 0, Math.PI * 2);
    context.fill();
    context.stroke();
    context.fillStyle = colors.ink;
    context.fillRect(-10, -5, 3, 6);
    context.fillRect(7, -5, 3, 6);
    context.beginPath();
    context.arc(0, 3, 8, .25, Math.PI - .25);
    context.stroke();
    context.restore();
  }

  function rain(time, storm) {
    context.save();
    context.strokeStyle = storm ? colors.purple : colors.blue;
    context.lineWidth = storm ? 2 : 1.7;
    context.beginPath();
    for (const particle of particles.slice(0, storm ? 36 : 28)) {
      const fall = (particle.y + time * 90 * particle.pace) % 71;
      const x = particle.x * .83 - fall * .21;
      const y = fall - 23;
      if (fall > 62) {
        context.moveTo(x - 4, y);
        context.lineTo(x - 7, y - 3);
        context.moveTo(x + 2, y);
        context.lineTo(x + 5, y - 3);
      } else {
        context.moveTo(x, y);
        context.lineTo(x - 3.8, y + 7 + particle.size * 2);
      }
    }
    context.stroke();
    context.restore();
  }

  function lightning(time) {
    const cycle = Math.floor(time / 2.8);
    if ((time % 2.8) > .4 + (cycle % 3) * .15) return;
    context.save();
    context.translate(((cycle * 67) % 120) - 60, 4);
    const bolt = new Path2D("M4-4-12 17H0L-4 39 15 12H4L10-4Z");
    context.fillStyle = colors.sun;
    context.fill(bolt);
    context.stroke(bolt);
    context.restore();
  }

  function snow(time) {
    context.save();
    context.strokeStyle = colors.blue;
    context.lineWidth = 1.55;
    for (const particle of particles.slice(0, 24)) {
      const x = particle.x * .81 + Math.sin(time * 1.7 + particle.y) * 8;
      const y = (particle.y + time * 27 * particle.pace) % 89 - 36;
      context.save();
      context.translate(x, y);
      context.rotate(time * .7 + particle.y);
      context.beginPath();
      for (let branch = 0; branch < 3; branch++) {
        context.moveTo(-particle.size * 2, 0);
        context.lineTo(particle.size * 2, 0);
        context.rotate(Math.PI / 3);
      }
      context.stroke();
      context.restore();
    }
    context.restore();
  }

  function wind(time) {
    context.save();
    context.lineWidth = 2.8;
    for (let index = 0; index < 10; index++) {
      const x = ((time * (93 + index * 7) + index * 41) % 320) - 160;
      const y = (index * 13) % 100 - 48;
      const length = 23 + (index % 4) * 12;
      context.strokeStyle = index % 3 ? "#21665c" : colors.ink;
      context.beginPath();
      context.moveTo(x, y);
      context.bezierCurveTo(x + length * .38, y - 10, x + length * .67, y + 7, x + length, y - 4);
      context.stroke();
    }
    context.restore();
  }

  function paint() {
    if (!context || !width || !height || activeHook) return;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.clearRect(0, 0, width, height);
    context.translate(width / 2, height / 2 - 1);
    const scale = Math.min(width / 300, height / 133);
    context.scale(scale, scale);
    context.strokeStyle = colors.ink;
    context.lineWidth = 2.5;
    context.lineCap = "round";
    context.lineJoin = "round";
    const drift = Math.sin(animationTime * .85);
    switch (state.type) {
      case "sunny":
        sun(animationTime);
        break;
      case "cloudy":
        cloud(-48 + drift * 12, 1, .7, "#cbd9f8");
        cloud(16 - drift * 9, 5, .93, colors.cream);
        cloud(74 + drift * 14, 22, .43, "#edf3ff");
        break;
      case "rain":
        rain(animationTime, false);
        cloud(drift * 8, -15, .88, "#d9eaff");
        break;
      case "storm":
        rain(animationTime, true);
        cloud(-32 - drift * 7, -23, .68, "#c084fc");
        cloud(15 + drift * 10, -16, .92, "#9b75cf");
        lightning(animationTime);
        break;
      case "snow":
        cloud(drift * 7, -17, .77, colors.cream);
        snow(animationTime);
        break;
      case "windy":
        cloud(drift * 13, -8, .66, "#eaf9ed");
        wind(animationTime);
        break;
    }
  }

  function finishRoll() {
    roll = null;
    if (Number.isFinite(temperatureTarget)) {
      shownTemperature = temperatureTarget;
      digits.textContent = temperatureTarget;
    }
  }

  function tick(now) {
    frame = undefined;
    if (!state.playing || document.hidden) return;
    const elapsed = lastTime === undefined ? 0 : Math.min(now - lastTime, 50) / 1000;
    lastTime = now;
    if (inView && !activeHook) {
      animationTime += elapsed * state.speed;
      paint();
    }
    if (roll) {
      roll.progress = Math.min(1, roll.progress + elapsed * state.speed / .48);
      shownTemperature = Math.round(roll.from + (temperatureTarget - roll.from) * (1 - (1 - roll.progress) ** 3));
      digits.textContent = shownTemperature;
      if (roll.progress === 1) finishRoll();
    }
    scheduleFrame();
  }

  function scheduleFrame() {
    const needed = state.playing && !document.hidden && ((inView && !activeHook && context) || roll);
    if (needed && frame === undefined) frame = requestAnimationFrame(tick);
    if (!needed) {
      if (frame !== undefined) cancelAnimationFrame(frame);
      frame = undefined;
      lastTime = undefined;
    }
  }

  function rollTemperature(value, unit) {
    if (!Number.isFinite(value)) {
      roll = null;
      temperatureTarget = null;
      digits.textContent = "—";
      spokenTemperature.textContent = "Suhu tidak tersedia";
      unitLabel.textContent = "";
      scheduleFrame();
      return;
    }
    unitLabel.textContent = `°${unit}`;
    spokenTemperature.textContent = `${value} derajat ${unit === "F" ? "Fahrenheit" : "Celsius"}`;
    if (value === temperatureTarget) return;
    temperatureTarget = value;
    if (!state.playing || document.hidden) {
      finishRoll();
      return;
    }
    const from = shownTemperature ?? value - 5;
    digits.textContent = from;
    roll = { from, progress: 0 };
    scheduleFrame();
  }

  function conditionSnapshot() {
    return { type: state.type, preview: state.preview };
  }

  function playbackSnapshot() {
    return { playing: state.playing, speed: state.speed };
  }

  function publish(name, detail) {
    stage.dispatchEvent(new CustomEvent(name, { detail }));
    if (activeHook) customContent.dispatchEvent(new CustomEvent(name, { detail }));
  }

  function dispose() {
    const cleanup = disposeHook;
    disposeHook = undefined;
    try { cleanup?.(); }
    catch (error) { console.error("Pembersihan animasi kustom gagal.", error); }
    customContent.replaceChildren();
  }

  function mountCustomWeatherAnim(mount) {
    if (mount !== null && typeof mount !== "function") throw new TypeError("Gunakan fungsi pemasang animasi atau null.");
    dispose();
    const registration = mount && { mount };
    activeHook = registration;
    if (registration) {
      const controller = new AbortController();
      disposeHook = () => controller.abort();
      try {
        const cleanup = mount({
          container: customContent, ...conditionSnapshot(), ...playbackSnapshot(), signal: controller.signal,
        });
        disposeHook = () => {
          controller.abort();
          if (typeof cleanup === "function") cleanup();
        };
      } catch (error) {
        mountCustomWeatherAnim(null);
        throw error;
      }
    }
    canvas.hidden = Boolean(activeHook);
    customContent.hidden = !activeHook;
    updateLabel();
    paint();
    scheduleFrame();
    return () => { if (activeHook === registration && registration) mountCustomWeatherAnim(null); };
  }

  function updateLabel() {
    const visibleLabel = activeHook ? "Kustom" : names[state.type];
    label.textContent = visibleLabel;
    stage.setAttribute("aria-label", `Animasi cuaca: ${visibleLabel}`);
  }

  function setCondition(type, preview = false) {
    if (!Object.hasOwn(names, type)) return;
    if (!preview) state.automatic = type;
    if (state.type !== type) animationTime = 0;
    state.type = type;
    state.preview = preview;
    stage.dataset.weather = type;
    resetButton.hidden = !preview;
    for (const button of presets) button.setAttribute("aria-pressed", String(button.dataset.animation === type));
    updateLabel();
    paint();
    publish("weatheranimationchange", conditionSnapshot());
  }

  function updatePlayback() {
    document.body.dataset.motion = state.playing ? "on" : "off";
    document.body.style.setProperty("--motion-speed", state.speed);
    playButton.setAttribute("aria-pressed", String(state.playing));
    document.getElementById("motion-symbol").textContent = state.playing ? "▶" : "■";
    document.getElementById("motion-state").textContent = state.playing ? "ON" : "OFF";
    for (const button of speeds) button.setAttribute("aria-pressed", String(Number(button.dataset.speed) === state.speed));
    if (!state.playing) finishRoll();
    publish("weatherplaybackchange", playbackSnapshot());
    scheduleFrame();
  }

  function mountMarkup({ container, playing, speed, signal }) {
    const source = markup.value;
    const iframe = document.createElement("iframe");
    iframe.setAttribute("sandbox", "");
    iframe.title = "Pratinjau HTML atau SVG";
    iframe.tabIndex = -1;
    const render = (playback) => {
      const template = document.createElement("template");
      template.innerHTML = source;
      template.content.querySelectorAll("script, meta, base").forEach((element) => element.remove());
      if (!playback.playing) template.content.querySelectorAll("animate, animateTransform, animateMotion, set").forEach((element) => element.remove());
      iframe.srcdoc = `<!doctype html><html><head><meta charset="utf-8">
        <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:">
        <style>html,body{height:100%;margin:0}body{display:grid;place-items:center}svg,img{width:auto;height:auto;max-width:100%;max-height:100%}:root{--weather-speed:${playback.speed}}
        ${playback.playing ? "" : "*,*::before,*::after{animation:none!important;transition:none!important}"}</style>
        </head><body>${template.innerHTML}</body></html>`;
    };
    render({ playing, speed });
    container.append(iframe);
    container.addEventListener("weatherplaybackchange", (event) => render(event.detail), { signal });
  }

  new ResizeObserver(([entry]) => {
    ({ width, height } = entry.contentRect);
    pixelRatio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    paint();
  }).observe(stage);
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    scheduleFrame();
  }).observe(stage);
  document.addEventListener("visibilitychange", scheduleFrame);
  media.addEventListener("change", (event) => {
    if (event.matches) {
      state.playing = false;
      updatePlayback();
    }
  });
  for (const button of presets) button.addEventListener("click", () => setCondition(button.dataset.animation, true));
  for (const button of speeds) button.addEventListener("click", () => {
    state.speed = Number(button.dataset.speed);
    updatePlayback();
  });
  playButton.addEventListener("click", () => {
    state.playing = !state.playing;
    updatePlayback();
  });
  resetButton.addEventListener("click", () => {
    setCondition(state.automatic);
    presets.find((button) => button.dataset.animation === state.type).focus();
  });
  document.getElementById("open-animation-hook").addEventListener("click", () => dialog.showModal());
  document.getElementById("hook-form").addEventListener("submit", (event) => {
    event.preventDefault();
    if (!markup.value.trim()) {
      markup.setCustomValidity("Tempel kode HTML atau SVG.");
      markup.reportValidity();
      return;
    }
    mountCustomWeatherAnim(mountMarkup);
    dialog.close();
  });
  markup.addEventListener("input", () => markup.setCustomValidity(""));
  document.getElementById("clear-animation-hook").addEventListener("click", () => {
    mountCustomWeatherAnim(null);
    dialog.close();
  });
  window.mountCustomWeatherAnim = mountCustomWeatherAnim;
  window.CuacaAnimation = { setCondition, rollTemperature };
  setCondition(state.type);
  updatePlayback();
})();
