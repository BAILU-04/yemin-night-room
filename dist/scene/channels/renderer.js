// Original, silent portfolio tapes for the host's Canvas 2D channel interface.
// Modules live at scene/channels; portfolio images live at assets/.
const W = 1024, H = 768;
const MONO = '"Courier New", ui-monospace, monospace';
const SANS = '"Helvetica Neue", "PingFang SC", "Heiti SC", "Microsoft YaHei", "Noto Sans CJK SC", Arial, sans-serif';
const PAPER = '#eee8d7', INK = '#1d2422', DARK = '#172522';
const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const smooth = v => { v = clamp(v); return v * v * (3 - 2 * v); };
const modulo = (v, n) => ((v % n) + n) % n;

function reset(g) {
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  g.textBaseline = 'alphabetic';
  g.textAlign = 'left';
  g.lineWidth = 1;
  g.shadowBlur = 0;
  g.shadowOffsetX = 0;
  g.shadowOffsetY = 0;
  g.shadowColor = 'transparent';
  g.filter = 'none';
  g.setLineDash([]);
  if ('letterSpacing' in g) g.letterSpacing = '0px';
}

function text(g, value, x, y, size, color = PAPER, weight = 500, family = SANS) {
  g.font = `${weight} ${size}px ${family}`;
  g.fillStyle = color;
  g.fillText(value, x, y);
}

function fit(g, value, x, y, size, maxWidth, color = PAPER, weight = 700) {
  g.font = `${weight} ${size}px ${SANS}`;
  while (size > 22 && g.measureText(value).width > maxWidth) {
    size -= 1;
    g.font = `${weight} ${size}px ${SANS}`;
  }
  g.fillStyle = color;
  g.fillText(value, x, y);
}

// CJK and English share the same line-breaking path; no fixed-width glyph assumptions.
function paragraph(g, value, x, y, width, size = 25, maxLines = 2, color = PAPER) {
  g.font = `500 ${size}px ${SANS}`;
  g.fillStyle = color;
  let line = '', row = 0;
  for (const char of String(value)) {
    if (g.measureText(line + char).width > width && line) {
      g.fillText(line.trim(), x, y + row * size * 1.5);
      row += 1;
      if (row >= maxLines) return;
      line = char;
    } else line += char;
  }
  if (line && row < maxLines) g.fillText(line.trim(), x, y + row * size * 1.5);
}

function line(g, x1, y1, x2, y2, color, width = 1) {
  g.strokeStyle = color; g.lineWidth = width;
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
}

