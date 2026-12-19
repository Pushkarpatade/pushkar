/* Unified LangGraph + Dual-Layer Cache + Real-Time Gemini Live WebSocket Voice Agent */
(function () {
  if (document.getElementById('pushkar-ai-root')) return;

  const root = document.createElement('div');
  root.id = 'pushkar-ai-root';
  root.innerHTML = `
    <div class="ai-fab-group">
      <button type="button" class="ai-voice-fab" id="ai-voice-quick-btn" title="Start Real-Time Gemini Live Voice Call (Any Language)">
        <i class="fa-solid fa-microphone"></i>
      </button>
      <button type="button" class="ai-fab-btn" id="ai-toggle-btn">
        <span class="ai-fab-dot"></span>
        <span>Ask Pushkar AI</span>
        <i class="fa-solid fa-sparkles"></i>
      </button>
    </div>

    <!-- Real-Time Bidirectional Gemini Live Voice Call Stage -->
    <div class="voice-modal-backdrop" id="voice-call-backdrop" aria-hidden="true">
      <div class="voice-call-stage" role="dialog" aria-label="Pushkar Real-Time Gemini Live Voice Agent">
        <div class="voice-stage-top">
          <div class="voice-live-pill">
            <span class="voice-live-dot"></span>
            <span id="voice-state-label">CONNECTING &bull; GEMINI LIVE</span>
          </div>
          <button type="button" class="ai-icon-btn" id="voice-close-x" title="Close Voice Call">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>

        <div class="voice-orb-wrap">
          <div class="voice-orb" id="voice-orb" data-state="idle">
            <div class="voice-orb-core"></div>
            <div class="voice-wave-bars">
              <span></span><span></span><span></span><span></span><span></span>
            </div>
          </div>
          <div class="voice-caption-title">Pushkar Patade — Live Voice AI</div>
          <div class="voice-mode-pills">
            <button type="button" class="voice-mode-pill is-on" id="voice-lowvoice-btn" title="Boosts quiet voices and whispers cleanly">
              <i class="fa-solid fa-ear-listen"></i>
              <span id="voice-lowvoice-label">Low Voice: ON</span>
            </button>
            <button type="button" class="voice-mode-pill" id="voice-lownet-btn" title="Uses compressed chunked voice + Redis cache for weak networks">
              <i class="fa-solid fa-signal"></i>
              <span id="voice-lownet-label">Network: Auto</span>
            </button>
          </div>
          <div class="voice-transcript-box" id="voice-transcript-box">
            Hearing ready — speak naturally in English, Hindi, or any language.
          </div>
          <div class="voice-att-holder" id="voice-att-holder"></div>
          <div class="voice-tel-line" id="voice-tel-line">Gemini 2.5 Native Audio Live &bull; Bidirectional PCM Streaming</div>
        </div>

        <form class="ai-input-bar" id="voice-text-fallback-form" style="border:1px solid var(--hairline); border-radius:999px; margin-bottom:14px; padding:4px 6px;">
          <input type="text" id="voice-text-input" placeholder="Or type a message in live voice call..." autocomplete="off" style="border:none; height:34px;" />
          <button type="submit" class="ai-send-btn" style="width:34px; height:34px;" title="Send to Live Voice">
            <i class="fa-solid fa-arrow-up"></i>
          </button>
        </form>

        <div class="voice-controls-row">
          <button type="button" class="voice-ctrl-btn" id="voice-mute-btn">
            <i class="fa-solid fa-microphone"></i>
            <span id="voice-mute-label">Mic Live</span>
          </button>
          <button type="button" class="voice-ctrl-btn voice-ctrl-danger" id="voice-end-btn">
            <i class="fa-solid fa-phone-slash"></i>
            <span>End Call</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Text + Cache Telemetry + Document Cards Drawer -->
    <aside class="ai-drawer" id="ai-drawer" aria-label="Pushkar Patade AI Assistant">
      <div class="ai-drawer-head">
        <div>
          <div class="ai-title-row">
            <span class="ai-fab-dot"></span>
            <strong>Pushkar AI Agent</strong>
            <span class="ai-chip-mini">LangGraph &bull; Cache</span>
          </div>
          <div class="ai-subtitle" id="ai-engine-status">Sub-5ms Cache + Parallel RAG + Live Voice</div>
        </div>
        <div class="ai-head-actions">
          <button type="button" class="ai-icon-btn" id="ai-open-call-btn" title="Start Real-Time Voice Call">
            <i class="fa-solid fa-headset"></i>
          </button>
          <button type="button" class="ai-icon-btn" id="ai-tts-toggle" title="Toggle Spoken Replies in Chat">
            <i class="fa-solid fa-volume-xmark"></i>
          </button>
          <button type="button" class="ai-icon-btn" id="ai-close-btn" title="Close">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
      </div>

      <div class="ai-quick-chips">
        <button type="button" class="ai-quick-chip" data-q="What is your CGPA?">CGPA</button>
        <button type="button" class="ai-quick-chip" data-q="What is your 12th score?">12th Score (69.9)</button>
        <button type="button" class="ai-quick-chip" data-q="What is your 10th score?">10th Marksheet</button>
        <button type="button" class="ai-quick-chip" data-q="Give me your Resume PDF">Resume PDF</button>
        <button type="button" class="ai-quick-chip" data-q="What problems can you solve for our AI engineering team?">Problems I Solve</button>
      </div>

      <div class="ai-messages" id="ai-messages">
        <div class="ai-msg ai-msg-bot">
          <div class="ai-msg-body">
            Hello! This is me, <strong>Pushkar Patade</strong> — AI/ML, Agentic AI &amp; LLM Security Engineer. How can I help you today? Ask me anything specific or tap the microphone for a <strong>real-time voice conversation in any language</strong>!
          </div>
        </div>
      </div>

      <form class="ai-input-bar" id="ai-chat-form">
        <button type="button" class="ai-mic-btn" id="ai-mic-btn" title="Start Live Voice Call">
          <i class="fa-solid fa-microphone"></i>
        </button>
        <input type="text" id="ai-chat-input" placeholder="Ask CGPA, 12th score, AI Guardrails..." autocomplete="off" />
        <button type="submit" class="ai-send-btn" title="Send">
          <i class="fa-solid fa-arrow-up"></i>
        </button>
      </form>
    </aside>
  `;
  document.body.appendChild(root);

  const drawer = document.getElementById('ai-drawer');
  const toggleBtn = document.getElementById('ai-toggle-btn');
  const closeBtn = document.getElementById('ai-close-btn');
  const openCallBtn = document.getElementById('ai-open-call-btn');
  const quickVoiceBtn = document.getElementById('ai-voice-quick-btn');
  const form = document.getElementById('ai-chat-form');
  const input = document.getElementById('ai-chat-input');
  const msgList = document.getElementById('ai-messages');
  const micBtn = document.getElementById('ai-mic-btn');
  const ttsBtn = document.getElementById('ai-tts-toggle');

  const callBackdrop = document.getElementById('voice-call-backdrop');
  const voiceOrb = document.getElementById('voice-orb');
  const voiceStateLabel = document.getElementById('voice-state-label');
  const voiceTranscriptBox = document.getElementById('voice-transcript-box');
  const voiceAttHolder = document.getElementById('voice-att-holder');
  const voiceTelLine = document.getElementById('voice-tel-line');
  const voiceMuteBtn = document.getElementById('voice-mute-btn');
  const voiceMuteLabel = document.getElementById('voice-mute-label');
  const voiceEndBtn = document.getElementById('voice-end-btn');
  const voiceCloseX = document.getElementById('voice-close-x');
  const voiceTextForm = document.getElementById('voice-text-fallback-form');
  const voiceTextInput = document.getElementById('voice-text-input');
  const voiceLowVoiceBtn = document.getElementById('voice-lowvoice-btn');
  const voiceLowVoiceLabel = document.getElementById('voice-lowvoice-label');
  const voiceLowNetBtn = document.getElementById('voice-lownet-btn');
  const voiceLowNetLabel = document.getElementById('voice-lownet-label');

  let ttsEnabled = false;
  let currentAudio = null;

  function setDrawerOpen(open) {
    drawer.classList.toggle('is-open', open);
    if (open) setTimeout(() => input && input.focus(), 160);
  }

  toggleBtn.addEventListener('click', () => setDrawerOpen(!drawer.classList.contains('is-open')));
  closeBtn.addEventListener('click', () => setDrawerOpen(false));

  ttsBtn.addEventListener('click', () => {
    ttsEnabled = !ttsEnabled;
    ttsBtn.classList.toggle('is-active', ttsEnabled);
    ttsBtn.innerHTML = ttsEnabled
      ? '<i class="fa-solid fa-volume-high"></i>'
      : '<i class="fa-solid fa-volume-xmark"></i>';
    if (!ttsEnabled) stopChatAudio();
  });

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function formatAnswer(raw) {
    return escapeHtml(raw)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/(https?:\/\/[^\s<)]+)/g, '<a href="$1" target="_blank" style="color:var(--accent); text-decoration:underline; word-break:break-all;">$1</a>')
      .replace(/\n/g, '<br/>');
  }

  function buildAttachmentsHtml(attachments) {
    if (!Array.isArray(attachments) || !attachments.length) return '';
    return '<div class="ai-att-list">' + attachments.map(att => {
      const isImg = att.type === 'image';
      const isWeb = att.type === 'web';
      const sub = isWeb ? 'Live Working App &bull; Launch' : (isImg ? 'Image Preview &bull; View Full' : 'PDF Document &bull; Open / Download');
      const icon = isWeb ? 'fa-globe' : (isImg ? 'fa-image' : 'fa-file-pdf');
      return `
        <a href="${att.url}" target="_blank" class="ai-att-card">
          <img src="${att.thumb || att.url}" alt="${escapeHtml(att.title)}" />
          <div class="ai-att-meta">
            <div class="ai-att-title">${escapeHtml(att.title)}</div>
            <div class="ai-att-sub">${sub}</div>
          </div>
          <i class="fa-solid ${icon}" style="color:var(--accent); font-size:15px;"></i>
        </a>
      `;
    }).join('') + '</div>';
  }

  function appendMessage(role, htmlBody, attachments, telemetry) {
    const wrap = document.createElement('div');
    wrap.className = `ai-msg ${role === 'user' ? 'ai-msg-user' : 'ai-msg-bot'}`;
    const attHtml = buildAttachmentsHtml(attachments);
    let telHtml = '';
    if (telemetry) {
      telHtml = `
        <div class="ai-telemetry">
          <span>${escapeHtml(telemetry.cache_status || 'LIVE')}</span> &bull;
          <span>${telemetry.latency_ms ?? 0} ms</span> &bull;
          <span>Eval ${telemetry.eval_score ?? 0.95}</span> &bull;
          <span>${escapeHtml(telemetry.model || 'langgraph')}</span>
        </div>
      `;
    }
    wrap.innerHTML = `<div class="ai-msg-body">${htmlBody}${attHtml}${telHtml}</div>`;
    msgList.appendChild(wrap);
    msgList.scrollTop = msgList.scrollHeight;
  }

  function stopChatAudio() {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio = null;
    }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  }

  function speakTextInChat(audioB64, mime, fallbackText) {
    stopChatAudio();
    if (audioB64) {
      const a = new Audio(`data:${mime || 'audio/wav'};base64,${audioB64}`);
      currentAudio = a;
      a.play().catch(() => speakBrowserQuick(fallbackText));
      return;
    }
    speakBrowserQuick(fallbackText);
  }

  function speakBrowserQuick(text) {
    if (!('speechSynthesis' in window)) return;
    const clean = String(text || '').replace(/\*\*/g, '').replace(/[•*_`]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!clean) return;
    const u = new SpeechSynthesisUtterance(clean);
    u.rate = 1.05;
    window.speechSynthesis.speak(u);
  }

  async function sendQuery(text) {
    const q = text.trim();
    if (!q) return;
    setDrawerOpen(true);
    appendMessage('user', escapeHtml(q));

    const loading = document.createElement('div');
    loading.className = 'ai-msg ai-msg-bot';
    loading.innerHTML = '<div class="ai-msg-body">Running LangGraph parallel retrieval &amp; cache...</div>';
    msgList.appendChild(loading);
    msgList.scrollTop = msgList.scrollHeight;

    try {
      const endpoint = ttsEnabled ? '/api/voice-turn' : '/api/chat';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q })
      });
      const data = await res.json();
      loading.remove();
      appendMessage('bot', formatAnswer(data.answer || 'No response'), data.attachments || [], data.telemetry);
      if (ttsEnabled) speakTextInChat(data.audio_b64, data.mime_type, data.answer || '');
    } catch (err) {
      loading.remove();
      appendMessage('bot', 'Could not reach the AI backend right now — please retry in a moment.');
    }
  }

  /* =========================================================
     REAL-TIME GEMINI LIVE BIDIRECTIONAL PCM WEBSOCKET CALL
     ========================================================= */
  let callActive = false;
  let liveWs = null;
  let audioCtx = null;
  let micStream = null;
  let micSource = null;
  let micCompressor = null;
  let micProcessor = null;
  let isMuted = false;
  let lowVoiceMode = true;
  let lowNetMode = false;
  let wsReconnectAttempts = 0;
  let nextPlayTime = 0;
  let activeSources = [];
  let workletNode = null;
  let workletPlaying = false;
  let workletBlobUrl = null;
  let userTranscriptAccum = '';
  let aiTranscriptAccum = '';
  let turnCompletedFlag = false;
  let geminiTurnFinished = true;
  let awaitingAiResponse = false;
  let pendingTurnAudioBytes = 0;
  let aiWatchdogTimer = null;
  let activeUtteranceChunks = [];
  let fallbackAudioEl = null;
  let cachedHearingPrompt = null;
  const localVoiceTurnCache = new Map();
  const HEARING_IDLE_MSG = 'I am hearing you, you can talk now.';

  const PCM_WORKLET_SOURCE = `
class PcmStreamPlayer extends AudioWorkletProcessor {
  constructor() {
    super();
    this.step = 24000 / sampleRate;
    this.cap = 240000;
    this.buf = new Float32Array(this.cap);
    this.rPos = 0;
    this.wPos = 0;
    this.count = 0;
    this.readIdx = 0;
    // Smooth 180ms adaptive jitter buffer (starts snappy, absorbs Wi-Fi/4G bursts)
    this.prebuf = Math.floor(24000 * 0.18);
    this.buffering = true;
    this.playing = false;
    this.turnFlushed = false;
    this.tick = 0;
    this.fadeIn = 0;
    this.lastOut = 0;

    this.port.onmessage = (e) => {
      const d = e.data;
      if (d && d.type === 'clear') {
        this.rPos = 0; this.wPos = 0; this.count = 0; this.readIdx = 0; this.buffering = true; this.turnFlushed = false; this.lastOut = 0;
        if (this.playing) {
          this.playing = false;
          this.port.postMessage({ type: 'playback', active: false, drained: true, level: 0 });
        }
        return;
      }
      if (d && d.type === 'flush') {
        this.turnFlushed = true;
        if (this.count > 0 && this.buffering) {
          this.buffering = false;
          this.readIdx = 0;
          this.fadeIn = 64;
          if (!this.playing) {
            this.playing = true;
            this.port.postMessage({ type: 'playback', active: true, drained: false, level: 0.3 });
          }
        } else if (this.count === 0) {
          this.playing = false;
          this.port.postMessage({ type: 'playback', active: false, drained: true, level: 0 });
        }
        return;
      }
      if (d instanceof ArrayBuffer || ArrayBuffer.isView(d)) {
        this.turnFlushed = false;
        const view = d instanceof Int16Array ? d : new Int16Array(d.buffer || d);
        for (let i = 0; i < view.length; i++) {
          if (this.count >= this.cap) {
            this.rPos = (this.rPos + 1) % this.cap;
            this.count--;
          }
          this.buf[this.wPos] = view[i] / 32768.0;
          this.wPos = (this.wPos + 1) % this.cap;
          this.count++;
        }
      }
    };
  }

  process(_inputs, outputs) {
    const out = outputs[0][0];
    if (!out) return true;

    if (this.buffering) {
      if (this.count >= this.prebuf || (this.turnFlushed && this.count > 0)) {
        this.buffering = false;
        this.readIdx = 0;
        this.fadeIn = 64;
        if (!this.playing) {
          this.playing = true;
          this.port.postMessage({ type: 'playback', active: true, drained: false, level: 0.3 });
        }
      } else {
        for (let i = 0; i < out.length; i++) {
          this.lastOut *= 0.86;
          out[i] = this.lastOut;
        }
        if (this.playing) {
          this.playing = false;
          this.port.postMessage({ type: 'playback', active: false, drained: this.turnFlushed && this.count === 0, level: 0 });
        }
        return true;
      }
    }

    let rmsSum = 0;
    let hadAudio = false;
    for (let i = 0; i < out.length; i++) {
      if (this.count > 0) {
        const intPart = Math.floor(this.readIdx);
        const frac = this.readIdx - intPart;
        const p0 = (this.rPos + intPart) % this.cap;
        const p1 = intPart + 1 < this.count ? (this.rPos + intPart + 1) % this.cap : p0;
        let sample = this.buf[p0] + frac * (this.buf[p1] - this.buf[p0]);
        if (this.fadeIn > 0) {
          sample *= (65 - this.fadeIn) / 65;
          this.fadeIn--;
        }
        out[i] = sample;
        this.lastOut = sample;
        rmsSum += sample * sample;
        hadAudio = true;

        this.readIdx += this.step;
        const adv = Math.floor(this.readIdx);
        if (adv > 0) {
          const take = Math.min(adv, this.count);
          this.rPos = (this.rPos + take) % this.cap;
          this.count -= take;
          this.readIdx -= take;
        }
      } else {
        this.lastOut *= 0.86;
        out[i] = this.lastOut;
        this.buffering = true;
      }
    }

    this.tick++;
    if (!hadAudio && this.playing) {
      this.playing = false;
      const isDrained = this.turnFlushed && this.count === 0;
      this.port.postMessage({ type: 'playback', active: false, drained: isDrained, level: 0 });
    } else if (hadAudio && (this.tick % 4 === 0)) {
      const level = Math.min(1, Math.sqrt(rmsSum / out.length) * 4.5);
      this.port.postMessage({ type: 'playback', active: true, drained: false, level });
    }
    return true;
  }
}
registerProcessor('pushkar-pcm-player', PcmStreamPlayer);
`;

  // Edge VAD (Noise Gate + Pre-Roll + 450ms Fast Flush + Non-Overlapping Turn Queue + 5s Guardrail)
  let isUserSpeaking = false;
  let noiseFloor = 0.008;
  let lastVoiceAt = 0;
  let loudHoldCount = 0;
  let queueHoldCount = 0;
  let echoGuardUntil = 0;
  let utterancePeakRms = 0;
  let preRollRing = [];
  let queuedMicPcm = [];
  let isQueueRecording = false;
  let lastQueuedVoiceAt = 0;
  let queuedTextPrompt = '';
  const PRE_ROLL_MAX = 6;
  const FAST_END_MS = 750;
  const IDLE_GUARDRAIL_MS = 9500;
  const RESPONSE_WATCHDOG_MS = 4800;
  let idleTimer = null;
  let idleCheckinCount = 0;
  let drainSafetyTimer = null;

  function clearDrainSafetyTimer() {
    if (drainSafetyTimer) {
      clearTimeout(drainSafetyTimer);
      drainSafetyTimer = null;
    }
  }

  function clearAiWatchdog() {
    if (aiWatchdogTimer) {
      clearTimeout(aiWatchdogTimer);
      aiWatchdogTimer = null;
    }
  }

  function startAiWatchdog() {
    clearAiWatchdog();
    aiWatchdogTimer = setTimeout(() => {
      aiWatchdogTimer = null;
      if (!callActive || !awaitingAiResponse) return;
      // Gemini Live stalled or dropped quiet frame -> never freeze! Recover via cached chunk turn.
      const savedChunks = activeUtteranceChunks.slice();
      activeUtteranceChunks = [];
      awaitingAiResponse = false;
      geminiTurnFinished = true;
      if (savedChunks.length >= 3) {
        runChunkedCachedTurn(null, savedChunks, true);
      } else {
        setVoiceState(isMuted ? 'idle' : 'listening', isMuted ? 'MIC MUTED • TYPE OR UNMUTE' : 'HEARING... TALK NOW');
        scheduleIdleGuardrail();
      }
    }, RESPONSE_WATCHDOG_MS);
  }

  function encodeWav16kBase64(pcmBuffers) {
    let totalSamples = 0;
    const views = pcmBuffers.map(b => new Int16Array(b));
    for (const v of views) totalSamples += v.length;
    const dataBytes = totalSamples * 2;
    const buf = new ArrayBuffer(44 + dataBytes);
    const dv = new DataView(buf);
    const writeStr = (off, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(off + i, s.charCodeAt(i)); };
    writeStr(0, 'RIFF');
    dv.setUint32(4, 36 + dataBytes, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    dv.setUint32(16, 16, true);
    dv.setUint16(20, 1, true);
    dv.setUint16(22, 1, true);
    dv.setUint32(24, 16000, true);
    dv.setUint32(28, 32000, true);
    dv.setUint16(32, 2, true);
    dv.setUint16(34, 16, true);
    writeStr(36, 'data');
    dv.setUint32(40, dataBytes, true);
    let offset = 44;
    for (const v of views) {
      for (let i = 0; i < v.length; i++) {
        dv.setInt16(offset, v[i], true);
        offset += 2;
      }
    }
    const u8 = new Uint8Array(buf);
    let bin = '';
    const step = 8192;
    for (let i = 0; i < u8.length; i += step) {
      bin += String.fromCharCode.apply(null, u8.subarray(i, i + step));
    }
    return btoa(bin);
  }

  async function prewarmHearingPrompt() {
    if (cachedHearingPrompt) return;
    try {
      const res = await fetch('/api/voice-tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: HEARING_IDLE_MSG, voice_name: 'Puck' })
      });
      const data = await res.json();
      if (data && data.audio_b64) {
        cachedHearingPrompt = { b64: data.audio_b64, mime: data.mime_type || 'audio/wav' };
      }
    } catch (e) {}
  }

  function playFallbackAudioAndResume(audioB64, mimeType, textFallback, isSilencePrompt) {
    if (!callActive) return;
    clearIdleGuardrail();
    awaitingAiResponse = true;
    geminiTurnFinished = false;
    setVoiceState('speaking', isSilencePrompt ? 'HEARING PROMPT • TALK NOW' : 'ANSWERING PHRASE...');

    const finishPhrase = () => {
      fallbackAudioEl = null;
      if (!callActive) return;
      echoGuardUntil = performance.now() + 450;
      awaitingAiResponse = false;
      geminiTurnFinished = true;
      isUserSpeaking = false;
      loudHoldCount = 0;
      if (queuedTextPrompt || (queuedMicPcm.length >= 12 && !isQueueRecording)) {
        setTimeout(flushQueuedTurn, 120);
      } else {
        queuedMicPcm = [];
        isQueueRecording = false;
        queueHoldCount = 0;
        setVoiceState(isMuted ? 'idle' : 'listening', isMuted ? 'MIC MUTED • TYPE OR UNMUTE' : 'HEARING... TALK NOW');
        scheduleIdleGuardrail();
      }
    };

    if (audioB64) {
      try {
        if (fallbackAudioEl) { fallbackAudioEl.pause(); fallbackAudioEl = null; }
        const a = new Audio(`data:${mimeType || 'audio/wav'};base64,${audioB64}`);
        fallbackAudioEl = a;
        a.onended = finishPhrase;
        a.onerror = () => speakWithWebSpeech(textFallback, finishPhrase);
        a.play().catch(() => speakWithWebSpeech(textFallback, finishPhrase));
        return;
      } catch (e) {}
    }
    speakWithWebSpeech(textFallback, finishPhrase);
  }

  function speakWithWebSpeech(txt, onDone) {
    let finished = false;
    const safeDone = () => {
      if (finished) return;
      finished = true;
      onDone();
    };
    if (!('speechSynthesis' in window) || !txt) { safeDone(); return; }
    const clean = String(txt).replace(/\*\*/g, '').replace(/[•*_`#]/g, ' ').trim();
    const maxSpeechMs = Math.min(9500, Math.max(2200, clean.length * 75));
    const safety = setTimeout(safeDone, maxSpeechMs);
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(clean);
      u.rate = 0.96;
      u.onend = () => { clearTimeout(safety); safeDone(); };
      u.onerror = () => { clearTimeout(safety); safeDone(); };
      window.speechSynthesis.speak(u);
    } catch (e) {
      clearTimeout(safety);
      safeDone();
    }
  }

  async function runChunkedCachedTurn(textQuery, pcmChunks, autoRecovered) {
    if (!callActive) return;
    clearIdleGuardrail();
    clearAiWatchdog();
    awaitingAiResponse = true;
    geminiTurnFinished = false;
    setVoiceState('thinking', autoRecovered ? 'RECOVERING VIA CACHE...' : 'LOW-NET CACHE • THINKING...');

    const normKey = textQuery ? textQuery.toLowerCase().replace(/[^\w\s]/g, '').replace(/\s+/g, ' ').trim() : '';
    if (normKey && localVoiceTurnCache.has(normKey)) {
      const cached = localVoiceTurnCache.get(normKey);
      userTranscriptAccum = textQuery;
      aiTranscriptAccum = cached.answer;
      updateTranscriptView();
      if (cached.attachments) voiceAttHolder.innerHTML = buildAttachmentsHtml(cached.attachments);
      voiceTelLine.textContent = 'Client Audio Cache HIT (0ms) • Offline-Ready';
      playFallbackAudioAndResume(cached.audio_b64, cached.mime_type, cached.answer, false);
      return;
    }

    try {
      const payload = textQuery
        ? { query: textQuery, voice_name: 'Puck' }
        : { audio_b64: encodeWav16kBase64(pcmChunks || []), audio_mime: 'audio/wav', voice_name: 'Puck' };
      const res = await fetch('/api/voice-turn', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!callActive) return;

      const tTxt = data.transcript || textQuery || '(voice chunk)';
      const ans = data.answer || "I am hearing you, could you please repeat that once?";
      userTranscriptAccum = tTxt;
      aiTranscriptAccum = ans;
      updateTranscriptView();
      if (data.attachments && data.attachments.length) {
        voiceAttHolder.innerHTML = buildAttachmentsHtml(data.attachments);
      }
      const cacheTag = (data.telemetry && data.telemetry.cache_status) || 'CACHE';
      const ttsTag = data.tts_cache || 'TTS';
      voiceTelLine.textContent = `Chunk Mode · ${cacheTag} + Audio ${ttsTag} · ${(data.telemetry && data.telemetry.latency_ms) ?? 0}ms`;

      const storeKey = tTxt.toLowerCase().replace(/[^\w\s]/g, '').replace(/\s+/g, ' ').trim();
      if (storeKey && data.audio_b64) {
        localVoiceTurnCache.set(storeKey, { answer: ans, audio_b64: data.audio_b64, mime_type: data.mime_type, attachments: data.attachments || [] });
      }
      playFallbackAudioAndResume(data.audio_b64, data.mime_type, ans, false);
    } catch (e) {
      awaitingAiResponse = false;
      geminiTurnFinished = true;
      setVoiceState(isMuted ? 'idle' : 'listening', 'WEAK NETWORK • RETRY OR TYPE');
      scheduleIdleGuardrail();
    }
  }

  function flushQueuedTurn() {
    if (!callActive) return;
    if (isAiCurrentlyPlaying() || awaitingAiResponse || !geminiTurnFinished) return;

    const wsReady = !lowNetMode && liveWs && liveWs.readyState === WebSocket.OPEN;

    if (queuedTextPrompt) {
      const txt = queuedTextPrompt;
      queuedTextPrompt = '';
      queuedMicPcm = [];
      isQueueRecording = false;
      if (!wsReady) {
        runChunkedCachedTurn(txt, null, false);
        return;
      }
      awaitingAiResponse = true;
      geminiTurnFinished = false;
      userTranscriptAccum = txt;
      aiTranscriptAccum = '';
      updateTranscriptView();
      setVoiceState('thinking', 'ANSWERING NEXT PHRASE...');
      startAiWatchdog();
      liveWs.send(JSON.stringify({ type: 'text', text: txt }));
      return;
    }

    if (queuedMicPcm.length > 0) {
      const chunks = queuedMicPcm.slice();
      const stillSpeaking = isQueueRecording;
      queuedMicPcm = [];
      isQueueRecording = false;
      queueHoldCount = 0;
      idleCheckinCount = 0;
      clearIdleGuardrail();

      // Ignore brief speaker-echo/click blips (< 12 frames ~500ms) so UI never sticks on queued state
      if (chunks.length < 12 && !stillSpeaking) {
        setVoiceState(isMuted ? 'idle' : 'listening', isMuted ? 'MIC MUTED • TYPE OR UNMUTE' : 'HEARING... TALK NOW');
        scheduleIdleGuardrail();
        return;
      }

      if (!wsReady) {
        if (!stillSpeaking) {
          runChunkedCachedTurn(null, chunks, false);
        } else {
          isUserSpeaking = true;
          activeUtteranceChunks = chunks;
          lastVoiceAt = performance.now();
          setVoiceState('thinking', 'HEARING YOUR PHRASE...');
        }
        return;
      }

      activeUtteranceChunks = chunks.slice(-180);
      for (const buf of chunks) {
        liveWs.send(buf);
      }
      if (stillSpeaking) {
        isUserSpeaking = true;
        lastVoiceAt = performance.now();
        setVoiceState('thinking', 'HEARING YOUR PHRASE...');
      } else {
        isUserSpeaking = false;
        awaitingAiResponse = true;
        geminiTurnFinished = false;
        setVoiceState('thinking', 'ANSWERING YOUR QUESTION...');
        startAiWatchdog();
        liveWs.send(JSON.stringify({ type: 'end_audio' }));
      }
      return;
    }

    setVoiceState(isMuted ? 'idle' : 'listening', isMuted ? 'MIC MUTED • TYPE OR UNMUTE' : 'HEARING... TALK NOW');
    scheduleIdleGuardrail();
  }

  function clearIdleGuardrail() {
    if (idleTimer) {
      clearTimeout(idleTimer);
      idleTimer = null;
    }
  }

  function isAiCurrentlyPlaying() {
    return workletPlaying || activeSources.length > 0 || fallbackAudioEl !== null;
  }

  function scheduleIdleGuardrail() {
    clearIdleGuardrail();
    if (!callActive || isMuted) return;
    if (isUserSpeaking || awaitingAiResponse || isAiCurrentlyPlaying()) return;
    if (idleCheckinCount >= 2) return;
    idleTimer = setTimeout(() => {
      idleTimer = null;
      if (!callActive || isMuted) return;
      if (isUserSpeaking || awaitingAiResponse || isAiCurrentlyPlaying()) return;
      idleCheckinCount += 1;
      aiTranscriptAccum = HEARING_IDLE_MSG;
      updateTranscriptView();
      playFallbackAudioAndResume(
        cachedHearingPrompt ? cachedHearingPrompt.b64 : null,
        cachedHearingPrompt ? cachedHearingPrompt.mime : null,
        HEARING_IDLE_MSG,
        true
      );
    }, IDLE_GUARDRAIL_MS);
  }

  function setVoiceState(stateName, labelText) {
    voiceOrb.dataset.state = stateName;
    voiceStateLabel.textContent = labelText;
  }

  function updateTranscriptView() {
    let html = '';
    if (userTranscriptAccum.trim()) {
      html += `<div class="voice-you"><strong>You:</strong> ${escapeHtml(userTranscriptAccum.trim())}</div>`;
    }
    if (aiTranscriptAccum.trim()) {
      html += `<div class="voice-ai"><strong>Pushkar AI:</strong> ${escapeHtml(aiTranscriptAccum.trim())}</div>`;
    }
    if (html) {
      voiceTranscriptBox.innerHTML = html;
    }
  }

  function stopPlaybackQueue() {
    if (fallbackAudioEl) {
      try { fallbackAudioEl.pause(); } catch (e) {}
      fallbackAudioEl = null;
    }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    if (workletNode) {
      try { workletNode.port.postMessage({ type: 'clear' }); } catch (e) {}
    }
    workletPlaying = false;
    if (voiceOrb) voiceOrb.style.transform = '';
    activeSources.forEach(s => { try { s.stop(); } catch (e) {} });
    activeSources = [];
    if (audioCtx) nextPlayTime = audioCtx.currentTime;
  }

  function pushBinaryPcm24k(arrayBuf) {
    if (!audioCtx || !callActive) return;
    if (audioCtx.state === 'suspended') audioCtx.resume();
    if (workletNode) {
      clearIdleGuardrail();
      // Copy Int16Array safely even if ArrayBuffer byteOffset differs
      const pcm = new Int16Array(arrayBuf);
      workletNode.port.postMessage(pcm, [pcm.buffer]);
      if (!workletPlaying) {
        setVoiceState('thinking', 'BUFFERING SMOOTH REPLY...');
      }
      return;
    }
    // Fallback discrete BufferSource path
    const pcm16 = new Int16Array(arrayBuf);
    const float32 = new Float32Array(pcm16.length);
    for (let i = 0; i < pcm16.length; i++) float32[i] = pcm16[i] / 32768.0;
    const buf = audioCtx.createBuffer(1, float32.length, 24000);
    buf.getChannelData(0).set(float32);
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    src.connect(audioCtx.destination);
    const now = audioCtx.currentTime;
    if (nextPlayTime < now) nextPlayTime = now + 0.04;
    src.start(nextPlayTime);
    nextPlayTime += buf.duration;
    activeSources.push(src);
    src.onended = () => {
      activeSources = activeSources.filter(x => x !== src);
      if (callActive && activeSources.length === 0) {
        if (!geminiTurnFinished) {
          setVoiceState('thinking', 'BUFFERING SMOOTH AUDIO...');
          return;
        }
        echoGuardUntil = performance.now() + 90;
        awaitingAiResponse = false;
        if (queuedTextPrompt || queuedMicPcm.length > 0) {
          setTimeout(flushQueuedTurn, 95);
        } else {
          setVoiceState(isMuted ? 'idle' : 'listening', isMuted ? 'MIC MUTED • TYPE OR UNMUTE' : 'HEARING... TALK NOW');
          scheduleIdleGuardrail();
        }
      }
    };
    clearIdleGuardrail();
    setVoiceState('speaking', 'SPEAKING • REAL-TIME STREAM');
  }

  function playPcm24kChunk(b64) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    pushBinaryPcm24k(bytes.buffer);
  }

  function boostAndDownsample16k(float32, srcRate, rms) {
    // Low-Voice Boost: amplify quiet voices / whispers smoothly toward natural speech loudness with tanh soft clip
    let gain = 1.0;
    if (lowVoiceMode && rms > 0.0012 && rms < 0.065) {
      gain = Math.min(4.6, 0.085 / Math.max(rms, 0.002));
    } else if (!lowVoiceMode && rms > 0.003 && rms < 0.03) {
      gain = Math.min(2.2, 0.06 / Math.max(rms, 0.003));
    }
    const ratio = srcRate / 16000;
    const newLen = Math.max(1, Math.floor(float32.length / ratio));
    const out = new Int16Array(newLen);
    for (let i = 0; i < newLen; i++) {
      const start = Math.floor(i * ratio);
      const end = Math.min(float32.length, Math.max(start + 1, Math.floor((i + 1) * ratio)));
      let acc = 0;
      for (let j = start; j < end; j++) acc += float32[j];
      const avg = (acc / (end - start)) * gain;
      const soft = gain > 1.2 ? Math.tanh(avg * 1.15) : Math.max(-1, Math.min(1, avg));
      out[i] = soft < 0 ? soft * 0x8000 : soft * 0x7fff;
    }
    return out;
  }

  async function startMicStreaming() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      isMuted = true;
      voiceMuteLabel.textContent = 'Mic Unavailable';
      setVoiceState('idle', 'CONNECTED • TYPE BELOW OR ENABLE MIC');
      return;
    }
    try {
      micStream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 }
      });
      if (!callActive) { micStream.getTracks().forEach(t => t.stop()); return; }
      if (audioCtx && audioCtx.state === 'suspended') await audioCtx.resume();

      noiseFloor = 0.0022;
      let calibFrames = 0;
      let speechStartedAt = 0;
      preRollRing = [];
      activeUtteranceChunks = [];
      isUserSpeaking = false;
      loudHoldCount = 0;
      queueHoldCount = 0;
      let keepAliveTick = 0;

      micSource = audioCtx.createMediaStreamSource(micStream);
      micProcessor = audioCtx.createScriptProcessor(2048, 1, 1);
      micProcessor.onaudioprocess = evt => {
        if (!callActive || isMuted) return;
        const wsReady = !lowNetMode && liveWs && liveWs.readyState === WebSocket.OPEN;
        if (!lowNetMode && !wsReady) return;

        const inputData = evt.inputBuffer.getChannelData(0);
        let sumSq = 0;
        for (let i = 0; i < inputData.length; i++) sumSq += inputData[i] * inputData[i];
        const rms = Math.sqrt(sumSq / inputData.length);

        const pcm16 = boostAndDownsample16k(inputData, audioCtx.sampleRate, rms);
        const now = performance.now();

        // First ~0.75s: calibrate to ambient room/mic/virtual-stream baseline
        if (calibFrames < 18) {
          calibFrames += 1;
          noiseFloor = Math.min(0.06, Math.max(noiseFloor, rms * 1.25));
          preRollRing.push(pcm16.buffer);
          if (preRollRing.length > PRE_ROLL_MAX) preRollRing.shift();
          return;
        }

        const aiBusy = isAiCurrentlyPlaying() || awaitingAiResponse || !geminiTurnFinished || now < echoGuardUntil;
        const clampedFloor = Math.min(0.06, noiseFloor);
        const minSpeech = lowVoiceMode ? 0.0065 : 0.011;
        const speechThreshold = Math.max(minSpeech, clampedFloor * (lowVoiceMode ? 2.2 : 2.6));

        // Non-overlapping turn guardrail: require ~430ms (10 frames) of strong direct voice above speaker echo before queuing!
        if (aiBusy && !isUserSpeaking) {
          const queueThresh = Math.max(0.085, clampedFloor * 7.0);
          if (rms > queueThresh) {
            queueHoldCount += 1;
            if (!isQueueRecording && queueHoldCount >= 10) {
              isQueueRecording = true;
              for (const pr of preRollRing) queuedMicPcm.push(pr);
            }
            if (isQueueRecording) {
              lastQueuedVoiceAt = now;
              if (queuedMicPcm.length < 260) queuedMicPcm.push(pcm16.buffer);
              if (queuedMicPcm.length >= 14) {
                setVoiceState('speaking', 'COMPLETING PHRASE • QUEUED NEXT');
              }
            }
          } else if (isQueueRecording) {
            queueHoldCount = 0;
            if (now - lastQueuedVoiceAt < FAST_END_MS && queuedMicPcm.length < 260) {
              queuedMicPcm.push(pcm16.buffer);
            } else {
              isQueueRecording = false;
            }
          } else {
            queueHoldCount = 0;
            if (rms < speechThreshold) {
              noiseFloor = Math.min(0.06, noiseFloor * 0.96 + rms * 0.04);
            }
            preRollRing.push(pcm16.buffer);
            if (preRollRing.length > PRE_ROLL_MAX) preRollRing.shift();
          }
          if (!isAiCurrentlyPlaying() && !awaitingAiResponse && geminiTurnFinished && now >= echoGuardUntil && queuedMicPcm.length >= 12 && !isQueueRecording) {
            flushQueuedTurn();
          }
          return;
        }

        if (!isUserSpeaking) {
          if (rms < speechThreshold) {
            noiseFloor = Math.min(0.06, noiseFloor * 0.92 + rms * 0.08);
            loudHoldCount = 0;
          } else {
            loudHoldCount += 1;
          }
          preRollRing.push(pcm16.buffer);
          if (preRollRing.length > PRE_ROLL_MAX) preRollRing.shift();

          if (rms > speechThreshold && loudHoldCount >= 4) {
            isUserSpeaking = true;
            loudHoldCount = 0;
            utterancePeakRms = rms;
            idleCheckinCount = 0;
            speechStartedAt = now;
            lastVoiceAt = now;
            activeUtteranceChunks = [];
            clearIdleGuardrail();
            setVoiceState('thinking', 'HEARING YOUR PHRASE...');
            while (preRollRing.length) {
              const prBuf = preRollRing.shift();
              activeUtteranceChunks.push(prBuf);
              if (wsReady) liveWs.send(prBuf);
            }
          } else if (wsReady) {
            keepAliveTick += 1;
            if (keepAliveTick % 8 === 0) {
              liveWs.send(new Int16Array(pcm16.length).buffer);
            }
          }
        } else {
          if (rms > utterancePeakRms) utterancePeakRms = rms;
          if (activeUtteranceChunks.length < 280) activeUtteranceChunks.push(pcm16.buffer);
          if (wsReady) liveWs.send(pcm16.buffer);
          if (rms > Math.max(speechThreshold * 0.9, clampedFloor * 1.8)) {
            lastVoiceAt = now;
          }
          // Flush cleanly after 750ms human phrase pause OR 7s max turn length (prevents fan-noise hang!)
          if (now - lastVoiceAt >= FAST_END_MS || now - speechStartedAt >= 7000) {
            isUserSpeaking = false;
            preRollRing = [];
            const capturedChunks = activeUtteranceChunks.slice();
            // Discard accidental room cough/click if total utterance stayed near noise floor
            if (utterancePeakRms < speechThreshold * 1.25 || capturedChunks.length < 6) {
              activeUtteranceChunks = [];
              setVoiceState(isMuted ? 'idle' : 'listening', isMuted ? 'MIC MUTED • TYPE OR UNMUTE' : 'HEARING... TALK NOW');
              scheduleIdleGuardrail();
              return;
            }
            if (!wsReady || lowNetMode) {
              activeUtteranceChunks = [];
              runChunkedCachedTurn(null, capturedChunks, false);
            } else {
              awaitingAiResponse = true;
              geminiTurnFinished = false;
              liveWs.send(JSON.stringify({ type: 'end_audio' }));
              setVoiceState('thinking', 'ANSWERING PHRASE...');
              startAiWatchdog();
            }
          }
        }
      };

      micSource.connect(micProcessor);
      const silentGain = audioCtx.createGain();
      silentGain.gain.value = 0;
      micProcessor.connect(silentGain);
      silentGain.connect(audioCtx.destination);
    } catch (err) {
      isMuted = true;
      voiceMuteLabel.textContent = 'Mic Blocked';
      setVoiceState('idle', 'MIC BLOCKED • TYPE MESSAGE BELOW');
    }
  }

  function switchToLowNetMode(reasonText) {
    lowNetMode = true;
    voiceLowNetBtn.classList.add('is-on');
    voiceLowNetLabel.textContent = 'Network: Low-Net Cache';
    if (liveWs) { try { liveWs.close(); } catch (e) {} liveWs = null; }
    clearAiWatchdog();
    awaitingAiResponse = false;
    geminiTurnFinished = true;
    voiceTelLine.textContent = reasonText || 'Low-Net Chunk + Redis Cache Active (Works on 2G/3G)';
    if (!micStream) startMicStreaming();
    setVoiceState(isMuted ? 'idle' : 'listening', isMuted ? 'MIC MUTED • TYPE OR UNMUTE' : 'HEARING... TALK NOW');
    scheduleIdleGuardrail();
  }

  function connectLiveSocket(isReconnect) {
    if (!callActive || lowNetMode) return;
    if (liveWs) { try { liveWs.close(); } catch (e) {} liveWs = null; }
    const proto = location.protocol === 'https:' ? 'wss' : 'ws';
    const ws = new WebSocket(`${proto}://${location.host}/ws/voice?fmt=bin`);
    ws.binaryType = 'arraybuffer';
    liveWs = ws;

    const connectTimeout = setTimeout(() => {
      if (!callActive || lowNetMode) return;
      if (ws.readyState !== WebSocket.OPEN) {
        try { ws.close(); } catch (e) {}
        switchToLowNetMode('Slow WebSocket detected — switched to Low-Net Chunk + Cache Mode');
      }
    }, 4500);

    ws.onmessage = evt => {
      if (!callActive || liveWs !== ws) return;
      clearTimeout(connectTimeout);
      if (evt.data instanceof ArrayBuffer) {
        clearIdleGuardrail();
        clearAiWatchdog();
        geminiTurnFinished = false;
        pendingTurnAudioBytes += evt.data.byteLength;
        pushBinaryPcm24k(evt.data);
        return;
      }
      const msg = JSON.parse(evt.data);
      if (msg.type === 'ready') {
        wsReconnectAttempts = 0;
        voiceTelLine.textContent = `Live: ${msg.model} · Low-Voice AGC + Smooth AudioWorklet + Cache`;
        turnCompletedFlag = false;
        geminiTurnFinished = true;
        pendingTurnAudioBytes = 0;
        awaitingAiResponse = !msg.reconnected && !isReconnect;
        if (!msg.reconnected && !isReconnect) {
          idleCheckinCount = 0;
          startAiWatchdog();
        }
        clearIdleGuardrail();
        setVoiceState(isMuted ? 'idle' : 'listening', isMuted ? 'MIC MUTED • TYPE OR UNMUTE' : 'HEARING... TALK NOW');
        if (!micStream) startMicStreaming();
      } else if (msg.type === 'audio' && msg.b64) {
        clearIdleGuardrail();
        clearAiWatchdog();
        geminiTurnFinished = false;
        pendingTurnAudioBytes += msg.b64.length;
        playPcm24kChunk(msg.b64);
      } else if (msg.type === 'input_transcript' && msg.text) {
        clearIdleGuardrail();
        clearAiWatchdog();
        idleCheckinCount = 0;
        if (turnCompletedFlag) {
          userTranscriptAccum = '';
          aiTranscriptAccum = '';
          turnCompletedFlag = false;
        }
        userTranscriptAccum += ' ' + msg.text;
        aiTranscriptAccum = '';
        updateTranscriptView();
      } else if (msg.type === 'output_transcript' && msg.text) {
        clearIdleGuardrail();
        clearAiWatchdog();
        if (turnCompletedFlag) {
          aiTranscriptAccum = '';
          turnCompletedFlag = false;
        }
        aiTranscriptAccum += msg.text;
        updateTranscriptView();
      } else if (msg.type === 'attachments' && msg.attachments) {
        voiceAttHolder.innerHTML = buildAttachmentsHtml(msg.attachments);
      } else if (msg.type === 'interrupted') {
        clearAiWatchdog();
        pendingTurnAudioBytes = 0;
        stopPlaybackQueue();
        aiTranscriptAccum = '';
        turnCompletedFlag = false;
        geminiTurnFinished = true;
        awaitingAiResponse = false;
        setVoiceState('listening', 'HEARING... TALK NOW');
      } else if (msg.type === 'turn_complete') {
        clearAiWatchdog();
        turnCompletedFlag = true;
        geminiTurnFinished = true;
        awaitingAiResponse = false;
        activeUtteranceChunks = [];
        const hadAudio = pendingTurnAudioBytes > 0;
        const audioByteCount = pendingTurnAudioBytes;
        pendingTurnAudioBytes = 0;
        if (workletNode) {
          workletNode.port.postMessage({ type: 'flush' });
        }
        clearDrainSafetyTimer();
        if (!hadAudio && !isAiCurrentlyPlaying()) {
          if (queuedTextPrompt || queuedMicPcm.length > 0) {
            flushQueuedTurn();
          } else {
            setVoiceState(isMuted ? 'idle' : 'listening', isMuted ? 'MIC MUTED • TYPE OR UNMUTE' : 'HEARING... TALK NOW');
            scheduleIdleGuardrail();
          }
        } else if (hadAudio) {
          // Safety guard if OS/browser suspends AudioContext before worklet emits drained
          const maxDrainMs = Math.min(14000, Math.max(1200, Math.round(audioByteCount / 48) + 900));
          drainSafetyTimer = setTimeout(() => {
            drainSafetyTimer = null;
            if (!callActive || !geminiTurnFinished) return;
            workletPlaying = false;
            awaitingAiResponse = false;
            voiceOrb.style.transform = '';
            if (queuedTextPrompt || queuedMicPcm.length >= 4) {
              flushQueuedTurn();
            } else {
              queuedMicPcm = [];
              isQueueRecording = false;
              setVoiceState(isMuted ? 'idle' : 'listening', isMuted ? 'MIC MUTED • TYPE OR UNMUTE' : 'HEARING... TALK NOW');
              scheduleIdleGuardrail();
            }
          }, maxDrainMs);
        }
      } else if (msg.type === 'error') {
        clearIdleGuardrail();
        clearAiWatchdog();
        awaitingAiResponse = false;
        geminiTurnFinished = true;
        switchToLowNetMode('Live stream hit limit — continuing seamlessly in Low-Net Chunk + Cache Mode');
      }
    };

    ws.onerror = () => {
      clearTimeout(connectTimeout);
    };

    ws.onclose = () => {
      clearTimeout(connectTimeout);
      clearIdleGuardrail();
      clearAiWatchdog();
      if (!callActive || lowNetMode || liveWs !== ws) return;
      wsReconnectAttempts += 1;
      if (wsReconnectAttempts <= 2) {
        setVoiceState('thinking', 'RECONNECTING STREAM...');
        setTimeout(() => connectLiveSocket(true), 450);
      } else {
        switchToLowNetMode('Weak signal detected — switched automatically to Low-Net Chunk + Cache Mode');
      }
    };
  }

  async function startVoiceCall() {
    if (callActive) return;
    callActive = true;
    isMuted = false;
    wsReconnectAttempts = 0;
    geminiTurnFinished = true;
    userTranscriptAccum = '';
    aiTranscriptAccum = '';
    activeUtteranceChunks = [];
    voiceMuteLabel.textContent = 'Mic Live';
    voiceMuteBtn.classList.remove('is-listening');
    voiceLowVoiceBtn.classList.toggle('is-on', lowVoiceMode);
    voiceLowVoiceLabel.textContent = lowVoiceMode ? 'Low Voice: ON' : 'Low Voice: OFF';
    voiceLowNetBtn.classList.toggle('is-on', lowNetMode);
    voiceLowNetLabel.textContent = lowNetMode ? 'Network: Low-Net Cache' : 'Network: Auto';
    voiceAttHolder.innerHTML = '';
    voiceTranscriptBox.textContent = lowNetMode
      ? 'Low-Net Chunk + Cache Mode ready — speak cleanly when Hearing appears.'
      : 'Connecting voice call...';
    callBackdrop.classList.add('is-open');
    callBackdrop.setAttribute('aria-hidden', 'false');
    quickVoiceBtn.classList.add('is-listening');
    setVoiceState('thinking', 'CONNECTING VOICE...');

    prewarmHearingPrompt();

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioCtx({ latencyHint: 'interactive' });
    nextPlayTime = audioCtx.currentTime;
    if (audioCtx.state === 'suspended') await audioCtx.resume();

    workletNode = null;
    workletPlaying = false;
    if (audioCtx.audioWorklet) {
      try {
        if (!workletBlobUrl) {
          workletBlobUrl = URL.createObjectURL(new Blob([PCM_WORKLET_SOURCE], { type: 'application/javascript' }));
        }
        await audioCtx.audioWorklet.addModule(workletBlobUrl);
        workletNode = new AudioWorkletNode(audioCtx, 'pushkar-pcm-player');
        workletNode.connect(audioCtx.destination);
        workletNode.port.onmessage = ev => {
          const d = ev.data || {};
          if (d.type === 'playback') {
            workletPlaying = !!d.active;
            if (callActive && workletPlaying) {
              clearIdleGuardrail();
              clearAiWatchdog();
              const s = 1 + (d.level || 0) * 0.14;
              voiceOrb.style.transform = `scale(${s.toFixed(3)})`;
              setVoiceState('speaking', 'ANSWERING PHRASE...');
            } else if (callActive && !workletPlaying) {
              voiceOrb.style.transform = '';
              // Only finish turn & advance queued speech once Gemini actually finished this phrase!
              if (!d.drained && !geminiTurnFinished) {
                setVoiceState('thinking', 'BUFFERING SMOOTH AUDIO...');
                return;
              }
              clearDrainSafetyTimer();
              pendingTurnAudioBytes = 0;
              echoGuardUntil = performance.now() + 450;
              awaitingAiResponse = false;
              if (!isUserSpeaking) {
                if (queuedMicPcm.length > 0 && queuedMicPcm.length < 12 && !isQueueRecording && !queuedTextPrompt) {
                  queuedMicPcm = [];
                  queueHoldCount = 0;
                }
                if (queuedTextPrompt || queuedMicPcm.length >= 12 || (queuedMicPcm.length > 0 && isQueueRecording && queuedMicPcm.length >= 10)) {
                  setVoiceState('thinking', isQueueRecording ? 'HEARING YOUR PHRASE...' : 'ANSWERING QUEUED NEXT...');
                  setTimeout(flushQueuedTurn, 110);
                } else {
                  queuedMicPcm = [];
                  isQueueRecording = false;
                  queueHoldCount = 0;
                  loudHoldCount = 0;
                  setVoiceState(isMuted ? 'idle' : 'listening', isMuted ? 'MIC MUTED • TYPE OR UNMUTE' : 'HEARING... TALK NOW');
                  scheduleIdleGuardrail();
                }
              } else {
                setVoiceState('thinking', 'HEARING YOUR PHRASE...');
              }
            }
          }
        };
      } catch (e) {
        workletNode = null;
      }
    }

    if (lowNetMode) {
      switchToLowNetMode('Low-Net Chunk + Redis Cache Active');
      runChunkedCachedTurn('Hello', null, false);
    } else {
      connectLiveSocket(false);
    }
  }

  function endVoiceCall() {
    callActive = false;
    clearIdleGuardrail();
    clearAiWatchdog();
    clearDrainSafetyTimer();
    isUserSpeaking = false;
    awaitingAiResponse = false;
    geminiTurnFinished = true;
    queuedMicPcm = [];
    activeUtteranceChunks = [];
    isQueueRecording = false;
    queuedTextPrompt = '';
    stopPlaybackQueue();
    if (micProcessor) { try { micProcessor.disconnect(); } catch (e) {} micProcessor = null; }
    if (micCompressor) { try { micCompressor.disconnect(); } catch (e) {} micCompressor = null; }
    if (micSource) { try { micSource.disconnect(); } catch (e) {} micSource = null; }
    if (workletNode) { try { workletNode.disconnect(); } catch (e) {} workletNode = null; }
    if (micStream) { micStream.getTracks().forEach(t => t.stop()); micStream = null; }
    if (liveWs) { try { liveWs.close(); } catch (e) {} liveWs = null; }
    if (audioCtx) { try { audioCtx.close(); } catch (e) {} audioCtx = null; }
    callBackdrop.classList.remove('is-open');
    callBackdrop.setAttribute('aria-hidden', 'true');
    quickVoiceBtn.classList.remove('is-listening');
    setVoiceState('idle', 'ENDED');
  }

  voiceLowVoiceBtn.addEventListener('click', () => {
    lowVoiceMode = !lowVoiceMode;
    voiceLowVoiceBtn.classList.toggle('is-on', lowVoiceMode);
    voiceLowVoiceLabel.textContent = lowVoiceMode ? 'Low Voice: ON' : 'Low Voice: OFF';
  });

  voiceLowNetBtn.addEventListener('click', () => {
    if (!lowNetMode) {
      switchToLowNetMode('Manual Low-Net Chunk + Redis Cache Active');
    } else {
      lowNetMode = false;
      wsReconnectAttempts = 0;
      voiceLowNetBtn.classList.remove('is-on');
      voiceLowNetLabel.textContent = 'Network: Auto';
      if (callActive) connectLiveSocket(true);
    }
  });

  voiceMuteBtn.addEventListener('click', () => {
    isMuted = !isMuted;
    voiceMuteLabel.textContent = isMuted ? 'Muted (Tap)' : 'Mic Live';
    voiceMuteBtn.classList.toggle('is-listening', isMuted);
    setVoiceState(isMuted ? 'idle' : 'listening', isMuted ? 'MIC MUTED • TYPE OR UNMUTE' : 'HEARING... TALK NOW');
    if (isMuted) {
      isUserSpeaking = false;
      clearIdleGuardrail();
    } else {
      scheduleIdleGuardrail();
    }
  });

  voiceTextForm.addEventListener('submit', e => {
    e.preventDefault();
    const txt = (voiceTextInput.value || '').trim();
    if (!txt || !callActive) return;
    voiceTextInput.value = '';
    clearIdleGuardrail();
    idleCheckinCount = 0;
    isUserSpeaking = false;
    isQueueRecording = false;
    queuedMicPcm = [];
    queueHoldCount = 0;
    loudHoldCount = 0;
    const wsReady = !lowNetMode && liveWs && liveWs.readyState === WebSocket.OPEN;
    if (isAiCurrentlyPlaying() || awaitingAiResponse || !geminiTurnFinished) {
      queuedTextPrompt = txt;
      setVoiceState('speaking', 'COMPLETING PHRASE • QUEUED NEXT');
      return;
    }
    if (!wsReady) {
      runChunkedCachedTurn(txt, null, false);
      return;
    }
    awaitingAiResponse = true;
    geminiTurnFinished = false;
    userTranscriptAccum = txt;
    aiTranscriptAccum = '';
    updateTranscriptView();
    setVoiceState('thinking', 'ANSWERING FAST...');
    startAiWatchdog();
    liveWs.send(JSON.stringify({ type: 'text', text: txt }));
  });

  voiceEndBtn.addEventListener('click', endVoiceCall);
  voiceCloseX.addEventListener('click', endVoiceCall);
  quickVoiceBtn.addEventListener('click', startVoiceCall);
  micBtn.addEventListener('click', startVoiceCall);
  openCallBtn.addEventListener('click', () => {
    setDrawerOpen(false);
    startVoiceCall();
  });

  window.startPushkarVoiceCall = startVoiceCall;
  window.openPushkarAI = function (q) {
    setDrawerOpen(true);
    if (q) sendQuery(q);
  };

  window.analyzeCertificateWithAI = async function (certId) {
    setDrawerOpen(true);
    appendMessage('user', `Analyze certificate: <strong>${escapeHtml(certId)}</strong>`);
    const loading = document.createElement('div');
    loading.className = 'ai-msg ai-msg-bot';
    loading.innerHTML = '<div class="ai-msg-body">Running Gemini AI Certificate Verification...</div>';
    msgList.appendChild(loading);
    msgList.scrollTop = msgList.scrollHeight;

    try {
      const res = await fetch('/api/analyze-certificate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cert_id: certId })
      });
      const data = await res.json();
      loading.remove();
      appendMessage('bot', formatAnswer(data.answer || ''), data.attachments || [], data.telemetry);
      if (ttsEnabled) {
        const ttsRes = await fetch('/api/voice-tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: data.answer || '' })
        });
        const ttsData = await ttsRes.json();
        speakTextInChat(ttsData.audio_b64, ttsData.mime_type, data.answer || '');
      }
    } catch (err) {
      loading.remove();
      appendMessage('bot', 'Certificate analysis service unavailable right now — please try again shortly.');
    }
  };

  form.addEventListener('submit', e => {
    e.preventDefault();
    const val = input.value;
    input.value = '';
    sendQuery(val);
  });

  document.querySelectorAll('.ai-quick-chip').forEach(chip => {
    chip.addEventListener('click', () => sendQuery(chip.dataset.q || chip.textContent));
  });
})();
