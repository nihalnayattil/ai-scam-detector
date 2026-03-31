/* ============================================================
   DEEPSHIELD AI — APPLICATION LOGIC
   Powered by Google Gemini AI
   ============================================================ */

'use strict';

// ── STATE ──────────────────────────────────────────────────
let currentMode = 'url';
let uploadedImageBase64 = null;
let uploadedImageMime = null;
let lastResult = null;
let jsonVisible = false;
let loadingTimer = null;

// ── CONFIG ─────────────────────────────────────────────────
const GEMINI_MODEL = 'gemini-1.5-flash-latest';
const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models/';

const MODE_CONFIG = {
  url: {
    icon: '🔗',
    name: 'URL Phishing Scanner',
    inputLabel: 'Enter URL to scan',
    placeholder: 'https://example.com/login?verify=urgent&token=abc123...',
    hint: 'Paste any suspicious URL or link',
    showImageUpload: false,
    examples: [
      'http://paypa1.com/verify-account',
      'https://bit.ly/3xUrG3nt',
      'http://google-login.support/reset',
      'https://amazon.com.secure-check.ru/login'
    ]
  },
  text: {
    icon: '💬',
    name: 'Scam Message Detector',
    inputLabel: 'Paste suspicious message',
    placeholder: 'Dear customer, your account has been BLOCKED! Click here immediately to avoid legal action: http://...',
    hint: 'Works with WhatsApp, SMS, email messages',
    showImageUpload: false,
    examples: [
      'You won ₹50 Lakh! Claim now before 11PM',
      'Your OTP is expiring. Share it NOW to avoid account block',
      'URGENT: Your bank account will be closed in 2 hours',
      'Congratulations! You are selected for KBC lottery'
    ]
  },
  image: {
    icon: '🖼️',
    name: 'Deepfake Image Analyzer',
    inputLabel: 'Upload or describe the image',
    placeholder: 'Describe what you see: e.g. "A video call screenshot where the person\'s face looks blurry around the edges, the lighting on the face doesn\'t match the room, and the background has some weird warping near the shoulders..."',
    hint: 'Upload an image OR describe it in detail',
    showImageUpload: true,
    examples: [
      'Face with unnatural smooth skin, no pores visible',
      'Celebrity video where lip movements don\'t match audio',
      'Photo where ears or hair look blurry/distorted',
      'Background warping visible near face edges'
    ]
  },
  news: {
    icon: '📰',
    name: 'Fake News Detector',
    inputLabel: 'Paste news headline or content',
    placeholder: '"BREAKING: Scientists discover miracle cure for all diseases! Government is hiding it from you! Share before they delete this..."',
    hint: 'Paste a headline, article excerpt, or WhatsApp forward',
    showImageUpload: false,
    examples: [
      'Scientists CONFIRM 5G towers cause cancer — suppressed!',
      'Government adds chemicals to water to control minds',
      'BREAKING: Actor found dead — media silent!',
      'One simple trick to cure diabetes doctors don\'t want you to know'
    ]
  }
};

// ── SYSTEM PROMPTS ─────────────────────────────────────────
const SYSTEM_PROMPT = `You are DeepShield AI, an advanced cybersecurity assistant.
Analyze the given content and return ONLY a valid JSON object with this exact structure:
{
  "risk_level": "Safe" | "Suspicious" | "Dangerous",
  "trust_score": <number 0-100>,
  "threat_type": "Phishing" | "Scam" | "Fake Content" | "Deepfake" | "Spam" | "Misinformation" | "Safe",
  "explanation": "<clear explanation in 2-3 sentences>",
  "beginner_explanation": "<very simple explanation in 1-2 sentences, no jargon>",
  "key_indicators": ["<indicator 1>", "<indicator 2>", "<indicator 3>"],
  "recommended_action": "<what the user should do>",
  "confidence": "Low" | "Medium" | "High"
}
Do NOT include markdown, code blocks, or any text outside the JSON. Return ONLY the raw JSON.`;

