# Full-Bleed Classical Vietnamese Lacquer Moon-Gate Hero (`#top`)

*   **Author:** Admin
*   **Status:** Proposed
*   **Date:** 2026-12-14

--------------------------------------------------------------------------------

## Overview

This document specifies the homepage hero (`#top`) redesign for the Vietnamese school-love education web application located at `C:\Users\Admin\.gemini\antigravity\scratch\phuong-ai-redesign\`. The site runs directly from disk over `file://` without a web server or build pipeline and serves Vietnamese middle and high school students alongside competition judges on `1366×768` school laptops and mobile phones (`390–520px`).

The redesign replaces the current two-column hero layout (academic headline on the left, 3D petal heart on the right) with a single-scene **Full-Bleed Classical Vietnamese Lacquer Moon-Gate + Integrated Horizontal Sill Pedestal (*Cửa Nguyệt Môn sơn mài & Bệ hoành phi ngang*)**. The entire viewport acts as an architectural doorway framing the centered WebGL 3D crimson petal heart in the upper circular aperture while seating the headline, academic topic context, primary/secondary navigation actions, and recessed right-to-left marquee inside an opaque plum-lacquer sill along the bottom edge.

## The Problem

The current homepage hero (`index.html` `#top`, `css/site.css`, `js/motion.js`, `vendor/hero3d.js`) exhibits four verified weaknesses that limit visual distinctiveness, clarity, and hardware reliability:

1. **Generic split composition with poor vertical balance:** Splitting the viewport into a left text column and right 3D heart replicates a common template structure, leaves a large unused upper-left void on `1366×768` screens, and provides no direct call-to-action to enter the four interactive projects (`#projects`) or research overview (`#overview`).
2. **Severe vertical crowding risk under real laptop viewports:** A `1366×768` school laptop leaves ~`640px` usable browser height at 100% DPI and ~`512–614px` at Windows 125% DPI scaling. Fixed navigation (`~84px`) and the bottom marquee (`~55px`) leave only `~370–500px` for the centerpiece. Stacking separate floating cards over a centered heart either clips the bottom actions or obscures the tapered lower V-tip of the heart behind spinning petals.
3. **High integrated-GPU and offline `file://` friction:** `vendor/hero3d.js` draws ~`627,200` triangles per frame (`11,200` petals × `56` triangles, `DoubleSide`, `antialias: true`, `dpr <= 1.75`) underneath a `200%` SVG noise overlay and multiple live `backdrop-filter: blur(...)` bars. Meanwhile, external Google Fonts (`index.html:11`) stall offline `file://` first paint for up to `1.8s` behind `.js-hide` (`js/motion.js:246`) and fall back to `Georgia`, which causes mismatched Windows glyphs on stacked Vietnamese diacritics.
4. **Competing copy and inconsistent identity:** The codebase mixes two brand spellings (`Phương Ái` in `<title>` vs. `Phượng ơi` in hero copy, navbar `alt`, footer, and AI chat), and repeating slogans in side inscriptions or full-contrast marquees dilutes 3-second comprehension.

**Proposed Solution:** Invert the hero layout into a 3-row CSS Grid architectural doorway (**Full-Bleed Moon-Gate + Horizontal Lacquer Sill**). Center the 3D petal heart inside the upper circular cutout (`vendor/hero3d.js` `x = 0`, elevated `y`), render glossy dark-lacquer framing with static antique-gold inline SVG hairlines (zero `backdrop-filter` and zero DOM cursor-parallax layers fighting WebGL), place clear two-tier typography plus SPA-routed CTA buttons (`data-page-target`) inside the opaque lower sill, and fix offline font startup and WebGL GPU scaling.

## Goals

