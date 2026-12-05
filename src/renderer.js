// =========================================================================
// 2. EASING, COLOR & IMAGE FRAMING UTILITIES
// =========================================================================
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const subT = (tVal, a, b) => clamp01((tVal - a) / Math.max(0.001, b - a));
const easeOutCubic = (x) => 1 - Math.pow(1 - clamp01(x), 3);
const easeOutBack = (x) => {
  const c1 = 1.70158, c3 = c1 + 1, v = clamp01(x);
  return 1 + c3 * Math.pow(v - 1, 3) + c1 * Math.pow(v - 1, 2);
};

function getFontSans() {
  return state.lang === 'ja'
    ? '"Hiragino Kaku Gothic ProN", "Hiragino Sans", "Yu Gothic", "Noto Sans JP", "Meiryo", sans-serif'
    : '"PingFang TC", "Noto Sans TC", "Microsoft JhengHei", -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif';
}
const FONT_MONO = 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const n = parseInt(clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  return { h: h * 360, s: s * 100, l: l * 100 };
}

function hslStr(h, s, l, a = 1) {
  const hh = ((h % 360) + 360) % 360;
  const ss = Math.max(0, Math.min(100, s));
  const ll = Math.max(0, Math.min(100, l));
  return a < 1 ? `hsla(${hh.toFixed(0)}, ${ss.toFixed(0)}%, ${ll.toFixed(0)}%, ${a})`
               : `hsl(${hh.toFixed(0)}, ${ss.toFixed(0)}%, ${ll.toFixed(0)}%)`;
}

function getPalette(hex, theme) {
  const { r, g, b } = hexToRgb(hex);
  const hsl = rgbToHsl(r, g, b);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  const onPrimary = lum > 0.62 ? '#111114' : '#FFFFFF';

  if (theme === 'editorial') {
    return {
      bg: '#F7F4EE', bgAlt: '#EFEAE0', surface: '#FFFFFF',
      ink: '#17161B', muted: '#5D5A63', primary: hex,
      accent: hslStr(hsl.h + 38, Math.min(92, hsl.s + 5), Math.max(42, Math.min(58, hsl.l))),
      accent2: hslStr(hsl.h - 42, Math.min(88, hsl.s), 52),
      softTint: hslStr(hsl.h, Math.min(75, hsl.s), 92),
      onPrimary, isLight: true
    };
  }
  if (theme === 'y2k') {
    return {
      bg: '#090B12', bgAlt: hslStr(hsl.h, 35, 11), surface: 'rgba(255,255,255,0.09)',
      ink: '#FFFFFF', muted: 'rgba(255,255,255,0.74)', primary: hex,
      accent: hslStr(hsl.h + 150, 95, 64), accent2: hslStr(hsl.h + 55, 95, 65),
      softTint: hslStr(hsl.h, 80, 62, 0.25), onPrimary, isLight: false
    };
  }
  return {
    bg: '#101014', bgAlt: hslStr(hsl.h, Math.min(60, hsl.s), 14), surface: 'rgba(255,255,255,0.08)',
    ink: '#FFFFFF', muted: 'rgba(255,255,255,0.78)', primary: hex,
    accent: hslStr(hsl.h + 135, 92, 62), accent2: hslStr(hsl.h + 45, 96, 62),
    softTint: hslStr(hsl.h, 85, 55, 0.22), onPrimary, isLight: false
  };
}

const grainCanvas = document.createElement('canvas');
grainCanvas.width = 180;
grainCanvas.height = 180;
(function buildGrain() {
  const gctx = grainCanvas.getContext('2d');
  const imgData = gctx.createImageData(180, 180);
  for (let i = 0; i < imgData.data.length; i += 4) {
    const v = Math.random() * 255;
    imgData.data[i] = v; imgData.data[i + 1] = v; imgData.data[i + 2] = v; imgData.data[i + 3] = 22;
  }
  gctx.putImageData(imgData, 0, 0);
})();

function drawStar4(ctx, cx, cy, size) {
  ctx.beginPath();
  ctx.moveTo(cx, cy - size);
  ctx.quadraticCurveTo(cx, cy, cx + size, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy + size);
  ctx.quadraticCurveTo(cx, cy, cx - size, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy - size);
  ctx.closePath();
  ctx.fill();
}