function buildPrompt(mode, input) {
  const modePrompts = {
    url: `Analyze the following URL for potential phishing or malicious intent.

URL: ${input}

Check for:
- Fake or misspelled domains (typosquatting, homograph attacks)
- Suspicious keywords (login, verify, urgent, confirm, reset, secure)
- URL obfuscation, shortening, or suspicious redirects
- Common phishing patterns (IP addresses instead of domains, excessive subdomains)
- HTTPS vs HTTP usage
- Domain reputation indicators
- Character substitution (paypa1 for paypal, arnazon for amazon)

Set trust_score: 80-100 for safe URLs, 40-79 for suspicious, 0-39 for dangerous/phishing.`,

    text: `Analyze the following message for scam or fraud patterns:

"${input}"

Look for:
- Urgency tactics ("act now", "expires tonight", "limited time")
- Fear-based manipulation ("account blocked", "legal action", "arrested")
- Requests for sensitive information (OTP, passwords, banking details)
- Suspicious links or prize claims
- Impersonation of banks, government, or celebrities
- Emotional manipulation and social engineering
- Grammar/spelling errors typical of scam messages
- Too-good-to-be-true offers (lottery, prizes, job offers)

Set trust_score: 70-100 for legitimate messages, 30-69 for suspicious, 0-29 for scam.`,

    image: `Analyze this image description for signs of deepfake or digital manipulation:

${input}

Check for:
- Facial inconsistencies (unnatural smoothness, missing pores, asymmetry)
- Lighting mismatches (face lit differently than background)
- Edge artifacts (blurry or distorted areas around hair, ears, neck)
- Unnatural skin texture or color
- Background distortions especially near face edges
- Eye abnormalities (uncanny stare, reflection issues)
- Temporal inconsistencies (for video: lip sync issues, unnatural blinking)
- AI-generated patterns (too perfect, symmetric features)

Since this is a description-based analysis, be appropriately cautious. If unsure, mark as Suspicious.
Set trust_score: 60-100 for likely authentic, 30-59 for suspicious, 0-29 for likely deepfake.`,

    news: `Analyze this news content for misinformation or fake news:

"${input}"

Check for:
- Emotional manipulation language (ALL CAPS, excessive exclamation marks)
- Lack of credible source attribution
- Exaggerated or sensationalized claims
- Conspiracy theory patterns ("they don't want you to know", "suppressed")
- Unverifiable medical/scientific claims
- Political bias or propaganda patterns
- Vague attribution ("scientists say", "studies show" without specifics)
- Urgency to share before "it gets deleted"
- Contradicts established scientific consensus

Set trust_score: 70-100 for credible content, 30-69 for questionable, 0-29 for fake news.`
  };

  return `${SYSTEM_PROMPT}

${modePrompts[mode]}

Analyze the above and return ONLY the JSON response.`;
}

// ── INIT ───────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initMatrixRain();
  initScrollEffects();
  loadApiKey();
  switchMode('url');
  initCharCounter();
  initDragDrop();
});

// ── MATRIX RAIN ANIMATION ──────────────────────────────────
function initMatrixRain() {
  const container = document.getElementById('matrixBg');
  const chars = '01アイウエオクサタナハ<>{}[]()/*&^%$!@#';
  const cols = Math.floor(window.innerWidth / 24);

  for (let i = 0; i < Math.min(cols, 40); i++) {
    const col = document.createElement('div');
    col.className = 'matrix-col';
    col.style.left = (i * (100 / Math.min(cols, 40))) + '%';
    col.style.animationDuration = (8 + Math.random() * 12) + 's';
    col.style.animationDelay = (-Math.random() * 15) + 's';
    col.style.fontSize = (10 + Math.random() * 4) + 'px';
    col.style.opacity = 0.3 + Math.random() * 0.4;

    let text = '';
    const len = 15 + Math.floor(Math.random() * 15);
    for (let j = 0; j < len; j++) {
      text += chars[Math.floor(Math.random() * chars.length)] + '\n';
    }
    col.textContent = text;
    container.appendChild(col);
  }
}