*   **Unmistakable Classical Vietnamese Architectural Identity:** Deliver a centered full-bleed moon-gate doorway using the existing plum, cinnabar crimson, and antique gold palette (`css/site.css` `:root` tokens), echoing the arched gallery windows in `#projects` without neon effects or frosted glassmorphism.
*   **Complete Above-the-Fold Visibility Without Clipping:** Display the full 3D petal heart (including its lower tip), focal headline (`"Giữa miền rung động"`), research scope context, primary and secondary CTA actions, and recessed right-to-left marquee with zero text-on-petal overlap at `1366×768` (100% DPI ~`640px` height and 125% DPI compact mode ~`512–614px` height) and mobile (`390–520px`).
*   **3-Second Comprehension and Direct SPA Navigation:** Present a clear focal hierarchy with one primary CTA entering the four projects (`data-page-target="projects"`) and one subordinate link opening the research overview (`data-page-target="overview"`), both routed through `showPage()` with synced navigation state.
*   **Steady Performance and Offline `file://` Operation:** Eliminate new `backdrop-filter` or live SVG filter costs over WebGL, cap WebGL `dpr` and optimize petal vertex load for school laptops, remove the 1.8s offline font blank-screen stall, center the `.no-webgl` fallback image (`images/phoenix-branch.png`) inside the aperture, and maintain full `.ai-chat-widget` clearance.
*   **Zero Regressions to Existing Content:** Keep `C:\Users\Admin\Downloads\web thật\index.html` untouched and preserve all downstream sections (`#homeTopic`, `#homeOverview`, `#homeSupport`) and sub-pages (`#projects`, `#overview`, `#support`, including all 3 interactive project apps and the 4th upcoming project).

## Non-Goals

*   Building 3D architectural geometry inside Three.js/WebGL (doorway framing remains crisp CSS and lightweight inline SVG).
*   Redesigning downstream sections (`#homeTopic`, `#homeOverview`, `#homeSupport`), sub-pages (`#projects`, `#overview`, `#support`), or the red Vietnam flag ribbon divider.
*   Adding build pipelines, Node bundlers, external runtime CDNs, or heavy raster frame assets that break direct `file://` usage.
*   Adding vertical Vietnamese slogan columns (`câu đối` in Latin script) or DOM cursor-parallax layers on top of `#heroCanvas`.

## Open Questions

None remaining for the Technical Plan. Previously open items resolved:
*   **Doorway Geometry (Author Decision):** Full-Bleed Classical Vietnamese Lacquer Moon-Gate + Integrated Horizontal Sill Pedestal (*Cửa Nguyệt Môn tràn viền + Bệ hoành phi ngang*).
*   **21-Word Academic Title Placement (Author Decision):** Retained directly on the hero horizontal lacquer sill as a 1–2 line subtitle beneath `"Giữa miền rung động"`.
*   **Mechanical Standardizations Applied:** Visible brand standardized to **`Phượng ơi`** (matching `phuong-ai-logo.png`, navbar, footer, and AI chat, with `<title>` updated consistently); bottom right-to-left marquee recessed into the sill's base trim; `.hero-scroll` retired to preserve vertical room on `1366×768`; `.ai-chat-widget` preserved with elevated safe-zone clearance above the sill; offline typography handled via instant-skip font readiness + Windows-safe Vietnamese serif fallback (`"Times New Roman", "Cambria", serif`) without introducing external font binary downloads.

## Critical User Journeys (CUJs)

### CUJ 1: First-Time Desktop Visit on a School Laptop (`1366×768`, Offline `file://`)

*   **Given**: A student or competition judge double-clicks `index.html` directly from disk (`file://`) with no internet connection on a `1366×768` Windows laptop (at 100% or 125% DPI scaling).
*   **When**: The page finishes initial boot and hero entrance animation.
*   **Then**: The hero appears without a 1.8s blank stall; the full crimson 3D petal heart floats centered inside the gold-trimmed lacquer moon-gate aperture with its bottom tip unclipped; the horizontal lacquer sill below displays `"Giữa miền rung động"`, the full 21-word research title in crisp Vietnamese typography (no broken fallback diacritics), a primary CTA (`Khám phá 4 dự án`) and subordinate secondary CTA (`Tổng quan nghiên cứu`), and the recessed right-to-left marquee glides cleanly without colliding with `.ai-chat-widget` or clipping off-screen.

### CUJ 2: Entering Projects or Research Overview Directly from the Hero

*   **Given**: The visitor is viewing the homepage hero (`#top`).
*   **When**: The visitor clicks the primary CTA (`Khám phá 4 dự án`) or the secondary CTA (`Tổng quan nghiên cứu`), or moves the pointer across the 3D petal heart before clicking.
*   **Then**: Pointer movement over the aperture still interacts with the 3D petals (decorative frame layers do not block pointer events); clicking either CTA triggers `showPage()` via `data-page-target`, transitions smoothly to `#projects` or `#overview`, updates `aria-current="page"` in `.nav-links`, and resizes Lenis scrolling cleanly.

### CUJ 3: Mobile Visit (`390–520px`) & Degraded Environments (`.no-webgl` / `prefers-reduced-motion`)

