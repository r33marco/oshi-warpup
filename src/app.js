// =========================================================================
// 4. STAGE 1: INTERVIEW FORM & PHOTO CROPPER
// =========================================================================
function escapeAttr(str) {
  return String(str).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function fieldHtml(questionLabel, key, placeholder = '', type = 'text', maxLen = 0) {
  const raw = String(state[key] ?? '');
  const val = escapeAttr(raw);
  const maxAttr = maxLen > 0 ? `maxlength="${maxLen}"` : '';
  const counterHtml = maxLen > 0
    ? `<span data-counter-for="${key}" class="text-xs font-mono tabular-nums shrink-0 ${raw.length >= maxLen ? 'text-[var(--warning)] font-bold' : 'text-[var(--muted-foreground)]'}">${raw.length} / ${maxLen}</span>`
    : '';
  const headerHtml = `
    <div class="flex items-center justify-between gap-2">
      <span class="text-xs font-semibold text-[var(--foreground)]/85">${questionLabel}</span>
      ${counterHtml}
    </div>`;
  if (type === 'textarea') {
    return `
      <label class="block space-y-1.5">
        ${headerHtml}
        <textarea data-key="${key}" ${maxAttr} placeholder="${escapeAttr(placeholder)}" class="input-field">${val}</textarea>
      </label>`;
  }
  return `
    <label class="block space-y-1.5">
      ${headerHtml}
      <input type="${type}" data-key="${key}" ${maxAttr} value="${val}" placeholder="${escapeAttr(placeholder)}" class="input-field" />
    </label>`;
}

function createPhotoUploader(imageKey, promptText) {
  const hasImg = !!state.images[imageKey];
  const activeImg = state.images[imageKey] || state.demoImages[imageKey];
  const meta = state.imageMeta[imageKey];
  const div = document.createElement('div');
  div.className = 'p-3.5 rounded-2xl border border-dashed border-[var(--border)] bg-[var(--background)]/85 space-y-3';
  div.innerHTML = `
    <div class="flex items-center gap-3.5 min-w-0">
      <canvas width="112" height="112" class="uploader-thumb w-14 h-14 rounded-xl border border-[var(--border)] shrink-0 bg-black cursor-pointer"></canvas>
      <div class="text-xs min-w-0 flex-1 space-y-1">
        <div class="font-bold text-[var(--foreground)] leading-snug">${promptText}</div>
        <div class="text-[var(--muted-foreground)] leading-relaxed">
          ${hasImg ? describePhotoAspect(activeImg, imageKey, meta) : t('photoHintDemo')}
        </div>
      </div>
    </div>
    <div class="flex items-center gap-2">
      <button type="button" class="btn-adjust-img flex-1 py-2 px-3 rounded-xl border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--accent)] text-xs font-semibold text-center cursor-pointer transition">
        ${t('btnAdjust')}
      </button>
      <label class="flex-1 py-2 px-3 rounded-xl step-btn-primary text-xs font-bold text-center cursor-pointer hover:opacity-90 transition">
        ${hasImg ? t('btnChangePhoto') : t('btnPickPhoto')}
        <input type="file" accept="image/*" class="hidden" />
      </label>
      ${hasImg ? '<button type="button" class="btn-clear-img px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--card)] text-xs hover:bg-[var(--accent)] cursor-pointer shrink-0">✕</button>' : ''}
    </div>
  `;

  const thumbCanvas = div.querySelector('.uploader-thumb');
  if (thumbCanvas && activeImg) {
    drawFramedImage(thumbCanvas.getContext('2d'), activeImg, 0, 0, 112, 112, 0, meta, 1);
    thumbCanvas.onclick = () => openCropModal(imageKey);
  }
  div.querySelector('.btn-adjust-img').onclick = () => openCropModal(imageKey);

  div.querySelector('input[type="file"]').onchange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        state.images[imageKey] = img;
        state.imageMeta[imageKey] = imageKey === 'photo'
          ? { fx: 0.5, fy: 0.5, zoom: 1, fit: 'auto' }
          : { fx: 0.5, fy: 0.28, zoom: 1, fit: 'cover' };
        renderAllFormSections();
        openCropModal(imageKey);
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };
  const clearBtn = div.querySelector('.btn-clear-img');
  if (clearBtn) {
    clearBtn.onclick = () => {
      state.images[imageKey] = null;
      state.imageMeta[imageKey] = imageKey === 'photo'
        ? { fx: 0.5, fy: 0.5, zoom: 1, fit: 'auto' }
        : { fx: 0.5, fy: 0.28, zoom: 1, fit: 'cover' };
      renderAllFormSections();
    };
  }
  return div;
}

// --- Interactive Cropper Modal ---
const cropModal = document.getElementById('cropModal');
const cropMainCanvas = document.getElementById('cropMainCanvas');
const cropMainCtx = cropMainCanvas.getContext('2d');
const cropSummaryCanvas = document.getElementById('cropSummaryCanvas');
const cropSummaryCtx = cropSummaryCanvas.getContext('2d');
const cropZoomSlider = document.getElementById('cropZoomSlider');
const cropZoomReadout = document.getElementById('cropZoomReadout');

let cropTargetKey = null, cropDraft = null, cropDragging = false, cropLastPt = null;

function getCropFrameDimensions(key, img, meta) {
  if (key === 'photo') {
    const lay = getPhotoAdaptiveLayout(img, meta);
    const ratio = lay.imgBox.w / lay.imgBox.h;
    if (ratio >= 1) return { w: 560, h: Math.round(560 / ratio) };
    return { w: Math.round(440 * ratio), h: 440 };
  }
  if (key === 'newOshi') return { w: 540, h: 403 };
  return { w: 540, h: 427 };
}

function clampDraftFocal(img, cw, ch, meta) {
  const { iw, ih } = getImageSize(img);
  const scale = Math.max(cw / iw, ch / ih) * Math.max(1, meta.zoom || 1);
  const dw = iw * scale, dh = ih * scale;
  const minFx = dw > cw ? cw / (2 * dw) : 0.5;
  const minFy = dh > ch ? ch / (2 * dh) : 0.5;
  meta.fx = Math.max(minFx, Math.min(1 - minFx, meta.fx));
  meta.fy = Math.max(minFy, Math.min(1 - minFy, meta.fy));
  return { dw, dh };
}