// ── SCROLL EFFECTS ─────────────────────────────────────────
function initScrollEffects() {
  const header = document.getElementById('header');
  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        header.classList.toggle('scrolled', window.scrollY > 20);
        ticking = false;
      });
      ticking = true;
    }
  });

  // Intersection observer for section animations
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.step-card, .feature-card').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    observer.observe(el);
  });
}

// ── MODE SWITCHING ─────────────────────────────────────────
function switchMode(mode) {
  currentMode = mode;
  uploadedImageBase64 = null;
  uploadedImageMime = null;

  // Update tabs
  document.querySelectorAll('.mode-tab').forEach(tab => {
    tab.classList.toggle('active', tab.dataset.mode === mode);
  });

  const config = MODE_CONFIG[mode];

  // Update mode indicator
  document.getElementById('modeIcon').textContent = config.icon;
  document.getElementById('modeName').textContent = config.name;

  // Update input
  document.getElementById('inputLabel').textContent = config.inputLabel;
  document.getElementById('mainInput').placeholder = config.placeholder;
  document.getElementById('inputHint').textContent = config.hint;
  document.getElementById('mainInput').value = '';
  document.getElementById('charCounter').textContent = '0 characters';

  // Show/hide image upload
  const imageArea = document.getElementById('imageUploadArea');
  const textWrapper = document.getElementById('textInputWrapper');

  if (config.showImageUpload) {
    imageArea.classList.remove('hidden');
    textWrapper.querySelector('.input-label').textContent = 'Or describe the image in detail';
  } else {
    imageArea.classList.add('hidden');
    textWrapper.querySelector('.input-label').textContent = config.inputLabel;
  }

  // Remove hidden from text wrapper if it was hidden
  textWrapper.classList.remove('hidden');

  // Reset image preview
  if (mode !== 'image') {
    removeImage();
  }

  // Update example chips
  updateExampleChips(config.examples, mode);

  // Hide results if any
  resetAnalysis(true);
}

// ── EXAMPLE CHIPS ──────────────────────────────────────────
function updateExampleChips(examples, mode) {
  const container = document.getElementById('exampleChips');
  container.innerHTML = '';

  examples.forEach(ex => {
    const chip = document.createElement('button');
    chip.className = 'example-chip';
    chip.textContent = ex.length > 40 ? ex.substring(0, 38) + '…' : ex;
    chip.title = ex;
    chip.onclick = () => {
      if (mode === 'image') {
        document.getElementById('imageDescInput').value = ex;
      } else {
        document.getElementById('mainInput').value = ex;
        updateCharCount(ex);
      }
      chip.style.background = 'var(--cyan-dim)';
      chip.style.borderColor = 'rgba(0,245,255,0.4)';
      chip.style.color = 'var(--cyan)';
      setTimeout(() => {
        chip.style.background = '';
        chip.style.borderColor = '';
        chip.style.color = '';
      }, 1200);
    };
    container.appendChild(chip);
  });
}

// ── CHAR COUNTER ──────────────────────────────────────────
function initCharCounter() {
  const input = document.getElementById('mainInput');
  input.addEventListener('input', () => updateCharCount(input.value));
}

function updateCharCount(val) {
  document.getElementById('charCounter').textContent =
    val.length.toLocaleString() + ' character' + (val.length !== 1 ? 's' : '');
}