*   **Given**: A visitor opens `index.html` on a `390–520px` touch screen, or on a device with WebGL disabled (`.no-webgl`) or `prefers-reduced-motion: reduce` enabled.
*   **When**: The homepage hero loads and the user scrolls down to `#homeTopic`.
*   **Then**: On mobile, the moon-gate frames the centered 3D heart above a compact stacked sill with zero horizontal overflow and clear separation from the fixed bottom-right AI chat button; in `.no-webgl`, `images/phoenix-branch.png` renders centered inside the moon-gate aperture; in `prefers-reduced-motion`, `.js-hide` is skipped, marquee motion pauses cleanly, and one static centered WebGL heart frame renders without scroll scrubbing conflicts.

## Technical Plan (Architecture)

### 1. Component & Z-Index Layer Architecture

The hero `<header class="hero" id="top" data-nav-section="top">` becomes a full-viewport (`height: 100svh; min-height: 512px`) 3-row CSS Grid container that decouples background 3D rendering from architectural lacquer framing and interactive foreground chrome. All decorative lacquer and gold-filigree layers use `pointer-events: none` so mouse and touch movement passes unobstructed to `#heroCanvas` (for WebGL petal repulsion).

```text
+-----------------------------------------------------------------------------+
|  [z:60 Fixed .nav]   Phượng ơi Logo                  01  02  03  [04 Hỗ trợ]|
+-----------------------------------------------------------------------------+
|  Row 1: Nav Clearance Spacer (var(--hero-nav-pad): 72px desktop / 58px mob) |
+-----------------------------------------------------------------------------+
|  Row 2 (1fr): Full-Bleed Lacquer Moon-Gate Aperture                         |
|                                                                             |
|  [z:0 .hero-floor]      Centered radial plum-crimson glow (left: 50%)       |
|  [z:1 #heroCanvas]      Centered 3D Petal Heart (x=0, y=+K*0.135)           |
|       (.hero-fallback)  Centered phoenix-branch.png when .no-webgl          |
|  [z:2 .hero-moongate]   Static full-bleed SVG/CSS lacquer screen +          |
|                         double antique-gold circular arch cutout +          |
|                         notched hồi văn corner filigree (pointer-events:none)
|                         — ZERO backdrop-filter, ZERO DOM cursor parallax    |
+-----------------------------------------------------------------------------+
|  Row 3 (auto): Integrated Horizontal Lacquer Sill Pedestal (.hero-sill)     |
|  [z:3 .hero-sill]       Opaque plum-lacquer plaque w/ double gold top rule  |
|    - Eyebrow + vermilion seal:  ❖  PHƯỢNG ƠI · ĐỀ TÀI NGHIÊN CỨU  ❖        |
|    - Focal <h1> (.hero-title):  Giữa miền rung động                         |
|    - 21-word subtitle (.hero-subtitle):                                     |
|        Nhận diện tình yêu nơi học đường: Tiếp cận đa chiều về giá trị       |
|        phát triển và các nguy cơ tiềm ẩn                                    |
|    - Actions (.hero-actions):                                               |
|        [Primary: Khám phá 4 dự án ↗] (data-page-target="projects")          |
|        [Secondary: Đọc tổng quan nghiên cứu] (data-page-target="overview")  |
|  [z:4 .hero-marquee]    Recessed RTL silk base trim (subdued contrast)      |
+-----------------------------------------------------------------------------+
                                               [z:95 .ai-chat-widget]
                                               Cleared above sill right edge
```

### 2. Responsive Vertical Height & Breakpoint Budget

To keep the unclipped 3D heart, focal title, full 21-word academic subtitle, both CTAs, and the recessed marquee inside a single screen across real school hardware, CSS custom properties scale the 3-row grid across four target viewport tiers:

| Viewport Tier | Usable Height | Row 1 (Nav Clearance) | Row 2 (Moon-Gate + 3D Heart) | Row 3 (Lacquer Sill + 21-word Subtitle + CTAs + Marquee) |
| :--- | :--- | :--- | :--- | :--- |
| **Desktop (`1440×900`)** | `900px` | `84px` | `~556px` (Heart `y = +0.135K`, `scale = min(0.245K, 0.185V)`) | `~216px` sill + `44px` marquee (`260px`) |
| **School Laptop 100% (`1366×768`)** | `~640px` | `72px` | `~348px` (Full unclipped heart + orbit) | `~180px` sill + `40px` marquee (`220px`) |
| **School Laptop 125% (`@media (max-height: 680px)`)** | `~512–614px` | `62px` | `~270–352px` (Compact heart scale `0.215K`) | `~144px` compact sill (tighter padding, 1-line compact CTAs) + `36px` marquee (`180px`) |
| **Mobile (`390–520px`, `@media (max-width: 900px)`)** | `~740–844px` | `64px` | `~340–410px` (Mobile heart `x=0, y=+0.175K`) | `~250px` stacked sill (right/bottom clearance for `.ai-chat-widget`) + `38px` marquee |