function renderCropModalPreviews() {
  if (!cropTargetKey || !cropDraft) return;
  const img = state.images[cropTargetKey] || state.demoImages[cropTargetKey];
  const dims = getCropFrameDimensions(cropTargetKey, img, cropDraft);
  if (cropMainCanvas.width !== dims.w || cropMainCanvas.height !== dims.h) {
    cropMainCanvas.width = dims.w; cropMainCanvas.height = dims.h;
  }

  const isContain = cropTargetKey === 'photo' && cropDraft.fit === 'contain';
  if (!isContain) clampDraftFocal(img, dims.w, dims.h, cropDraft);

  cropMainCtx.clearRect(0, 0, dims.w, dims.h);
  drawFramedImage(cropMainCtx, img, 0, 0, dims.w, dims.h, 0, cropDraft, 1);

  if (!isContain) {
    cropMainCtx.save();
    cropMainCtx.strokeStyle = cropDragging ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.22)';
    cropMainCtx.lineWidth = 1.5;
    for (let i = 1; i <= 2; i++) {
      cropMainCtx.beginPath(); cropMainCtx.moveTo((dims.w / 3) * i, 0); cropMainCtx.lineTo((dims.w / 3) * i, dims.h); cropMainCtx.stroke();
      cropMainCtx.beginPath(); cropMainCtx.moveTo(0, (dims.h / 3) * i); cropMainCtx.lineTo(dims.w, (dims.h / 3) * i); cropMainCtx.stroke();
    }
    cropMainCtx.restore();
  }

  document.getElementById('cropOrientationBadge').textContent = describePhotoAspect(img, cropTargetKey, cropDraft);
  cropZoomSlider.value = cropDraft.zoom;
  cropZoomReadout.textContent = `${Number(cropDraft.zoom).toFixed(1)}×`;
  document.getElementById('cropZoomControls').classList.toggle('opacity-45', isContain);
  document.getElementById('cropZoomControls').classList.toggle('pointer-events-none', isContain);
  document.getElementById('cropDragHint').textContent = isContain ? t('dragHintContain') : t('dragHintCover');

  document.querySelectorAll('.crop-fit-btn').forEach(btn => {
    const active = btn.dataset.fitMode === cropDraft.fit;
    btn.style.borderColor = active ? 'var(--primary)' : 'var(--border)';
    btn.style.background = active ? 'var(--primary)' : 'var(--background)';
    btn.style.color = active ? 'var(--primary-foreground)' : 'var(--foreground)';
  });

  const syncBox = document.getElementById('cropSummarySyncBox');
  if (cropTargetKey === 'topOshi' || cropTargetKey === 'photo') {
    syncBox.classList.remove('hidden');
    const isOshi = cropTargetKey === 'topOshi';
    const sw = isOshi ? 160 : 224;
    const sh = isOshi ? 160 : 126;
    cropSummaryCanvas.width = sw; cropSummaryCanvas.height = sh;
    cropSummaryCanvas.style.width = isOshi ? '64px' : '108px';
    cropSummaryCanvas.style.height = isOshi ? '64px' : '61px';
    cropSummaryCanvas.style.borderRadius = isOshi ? '9999px' : '10px';
    cropSummaryCtx.clearRect(0, 0, sw, sh);
    drawFramedImage(cropSummaryCtx, img, 0, 0, sw, sh, 0, cropDraft, 1, isOshi);
  } else syncBox.classList.add('hidden');
}

function openCropModal(key) {
  cropTargetKey = key;
  cropDraft = { ...state.imageMeta[key] };
  document.getElementById('cropModalTitle').textContent = t('cropTitles')[key];
  document.getElementById('cropFitModeWrap').classList.toggle('hidden', key !== 'photo');
  document.querySelector('[data-fit-mode="auto"]').textContent = t('fitAuto');
  document.querySelector('[data-fit-mode="contain"]').textContent = t('fitContain');
  document.getElementById('lblCropZoom').textContent = t('lblZoom');
  document.getElementById('btnFocusTop').textContent = t('btnFocusTop');
  document.getElementById('btnFocusCenter').textContent = t('btnFocusCenter');
  document.getElementById('btnFocusReset').textContent = t('btnFocusReset');
  document.getElementById('lblSummarySyncTitle').textContent = t('lblSyncTitle');
  document.getElementById('lblSummarySyncDesc').textContent = t('lblSyncDesc');
  document.getElementById('btnCropCancel').textContent = t('btnCancel');
  document.getElementById('btnCropApply').textContent = t('btnApply');
  cropModal.classList.remove('hidden');
  renderCropModalPreviews();
}

function closeCropModal() {
  cropModal.classList.add('hidden');
  cropTargetKey = null; cropDraft = null; cropDragging = false;
}

cropMainCanvas.addEventListener('pointerdown', (e) => {
  if (!cropDraft || (cropTargetKey === 'photo' && cropDraft.fit === 'contain')) return;
  cropDragging = true; cropLastPt = { x: e.clientX, y: e.clientY };
  cropMainCanvas.setPointerCapture?.(e.pointerId);
  renderCropModalPreviews();
});
cropMainCanvas.addEventListener('pointermove', (e) => {
  if (!cropDragging || !cropLastPt || !cropDraft) return;
  const img = state.images[cropTargetKey] || state.demoImages[cropTargetKey];
  const rect = cropMainCanvas.getBoundingClientRect();
  const dxCanvas = (e.clientX - cropLastPt.x) * (cropMainCanvas.width / Math.max(1, rect.width));
  const dyCanvas = (e.clientY - cropLastPt.y) * (cropMainCanvas.height / Math.max(1, rect.height));
  cropLastPt = { x: e.clientX, y: e.clientY };
  const { dw, dh } = clampDraftFocal(img, cropMainCanvas.width, cropMainCanvas.height, cropDraft);
  cropDraft.fx -= dxCanvas / Math.max(1, dw);
  cropDraft.fy -= dyCanvas / Math.max(1, dh);
  clampDraftFocal(img, cropMainCanvas.width, cropMainCanvas.height, cropDraft);
  renderCropModalPreviews();
});
const endCropDrag = () => { if (!cropDragging) return; cropDragging = false; cropLastPt = null; renderCropModalPreviews(); };
cropMainCanvas.addEventListener('pointerup', endCropDrag);
cropMainCanvas.addEventListener('pointercancel', endCropDrag);

