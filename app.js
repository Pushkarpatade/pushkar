const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const EDITIONS = {
  v1: { folder: 'frames', total: 246, images: [], preloaded: false },
  v2: { folder: 'frames_v2', total: 269, images: [], preloaded: false }
};

let activeEdition = sessionStorage.getItem('portfolio_edition') || 'v1';
let currentFrame = 0;
let lastRendered = -1;
let lastEdition = '';
let videoStartTime = null;
const VIDEO_FPS = 22;

const heroCanvas = document.getElementById('hero-canvas');
const heroCtx = heroCanvas ? heroCanvas.getContext('2d', { alpha: false }) : null;
const scrollCanvas = document.getElementById('scroll-motion-canvas');
const scrollCtx = scrollCanvas ? scrollCanvas.getContext('2d', { alpha: false }) : null;
const liveFrameLabel = document.getElementById('live-frame-label');

function pad(n) {
  return String(n).padStart(3, '0');
}

let stopFrameQueue = false;

function paintCanvasBackdrop(targetCanvas, targetCtx) {
  if (!targetCanvas || !targetCtx) return;
  targetCtx.fillStyle = activeEdition === 'v2' ? '#162032' : '#dbe2ea';
  targetCtx.fillRect(0, 0, targetCanvas.width, targetCanvas.height);
}

function loadSingleFrame(key, idx) {
  const ed = EDITIONS[key];
  if (!ed || idx < 1 || idx > ed.total) return Promise.resolve();
  if (ed.images[idx - 1]) return Promise.resolve();
  return new Promise(resolve => {
    const img = new Image();
    img.decoding = 'async';
    ed.images[idx - 1] = img;
    let settled = false;
    const done = () => { if (!settled) { settled = true; resolve(); } };
    img.onload = () => {
      if (key === activeEdition && Math.abs((idx - 1) - Math.round(currentFrame)) <= 2) {
        render(Math.round(currentFrame));
      }
      done();
    };
    img.onerror = done;
    img.src = `${ed.folder}/ezgif-frame-${pad(idx)}.jpg`;
  });
}

function preloadEdition(key) {
  const ed = EDITIONS[key];
  if (!ed || ed.preloaded) return;
  ed.preloaded = true;

  // 1. Load frame #1 immediately so hero paints crisp right away without choking bandwidth
  loadSingleFrame(key, 1).then(() => {
    if (key === activeEdition) render(0);
  });

  // 2. Defer remaining frames until after window.load; use lean keyframes on mobile & subpages to cut latency ~85%
  const startStream = () => {
    if (stopFrameQueue) return;
    const isMobile = window.innerWidth <= 760;
    const isSubpage = !heroCanvas;
    const stride = isSubpage ? 12 : (isMobile ? 6 : 2);
    const order = [];
    for (let i = 1 + stride; i <= ed.total; i += stride) order.push(i);
    if (!isSubpage && !isMobile) {
      for (let i = 2; i <= ed.total; i += 2) order.push(i);
    }
    let cursor = 0;
    const workers = isMobile || isSubpage ? 2 : 3;
    const pump = () => {
      if (stopFrameQueue || cursor >= order.length) return;
      const frameIdx = order[cursor++];
      loadSingleFrame(key, frameIdx).then(pump);
    };
    for (let w = 0; w < workers; w++) pump();
  };

  if (document.readyState === 'complete') {
    setTimeout(startStream, 150);
  } else {
    window.addEventListener('load', () => setTimeout(startStream, 200), { once: true });
  }
}

function setPortfolioEdition(key) {
  if (!EDITIONS[key]) return;
  activeEdition = key;
  sessionStorage.setItem('portfolio_edition', key);
  preloadEdition(key);
  document.body.classList.toggle('v2-mode', key === 'v2');
  const label = document.getElementById('edition-toggle-label');
  if (label) label.textContent = key === 'v2' ? 'Light Studio' : 'V2 Studio';
  lastRendered = -1;
  render(Math.round(currentFrame));
}

function togglePortfolioEdition() {
  setPortfolioEdition(activeEdition === 'v1' ? 'v2' : 'v1');
}

function drawCoverOnCanvas(targetCanvas, targetCtx, img) {
  if (!targetCanvas || !targetCtx) return;
  const cw = targetCanvas.width;
  const ch = targetCanvas.height;
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;
  const scale = Math.max(cw / iw, ch / ih);
  const nw = iw * scale;
  const nh = ih * scale;
  // Slightly favor right-center on Hero so Pushkar's face aligns symmetrically with Glancer stage
  const ox = Math.round((cw - nw) / 2);
  const oy = Math.round((ch - nh) * 0.25);
  targetCtx.drawImage(img, 0, 0, iw, ih, ox, oy, Math.round(nw), Math.round(nh));
}