// ── IMAGE UPLOAD ───────────────────────────────────────────
function handleImageUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  if (!file.type.startsWith('image/')) {
    showToast('❌', 'Please upload an image file (JPG, PNG, WebP)');
    return;
  }
  if (file.size > 4 * 1024 * 1024) {
    showToast('❌', 'Image too large. Max 4MB supported.');
    return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    const dataUrl = e.target.result;
    uploadedImageBase64 = dataUrl.split(',')[1];
    uploadedImageMime = file.type;

    const preview = document.getElementById('imagePreview');
    preview.src = dataUrl;
    document.getElementById('imagePreviewContainer').classList.remove('hidden');
    document.getElementById('uploadZone').style.display = 'none';
    showToast('✅', 'Image loaded! Click Analyze to scan it.');
  };
  reader.readAsDataURL(file);
}

function removeImage() {
  uploadedImageBase64 = null;
  uploadedImageMime = null;
  const preview = document.getElementById('imagePreviewContainer');
  const zone = document.getElementById('uploadZone');
  if (preview) preview.classList.add('hidden');
  if (zone) zone.style.display = '';
  const fileInput = document.getElementById('imageFileInput');
  if (fileInput) fileInput.value = '';
  const prevImg = document.getElementById('imagePreview');
  if (prevImg) prevImg.src = '';
}

function initDragDrop() {
  const zone = document.getElementById('uploadZone');
  if (!zone) return;

  zone.addEventListener('dragover', (e) => {
    e.preventDefault();
    zone.style.borderColor = 'rgba(0,245,255,0.6)';
    zone.style.background = 'rgba(0,245,255,0.08)';
  });

  zone.addEventListener('dragleave', () => {
    zone.style.borderColor = '';
    zone.style.background = '';
  });

  zone.addEventListener('drop', (e) => {
    e.preventDefault();
    zone.style.borderColor = '';
    zone.style.background = '';
    const file = e.dataTransfer.files[0];
    if (file) {
      const fakeEvent = { target: { files: [file] } };
      handleImageUpload(fakeEvent);
    }
  });
}

// ── API KEY MANAGEMENT ─────────────────────────────────────
function loadApiKey() {
  const key = localStorage.getItem('deepshield_api_key');
  const banner = document.getElementById('apiSetupBanner');
  if (key && key.startsWith('AIza')) {
    if (banner) banner.style.display = 'none';
  }
}

function openApiModal() {
  const modal = document.getElementById('apiModal');
  modal.classList.remove('hidden');
  const key = localStorage.getItem('deepshield_api_key') || '';
  document.getElementById('apiKeyInput').value = key;
  setTimeout(() => document.getElementById('apiKeyInput').focus(), 100);
}

function closeApiModal() {
  document.getElementById('apiModal').classList.add('hidden');
}

function saveApiKey() {
  const key = document.getElementById('apiKeyInput').value.trim();
  if (!key) {
    showToast('❌', 'Please enter a valid API key');
    return;
  }
  if (!key.startsWith('AIza')) {
    showToast('⚠️', 'Key should start with "AIza" — double check it');
    return;
  }
  localStorage.setItem('deepshield_api_key', key);
  closeApiModal();
  document.getElementById('apiSetupBanner').style.display = 'none';
  showToast('✅', 'API Key saved! You can now analyze threats.');
}

function toggleApiVisibility() {
  const input = document.getElementById('apiKeyInput');
  const btn = document.getElementById('visibilityBtn');
  if (input.type === 'password') {
    input.type = 'text';
    btn.textContent = '🙈';
  } else {
    input.type = 'password';
    btn.textContent = '👁️';
  }
}

// Close modal on overlay click
document.getElementById('apiModal').addEventListener('click', (e) => {
  if (e.target === document.getElementById('apiModal')) closeApiModal();
});