cropZoomSlider.oninput = (e) => { if (!cropDraft) return; cropDraft.zoom = Number(e.target.value) || 1; renderCropModalPreviews(); };
document.querySelectorAll('.crop-fit-btn').forEach(btn => {
  btn.onclick = () => { if (!cropDraft) return; cropDraft.fit = btn.dataset.fitMode; renderCropModalPreviews(); };
});
document.getElementById('btnFocusTop').onclick = () => { if (!cropDraft) return; cropDraft.fx = 0.5; cropDraft.fy = 0.22; renderCropModalPreviews(); };
document.getElementById('btnFocusCenter').onclick = () => { if (!cropDraft) return; cropDraft.fx = 0.5; cropDraft.fy = 0.5; renderCropModalPreviews(); };
document.getElementById('btnFocusReset').onclick = () => {
  if (!cropDraft) return;
  cropDraft.zoom = 1; cropDraft.fx = 0.5; cropDraft.fy = cropTargetKey === 'photo' ? 0.5 : 0.28;
  renderCropModalPreviews();
};
document.getElementById('btnCropClose').onclick = closeCropModal;
document.getElementById('btnCropCancel').onclick = closeCropModal;
document.getElementById('btnCropApply').onclick = () => {
  if (cropTargetKey && cropDraft) {
    state.imageMeta[cropTargetKey] = { ...cropDraft };
    renderAllFormSections();
  }
  closeCropModal();
};
cropModal.addEventListener('click', (e) => { if (e.target === cropModal) closeCropModal(); });

// --- Static Chrome i18n Sync ---
const FORM_STEPS = ['cover', 'travel', 'topOshi', 'newOshi', 'highlight', 'photo', 'persona'];
const STAGE_THEME = ['#FF3B7F', '#FB7185'];
let formStep = 0; // 0 = Welcome Card, 1..7 = Q1..Q7
let hasVisitedTheater = false;

function applyStageStepPalette() {
  const [c1, c2] = STAGE_THEME;
  const stageEl = document.getElementById('stageForm');
  if (stageEl) {
    stageEl.style.setProperty('--step-accent', c1);
    stageEl.style.setProperty('--step-accent-2', c2);
  }
  const brandDot = document.getElementById('brandDot');
  if (brandDot) {
    brandDot.style.background = `linear-gradient(135deg, ${c1}, ${c2})`;
  }
}

function replayWelcomeReveal() {
  const classes = ['review-rise-1', 'review-rise-2', 'review-rise-3', 'review-rise-4'];
  classes.forEach(cls => {
    const el = document.querySelector(`#welcomeCard .${cls}`);
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  });
}