function drawFrameImage(img, ed, clamped) {
  drawCoverOnCanvas(heroCanvas, heroCtx, img);
  drawCoverOnCanvas(scrollCanvas, scrollCtx, img);
  if (liveFrameLabel) {
    liveFrameLabel.textContent = `${activeEdition === 'v2' ? 'V2 STUDIO' : 'LIVE STUDIO'} · ${pad(clamped + 1)}/${ed.total}`;
  }
}

function render(idx) {
  const ed = EDITIONS[activeEdition];
  if (!ed) return;
  const clamped = Math.max(0, Math.min(ed.total - 1, idx));
  const img = ed.images[clamped];
  if (img && img.complete && img.naturalWidth > 0) {
    drawFrameImage(img, ed, clamped);
    return;
  }
  for (let off = 1; off <= 35; off++) {
    const p = ed.images[clamped - off];
    const n = ed.images[clamped + off];
    if (p && p.complete && p.naturalWidth > 0) { drawFrameImage(p, ed, clamped); return; }
    if (n && n.complete && n.naturalWidth > 0) { drawFrameImage(n, ed, clamped); return; }
  }
  const f0 = ed.images[0];
  if (f0 && f0.complete && f0.naturalWidth > 0) {
    drawFrameImage(f0, ed, 0);
    return;
  }
  paintCanvasBackdrop(heroCanvas, heroCtx);
  paintCanvasBackdrop(scrollCanvas, scrollCtx);
}

function resizeCanvases() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  if (heroCanvas && heroCtx) {
    const rect = heroCanvas.parentElement.getBoundingClientRect();
    heroCanvas.width = Math.max(1, Math.round(rect.width * dpr));
    heroCanvas.height = Math.max(1, Math.round(rect.height * dpr));
    heroCtx.imageSmoothingEnabled = true;
    heroCtx.imageSmoothingQuality = 'high';
  }
  if (scrollCanvas && scrollCtx) {
    scrollCanvas.width = Math.max(1, Math.round(window.innerWidth * dpr));
    scrollCanvas.height = Math.max(1, Math.round(window.innerHeight * dpr));
    scrollCtx.imageSmoothingEnabled = true;
    scrollCtx.imageSmoothingQuality = 'high';
  }
  lastRendered = -1;
  render(Math.round(currentFrame));
}

function animLoop(now) {
  if (videoStartTime === null) videoStartTime = now;
  const ed = EDITIONS[activeEdition];
  const maxIdx = Math.max(1, ed.total - 1);

  if (!prefersReduced) {
    const elapsedSec = (now - videoStartTime) / 1000;
    const rawFrame = elapsedSec * VIDEO_FPS;
    const period = maxIdx * 2;
    const cyclePos = rawFrame % period;
    currentFrame = cyclePos <= maxIdx ? cyclePos : period - cyclePos;
  } else {
    currentFrame = 0;
  }

  const rounded = Math.max(0, Math.min(maxIdx, Math.round(currentFrame)));
  if (rounded !== lastRendered || activeEdition !== lastEdition) {
    render(rounded);
    lastRendered = rounded;
    lastEdition = activeEdition;
  }
  requestAnimationFrame(animLoop);
}

/* Scroll-Driven Floating Typography & Reveals */
function handleScroll() {
  if (prefersReduced) return;
  const vh = window.innerHeight || 900;
  document.querySelectorAll('.section-heading').forEach(h => {
    const r = h.getBoundingClientRect();
    if (r.bottom < -80 || r.top > vh + 80) return;
    const center = r.top + r.height * 0.5;
    const rel = Math.max(-1, Math.min(1, (center - vh * 0.5) / (vh * 0.6)));
    h.style.transform = `translateY(${(-rel * 8).toFixed(1)}px)`;
    const wdth = Math.round(103 + (1 - Math.abs(rel)) * 10);
    h.style.fontVariationSettings = `'wdth' ${wdth}, 'wght' 660`;
  });
}

function initScrollFloatReveals() {
  const targets = document.querySelectorAll('.intro-glass, .glass-card, .timeline-row');
  targets.forEach((el, idx) => {
    el.classList.add('scroll-float');
    el.style.transitionDelay = `${Math.min(220, (idx % 4) * 55)}ms`;
  });
  if (prefersReduced || !('IntersectionObserver' in window)) {
    targets.forEach(el => el.classList.add('is-visible'));
    return;
  }
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
  targets.forEach(el => io.observe(el));
}

