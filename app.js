// ===================== DATA LAYER =====================
const DB = {
  get(key, fallback = null) {
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
  },
  set(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} },
  remove(key) { localStorage.removeItem(key); },

  getSettings() {
    return this.get('settings', {
      name: '',
      startDate: null,
      morningTime: '08:00',
      eveningTime: '21:00',
      notificationsEnabled: false,
      theme: 'light',
      emergencyContacts: [],
    });
  },
  saveSettings(s) { this.set('settings', s); },


  getStreak() {
    const s = this.get('settings');
    if (!s || !s.startDate) return { days: 0, hours: 0, minutes: 0, seconds: 0, totalSeconds: 0 };
    const start = new Date(s.startDate);
    const now = new Date();
    const diff = Math.max(0, now - start);
    const totalSeconds = Math.floor(diff / 1000);
    return {
      days: Math.floor(diff / 86400000),
      hours: Math.floor((diff % 86400000) / 3600000),
      minutes: Math.floor((diff % 3600000) / 60000),
      seconds: Math.floor((diff % 60000) / 1000),
      totalSeconds,
    };
  },

  getLongestStreak() { return this.get('longestStreak', 0); },
  updateLongestStreak(days) {
    const cur = this.getLongestStreak();
    if (days > cur) this.set('longestStreak', days);
  },

  getRelapses() { return this.get('relapses', []); },
  addRelapse() {
    const r = this.getRelapses();
    r.push({ date: new Date().toISOString() });
    this.set('relapses', r);
  },

  getJournal() { return this.get('journal', []); },
  saveJournal(entries) { this.set('journal', entries); },
  addJournalEntry(entry) {
    const j = this.getJournal();
    const today = new Date().toDateString();
    const idx = j.findIndex(e => new Date(e.date).toDateString() === today);
    if (idx >= 0) j[idx] = entry; else j.unshift(entry);
    this.saveJournal(j);
  },

  getTodayKey() { return new Date().toDateString(); },

  getTaskCompletion() { return this.get('taskCompletion', {}); },
  setTaskComplete(taskId, done) {
    const tc = this.getTaskCompletion();
    const today = this.getTodayKey();
    if (!tc[today]) tc[today] = {};
    tc[today][taskId] = done;
    // prune old keys (keep 90 days)
    const keys = Object.keys(tc).sort();
    if (keys.length > 90) delete tc[keys[0]];
    this.set('taskCompletion', tc);
  },
  isTodayComplete(taskId) {
    const tc = this.getTaskCompletion();
    return !!(tc[this.getTodayKey()] || {})[taskId];
  },
  getTaskStreaks() { return this.get('taskStreaks', {}); },
  updateTaskStreak(taskId, done) {
    const ts = this.getTaskStreaks();
    if (!ts[taskId]) ts[taskId] = { streak: 0, lastDate: null };
    const today = this.getTodayKey();
    const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
    const yStr = yesterday.toDateString();
    if (done) {
      if (ts[taskId].lastDate === today) return;
      if (ts[taskId].lastDate === yStr) ts[taskId].streak++;
      else ts[taskId].streak = 1;
      ts[taskId].lastDate = today;
    }
    this.set('taskStreaks', ts);
  },

  getCustomTasks() { return this.get('customTasks', []); },
  addCustomTask(task) {
    const tasks = this.getCustomTasks();
    tasks.push(task);
    this.set('customTasks', tasks);
  },
  removeCustomTask(id) {
    const tasks = this.getCustomTasks().filter(t => t.id !== id);
    this.set('customTasks', tasks);
  },

  getXP() { return this.get('xp', 0); },
  addXP(amount) {
    const xp = this.getXP() + amount;
    this.set('xp', xp);
    return xp;
  },
  getLevel() {
    const xp = this.getXP();
    return Math.floor(xp / 100) + 1;
  },
  getXPProgress() {
    return this.getXP() % 100;
  },

  getDayLog() { return this.get('dayLog', {}); },
  markDayClean(dateStr) {
    const log = this.getDayLog();
    log[dateStr] = 'clean';
    this.set('dayLog', log);
  },
  markDayRelapse(dateStr) {
    const log = this.getDayLog();
    log[dateStr] = 'relapse';
    this.set('dayLog', log);
  },
};

// ===================== MILESTONES =====================
const MILESTONES = [
  { days: 1,   icon: '🌱', name: 'First Step',         desc: 'One day clean. The journey begins.' },
  { days: 3,   icon: '💪', name: 'Breaking Chains',    desc: 'Three days of freedom.' },
  { days: 7,   icon: '⚡', name: 'One Week Warrior',   desc: 'Testosterone is surging. Feel the energy.' },
  { days: 14,  icon: '🏆', name: 'Two Week Champion',  desc: 'Brain fog lifting. Mind sharpening.' },
  { days: 21,  icon: '🦅', name: 'Three Week Titan',   desc: 'Habit loops rewiring. You are changing.' },
  { days: 30,  icon: '🔥', name: 'One Month Master',   desc: 'Dopamine receptors healing significantly.' },
  { days: 60,  icon: '💎', name: 'Two Month Victor',   desc: 'Confidence and drive at new highs.' },
  { days: 90,  icon: '🧠', name: '90-Day Legend',      desc: 'The reboot. Major neurological rewiring complete.' },
  { days: 180, icon: '🌟', name: 'Half Year Hero',     desc: 'Six months of building your real self.' },
  { days: 365, icon: '👑', name: 'Year One Champion',  desc: 'One full year. You are transformed.' },
];

// ===================== DEFAULT TASKS =====================
const DEFAULT_TASKS = [
  { id: 'cold_shower',  name: 'Cold Shower',           icon: '🚿', desc: '2-5 min cold water', xp: 15, category: 'body' },
  { id: 'exercise',     name: 'Exercise (30 min)',      icon: '🏃', desc: 'Any physical activity', xp: 20, category: 'body' },
  { id: 'meditate',     name: 'Meditation (10 min)',    icon: '🧘', desc: 'Calm the mind', xp: 15, category: 'mind' },
  { id: 'journal',      name: 'Write Journal',          icon: '📔', desc: 'Reflect on your day', xp: 10, category: 'mind' },
  { id: 'read',         name: 'Read (30 min)',           icon: '📚', desc: 'Books, not screens', xp: 10, category: 'mind' },
  { id: 'gratitude',    name: 'Gratitude Practice',     icon: '🙏', desc: 'Name 3 things you\'re grateful for', xp: 10, category: 'mind' },
  { id: 'connect',      name: 'Connect With Someone',   icon: '🤝', desc: 'Real human connection', xp: 15, category: 'social' },
  { id: 'water',        name: 'Drink 8 Glasses Water',  icon: '💧', desc: 'Stay hydrated', xp: 5, category: 'body' },
  { id: 'sleep',        name: 'Sleep Before 11pm',      icon: '😴', desc: 'Quality sleep = recovery', xp: 10, category: 'body' },
  { id: 'no_phone_bed', name: 'No Phone in Bedroom',    icon: '📵', desc: 'Keep your sanctuary clean', xp: 10, category: 'protection' },
  { id: 'outside',      name: 'Go Outside',             icon: '🌳', desc: 'Sunlight and fresh air', xp: 10, category: 'body' },
  { id: 'hobby',        name: 'Work on a Hobby',        icon: '🎨', desc: 'Build something real', xp: 10, category: 'growth' },
];

// ===================== NOTIFICATIONS =====================
const Notifications = {
  sw: null,

  async init() {
    if (!('serviceWorker' in navigator)) return;
    try {
      const reg = await navigator.serviceWorker.register('sw.js');
      this.sw = reg;
    } catch {}
  },

  async requestPermission() {
    if (!('Notification' in window)) return false;
    const result = await Notification.requestPermission();
    return result === 'granted';
  },

  scheduleDaily() {
    const settings = DB.getSettings();
    if (!settings.notificationsEnabled) return;
    this.scheduleMorning(settings.morningTime);
    this.scheduleEvening(settings.eveningTime);
  },

  scheduleMorning(time) {
    const [h, m] = time.split(':').map(Number);
    const now = new Date();
    const target = new Date();
    target.setHours(h, m, 0, 0);
    if (target <= now) target.setDate(target.getDate() + 1);
    const delay = target - now;
    this._send(delay, '🌅 Good Morning, Warrior!', 'Start strong. Check your daily habits and set your intention.', 'morning', '/index.html#tasks');
  },

  scheduleEvening(time) {
    const [h, m] = time.split(':').map(Number);
    const now = new Date();
    const target = new Date();
    target.setHours(h, m, 0, 0);
    if (target <= now) target.setDate(target.getDate() + 1);
    const delay = target - now;
    this._send(delay, '🌙 Evening Check-In', 'Time to journal and reflect on today\'s wins. You\'re doing great.', 'evening', '/index.html#journal');
  },

  _send(delay, title, body, tag, url) {
    if (!navigator.serviceWorker.controller) return;
    navigator.serviceWorker.controller.postMessage({ type: 'SCHEDULE_NOTIFICATION', delay, title, body, tag, url });
  },

  fireNow(title, body) {
    if (Notification.permission === 'granted') {
      new Notification(title, { body, icon: 'icon.svg' });
    }
  },
};