function goToFormStep(nextStep) {
  formStep = Math.max(0, Math.min(FORM_STEPS.length, nextStep));
  renderAllFormSections(true);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderStepPills() {
  const jumpStrip = document.getElementById('quickJumpStrip');
  if (!jumpStrip) return;
  jumpStrip.innerHTML = '';
  const [c1, c2] = STAGE_THEME;
  t('jumps').forEach(([slideId, label], idx) => {
    const stepNum = idx + 1;
    const isActive = formStep === stepNum;
    const isSkipped = !state.enabled[slideId];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'shrink-0 px-3 py-1.5 rounded-full border font-semibold transition cursor-pointer flex items-center gap-1';
    if (isActive) {
      btn.style.background = `linear-gradient(135deg, ${c1}, ${c2})`;
      btn.style.borderColor = 'transparent';
      btn.style.color = '#FFFFFF';
    } else {
      btn.style.background = 'color-mix(in srgb, var(--card) 85%, transparent)';
      btn.style.borderColor = 'var(--border)';
      btn.style.color = isSkipped ? 'var(--muted-foreground)' : 'var(--foreground)';
      btn.style.opacity = isSkipped ? '0.55' : '1';
    }
    btn.innerHTML = isSkipped
      ? `<span class="line-through">${escapeAttr(label)}</span>`
      : escapeAttr(label);
    btn.onclick = () => goToFormStep(stepNum);
    jumpStrip.appendChild(btn);
  });
}

function syncStaticLanguageUI() {
  document.documentElement.lang = state.lang === 'ja' ? 'ja' : 'zh-Hant';
  document.getElementById('hdrTitle').textContent = t('hdrTitle');
  document.getElementById('hdrSubtitle').textContent = t('hdrSubtitle');
  document.getElementById('btnShuffleDemo').textContent = t('btnDemo');
  document.getElementById('btnHeaderQuickPlay').textContent = t('btnQuickPlay');
  document.getElementById('introHeading').textContent = t('introHeading');
  document.getElementById('introDesc').textContent = t('introDesc');
  document.getElementById('btnStartInterview').textContent = t('btnStartInterview');
  document.getElementById('bottomPrivacyNote').textContent = t('bottomPrivacy');
  document.getElementById('btnStepPrev').textContent = t('btnStepPrev');
  document.getElementById('btnStepNext').textContent = t('btnStepNext');
  document.getElementById('btnLaunchPlayback').textContent = t('btnLaunch');

  document.getElementById('btnBackToForm').textContent = t('btnBack');
  document.getElementById('lblStyleBtn').textContent = t('lblStyleBtn');
  document.getElementById('lblSafeZone').textContent = t('lblSafeZone');
  document.getElementById('lblSwitchStyle').textContent = t('lblSwitchStyle');
  document.getElementById('lblOshiColor').textContent = t('lblOshiColor');
  document.getElementById('lblCustomColor').textContent = t('lblCustomColor');
  document.getElementById('holdIndicator').textContent = t('holdPaused');
  document.getElementById('lblSafeTop').textContent = t('safeTop');
  document.getElementById('lblSafeBot').textContent = t('safeBot');
  document.getElementById('btnReplay').textContent = t('btnReplay');
  document.getElementById('btnDownloadOne').textContent = t('btnDownloadOne');
  document.getElementById('btnDownloadAll').textContent = t('btnDownloadAll');
  document.getElementById('exportStatus').textContent = isFinished ? t('statusDone') : t('statusHint');

  const th = t('themes');
  document.querySelector('[data-quick-theme="pop"]').textContent = th.pop;
  document.querySelector('[data-quick-theme="y2k"]').textContent = th.y2k;
  document.querySelector('[data-quick-theme="editorial"]').textContent = th.editorial;

  renderStepPills();

  // Highlight active language buttons
  document.querySelectorAll('.lang-btn').forEach(btn => {
    const active = btn.dataset.lang === state.lang;
    btn.style.background = active ? 'var(--step-accent, var(--primary))' : 'transparent';
    btn.style.color = active ? '#FFFFFF' : 'var(--muted-foreground)';
  });
  document.querySelectorAll('.lang-theater-btn').forEach(btn => {
    const active = btn.dataset.lang === state.lang;
    btn.style.background = active ? '#FFFFFF' : 'transparent';
    btn.style.color = active ? '#111114' : '#FFFFFF';
    btn.style.fontWeight = active ? '700' : '500';
  });

  updateSummaryCounts();
}

function updateSummaryCounts() {
  const n = getEnabledSlides().length;
  document.getElementById('bottomSlideSummary').textContent = t('bottomSummary')(n);
  applyStageStepPalette(formStep);
}

function buildSectionWrapper(id, qNum, questionTitle, slideId, onText, offText, animate = false) {
  const def = SLIDE_DEFS.find(s => s.id === slideId);
  const isOn = state.enabled[slideId];
  const sec = document.createElement('section');
  sec.id = id;
  sec.className = 'section-card space-y-4 sm:p-6' + (animate ? ' step-card-anim' : '');

  const header = document.createElement('div');
  header.className = 'space-y-2';
  header.innerHTML = `
    <div class="flex items-center justify-between gap-2">
      <div class="flex items-center gap-2">
        <span class="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold text-white shadow-xs" style="background:linear-gradient(135deg,var(--step-accent),var(--step-accent-2));">${qNum}</span>
        ${def.optional ? `<span class="text-xs px-2 py-0.5 rounded-full bg-[var(--background)]/80 border border-[var(--border)] text-[var(--muted-foreground)] font-medium">${t('tagOptional')}</span>` : ''}
      </div>
      ${def.optional ? `
        <div class="flex items-center gap-2 shrink-0">
          <span class="text-xs text-[var(--muted-foreground)]">${isOn ? onText : offText}</span>
          <button type="button" class="toggle-pill" data-on="${isOn}" aria-label="toggle"></button>
        </div>
      ` : ''}
    </div>
    <h2 class="text-base sm:text-lg font-extrabold leading-snug tracking-tight">${questionTitle}</h2>
  `;
  if (def.optional) {
    header.querySelector('.toggle-pill').onclick = () => {
      state.enabled[slideId] = !state.enabled[slideId];
      renderAllFormSections(false);
      updateSummaryCounts();
    };
  }
  sec.appendChild(header);

  const body = document.createElement('div');
  if (isOn) {
    body.className = 'space-y-4 pt-1';
  } else {
    body.className = 'hidden';
    const skippedBox = document.createElement('div');
    skippedBox.className = 'rounded-2xl border border-dashed border-[var(--border)] bg-[var(--background)]/75 p-5 text-center space-y-3';
    skippedBox.innerHTML = `
      <div class="text-sm font-bold">${t('skippedTitle')}</div>
      <p class="text-xs text-[var(--muted-foreground)]">${t('skippedDesc')}</p>
      <button type="button" class="btn-enable-step px-4 py-2 rounded-xl step-btn-primary text-xs font-bold hover:opacity-90 transition cursor-pointer">
        ${t('btnEnableStep')}
      </button>
    `;
    skippedBox.querySelector('.btn-enable-step').onclick = () => {
      state.enabled[slideId] = true;
      renderAllFormSections(false);
      updateSummaryCounts();
    };
    sec.appendChild(skippedBox);
  }
  sec.appendChild(body);
  return { sec, body };
}

function renderAllFormSections(animate = false) {
  applyStageStepPalette(formStep);
  const welcomeCard = document.getElementById('welcomeCard');
  const wizardContainer = document.getElementById('wizardContainer');
  const wizardBottomBar = document.getElementById('wizardBottomBar');
  const headerQuickPlay = document.getElementById('btnHeaderQuickPlay');

  headerQuickPlay.classList.toggle('hidden', !(hasVisitedTheater && formStep >= 1));

  if (formStep === 0) {
    welcomeCard.classList.remove('hidden');
    wizardContainer.classList.add('hidden');
    wizardBottomBar.classList.add('hidden');
    if (animate) replayWelcomeReveal();
    return;
  }

  welcomeCard.classList.add('hidden');
  wizardContainer.classList.remove('hidden');
  wizardBottomBar.classList.remove('hidden');

  const totalSteps = FORM_STEPS.length;
  const activeSlideId = FORM_STEPS[formStep - 1];
  const def = SLIDE_DEFS.find(s => s.id === activeSlideId);
  const isOn = state.enabled[activeSlideId];

  document.getElementById('wizardStepCounter').textContent = t('stepCounter')(formStep, totalSteps);
  document.getElementById('wizardProgressFill').style.width = `${(formStep / totalSteps) * 100}%`;
  renderStepPills();

  // Keep active pill scrolled into view on narrow screens
  const activePill = document.querySelectorAll('#quickJumpStrip button')[formStep - 1];
  if (activePill && animate) {
    activePill.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }

  // Update bottom navigation buttons
  const btnSkip = document.getElementById('btnSkipStep');
  const btnNext = document.getElementById('btnStepNext');
  const btnLaunch = document.getElementById('btnLaunchPlayback');
  const isLastStep = formStep === totalSteps;

  btnNext.classList.toggle('hidden', isLastStep);
  btnLaunch.classList.toggle('hidden', !isLastStep);

  if (def.optional && isOn) {
    btnSkip.classList.remove('hidden');
    btnSkip.textContent = isLastStep ? t('btnSkipAndPlay') : t('btnSkipStep');
  } else {
    btnSkip.classList.add('hidden');
  }

  const container = document.getElementById('activeStepHost');
  container.innerHTML = '';

  // Q1. Cover
  if (activeSlideId === 'cover') {
    const { sec, body } = buildSectionWrapper('sec-cover', 'Q1', t('q1Title'), 'cover', '', '', animate);
    const subLen = String(state.coverSubtitle || '').length;
    body.innerHTML = `
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div class="sm:col-span-2">${fieldHtml(t('q1Name'), 'userName', t('q1NamePh'), 'text', 18)}</div>
        <div>${fieldHtml(t('q1Year'), 'year', '2026', 'text', 6)}</div>
      </div>
      <div class="space-y-1.5">
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs font-semibold text-[var(--foreground)]/85">${t('q1Sub')}</span>
          <div class="flex items-center gap-2 shrink-0">
            <span data-counter-for="coverSubtitle" class="text-xs font-mono tabular-nums text-[var(--muted-foreground)]">${subLen} / 48</span>
            <button type="button" id="btnRandomSubtitle" class="text-xs font-semibold hover:underline cursor-pointer" style="color:var(--step-accent);">${t('q1Roll')}</button>
          </div>
        </div>
        <textarea data-key="coverSubtitle" maxlength="48" class="input-field">${escapeAttr(state.coverSubtitle)}</textarea>
      </div>
    `;
    body.querySelector('#btnRandomSubtitle').onclick = () => {
      state.coverSubtitle = pickRandomSubtitle(state.lang, state.coverSubtitle);
      userEditedFields.delete('coverSubtitle');
      const ta = body.querySelector('textarea[data-key="coverSubtitle"]');
      ta.value = state.coverSubtitle;
      const cnt = body.querySelector('[data-counter-for="coverSubtitle"]');
      if (cnt) cnt.textContent = `${state.coverSubtitle.length} / 48`;
    };
    container.appendChild(sec);
  }

  // Q2. 遠征 & 現場 (Universal for HK / TW / JP!)
  else if (activeSlideId === 'travel') {
    const { sec, body } = buildSectionWrapper('sec-travel', 'Q2', t('q2Title'), 'travel', t('q2On'), t('q2Off'), animate);
    if (isOn) {
      body.innerHTML = `
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          ${fieldHtml(t('q2Trips'), 'trips', '6', 'number')}
          ${fieldHtml(t('q2Shows'), 'shows', '11', 'number')}
        </div>
        <div class="space-y-2 pt-1">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-semibold text-[var(--foreground)]/85">${t('q2Places')}</span>
            <button type="button" id="btnAddCity" class="text-xs font-semibold hover:underline cursor-pointer shrink-0" style="color:var(--step-accent);">${t('q2AddPlace')}</button>
          </div>
          <div id="cityList" class="space-y-2"></div>
        </div>
      `;
      const cityList = body.querySelector('#cityList');
      const renderCities = (focusLast = false) => {
        cityList.innerHTML = '';
        state.cities.forEach((c, idx) => {
          const row = document.createElement('div');
          row.className = 'flex items-center gap-2 min-w-0';
          row.innerHTML = `
            <input type="text" maxlength="18" value="${escapeAttr(c.name)}" placeholder="${escapeAttr(t('q2PlacePh'))}" class="input-field city-name" />
            <input type="number" min="1" max="99" value="${c.count}" class="input-field city-count" />
            <span class="text-xs text-[var(--muted-foreground)] shrink-0">${t('q2Unit')}</span>
            <button type="button" class="px-2.5 py-2 rounded-lg border border-[var(--border)] text-xs hover:bg-[var(--accent)] cursor-pointer shrink-0 city-del">✕</button>
          `;
          row.querySelector('.city-name').oninput = (e) => { state.cities[idx].name = e.target.value; userEditedFields.add('cities'); };
          row.querySelector('.city-count').oninput = (e) => { state.cities[idx].count = Math.max(1, Number(e.target.value) || 1); userEditedFields.add('cities'); };
          row.querySelector('.city-del').onclick = () => { state.cities.splice(idx, 1); userEditedFields.add('cities'); renderCities(); };
          cityList.appendChild(row);
        });
        if (focusLast) {
          const inputs = cityList.querySelectorAll('.city-name');
          inputs[inputs.length - 1]?.focus();
        }
      };
      renderCities();
      body.querySelector('#btnAddCity').onclick = () => {
        if (state.cities.length >= 6) return;
        state.cities.push({ name: '', count: 1 });
        userEditedFields.add('cities');
        renderCities(true);
      };
    }
    container.appendChild(sec);
  }

  // Q3. Top Oshi
  else if (activeSlideId === 'topOshi') {
    const { sec, body } = buildSectionWrapper('sec-topOshi', 'Q3', t('q3Title'), 'topOshi', '', '', animate);
    body.innerHTML = `
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        ${fieldHtml(t('q3Name'), 'topOshiName', t('q3NamePh'), 'text', 18)}
        ${fieldHtml(t('q3Group'), 'topOshiGroup', t('q3GroupPh'), 'text', 24)}
      </div>
      ${fieldHtml(t('q3Meta'), 'topOshiMeta', t('q3MetaPh'), 'text', 28)}
      ${fieldHtml(t('q3Quote'), 'topOshiQuote', t('q3QuotePh'), 'textarea', 55)}
    `;
    body.prepend(createPhotoUploader('topOshi', t('q3Photo')));
    container.appendChild(sec);
  }

  // Q4. New Oshi
  else if (activeSlideId === 'newOshi') {
    const { sec, body } = buildSectionWrapper('sec-newOshi', 'Q4', t('q4Title'), 'newOshi', t('q4On'), t('q4Off'), animate);
    if (isOn) {
      body.innerHTML = `
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          ${fieldHtml(t('q4Name'), 'newOshiName', t('q4NamePh'), 'text', 18)}
          ${fieldHtml(t('q4Group'), 'newOshiGroup', '', 'text', 24)}
        </div>
        ${fieldHtml(t('q4Reason'), 'newOshiReason', t('q4ReasonPh'), 'textarea', 70)}
      `;
      body.prepend(createPhotoUploader('newOshi', t('q4Photo')));
    }
    container.appendChild(sec);
  }

  // Q5. Heartbeat Quote / Song (with layout-safe character limits)
  else if (activeSlideId === 'highlight') {
    const { sec, body } = buildSectionWrapper('sec-highlight', 'Q5', t('q5Title'), 'highlight', t('q5On'), t('q5Off'), animate);
    if (isOn) {
      const ht = t('q5Types');
      body.innerHTML = `
        <div class="grid grid-cols-3 gap-2">
          <button type="button" data-htype="fansa" class="htype-btn py-2 px-2 rounded-lg border text-xs font-semibold cursor-pointer">${ht.fansa}</button>
          <button type="button" data-htype="song" class="htype-btn py-2 px-2 rounded-lg border text-xs font-semibold cursor-pointer">${ht.song}</button>
          <button type="button" data-htype="quote" class="htype-btn py-2 px-2 rounded-lg border text-xs font-semibold cursor-pointer">${ht.quote}</button>
        </div>
        ${fieldHtml(t('q5FieldTitle'), 'highlightTitle', '', 'text', 28)}
        ${fieldHtml(t('q5FieldQuote'), 'highlightQuote', '', 'textarea', 90)}
        ${fieldHtml(t('q5FieldSub'), 'highlightSub', '', 'text', 30)}
      `;
      const [c1, c2] = STAGE_THEME;
      body.querySelectorAll('.htype-btn').forEach(btn => {
        const active = btn.dataset.htype === state.highlightType;
        btn.style.borderColor = active ? 'transparent' : 'var(--border)';
        btn.style.background = active ? `linear-gradient(135deg, ${c1}, ${c2})` : 'var(--background)';
        btn.style.color = active ? '#FFFFFF' : 'var(--foreground)';
        btn.onclick = () => { state.highlightType = btn.dataset.htype; renderAllFormSections(false); };
      });
    }
    container.appendChild(sec);
  }

  // Q6. Photo of the Year (with layout-safe character limits)
  else if (activeSlideId === 'photo') {
    const { sec, body } = buildSectionWrapper('sec-photo', 'Q6', t('q6Title'), 'photo', t('q6On'), t('q6Off'), animate);
    if (isOn) {
      body.innerHTML = `
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          ${fieldHtml(t('q6Place'), 'photoPlace', 'TOKYO DOME', 'text', 24)}
          ${fieldHtml(t('q6Date'), 'photoDate', '2026.08.16', 'text', 16)}
        </div>
        ${fieldHtml(t('q6Caption'), 'photoCaption', '', 'textarea', 48)}
      `;
      body.prepend(createPhotoUploader('photo', t('q6Photo')));
    }
    container.appendChild(sec);
  }

  // Q7. Mystery Persona + Word of Year + Wish (no budget or buddies field, no persona spoiler!)
  else if (activeSlideId === 'persona') {
    const { sec, body } = buildSectionWrapper('sec-persona', 'Q7', t('q7Title'), 'persona', t('q7On'), t('q7Off'), animate);
    if (isOn) {
      body.innerHTML = `
        <div class="p-3 rounded-xl bg-[var(--background)]/85 border border-[var(--border)] space-y-2">
          <label class="flex items-center gap-2 text-xs font-semibold cursor-pointer">
            <input id="chkAutoPersona" type="checkbox" ${state.personaAuto ? 'checked' : ''} style="accent-color:var(--step-accent);" />
            <span>${t('q7AutoPersona')}</span>
          </label>
          ${!state.personaAuto ? fieldHtml(t('q7CustomPersona'), 'personaCustom', t('q7CustomPersonaPh'), 'text', 14) : ''}
        </div>
        ${fieldHtml(t('q7Word'), 'wordOfYear', '', 'text', 4)}
        ${fieldHtml(t('q7Wish'), 'nextYearWish', '', 'text', 26)}
      `;
      body.querySelector('#chkAutoPersona').onchange = (e) => {
        state.personaAuto = e.target.checked;
        renderAllFormSections(false);
      };
    }
    container.appendChild(sec);
  }

  container.querySelectorAll('[data-key]').forEach(el => {
    el.oninput = (e) => {
      const k = e.target.dataset.key;
      state[k] = e.target.type === 'number' ? Math.max(0, Number(e.target.value) || 0) : e.target.value;
      userEditedFields.add(k);
      const maxLen = Number(e.target.getAttribute('maxlength')) || 0;
      if (maxLen > 0) {
        const cnt = container.querySelector(`[data-counter-for="${k}"]`);
        if (cnt) {
          const len = String(e.target.value || '').length;
          cnt.textContent = `${len} / ${maxLen}`;
          cnt.className = `text-xs font-mono tabular-nums shrink-0 ${len >= maxLen ? 'text-[var(--warning)] font-bold' : 'text-[var(--muted-foreground)]'}`;
        }
      }
    };
  });
}

// Smart language switch: translates UI + all unedited demo fields cleanly while preserving user inputs & photos!
function switchLanguage(newLang) {
  if (state.lang === newLang) return;
  state.lang = newLang;
  const preset = DEMO_PRESETS[newLang][demoIdx % DEMO_PRESETS[newLang].length];
  Object.keys(preset).forEach(k => {
    if (k === 'theme' || k === 'color') return; // preserve visual theme/color choice
    if (!userEditedFields.has(k)) {
      state[k] = structuredClone(preset[k]);
    }
  });
  if (!userEditedFields.has('coverSubtitle')) {
    state.coverSubtitle = pickRandomSubtitle(newLang);
  }
  refreshDemoImages();
  syncStaticLanguageUI();
  renderAllFormSections();
  if (!document.getElementById('stagePlayer').classList.contains('hidden')) {
    buildProgressBars();
    updatePlayPauseButton();
  }
}

// =========================================================================
// 5. STAGE 2: PLAYBACK THEATER
// =========================================================================
const canvas = document.getElementById('storyCanvas');
const ctx = canvas.getContext('2d');

function getEnabledSlides() {
  return SLIDE_DEFS.filter(s => state.enabled[s.id]);
}

function renderTheaterColorSwatches() {
  const wrap = document.getElementById('theaterColorSwatches');
  wrap.innerHTML = '';
  OSHI_COLORS.forEach(c => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'color-swatch' + (state.color.toLowerCase() === c.hex.toLowerCase() ? ' active' : '');
    b.style.background = c.hex;
    b.title = c.name;
    b.onclick = () => {
      state.color = c.hex;
      document.getElementById('theaterCustomColor').value = c.hex;
      refreshDemoImages();
      renderTheaterColorSwatches();
      updateTheaterThemeUI();
    };
    wrap.appendChild(b);
  });
}

