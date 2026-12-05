# 推し活年度回顧 / 推し活ふりかえり — Project Plan

A client-side, bilingual (**Traditional Chinese / Japanese**) web app that turns a fan's year-end 推し活 (oshikatsu / fandom) memories into a sequence of animated **9:16 vertical Story cards** (`1080×1920` PNG) ready to share on Instagram Stories, Threads, or X.

---

## 1. Core Concept, Experience Flow & Visual Style

### Core Concept
Instead of feeling like a sterile "image generator with form parameters," the site guides fans through a warm, conversational **Year-End Fandom Interview (年度追星訪談)**, then plays back their year as a **full-screen animated vertical Story sequence** with their chosen **Oshi Color (本命應援色 / 推しカラー)** and visual theme.

### Two-Stage User Flow
1. **Stage 1 — Interactive 5-Step Card-by-Card Interview (No Spoilers)**
   - Opens with a clean review-style **Welcome Screen** (`開始回顧 →` with staggered bottom-up reveal), then steps through `Q1`–`Q5` **one compact card at a time** with a unified rose-pink ambient theme, Yes/No gates on Q2 (`今年追星的軌跡`) and Q4 (`今年有推し新發現嗎？`), tactile `−`/`+` city steppers, and clean optional skip flows.
   - Photos are uploaded locally in the browser and immediately framed via an interactive **drag-to-focus & zoom cropper modal**.
   - **Visual style & Oshi Color pickers are intentionally hidden during Stage 1** so users focus on their memories first.
   - Returning from playback lands directly on the matching question step with a 1-tap `▶ 播放` quick-return header button.
2. **Stage 2 — Ceremonial Reveal & Immersive Full-Bleed 9:16 Playback Theater**
   - Clicking **"準備好了，開始播放！"** triggers a calm **2.5s ceremonial reveal splash** (Oshi-colored ambient glow, title, progress bar, optional skip).
   - Slides auto-play from Slide 1 → Slide 7 inside an edge-to-edge full-screen mobile / maximized desktop theater with frosted-glass top controls and bottom action buttons seamlessly blended into the active wrap-up background (adapting to dark `pop`/`y2k` and light `editorial` themes).
   - Native Story gestures: **tap left/right** to step, **press & hold** to pause, keyboard arrows / Space / Esc support, floating **Visual Style & Oshi Color drawer**, and **single or batch `1080×1920` PNG export**.

### 7-Slide Story Sequence (9:16 · `1080×1920`)
| # | Slide ID | Title (`zh` / `ja`) | Toggleable | Key Content |
|---|---|---|---|---|
| 1 | `cover` | 封面 / 表紙 | Required | Nickname, `2026`, randomized opening quote, auto-derived 2-column travel stats (or warm memories strip if online-only) |
| 2 | `travel` | 遠征與現場足跡 / 遠征＆現場レコード | Optional (Q2 Yes/No) | Auto-summed expedition total + ranked Top 5 places/venues bar chart (warm online-support card if 0 trips) |
| 3 | `topOshi` | 今年最愛 / 今年いちばんの推し | Required (Q3) | Clean unobstructed focal-point framed portrait (no overlay badge), name, optional group/role, optional message |
| 4 | `newOshi` | 今年新發現 / 今年の新発見 | Optional (Q4 Yes/No) | Q4 asks Yes/No first and reveals inputs only if Yes; tilted Polaroid reveal + optional discovery reason card |
| 5 | `photo` | 年度神圖 / 今年の神ショット | Optional (Q5) | Adaptive Photo of the Year showcase + single optional memories/mood caption |
| 6 | `blessing` | 2027 推し活祝福 / 2027 年の推し活祝福 | Auto-revealed | Clean collectible 2027 Blessing Card with editorial `2027` emblem + centered random 2027 fandom blessing |
| 7 | `summary` | 總結卡 / まとめ | Required | **Option A Layout (Streamlined)**: full-width 16:9 Photo of the Year banner + 1:1 circular Oshi avatar + New Oshi (hidden if skipped) + auto-summed trips & Top 3 places (or warm online-support labels if 0 trips) |