/* Sliding Segmented Pill Controls (Projects Filter & Code Lab) */
function centerScrollButton(bar, btn) {
  if (!bar || !btn || bar.scrollWidth <= bar.clientWidth) return;
  const targetLeft = Math.max(0, btn.offsetLeft - (bar.clientWidth - btn.offsetWidth) / 2);
  bar.scrollTo({ left: targetLeft, behavior: prefersReduced ? 'auto' : 'smooth' });
}

function moveTabPill(pillId, targetBtn) {
  const pill = document.getElementById(pillId);
  if (!pill || !targetBtn) return;
  pill.style.width = targetBtn.offsetWidth + 'px';
  pill.style.height = targetBtn.offsetHeight + 'px';
  pill.style.transform = `translate3d(${targetBtn.offsetLeft}px, ${targetBtn.offsetTop}px, 0)`;
}

function setupTabTrack(barSelector, pillId) {
  const bar = document.querySelector(barSelector);
  if (!bar) return;
  const btns = Array.from(bar.querySelectorAll('.seg-btn'));
  let suppressHoverUntil = 0;
  const syncActive = () => {
    const active = bar.querySelector('.seg-btn.active');
    if (active) {
      moveTabPill(pillId, active);
      centerScrollButton(bar, active);
    }
  };
  requestAnimationFrame(syncActive);
  window.addEventListener('load', syncActive);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(syncActive);
  }
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(syncActive).observe(bar);
  }
  window.addEventListener('resize', syncActive);

  bar.addEventListener('click', () => {
    suppressHoverUntil = performance.now() + 450;
  });

  const canHover = window.matchMedia && window.matchMedia('(hover: hover)').matches;
  if (canHover) {
    bar.addEventListener('mouseleave', () => {
      bar.classList.remove('has-hover');
      btns.forEach(b => b.classList.remove('is-hovered'));
      syncActive();
    });
    btns.forEach(b => {
      b.addEventListener('mouseenter', () => {
        if (performance.now() < suppressHoverUntil || bar.scrollWidth > bar.clientWidth + 2) return;
        bar.classList.add('has-hover');
        btns.forEach(x => x.classList.remove('is-hovered'));
        b.classList.add('is-hovered');
        moveTabPill(pillId, b);
      });
    });
  }
}

function applyCardFilter(cat, btn, pillId, cardSelector) {
  const bar = btn.closest('.segmented-bar');
  if (bar) {
    bar.classList.remove('has-hover');
    bar.querySelectorAll('.seg-btn').forEach(b => b.classList.remove('active', 'is-hovered'));
  }
  btn.classList.add('active');
  moveTabPill(pillId, btn);
  centerScrollButton(bar, btn);
  let visIdx = 0;
  document.querySelectorAll(cardSelector).forEach(card => {
    const match = (cat === 'all' || card.dataset.category === cat);
    card.style.display = match ? 'block' : 'none';
    if (match && !prefersReduced) {
      card.animate(
        [{ opacity: 0, transform: 'translateY(16px) scale(0.97)' }, { opacity: 1, transform: 'translateY(0) scale(1)' }],
        { duration: 400, delay: visIdx * 45, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'both' }
      );
      visIdx++;
    }
  });
}

function filterProjects(cat, btn) {
  applyCardFilter(cat, btn, 'filter-pill', '.project-card');
}

function filterCertificates(cat, btn) {
  applyCardFilter(cat, btn, 'certs-pill', '.cert-card');
}