function updateTheaterThemeUI() {
  document.getElementById('cinemaAmbientGlow').style.background =
    `radial-gradient(circle at 50% 30%, ${state.color}55 0%, transparent 65%)`;
  document.getElementById('btnDownloadAll').style.background = state.color;
  document.getElementById('playerAvatarDot').style.background = state.color;
  document.getElementById('styleBtnDot').style.background = state.color;
  document.getElementById('brandDot').style.background = state.color;
  document.querySelectorAll('.qtheme-btn').forEach(btn => {
    const active = btn.dataset.quickTheme === state.theme;
    btn.style.background = active ? '#FFFFFF' : 'transparent';
    btn.style.color = active ? '#111114' : '#FFFFFF';
    btn.style.fontWeight = active ? '700' : '500';
  });
}

function buildProgressBars() {
  const enabled = getEnabledSlides();
  const idx = enabled.findIndex(s => s.id === state.activeSlideId);
  const wrap = document.getElementById('storyProgressBars');
  wrap.innerHTML = '';
  enabled.forEach((s, i) => {
    const track = document.createElement('div');
    track.className = 'flex-1 h-1 rounded-full bg-white/30 overflow-hidden';
    const fill = document.createElement('div');
    fill.id = `progFill_${i}`;
    fill.className = 'h-full bg-white rounded-full';
    fill.style.width = i < idx ? '100%' : '0%';
    track.appendChild(fill);
    wrap.appendChild(track);
  });

  const shorts = t('slideShort');
  const pillWrap = document.getElementById('theaterSlidePills');
  pillWrap.innerHTML = '';
  enabled.forEach((s, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    const active = s.id === state.activeSlideId;
    b.className = 'shrink-0 px-2.5 py-1 rounded-full text-xs transition cursor-pointer ' +
      (active ? 'bg-white text-black font-bold' : 'bg-white/10 text-white/75 hover:bg-white/20');
    b.textContent = `${i + 1}. ${shorts[s.id]}`;
    b.onclick = () => jumpToSlideIndex(i);
    pillWrap.appendChild(b);
  });

  document.getElementById('playerUserLabel').textContent = state.userName || 'OSHI';
  document.getElementById('playerSlideLabel').textContent = `${idx + 1}/${enabled.length}`;
}

