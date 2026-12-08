document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.getElementById('navToggle');
  const menu = document.getElementById('mobileMenu');
  if (toggle && menu) {
    toggle.addEventListener('click', () => menu.classList.toggle('open'));
    menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => menu.classList.remove('open')));
  }
  const path = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav a, .mobile-menu a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === path || (path === '' && href === 'index.html')) a.classList.add('active');
  });

  // Scroll animations
  const animEls = document.querySelectorAll('.anim');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    animEls.forEach(el => io.observe(el));
  } else {
    animEls.forEach(el => el.classList.add('visible'));
  }
});

function submitBooking(e) {
  e.preventDefault();
  const form = document.getElementById('bookingForm');
  const success = document.getElementById('bookingSuccess');
  if (form && success) {
    form.classList.add('hidden');
    success.classList.add('show');
    success.scrollIntoView({ behavior: 'smooth', block: 'center' });
    if (typeof trackGoal === 'function') trackGoal('booking_submit');
  }
}

let currentStep = 1;
const totalSteps = 4;
const answers = {};

function initQuiz() {
  document.querySelectorAll('.quiz-option').forEach(opt => {
    opt.addEventListener('click', function () {
      const input = this.querySelector('input');
      if (!input) return;
      const name = input.name;
      document.querySelectorAll(`input[name="${name}"]`).forEach(i => {
        i.closest('.quiz-option').classList.remove('selected');
      });
      this.classList.add('selected');
      input.checked = true;
      answers[name] = input.value;
      const nextBtn = document.getElementById('nextBtn');
      if (nextBtn) nextBtn.disabled = false;
    });
  });
  if (typeof trackGoal === 'function' && document.querySelector('.quiz-card')) {
    trackGoal('quiz_start');
  }
}

function updateProgress() {
  const pct = currentStep <= totalSteps ? (currentStep / totalSteps) * 100 : 100;
  const bar = document.getElementById('progressBar');
  const pctEl = document.getElementById('progressPct');
  const stepEl = document.getElementById('stepNum');
  if (bar) bar.style.width = pct + '%';
  if (pctEl) pctEl.textContent = Math.round(pct) + '%';
  if (stepEl) stepEl.textContent = Math.min(currentStep, totalSteps);
}

function showStep(step) {
  document.querySelectorAll('.quiz-step').forEach(s => s.classList.add('hidden'));
  const nav = document.getElementById('quizNav');
  if (step === 'result') {
    const res = document.querySelector('[data-step="result"]');
    if (res) res.classList.remove('hidden');
    if (nav) nav.classList.add('hidden');
    computeResult();
    if (typeof trackGoal === 'function') trackGoal('quiz_complete');
  } else {
    const el = document.querySelector(`[data-step="${step}"]`);
    if (el) el.classList.remove('hidden');
    if (nav) nav.classList.remove('hidden');
    const prev = document.getElementById('prevBtn');
    const next = document.getElementById('nextBtn');
    if (prev) prev.disabled = step === 1;
    if (next) {
      next.disabled = !answers['q' + step];
      next.textContent = step === totalSteps ? 'Получить пакет →' : 'Далее →';
    }
  }
  updateProgress();
}

function nextStep() {
  if (currentStep < totalSteps) { currentStep++; showStep(currentStep); }
  else { currentStep = 'result'; showStep('result'); }
}

function prevStep() {
  if (currentStep > 1 && currentStep !== 'result') { currentStep--; showStep(currentStep); }
}

function computeResult() {
  const q1 = answers.q1, q2 = answers.q2, q3 = answers.q3;
  let title, desc, price;
  if (q1 === 'party' || ((q2 === '5+' || q2 === '2-4') && q3 === 'all')) {
    title = 'The Funeral Party';
    desc = 'Полный ритуал закрытия: чёрный торт, краш-зона, фотосессия total black и поддержка подруг.';
    price = q2 === '5+' ? 'от 9 900 ₽' : 'от 6 900 ₽';
  } else if (q1 === 'rage' || q3 === 'dishes') {
    title = 'Crash & Burn Lab';
    desc = 'Интенсивная краш-сессия: шредер, биты, посуда и техника. Чистый выброс эмоций.';
    price = q2 === '1' ? 'от 2 200 ₽' : 'от 3 800 ₽';
  } else {
    title = 'Breakup Box + Lab';
    desc = 'Мягкий старт дома + последующая сессия в лаборатории.';
    price = 'от 4 500 ₽';
  }
  const t = document.getElementById('resultTitle');
  const d = document.getElementById('resultDesc');
  const p = document.getElementById('resultPrice');
  if (t) t.textContent = title;
  if (d) d.textContent = desc;
  if (p) p.textContent = price;
}

function resetQuiz() {
  currentStep = 1;
  Object.keys(answers).forEach(k => delete answers[k]);
  document.querySelectorAll('.quiz-option').forEach(o => o.classList.remove('selected'));
  document.querySelectorAll('input[type=radio]').forEach(i => i.checked = false);
  showStep(1);
}

document.addEventListener('DOMContentLoaded', initQuiz);