function buildDemoArt(type, hex) {
  const c = document.createElement('canvas');
  c.width = 900; c.height = 1100;
  const ctx = c.getContext('2d');
  const { r, g, b } = hexToRgb(hex);
  const hsl = rgbToHsl(r, g, b);

  if (type === 'photo') {
    const bg = ctx.createLinearGradient(0, 0, 0, 1100);
    bg.addColorStop(0, '#070812');
    bg.addColorStop(0.42, hslStr(hsl.h, 55, 18));
    bg.addColorStop(1, '#05050A');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 900, 1100);

    for (let i = 0; i < 5; i++) {
      const sx = 120 + i * 165;
      const beam = ctx.createLinearGradient(sx, 0, 450 + (i - 2) * 140, 620);
      beam.addColorStop(0, hslStr(hsl.h + (i % 2 ? 25 : 0), 95, 72, 0.45));
      beam.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(sx - 18, 0); ctx.lineTo(sx + 18, 0);
      ctx.lineTo(450 + (i - 2) * 190 + 130, 650);
      ctx.lineTo(450 + (i - 2) * 190 - 130, 650);
      ctx.closePath(); ctx.fill();
    }

    const stageGlow = ctx.createRadialGradient(450, 480, 20, 450, 480, 340);
    stageGlow.addColorStop(0, 'rgba(255,255,255,0.92)');
    stageGlow.addColorStop(0.3, hslStr(hsl.h, 95, 65, 0.65));
    stageGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = stageGlow; ctx.fillRect(0, 150, 900, 650);

    for (let i = 0; i < 420; i++) {
      const px = Math.random() * 900;
      const py = 540 + Math.pow(Math.random(), 0.78) * 560;
      const depth = (py - 540) / 560;
      const rad = 2.5 + depth * 11;
      const glow = ctx.createRadialGradient(px, py, 0, px, py, rad * 2.4);
      glow.addColorStop(0, '#FFFFFF');
      glow.addColorStop(0.35, hslStr(hsl.h + (Math.random() - 0.5) * 32, 95, 66, 0.85));
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(px, py, rad * 2.4, 0, Math.PI * 2); ctx.fill();
    }

    ctx.save();
    ctx.translate(650, 890); ctx.rotate(-0.18);
    ctx.fillStyle = '#14141A'; ctx.fillRect(-16, 40, 32, 230);
    const orb = ctx.createRadialGradient(0, 0, 5, 0, 0, 82);
    orb.addColorStop(0, '#FFFFFF'); orb.addColorStop(0.45, hex); orb.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = orb; ctx.beginPath(); ctx.arc(0, 0, 82, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  } else if (type === 'topOshi') {
    const bg = ctx.createLinearGradient(0, 0, 900, 1100);
    bg.addColorStop(0, hslStr(hsl.h, 72, 24));
    bg.addColorStop(0.55, hslStr(hsl.h + 24, 62, 14));
    bg.addColorStop(1, '#09090D');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 900, 1100);

    const halo = ctx.createRadialGradient(450, 420, 60, 450, 420, 360);
    halo.addColorStop(0, hslStr(hsl.h, 95, 75, 0.85));
    halo.addColorStop(0.5, hslStr(hsl.h + 30, 90, 55, 0.35));
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo; ctx.fillRect(0, 0, 900, 1100);

    ctx.fillStyle = '#121218';
    ctx.beginPath(); ctx.arc(450, 390, 118, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(210, 1100);
    ctx.quadraticCurveTo(250, 570, 450, 555);
    ctx.quadraticCurveTo(650, 570, 690, 1100);
    ctx.closePath(); ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    [[210, 240, 26], [710, 280, 34], [660, 620, 20], [230, 670, 18]].forEach(([x, y, s]) => drawStar4(ctx, x, y, s));
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.font = `700 26px ${getFontSans()}`;
    ctx.textAlign = 'center';
    ctx.fillText(t('cDemoTop'), 450, 1020);
  } else {
    const bg = ctx.createLinearGradient(0, 0, 900, 1100);
    bg.addColorStop(0, hslStr(hsl.h + 155, 78, 32));
    bg.addColorStop(1, '#111118');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 900, 1100);

    ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 4;
    for (let r0 = 120; r0 <= 420; r0 += 75) {
      ctx.beginPath(); ctx.arc(450, 470, r0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = '#15151E';
    ctx.beginPath(); ctx.arc(450, 410, 108, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(230, 1100);
    ctx.quadraticCurveTo(270, 590, 450, 575);
    ctx.quadraticCurveTo(630, 590, 670, 1100);
    ctx.closePath(); ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    [[220, 250, 30], [720, 310, 24]].forEach(([x, y, s]) => drawStar4(ctx, x, y, s));
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.font = `700 26px ${getFontSans()}`;
    ctx.textAlign = 'center';
    ctx.fillText(t('cDemoNew'), 450, 1020);
  }
  return c;
}

function refreshDemoImages() {
  state.demoImages.photo = buildDemoArt('photo', state.color);
  state.demoImages.topOshi = buildDemoArt('topOshi', state.color);
  state.demoImages.newOshi = buildDemoArt('newOshi', state.color);
}

function roundRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function getImageSize(img) {
  return {
    iw: img ? (img.naturalWidth || img.width || 1) : 1,
    ih: img ? (img.naturalHeight || img.height || 1) : 1
  };
}

function describePhotoAspect(img, key, meta) {
  if (!img) return '';
  const { iw, ih } = getImageSize(img);
  const r = iw / ih;
  const oNames = t('orientNames');
  let orient = oNames.sq;
  if (r >= 1.18) orient = oNames.land;
  else if (r <= 0.88) orient = oNames.port;
  const ratioText = r >= 1 ? `${r.toFixed(1)}:1` : `1:${(1 / r).toFixed(1)}`;
  if (key === 'photo') {
    const pd = t('orientPhotoDesc');
    if (meta?.fit === 'contain') return `${orient} (${ratioText}) · ${pd.contain}`;
    if (r >= 1.18) return `${orient} (${ratioText}) · ${pd.land}`;
    if (r <= 0.88) return `${orient} (${ratioText}) · ${pd.port}`;
    return `${orient} (${ratioText}) · ${pd.sq}`;
  }
  return `${orient} (${ratioText}) · ${t('orientPortraitDesc')(Math.round((meta?.zoom || 1) * 100))}`;
}

function getPhotoAdaptiveLayout(img, meta) {
  const { iw, ih } = getImageSize(img);
  const aspect = iw / ih;
  if (meta && meta.fit === 'contain') {
    return {
      kind: 'contain',
      outer: { x: 76, y: 455, w: 928, h: 1130 },
      imgBox: { x: 102, y: 482, w: 876, h: 860 },
      metaY: 1408, captionY: 1466, captionLines: 2
    };
  }
  if (aspect >= 1.18) {
    const imgW = 876;
    const imgH = Math.round(Math.max(490, Math.min(640, imgW / aspect)));
    const outerY = 465;
    const outerH = 1120;
    const imgY = outerY + 82;
    return {
      kind: 'landscape',
      outer: { x: 76, y: outerY, w: 928, h: outerH },
      imgBox: { x: 102, y: imgY, w: imgW, h: imgH },
      metaY: imgY + imgH + 86, captionY: imgY + imgH + 150, captionLines: 3
    };
  }
  if (aspect >= 0.88) {
    return {
      kind: 'square',
      outer: { x: 84, y: 458, w: 912, h: 1127 },
      imgBox: { x: 112, y: 486, w: 856, h: 840 },
      metaY: 1396, captionY: 1456, captionLines: 2
    };
  }
  return {
    kind: 'portrait',
    outer: { x: 96, y: 448, w: 888, h: 1137 },
    imgBox: { x: 122, y: 474, w: 836, h: 886 },
    metaY: 1424, captionY: 1482, captionLines: 2
  };
}

function drawFramedImage(ctx, img, x, y, w, h, radius = 0, meta = null, animZoom = 1, forceCover = false) {
  if (!img) return;
  const m = meta || { fx: 0.5, fy: 0.5, zoom: 1, fit: 'cover' };
  const { iw, ih } = getImageSize(img);
  const useContain = !forceCover && m.fit === 'contain';

  ctx.save();
  if (radius > 0) { roundRectPath(ctx, x, y, w, h, radius); ctx.clip(); }
  else { ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); }

  if (useContain) {
    const bgScale = Math.max(w / iw, h / ih) * 1.14;
    const bw = iw * bgScale, bh = ih * bgScale;
    ctx.save();
    try { ctx.filter = 'blur(26px)'; } catch (_) {}
    ctx.drawImage(img, x + (w - bw) / 2, y + (h - bh) / 2, bw, bh);
    ctx.restore();

    ctx.fillStyle = 'rgba(10, 10, 16, 0.36)';
    ctx.fillRect(x, y, w, h);

    const pad = Math.min(w, h) * 0.04;
    const cScale = Math.min((w - pad * 2) / iw, (h - pad * 2) / ih) * animZoom;
    const dw = iw * cScale, dh = ih * cScale;
    const dx = x + (w - dw) / 2, dy = y + (h - dh) / 2;

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
    roundRectPath(ctx, dx, dy, dw, dh, Math.min(18, radius));
    ctx.fillStyle = '#000'; ctx.fill();
    ctx.restore();

    ctx.save();
    roundRectPath(ctx, dx, dy, dw, dh, Math.min(18, radius));
    ctx.clip();
    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.restore();
  } else {
    const userZoom = Math.max(1, Number(m.zoom) || 1);
    const scale = Math.max(w / iw, h / ih) * userZoom * animZoom;
    const dw = iw * scale, dh = ih * scale;
    let dx = x + w / 2 - clamp01(m.fx ?? 0.5) * dw;
    let dy = y + h / 2 - clamp01(m.fy ?? 0.5) * dh;
    dx = Math.min(x, Math.max(x + w - dw, dx));
    dy = Math.min(y, Math.max(y + h - dh, dy));
    ctx.drawImage(img, dx, dy, dw, dh);
  }
  ctx.restore();
}

function wrapLines(ctx, text, maxWidth, maxLines = 10) {
  const paragraphs = String(text || '').split('\n');
  const lines = [];
  for (const para of paragraphs) {
    if (!para.trim()) { lines.push(''); continue; }
    let current = '';
    for (const ch of para) {
      const test = current + ch;
      if (ctx.measureText(test).width > maxWidth && current.length > 0) {
        lines.push(current); current = ch;
        if (lines.length >= maxLines) break;
      } else current = test;
    }
    if (current && lines.length < maxLines) lines.push(current);
    if (lines.length >= maxLines) break;
  }
  return lines;
}

function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 8, align = 'left') {
  const lines = wrapLines(ctx, text, maxWidth, maxLines);
  ctx.textAlign = align;
  lines.forEach((line, i) => ctx.fillText(line, x, y + i * lineHeight));
  return y + lines.length * lineHeight;
}