// ── MAIN ANALYSIS ──────────────────────────────────────────
async function runAnalysis() {
  const apiKey = localStorage.getItem('deepshield_api_key');
  if (!apiKey) {
    openApiModal();
    showToast('🔑', 'Please add your Gemini API key first');
    return;
  }

  // Get input
  let input = '';
  if (currentMode === 'image') {
    const descInput = document.getElementById('imageDescInput');
    if (uploadedImageBase64) {
      input = descInput.value.trim()
        ? `Image uploaded (will be analyzed directly). Additional context: ${descInput.value.trim()}`
        : 'Image uploaded for direct visual analysis.';
    } else {
      input = descInput.value.trim();
      if (!input) {
        showToast('⚠️', 'Please upload an image or describe it first');
        return;
      }
    }
  } else {
    input = document.getElementById('mainInput').value.trim();
    if (!input) {
      showToast('⚠️', 'Please enter some content to analyze');
      animateInputShake();
      return;
    }
  }

  if (input.length < 3) {
    showToast('⚠️', 'Content too short to analyze meaningfully');
    return;
  }

  // Start loading UI
  showLoading();

  try {
    const result = await callGeminiAPI(apiKey, input);
    lastResult = result;
    showResults(result);
  } catch (err) {
    hideLoading();
    handleError(err);
  }
}

function animateInputShake() {
  const input = currentMode === 'image'
    ? document.getElementById('imageDescInput')
    : document.getElementById('mainInput');
  input.style.borderColor = 'rgba(255,71,87,0.7)';
  input.style.animation = 'shake 0.4s ease';
  setTimeout(() => {
    input.style.borderColor = '';
    input.style.animation = '';
  }, 500);
}