function updateProgressFillOnly() {
  const enabled = getEnabledSlides();
  const idx = enabled.findIndex(s => s.id === state.activeSlideId);
  const fill = document.getElementById(`progFill_${idx}`);
  if (fill) {
    const pct = isFinished ? 100 : Math.min(100, (slideElapsedMs / SLIDE_DURATION_MS) * 100);
    fill.style.width = `${pct}%`;
  }
}

function updatePlayPauseButton() {
  const btn = document.getElementById('btnPlayPause');
  if (isFinished) btn.textContent = t('btnReplayShort');
  else if (isPlaying) btn.textContent = t('btnPause');
  else btn.textContent = t('btnResume');
}

function jumpToSlideIndex(targetIdx) {
  const enabled = getEnabledSlides();
  const clamped = Math.max(0, Math.min(enabled.length - 1, targetIdx));
  state.activeSlideId = enabled[clamped].id;
  slideElapsedMs = 0; isFinished = false;
  buildProgressBars();
  updatePlayPauseButton();
  document.getElementById('exportStatus').textContent = t('statusHint');
}

function stepSlide(delta) {
  const enabled = getEnabledSlides();
  const idx = enabled.findIndex(s => s.id === state.activeSlideId);
  const next = idx + delta;
  if (next < 0) { jumpToSlideIndex(0); return; }
  if (next >= enabled.length) {
    isPlaying = false; isFinished = true; slideElapsedMs = SLIDE_DURATION_MS;
    updateProgressFillOnly();
    updatePlayPauseButton();
    document.getElementById('exportStatus').textContent = t('statusDone');
    return;
  }
  jumpToSlideIndex(next);
}