### Visual Style System
All 3 themes dynamically derive harmonious palettes from any user-picked **Oshi Color (推し色)** using HSL color math + WCAG-aware contrast text selection + subtle film-grain texture:
1. **撞色波普 / ポップウェーブ (`pop`)** — Deep charcoal base with sweeping multi-color geometric bezier ribbons and bold kinetic typography.
2. **Y2K 霓虹 / Y2K ネオン (`y2k`)** — Dark midnight base with luminous radial glow orbs, orbital ring accents, and 4-point star sparkles.
3. **日系清透 / 雑誌風クリア (`editorial`)** — Warm off-white magazine paper base (`#F7F4EE`), subtle border frame, clean ink typography, and soft Oshi-tinted washes.

---

## 2. Tech Stack & File Structure

### Tech Stack
- **Core**: Vanilla HTML5, CSS3, ES6+ JavaScript (zero build step required; deploys directly to GitHub Pages, Vercel, or Cloudflare Pages).
- **UI Styling**: Tailwind CSS (`https://cdn.tailwindcss.com`) + semantic CSS custom properties (`:root` with automatic light/dark `prefers-color-scheme` support).
- **Graphics & Export**: Native **HTML5 Canvas 2D** rendering at exact `1080×1920` resolution — 100% WYSIWYG between live playback preview and exported PNGs, with **100% client-side privacy** (photos never leave the user's device).

### Repository File Structure
```text
oshi-wrap-up/
├── PROJECT_PLAN.md      # Architecture, rules, completed features, and roadmap
├── index.html           # App shell: Stage 1 interview, Stage 2 theater, photo cropper modal
├── styles.css           # Standalone light/dark theme tokens + custom UI & Story frame styles
└── src/
    ├── i18n.js          # Full zh/ja translations, demo presets, opening quote pool, app state
    ├── renderer.js      # Color engine, procedural demo art, smart photo framing, 8 animated Canvas slides
    └── app.js           # Interview form builder, interactive cropper modal, playback loop, PNG exporter
```

---

## 3. Completed Features vs. Remaining TODOs

### Completed (Verified in Prototype)
- [x] **Two-Stage Fill-Then-Play UX**: Full interview form → 2.5s ceremonial splash → animated 9:16 playback theater.
- [x] **Bilingual `繁中 / 日本語` Support**: Instant language toggle in both form and theater; auto-switches unedited demo fields while preserving any user-typed text and uploaded photos.
- [x] **Universal `遠征 / 現場` Terminology**: Fits Hong Kong/Taiwan flights as well as Japanese Shinkansen, night bus, and domestic venue culture.
- [x] **3 Visual Themes + Dynamic Oshi Color Engine**: 8 preset swatches + custom hex color picker revealed inside the playback theater.
- [x] **8 Animated `1080×1920` Canvas Slides**: Eased count-up numbers, staggered rankings, polaroid reveals, and full IG Story Safe Area compliance (`y = 225..1665` + toggleable Safe Area visual guide).
- [x] **Smart Photo Handling**:
  - Interactive drag-to-pan + `1.0×–2.5×` zoom cropper modal (mouse & touch) with rule-of-thirds overlay.
  - Portrait top-bias (`fy: 0.28`) to prevent head-chopping.
  - Adaptive Photo of the Year frame (landscape 35mm cinema strip / square polaroid / tall portrait poster / uncropped blurred-backdrop `contain` mode).
  - Option A Summary Card (wide Photo of the Year banner + 1:1 circular Oshi avatar + smart fallback if Q6 is skipped) with real-time cropper sync preview.
- [x] **Layout-Safe Character Limits**: `maxlength` + live character counters across text fields.
- [x] **100% Local Client-Side PNG Export**: Download single active slide or batch download all enabled slides at `1080×1920`.

### Remaining TODOs (Next Phase in Repo)
- [ ] **Bundle Batch Download as `.zip` (JSZip)** + **Mobile Save Fallback**: iOS Safari blocks rapid multi-file `<a>.click()` downloads; add a ZIP export option and a "gallery grid of generated PNGs" view where mobile users can long-press to save to Photos or trigger the Web Share API (`navigator.share`).
- [ ] **Web Fonts for Consistent Canvas Rendering**: Bundle or load `Noto Sans TC` + `Noto Sans JP` + a bold geometric display font (with `document.fonts.ready` gating before Canvas render) so exported PNG typography looks identical across macOS, Windows, iOS, and Android.
- [ ] **Draft Auto-Save (`localStorage`)**: Persist form text inputs locally so users don't lose progress on accidental refresh (with a "Clear / Start Fresh" button).
- [ ] **Empty-State First-Time Experience**: Decide whether first-time visitors start with empty inputs + helpful placeholders (plus an optional "Try Demo" button) instead of pre-filled demo answers.
- [ ] **Swipe Gesture on Mobile Playback**: Add horizontal swipe left/right in addition to tap left/right in the 9:16 theater.
- [ ] **SEO, Open Graph & Favicon**: Add OG preview image (`og:image`), Twitter/X card meta tags, and custom favicon for viral link sharing on Threads / X / IG bio.
- [ ] **Production Build / Deployment Setup (Optional)**: Compile Tailwind CSS locally (removing runtime CDN) and deploy to GitHub Pages / Vercel / Cloudflare Pages with custom domain.
- [ ] **Future Enhancements**: Additional languages (`EN` / `KR`), optional sound/BGM toggle during playback, and customizable year selector.

---

## 4. Specific Design Rules & User Constraints

Follow these non-negotiable product rules in all future iterations:

1. **Zero Copyrighted Brand Wording**: Never use the word `"Spotify"` or `"Wrapped"` trademark phrasing in UI copy, titles, theme names, or exported graphics. Use `OSHI WRAP UP` and generic theme names (`撞色波普` / `ポップウェーブ`).
2. **Interview Tone in Standard Traditional Chinese (書面語), Not Parameter Form**: Keep all questionnaire headings and labels warm, conversational, and written in universal Traditional Chinese 書面語 (no Hong Kong Cantonese colloquialisms) so both Hong Kong and Taiwan fans feel at home (e.g., `Q1: 我們應該怎麼稱呼你？`, `Q4: 今年有推し新發現嗎？`). Stage 1 uses a clean review-style staggered animated Welcome Screen (no sparkle decorations) and a single unified rose-pink ambient theme across all 7 question cards (`Q1`–`Q7`).
3. **Hide Style & Oshi Color Until Playback**: Keep visual theme and color selection out of Stage 1; expose it in Stage 2 Playback Theater so users customize visuals live while viewing their story.
4. **Q1 Simplification**: Do **not** ask for IG/Threads ID. Pre-populate the cover opening line by randomly picking from a curated preset pool on load (with a `🎲 換一句` re-roll button).
5. **Q2 Universal Phrasing**: Use **`遠征`** (expeditions) and **`現場`** (live shows/events) rather than flight-only phrasing so Japanese fans feel at home. Do **not** include technical hint text like `（播放時自動按次數由多到少排名）`.
6. **Q3 Naming**: Title must be **「今年最愛」** (`今年いちばんの推し`). Use warm wording (`你們之間的年度小紀錄`) instead of `陪伴標籤`.
7. **Q4 Naming & Clean Output**: Question title is **「今年有推し新發現嗎？」**; output slide title is **「今年新發現」** (`今年の新発見`) with **no subtitle sentence**.
8. **Q5 vs. Q6 Clear Separation**: Q5 is a pure typographic highlight/quote/song poster (**no photo upload**); Q6 is the pure visual **Photo of the Year** centerpiece.
9. **Q6 Photo of the Year Clean Frame**: Remove any bottom filler caption line (`呢一刻……`) and extend the translucent frame cleanly down to `y = 1585` (aligned with the Summary Card bottom safe margin).
10. **Q7 Mystery Persona, No Budget/Buddies Field & No White Circle**: Never spoil the auto-calculated persona title in the form — keep it a surprise revealed during playback. Do **not** include a wallet/budget status field or concert buddies (`連番戰友`) field. On the Persona slide output, do **not** use a solid white circle emblem — use a clean editorial Persona card with bracketed Word of the Year typography and a Next Year Wish accent block.
11. **Ceremonial Reveal Splash**: Keep the pre-playback reveal splash on screen long enough to build anticipation (~2.5s) with ambient Oshi glow and progress bar, but **without cycling teaser subtitles**.
12. **Option A Summary Card**: Keep Photo of the Year as a full-width widescreen hero banner on top and **今年最愛** as a `1:1` circular avatar below it, preventing horizontal-vs-vertical crop collisions.
13. **Enforced Character Limits**: Maintain `maxlength` and live counters on text inputs so user copy never breaks the `1080×1920` Canvas layout.
