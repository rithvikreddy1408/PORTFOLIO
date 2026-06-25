# Animation Enhancement Plan
**Portfolio:** Jillela Rithvik Reddy — IoT & AI Engineer  
**Stack:** Pure HTML/CSS/JS + Three.js (CDN)  
**Palette constraint:** Black (#0A0A0A) + Off-white (#F0F0F0) + Signal Orange (#F97316) only  
**Design constraint:** No glassmorphism, no blobs, no purple, no AI clichés. Keep precision/engineering aesthetic.

---

## Three.js Concept — PCB Signal Pulse System (Hero Background)

**Why this over generic particles:**  
You're an IoT/embedded engineer. Your hero background should look like a circuit board — not a startup landing page. This is the most on-brand Three.js usage possible for this profile.

**What it does:**  
A Three.js canvas fills the right half of the hero (where the CSS grid currently is). It renders a PCB-style trace network: a precise grid of nodes connected by orthogonal lines (horizontal + vertical only, like actual PCB routing). Orange "signal" pulses race along the traces in random paths, simulating data/current flow.

**Visual result:**  
- Background traces: barely visible dark lines (#282828) — almost like the CSS grid but alive  
- Signal dots: small bright orange circles that travel along trace paths with a glow trail  
- On cursor hover: nodes near the cursor light up brighter (proximity highlight)  
- On mouse move: very subtle camera parallax (2-3px shift) — just enough depth  
- No random noise. No blobs. Pure engineering geometry.

**Tech approach:**
```
THREE.WebGLRenderer (alpha: true) → transparent background
THREE.OrthographicCamera → no perspective distortion, flat 2D-ish look
LineSegments → PCB trace lines (thin, dark, 0.5px)
Points → node dots at trace intersections
Custom AnimationMixer → signal pulse dots travel along trace edges
WebGL shader (optional) → glow effect on signal dots
Fade mask: CSS mask-image on the canvas for left-edge blend
```

**Canvas placement:**
```css
#threeCanvas {
  position: absolute;
  right: 0; top: 0;
  width: 55%; height: 100%;
  z-index: 1;
  pointer-events: none;
  mask-image: linear-gradient(to right, transparent 0%, black 30%);
  -webkit-mask-image: linear-gradient(to right, transparent 0%, black 30%);
}
```

**Signal pulse behavior:**
- 8–12 pulses active simultaneously  
- Each picks a random start node → random end node  
- Path: A* or random walk along trace edges (horizontal/vertical only)  
- Speed: ~120px/sec (not too fast, not too slow)  
- Trail: 4-5 fading dots behind the lead dot (comet tail)  
- Color: #F97316 lead, rgba(249,115,22,0.4/0.2/0.1) for trail  
- On reaching a node: brief "flash" of the node (scale up, fade)  
- Respawn: new random path from that node

**Performance budget:**  
Grid: 20×14 nodes = 280 nodes. Traces: ~430 edges (horizontal + vertical). Signal objects: 12 reused. Target: 60fps on mid-range mobile.

---

## Micro-Animations — Prioritized

### Priority 1: High Impact, Do First

#### 1. Text Scramble on Hero Name Hover
When hovering over RITHVIK or REDDY, letters rapidly cycle through random uppercase chars (A-Z, 0-9, !@#) before each one "locks" in from left to right. Very "decryption" aesthetic.

```js
function scramble(el, finalText, duration=600) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%';
  let frame = 0;
  const totalFrames = duration / 16;
  const interval = setInterval(() => {
    el.textContent = finalText.split('').map((c, i) => {
      if (frame / totalFrames > i / finalText.length) return c;
      return chars[Math.floor(Math.random() * chars.length)];
    }).join('');
    if (frame++ >= totalFrames) { el.textContent = finalText; clearInterval(interval); }
  }, 16);
}
```

**Trigger:** `mouseenter` on `.hN1`, `.hN2`  
**Duration:** 600ms  
**Target element:** The text spans inside `.hLine`

---

#### 2. Magnetic Button Pull Effect
CTA buttons (.btnP, .btnO) are slightly attracted to the cursor when within 90px. Gives a "physicality" that cheap templates never have.

```js
document.querySelectorAll('.btn').forEach(btn => {
  btn.addEventListener('mousemove', e => {
    const rect = btn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = (e.clientX - cx) * 0.22; // pull strength
    const dy = (e.clientY - cy) * 0.22;
    btn.style.transform = `translate(${dx}px, ${dy}px)`;
  });
  btn.addEventListener('mouseleave', () => {
    btn.style.transition = 'transform 0.5s cubic-bezier(.16,1,.3,1)';
    btn.style.transform = '';
    setTimeout(() => btn.style.transition = '', 500);
  });
});
```

---

#### 3. Card Border Trace on Hover
On project card hover, an orange line traces around the left border (grows from top to bottom, then fades). Better than a static hover color change.

```css
.pCard::after {
  content: "";
  position: absolute;
  left: -2px; top: 0;
  width: 2px; height: 0%;
  background: var(--acc);
  transition: height 0.35s cubic-bezier(.4,0,.2,1);
}
.pCard:hover::after { height: 100%; }
```

Add to existing `.pCard::after` — no conflict since there's no existing `::after`.

---

#### 4. Panel Scroll Progress Bar
Inside each open panel, a thin orange line at the very top (sticky) grows from 0% to 100% as the user scrolls through the panel content. Shows "how far into this section you are."

```js
panels.forEach(panel => {
  const bar = panel.querySelector('.pProgress');
  panel.addEventListener('scroll', () => {
    const pct = panel.scrollTop / (panel.scrollHeight - panel.clientHeight);
    bar.style.width = Math.min(pct * 100, 100) + '%';
  });
});
```

```css
.pProgress {
  position: sticky; top: 1px; left: 0; z-index: 2;
  height: 2px; width: 0%;
  background: var(--acc);
  transition: width 0.1s linear;
  margin-bottom: -2px;
}
```

---

#### 5. Cursor Trail (Orange Square Ghosts)
5 small orange squares trail behind the cursor with staggered delays, decreasing in opacity. Reinforces the square cursor aesthetic.

```js
const trail = Array.from({length:5}, (_, i) => {
  const el = document.createElement('div');
  el.style.cssText = `
    position:fixed;z-index:9994;width:4px;height:4px;
    background:var(--acc);pointer-events:none;
    transform:translate(-50%,-50%);
    opacity:${(5-i)*0.12};border-radius:0;
    transition:left ${0.06*(i+1)}s,top ${0.06*(i+1)}s;
  `;
  document.body.appendChild(el);
  return el;
});
document.addEventListener('mousemove', e => {
  trail.forEach(sq => { sq.style.left = e.clientX+'px'; sq.style.top = e.clientY+'px'; });
});
```

---

### Priority 2: Medium Impact

#### 6. Logo Text Scramble on Hover
Hovering "RR" scrambles both letters through random chars (2-3 cycles) before reforming "RR". The blinking `_` cursor continues throughout.

**Trigger:** `mouseenter` on `#logoBtn`  
**Duration:** 400ms total, 2 scramble cycles  
**Implementation:** Same `scramble()` function as hero name, applied to `#logoBtn` text node (excluding the `::after` cursor)

---

#### 7. Timeline Signal Pulse
The vertical rail in the experience timeline (`#panel-experience .tl::before`) has an orange "ping" that travels downward every 3 seconds. Looks like a signal being sent down a wire.

```css
@keyframes tlPing {
  0%   { top: 0; opacity: 0; }
  5%   { opacity: 1; }
  95%  { opacity: 1; }
  100% { top: 100%; opacity: 0; }
}
.tl::after {
  content: "";
  position: absolute;
  left: -0.5px; top: 0;
  width: 2px; height: 20px;
  background: linear-gradient(to bottom, transparent, var(--acc), transparent);
  animation: tlPing 3.5s ease-in-out infinite;
  animation-delay: 1.5s;
}
```

---

#### 8. Form Input Border Scan on Focus
When a form input gains focus, an orange glow "scans" from left to right along the bottom of the input, then stays as a solid orange bottom border. Premium form interaction detail.

```css
.cf input, .cf textarea {
  border-bottom: 1px solid var(--b);
  position: relative;
  overflow: hidden;
}
.cf input::after, .cf textarea::after {
  content: "";
  position: absolute;
  bottom: 0; left: -100%; width: 100%; height: 1px;
  background: linear-gradient(to right, transparent, var(--acc), transparent);
  transition: left 0.4s ease;
}
.cf input:focus::after, .cf textarea:focus::after { left: 100%; }
```

Note: `::after` on `input` doesn't work. Use a wrapper div with a child span instead.

---

#### 9. Project Filter Morph Transition
When switching between All/Software/Hardware filters, hidden cards shrink-and-fade out, visible ones grow-in. Removes the harsh jump of `display:none`.

```js
function filterCards(f) {
  cards.forEach(card => {
    const match = f === 'all' || card.dataset.cat === f;
    if (!match) {
      card.style.transform = 'scale(0.95)';
      card.style.opacity = '0';
      setTimeout(() => card.classList.add('hide'), 200);
    } else {
      card.classList.remove('hide');
      requestAnimationFrame(() => {
        card.style.transform = 'scale(1)';
        card.style.opacity = '1';
      });
    }
  });
}
```

---

#### 10. Panel Open Ripple (Accent Line Pulse)
When a panel opens, the 1px orange accent line at the top briefly widens to 3px then snaps back to 1px. Small pulse that communicates the panel activation.

```css
@keyframes panelOpen {
  0%   { height: 0px; opacity: 0; }
  40%  { height: 3px; }
  100% { height: 1px; opacity: 1; }
}
.dPanel.open::before { animation: panelOpen 0.3s var(--snap) forwards; }
```

---

### Priority 3: Polish Layer

#### 11. Button Click Ripple (Square)
On `.btnP` click, a square ripple (not circle — stays on brand) expands outward from the click point.

```js
btn.addEventListener('click', e => {
  const ripple = document.createElement('span');
  const rect = btn.getBoundingClientRect();
  ripple.style.cssText = `
    position:absolute;width:4px;height:4px;background:rgba(255,255,255,0.4);
    left:${e.clientX-rect.left}px;top:${e.clientY-rect.top}px;
    transform:translate(-50%,-50%) scale(0);border-radius:0;
    animation:ripple 0.5s ease-out forwards;pointer-events:none;
  `;
  btn.style.position = 'relative';
  btn.style.overflow = 'hidden';
  btn.appendChild(ripple);
  setTimeout(() => ripple.remove(), 500);
});
```

```css
@keyframes ripple {
  to { transform: translate(-50%,-50%) scale(40); opacity: 0; }
}
```

---

#### 12. Spec Row Hover Highlight (About Panel)
In the About panel's specification sheet, hovering a `.aSpecRow` causes the key label to pulse orange momentarily and the row gets a subtle left border accent.

```css
.aSpecRow {
  border-left: 2px solid transparent;
  padding-left: 0;
  transition: border-color 0.15s, padding-left 0.15s;
}
.aSpecRow:hover { border-left-color: var(--acc); padding-left: 0.5rem; }
.aSpecRow:hover .aSpecKey { color: var(--acc); }
```

---

#### 13. Nav Button Underline Slide
Active nav button `.dBtn.act` gets an orange underline that slides in from left. More communicative than just a border change.

```css
.dBtn { position: relative; }
.dBtn::after {
  content: "";
  position: absolute;
  bottom: -1px; left: 0;
  height: 1px; width: 0%;
  background: var(--acc);
  transition: width 0.2s var(--snap);
}
.dBtn.act::after { width: 100%; }
```

---

#### 14. Stats Value "Tick" Animation
Instead of a simple linear count-up, stats values tick like an odometer — each number lands with a slight overshoot/bounce. Achieved with a custom easing on the final frame.

Replace current linear interval with `requestAnimationFrame` + custom easing:
```js
function easeOutBack(t) { const c1=1.70158,c3=c1+1; return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2); }
function animateCount(el, target, suffix, duration=1200) {
  const start = performance.now();
  function step(now) {
    const t = Math.min((now - start) / duration, 1);
    el.textContent = Math.floor(easeOutBack(t) * target) + suffix;
    if (t < 1) requestAnimationFrame(step);
    else el.textContent = target + suffix;
  }
  requestAnimationFrame(step);
}
```

---

## Execution Order

| Phase | Task | Estimated Complexity |
|-------|------|----------------------|
| 1 | PCB Signal Pulse (Three.js) | HIGH — ~4-6hrs |
| 2 | Text scramble (hero name + logo) | LOW — ~30min |
| 3 | Magnetic buttons | LOW — ~20min |
| 4 | Cursor trail squares | LOW — ~25min |
| 5 | Card border trace (::after) | LOW — ~15min |
| 6 | Panel scroll progress bar | LOW — ~20min |
| 7 | Panel open ripple | LOW — ~10min |
| 8 | Timeline signal pulse | LOW — ~20min |
| 9 | Filter morph transition | MEDIUM — ~45min |
| 10 | Form input scan effect | MEDIUM — ~30min |
| 11 | Stats tick animation | LOW — ~25min |
| 12 | Spec row hover highlight | LOW — ~10min |
| 13 | Button ripple | LOW — ~20min |
| 14 | Nav underline slide | LOW — ~10min |

**Total estimate:** ~8-10 hours for all 14 items  
**Quick wins (first 2hrs):** Items 2, 3, 4, 5, 6, 7, 8 — all CSS/JS micro-animations

---

## Three.js Implementation Notes

**CDN:**
```html
<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r158/three.min.js"></script>
```

**Canvas placement in HTML:** Add `<canvas id="threeCanvas"></canvas>` inside `<section id="home">`, before `.hContent`. The existing `#home::before` CSS grid can be removed once Three.js is live (or kept as fallback).

**Responsive:** On mobile (`max-width: 700px`), hide the Three.js canvas entirely (`display:none`). The CSS grid fallback (`#home::before`) shows instead. This keeps mobile performance intact.

**Reduced motion:** Wrap entire Three.js init in `if (!window.matchMedia('(prefers-reduced-motion:reduce)').matches)`. If reduced motion is preferred, use static CSS grid only.

**Color sync with theme:**  
Read `document.documentElement.getAttribute('data-theme')` to pick trace colors.  
Dark mode: traces `#222222`, nodes `#333333`, pulse `#F97316`  
Light mode: traces `#C4C4BF`, nodes `#A0A0A0`, pulse `#E05500`  
Re-color on theme toggle: listen to attribute changes with `MutationObserver`.

---

## What to Avoid (Anti-Clichés)

- ❌ Random particle clouds with connecting lines (seen on every AI/SaaS site)
- ❌ Floating glowing orbs or aurora blobs  
- ❌ Rotating colored spheres with rainbow gradients
- ❌ DNA helix or wave animations
- ❌ Any animation that doesn't relate to IoT/hardware engineering
- ❌ Animations longer than 800ms that make the user wait
- ❌ More than 12 concurrent animated elements (performance + cognitive load)

---

## Performance Budget

| Animation | GPU Property | Notes |
|-----------|-------------|-------|
| Three.js PCB | WebGL canvas | Use `devicePixelRatio` cap at 1.5 |
| Cursor trail | transform, opacity | 5 elements max |
| Text scramble | textContent | No layout trigger |
| Magnetic buttons | transform | `will-change: transform` on hover only |
| Card border trace | height (::after) | Use transform: scaleY instead |
| Timeline ping | transform: translateY | Pure GPU |
| Panel progress | width | Acceptable (short element) |
| Filter morph | transform, opacity | GPU-accelerated |

All animations: `@media(prefers-reduced-motion:reduce)` disables all except static states.

---

## Suggested Execution Command

Start with the micro-animations (no dependencies, immediate visible improvement):
```
Items to implement first: 2, 3, 4, 5, 6, 7, 8, 12, 13, 14
Then: 9, 10, 11 (medium complexity)
Last: Three.js PCB system (independent, can be done in isolation)
```

Confirm which items to implement, or say "do all of them" — ready to execute.