// ── GEMINI API CALL ────────────────────────────────────────
async function callGeminiAPI(apiKey, input) {
  const prompt = buildPrompt(currentMode, input);
  const url = `${GEMINI_API_BASE}${GEMINI_MODEL}:generateContent?key=${apiKey}`;

  let parts = [{ text: prompt }];

  // Add image if available
  if (currentMode === 'image' && uploadedImageBase64) {
    parts = [
      {
        text: `${SYSTEM_PROMPT}

Analyze this image for signs of deepfake, manipulation, or digital alteration.

Check for:
- Facial inconsistencies (unnatural smoothness, missing pores, asymmetry)
- Lighting mismatches between face and background
- Edge artifacts around hair, ears, neck
- Unnatural skin texture or AI-generated patterns
- Background distortions near face
- Eye abnormalities (uncanny stare, irregular reflections)

Return ONLY the JSON response. Set risk_level to Suspicious if any anomalies found.`
      },
      {
        inline_data: {
          mime_type: uploadedImageMime,
          data: uploadedImageBase64
        }
      }
    ];
  }

  const body = {
    contents: [{ parts }],
    generationConfig: {
      temperature: 0.3,
      maxOutputTokens: 800,
      responseMimeType: 'application/json'
    },
    safetySettings: [
      { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
      { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
      { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_ONLY_HIGH' }
    ]
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    const errMsg = errData?.error?.message || `HTTP ${response.status}`;
    throw new Error(errMsg);
  }

  const data = await response.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!rawText) throw new Error('Empty response from AI. Please try again.');

  // Parse JSON — handle edge cases
  let parsed;
  try {
    const cleaned = rawText
      .replace(/```json\n?/g, '')
      .replace(/```\n?/g, '')
      .trim();
    parsed = JSON.parse(cleaned);
  } catch {
    throw new Error('AI returned invalid JSON. Please try again.');
  }

  // Validate required fields
  const required = ['risk_level', 'trust_score', 'threat_type', 'explanation', 'key_indicators', 'recommended_action', 'confidence'];
  for (const field of required) {
    if (!(field in parsed)) throw new Error(`Incomplete response from AI (missing: ${field})`);
  }

  return parsed;
}

// ── LOADING UI ─────────────────────────────────────────────
function showLoading() {
  document.getElementById('analyzerCard').style.opacity = '0.3';
  document.getElementById('analyzerCard').style.pointerEvents = 'none';
  document.getElementById('analyzeBtn').disabled = true;
  document.getElementById('resultsPanel').classList.add('hidden');
  document.getElementById('loadingPanel').classList.remove('hidden');

  // Animate loading steps
  const steps = ['ls1', 'ls2', 'ls3', 'ls4'];
  steps.forEach(id => document.getElementById(id).classList.remove('active'));
  document.getElementById('ls1').classList.add('active');

  let stepIdx = 0;
  loadingTimer = setInterval(() => {
    stepIdx++;
    if (stepIdx < steps.length) {
      steps.forEach(id => document.getElementById(id).classList.remove('active'));
      document.getElementById(steps[stepIdx]).classList.add('active');
    }
  }, 700);
}

function hideLoading() {
  clearInterval(loadingTimer);
  document.getElementById('analyzerCard').style.opacity = '';
  document.getElementById('analyzerCard').style.pointerEvents = '';
  document.getElementById('analyzeBtn').disabled = false;
  document.getElementById('loadingPanel').classList.add('hidden');
}

// ── RESULTS DISPLAY ────────────────────────────────────────
function showResults(result) {
  hideLoading();

  const isBeginnerMode = document.getElementById('beginnerMode').checked;
  const riskLevel = (result.risk_level || 'Suspicious').toLowerCase();

  // Risk badge
  const badge = document.getElementById('resultRiskBadge');
  badge.className = 'result-risk-badge ' + riskLevel;

  const riskEmojis = { safe: '✅', suspicious: '⚠️', dangerous: '🚨' };
  document.getElementById('riskIcon').textContent = riskEmojis[riskLevel] || '⚠️';
  document.getElementById('riskLevel').textContent = result.risk_level.toUpperCase();

  // Trust score ring animation
  const score = Math.min(100, Math.max(0, Number(result.trust_score) || 50));
  animateTrustScore(score, riskLevel);

  // Meta info
  document.getElementById('threatType').textContent = result.threat_type || '—';
  document.getElementById('confidence').textContent = result.confidence || '—';
  document.getElementById('analysisMode').textContent = MODE_CONFIG[currentMode].name;

  // Explanation
  const explanation = isBeginnerMode && result.beginner_explanation
    ? result.beginner_explanation
    : result.explanation;

  document.getElementById('explanationTitle').textContent =
    isBeginnerMode ? '💡 Simple Explanation' : '💡 AI Explanation';
  document.getElementById('explanationText').textContent = explanation;

  // Action card color by risk
  const actionCard = document.getElementById('actionCard');
  actionCard.style.borderLeftColor =
    riskLevel === 'safe' ? 'var(--green)' :
    riskLevel === 'dangerous' ? 'var(--red)' : 'var(--yellow)';

  // Key indicators
  const list = document.getElementById('indicatorsList');
  list.innerHTML = '';
  const indicators = Array.isArray(result.key_indicators)
    ? result.key_indicators
    : [result.key_indicators || 'No specific indicators identified'];

  indicators.forEach(ind => {
    if (!ind) return;
    const li = document.createElement('li');
    li.textContent = ind;
    if (riskLevel === 'safe') {
      li.style.borderColor = 'rgba(0,255,136,0.2)';
      li.style.background = 'rgba(0,255,136,0.05)';
      li.style.setProperty('--before-content', '✅');
    } else if (riskLevel === 'dangerous') {
      li.style.borderColor = 'rgba(255,71,87,0.2)';
      li.style.background = 'rgba(255,71,87,0.05)';
    }
    list.appendChild(li);
  });

  // Recommended action
  document.getElementById('actionText').textContent = result.recommended_action;

  // JSON output
  document.getElementById('jsonPre').innerHTML = syntaxHighlightJSON(JSON.stringify(result, null, 2));

  // Show results panel
  const panel = document.getElementById('resultsPanel');
  panel.classList.remove('hidden');
  panel.style.opacity = '0';
  panel.style.transform = 'translateY(20px)';
  requestAnimationFrame(() => {
    panel.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    panel.style.opacity = '1';
    panel.style.transform = 'translateY(0)';
    setTimeout(() => {
      panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 200);
  });

  // Toast based on risk
  if (riskLevel === 'safe') {
    showToast('✅', 'Content appears safe!');
  } else if (riskLevel === 'dangerous') {
    showToast('🚨', 'DANGER: High-risk threat detected!');
  } else {
    showToast('⚠️', 'Suspicious content found — be careful');
  }
}

// ── TRUST SCORE RING ───────────────────────────────────────
function animateTrustScore(score, riskLevel) {
  const circle = document.getElementById('scoreCircle');
  const numberEl = document.getElementById('scoreNumber');
  const circumference = 201;
  const offset = circumference - (score / 100) * circumference;

  // Color by risk
  const colors = {
    safe: ['#00ff88', '#00cc66'],
    suspicious: ['#ffd32a', '#ff9500'],
    dangerous: ['#ff4757', '#cc0000']
  };
  const [c1, c2] = colors[riskLevel] || colors.suspicious;

  // Update gradient
  const grad = document.querySelector('#scoreGrad');
  if (grad) {
    grad.children[0].setAttribute('stop-color', c1);
    grad.children[1].setAttribute('stop-color', c2);
  }

  // Animate stroke
  circle.style.transition = 'none';
  circle.style.strokeDashoffset = circumference;
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      circle.style.transition = 'stroke-dashoffset 1.2s cubic-bezier(0.4, 0, 0.2, 1)';
      circle.style.strokeDashoffset = offset;
    });
  });

  // Animate number
  let current = 0;
  const increment = score / 50;
  const timer = setInterval(() => {
    current = Math.min(current + increment, score);
    numberEl.textContent = Math.round(current);
    if (current >= score) clearInterval(timer);
  }, 24);
}