function assetURL(file) {
  const override = globalThis.__YEMIN_ASSET_BASE__;
  const base = override
    ? new URL(override, globalThis.location?.href || import.meta.url)
    : new URL('../../assets/', import.meta.url);
  return new URL(file.replace(/^assets\//, ''), base).href;
}

function makeImageCache(markDirty) {
  const images = new Map();
  let disposed = false;
  return {
    get(file) {
      if (images.has(file)) return images.get(file);
      const record = { image: null, ready: false, failed: false };
      images.set(file, record);
      if (typeof Image === 'undefined') { record.failed = true; return record; }
      const img = new Image();
      record.image = img;
      img.decoding = 'async';
      img.onload = () => { if (!disposed) { record.ready = img.naturalWidth > 0; markDirty(); } };
      img.onerror = () => { if (!disposed) { record.failed = true; markDirty(); } };
      img.src = assetURL(file);
      return record;
    },
    stop() {
      disposed = true;
      for (const record of images.values()) {
        if (record.image) record.image.onload = record.image.onerror = null;
        record.image = null;
      }
      images.clear();
    }
  };
}

function imagePanel(g, record, box, accent, drift = 0, opacity = 1) {
  if (opacity <= 0) return;
  const [x, y, w, h] = box;
  g.save();
  g.globalAlpha = opacity;
  g.fillStyle = '#0c1515'; g.fillRect(x, y, w, h);
  if (record.ready && record.image) {
    const img = record.image;
    // Preserve the full screenshot, including controls and user-provided borders.
    const scale = Math.min((w - 16) / img.naturalWidth, (h - 16) / img.naturalHeight);
    const iw = img.naturalWidth * scale, ih = img.naturalHeight * scale;
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';
    g.drawImage(img, x + (w - iw) / 2, y + (h - ih) / 2 + drift, iw, ih);
  } else {
    g.strokeStyle = `${accent}55`; g.lineWidth = 1;
    for (let px = x + 24; px < x + w; px += 40) line(g, px, y + 20, px, y + h - 20, `${accent}22`);
    for (let py = y + 20; py < y + h; py += 40) line(g, x + 24, py, x + w - 24, py, `${accent}22`);
    text(g, record.failed ? 'IMAGE UNAVAILABLE' : 'LOADING IMAGE', x + 32, y + h / 2, 23, accent, 600, MONO);
  }
  g.restore();
}

function frameCorners(g, box, accent) {
  const [x, y, w, h] = box;
  for (const [cx, cy, dx, dy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) {
    line(g, cx, cy, cx + 17 * dx, cy, accent, 2);
    line(g, cx, cy, cx, cy + 17 * dy, accent, 2);
  }
}

function texture(g) {
  // Static scanlines: no flashes, rapid flicker, or artificial tracking tears.
  g.fillStyle = 'rgba(0,0,0,.035)';
  for (let y = 2; y < H; y += 4) g.fillRect(0, y, W, 1);
  const v = g.createRadialGradient(W / 2, H / 2, 240, W / 2, H / 2, 630);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.15)');
  g.fillStyle = v; g.fillRect(0, 0, W, H);
}

function timecode(seconds) {
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
}

function drawTapeLabel(config) {
  return function drawLabel(g, width = 1024, height = 160) {
    g.save(); reset(g); g.scale(width / W, height / 160);
    g.fillStyle = PAPER; g.fillRect(0, 0, W, 160);
    g.fillStyle = config.accent; g.fillRect(0, 0, 112, 160);
    text(g, String(config.number || '00').padStart(2, '0'), 23, 104, 48, INK, 700, MONO);
    text(g, 'BAILU / PERSONAL ARCHIVE', 140, 35, 18, '#5a6159', 600, MONO);
    fit(g, config.label || config.title, 137, 111, 68, 718, INK, 800);
    line(g, 140, 134, 983, 134, '#aaa891');
    g.translate(974, 97); g.rotate(-Math.PI / 2);
    text(g, 'SIDE A', 0, 0, 20, '#5c6259', 700, MONO);
    g.restore();
  };
}

function paintProject(g, config, state) {
  const { elapsed, reduced, images, index, phase } = state;
  const slide = config.slides[index], count = config.slides.length;
  g.fillStyle = config.background || DARK; g.fillRect(0, 0, W, H);
  g.fillStyle = config.accent; g.fillRect(60, 49, 9, 9);
  text(g, `BAILU ARCHIVE / ${String(config.number).padStart(2, '0')}`, 84, 60, 18, config.accent, 600, MONO);
  g.textAlign = 'right'; text(g, config.category.toUpperCase(), 962, 60, 17, '#b9c9bf', 500, MONO); g.textAlign = 'left';
  fit(g, config.title.toUpperCase(), 59, 128, 59, 905, PAPER, 800);
  const box = [60, 159, 904, 431];
  const drift = reduced ? 0 : Math.sin(elapsed * .35) * 1.4;
  imagePanel(g, images.get(slide.file), box, config.accent, drift);
  // A gentle optical dissolve only when there are actual different images.
  if (count > 1 && !reduced && phase > config.slideDuration - .55) {
    const next = config.slides[(index + 1) % count];
    const record = images.get(next.file);
    if (record.ready) imagePanel(g, record, box, config.accent, 0, smooth((phase - config.slideDuration + .55) / .55));
  }
  frameCorners(g, box, config.accent);
  paragraph(g, config.description, 60, 636, 900, 27, 2, '#e4e5d8');
  line(g, 60, 702, 964, 702, '#687b6b');
  text(g, slide.caption || config.subtitle, 60, 733, 19, config.accent, 500);
  g.textAlign = 'right';
  text(g, count > 1 ? `${String(index + 1).padStart(2, '0')} / ${String(count).padStart(2, '0')}` : 'PERSONAL PROJECT', 964, 733, 18, '#b5bdb3', 500, MONO);
  g.textAlign = 'left';
  texture(g);
}

function paintIntro(g, config, state) {
  const { elapsed, reduced, images, index, phase } = state;
  const slide = config.slides[index];
  g.fillStyle = '#23232b'; g.fillRect(0, 0, W, H);
  text(g, 'BAILU / PERSONAL ARCHIVE', 60, 62, 19, config.accent, 600, MONO);
  g.textAlign = 'right'; text(g, 'SIDE A · HELLO', 964, 62, 18, '#c2c0ba', 500, MONO); g.textAlign = 'left';
  line(g, 60, 86, 964, 86, '#6d6774');
  text(g, 'BAILU', 56, 234, 94, PAPER, 800);
  text(g, 'CHAI JIALI', 61, 282, 26, config.accent, 600, MONO);
  text(g, '柴佳丽', 59, 354, 45, PAPER, 600);
  paragraph(g, '做工具，做界面，\n也做一点小游戏。'.replace('\n', ''), 61, 426, 331, 28, 3, '#d2d3c7');
  text(g, 'MACOS / WEB / GAMES', 61, 548, 18, config.accent, 500, MONO);
  const box = [439, 135, 525, 423];
  imagePanel(g, images.get(slide.file), box, config.accent, reduced ? 0 : Math.sin(elapsed * .32) * 1.2);
  if (!reduced && phase > config.slideDuration - .6) {
    const next = config.slides[(index + 1) % config.slides.length];
    const record = images.get(next.file);
    if (record.ready) imagePanel(g, record, box, config.accent, 0, smooth((phase - config.slideDuration + .6) / .6));
  }
  frameCorners(g, box, config.accent);
  fit(g, slide.caption, 439, 603, 26, 525, PAPER, 600);
  line(g, 60, 649, 964, 649, '#6d6774');
  text(g, '欢迎来到我的个人创作空间。', 61, 700, 29, PAPER, 500);
  text(g, 'TOOLS, INTERFACES & SMALL GAMES', 61, 736, 16, '#b9b7b7', 500, MONO);
  g.textAlign = 'right'; text(g, timecode(elapsed), 964, 735, 19, config.accent, 500, MONO); g.textAlign = 'left';
  texture(g);
}

export function createTape(options) {
  const config = { slideDuration: 8, accent: '#aacbb3', shell: '#273f38', number: 1, slides: [], ...options };
  const length = config.length || Math.max(24, config.slideDuration * config.slides.length);
  return {
    id: config.id,
    title: config.title,
    years: '',
    length,
    fill: false,
    ownsAudio: false,
    about: { summary: config.summary || config.description, body: config.body || [], links: config.links || [] },
    cassette: { shell: config.shell, drawLabel: drawTapeLabel(config) },
    mount({ canvas, ctx, width = W, height = H, audio = null }) {
      const g = ctx || canvas?.getContext('2d');
      if (!g) throw new Error('BAILU tape requires a Canvas 2D context');
      const cw = Number.isFinite(+width) && +width > 0 ? +width : W;
      const ch = Number.isFinite(+height) && +height > 0 ? +height : H;
      const sc = Math.min(cw / W, ch / H);
      const motion = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
      let elapsed = 0, paused = false, dead = false, dirty = true;
      let previousTime = null, lastReduced = motion?.matches || false;
      const images = makeImageCache(() => { dirty = true; });
      if (config.slides[0]) images.get(config.slides[0].file);
      const inst = {
        frame(tMs, dtMs) {
          if (dead) return;
          const reduced = motion?.matches || false;
          const fallback = previousTime === null ? 0 : Number(tMs) - previousTime;
          const dt = Number.isFinite(dtMs) ? dtMs : Number.isFinite(fallback) ? fallback : 16;
          previousTime = Number.isFinite(tMs) ? tMs : previousTime;
          if (!paused && !reduced) { elapsed = modulo(elapsed + clamp(dt, 0, 100) / 1000, length); dirty = true; }
          if (lastReduced !== reduced) { lastReduced = reduced; dirty = true; }
          if (!dirty) return;
          const index = Math.floor(elapsed / config.slideDuration) % config.slides.length;
          const phase = elapsed % config.slideDuration;
          // Load at most the current and next slide; a seven-image intro does not
          // decode every large screenshot while the room itself is starting.
          images.get(config.slides[index].file);
          if (!reduced && config.slides.length > 1) images.get(config.slides[(index + 1) % config.slides.length].file);
          g.save();
          try {
            reset(g); g.fillStyle = '#101614'; g.fillRect(0, 0, cw, ch);
            g.setTransform(sc, 0, 0, sc, (cw - W * sc) / 2, (ch - H * sc) / 2);
            const state = { elapsed, paused, reduced, index, phase, images };
            (config.intro ? paintIntro : paintProject)(g, config, state);
          } finally { g.restore(); }
          dirty = false;
        },
        input(event) {
          if (dead || !event) return;
          if (event.type === 'stop') paused = true;
          else if (event.type === 'play') { paused = false; previousTime = null; }
          else if (['next', 'prev', 'click'].includes(event.type)) {
            const direction = event.type === 'prev' ? -1 : 1;
            const index = Math.floor(elapsed / config.slideDuration);
            elapsed = modulo((index + direction) * config.slideDuration, config.slideDuration * config.slides.length);
          }
          dirty = true;
        },
        stop() { if (!dead) { dead = true; paused = true; images.stop(); } },
        get clock() { return elapsed; },
        get music() { return false; },
        setMusic() {}
      };
      return inst;
    }
  };
}