function drawPill(ctx, text, x, y, bgColor, textColor, fontSize = 30, align = 'left') {
  ctx.save();
  ctx.font = `800 ${fontSize}px ${getFontSans()}`;
  const padX = 28, h = fontSize + 28;
  const w = ctx.measureText(text).width + padX * 2;
  const rx = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  roundRectPath(ctx, rx, y, w, h, h / 2);
  ctx.fillStyle = bgColor; ctx.fill();
  ctx.fillStyle = textColor;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, rx + w / 2, y + h / 2 + 1);
  ctx.restore();
  return { w, h };
}

function computePersona() {
  const P = t('personas');
  if (!state.personaAuto && state.personaCustom.trim()) {
    return { title: state.personaCustom.trim(), desc: P.customDesc };
  }
  const tr = Number(state.trips) || 0;
  const sh = Number(state.shows) || 0;
  const hasNew = state.enabled.newOshi && state.newOshiName.trim().length > 0;
  if (tr >= 5) return { title: P.traveler[0], desc: P.traveler[1] };
  if (sh >= 10) return { title: P.allShows[0], desc: P.allShows[1] };
  if (hasNew && tr >= 2) return { title: P.ddTravel[0], desc: P.ddTravel[1] };
  if (hasNew) return { title: P.dd[0], desc: P.dd[1] };
  return { title: P.loyal[0], desc: P.loyal[1] };
}