// ── JSON SYNTAX HIGHLIGHTING ───────────────────────────────
function syntaxHighlightJSON(json) {
  return json.replace(
    /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g,
    (match) => {
      if (/^"/.test(match)) {
        if (/:$/.test(match)) {
          return `<span class="json-key">${escapeHtml(match)}</span>`;
        }
        return `<span class="json-string">${escapeHtml(match)}</span>`;
      }
      if (/true|false/.test(match)) {
        return `<span class="json-bool">${match}</span>`;
      }
      if (/null/.test(match)) {
        return `<span class="json-null">${match}</span>`;
      }
      return `<span class="json-number">${match}</span>`;
    }
  );
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// ── JSON TOGGLE ────────────────────────────────────────────
function toggleJson() {
  jsonVisible = !jsonVisible;
  const jsonEl = document.getElementById('jsonOutput');
  const arrow = document.getElementById('jsonArrow');
  jsonEl.classList.toggle('hidden', !jsonVisible);
  arrow.textContent = jsonVisible ? '▲' : '▼';
}

// ── RESET ──────────────────────────────────────────────────
function resetAnalysis(silently = false) {
  jsonVisible = false;
  document.getElementById('resultsPanel').classList.add('hidden');
  document.getElementById('loadingPanel').classList.add('hidden');
  document.getElementById('analyzerCard').style.opacity = '';
  document.getElementById('analyzerCard').style.pointerEvents = '';
  document.getElementById('analyzeBtn').disabled = false;

  if (!silently) {
    document.getElementById(currentMode === 'image' ? 'imageDescInput' : 'mainInput').value = '';
    removeImage();
    document.getElementById('charCounter').textContent = '0 characters';
    document.getElementById('analyzerCard').scrollIntoView({ behavior: 'smooth' });
  }

  const jsonOutput = document.getElementById('jsonOutput');
  if (jsonOutput) jsonOutput.classList.add('hidden');
  const arrow = document.getElementById('jsonArrow');
  if (arrow) arrow.textContent = '▼';
}

// ── ERROR HANDLING ─────────────────────────────────────────
function handleError(err) {
  console.error('DeepShield Error:', err);
  let msg = err.message || 'Unknown error';

  if (msg.includes('API key not valid') || msg.includes('400')) {
    msg = 'Invalid API key. Please check your Gemini API key.';
    setTimeout(openApiModal, 500);
  } else if (msg.includes('429') || msg.includes('quota')) {
    msg = 'Rate limit exceeded. Wait a moment and try again.';
  } else if (msg.includes('fetch') || msg.includes('network') || msg.includes('Failed')) {
    msg = 'Network error. Check your internet connection.';
  }

  showToast('❌', msg);

  // Show error in results area
  const panel = document.getElementById('resultsPanel');
  panel.classList.remove('hidden');
  panel.innerHTML = `
    <div class="glass-card" style="padding:36px; text-align:center; border-color:rgba(255,71,87,0.3);">
      <div style="font-size:48px; margin-bottom:16px;">⚠️</div>
      <h3 style="color:var(--red); margin-bottom:10px;">Analysis Failed</h3>
      <p style="color:var(--text-secondary); margin-bottom:20px;">${escapeHtml(msg)}</p>
      <button class="new-scan-btn" onclick="resetAnalysis()" style="max-width:200px; margin:0 auto;">
        🔄 Try Again
      </button>
    </div>
  `;
}

// ── TOAST ──────────────────────────────────────────────────
let toastTimer = null;
function showToast(icon, message) {
  const toast = document.getElementById('toast');
  document.getElementById('toastIcon').textContent = icon;
  document.getElementById('toastMsg').textContent = message;
  toast.classList.remove('hidden');
  toast.style.animation = 'none';
  requestAnimationFrame(() => {
    toast.style.animation = 'toastIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)';
  });
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add('hidden'), 3500);
}