function animLoop(ts) {
  if (lastFrameTs == null) lastFrameTs = ts;
  const dt = Math.min(80, ts - lastFrameTs);
  lastFrameTs = ts;

  if (isPlaying && !isHeldPaused && !isFinished) {
    slideElapsedMs += dt;
    if (slideElapsedMs >= SLIDE_DURATION_MS) stepSlide(1);
  } else if (!isFinished && slideElapsedMs < ENTRANCE_MS) {
    slideElapsedMs = Math.min(ENTRANCE_MS, slideElapsedMs + dt);
  }

  renderSlide(ctx, state.activeSlideId, clamp01(slideElapsedMs / ENTRANCE_MS), ts / 1000);
  updateProgressFillOnly();
  rafId = requestAnimationFrame(animLoop);
}

let splashTimers = [];
let splashInterval = null;

function clearSplashTimers() {
  splashTimers.forEach(id => clearTimeout(id));
  splashTimers = [];
  if (splashInterval) {
    clearInterval(splashInterval);
    splashInterval = null;
  }
}

function finishSplashAndPlay() {
  clearSplashTimers();
  const splash = document.getElementById('introSplash');
  splash.style.opacity = '0';
  const fadeTimer = setTimeout(() => {
    splash.classList.add('hidden');
    splash.style.opacity = '1';
    slideElapsedMs = 0; isPlaying = true; isHeldPaused = false; isFinished = false; lastFrameTs = null;
    buildProgressBars();
    updatePlayPauseButton();
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(animLoop);
  }, 360);
  splashTimers.push(fadeTimer);
}

function startPlaybackTheater() {
  clearSplashTimers();
  hasVisitedTheater = true;
  const enabled = getEnabledSlides();
  state.activeSlideId = enabled[0].id;
  refreshDemoImages();

  document.getElementById('stageForm').classList.add('hidden');
  document.getElementById('stagePlayer').classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'instant' });

  renderTheaterColorSwatches();
  document.getElementById('theaterCustomColor').value = state.color;
  updateTheaterThemeUI();
  syncStaticLanguageUI();

  // Pre-render slide 1 behind the splash so fade-out reveals it seamlessly
  renderSlide(ctx, state.activeSlideId, 0, 0);
  buildProgressBars();

  const splash = document.getElementById('introSplash');
  const splashBar = document.getElementById('splashProgressFill');

  document.getElementById('splashGlow').style.background =
    `radial-gradient(circle at 50% 45%, ${state.color}66 0%, transparent 62%)`;
  document.getElementById('splashBadge').style.background = state.color;
  document.getElementById('splashBadge').textContent = `${state.year} OSHI WRAP UP`;
  document.getElementById('splashHeadline').textContent = t('splashHeadline')(state.userName);
  document.getElementById('btnSkipSplash').textContent = t('btnSkipSplash');
  splashBar.style.width = '0%';
  splash.style.opacity = '1';
  splash.classList.remove('hidden');

  const SPLASH_TOTAL_MS = 2500;
  const splashStart = performance.now();
  splashInterval = setInterval(() => {
    const pct = Math.min(100, ((performance.now() - splashStart) / SPLASH_TOTAL_MS) * 100);
    splashBar.style.width = `${pct}%`;
  }, 40);

  const endTimer = setTimeout(() => finishSplashAndPlay(), SPLASH_TOTAL_MS);
  splashTimers.push(endTimer);
}

