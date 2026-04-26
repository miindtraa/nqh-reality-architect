(() => {
  'use strict';

  const STORE_KEY = 'nqhRealityArchitect.v1';
  const defaultState = {
    agreed: false,
    goal: { text: '', area: 'Healing Practice', date: '', why: '', identity: '' },
    scan: { vision: 5, repetition: 5, action: 5, block: '', diagnosis: '', focus: 'Vision' },
    coding: { see: '', hear: '', place: '', proof: '', emotion: 'Peace', body: '', anchor: 'Thumb + middle finger', phrase: 'This is already becoming my reality.', action: '', script: '' },
    dailyLogs: [],
    evidence: [],
    clients: []
  };

  let state = loadState();

  const $ = (id) => document.getElementById(id);
  const $$ = (selector) => Array.from(document.querySelectorAll(selector));

  function loadState() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      return raw ? deepMerge(structuredClone(defaultState), JSON.parse(raw)) : structuredClone(defaultState);
    } catch (error) {
      console.warn('Could not load saved state', error);
      return structuredClone(defaultState);
    }
  }

  function deepMerge(target, source) {
    Object.keys(source || {}).forEach((key) => {
      if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
        target[key] = deepMerge(target[key] || {}, source[key]);
      } else {
        target[key] = source[key];
      }
    });
    return target;
  }

  function saveState() {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
    render();
  }

  function todayISO() {
    return new Date().toISOString().slice(0, 10);
  }

  function showToast(message) {
    const toast = $('toast');
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2200);
  }

  function setView(viewName) {
    $$('.view').forEach((view) => view.classList.toggle('active-view', view.id === viewName));
    $$('.nav-item').forEach((btn) => btn.classList.toggle('active', btn.dataset.view === viewName));
    const titles = {
      dashboard: 'Reality Dashboard',
      setup: 'Goal Setup',
      scanner: 'Manifestation Gap Scanner',
      coding: 'Neuro-Vision Coding Studio',
      tracker: 'Daily Tracker',
      evidence: 'Reality Evidence Vault',
      practitioner: 'Practitioner Mode',
      ip: 'IP & Export'
    };
    $('viewTitle').textContent = titles[viewName] || 'NQH™ Reality Architect';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function diagnosisFor(scan) {
    const scores = [
      { key: 'Vision', value: Number(scan.vision), advice: 'Your immediate focus is to make the future scene more specific, sensory, and emotionally believable. Use the Coding Studio before pushing harder on action.' },
      { key: 'Repetition', value: Number(scan.repetition), advice: 'Your immediate focus is consistent nervous-system installation. Repeat the script morning and night for 7 days before judging results.' },
      { key: 'Aligned Action', value: Number(scan.action), advice: 'Your immediate focus is evidence-generating action. Choose one small action every day from the identity of the person who already has this result.' }
    ].sort((a, b) => a.value - b.value);

    const lowest = scores[0];
    const average = Math.round((Number(scan.vision) + Number(scan.repetition) + Number(scan.action)) / 3);
    const headline = average >= 8 ? 'High coherence cycle' : average >= 5 ? 'Partial coherence cycle' : 'Low coherence cycle';
    const blockLine = scan.block ? `\n\nCurrent block named by user: ${scan.block}` : '';
    return {
      focus: lowest.key,
      text: `${headline}. Primary gap: ${lowest.key}.\n\n${lowest.advice}\n\nNext 24-hour prescription: complete one Neuro-Vision Coding practice, take one aligned action, and log one piece of evidence.${blockLine}`
    };
  }

  function generateScript() {
    const goal = state.goal.text || 'my chosen manifestation goal';
    const identity = state.goal.identity || 'I am the kind of person who acts from this reality with clarity, safety, and consistency.';
    const c = state.coding;
    return `MY NQH™ NEURO-VISION CODING SCRIPT\n\nReality Statement:\nI am now living the reality where ${goal}\n\nSensory Scene:\nI see ${c.see || 'clear visual proof of this reality around me'}.\nI hear ${c.hear || 'supportive words, confirmations, and responses that match this new reality'}.\nI am in ${c.place || 'a space that feels aligned, safe, and expansive'}.\nThe visible proof is ${c.proof || 'present through results, messages, opportunities, money movement, and embodied confidence'}.\n\nEmotional Saturation:\nI allow the emotion of ${c.emotion} to become real in my body. I feel it in my ${c.body || 'body'} and let my nervous system recognize this reality as safe, possible, and natural.\n\nIdentity Installation:\n${identity}\n\nBody Anchor:\nI now activate my anchor: ${c.anchor}.\nMy anchor phrase is: “${c.phrase || 'This is already becoming my reality.'}”\n\nNervous System Command:\nMy mind, brain, body, energy, and field now recognize this future as safe, familiar, natural, and available. I do not chase this reality. I embody it, repeat it, act from it, and collect evidence for it.\n\nAligned Action:\nToday, I act from this reality by: ${c.action || 'choosing one concrete aligned action before the day ends'}.\n\nEvidence Declaration:\nI now notice every sign, opportunity, inner shift, conversation, client response, and measurable proof that this reality is forming.\n\nSeal:\nThis is encoded with clarity, safety, repetition, action, and evidence.\n© Miindtraa Global | Dr Amaey & Pankaj | NQH™`;
  }

  function calculateCompletion() {
    const today = todayISO();
    const log = state.dailyLogs.find((item) => item.date === today);
    if (!log) return 0;
    return Math.round(([log.didVision, log.didRepetition, log.didAction, log.didEvidence].filter(Boolean).length / 4) * 100);
  }

  function renderDashboard() {
    const scan = state.scan;
    $('dashVision').textContent = `${scan.vision}/10`;
    $('dashRepetition').textContent = `${scan.repetition}/10`;
    $('dashAction').textContent = `${scan.action}/10`;
    $('currentGoalTitle').textContent = state.goal.text || 'No goal set yet';
    $('currentGoalMeta').textContent = state.goal.text ? `${state.goal.area}${state.goal.date ? ' • Target: ' + state.goal.date : ''}` : 'Create your goal to begin the Session 13/14 work.';
    $('latestDiagnosis').textContent = scan.diagnosis || 'Run the Gap Scanner to receive your current manifestation diagnosis.';
    $('todaysFocus').textContent = `${scan.focus || 'Vision'} focus`;

    const completion = calculateCompletion();
    $('completionScore').textContent = `${completion}%`;
    $('completionRing').style.setProperty('--ring', `${completion}%`);
  }

  function renderForms() {
    $('goalText').value = state.goal.text;
    $('goalArea').value = state.goal.area;
    $('goalDate').value = state.goal.date;
    $('goalWhy').value = state.goal.why;
    $('identityText').value = state.goal.identity;

    $('visionScore').value = state.scan.vision;
    $('repetitionScore').value = state.scan.repetition;
    $('actionScore').value = state.scan.action;
    $('visionValue').textContent = `${state.scan.vision}/10`;
    $('repetitionValue').textContent = `${state.scan.repetition}/10`;
    $('actionValue').textContent = `${state.scan.action}/10`;
    $('blockText').value = state.scan.block;
    if (state.scan.diagnosis) {
      $('scannerResult').innerHTML = `<p class="eyebrow">Current diagnosis</p><h3>${escapeHtml(state.scan.focus)} gap</h3><p>${escapeHtml(state.scan.diagnosis).replace(/\n/g, '<br>')}</p>`;
    }

    $('sceneSee').value = state.coding.see;
    $('sceneHear').value = state.coding.hear;
    $('scenePlace').value = state.coding.place;
    $('sceneProof').value = state.coding.proof;
    $('emotionSelect').value = state.coding.emotion;
    $('bodyLocation').value = state.coding.body;
    $('anchorSelect').value = state.coding.anchor;
    $('anchorPhrase').value = state.coding.phrase;
    $('codingAction').value = state.coding.action;
    if (state.coding.script) {
      $('generatedScript').textContent = state.coding.script;
    }
  }

  function renderDailyLogs() {
    const list = $('dailyLogs');
    if (!state.dailyLogs.length) {
      list.innerHTML = '<p class="soft-text">No daily logs yet.</p>';
      return;
    }
    list.innerHTML = state.dailyLogs.slice().reverse().map((log) => `
      <div class="entry">
        <p class="entry-meta">${escapeHtml(log.date)} • ${escapeHtml(log.state || 'State not named')}</p>
        <h4>${[log.didVision && 'Vision', log.didRepetition && 'Repetition', log.didAction && 'Action', log.didEvidence && 'Evidence'].filter(Boolean).join(' + ') || 'No boxes checked'}</h4>
        <p><strong>Action:</strong> ${escapeHtml(log.action || 'Not entered')}</p>
        <p>${escapeHtml(log.reflection || '')}</p>
      </div>
    `).join('');
  }

  function renderEvidence() {
    $('evidenceCount').textContent = `${state.evidence.length} ${state.evidence.length === 1 ? 'entry' : 'entries'}`;
    const list = $('evidenceList');
    if (!state.evidence.length) {
      list.innerHTML = '<p class="soft-text">No evidence logged yet.</p>';
      return;
    }
    list.innerHTML = state.evidence.slice().reverse().map((entry) => `
      <div class="entry">
        <p class="entry-meta">${escapeHtml(entry.date)} • ${escapeHtml(entry.type)}</p>
        <h4>${escapeHtml(entry.text)}</h4>
        <p><strong>Chosen meaning:</strong> ${escapeHtml(entry.meaning || 'Not entered')}</p>
      </div>
    `).join('');
  }

  function renderClients() {
    const list = $('clientList');
    if (!state.clients.length) {
      list.innerHTML = '<p class="soft-text">No client notes yet.</p>';
      return;
    }
    list.innerHTML = state.clients.slice().reverse().map((client) => `
      <div class="entry">
        <p class="entry-meta">Review: ${escapeHtml(client.review || 'Not set')} • Gap: ${escapeHtml(client.gap)}</p>
        <h4>${escapeHtml(client.name)}</h4>
        <p><strong>Goal:</strong> ${escapeHtml(client.goal || 'Not entered')}</p>
        <p><strong>Homework:</strong> ${escapeHtml(client.homework)}</p>
        <p>${escapeHtml(client.notes || '')}</p>
      </div>
    `).join('');
  }

  function render() {
    $('yearNow').textContent = new Date().getFullYear();
    $('dailyDate').value = $('dailyDate').value || todayISO();
    $('evidenceDate').value = $('evidenceDate').value || todayISO();
    renderDashboard();
    renderForms();
    renderDailyLogs();
    renderEvidence();
    renderClients();
    $('agreementModal').classList.toggle('active', !state.agreed);
  }

  function escapeHtml(value) {
    return String(value || '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');
  }

  function download(filename, content, type = 'application/json') {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function exportEvidenceCsv() {
    const rows = [['Date', 'Type', 'Evidence', 'Chosen Meaning']].concat(state.evidence.map((e) => [e.date, e.type, e.text, e.meaning]));
    const csv = rows.map((row) => row.map((cell) => `"${String(cell || '').replaceAll('"', '""')}"`).join(',')).join('\n');
    download(`nqh-evidence-${todayISO()}.csv`, csv, 'text/csv');
  }

  function bindEvents() {
    $('navList').addEventListener('click', (event) => {
      const btn = event.target.closest('[data-view]');
      if (btn) setView(btn.dataset.view);
    });

    $$('[data-jump]').forEach((btn) => btn.addEventListener('click', () => setView(btn.dataset.jump)));
    $('openSetupBtn').addEventListener('click', () => setView('setup'));
    $('printBtn').addEventListener('click', () => window.print());

    $('agreeCheck').addEventListener('change', (event) => {
      $('enterAppBtn').disabled = !event.target.checked;
    });
    $('enterAppBtn').addEventListener('click', () => {
      state.agreed = true;
      saveState();
      showToast('Welcome to NQH™ Reality Architect');
    });

    $('goalForm').addEventListener('submit', (event) => {
      event.preventDefault();
      state.goal = {
        text: $('goalText').value.trim(),
        area: $('goalArea').value,
        date: $('goalDate').value,
        why: $('goalWhy').value.trim(),
        identity: $('identityText').value.trim()
      };
      saveState();
      showToast('Goal saved');
    });

    ['visionScore', 'repetitionScore', 'actionScore'].forEach((id) => {
      $(id).addEventListener('input', () => {
        $('visionValue').textContent = `${$('visionScore').value}/10`;
        $('repetitionValue').textContent = `${$('repetitionScore').value}/10`;
        $('actionValue').textContent = `${$('actionScore').value}/10`;
      });
    });

    $('scannerForm').addEventListener('submit', (event) => {
      event.preventDefault();
      state.scan.vision = Number($('visionScore').value);
      state.scan.repetition = Number($('repetitionScore').value);
      state.scan.action = Number($('actionScore').value);
      state.scan.block = $('blockText').value.trim();
      const result = diagnosisFor(state.scan);
      state.scan.focus = result.focus;
      state.scan.diagnosis = result.text;
      saveState();
      showToast('Diagnosis generated');
    });

    $('codingForm').addEventListener('submit', (event) => {
      event.preventDefault();
      state.coding = {
        see: $('sceneSee').value.trim(),
        hear: $('sceneHear').value.trim(),
        place: $('scenePlace').value.trim(),
        proof: $('sceneProof').value.trim(),
        emotion: $('emotionSelect').value,
        body: $('bodyLocation').value.trim(),
        anchor: $('anchorSelect').value,
        phrase: $('anchorPhrase').value.trim(),
        action: $('codingAction').value.trim(),
        script: ''
      };
      state.coding.script = generateScript();
      saveState();
      showToast('Script generated');
    });

    $('copyScriptBtn').addEventListener('click', async () => {
      const script = state.coding.script || generateScript();
      try {
        await navigator.clipboard.writeText(script);
        showToast('Script copied');
      } catch {
        showToast('Copy unavailable. Select and copy manually.');
      }
    });

    $('dailyForm').addEventListener('submit', (event) => {
      event.preventDefault();
      const log = {
        date: $('dailyDate').value || todayISO(),
        state: $('dailyState').value.trim(),
        didVision: $('didVision').checked,
        didRepetition: $('didRepetition').checked,
        didAction: $('didAction').checked,
        didEvidence: $('didEvidence').checked,
        action: $('dailyAction').value.trim(),
        reflection: $('dailyReflection').value.trim(),
        createdAt: new Date().toISOString()
      };
      state.dailyLogs = state.dailyLogs.filter((item) => item.date !== log.date).concat(log).sort((a, b) => a.date.localeCompare(b.date));
      event.target.reset();
      $('dailyDate').value = todayISO();
      saveState();
      showToast('Daily log saved');
    });

    $('evidenceForm').addEventListener('submit', (event) => {
      event.preventDefault();
      const entry = {
        id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
        date: $('evidenceDate').value || todayISO(),
        type: $('evidenceType').value,
        text: $('evidenceText').value.trim(),
        meaning: $('evidenceMeaning').value.trim(),
        createdAt: new Date().toISOString()
      };
      if (!entry.text) {
        showToast('Add evidence text first');
        return;
      }
      state.evidence.push(entry);
      event.target.reset();
      $('evidenceDate').value = todayISO();
      saveState();
      showToast('Evidence added');
    });

    $('clientForm').addEventListener('submit', (event) => {
      event.preventDefault();
      const client = {
        id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
        name: $('clientName').value.trim() || 'Unnamed client',
        gap: $('clientGap').value,
        goal: $('clientGoal').value.trim(),
        homework: $('clientHomework').value,
        review: $('clientReview').value,
        notes: $('clientNotes').value.trim(),
        createdAt: new Date().toISOString()
      };
      state.clients.push(client);
      event.target.reset();
      saveState();
      showToast('Client note saved');
    });

    $('clearLogsBtn').addEventListener('click', () => {
      if (confirm('Clear all daily logs?')) {
        state.dailyLogs = [];
        saveState();
      }
    });

    $('clearClientsBtn').addEventListener('click', () => {
      if (confirm('Clear all client notes?')) {
        state.clients = [];
        saveState();
      }
    });

    $('exportCsvBtn').addEventListener('click', exportEvidenceCsv);
    $('exportJsonBtn').addEventListener('click', () => download(`nqh-reality-architect-backup-${todayISO()}.json`, JSON.stringify(state, null, 2)));

    $('restoreInput').addEventListener('change', async (event) => {
      const file = event.target.files?.[0];
      if (!file) return;
      try {
        const restored = JSON.parse(await file.text());
        state = deepMerge(structuredClone(defaultState), restored);
        saveState();
        showToast('Backup restored');
      } catch (error) {
        console.error(error);
        showToast('Invalid backup file');
      }
    });

    $('resetAllBtn').addEventListener('click', () => {
      if (confirm('Reset all local data including agreement, goal, logs, evidence, and clients?')) {
        state = structuredClone(defaultState);
        saveState();
      }
    });
  }

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    bindEvents();
    render();
  });
})();