// ── KEYBOARD SHORTCUTS ─────────────────────────────────────
document.addEventListener('keydown', (e) => {
  // Ctrl+Enter to analyze
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    e.preventDefault();
    runAnalysis();
  }
  // Escape to close modal
  if (e.key === 'Escape') {
    closeApiModal();
  }
  // Number keys 1-4 to switch modes
  if (!e.ctrlKey && !e.metaKey && !e.altKey) {
    const modeKeys = { '1': 'url', '2': 'text', '3': 'image', '4': 'news' };
    const activeEl = document.activeElement;
    const isTyping = activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA';
    if (!isTyping && modeKeys[e.key]) {
      switchMode(modeKeys[e.key]);
    }
  }
});

// ── BEGINNER MODE TOGGLE ────────────────────────────────────
document.getElementById('beginnerMode').addEventListener('change', () => {
  if (lastResult) {
    showResults(lastResult);
  }
});

// ── CSS SHAKE ANIMATION ────────────────────────────────────
const shakeStyle = document.createElement('style');
shakeStyle.textContent = `
  @keyframes shake {
    0%,100%{transform:translateX(0)}
    20%{transform:translateX(-8px)}
    40%{transform:translateX(8px)}
    60%{transform:translateX(-5px)}
    80%{transform:translateX(5px)}
  }
`;
document.head.appendChild(shakeStyle);

// ── TYPING EFFECT FOR HERO TITLE ────────────────────────────
window.addEventListener('load', () => {
  // Add entry animations to threat cards
  document.querySelectorAll('.threat-card').forEach((card, i) => {
    card.style.opacity = '0';
    card.style.transform = 'scale(0.8)';
    setTimeout(() => {
      card.style.transition = 'all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)';
      card.style.opacity = '1';
      card.style.transform = 'scale(1)';
    }, 800 + i * 150);
  });
});

// ── DEV LOG ──────────────────────────────────────────────
console.log('%c🛡️ DeepShield AI', 'font-size:24px; font-weight:bold; color:#00f5ff;');
console.log('%cPowered by Google Gemini AI', 'font-size:14px; color:#7c3aed;');
console.log('%cPress Ctrl+Enter to analyze, 1-4 to switch modes', 'font-size:12px; color:#666;');