const labData = {
  agent: {
    filename: 'langgraph_redis_eval_agent.py',
    code: `class PortfolioLangGraphEngine:
    def __init__(self, cache: DualLayerCache):
        self.cache = cache  # Redis + in-memory LRU sub-5ms store
        self.graph = StateGraph(AgentState)

    async def retrieve_and_cache(self, state: AgentState):
        if cached := await self.cache.get(state["cache_key"]):
            return {**state, "cache_status": "HIT", "answer": cached["answer"]}

        # Parallel fan-out cuts retrieval latency across docs & projects
        certs, projs = await asyncio.gather(
            find_attachments_async(state["query"]),
            search_projects_async(state["query"])
        )
        return {**state, "cache_status": "MISS", "context": certs + projs}`,
    badge: 'CORE MECHANIC: LANGGRAPH + REDIS CACHE + PARALLEL FAN-OUT',
    title: 'Low-Latency Agentic AI & AI Evaluation',
    desc: 'Repeated queries (12th marks, CGPA, certificates) return in <strong>&lt;5 ms</strong> from the Redis + in-memory cache layer without wasting LLM tokens. Open-ended queries run parallel async context fan-out into Gemini + grounded AI Evaluation scoring.'
  },
  jwt: {
    filename: 'zero_trust_isolation_forest.py',
    code: `def verify_zero_trust_session(request_token: str, telemetry: DeviceContext):
    # 1. Cryptographic signature check (Ed25519)
    payload = jwt.decode(request_token, PUBLIC_KEY, algorithms=["EdDSA"])

    # 2. Random Forest + Isolation Forest Anomaly Risk Score
    risk_score = RiskEnsemble.compute_score(
        user_id=payload["sub"],
        ip=telemetry.ip,
        fingerprint=telemetry.hardware_hash
    )

    if risk_score > 0.75:
        RedisCluster.revoke_session(payload["jti"])
        raise SecurityException("Zero-Trust adaptive threshold exceeded")

    return payload`,
    badge: 'CORE MECHANIC: DYNAMIC ML RISK SCORING',
    title: 'Zero-Trust Adaptive Access Engine',
    desc: 'From my co-authored IJCRT research paper: trusting static JWT tokens leaves systems exposed to session hijacking. Pairing Random Forest and Isolation Forest models in FastAPI computes live risk coefficients and triggers instant revocation.'
  },
  vision: {
    filename: 'edge_tensor_checkout.py',
    code: `@torch.inference_mode()
def detect_and_verify_tamper(frame: np.ndarray):
    # 1. OpenCV + Quantized YOLOv8 multi-product detection
    tensor = preprocess_edge_stream(frame).to("cuda")
    predictions = edge_model(tensor)

    # 2. Replace barcode scanning with verified multi-item count
    for box in predictions.boxes:
        label = box.cls_name
        weight_delta = PhysicalSensors.get_weight_shift()
        if not WeightDatabase.matches(label, weight_delta):
            HardwareAlarm.trigger_lockdown(box.xyxy)

    return {"status": "AUTHENTICATED", "items": len(predictions)}`,
    badge: 'CORE MECHANIC: SENSOR-FUSION ANTI-TAMPER',
    title: 'Smart India Hackathon — VisionCheckout AI',
    desc: 'CV alone can be spoofed with images. By fusing multi-product YOLOv8 + OpenCV bounding tensors with physical sensor deltas, VisionCheckout eliminates traditional barcode bottlenecks while preventing retail tampering.'
  }
};

function switchLab(key, btn) {
  const bar = btn.closest('.segmented-bar');
  if (bar) {
    bar.classList.remove('has-hover');
    bar.querySelectorAll('.seg-btn').forEach(b => b.classList.remove('active', 'is-hovered'));
  }
  btn.classList.add('active');
  moveTabPill('lab-pill', btn);
  centerScrollButton(bar, btn);
  const d = labData[key];
  if (!d) return;
  const codeEl = document.getElementById('lab-code-content');
  const titleEl = document.getElementById('lab-concept-title');
  const descEl = document.getElementById('lab-concept-desc');
  document.getElementById('lab-filename').textContent = d.filename;
  codeEl.textContent = d.code;
  document.getElementById('lab-concept-badge').textContent = d.badge;
  titleEl.textContent = d.title;
  descEl.innerHTML = d.desc;
  if (!prefersReduced) {
    [codeEl, titleEl, descEl].forEach((el, i) => {
      el.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'translateY(0)' }], {
        duration: 340,
        delay: i * 40,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)'
      });
    });
  }
}