### 3. Three.js WebGL Centering & GPU Budget (`vendor/hero3d.js`)

*   **Centered Optical Coordinates:** Replace the off-center right-column transform in `xt()` (`vendor/hero3d.js:4365`):
    *   Desktop (`aspect > 1.05`): `a.position.set(0, K * 0.135, 0)` and `a.scale.setScalar(Math.min(K * 0.245, V * 0.185))` (dropping smoothly to `K * 0.215` when `window.innerHeight <= 680` so the heart's lower V-tip stays clearly above the lacquer sill).
    *   Portrait / Mobile (`aspect <= 1.05`): `a.position.set(0, K * 0.175, 0)` and `a.scale.setScalar(Math.min(V * 0.255, K * 0.185))`.
*   **Integrated GPU Headroom:**
    *   Lower renderer `setPixelRatio` cap from `1.75` to `Math.min(window.devicePixelRatio || 1, 1.35)` (reducing fragment shading load ~40% on HiDPI laptops without visible softness).
    *   Apply adaptive petal density on narrow or low-core hardware (`window.innerWidth <= 900 || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4)`): render `6,800` instanced petals with slightly larger petal size (`uSize: 0.072`) instead of `11,000` (`uSize: 0.062`), cutting vertex throughput ~38% while preserving silhouette fullness.
    *   Keep zero `backdrop-filter` and zero live SVG `<filter>` blurs on `.hero-moongate` and `.hero-sill`; build lacquer depth purely via multi-stop opaque dark gradients and crisp inline SVG strokes (`<2.5KB`).

### 4. SPA Navigation, Motion Choreography & Offline `file://` Hardening

*   **SPA CTA Routing (`index.html`):** Wire both sill actions using existing native delegation (`document.querySelectorAll("[data-page-target]")`):
    *   Primary button: `<a class="hero-cta-primary" href="#projects" data-page-target="projects">Khám phá 4 dự án <span aria-hidden="true">↗</span></a>`
    *   Secondary link: `<a class="hero-cta-secondary" href="#overview" data-page-target="overview">Tổng quan nghiên cứu</a>`
*   **FOUC `.js-hide` & GSAP Synchronization (`css/site.css`, `js/motion.js`):**
    *   Update `.js-hide` selectors to match the new hero elements (`.hero-moongate`, `.hero-sill`, `.hero-tag`, `.hero-title`, `.hero-subtitle`, `.hero-actions`, `.hero-marquee`, `.hero-canvas`).
    *   Update `heroIntro()` to reveal `#heroCanvas` -> `.hero-moongate` (subtle opacity + scale `1.04 -> 1`) -> `.hero-sill` elements (`SplitText` on short `.hero-title`, fade-up on `.hero-subtitle` and `.hero-actions`, fade-in on `.hero-marquee`).
    *   Update `scrollFx()`: remove the old `.hero-copy` upward scrub (`yPercent: -22`, which would collide with the centered heart) and the removed `.hero-scroll` ScrollTrigger; replace with a subtle downward/fade exit on `.hero-sill` (`y: 18, autoAlpha: 0.15`) and gentle expansion on `.hero-moongate` (`scale: 1.05, autoAlpha: 0.25`) as the user scrolls into `#homeTopic`.
    *   Add `.hero-cta-primary` to the existing GSAP Magnet list (`js/motion.js:85`) and delete the unused dead `heroTree` parallax block in `index.html:3651–3686`.
*   **Offline `file://` & Reduced Motion:**
    *   In `js/motion.js`, check `navigator.onLine === false`: skip waiting on `document.fonts.ready` immediately (`0ms` delay) when offline, and cap the online font race to `650ms` (down from `1800ms`).
    *   Update display/serif CSS font stacks to fall back to `"Times New Roman", "Cambria", serif` (complete Windows Vietnamese diacritic metrics) instead of `Georgia`.
    *   In `@media (prefers-reduced-motion: reduce)`, skip `.js-hide`, pause `.marquee-track`, disable `scrollFx()` scrubs, and let `hero3d.js` render a single static centered heart frame.
*   **AI Chat Safe Zone:** Place `.ai-chat-widget` at `right: 18px; bottom: 54px` on desktop (clear of the recessed `40–44px` marquee while keeping the centered `max-width: 820px` sill unobstructed on `1366px` width, with `.hero-sill` carrying responsive side clearance on narrow viewports so mobile CTAs never sit under the `54×54px` launcher).

## Alternatives Considered

### Alternative A: Tri-Fold Lacquer Folding Screen (*Bình Phong Tam Diện*)

*   **Pros**: Uses the `16:9` widescreen canvas on desktop by giving the centered 3D petal heart full vertical height in the middle panel (`~44%` width), while placing the 21-word academic title horizontally on the left lacquer wing and the CTA gateways on the right wing.
*   **Cons**: Introduces a sharp structural change between desktop 3-column layout and mobile 1-column layout; at `1366×768` with 125% Windows DPI (`~1093px` CSS width), the side wings narrow to `~280–300px`, forcing the 21-word academic title to wrap across too many lines.
*   **Reason for Rejection**: Rejected by author: selected the unified vertical-axis **Full-Bleed Moon-Gate + Integrated Horizontal Sill Pedestal** for stronger cross-device symmetry and cleaner width for horizontal Vietnamese copy.

### Alternative B: Moving the 21-Word Academic Title Off the Hero Into `#homeTopic`

*   **Pros**: Frees roughly `45–55px` of vertical height on `1366×768` screens (especially at 125% DPI), allowing a larger moon-gate cutout and poster-minimalist hero typography (`"Giữa miền rung động"` + a short 1-line tagline).
*   **Cons**: Forces competition judges and first-time visitors to scroll before seeing the full formal research title, weakening immediate academic context in the opening viewport.
*   **Reason for Rejection**: Rejected by author: required retaining the full 21-word research title directly on the hero horizontal lacquer sill so both artistic atmosphere and research scope appear on first load.

### Alternative C: Centered Circular Ring With Text Plaque Overlaid Across the Lower 3D Heart

*   **Pros**: Keeps the 3D heart centered at `y = 0` without recalculating optical elevation in `vendor/hero3d.js`.
*   **Cons**: Clips or conceals the iconic lower V-tip of the heart behind the text block, places spinning bright crimson/gold petals directly behind Vietnamese diacritics, and fails vertical height budgets at `1366×768` @ 125% DPI.
*   **Reason for Rejection**: Rejected during Goldfish multi-lens review (`egm-design`, `egm-structural`, `egm-inventive-catalyst`): violates legibility and height invariants compared to elevating the heart inside the upper moon-gate cutout above an opaque lacquer sill.

### Alternative D: Vertical Vietnamese Slogan Columns (*Câu Đối* in Latin Script) Flanking the Arch

*   **Pros**: Visually evokes traditional Vietnamese parallel couplets along the left and right edges of desktop monitors.
*   **Cons**: Stacking upright Latin letters breaks Vietnamese words into single-character columns; rotating text (`writing-mode: vertical-rl`) blurs stacked diacritics on non-Retina `1366×768` LCDs, duplicates `#homeTopic` cards and the bottom marquee verbatim, and collides with `.ai-chat-widget` on the lower right.
*   **Reason for Rejection**: Rejected during Goldfish review (`egm-comprehension`, `egm-zoom-out`, `egm-structural`): replaced with purely ornamental antique-gold lacquer corner filigree and a single vermilion seal emblem.

### Alternative E: Frosted-Glass (`backdrop-filter: blur`) Sill and Multi-Layer DOM Mouse Parallax

*   **Pros**: Mimics layered glass UI panels with reactive DOM frame movement on cursor hover.
*   **Cons**: Re-blurring a live 60fps WebGL canvas (~627k triangles) every frame drops integrated Intel UHD laptops below 20 FPS, DOM mouse parallax fights `vendor/hero3d.js`'s native petal repulsion, and frosted glass contradicts opaque glossy Vietnamese *sơn mài* lacquer aesthetics.
*   **Reason for Rejection**: Rejected during Goldfish review (`egm-design`, `egm-zoom-out`): replaced with opaque dark-lacquer gradients, crisp inline SVG gold hairlines, and architectural stillness around the living 3D heart.

--------------------------------------------------------------------------------

## Non-Functional Requirements

*   **Performance & GPU Budget:** Maintain smooth rendering on integrated Intel UHD laptops by keeping `dpr <= 1.35`, using adaptive petal counts (`6,800` on low-core/mobile), banning `backdrop-filter` and SVG filters on new hero layers, and animating only `transform` and `opacity` during intro and scroll.
*   **Offline & Zero-Server Compatibility (`file://`):** Zero `fetch()`, ES module imports, or external image dependencies for the hero doorway; decorative arch uses inline SVG and pure CSS; offline boot completes without waiting on Google Fonts CDN; `.no-webgl` centers `images/phoenix-branch.png` cleanly inside the moon-gate cutout.
*   **Isolation & Rollback:** Changes remain strictly scoped to `C:\Users\Admin\.gemini\antigravity\scratch\phuong-ai-redesign\` (`index.html`, `css/site.css`, `js/motion.js`, `vendor/hero3d.js`). Original copy at `C:\Users\Admin\Downloads\web thật\index.html` is never touched.

--------------------------------------------------------------------------------

## Detailed Implementation Plan

### Target Files to Create/Modify

#### 1. `C:\Users\Admin\.gemini\antigravity\scratch\phuong-ai-redesign\index.html` (Modify)

*   **Type / Scope**: Application Entry HTML, Hero DOM Structure, and Inline Boot Scripts.
*   **Rationale & Changes**:
    *   **Brand Standardization (`<title>`, `.hero-tag`):** Harmonize `<title>` (`Phượng ơi | Giữa miền rung động`) to match `phuong-ai-logo.png`, `.nav` logo alt text, `.footer-credit`, and `.ai-chat-kicker`.
    *   **Full-Bleed Moon-Gate Doorway & Sill Markup (`#top`):** Replace the current single `.hero-inner` left-column structure inside `<header class="hero" id="top" data-nav-section="top">` with a 3-row architectural stage:
        1. Centered `.hero-floor` background glow, `.hero-fallback` (`images/phoenix-branch.png`), and `#heroCanvas`.
        2. `.hero-moongate` non-interactive (`aria-hidden="true"`, `pointer-events: none`) architectural lacquer screen layer containing a compact inline SVG circular aperture frame (`<= 2.5KB`, double antique-gold rings and notched *hồi văn* corners—zero vertical Vietnamese text, zero `<filter>` blurs).
        3. `.hero-sill` horizontal opaque plum-lacquer pedestal sitting below the aperture, holding:
           - Compact top eyebrow (`.hero-tag`: `PHƯỢNG ƠI · ĐỀ TÀI NGHIÊN CỨU` with vermilion diamond accent).
           - Short focal `<h1>` (`.hero-title`: `"Giữa miền rung động"`).
           - Full 21-word academic subtitle (`.hero-subtitle`: `"Nhận diện tình yêu nơi học đường: Tiếp cận đa chiều về giá trị phát triển và các nguy cơ tiềm ẩn"`).
           - Action row (`.hero-actions`) containing primary SPA CTA (`href="#projects"`, `data-page-target="projects"`, label `"Khám phá 4 dự án ↗"`) and secondary SPA link (`href="#overview"`, `data-page-target="overview"`, label `"Tổng quan nghiên cứu"`).
        4. `.hero-marquee` (`Lắng nghe ❖ Thấu hiểu ❖ Giữ ranh giới ❖ Đồng hành`) recessed along the bottom trim, and remove `.hero-scroll` completely to preserve `1366×768` height.
    *   **Dead Code Cleanup (inline scripts at lines `3651–3686`):** Remove the unreferenced `heroTree = null` pointer-parallax stub and the unused `.hero-tree-background` ScrollTrigger lookup so only active hero animations run.
    *   **External Mirror Policy:** Do not touch `C:\Users\Admin\Downloads\web thật\index.html`. Keep downstream `#homeTopic`, `#homeOverview`, `#homeSupport`, `#projects`, `#overview`, `#support`, and `#aiChatWidget` markup intact.

#### 2. `C:\Users\Admin\.gemini\antigravity\scratch\phuong-ai-redesign\css\site.css` (Modify)

*   **Type / Scope**: Hero Layout, Typography, Lacquer Styling, `.js-hide` FOUC Rules, AI Chat Clearance, and Responsive Height/Width Breakpoints.
*   **Rationale & Changes**:
    *   **Font Stack Safe Fallbacks (`:root` + hero classes):** Replace `Georgia` fallback with `"Times New Roman", "Cambria", serif` so stacked Vietnamese diacritics render cleanly even offline over `file://` without CDN font files.
    *   **`.js-hide` Synchronization:** Update `.js-hide` hidden targets to `.hero-moongate`, `.hero-sill`, `.hero-tag`, `.hero-title`, `.hero-subtitle`, `.hero-actions`, `.hero-marquee`, and `.hero-canvas` so nothing flashes before GSAP's timeline starts (with `@media (prefers-reduced-motion: reduce)` showing everything immediately).
    *   **3-Row CSS Grid Stage (`.hero`):** Set `.hero` to a 3-row viewport-height grid (`--hero-nav-pad` / `minmax(0, 1fr)` / `auto`; `height: 100svh; min-height: 512px`) so Row 1 clears fixed `.nav`, Row 2 (`1fr`) gives unobstructed vertical height to `.hero-floor`, `#heroCanvas`, centered `.hero-fallback`, and `.hero-moongate`, and Row 3 (`auto`) houses `.hero-sill` and the recessed `.hero-marquee`.
    *   **Son Mai Lacquer Styling (Zero GPU Frost):** Style `.hero-moongate` and `.hero-sill` with opaque multi-stop dark plum–cinnabar gradients, double antique-gold hairline rules, notched corners echoing `.project-card`, and `pointer-events: none` on `.hero-moongate` / `.hero-floor` / `.hero-fallback`. Explicitly omit `backdrop-filter` and `filter: drop-shadow(...)` on hero aperture/sill overlays.
    *   **Focal & Academic Hierarchy:** Set `.hero-title` to wide single-line display scale (`clamp(28px, 3.6vw, 56px)`) and `.hero-subtitle` to compact, readable 1–2 line body serif (`clamp(13.5px, 1.15vw, 16px)`, `line-height: 1.48`, high-contrast `#f5ecdf`), paired with gold/crimson pill `.hero-cta-primary` and bordered `.hero-cta-secondary`.
    *   **Recessed Marquee & `.ai-chat-widget` Safe Zone:** Compact `.hero-marquee` height (`padding: 10px 0`, `border-top` gold hairline, muted cream contrast). Offset `.ai-chat-widget` on desktop to `bottom: 54px; right: 18px` (above the marquee strip and clear of the centered `max-width: 820px` sill on desktop) and give mobile `.hero-sill` extra bottom padding / button wrap so the fixed mobile launcher (`right: 12px; bottom: 54px; 54×54px`) never covers CTAs.
    *   **Viewport Height & Width Rules:** Add `@media (max-height: 680px)` (targeting `1366×768` at 125% Windows DPI scaling `~512–614px` height) to compress `--hero-nav-pad`, `.hero-sill` vertical padding, font scales, and `.hero-marquee` to `~36px`; update `@media (max-width: 900px)` and `@media (max-width: 640px)` to keep the moon-gate arch cleanly stacked above the sill with zero horizontal overflow (`overflow-x: clip`).

#### 3. `C:\Users\Admin\.gemini\antigravity\scratch\phuong-ai-redesign\vendor\hero3d.js` (Modify)

*   **Type / Scope**: Bundled Three.js 3D Heart Scene Positioning & GPU Optimization.
*   **Rationale & Changes**:
    *   **Center & Elevate Heart Inside Moon-Gate Aperture (`xt()`):** Update `xt()` so desktop (`j > 1.05`) centers horizontally (`x = 0`) and lifts the heart vertically above the lacquer sill (`y = +K * 0.135`, or `+K * 0.165` when viewport height `Bt <= 680`), with height-aware scaling `Math.min(K * 0.245, V * 0.185)` (`K * 0.215` when `Bt <= 680`) so the entire heart—including its tapered bottom V-tip—and orbital petals float inside Row 2 without clipping into `.nav` or `.hero-sill`. Keep portrait/mobile (`j <= 1.05`) centered at `(0, K * 0.175, 0)` with scale `Math.min(V * 0.255, K * 0.185)`.
    *   **Integrated Laptop GPU Headroom:**
        *   Lower `setPixelRatio` cap from `1.75` to `Math.min(window.devicePixelRatio || 1, 1.35)`.
        *   Reduce base petal `PlaneGeometry` subdivisions in `c()` from `(1, 1, 4, 7)` (56 triangles/petal) to `(1, 1, 2, 3)` (12 triangles/petal, preserving petal taper and curl while cutting triangle volume by ~78%).
        *   Set instanced main petal count `l` adaptively: `6,800` (with `uSize: 0.072`) when `window.innerWidth <= 900` or `navigator.hardwareConcurrency <= 4`, otherwise `11,000` (with `uSize: 0.062`).
    *   **Reduced Motion Compliance:** Preserve existing `prefers-reduced-motion` branch rendering one static centered frame on initial boot and on `ResizeObserver`.

#### 4. `C:\Users\Admin\.gemini\antigravity\scratch\phuong-ai-redesign\js\motion.js` (Modify)

*   **Type / Scope**: GSAP Intro Timeline, Scroll Scrubs, Magnet Targets, and Offline Boot Timing.
*   **Rationale & Changes**:
    *   **Instant Offline `file://` Reveal (`start()`):** Replace the fixed `1800ms` font race timeout at the bottom of `js/motion.js` with an online check: if `navigator.onLine === false`, resolve immediately (`0ms`) without blocking `.js-hide`; if online, cap the font race at `650ms`.
    *   **Hero Entrance (`heroIntro()`):** Synchronize targets with `.js-hide` (`.hero-canvas`, `.hero-moongate`, `.hero-sill`, `.hero-tag`, `.hero-title`, `.hero-subtitle`, `.hero-actions`, `.hero-marquee`). Animate `#heroCanvas` fade-in -> `.hero-moongate` opacity + subtle settle (`scale: 1.04 -> 1`) -> `.hero-tag` -> `SplitText` words/lines on concise `.hero-title` -> staggered reveal of `.hero-subtitle`, `.hero-actions`, and `.hero-marquee`. Remove all `.hero-scroll` references.
    *   **Scroll Exit (`scrollFx()`):** Remove the old `.hero-copy` upward scrub (`yPercent: -22`, which would push text over the centered heart) and instead animate a gentle portal opening on scroll (`.hero-moongate` slight scale-up + fade, `.hero-sill` subtle downward settle + fade as `#homeTopic` rises). Keep `#homeTopic` / `.home-ribbon-art` / `.milestone-strip` scroll triggers untouched.
    *   **Magnet Target Sync:** Add `.hero-cta-primary` to the GSAP `Magnet` selector list so cursor-follow elasticity matches `.text-link` and `.project-card-action`.

### Verification Plan

*   **Syntax, DOM & CSS Static Integrity Checks:**
    *   Run `node --check` on `./vendor/hero3d.js` and `./js/motion.js` plus `vm.Script` syntax verification on all inline `<script>` blocks extracted from `./index.html`.
    *   Verify balanced CSS braces (`{` === `}`), balanced HTML `<section>` tags, no broken `getElementById(...)` references, presence of `data-page-target="projects"` and `data-page-target="overview"` on the hero CTAs, removal of dead `heroTree` stubs, and zero changes to `C:\Users\Admin\Downloads\web thật\index.html`.
*   **Headless Edge Offline `file://` Visual & Functional Verification:**
    *   Launch Microsoft Edge (`msedge.exe` headless via `Start-Process -Wait`, `--allow-file-access-from-files`, `--use-angle=swiftshader`) directly against `file:///.../index.html` and inspect rendered PNG screenshots across all critical tiers:
        1. **`1440×900` (Standard Desktop):** Verify moon-gate symmetry, centered 3D heart clearance above sill, crisp title/subtitle/CTAs, recessed RTL marquee, and `.ai-chat-widget` clearance.
        2. **`1366×768` (School Laptop 100% DPI):** Confirm complete above-the-fold framing with unclipped heart V-tip and no text-on-petal overlap.
        3. **`1093×614` (`1366×768` @ 125% DPI Compact Mode):** Confirm `@media (max-height: 680px)` compresses sill/marquee cleanly with zero vertical clipping of CTAs or heart crown.
        4. **`520×844` & `390px` (Mobile Responsive Layout):** Verify stacked moon-gate + sill, zero horizontal scroll (`scrollWidth <= innerWidth`), readable CTAs clear of the mobile `.ai-chat-widget`, and clean downstream transitions (`#projects`, `#homeTopic`).
    *   Verify degraded/interactive states via automated headless checks:
        *   **Offline Boot:** Confirm `.js-hide` clears cleanly without hanging for `1.8s`.
        *   **SPA CTA Routing:** Trigger clicks on primary CTA (`Khám phá 4 dự án`) and secondary CTA (`Tổng quan nghiên cứu`) to verify `#projects` / `#overview` unhide and `.nav-links` `aria-current="page"` updates.
        *   **`.no-webgl` & `prefers-reduced-motion`:** Verify `.hero.no-webgl` displays `.hero-fallback` (`images/phoenix-branch.png`) centered in the aperture, and `prefers-reduced-motion: reduce` disables animations cleanly with a static 3D frame.

--------------------------------------------------------------------------------

<!-- Provenance: Indicates initial structural drafting via EGM. -->

*Drafted with EGM*