// ===================== ROUTER =====================
const Router = {
  current: 'home',
  pages: ['home', 'emergency', 'tasks', 'journal', 'progress', 'learn', 'settings'],

  go(page) {
    if (!this.pages.includes(page)) page = 'home';
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    const el = document.getElementById('page-' + page);
    if (el) el.classList.add('active');
    const nav = document.querySelector(`.nav-item[data-page="${page}"]`);
    if (nav) nav.classList.add('active');
    this.current = page;
    window.location.hash = page;
    Pages[page]?.render?.();
    window.scrollTo(0, 0);
  },

  init() {
    const hash = window.location.hash.replace('#', '') || 'home';
    this.go(hash);
    window.addEventListener('hashchange', () => {
      const p = window.location.hash.replace('#', '') || 'home';
      this.go(p);
    });
  }
};

// ===================== TOAST =====================
const Toast = {
  show(msg, type = 'info', icon = 'ℹ️') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span>${icon}</span><span>${msg}</span>`;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 4200);
  },
  success(msg) { this.show(msg, 'success', '✅'); },
  error(msg) { this.show(msg, 'error', '❌'); },
  info(msg) { this.show(msg, 'info', '💡'); },
};

// ===================== CONFETTI =====================
function fireConfetti() {
  const container = document.createElement('div');
  container.className = 'confetti-container';
  document.body.appendChild(container);
  const colors = ['#7C3AED','#10B981','#F59E0B','#EF4444','#3B82F6','#EC4899'];
  for (let i = 0; i < 80; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    piece.style.cssText = `
      left: ${Math.random() * 100}%;
      background: ${colors[Math.floor(Math.random() * colors.length)]};
      width: ${6 + Math.random() * 8}px;
      height: ${6 + Math.random() * 8}px;
      border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
      animation-duration: ${1.5 + Math.random() * 2}s;
      animation-delay: ${Math.random() * 0.8}s;
    `;
    container.appendChild(piece);
  }
  setTimeout(() => container.remove(), 4000);
}

// ===================== STREAK UTILS =====================
function getMilestone(days) {
  let current = null;
  for (const m of MILESTONES) {
    if (days >= m.days) current = m;
  }
  return current;
}
function getNextMilestone(days) {
  return MILESTONES.find(m => m.days > days) || null;
}

// ===================== PAGES =====================
const Pages = {

  // ---- HOME ----
  home: {
    timerInterval: null,
    render() {
      const settings = DB.getSettings();
      if (!settings.startDate) {
        this.renderSetup();
        return;
      }
      this.renderDashboard();
      this.startTimer();
    },

    renderSetup() {
      document.getElementById('page-home').innerHTML = `
        <div style="text-align:center; padding: 40px 0;">
          <div style="font-size:4rem; margin-bottom:16px;">🌱</div>
          <h2 style="font-size:1.5rem; font-weight:800; margin-bottom:8px;">Welcome to ReNew</h2>
          <p style="color:var(--text-secondary); font-size:0.9rem; line-height:1.6; margin-bottom:28px;">
            Your journey to freedom starts here.<br>Let's set your recovery start date.
          </p>
          <div class="card" style="text-align:left;">
            <div class="card-label">Your Name (Optional)</div>
            <input id="setup-name" type="text" placeholder="How should we call you?" style="width:100%; background:var(--bg-glass); border:1px solid var(--border); border-radius:var(--radius-sm); padding:10px 12px; color:var(--text-primary); font-size:0.9rem; outline:none; margin-bottom:16px;">
            <div class="card-label">Recovery Start Date & Time</div>
            <input id="setup-date" type="datetime-local" style="width:100%; background:var(--bg-glass); border:1px solid var(--border); border-radius:var(--radius-sm); padding:10px 12px; color:var(--text-primary); font-size:0.9rem; outline:none; margin-bottom:20px;">
            <button class="btn btn-primary btn-full" onclick="Pages.home.setupSave()">🚀 Start My Journey</button>
          </div>
        </div>`;
      const now = new Date();
      now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
      document.getElementById('setup-date').value = now.toISOString().slice(0, 16);
    },

    setupSave() {
      const name = document.getElementById('setup-name').value.trim();
      const date = document.getElementById('setup-date').value;
      if (!date) { Toast.error('Please select a start date'); return; }
      const s = DB.getSettings();
      s.name = name;
      s.startDate = new Date(date).toISOString();
      DB.saveSettings(s);
      DB.markDayClean(new Date(date).toDateString());
      Toast.success('Journey started! You\'ve got this. 💪');
      this.renderDashboard();
      this.startTimer();
    },

    renderDashboard() {
      const streak = DB.getStreak();
      const settings = DB.getSettings();
      const relapses = DB.getRelapses();
      const longest = DB.getLongestStreak();
      const milestone = getMilestone(streak.days);
      const nextMilestone = getNextMilestone(streak.days);
      const quote = this.getDailyQuote();
      const level = DB.getLevel();
      const xpProgress = DB.getXPProgress();

      // Benefits achieved
      const achievedBenefits = window.AppData.BENEFITS_TIMELINE.filter(b => streak.days >= b.day).slice(-2);
      const upcomingBenefit = window.AppData.BENEFITS_TIMELINE.find(b => b.day > streak.days);

      const progressPct = nextMilestone
        ? Math.min(100, ((streak.days - (getMilestone(streak.days)?.days || 0)) / (nextMilestone.days - (getMilestone(streak.days)?.days || 0))) * 100)
        : 100;
      const circumference = 2 * Math.PI * 64;
      const offset = circumference - (progressPct / 100) * circumference;

      document.getElementById('page-home').innerHTML = `
        <div class="streak-hero">
          <div class="streak-hero-grid"></div>
          <svg style="position:absolute;width:0;height:0">
            <defs>
              <linearGradient id="ringGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" style="stop-color:#A78BFA"/>
                <stop offset="100%" style="stop-color:#7C3AED"/>
              </linearGradient>
            </defs>
          </svg>
          <div class="ring-container">
            <svg class="ring-svg" width="160" height="160" viewBox="0 0 160 160">
              <circle class="ring-track" cx="80" cy="80" r="64"/>
              <circle class="ring-progress" cx="80" cy="80" r="64"
                stroke-dasharray="${circumference}"
                stroke-dashoffset="${offset}"
                id="ring-progress-circle"/>
            </svg>
            <div class="ring-center">
              <div class="streak-days" id="streak-days">${streak.days}</div>
              <div class="streak-label">Days Clean</div>
            </div>
          </div>
          <div class="streak-timer" id="streak-timer">
            <div class="timer-unit"><div class="timer-num" id="t-h">${String(streak.hours).padStart(2,'0')}</div><div class="timer-label">hrs</div></div>
            <div class="timer-sep">:</div>
            <div class="timer-unit"><div class="timer-num" id="t-m">${String(streak.minutes).padStart(2,'0')}</div><div class="timer-label">min</div></div>
            <div class="timer-sep">:</div>
            <div class="timer-unit"><div class="timer-num" id="t-s">${String(streak.seconds).padStart(2,'0')}</div><div class="timer-label">sec</div></div>
          </div>
          ${milestone ? `<div class="streak-badge">${milestone.icon} ${milestone.name}</div>` : '<div class="streak-badge">🌱 Starting Out</div>'}
        </div>

        <div class="xp-card">
          <div class="xp-level-badge">L${level}</div>
          <div class="xp-info">
            <div class="xp-title-row">
              <span class="xp-title">⚡ Level ${level}</span>
              <span class="xp-count">${xpProgress}/100 XP</span>
            </div>
            <div class="xp-bar-track"><div class="xp-bar-fill" style="width:${xpProgress}%"></div></div>
          </div>
        </div>

        <div class="quick-actions">
          <button class="quick-btn sos" onclick="Router.go('emergency')"><span class="qb-icon">🆘</span>Emergency SOS</button>
          <button class="quick-btn" onclick="Router.go('tasks')"><span class="qb-icon">✅</span>Today's Habits</button>
          <button class="quick-btn" onclick="Router.go('journal')"><span class="qb-icon">📔</span>Journal</button>
        </div>

        <div class="stats-row">
          <div class="stat-box"><div class="stat-num">${streak.days}</div><div class="stat-label">Current Streak</div></div>
          <div class="stat-box"><div class="stat-num">${longest}</div><div class="stat-label">Best Streak</div></div>
          <div class="stat-box"><div class="stat-num">${relapses.length}</div><div class="stat-label">Relapses</div></div>
        </div>

        <div class="quote-card">
          <div class="quote-text">"${quote.text}"</div>
          <div class="quote-author">— ${quote.author}</div>
        </div>

        ${nextMilestone ? `
        <div class="card">
          <div class="card-label">🎯 Next Milestone</div>
          <div style="display:flex;align-items:center;gap:12px;">
            <span style="font-size:2rem">${nextMilestone.icon}</span>
            <div>
              <div style="font-weight:700">${nextMilestone.name}</div>
              <div style="font-size:0.78rem;color:var(--text-muted)">${nextMilestone.days - streak.days} days to go · Day ${nextMilestone.days}</div>
            </div>
          </div>
        </div>` : ''}

        ${achievedBenefits.length || upcomingBenefit ? `
        <div class="card">
          <div class="card-label">🌿 Recovery Benefits</div>
          ${achievedBenefits.map(b => `
            <div class="benefit-item">
              <div class="benefit-dot achieved"></div>
              <div class="benefit-text">${b.benefit}</div>
              <div class="benefit-day">Day ${b.day}</div>
            </div>`).join('')}
          ${upcomingBenefit ? `
            <div class="benefit-item" style="opacity:0.5">
              <div class="benefit-dot upcoming"></div>
              <div class="benefit-text">${upcomingBenefit.benefit}</div>
              <div class="benefit-day">Day ${upcomingBenefit.day}</div>
            </div>` : ''}
        </div>` : ''}

        <div style="margin-top:8px; margin-bottom:8px;">
          <button class="btn btn-ghost btn-sm" onclick="Pages.home.showRelapseModal()" style="width:100%;color:var(--danger);border-color:rgba(239,68,68,0.2)">
            ⚠️ I Relapsed — Reset & Start Over
          </button>
        </div>

        <div id="relapse-modal" class="modal-overlay">
          <div class="modal">
            <div class="modal-handle"></div>
            <div class="modal-title">⚠️ Relapse — It's Okay</div>
            <div class="relapse-warning">
              Relapse is part of many recovery journeys. It doesn't erase your progress — your brain has already changed.
              What matters is that you get back up. Every moment of choosing freedom counts.
            </div>
            <p style="font-size:0.85rem;color:var(--text-secondary);line-height:1.6;margin-bottom:16px;">
              Are you sure you want to reset your streak? This will record a relapse and restart your counter from now.
            </p>
            <div style="display:flex;gap:10px;">
              <button class="btn btn-ghost btn-full" onclick="Pages.home.closeRelapseModal()">Cancel</button>
              <button class="btn btn-danger btn-full" onclick="Pages.home.confirmRelapse()">Reset & Restart</button>
            </div>
          </div>
        </div>
      `;
    },

    startTimer() {
      clearInterval(this.timerInterval);
      this.timerInterval = setInterval(() => {
        if (Router.current !== 'home') return;
        const streak = DB.getStreak();
        const dEl = document.getElementById('streak-days');
        const hEl = document.getElementById('t-h');
        const mEl = document.getElementById('t-m');
        const sEl = document.getElementById('t-s');
        if (!dEl) { clearInterval(this.timerInterval); return; }
        dEl.textContent = streak.days;
        hEl.textContent = String(streak.hours).padStart(2, '0');
        mEl.textContent = String(streak.minutes).padStart(2, '0');
        sEl.textContent = String(streak.seconds).padStart(2, '0');
        DB.updateLongestStreak(streak.days);
        DB.markDayClean(new Date().toDateString());
      }, 1000);
    },

    getDailyQuote() {
      const quotes = window.AppData.QUOTES;
      const idx = Math.floor(new Date().getDate() % quotes.length);
      return quotes[idx];
    },

    showRelapseModal() { document.getElementById('relapse-modal').classList.add('open'); },
    closeRelapseModal() { document.getElementById('relapse-modal').classList.remove('open'); },

    confirmRelapse() {
      DB.addRelapse();
      DB.markDayRelapse(new Date().toDateString());
      const s = DB.getSettings();
      s.startDate = new Date().toISOString();
      DB.saveSettings(s);
      this.closeRelapseModal();
      Toast.info('Streak reset. You are not starting from zero — you\'re starting from experience. 💪');
      this.renderDashboard();
      this.startTimer();
    },
  },

  // ---- EMERGENCY ----
  emergency: {
    breathingInterval: null,
    urgeInterval: null,

    render() {
      document.getElementById('page-emergency').innerHTML = `
        <div class="sos-hero">
          <div class="sos-btn" id="sos-main-btn" onclick="Pages.emergency.activateSOS()">
            <span>🆘</span>
            <span>HELP ME</span>
          </div>
          <p class="sos-desc">Feeling an urge? Tap the button above<br>to get immediate help and tools.</p>
        </div>

        <div class="section-label">Immediate Tools</div>

        <div class="card breathing-card" id="breathing-section">
          <div class="card-label">💨 Box Breathing — Calm Your Nervous System</div>
          <div class="breath-circle" id="breath-circle">Ready</div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;">
            <div>
              <div class="breath-phase" id="breath-phase">Press Start</div>
              <div class="breath-count" id="breath-count">4</div>
            </div>
            <button class="btn btn-primary btn-sm" id="breath-btn" onclick="Pages.emergency.toggleBreathing()">▶ Start</button>
          </div>
        </div>

        <div class="card" id="urge-timer-section">
          <div class="card-label">⏱️ Urge Surfing Timer — Ride It Out (20 min)</div>
          <p style="font-size:0.83rem;color:var(--text-secondary);margin-bottom:8px;">Urges peak and pass in 20 minutes. Watch it fade.</p>
          <div class="urge-timer-display" id="urge-display">20:00</div>
          <div class="urge-progress"><div class="urge-progress-fill" id="urge-fill" style="width:0%"></div></div>
          <p style="font-size:0.78rem;color:var(--text-muted);text-align:center;margin:6px 0 10px;">
            <em id="urge-message">You are the surfer. The urge is just a wave.</em>
          </p>
          <div style="display:flex;gap:8px;">
            <button class="btn btn-primary btn-sm btn-full" id="urge-btn" onclick="Pages.emergency.toggleUrgeTimer()">▶ Start Timer</button>
            <button class="btn btn-ghost btn-sm" onclick="Pages.emergency.resetUrgeTimer()">↺</button>
          </div>
        </div>

        <div class="section-label">5-4-3-2-1 Grounding</div>
        <div class="card">
          <div class="card-label">🖐️ Ground Yourself in the Present Moment</div>
          <div id="grounding-steps">
            ${[
              { num: 5, sense: 'SEE', icon: '👁️', instruction: 'Name 5 things you can SEE right now. Look around slowly.' },
              { num: 4, sense: 'TOUCH', icon: '✋', instruction: 'Name 4 things you can TOUCH. Feel their texture.' },
              { num: 3, sense: 'HEAR', icon: '👂', instruction: 'Name 3 things you can HEAR. Listen carefully.' },
              { num: 2, sense: 'SMELL', icon: '👃', instruction: 'Name 2 things you can SMELL.' },
              { num: 1, sense: 'TASTE', icon: '👅', instruction: 'Name 1 thing you can TASTE.' },
            ].map((s, i) => `
              <div class="grounding-step ${i === 0 ? 'active' : ''}" id="ground-${i}" onclick="Pages.emergency.advanceGrounding(${i})">
                <div class="grounding-num">${s.num}</div>
                <div class="grounding-content">
                  <div class="grounding-title">${s.icon} ${s.sense}</div>
                  <div class="grounding-desc">${s.instruction}</div>
                </div>
              </div>`).join('')}
          </div>
          <button class="btn btn-ghost btn-sm btn-full" style="margin-top:10px" onclick="Pages.emergency.resetGrounding()">↺ Restart Grounding</button>
        </div>

        <div class="section-label">Quick Escapes</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px;">
          ${[
            { icon: '🚿', label: 'Cold Shower', action: "Pages.emergency.startColdShower()" },
            { icon: '🏃', label: '20 Pushups', action: "Pages.emergency.startExercise()" },
            { icon: '🚶', label: 'Go Outside', action: "Toast.info('Go outside right now. Walk for at least 10 minutes.')" },
            { icon: '📞', label: 'Call Someone', action: "Pages.emergency.showCallModal()" },
          ].map(a => `
            <button class="quick-btn" onclick="${a.action}" style="padding:18px 8px;">
              <span class="qb-icon">${a.icon}</span>${a.label}
            </button>`).join('')}
        </div>

        <div class="section-label">Coping Strategies</div>
        ${window.AppData.COPING_STRATEGIES.slice(0, 4).map(c => `
          <div class="coping-card">
            <div class="coping-card-header">
              <span class="coping-icon">${c.icon}</span>
              <span class="coping-title">${c.title}</span>
            </div>
            <div class="coping-desc">${c.desc}</div>
            <span class="coping-type">${c.type}</span>
          </div>`).join('')}

        <div id="cold-shower-modal" class="modal-overlay">
          <div class="modal">
            <div class="modal-handle"></div>
            <div class="modal-title">🚿 Cold Shower Protocol</div>
            <p style="font-size:0.85rem;color:var(--text-secondary);line-height:1.6;margin-bottom:16px;">
              Cold water shocks the system, reduces cortisol, and floods your body with endorphins.
              Start warm, then turn it fully cold for at least 2 minutes. The urge will be gone when you're done.
            </p>
            <div style="font-size:2rem;text-align:center;margin:16px 0" id="shower-timer">5:00</div>
            <button class="btn btn-primary btn-full" id="shower-btn" onclick="Pages.emergency.startShowerTimer()">▶ Start 5-Min Timer</button>
            <button class="btn btn-ghost btn-full" style="margin-top:8px" onclick="document.getElementById('cold-shower-modal').classList.remove('open')">Close</button>
          </div>
        </div>

        <div id="call-modal" class="modal-overlay">
          <div class="modal">
            <div class="modal-handle"></div>
            <div class="modal-title">📞 Reach Out — You're Not Alone</div>
            <p style="font-size:0.85rem;color:var(--text-secondary);line-height:1.6;margin-bottom:16px;">
              Calling someone is one of the most powerful urge-breaking tools. You don't need to talk about your addiction — just connect with another human being.
            </p>
            <div class="card" style="margin-bottom:10px">
              <div style="font-weight:700;margin-bottom:4px">💬 Talking helps because:</div>
              <ul style="font-size:0.82rem;color:var(--text-secondary);padding-left:16px;line-height:1.8">
                <li>Your brain's social bonding system activates</li>
                <li>Oxytocin is released — a natural counter to urges</li>
                <li>You shift from isolation (a trigger) to connection</li>
              </ul>
            </div>
            <p style="font-size:0.82rem;color:var(--text-muted);margin-bottom:12px">Call a friend, parent, sibling, or anyone you trust. Even a 5-minute chat helps.</p>
            <button class="btn btn-primary btn-full" onclick="document.getElementById('call-modal').classList.remove('open')">Got it — I'll call someone</button>
          </div>
        </div>
      `;
    },

    activateSOS() {
      const btn = document.getElementById('sos-main-btn');
      btn.style.transform = 'scale(0.95)';
      setTimeout(() => btn.style.transform = '', 150);
      Toast.info('You are stronger than this urge. Choose your tool below. 💪');
      document.getElementById('breathing-section').scrollIntoView({ behavior: 'smooth', block: 'center' });
    },

    breathingPhase: 0,
    breathingActive: false,
    breathingCount: 4,

    toggleBreathing() {
      this.breathingActive = !this.breathingActive;
      const btn = document.getElementById('breath-btn');
      if (this.breathingActive) {
        btn.textContent = '⏹ Stop';
        this.runBreathing();
      } else {
        clearInterval(this.breathingInterval);
        clearTimeout(this._breathTimeout);
        btn.textContent = '▶ Start';
        document.getElementById('breath-circle').className = 'breath-circle';
        document.getElementById('breath-circle').textContent = 'Ready';
        document.getElementById('breath-phase').textContent = 'Press Start';
        document.getElementById('breath-count').textContent = '4';
      }
    },

    runBreathing() {
      const phases = [
        { name: 'Inhale', duration: 4, class: 'inhale', color: '#7C3AED' },
        { name: 'Hold', duration: 4, class: 'hold', color: '#F59E0B' },
        { name: 'Exhale', duration: 4, class: 'exhale', color: '#10B981' },
        { name: 'Hold', duration: 4, class: 'exhale', color: '#3B82F6' },
      ];
      let phaseIdx = 0;
      let count = 0;

      const runPhase = () => {
        if (!this.breathingActive) return;
        const phase = phases[phaseIdx % phases.length];
        const circle = document.getElementById('breath-circle');
        const phaseEl = document.getElementById('breath-phase');
        const countEl = document.getElementById('breath-count');
        if (!circle) { this.breathingActive = false; return; }
        circle.className = `breath-circle ${phase.class}`;
        circle.textContent = phase.name;
        phaseEl.textContent = phase.name;
        count = phase.duration;
        countEl.textContent = count;

        const tick = setInterval(() => {
          if (!this.breathingActive) { clearInterval(tick); return; }
          count--;
          if (countEl) countEl.textContent = Math.max(0, count);
          if (count <= 0) {
            clearInterval(tick);
            phaseIdx++;
            this._breathTimeout = setTimeout(runPhase, 300);
          }
        }, 1000);
      };
      runPhase();
    },

    urgeRunning: false,
    urgeSeconds: 1200,
    urgeTotal: 1200,
    urgeMessages: [
      'You are the surfer. The urge is just a wave.',
      'Breathe. This feeling will pass.',
      'Your future self is watching — make them proud.',
      'Every second you wait, the urge weakens.',
      'You are not your urges. You are the observer.',
      'Stay with it. This is where strength is built.',
      'The wave is peaking. It will fall.',
      'Freedom is just on the other side of this moment.',
    ],

    toggleUrgeTimer() {
      this.urgeRunning = !this.urgeRunning;
      const btn = document.getElementById('urge-btn');
      if (this.urgeRunning) {
        btn.textContent = '⏸ Pause';
        this.runUrge();
      } else {
        clearInterval(this.urgeInterval);
        btn.textContent = '▶ Resume';
      }
    },

    runUrge() {
      this.urgeInterval = setInterval(() => {
        if (!this.urgeRunning) { clearInterval(this.urgeInterval); return; }
        this.urgeSeconds--;
        const elapsed = this.urgeTotal - this.urgeSeconds;
        const pct = (elapsed / this.urgeTotal) * 100;
        const m = Math.floor(this.urgeSeconds / 60);
        const s = this.urgeSeconds % 60;
        const display = document.getElementById('urge-display');
        const fill = document.getElementById('urge-fill');
        const msg = document.getElementById('urge-message');
        if (!display) { clearInterval(this.urgeInterval); return; }
        display.textContent = `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
        fill.style.width = pct + '%';
        if (elapsed % 90 === 0) msg.textContent = this.urgeMessages[Math.floor(Math.random() * this.urgeMessages.length)];
        if (this.urgeSeconds <= 0) {
          clearInterval(this.urgeInterval);
          this.urgeRunning = false;
          display.textContent = '✅ Done!';
          Toast.success('You surfed the urge! That was incredible. Add XP!');
          DB.addXP(25);
          fireConfetti();
        }
      }, 1000);
    },

    resetUrgeTimer() {
      clearInterval(this.urgeInterval);
      this.urgeRunning = false;
      this.urgeSeconds = 1200;
      const display = document.getElementById('urge-display');
      const fill = document.getElementById('urge-fill');
      const btn = document.getElementById('urge-btn');
      if (display) { display.textContent = '20:00'; fill.style.width = '0%'; btn.textContent = '▶ Start Timer'; }
    },

    advanceGrounding(idx) {
      const steps = document.querySelectorAll('.grounding-step');
      steps[idx].classList.remove('active');
      steps[idx].classList.add('done');
      if (idx + 1 < steps.length) {
        steps[idx + 1].classList.add('active');
      } else {
        Toast.success('Grounding complete! You are present. 🌿');
        DB.addXP(10);
      }
    },

    resetGrounding() {
      document.querySelectorAll('.grounding-step').forEach((s, i) => {
        s.className = `grounding-step ${i === 0 ? 'active' : ''}`;
      });
    },

    startColdShower() {
      document.getElementById('cold-shower-modal').classList.add('open');
    },

    showerRunning: false,
    showerSeconds: 300,

    startShowerTimer() {
      if (this.showerRunning) return;
      this.showerRunning = true;
      const btn = document.getElementById('shower-btn');
      btn.textContent = '⏳ Running...';
      const interval = setInterval(() => {
        this.showerSeconds--;
        const m = Math.floor(this.showerSeconds / 60);
        const s = this.showerSeconds % 60;
        const el = document.getElementById('shower-timer');
        if (!el) { clearInterval(interval); return; }
        el.textContent = `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
        if (this.showerSeconds <= 0) {
          clearInterval(interval);
          el.textContent = '✅ Done!';
          btn.textContent = '✅ Complete!';
          Toast.success('Cold shower done! Urge gone. +15 XP');
          DB.addXP(15);
          this.showerSeconds = 300;
          this.showerRunning = false;
        }
      }, 1000);
    },

    startExercise() {
      Toast.info('Do 20 push-ups right now! Go! 💪');
      let count = 20;
      const interval = setInterval(() => {
        count--;
        if (count <= 0) { clearInterval(interval); Toast.success('Done! +10 XP. How do you feel now?'); DB.addXP(10); }
      }, 2000);
    },

    showCallModal() {
      document.getElementById('call-modal').classList.add('open');
    },
  },

  // ---- TASKS ----
  tasks: {
    render() {
      const allTasks = [...DEFAULT_TASKS, ...DB.getCustomTasks()];
      const completed = allTasks.filter(t => DB.isTodayComplete(t.id));
      const pct = allTasks.length ? Math.round((completed.length / allTasks.length) * 100) : 0;
      const taskStreaks = DB.getTaskStreaks();
      const categories = { body: 'Body', mind: 'Mind', social: 'Social', protection: 'Protection', growth: 'Growth', custom: 'Custom' };

      let html = `
        <div class="card" style="padding:14px 16px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <span style="font-size:0.85rem;font-weight:700">${completed.length}/${allTasks.length} habits done today</span>
            <span style="font-size:0.85rem;font-weight:700;color:${pct === 100 ? 'var(--success)' : 'var(--primary-light)'}">${pct}%</span>
          </div>
          <div class="completion-bar"><div class="completion-fill" style="width:${pct}%"></div></div>
          ${pct === 100 ? '<div style="text-align:center;font-size:0.85rem;color:var(--success);font-weight:700;margin-top:6px">🎉 Perfect day! All habits complete!</div>' : ''}
        </div>`;

      const grouped = {};
      allTasks.forEach(t => {
        const cat = t.category || 'custom';
        if (!grouped[cat]) grouped[cat] = [];
        grouped[cat].push(t);
      });

      for (const [cat, tasks] of Object.entries(grouped)) {
        html += `<div class="task-section-title">${categories[cat] || cat}</div>`;
        tasks.forEach(task => {
          const done = DB.isTodayComplete(task.id);
          const streak = taskStreaks[task.id]?.streak || 0;
          html += `
            <div class="task-item ${done ? 'completed' : ''}" onclick="Pages.tasks.toggle('${task.id}')">
              <div class="task-check">${done ? '✓' : ''}</div>
              <div class="task-info">
                <div class="task-name">${task.icon} ${task.name}</div>
                <div class="task-meta">
                  <span class="task-streak">${streak > 0 ? `🔥 ${streak} day streak` : task.desc}</span>
                </div>
              </div>
              <span class="task-xp">+${task.xp} XP</span>
              ${task.category === 'custom' ? `<button onclick="event.stopPropagation();Pages.tasks.deleteCustom('${task.id}')" style="background:none;border:none;color:var(--text-muted);cursor:pointer;padding:4px 6px;font-size:1rem">✕</button>` : ''}
            </div>`;
        });
      }

      html += `
        <div class="task-section-title">Add Custom Habit</div>
        <div class="add-task-form">
          <input id="custom-task-name" type="text" placeholder="e.g. Practice guitar, No social media..." maxlength="40">
          <button class="btn btn-primary btn-sm btn-full" onclick="Pages.tasks.addCustom()">+ Add Habit</button>
        </div>`;

      document.getElementById('page-tasks').innerHTML = html;
    },

    toggle(taskId) {
      const wasDone = DB.isTodayComplete(taskId);
      DB.setTaskComplete(taskId, !wasDone);
      DB.updateTaskStreak(taskId, !wasDone);
      if (!wasDone) {
        const task = [...DEFAULT_TASKS, ...DB.getCustomTasks()].find(t => t.id === taskId);
        const xp = task?.xp || 10;
        DB.addXP(xp);
        Toast.success(`+${xp} XP — ${task?.name || 'Habit'} complete! 🎯`);
        const allTasks = [...DEFAULT_TASKS, ...DB.getCustomTasks()];
        const done = allTasks.filter(t => DB.isTodayComplete(t.id));
        if (done.length === allTasks.length) { fireConfetti(); DB.addXP(50); Toast.success('🎉 Perfect day! +50 Bonus XP!'); }
      }
      this.render();
    },

    addCustom() {
      const input = document.getElementById('custom-task-name');
      const name = input?.value?.trim();
      if (!name) { Toast.error('Please enter a habit name'); return; }
      const task = { id: 'custom_' + Date.now(), name, icon: '⭐', desc: 'Custom habit', xp: 10, category: 'custom' };
      DB.addCustomTask(task);
      Toast.success(`"${name}" added to your habits!`);
      this.render();
    },

    deleteCustom(id) {
      DB.removeCustomTask(id);
      this.render();
    },
  },

  // ---- JOURNAL ----
  journal: {
    selectedMood: null,
    selectedTriggers: [],
    currentView: 'write',

    render() {
      if (this.currentView === 'history') { this.renderHistory(); return; }
      this.renderWrite();
    },

    renderWrite() {
      const today = new Date().toDateString();
      const entries = DB.getJournal();
      const existing = entries.find(e => new Date(e.date).toDateString() === today);
      const prompts = window.AppData.DAILY_REFLECTION_PROMPTS;
      const prompt = prompts[new Date().getDate() % prompts.length];
      const moods = [
        { val: 1, emoji: '😞', label: 'Awful' },
        { val: 3, emoji: '😟', label: 'Bad' },
        { val: 5, emoji: '😐', label: 'Okay' },
        { val: 7, emoji: '😊', label: 'Good' },
        { val: 9, emoji: '😄', label: 'Great' },
      ];
      const triggers = ['Stress','Boredom','Loneliness','Anxiety','Anger','Tiredness','Social Media','Late Night','Rejection','Idle Time','Hunger','Sadness'];

      if (existing) {
        this.selectedMood = existing.mood;
        this.selectedTriggers = existing.triggers || [];
      }

      document.getElementById('page-journal').innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h2 style="font-size:1.1rem;font-weight:800;">📔 Today's Journal</h2>
          <button class="btn btn-ghost btn-sm" onclick="Pages.journal.currentView='history';Pages.journal.render()">📚 History</button>
        </div>

        <div class="card">
          <div class="card-label">🎭 How Are You Feeling Today?</div>
          <div class="mood-selector">
            ${moods.map(m => `
              <div class="mood-btn ${existing?.mood === m.val ? 'selected' : ''}" id="mood-${m.val}" onclick="Pages.journal.selectMood(${m.val})">
                ${m.emoji}<span>${m.label}</span>
              </div>`).join('')}
          </div>
        </div>

        <div class="card">
          <div class="card-label">⚠️ Any Triggers Today? (Select all that apply)</div>
          <div class="trigger-grid">
            ${triggers.map(t => `
              <div class="trigger-chip ${(existing?.triggers || []).includes(t) ? 'selected' : ''}" id="trigger-${t}" onclick="Pages.journal.toggleTrigger('${t}')">
                ${t}
              </div>`).join('')}
          </div>
        </div>

        <div class="card">
          <div class="card-label">🙏 Three Things I'm Grateful For</div>
          <ul class="gratitude-list">
            ${[0,1,2].map(i => `
              <li class="gratitude-item">
                <span class="gratitude-icon">${['🌟','💫','✨'][i]}</span>
                <input type="text" id="grat-${i}" placeholder="I'm grateful for..." value="${(existing?.gratitude || [])[i] || ''}">
              </li>`).join('')}
          </ul>
        </div>

        <div class="card">
          <div class="card-label">💭 Today's Reflection</div>
          <p style="font-size:0.8rem;color:var(--primary-light);margin-bottom:8px;font-style:italic">Prompt: "${prompt}"</p>
          <textarea class="journal-text" id="journal-reflection" placeholder="Write freely — this is your safe space..." rows="5">${existing?.reflection || ''}</textarea>
        </div>

        <div class="card">
          <div class="card-label">📝 Free Write</div>
          <textarea class="journal-text" id="journal-free" placeholder="Anything else on your mind..." rows="4">${existing?.freeWrite || ''}</textarea>
        </div>

        <button class="btn btn-primary btn-full" onclick="Pages.journal.saveEntry()" style="margin-bottom:16px">💾 Save Journal Entry</button>
      `;
    },

    renderHistory() {
      const entries = DB.getJournal();
      const moodEmojis = { 1:'😞', 2:'😟', 3:'😟', 4:'😕', 5:'😐', 6:'🙂', 7:'😊', 8:'😄', 9:'😄', 10:'🤩' };
      document.getElementById('page-journal').innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h2 style="font-size:1.1rem;font-weight:800;">📚 Journal History</h2>
          <button class="btn btn-ghost btn-sm" onclick="Pages.journal.currentView='write';Pages.journal.render()">✏️ Write Today</button>
        </div>
        ${entries.length === 0 ? `
          <div class="empty-state">
            <div class="empty-icon">📔</div>
            <div class="empty-text">No journal entries yet.<br>Start writing today!</div>
          </div>` : entries.map(e => `
          <div class="journal-entry-item" onclick="Pages.journal.showEntry('${e.date}')">
            <div class="je-header">
              <span class="je-date">${new Date(e.date).toLocaleDateString('en-US',{weekday:'long',month:'short',day:'numeric'})}</span>
              <span class="je-mood">${moodEmojis[e.mood] || '📔'}</span>
            </div>
            ${e.reflection ? `<div class="je-preview">${e.reflection.slice(0, 100)}${e.reflection.length > 100 ? '...' : ''}</div>` : ''}
            ${e.triggers?.length ? `<div style="font-size:0.72rem;color:var(--warning);margin-top:4px">Triggers: ${e.triggers.join(', ')}</div>` : ''}
          </div>`).join('')}
      `;
    },

    showEntry(dateStr) {
      const entry = DB.getJournal().find(e => e.date === dateStr);
      if (!entry) return;
      const moodEmojis = { 1:'😞', 3:'😟', 5:'😐', 7:'😊', 9:'😄' };
      const overlay = document.createElement('div');
      overlay.className = 'modal-overlay open';
      overlay.innerHTML = `<div class="modal">
        <div class="modal-handle"></div>
        <div class="modal-title">${new Date(entry.date).toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})}</div>
        ${entry.mood ? `<div style="font-size:2rem;margin-bottom:10px">${moodEmojis[entry.mood] || '📔'}</div>` : ''}
        ${entry.gratitude?.length ? `<div style="font-size:0.85rem;margin-bottom:12px"><strong>Grateful for:</strong><br>${entry.gratitude.filter(Boolean).map(g => `• ${g}`).join('<br>')}</div>` : ''}
        ${entry.reflection ? `<div style="font-size:0.85rem;color:var(--text-secondary);line-height:1.6;margin-bottom:10px"><strong>Reflection:</strong><br>${entry.reflection}</div>` : ''}
        ${entry.freeWrite ? `<div style="font-size:0.85rem;color:var(--text-secondary);line-height:1.6;margin-bottom:10px"><strong>Notes:</strong><br>${entry.freeWrite}</div>` : ''}
        <button class="btn btn-ghost btn-full" onclick="this.closest('.modal-overlay').remove()">Close</button>
      </div>`;
      document.body.appendChild(overlay);
      overlay.addEventListener('click', e => { if (e.target === overlay) overlay.remove(); });
    },

    selectMood(val) {
      this.selectedMood = val;
      document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('selected'));
      document.getElementById('mood-' + val)?.classList.add('selected');
    },

    toggleTrigger(t) {
      const idx = this.selectedTriggers.indexOf(t);
      if (idx >= 0) this.selectedTriggers.splice(idx, 1);
      else this.selectedTriggers.push(t);
      document.getElementById('trigger-' + t)?.classList.toggle('selected');
    },

    saveEntry() {
      const reflection = document.getElementById('journal-reflection')?.value?.trim() || '';
      const freeWrite = document.getElementById('journal-free')?.value?.trim() || '';
      const gratitude = [0,1,2].map(i => document.getElementById('grat-' + i)?.value?.trim() || '').filter(Boolean);
      const entry = {
        date: new Date().toISOString(),
        mood: this.selectedMood,
        triggers: [...this.selectedTriggers],
        gratitude,
        reflection,
        freeWrite,
      };
      DB.addJournalEntry(entry);
      DB.addXP(15);
      if (!DB.isTodayComplete('journal')) {
        DB.setTaskComplete('journal', true);
        DB.updateTaskStreak('journal', true);
      }
      Toast.success('Journal saved! +15 XP 📔');
      this.selectedTriggers = [];
      this.selectedMood = null;
    },
  },

  // ---- PROGRESS ----
  progress: {
    render() {
      const streak = DB.getStreak();
      const relapses = DB.getRelapses();
      const longest = DB.getLongestStreak();
      const level = DB.getLevel();
      const xp = DB.getXP();
      const entries = DB.getJournal();

      document.getElementById('page-progress').innerHTML = `
        <div class="stats-row" style="grid-template-columns:repeat(2,1fr)">
          <div class="stat-box"><div class="stat-num" style="color:var(--primary-light)">${streak.days}</div><div class="stat-label">Current Streak</div></div>
          <div class="stat-box"><div class="stat-num" style="color:var(--warning)">${longest}</div><div class="stat-label">Longest Streak</div></div>
          <div class="stat-box"><div class="stat-num" style="color:var(--success)">${level}</div><div class="stat-label">Level</div></div>
          <div class="stat-box"><div class="stat-num" style="color:var(--danger)">${relapses.length}</div><div class="stat-label">Relapses</div></div>
        </div>

        <div class="card">
          <div class="card-label">📅 90-Day Calendar</div>
          <div class="cal-labels">${['S','M','T','W','T','F','S'].map(d => `<div class="cal-label">${d}</div>`).join('')}</div>
          <div class="calendar-grid" id="cal-grid"></div>
          <div style="display:flex;gap:12px;margin-top:8px;font-size:0.72rem;color:var(--text-muted)">
            <span><span style="display:inline-block;width:10px;height:10px;background:var(--success);border-radius:2px;margin-right:4px"></span>Clean</span>
            <span><span style="display:inline-block;width:10px;height:10px;background:var(--danger);border-radius:2px;margin-right:4px"></span>Relapse</span>
            <span><span style="display:inline-block;width:10px;height:10px;background:var(--bg-glass);border:1px solid var(--border);border-radius:2px;margin-right:4px"></span>No data</span>
          </div>
        </div>

        ${entries.length > 1 ? `<div class="card"><div class="card-label">📈 Mood Over Time</div><canvas id="moodChart" height="120"></canvas></div>` : ''}

        <div class="section-label">Milestones & Badges</div>
        ${MILESTONES.map(m => {
          const achieved = streak.days >= m.days;
          return `<div class="milestone-badge ${achieved ? 'achieved' : ''}">
            <div class="mb-icon-wrap">${m.icon}</div>
            <div class="mb-info">
              <div class="mb-name">${m.name}</div>
              <div class="mb-days">Day ${m.days} · ${m.desc}</div>
            </div>
            <div class="mb-check">${achieved ? '✅' : '🔒'}</div>
          </div>`;
        }).join('')}
      `;

      this.renderCalendar();
      if (entries.length > 1) this.renderMoodChart(entries);
    },

    renderCalendar() {
      const grid = document.getElementById('cal-grid');
      if (!grid) return;
      const log = DB.getDayLog();
      const today = new Date();

      // Start from 90 days ago, aligned to Sunday
      const start = new Date(today);
      start.setDate(start.getDate() - 89);
      start.setDate(start.getDate() - start.getDay()); // align to Sunday

      let html = '';
      const cur = new Date(start);
      while (cur <= today) {
        const key = cur.toDateString();
        const isFuture = cur > today;
        const status = log[key] || null;
        const isToday = key === today.toDateString();
        let cls = 'cal-day';
        if (isFuture) cls += ' future';
        else if (status === 'clean') cls += ' clean';
        else if (status === 'relapse') cls += ' relapse';
        if (isToday) cls += ' today';
        const dateLabel = cur.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        html += `<div class="${cls}" title="${dateLabel}: ${status || 'no data'}"></div>`;
        cur.setDate(cur.getDate() + 1);
      }
      grid.innerHTML = html;
    },

    renderMoodChart(entries) {
      const canvas = document.getElementById('moodChart');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const recent = [...entries].reverse().slice(-30).filter(e => e.mood);
      if (recent.length < 2) return;

      canvas.width = canvas.offsetWidth * window.devicePixelRatio;
      canvas.height = 120 * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
      const W = canvas.offsetWidth, H = 120;

      ctx.clearRect(0, 0, W, H);

      const pad = { t: 10, b: 20, l: 10, r: 10 };
      const plotW = W - pad.l - pad.r;
      const plotH = H - pad.t - pad.b;

      // Grid lines
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 1;
      for (let i = 1; i <= 4; i++) {
        const y = pad.t + (plotH / 4) * i;
        ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(W - pad.r, y); ctx.stroke();
      }

      // Line
      const step = plotW / (recent.length - 1);
      ctx.beginPath();
      recent.forEach((e, i) => {
        const x = pad.l + i * step;
        const y = pad.t + plotH - ((e.mood / 10) * plotH);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      const grad = ctx.createLinearGradient(0, 0, W, 0);
      grad.addColorStop(0, '#7C3AED');
      grad.addColorStop(1, '#10B981');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.5;
      ctx.lineJoin = 'round';
      ctx.stroke();

      // Fill
      ctx.lineTo(W - pad.r, H - pad.b);
      ctx.lineTo(pad.l, H - pad.b);
      ctx.closePath();
      const fillGrad = ctx.createLinearGradient(0, pad.t, 0, H);
      fillGrad.addColorStop(0, 'rgba(124,58,237,0.3)');
      fillGrad.addColorStop(1, 'rgba(124,58,237,0)');
      ctx.fillStyle = fillGrad;
      ctx.fill();

      // Dots
      ctx.fillStyle = '#A78BFA';
      recent.forEach((e, i) => {
        const x = pad.l + i * step;
        const y = pad.t + plotH - ((e.mood / 10) * plotH);
        ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
      });

      // Labels
      ctx.fillStyle = 'rgba(255,255,255,0.3)';
      ctx.font = '9px -apple-system';
      ctx.fillText('10', pad.l + 2, pad.t + 8);
      ctx.fillText('1', pad.l + 2, H - pad.b - 2);
    },
  },

  // ---- LEARN ----
  learn: {
    render() {
      const articles = [
        {
          icon: '🧠', title: 'How Pornography Hijacks Your Brain',
          body: `<p>Pornography triggers a massive dopamine release — far more than natural experiences can provide. Your brain adapts by reducing dopamine receptors, meaning you need more stimulation to feel the same effect. This is addiction at the neurological level.</p>
          <p>The brain's prefrontal cortex (responsible for decision-making and impulse control) becomes weakened, while the limbic system (primitive reward system) dominates. This explains why you know it's harmful but feel compelled anyway.</p>
          <h4>The good news: Neuroplasticity</h4>
          <p>Your brain can literally rewire itself. Every day you abstain, receptors recover, prefrontal control strengthens, and the habit loops weaken. 90 days is the landmark for significant rewiring.</p>`
        },
        {
          icon: '📈', title: 'The Full Recovery Benefits Timeline',
          body: `<ul>${window.AppData.BENEFITS_TIMELINE.map(b => `<li><strong>Day ${b.day}:</strong> ${b.benefit}</li>`).join('')}</ul>`
        },
        {
          icon: '🛑', title: 'The HALT Method — Know Your Triggers',
          body: `<p>Most urges are driven by unmet needs. HALT helps you identify the real need before you act on the urge:</p>
          <h4>🍔 Hungry</h4><p>Low blood sugar creates irritability and weakens willpower. Eat regular, nutritious meals.</p>
          <h4>😠 Angry</h4><p>Suppressed anger is a major trigger. Find healthy outlets: exercise, journaling, talking it out.</p>
          <h4>😔 Lonely</h4><p>Loneliness is one of the top relapse triggers. Pornography mimics connection but deepens isolation. Reach out to real people.</p>
          <h4>😴 Tired</h4><p>Exhaustion depletes willpower dramatically. Protect your sleep schedule like your recovery depends on it — because it does.</p>`
        },
        {
          icon: '🌊', title: 'Urge Surfing — The Mindfulness Technique',
          body: `<p>Instead of fighting an urge (which often makes it stronger), urge surfing teaches you to observe it without reacting.</p>
          <h4>How to do it:</h4>
          <ul>
            <li>Sit comfortably, close your eyes</li>
            <li>Notice where you feel the urge in your body</li>
            <li>Describe it: is it hot, tight, pulsing?</li>
            <li>Breathe into it. Don't fight it.</li>
            <li>Imagine it as a wave rising and falling</li>
            <li>Watch it peak, then watch it fall</li>
          </ul>
          <p>You are not the wave. You are the ocean — vast and unchanging beneath the surface.</p>`
        },
        {
          icon: '💪', title: 'Building a Healthy Masculinity',
          body: `<p>Pornography often creates distorted models of relationships, intimacy, and masculinity. Recovery is about building a real identity:</p>
          <h4>Pillars of authentic growth:</h4>
          <ul>
            <li><strong>Physical discipline:</strong> Exercise, cold showers, sport</li>
            <li><strong>Mental sharpness:</strong> Reading, learning, creating</li>
            <li><strong>Social courage:</strong> Real conversations, vulnerability</li>
            <li><strong>Purpose:</strong> Goals larger than yourself</li>
            <li><strong>Spiritual depth:</strong> Whatever brings you meaning</li>
          </ul>`
        },
        {
          icon: '😴', title: 'Sleep, Exercise & Recovery',
          body: `<p>These three pillars directly support your brain's recovery:</p>
          <h4>Sleep (8 hours)</h4><p>Sleep is when your brain processes and strengthens new neural patterns. Porn disrupts sleep quality. Recovery restores it.</p>
          <h4>Exercise (Daily)</h4><p>Physical activity releases dopamine, serotonin, and endorphins naturally — directly competing with artificial dopamine from porn. Even a 20-minute walk makes a significant difference.</p>
          <h4>Cold Showers</h4><p>Proven to reduce cortisol, increase alertness, and build mental toughness. A cold shower during an urge is one of the most effective immediate tools available.</p>`
        },
        {
          icon: '🤝', title: 'When to Seek Professional Help',
          body: `<p>This app supports your journey, but professional help is sometimes the right next step:</p>
          <ul>
            <li>Multiple relapses despite genuine effort</li>
            <li>Pornography use escalated to illegal content</li>
            <li>Relationship damage or job loss</li>
            <li>Co-occurring depression, anxiety, or trauma</li>
            <li>Using pornography to cope with past trauma</li>
          </ul>
          <p>Seeking help is a sign of strength, not weakness. A therapist specializing in addiction or sexual health can provide targeted support.</p>`
        },
      ];

      document.getElementById('page-learn').innerHTML = `
        <div class="section-label">Recovery Science</div>
        ${articles.map((a, i) => `
          <div class="learn-card" id="article-${i}">
            <div class="learn-header" onclick="Pages.learn.toggle(${i})">
              <span class="learn-icon">${a.icon}</span>
              <span class="learn-title">${a.title}</span>
              <span class="learn-arrow">›</span>
            </div>
            <div class="learn-body">${a.body}</div>
          </div>`).join('')}

        <div class="section-label">All Coping Strategies</div>
        ${window.AppData.COPING_STRATEGIES.map(c => `
          <div class="coping-card">
            <div class="coping-card-header">
              <span class="coping-icon">${c.icon}</span>
              <span class="coping-title">${c.title}</span>
            </div>
            <div class="coping-desc">${c.desc}</div>
            <span class="coping-type">${c.type}</span>
          </div>`).join('')}

        <div class="section-label">Support Resources</div>
        <div class="card">
          <p style="font-size:0.82rem;color:var(--text-secondary);line-height:1.6;margin-bottom:12px">
            These are real organizations and communities that help with pornography addiction recovery:
          </p>
          ${[
            { icon:'🌐', title:'NoFap Community', desc:'r/NoFap — largest online recovery community', url:'reddit.com/r/NoFap' },
            { icon:'🏥', title:'Sex Addicts Anonymous', desc:'12-step program for sexual addiction recovery', url:'saa.org' },
            { icon:'🧠', title:'SMART Recovery', desc:'Science-based addiction recovery tools', url:'smartrecovery.org' },
            { icon:'📖', title:'YourBrainOnPorn', desc:'Science-backed education on porn addiction', url:'yourbrainonporn.com' },
            { icon:'👨‍⚕️', title:'Psychology Today Therapist Finder', desc:'Find an addiction therapist near you', url:'psychologytoday.com/us/therapists' },
          ].map(r => `
            <div class="resource-link">
              <span class="rl-icon">${r.icon}</span>
              <div class="rl-text">
                <div class="rl-title">${r.title}</div>
                <div class="rl-url">${r.url}</div>
              </div>
            </div>`).join('')}
        </div>
      `;
    },

    toggle(i) {
      const card = document.getElementById('article-' + i);
      card.classList.toggle('open');
    },
  },

  // ---- SETTINGS ----
  settings: {
    render() {
      const s = DB.getSettings();
      document.getElementById('page-settings').innerHTML = `
        <div class="section-label">Profile</div>
        <div class="card">
          <div style="margin-bottom:12px">
            <div class="card-label">Your Name</div>
            <input id="s-name" type="text" class="settings-input" style="width:100%;text-align:left;padding:10px 12px" placeholder="Your name" value="${s.name || ''}">
          </div>
          <div>
            <div class="card-label">Recovery Start Date</div>
            <input id="s-startdate" type="datetime-local" class="settings-input" style="width:100%;text-align:left;padding:10px 12px" value="${s.startDate ? new Date(s.startDate).toISOString().slice(0,16) : ''}">
          </div>
        </div>

        <div class="section-label">Notifications & Reminders</div>
        <div class="settings-row">
          <div class="settings-row-info">
            <div class="settings-row-label">Enable Notifications</div>
            <div class="settings-row-desc">Daily reminders and milestone alerts</div>
          </div>
          <label class="toggle">
            <input type="checkbox" id="s-notif" ${s.notificationsEnabled ? 'checked' : ''} onchange="Pages.settings.toggleNotif()">
            <span class="toggle-slider"></span>
          </label>
        </div>
        <div class="settings-row">
          <div class="settings-row-info">
            <div class="settings-row-label">🌅 Morning Reminder</div>
            <div class="settings-row-desc">Start your day with intention</div>
          </div>
          <input type="time" id="s-morning" class="settings-input" value="${s.morningTime || '08:00'}">
        </div>
        <div class="settings-row">
          <div class="settings-row-info">
            <div class="settings-row-label">🌙 Evening Check-In</div>
            <div class="settings-row-desc">Journal and reflect on your day</div>
          </div>
          <input type="time" id="s-evening" class="settings-input" value="${s.eveningTime || '21:00'}">
        </div>

        <div class="section-label">Appearance</div>
        <div class="settings-row">
          <div class="settings-row-info">
            <div class="settings-row-label">Dark Mode</div>
            <div class="settings-row-desc">Switch to dark theme</div>
          </div>
          <label class="toggle">
            <input type="checkbox" id="s-theme" ${s.theme === 'dark' ? 'checked' : ''} onchange="Pages.settings.toggleTheme()">
            <span class="toggle-slider"></span>
          </label>
        </div>

        <div class="section-label">Data</div>
        <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:14px">
          <button class="btn btn-ghost" onclick="Pages.settings.testNotification()">🔔 Test Notification</button>
          <button class="btn btn-primary" onclick="Pages.settings.save()">💾 Save Settings</button>
          <button class="btn btn-ghost" onclick="Pages.settings.exportData()">📤 Export My Data (JSON)</button>
          <button class="btn btn-ghost" style="color:var(--danger);border-color:rgba(239,68,68,0.2)" onclick="Pages.settings.showResetModal()">🗑️ Reset All Data</button>
        </div>

        <div class="card" style="font-size:0.78rem;color:var(--text-muted);text-align:center;line-height:1.6">
          <strong style="color:var(--text-secondary)">ReNew — Freedom & Recovery</strong><br>
          100% private. All data stored only on this device.<br>
          No accounts. No servers. No tracking.
        </div>

        <div id="reset-modal" class="modal-overlay">
          <div class="modal">
            <div class="modal-handle"></div>
            <div class="modal-title">⚠️ Reset All Data</div>
            <div class="relapse-warning">This will permanently delete ALL your data — streak, journal entries, habits, progress. This cannot be undone.</div>
            <div style="display:flex;gap:10px;margin-top:16px">
              <button class="btn btn-ghost btn-full" onclick="document.getElementById('reset-modal').classList.remove('open')">Cancel</button>
              <button class="btn btn-danger btn-full" onclick="Pages.settings.confirmReset()">Delete Everything</button>
            </div>
          </div>
        </div>
      `;
    },

    async toggleNotif() {
      const s = DB.getSettings();
      if (!s.notificationsEnabled) {
        const granted = await Notifications.requestPermission();
        if (!granted) { Toast.error('Notifications blocked. Please enable in browser settings.'); document.getElementById('s-notif').checked = false; return; }
        s.notificationsEnabled = true;
        Toast.success('Notifications enabled! 🔔');
      } else {
        s.notificationsEnabled = false;
        Toast.info('Notifications disabled.');
      }
      DB.saveSettings(s);
    },

    toggleTheme() {
      const s = DB.getSettings();
      s.theme = s.theme === 'dark' ? 'light' : 'dark';
      DB.saveSettings(s);
      document.body.classList.toggle('dark', s.theme === 'dark');
    },

    save() {
      const s = DB.getSettings();
      s.name = document.getElementById('s-name')?.value?.trim() || s.name;
      const newDate = document.getElementById('s-startdate')?.value;
      if (newDate) s.startDate = new Date(newDate).toISOString();
      s.morningTime = document.getElementById('s-morning')?.value || s.morningTime;
      s.eveningTime = document.getElementById('s-evening')?.value || s.eveningTime;
      DB.saveSettings(s);
      Notifications.scheduleDaily();
      Toast.success('Settings saved!');
    },

    testNotification() {
      if (Notification.permission !== 'granted') { Toast.error('Enable notifications first.'); return; }
      Notifications.fireNow('🔥 ReNew Test', 'Notifications are working! Stay strong today.');
    },

    exportData() {
      const data = {
        settings: DB.getSettings(),
        journal: DB.getJournal(),
        taskCompletion: DB.getTaskCompletion(),
        taskStreaks: DB.getTaskStreaks(),
        relapses: DB.getRelapses(),
        dayLog: DB.getDayLog(),
        xp: DB.getXP(),
        longestStreak: DB.getLongestStreak(),
        exportDate: new Date().toISOString(),
      };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `renew-backup-${new Date().toISOString().slice(0,10)}.json`;
      a.click(); URL.revokeObjectURL(url);
      Toast.success('Data exported!');
    },

    showResetModal() { document.getElementById('reset-modal').classList.add('open'); },

    confirmReset() {
      localStorage.clear();
      document.getElementById('reset-modal').classList.remove('open');
      Toast.info('All data cleared. Starting fresh.');
      Router.go('home');
    },
  },
};

// ===================== APP INIT =====================
const App = {
  async init() {
    // Theme
    const s = DB.getSettings();
    document.body.classList.toggle('dark', s.theme === 'dark');

    // Service worker & notifications
    await Notifications.init();
    Notifications.scheduleDaily();

    // Nav
    document.querySelectorAll('.nav-item').forEach(btn => {
      btn.addEventListener('click', () => Router.go(btn.dataset.page));
    });

    // Modal backdrop click to close
    document.addEventListener('click', e => {
      if (e.target.classList.contains('modal-overlay')) {
        e.target.classList.remove('open');
      }
    });

    // Router
    Router.init();

    // Check for milestone notifications
    this.checkMilestones();

    // Mark today clean
    if (s.startDate) DB.markDayClean(new Date().toDateString());
  },

  checkMilestones() {
    const streak = DB.getStreak();
    const achieved = DB.get('achievedMilestones', []);
    for (const m of MILESTONES) {
      if (streak.days >= m.days && !achieved.includes(m.days)) {
        achieved.push(m.days);
        DB.set('achievedMilestones', achieved);
        setTimeout(() => {
          fireConfetti();
          Toast.success(`🏆 Milestone Unlocked: ${m.icon} ${m.name}!`);
          if (Notification.permission === 'granted') {
            Notifications.fireNow(`${m.icon} Milestone: ${m.name}!`, m.desc);
          }
        }, 1500);
      }
    }
  },
};

window.addEventListener('DOMContentLoaded', () => App.init());