// =========================================================================
// 3. ANIMATED 1080x1920 SLIDE RENDERER
// =========================================================================
function drawSlideBackdrop(ctx, pal, variant, tVal, livePhase = 0) {
  const W = 1080, H = 1920;
  const FONT = getFontSans();
  ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
  const drift = Math.sin(livePhase * 0.9) * 28;

  if (state.theme === 'pop') {
    ctx.save();
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, pal.bgAlt); grad.addColorStop(1, pal.bg);
    ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);

    const shifts = [
      { c: pal.primary, y1: 260, y2: 1480, w: 340, op: 0.92 },
      { c: pal.accent,  y1: 1220, y2: 360, w: 220, op: 0.82 },
      { c: pal.accent2, y1: 1680, y2: 1120, w: 170, op: 0.78 }
    ];
    shifts.forEach((sh, i) => {
      const offset = ((variant * 170 + i * 110) % 420) - 210 + drift * (i % 2 ? 1 : -1);
      ctx.save();
      ctx.globalAlpha = sh.op * (0.5 + 0.5 * easeOutCubic(subT(tVal, 0, 0.4)));
      ctx.strokeStyle = sh.c; ctx.lineWidth = sh.w; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-180, sh.y1 + offset);
      ctx.bezierCurveTo(320, sh.y1 - 320 + offset, 760, sh.y2 + 300 - offset, W + 200, sh.y2 - offset);
      ctx.stroke();
      ctx.restore();
    });

    const scrim = ctx.createLinearGradient(0, 0, 0, H);
    scrim.addColorStop(0, 'rgba(10,10,14,0.68)');
    scrim.addColorStop(0.5, 'rgba(10,10,14,0.48)');
    scrim.addColorStop(1, 'rgba(10,10,14,0.74)');
    ctx.fillStyle = scrim; ctx.fillRect(0, 0, W, H);
    ctx.restore();
  } else if (state.theme === 'y2k') {
    ctx.save();
    const orbs = [
      { x: 180 + (variant * 95) % 400 + drift, y: 340, r: 540, c: pal.primary },
      { x: 900 - (variant * 80) % 360 - drift, y: 1260, r: 560, c: pal.accent },
      { x: 520, y: 1720, r: 420, c: pal.accent2 }
    ];
    orbs.forEach(o => {
      const g = ctx.createRadialGradient(o.x, o.y, 10, o.x, o.y, o.r);
      g.addColorStop(0, o.c); g.addColorStop(1, 'rgba(9,11,18,0)');
      ctx.globalAlpha = 0.48; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    });
    ctx.globalAlpha = 0.22; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(540, 960, 620, 260, -0.35 + variant * 0.2 + drift * 0.001, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 0.7; ctx.fillStyle = '#FFFFFF';
    drawStar4(ctx, 920, 320, 26); drawStar4(ctx, 140, 1520, 20);
    ctx.restore();
  } else {
    ctx.save();
    const g1 = ctx.createRadialGradient(920, 280 + drift, 30, 920, 280, 680);
    g1.addColorStop(0, pal.softTint); g1.addColorStop(1, 'rgba(247,244,238,0)');
    ctx.fillStyle = g1; ctx.fillRect(0, 0, W, H);
    const g2 = ctx.createRadialGradient(140, 1620 - drift, 20, 140, 1620, 580);
    g2.addColorStop(0, pal.softTint); g2.addColorStop(1, 'rgba(247,244,238,0)');
    ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(23,22,27,0.14)'; ctx.lineWidth = 2;
    roundRectPath(ctx, 52, 225, W - 104, H - 465, 28); ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  ctx.globalAlpha = pal.isLight ? 0.35 : 0.45;
  ctx.fillStyle = ctx.createPattern(grainCanvas, 'repeat');
  ctx.fillRect(0, 0, W, H);
  ctx.restore();

  ctx.save();
  ctx.font = `700 26px ${FONT_MONO}`;
  ctx.fillStyle = pal.muted; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillText(`OSHI WRAP UP ${state.year}`, 92, 1665);
  ctx.textAlign = 'right'; ctx.font = `700 26px ${FONT}`;
  ctx.fillText(`${state.userName || 'MY OSHI YEAR'}`, W - 92, 1665);
  ctx.restore();
}

function renderSlide(ctx, slideId, tVal = 1, livePhase = 0) {
  const W = 1080;
  const FONT = getFontSans();
  const pal = getPalette(state.color, state.theme);
  const slideIdx = SLIDE_DEFS.findIndex(s => s.id === slideId);

  drawSlideBackdrop(ctx, pal, slideIdx, tVal, livePhase);
  ctx.textBaseline = 'alphabetic';

  // ---------- SLIDE 1: COVER ----------
  if (slideId === 'cover') {
    const p1 = easeOutCubic(subT(tVal, 0.0, 0.38));
    const p2 = easeOutCubic(subT(tVal, 0.22, 0.62));
    const p3 = easeOutCubic(subT(tVal, 0.48, 0.92));

    ctx.save();
    ctx.globalAlpha = p1; ctx.translate(0, (1 - p1) * 48);
    drawPill(ctx, `${state.year} EDITION`, 92, 275, pal.primary, pal.onPrimary, 32);
    ctx.fillStyle = pal.ink; ctx.textAlign = 'left';
    ctx.font = `900 132px ${FONT}`; ctx.fillText('推し活', 88, 525);
    ctx.font = `900 144px ${FONT}`; ctx.fillStyle = pal.primary; ctx.fillText('WRAP UP', 88, 675);
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = p2;
    ctx.fillStyle = pal.isLight ? pal.ink : pal.accent2;
    ctx.fillRect(92, 728, 220 * p2, 12);
    ctx.translate(0, (1 - p2) * 32);
    ctx.fillStyle = pal.ink; ctx.font = `800 54px ${FONT}`;
    ctx.fillText(t('cCoverTitle')(state.userName), 92, 835);
    ctx.fillStyle = pal.muted; ctx.font = `600 40px ${FONT}`;
    drawWrappedText(ctx, state.coverSubtitle, 92, 920, 896, 62, 4);
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = p3; ctx.translate(0, (1 - p3) * 44);
    roundRectPath(ctx, 92, 1210, 896, 260, 34);
    ctx.fillStyle = pal.isLight ? pal.surface : 'rgba(255,255,255,0.11)'; ctx.fill();
    if (pal.isLight) { ctx.strokeStyle = 'rgba(23,22,27,0.12)'; ctx.lineWidth = 2; ctx.stroke(); }

    const unitTrip = t('cTravelUnit');
    const unitShow = state.lang === 'ja' ? '公演' : '場';
    const stats = [
      { label: t('cCoverStat1'), val: `${Math.round((Number(state.trips) || 0) * p3)} ${unitTrip}` },
      { label: t('cCoverStat2'), val: `${Math.round((Number(state.shows) || 0) * p3)} ${unitShow}` },
      { label: t('cCoverStat3'), val: state.wordOfYear || (state.lang === 'ja' ? '最高' : '圓夢') }
    ];
    stats.forEach((st, i) => {
      const cx = 92 + (896 / 3) * (i + 0.5);
      ctx.textAlign = 'center';
      ctx.fillStyle = pal.muted; ctx.font = `700 26px ${FONT}`;
      ctx.fillText(st.label, cx, 1300);
      ctx.fillStyle = i === 0 ? pal.primary : pal.ink;
      ctx.font = `900 54px ${FONT}`;
      ctx.fillText(st.val, cx, 1395);
    });
    ctx.textAlign = 'center'; ctx.fillStyle = pal.muted; ctx.font = `700 30px ${FONT}`;
    ctx.fillText(t('cCoverSwipe'), W / 2, 1565);
    ctx.restore();
  }

  // ---------- SLIDE 2: 遠征＆現場 RECORD ----------
  else if (slideId === 'travel') {
    const pHero = easeOutCubic(subT(tVal, 0.0, 0.45));
    const pCount = easeOutCubic(subT(tVal, 0.05, 0.58));

    ctx.save();
    ctx.globalAlpha = pHero; ctx.translate(0, (1 - pHero) * 36);
    drawPill(ctx, t('cTravelPill'), 92, 265, pal.primary, pal.onPrimary, 30);
    ctx.fillStyle = pal.muted; ctx.font = `700 40px ${FONT}`; ctx.textAlign = 'left';
    ctx.fillText(t('cTravelLead'), 92, 410);

    const targetTrips = Number(state.trips) || 0;
    const shownTrips = tVal < 0.99 ? Math.round(targetTrips * pCount) : targetTrips;
    ctx.fillStyle = pal.ink; ctx.font = `900 230px ${FONT}`;
    const numStr = String(shownTrips);
    ctx.fillText(numStr, 86, 635);
    const numW = ctx.measureText(numStr).width;
    ctx.fillStyle = pal.primary; ctx.font = `900 84px ${FONT}`;
    ctx.fillText(t('cTravelUnit'), 86 + numW + 20, 622);

    ctx.fillStyle = pal.muted; ctx.font = `700 35px ${FONT}`;
    ctx.fillText(t('cTravelSub')(state.shows), 92, 710);
    ctx.fillStyle = pal.ink; ctx.font = `800 38px ${FONT}`;
    ctx.fillText(t('cTravelTopTitle'), 92, 825);
    ctx.restore();

    const validCities = (state.cities || [])
      .filter(c => c.name && c.name.trim())
      .sort((a, b) => (Number(b.count) || 0) - (Number(a.count) || 0))
      .slice(0, 5);

    const maxCount = Math.max(1, ...validCities.map(c => Number(c.count) || 1));
    const startY = 875, rowH = 136;

    validCities.forEach((city, idx) => {
      const rp = easeOutCubic(subT(tVal, 0.28 + idx * 0.1, 0.65 + idx * 0.08));
      const y = startY + idx * rowH, isFirst = idx === 0, cardH = 112;

      ctx.save();
      ctx.globalAlpha = rp; ctx.translate((1 - rp) * -65, 0);

      roundRectPath(ctx, 92, y, 896, cardH, 26);
      ctx.fillStyle = isFirst ? pal.primary : (pal.isLight ? pal.surface : 'rgba(255,255,255,0.10)');
      ctx.fill();
      if (!isFirst && pal.isLight) { ctx.strokeStyle = 'rgba(23,22,27,0.1)'; ctx.lineWidth = 2; ctx.stroke(); }
      if (!isFirst) {
        const ratio = Math.max(0.18, (Number(city.count) || 1) / maxCount) * rp;
        roundRectPath(ctx, 92, y, 896 * ratio, cardH, 26);
        ctx.fillStyle = pal.isLight ? pal.softTint : 'rgba(255,255,255,0.08)'; ctx.fill();
      }

      ctx.fillStyle = isFirst ? pal.onPrimary : pal.primary;
      ctx.font = `900 44px ${FONT_MONO}`; ctx.textAlign = 'left';
      ctx.fillText(`#${idx + 1}`, 128, y + 72);

      ctx.fillStyle = isFirst ? pal.onPrimary : pal.ink;
      ctx.font = `800 40px ${FONT}`;
      ctx.fillText(city.name.slice(0, 18), 232, y + 72);

      ctx.textAlign = 'right'; ctx.font = `900 40px ${FONT}`;
      ctx.fillText(`${city.count} ${t('cTravelUnit')}`, 948, y + 72);
      ctx.restore();
    });

    if (validCities.length === 0) {
      ctx.fillStyle = pal.muted; ctx.font = `700 36px ${FONT}`; ctx.textAlign = 'left';
      ctx.fillText(t('cTravelEmpty'), 92, 940);
    }
  }

  // ---------- SLIDE 3: TOP OSHI ----------
  else if (slideId === 'topOshi') {
    const pTop = easeOutCubic(subT(tVal, 0.0, 0.35));
    const pImg = easeOutCubic(subT(tVal, 0.12, 0.62));
    const pBadge = easeOutBack(subT(tVal, 0.38, 0.72));
    const pText = easeOutCubic(subT(tVal, 0.45, 0.92));

    ctx.save();
    ctx.globalAlpha = pTop;
    drawPill(ctx, t('cTopPill'), 92, 265, pal.primary, pal.onPrimary, 30);
    ctx.fillStyle = pal.muted; ctx.font = `700 38px ${FONT}`; ctx.textAlign = 'left';
    ctx.fillText(t('cTopLead'), 92, 395);
    ctx.restore();

    const photo = state.images.topOshi || state.demoImages.topOshi;
    ctx.save();
    ctx.globalAlpha = pImg; ctx.translate(0, (1 - pImg) * 40);
    roundRectPath(ctx, 118, 456, 860, 680, 42);
    ctx.fillStyle = pal.primary; ctx.fill();
    drawFramedImage(ctx, photo, 92, 430, 860, 680, 42, state.imageMeta.topOshi, 1 + (1 - pImg) * 0.08);
    ctx.restore();

    if (pBadge > 0.02) {
      ctx.save();
      ctx.translate(220, 492); ctx.scale(pBadge, pBadge); ctx.translate(-220, -492);
      drawPill(ctx, t('cTopBadge'), 124, 464, pal.isLight ? '#17161B' : '#FFFFFF', pal.isLight ? '#FFFFFF' : '#111114', 30);
      ctx.restore();
    }

    ctx.save();
    ctx.globalAlpha = pText; ctx.translate(0, (1 - pText) * 34);
    ctx.fillStyle = pal.ink; ctx.font = `900 84px ${FONT}`; ctx.textAlign = 'left';
    ctx.fillText((state.topOshiName || t('cTopFallback')).slice(0, 16), 92, 1235);
    if (state.topOshiGroup) {
      ctx.fillStyle = pal.primary; ctx.font = `800 34px ${FONT}`;
      ctx.fillText(state.topOshiGroup, 92, 1292);
    }
    if (state.topOshiMeta) {
      drawPill(ctx, state.topOshiMeta, 92, 1320, pal.isLight ? pal.softTint : 'rgba(255,255,255,0.14)', pal.ink, 28);
    }
    ctx.fillStyle = pal.muted; ctx.font = `600 36px ${FONT}`;
    drawWrappedText(ctx, `「${state.topOshiQuote}」`, 92, 1445, 896, 54, 3);
    ctx.restore();
  }

  // ---------- SLIDE 4: NEW DISCOVERY ----------
  else if (slideId === 'newOshi') {
    const pTop = easeOutCubic(subT(tVal, 0.0, 0.35));
    const pCard = easeOutBack(subT(tVal, 0.16, 0.68));
    const pBox = easeOutCubic(subT(tVal, 0.48, 0.92));

    ctx.save();
    ctx.globalAlpha = pTop;
    drawPill(ctx, t('cNewPill'), 92, 265, pal.accent, '#111114', 30);
    ctx.fillStyle = pal.ink; ctx.font = `900 84px ${FONT}`; ctx.textAlign = 'left';
    ctx.fillText(t('cNewTitle'), 92, 442);
    ctx.restore();

    const photo = state.images.newOshi || state.demoImages.newOshi;
    ctx.save();
    ctx.globalAlpha = clamp01(pCard);
    ctx.translate(W / 2, 815 + (1 - pCard) * 70);
    ctx.rotate(-0.028 - (1 - pCard) * 0.08);
    const sc = 0.88 + 0.12 * pCard;
    ctx.scale(sc, sc);
    roundRectPath(ctx, -370, -310, 740, 640, 32);
    ctx.fillStyle = '#FFFFFF';
    ctx.shadowColor = 'rgba(0,0,0,0.32)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18;
    ctx.fill(); ctx.shadowBlur = 0;

    drawFramedImage(ctx, photo, -342, -282, 684, 510, 20, state.imageMeta.newOshi, 1);
    ctx.fillStyle = '#17161B'; ctx.font = `900 44px ${FONT}`; ctx.textAlign = 'left';
    ctx.fillText((state.newOshiName || 'NEW OSHI').slice(0, 16), -332, 288);
    ctx.fillStyle = pal.primary; ctx.font = `800 28px ${FONT_MONO}`; ctx.textAlign = 'right';
    ctx.fillText('NEW!', 332, 286);
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = pBox; ctx.translate(0, (1 - pBox) * 42);
    roundRectPath(ctx, 92, 1205, 896, 340, 32);
    ctx.fillStyle = pal.isLight ? pal.surface : 'rgba(255,255,255,0.10)'; ctx.fill();
    if (pal.isLight) { ctx.strokeStyle = 'rgba(23,22,27,0.12)'; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.fillStyle = pal.primary; ctx.font = `800 32px ${FONT}`; ctx.textAlign = 'left';
    ctx.fillText(t('cNewReasonHdr')(state.newOshiGroup), 136, 1278);
    ctx.fillStyle = pal.ink; ctx.font = `600 35px ${FONT}`;
    drawWrappedText(ctx, state.newOshiReason, 136, 1346, 808, 56, 4);
    ctx.restore();
  }

  // ---------- SLIDE 5: HEARTBEAT QUOTE / SONG ----------
  else if (slideId === 'highlight') {
    const pTop = easeOutCubic(subT(tVal, 0.0, 0.38));
    const pBody = easeOutCubic(subT(tVal, 0.25, 0.8));
    const bigHead = { fansa: 'HEARTBEAT\nMOMENT', song: 'ON REPEAT\nALL YEAR', quote: 'WORDS TO\nREMEMBER' };
    const pills = t('cHighPills');

    ctx.save();
    ctx.globalAlpha = pTop; ctx.translate(0, (1 - pTop) * 32);
    drawPill(ctx, pills[state.highlightType] || pills.fansa, 92, 265, pal.primary, pal.onPrimary, 30);
    ctx.fillStyle = pal.ink; ctx.font = `900 94px ${FONT}`; ctx.textAlign = 'left';
    drawWrappedText(ctx, bigHead[state.highlightType] || bigHead.fansa, 92, 445, 900, 108, 2);
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = pBody; ctx.translate(0, (1 - pBody) * 50);
    roundRectPath(ctx, 92, 645, 896, 875, 42);
    ctx.fillStyle = pal.isLight ? pal.surface : 'rgba(255,255,255,0.10)'; ctx.fill();
    if (pal.isLight) { ctx.strokeStyle = 'rgba(23,22,27,0.12)'; ctx.lineWidth = 2; ctx.stroke(); }

    ctx.fillStyle = pal.primary; ctx.font = `900 180px Georgia, serif`; ctx.fillText('“', 132, 820);
    ctx.fillStyle = pal.primary; ctx.font = `800 38px ${FONT}`; ctx.fillText(state.highlightTitle, 142, 875);
    ctx.fillStyle = pal.ink; ctx.font = `700 46px ${FONT}`;
    drawWrappedText(ctx, state.highlightQuote, 142, 970, 796, 74, 6);

    ctx.strokeStyle = pal.isLight ? 'rgba(23,22,27,0.14)' : 'rgba(255,255,255,0.18)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(142, 1415); ctx.lineTo(938, 1415); ctx.stroke();
    ctx.fillStyle = pal.muted; ctx.font = `700 30px ${FONT_MONO}`;
    ctx.fillText(state.highlightSub, 142, 1475);
    ctx.restore();
  }

  // ---------- SLIDE 6: PHOTO OF THE YEAR ----------
  else if (slideId === 'photo') {
    const pTop = easeOutCubic(subT(tVal, 0.0, 0.35));
    const pFrame = easeOutCubic(subT(tVal, 0.14, 0.7));

    ctx.save();
    ctx.globalAlpha = pTop;
    drawPill(ctx, '05 // PHOTO OF THE YEAR', 92, 265, pal.primary, pal.onPrimary, 30);
    ctx.fillStyle = pal.ink; ctx.font = `900 64px ${FONT}`; ctx.textAlign = 'left';
    ctx.fillText(t('cPhotoTitle'), 92, 412);
    ctx.restore();

    const photo = state.images.photo || state.demoImages.photo;
    const meta = state.imageMeta.photo;
    const lay = getPhotoAdaptiveLayout(photo, meta);

    ctx.save();
    ctx.globalAlpha = pFrame; ctx.translate(0, (1 - pFrame) * 44);
    roundRectPath(ctx, lay.outer.x, lay.outer.y, lay.outer.w, lay.outer.h, 38);
    ctx.fillStyle = pal.isLight ? '#FFFFFF' : 'rgba(255,255,255,0.12)';
    ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 45; ctx.fill(); ctx.shadowBlur = 0;

    if (lay.kind === 'landscape') {
      ctx.fillStyle = pal.isLight ? 'rgba(23,22,27,0.12)' : 'rgba(255,255,255,0.16)';
      for (let sx = lay.outer.x + 34; sx < lay.outer.x + lay.outer.w - 40; sx += 56) {
        roundRectPath(ctx, sx, lay.outer.y + 28, 28, 16, 4); ctx.fill();
      }
      ctx.fillStyle = pal.primary; ctx.font = `800 22px ${FONT_MONO}`; ctx.textAlign = 'right';
      ctx.fillText('WIDE // 35MM', lay.outer.x + lay.outer.w - 30, lay.outer.y + 46);
    }

    drawFramedImage(ctx, photo, lay.imgBox.x, lay.imgBox.y, lay.imgBox.w, lay.imgBox.h, 24, meta, 1 + (1 - pFrame) * 0.06);

    const textLeft = lay.imgBox.x + 6, textRight = lay.imgBox.x + lay.imgBox.w - 6;
    ctx.fillStyle = pal.isLight ? '#17161B' : '#FFFFFF';
    ctx.font = `800 32px ${FONT_MONO}`; ctx.textAlign = 'left';
    ctx.fillText(state.photoPlace || 'LIVE VENUE', textLeft, lay.metaY);
    ctx.fillStyle = pal.primary; ctx.textAlign = 'right';
    ctx.fillText(state.photoDate || `${state.year}`, textRight, lay.metaY);

    ctx.fillStyle = pal.isLight ? '#4B4852' : 'rgba(255,255,255,0.84)';
    ctx.font = `600 34px ${FONT}`; ctx.textAlign = 'left';
    drawWrappedText(ctx, state.photoCaption, textLeft, lay.captionY, lay.imgBox.w - 12, 50, lay.captionLines);
    ctx.restore();
  }

  // ---------- SLIDE 7: OSHI PERSONA ----------
  else if (slideId === 'persona') {
    const persona = computePersona();
    const pOrb = easeOutBack(subT(tVal, 0.08, 0.6));
    const pMid = easeOutCubic(subT(tVal, 0.35, 0.78));
    const pBot = easeOutCubic(subT(tVal, 0.55, 0.95));

    drawPill(ctx, t('cPersonaPill')(state.year), 92, 265, pal.primary, pal.onPrimary, 30);

    const cx = W / 2, cy = 620;
    ctx.save();
    ctx.translate(cx, cy);
    const sc = Math.max(0.01, pOrb);
    ctx.scale(sc, sc); ctx.translate(-cx, -cy);
    const aura = ctx.createRadialGradient(cx, cy, 45, cx, cy, 260);
    aura.addColorStop(0, pal.primary); aura.addColorStop(0.55, pal.accent); aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = pal.isLight ? 0.45 : 0.78;
    ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(cx, cy, 260, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;

    ctx.beginPath(); ctx.arc(cx, cy, 148, 0, Math.PI * 2);
    ctx.fillStyle = pal.isLight ? '#17161B' : '#FFFFFF'; ctx.fill();
    ctx.fillStyle = pal.isLight ? '#FFFFFF' : '#111114';
    ctx.font = `900 88px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(state.wordOfYear ? state.wordOfYear.slice(0, 2) : '推', cx, cy + 4);
    ctx.textBaseline = 'alphabetic';
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = pMid; ctx.translate(0, (1 - pMid) * 32);
    ctx.fillStyle = pal.muted; ctx.font = `700 36px ${FONT}`; ctx.textAlign = 'center';
    ctx.fillText(t('cPersonaLead'), cx, 875);
    ctx.fillStyle = pal.ink; ctx.font = `900 ${persona.title.length > 9 ? 64 : 78}px ${FONT}`;
    ctx.fillText(persona.title, cx, 975);
    ctx.fillStyle = pal.muted; ctx.font = `600 36px ${FONT}`;
    drawWrappedText(ctx, persona.desc, cx, 1055, 840, 56, 3, 'center');
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = pBot; ctx.translate(0, (1 - pBot) * 44);
    roundRectPath(ctx, 92, 1295, 896, 250, 32);
    ctx.fillStyle = pal.primary; ctx.fill();
    ctx.textAlign = 'left';
    ctx.fillStyle = pal.onPrimary; ctx.font = `800 32px ${FONT}`;
    ctx.fillText(t('cBuddiesLead'), 136, 1365);
    ctx.font = `900 46px ${FONT_MONO}`;
    drawWrappedText(ctx, state.buddies || '@oshi_friend', 136, 1440, 808, 58, 2);
    ctx.restore();
  }

  // ---------- SLIDE 8: SUMMARY CARD ----------
  else if (slideId === 'summary') {
    const persona = computePersona();
    const pTop = easeOutCubic(subT(tVal, 0.0, 0.35));
    const pCard = easeOutCubic(subT(tVal, 0.14, 0.72));
    const pInfo = easeOutCubic(subT(tVal, 0.42, 0.92));

    ctx.save();
    ctx.globalAlpha = pTop; ctx.textAlign = 'left';
    ctx.fillStyle = pal.primary; ctx.font = `900 36px ${FONT_MONO}`;
    ctx.fillText(`${state.year} OSHI WRAP UP // SUMMARY`, 92, 295);
    ctx.fillStyle = pal.ink; ctx.font = `900 64px ${FONT}`;
    ctx.fillText(t('cSummaryTitle')(state.userName), 92, 378);
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = pCard; ctx.translate(0, (1 - pCard) * 50);
    roundRectPath(ctx, 84, 420, 912, 1165, 40);
    ctx.fillStyle = pal.isLight ? '#FFFFFF' : 'rgba(18,18,24,0.82)'; ctx.fill();
    ctx.strokeStyle = pal.isLight ? 'rgba(23,22,27,0.14)' : 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 3; ctx.stroke();

    const mainPhoto = state.images.photo || state.demoImages.photo;
    const oshiPhoto = state.images.topOshi || state.demoImages.topOshi;
    const usePhotoBanner = state.enabled.photo;

    // Top Full-Width Hero Banner (836 x 404 — ideal for landscape & adaptive contain photos!)
    if (usePhotoBanner) {
      drawFramedImage(ctx, mainPhoto, 122, 456, 836, 404, 28, state.imageMeta.photo, 1);
      drawPill(ctx, 'PHOTO OF THE YEAR', 142, 476, 'rgba(0,0,0,0.68)', '#FFFFFF', 22);
    } else {
      drawFramedImage(ctx, oshiPhoto, 122, 456, 836, 404, 28, state.imageMeta.topOshi, 1);
      drawPill(ctx, t('cTopBadge'), 142, 476, pal.primary, pal.onPrimary, 22);
    }

    ctx.globalAlpha = pCard * pInfo;

    // Featured Row: 1:1 Circular Oshi Avatar + 今年最愛 Name
    const avX = 122, avY = 894, avSize = 132;
    ctx.save();
    ctx.beginPath();
    ctx.arc(avX + avSize / 2, avY + avSize / 2, avSize / 2 + 5, 0, Math.PI * 2);
    ctx.fillStyle = pal.primary;
    ctx.fill();
    ctx.restore();
    drawFramedImage(ctx, oshiPhoto, avX, avY, avSize, avSize, avSize / 2, state.imageMeta.topOshi, 1, true);

    ctx.textAlign = 'left';
    ctx.fillStyle = pal.primary; ctx.font = `800 26px ${FONT}`;
    ctx.fillText(t('cTopBadge'), 280, 932);
    ctx.fillStyle = pal.ink; ctx.font = `900 48px ${FONT}`;
    ctx.fillText((state.topOshiName || '—').slice(0, 14), 280, 990);
    if (state.topOshiGroup || state.topOshiMeta) {
      ctx.fillStyle = pal.muted; ctx.font = `600 26px ${FONT}`;
      ctx.fillText((state.topOshiGroup || state.topOshiMeta).slice(0, 26), 280, 1028);
    }

    // Divider 1
    ctx.strokeStyle = pal.isLight ? 'rgba(23,22,27,0.12)' : 'rgba(255,255,255,0.15)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(124, 1060); ctx.lineTo(956, 1060); ctx.stroke();

    // 2-Column Details Grid
    const yInfo = 1110;
    ctx.textAlign = 'left';
    ctx.fillStyle = pal.muted; ctx.font = `700 25px ${FONT}`; ctx.fillText(t('cSumNewOshi'), 124, yInfo);
    ctx.fillStyle = pal.primary; ctx.font = `900 38px ${FONT}`;
    ctx.fillText(state.enabled.newOshi ? (state.newOshiName || '—').slice(0, 14) : t('cSumNoNew'), 124, yInfo + 52);

    ctx.fillStyle = pal.muted; ctx.font = `700 25px ${FONT}`; ctx.fillText(t('cSumTrips'), 124, yInfo + 124);
    ctx.fillStyle = pal.ink; ctx.font = `900 38px ${FONT}`;
    ctx.fillText(t('cSumTripsVal')(state.trips, state.shows), 124, yInfo + 176);

    ctx.fillStyle = pal.muted; ctx.font = `700 25px ${FONT}`; ctx.fillText(t('cSumPlaces'), 556, yInfo);
    const top3 = (state.cities || [])
      .filter(c => c.name && c.name.trim())
      .sort((a, b) => (Number(b.count) || 0) - (Number(a.count) || 0))
      .slice(0, 3);
    ctx.fillStyle = pal.ink; ctx.font = `800 31px ${FONT}`;
    top3.forEach((c, i) => ctx.fillText(`${i + 1}. ${c.name.slice(0, 12)} (${c.count})`, 556, yInfo + 52 + i * 48));

    // Divider 2
    ctx.strokeStyle = pal.isLight ? 'rgba(23,22,27,0.12)' : 'rgba(255,255,255,0.15)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(124, 1320); ctx.lineTo(956, 1320); ctx.stroke();

    // Persona & Word of Year
    ctx.fillStyle = pal.muted; ctx.font = `700 25px ${FONT}`; ctx.fillText(t('cSumPersona'), 124, 1368);
    ctx.fillStyle = pal.primary; ctx.font = `900 ${persona.title.length > 9 ? 36 : 42}px ${FONT}`;
    ctx.fillText(persona.title, 124, 1422);

    roundRectPath(ctx, 730, 1344, 226, 94, 22);
    ctx.fillStyle = pal.primary; ctx.fill();
    ctx.fillStyle = pal.onPrimary; ctx.textAlign = 'center'; ctx.font = `900 44px ${FONT}`;
    ctx.fillText(state.wordOfYear || (state.lang === 'ja' ? '最高' : '圓夢'), 843, 1408);

    // Next Year Wish Footer Bar
    roundRectPath(ctx, 124, 1460, 832, 92, 22);
    ctx.fillStyle = pal.isLight ? pal.softTint : 'rgba(255,255,255,0.08)'; ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = pal.ink; ctx.font = `700 29px ${FONT}`;
    ctx.fillText(t('cSumWish')(state.nextYearWish).slice(0, 30), 154, 1516);
    ctx.restore();
  }
}
