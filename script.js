(() => {
  const DEFAULT_CONTENT = {
    eyebrow: "OUR NEW CHAPTER,",
    recipient: "WITH THE SAME COMMITMENT.",
    signature: "With Regards, Amicus Populo",
    salutation: "Unveiling Our New Office",
    message: [
      "Happy to inform you that we are moving to a new space to serve you better.",
      "🗓️ December 28, 2026\n📍 Find us at:\nOffice No. 308, Third Floor\nGridco Building 1, C-Ring Road\nAl Muntazah, Zone 24\nDoha, Qatar",
      "We look forward continuing to be your trusted legal partner.",
    ].join("\n\n"),
    petals: true,
    sound: true,
  };

  // DOM Elements
  const app = document.getElementById("app");
  const openBtn = document.getElementById("open-btn");
  const waxSealBtn = document.getElementById("wax-seal-btn");
  const letterOverlay = document.getElementById("letter-overlay");
  const letterScrim = document.getElementById("letter-scrim");
  const letterScroll = document.getElementById("letter-scroll");

  // Display Elements
  const displayEyebrow = document.getElementById("display-eyebrow");
  const displayRecipient = document.getElementById("display-recipient");
  const displaySigIntro = document.getElementById("display-signature-intro");
  const previewEyebrow = document.getElementById("preview-eyebrow");
  const previewSalutation = document.getElementById("preview-salutation");
  const previewExcerpt = document.getElementById("preview-excerpt");
  const letterMeta = document.getElementById("letter-meta");
  const letterSalutation = document.getElementById("letter-salutation");
  const letterBody = document.getElementById("letter-body");
  const letterClosingLabel = document.getElementById("letter-closing-label");
  const letterClosingSign = document.getElementById("letter-closing-sign");

  // State
  let content = loadContentFromUrlOrDefault();
  let isAnimating = false;
  let timers = [];

  // Particle Canvas (floating rose petals & wax seal sparkle burst)
  const canvas = document.getElementById("fx-canvas");
  const ctx = canvas.getContext("2d");
  let petals = [];
  let sparkles = [];
  let canvasW = 0;
  let canvasH = 0;
  let rafId = null;

  function loadContentFromUrlOrDefault() {
    const params = new URLSearchParams(window.location.search);
    const merged = { ...DEFAULT_CONTENT };
    if (params.has("eyebrow")) merged.eyebrow = params.get("eyebrow").slice(0, 32) || DEFAULT_CONTENT.eyebrow;
    if (params.has("to")) merged.recipient = params.get("to").slice(0, 32) || DEFAULT_CONTENT.recipient;
    if (params.has("from")) merged.signature = params.get("from").slice(0, 48) || DEFAULT_CONTENT.signature;
    if (params.has("greeting")) merged.salutation = params.get("greeting").slice(0, 48) || DEFAULT_CONTENT.salutation;
    if (params.has("msg")) merged.message = params.get("msg").slice(0, 1800) || DEFAULT_CONTENT.message;
    return merged;
  }

  function splitSignature(sig) {
    const clean = (sig || "").trim();
    const commaIdx = clean.indexOf(",");
    if (commaIdx > -1) {
      return {
        label: clean.slice(0, commaIdx + 1).trim(),
        name: clean.slice(commaIdx + 1).trim() || clean,
      };
    }
    return {
      label: "",
      name: clean || "Amicus Populo",
    };
  }

  function renderContent() {
    document.title = `${content.eyebrow} ${content.recipient}`;
    displayEyebrow.textContent = content.eyebrow;
    displayRecipient.textContent = content.recipient;
    displaySigIntro.textContent = content.signature;
    previewEyebrow.textContent = `${content.eyebrow} ${content.recipient}`.toUpperCase();
    previewSalutation.textContent = content.salutation;
    if (previewExcerpt) {
      const firstPara = content.message.split(/\n{2,}/).map((p) => p.trim()).find(Boolean) || "";
      previewExcerpt.textContent = firstPara;
    }
    letterMeta.textContent = `${content.eyebrow} ${content.recipient}`.toUpperCase();
    letterSalutation.textContent = content.salutation;

    // Render message paragraphs safely
    letterBody.innerHTML = "";
    const paragraphs = content.message
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);
    if (paragraphs.length === 0) {
      const p = document.createElement("p");
      p.textContent = "";
      letterBody.appendChild(p);
    } else {
      paragraphs.forEach((text) => {
        const p = document.createElement("p");
        p.textContent = text;
        if (text.includes("\n")) {
          p.className = "letter-details";
        }
        letterBody.appendChild(p);
      });
    }

    const sigParts = splitSignature(content.signature);
    letterClosingLabel.textContent = sigParts.label;
    letterClosingLabel.hidden = !sigParts.label;
    letterClosingSign.textContent = sigParts.name;
  }

  function clearTimers() {
    timers.forEach((id) => clearTimeout(id));
    timers = [];
  }

  function schedule(fn, delay) {
    const id = setTimeout(fn, delay);
    timers.push(id);
  }

  // Gentle Web Audio synthesis (zero external assets required)
  let audioCtx = null;
  function getAudioContext() {
    if (!content.sound) return null;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playPaperRustle() {
    const ac = getAudioContext();
    if (!ac) return;
    const now = ac.currentTime;
    const dur = 0.42;
    const bufferSize = Math.floor(ac.sampleRate * dur);
    const buffer = ac.createBuffer(1, bufferSize, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.sin((i / bufferSize) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * 0.25;
    }

    const src = ac.createBufferSource();
    src.buffer = buffer;

    const filter = ac.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1400, now);
    filter.frequency.exponentialRampToValueAtTime(2400, now + dur);
    filter.Q.value = 1.1;

    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.08, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    src.start(now);
  }

  function playWarmChime() {
    const ac = getAudioContext();
    if (!ac) return;
    const now = ac.currentTime;
    // Soft romantic major 9th arpeggio notes (F4, A4, C5, E5)
    const freqs = [349.23, 440.0, 523.25, 659.25];
    freqs.forEach((f, idx) => {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = "sine";
      const t = now + idx * 0.095;
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.032 - idx * 0.004, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.55);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(t);
      osc.stop(t + 1.6);
    });
  }

  // Trigger sparkle glint burst at the wax seal coordinates
  function emitSealSparkles() {
    const shellRect = app.getBoundingClientRect();
    const sealRect = waxSealBtn.getBoundingClientRect();
    const cx = sealRect.left - shellRect.left + sealRect.width / 2;
    const cy = sealRect.top - shellRect.top + sealRect.height / 2;

    const count = 26;
    const palette = ["#f2d39c", "#d98d8b", "#fff5e4", "#a93d4a", "#e4c28f"];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.3;
      const speed = 1.4 + Math.random() * 3.1;
      sparkles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.8,
        r: 1.4 + Math.random() * 2.8,
        life: 1,
        decay: 0.016 + Math.random() * 0.016,
        color: palette[Math.floor(Math.random() * palette.length)],
        type: Math.random() > 0.45 ? "dot" : "diamond",
      });
    }
    ensureFxLoop();
  }

  // Envelope Open Choreography (exact timing synced to 3D flap 90deg crossing)
  function openEnvelope() {
    if (isAnimating || app.dataset.state === "open") return;
    isAnimating = true;
    clearTimers();
    app.dataset.state = "opening";

    // Stage 1: Break wax seal with press -> pop lift & sparkles
    app.classList.add("is-breaking");
    emitSealSparkles();
    playPaperRustle();

    // Stage 2: Hinge top flap upward (780ms cubic-bezier(0.42, 0, 0.22, 1))
    schedule(() => {
      app.classList.add("is-flap-open");
    }, 300);

    // Swap flap z-index behind letter RIGHT as flap crosses 90deg edge-on (exact Bezier solve: 285ms into 780ms)
    schedule(() => {
      app.classList.add("is-flap-behind");
    }, 585);

    // Stage 3: Slide the cotton letter sheet straight up out of the pocket
    schedule(() => {
      app.classList.add("is-extracting");
      playWarmChime();
    }, 860);

    // Stage 4: Let the viewer admire the lifted card for a beat, then unfold seamlessly forward
    schedule(() => {
      app.dataset.state = "open";
      letterOverlay.setAttribute("aria-hidden", "false");
      letterScroll.scrollTop = 0;
      isAnimating = false;
    }, 1740);
  }

  // Envelope Close Reverse Choreography
  function closeEnvelope(onDone) {
    if (isAnimating || app.dataset.state === "closed") {
      if (onDone) onDone();
      return;
    }
    isAnimating = true;
    clearTimers();
    letterOverlay.setAttribute("aria-hidden", "true");
    app.dataset.state = "closing";

    // Slide letter straight back into envelope pocket
    schedule(() => {
      app.classList.remove("is-extracting");
    }, 260);

    // Fold top flap shut (780ms)
    schedule(() => {
      app.classList.remove("is-flap-open");
    }, 760);

    // Restore flap z-index above pocket RIGHT as it crosses 90deg edge-on (exact Bezier solve: 285ms into 780ms)
    schedule(() => {
      app.classList.remove("is-flap-behind");
    }, 1045);

    // Settle wax seal smoothly back onto the center tip and fade framing text in
    schedule(() => {
      app.classList.remove("is-breaking");
      app.classList.add("is-resealing");
    }, 1480);

    schedule(() => {
      app.classList.remove("is-resealing");
      app.dataset.state = "closed";
      isAnimating = false;
      if (onDone) onDone();
    }, 1920);
  }

  // Canvas Setup & Animation Loop
  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = app.getBoundingClientRect();
    canvasW = rect.width;
    canvasH = rect.height;
    canvas.width = Math.max(1, Math.floor(canvasW * dpr));
    canvas.height = Math.max(1, Math.floor(canvasH * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initPetals() {
    petals = [];
    const count = canvasW >= 768 ? 18 : 11;
    for (let i = 0; i < count; i++) {
      petals.push({
        x: Math.random() * canvasW,
        y: Math.random() * canvasH,
        size: 3.5 + Math.random() * 5.2,
        vx: -0.22 + Math.random() * 0.44,
        vy: 0.25 + Math.random() * 0.42,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.015,
        swayPhase: Math.random() * Math.PI * 2,
        opacity: 0.26 + Math.random() * 0.34,
        tint: Math.random() > 0.35 ? "rgba(232, 198, 194," : "rgba(255, 248, 240,",
      });
    }
  }

  function drawFx() {
    ctx.clearRect(0, 0, canvasW, canvasH);

    // Subtle floating rose petals & warm motes
    if (content.petals) {
      for (const p of petals) {
        p.swayPhase += 0.012;
        p.x += p.vx + Math.sin(p.swayPhase) * 0.25;
        p.y += p.vy;
        p.rot += p.vrot;

        if (p.y > canvasH + 16) {
          p.y = -14;
          p.x = Math.random() * canvasW;
        }
        if (p.x < -16) p.x = canvasW + 14;
        if (p.x > canvasW + 16) p.x = -14;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = `${p.tint}${p.opacity})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.58, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Burst sparkles from wax seal
    for (let i = sparkles.length - 1; i >= 0; i--) {
      const s = sparkles[i];
      s.x += s.vx;
      s.y += s.vy;
      s.vx *= 0.96;
      s.vy = s.vy * 0.96 + 0.045;
      s.life -= s.decay;

      if (s.life <= 0) {
        sparkles.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = Math.max(0, s.life);
      ctx.fillStyle = s.color;
      ctx.translate(s.x, s.y);
      if (s.type === "diamond") {
        ctx.rotate(Math.PI / 4);
        const r = s.r * 1.15;
        ctx.fillRect(-r / 2, -r / 2, r, r);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, s.r * 0.7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if (content.petals || sparkles.length > 0) {
      rafId = requestAnimationFrame(drawFx);
    } else {
      rafId = null;
    }
  }

  function ensureFxLoop() {
    if (!rafId) {
      rafId = requestAnimationFrame(drawFx);
    }
  }

  // Event Listeners
  openBtn.addEventListener("click", openEnvelope);
  waxSealBtn.addEventListener("click", openEnvelope);
  letterScrim.addEventListener("click", () => closeEnvelope());

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && app.dataset.state === "open") {
      closeEnvelope();
    }
  });

  window.addEventListener("resize", () => {
    const prevWide = canvasW >= 768;
    resizeCanvas();
    if ((canvasW >= 768) !== prevWide) {
      initPetals();
    }
  });

  // Init
  renderContent();
  resizeCanvas();
  initPetals();
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    ensureFxLoop();
  }
})();