function initMagneticButtons() {
  if (prefersReduced || window.innerWidth <= 760) return;
  document.querySelectorAll('.g-cta-pill, .btn-pill-primary, .edition-switch-pill').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const r = btn.getBoundingClientRect();
      const dx = ((e.clientX - (r.left + r.width / 2)) / (r.width / 2)) * 4;
      const dy = ((e.clientY - (r.top + r.height / 2)) / (r.height / 2)) * 3;
      btn.style.transform = `translate(${dx.toFixed(1)}px, ${(dy - 2).toFixed(1)}px) scale(1.02)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });
}

async function handleContactSubmit(e) {
  e.preventDefault();
  const form = e.target;
  const name = (form.querySelector('[name="name"]')?.value || form.querySelector('input[type="text"]')?.value || '').trim();
  const email = (form.querySelector('[name="email"]')?.value || form.querySelector('input[type="email"]')?.value || '').trim();
  const role = (form.querySelector('[name="role"]')?.value || 'Recruiter Inquiry').trim();
  const message = (form.querySelector('textarea')?.value || '').trim();
  const btn = form.querySelector('button[type="submit"]');
  const statusEl = document.getElementById('contact-status');

  if (btn) btn.disabled = true;
  if (statusEl) {
    statusEl.style.display = 'block';
    statusEl.textContent = 'Sending directly to pushkarpatade97@gmail.com...';
  }

  let apiSaved = false;
  let serverChannels = {};
  try {
    const apiRes = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, role, message })
    });
    if (apiRes.ok) {
      const apiJson = await apiRes.json();
      apiSaved = apiJson.status === 'received';
      serverChannels = apiJson.channels || {};
    }
  } catch (err) {}

  let mailForwarded = Boolean(serverChannels.smtp);
  let formSubmitMsg = '';
  if (!mailForwarded) {
    try {
      const fsRes = await fetch('https://formsubmit.co/ajax/pushkarpatade97@gmail.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name,
          email,
          _subject: `Portfolio Hiring Inquiry from ${name} (${role})`,
          role,
          message
        })
      });
      const fsJson = await fsRes.json().catch(() => ({}));
      mailForwarded = fsRes.ok && (fsJson.success === true || fsJson.success === 'true');
      formSubmitMsg = fsJson.message || '';
    } catch (err) {}
  }

  const realtimePushOk = Boolean(serverChannels.ntfy || serverChannels.telegram || serverChannels.webhook);
  const mailtoHref = `mailto:pushkarpatade97@gmail.com?subject=${encodeURIComponent(`Portfolio Inquiry — ${name} (${role})`)}&body=${encodeURIComponent(`From: ${name} (${email})\nRole/Team: ${role}\n\n${message}`)}`;
  const waHref = `https://wa.me/918788324519?text=${encodeURIComponent(`Hi Pushkar, I'm ${name} (${email}) reaching out regarding ${role}: ${message}`)}`;
  if (statusEl) {
    if (mailForwarded || realtimePushOk) {
      statusEl.innerHTML = `<strong>Real-Time Alert &amp; Mail Sent!</strong> Your message was delivered toward <strong>pushkarpatade97@gmail.com</strong>. Need an instant reply? <a href="${waHref}" target="_blank" rel="noopener" style="color:#16a34a; font-weight:600;">Ping on WhatsApp &nearr;</a>`;
    } else if (apiSaved) {
      const hint = formSubmitMsg ? ` (${formSubmitMsg})` : '';
      statusEl.innerHTML = `<strong>Saved to Pushkar's Inbox!</strong>${hint} For instant direct delivery, click <a href="${waHref}" target="_blank" rel="noopener" style="color:#16a34a; font-weight:600;">WhatsApp Ping &nearr;</a> or <a href="${mailtoHref}" style="color:var(--accent); font-weight:600;">Email Directly &nearr;</a>.`;
    } else {
      statusEl.innerHTML = `<a href="${waHref}" target="_blank" rel="noopener" style="color:#16a34a; font-weight:600;">Send via WhatsApp &nearr;</a> or <a href="${mailtoHref}" style="color:var(--accent); font-weight:600;">Send via Email App &nearr;</a>.`;
    }
  } else {
    alert('Thank you! Your inquiry has been recorded for Pushkar Patade.');
  }
  if (btn) btn.disabled = false;
  form.reset();
}

window.addEventListener('DOMContentLoaded', () => {
  document.body.classList.toggle('v2-mode', activeEdition === 'v2');
  const label = document.getElementById('edition-toggle-label');
  if (label) label.textContent = activeEdition === 'v2' ? 'Light Studio' : 'V2 Studio';

  window.addEventListener('pagehide', () => { stopFrameQueue = true; });
  paintCanvasBackdrop(heroCanvas, heroCtx);
  paintCanvasBackdrop(scrollCanvas, scrollCtx);
  preloadEdition(activeEdition);

  resizeCanvases();
  window.addEventListener('resize', resizeCanvases);
  window.addEventListener('scroll', handleScroll, { passive: true });

  initScrollFloatReveals();
  initMagneticButtons();
  setupTabTrack('#projects-filter-bar', 'filter-pill');
  setupTabTrack('#certs-filter-bar', 'certs-pill');
  setupTabTrack('#lab-tabs-bar', 'lab-pill');
  const navGroup = document.querySelector('.nav-pill-group');
  const activeNav = document.querySelector('.nav-pill-group .g-pill-link.is-active');
  if (navGroup && activeNav && navGroup.scrollWidth > navGroup.clientWidth) {
    navGroup.scrollLeft = Math.max(0, activeNav.offsetLeft - (navGroup.clientWidth - activeNav.offsetWidth) / 2);
  }
  handleScroll();
  requestAnimationFrame(animLoop);
});