document.getElementById('btnSkipSplash').onclick = () => finishSplashAndPlay();

function returnToForm() {
  clearSplashTimers();
  isPlaying = false;
  if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
  const splash = document.getElementById('introSplash');
  splash.classList.add('hidden');
  splash.style.opacity = '1';
  document.getElementById('styleDrawer').classList.add('hidden');
  document.getElementById('stagePlayer').classList.add('hidden');
  document.getElementById('stageForm').classList.remove('hidden');
  const matchIdx = FORM_STEPS.indexOf(state.activeSlideId);
  formStep = matchIdx >= 0 ? matchIdx + 1 : FORM_STEPS.length;
  syncStaticLanguageUI();
  renderAllFormSections(true);
}

// =========================================================================
// 6. HIGH-RES 1080x1920 PNG EXPORT & EVENTS
// =========================================================================
function downloadSlidePng(slideId, indexNum) {
  const off = document.createElement('canvas');
  off.width = 1080; off.height = 1920;
  renderSlide(off.getContext('2d'), slideId, 1, 0);
  const link = document.createElement('a');
  link.download = `oshi-wrapup-${state.year}-${String(indexNum).padStart(2, '0')}-${slideId}.png`;
  link.href = off.toDataURL('image/png');
  link.click();
}

document.getElementById('btnDownloadOne').onclick = () => {
  const enabled = getEnabledSlides();
  const idx = enabled.findIndex(s => s.id === state.activeSlideId);
  downloadSlidePng(state.activeSlideId, idx + 1);
  document.getElementById('exportStatus').textContent = t('statusExportOne')(idx + 1);
};

document.getElementById('btnDownloadAll').onclick = async () => {
  const enabled = getEnabledSlides();
  const statusEl = document.getElementById('exportStatus');
  for (let i = 0; i < enabled.length; i++) {
    statusEl.textContent = t('statusExporting')(i + 1, enabled.length);
    downloadSlidePng(enabled[i].id, i + 1);
    await new Promise(r => setTimeout(r, 260));
  }
  statusEl.textContent = t('statusExportAll')(enabled.length);
};

document.querySelectorAll('.lang-btn, .lang-theater-btn').forEach(btn => {
  btn.onclick = () => switchLanguage(btn.dataset.lang);
});

document.getElementById('btnToggleStyleDrawer').onclick = () => {
  document.getElementById('styleDrawer').classList.toggle('hidden');
};

document.querySelectorAll('.qtheme-btn').forEach(btn => {
  btn.onclick = () => { state.theme = btn.dataset.quickTheme; updateTheaterThemeUI(); };
});

document.getElementById('theaterCustomColor').oninput = (e) => {
  state.color = e.target.value;
  refreshDemoImages();
  renderTheaterColorSwatches();
  updateTheaterThemeUI();
};

document.getElementById('btnShuffleDemo').onclick = () => {
  const list = DEMO_PRESETS[state.lang];
  demoIdx = (demoIdx + 1) % list.length;
  userEditedFields.clear();
  Object.assign(state, structuredClone(list[demoIdx]));
  state.coverSubtitle = pickRandomSubtitle(state.lang, state.coverSubtitle);
  refreshDemoImages();
  syncStaticLanguageUI();
  renderAllFormSections();
};

document.getElementById('btnStartInterview').onclick = () => goToFormStep(1);
document.getElementById('btnHeaderQuickPlay').onclick = startPlaybackTheater;
document.getElementById('btnLogoHome').onclick = () => goToFormStep(0);
document.getElementById('btnStepPrev').onclick = () => goToFormStep(formStep - 1);
document.getElementById('btnStepNext').onclick = () => goToFormStep(formStep + 1);
document.getElementById('btnSkipStep').onclick = () => {
  const slideId = FORM_STEPS[formStep - 1];
  if (slideId) {
    state.enabled[slideId] = false;
    updateSummaryCounts();
  }
  if (formStep >= FORM_STEPS.length) {
    startPlaybackTheater();
  } else {
    goToFormStep(formStep + 1);
  }
};
document.getElementById('btnLaunchPlayback').onclick = startPlaybackTheater;
document.getElementById('btnBackToForm').onclick = returnToForm;
document.getElementById('btnPrev').onclick = () => stepSlide(-1);
document.getElementById('btnNext').onclick = () => stepSlide(1);
document.getElementById('btnReplay').onclick = () => { isPlaying = true; jumpToSlideIndex(0); };
document.getElementById('btnPlayPause').onclick = () => {
  if (isFinished) { isPlaying = true; jumpToSlideIndex(0); }
  else { isPlaying = !isPlaying; updatePlayPauseButton(); }
};
document.getElementById('toggleSafeZone').onchange = (e) => {
  document.getElementById('safeZoneOverlay').classList.toggle('hidden', !e.target.checked);
};

const touchLayer = document.getElementById('storyTouchLayer');
const holdIndicator = document.getElementById('holdIndicator');
let pointerDownTime = 0, holdTimer = null;

touchLayer.addEventListener('pointerdown', () => {
  pointerDownTime = performance.now();
  holdTimer = setTimeout(() => { isHeldPaused = true; holdIndicator.classList.remove('hidden'); }, 220);
});
function releasePointer(e, shouldNavigate) {
  clearTimeout(holdTimer);
  const wasHeld = isHeldPaused;
  isHeldPaused = false; holdIndicator.classList.add('hidden');
  if (!wasHeld && shouldNavigate && performance.now() - pointerDownTime < 300) {
    const rect = touchLayer.getBoundingClientRect();
    stepSlide((e.clientX - rect.left) / rect.width < 0.34 ? -1 : 1);
  }
}
touchLayer.addEventListener('pointerup', (e) => releasePointer(e, true));
touchLayer.addEventListener('pointercancel', (e) => releasePointer(e, false));
touchLayer.addEventListener('pointerleave', (e) => releasePointer(e, false));

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !cropModal.classList.contains('hidden')) { closeCropModal(); return; }
  if (document.getElementById('stagePlayer').classList.contains('hidden')) return;
  if (e.key === 'ArrowRight') stepSlide(1);
  else if (e.key === 'ArrowLeft') stepSlide(-1);
  else if (e.key === ' ') { e.preventDefault(); document.getElementById('btnPlayPause').click(); }
  else if (e.key === 'Escape') returnToForm();
});

// Boot
refreshDemoImages();
syncStaticLanguageUI();
renderAllFormSections();
