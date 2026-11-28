// Person 3: Process Steps accordion
// Only one step is open at a time. Click the open step again to close it.
// Wrapped in an IIFE so it adds nothing to the global scope (no clashes with teammates' main.js).
(function () {
  'use strict';

  var accordion = document.querySelector('[data-accordion]');
  if (!accordion) return;

  var items = accordion.querySelectorAll('.acc-item');

  function setOpen(item, open) {
    item.classList.toggle('is-open', open);
    item.querySelector('.acc-trigger').setAttribute('aria-expanded', String(open));
  }

  accordion.addEventListener('click', function (e) {
    var trigger = e.target.closest('.acc-trigger');
    if (!trigger) return;

    var item = trigger.closest('.acc-item');
    var willOpen = !item.classList.contains('is-open');

    items.forEach(function (other) { setOpen(other, false); });
    setOpen(item, willOpen);
  });

  // Arrow keys / Home / End move focus between step headers
  accordion.addEventListener('keydown', function (e) {
    var triggers = Array.prototype.slice.call(accordion.querySelectorAll('.acc-trigger'));
    var i = triggers.indexOf(document.activeElement);
    if (i === -1) return;

    var next = null;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = triggers[(i + 1) % triggers.length];
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = triggers[(i - 1 + triggers.length) % triggers.length];
    else if (e.key === 'Home') next = triggers[0];
    else if (e.key === 'End') next = triggers[triggers.length - 1];

    if (next) { e.preventDefault(); next.focus(); }
  });
})();

// ======================================================
// Person 3: modals (Post a Job wizard + Find Work list)
// Buttons with data-open-modal="post-job" / "find-work" open them.
// Anything with data-close-modal (X button, backdrop, Done) closes the open one.
// ======================================================
(function () {
  'use strict';

  var jobs = [
    { title: 'Senior React Developer Needed', price: '₹80,000 fixed', desc: 'Looking for an experienced React developer to build a dashboard for our SaaS product.', tags: ['React', 'TypeScript', 'Redux'], posted: '2h ago', proposals: 8 },
    { title: 'UI/UX Designer for Mobile App', price: '₹1,500/hr', desc: 'We need a talented designer to redesign our fintech mobile app with modern UX patterns.', tags: ['Figma', 'Mobile Design'], posted: '5h ago', proposals: 14 },
    { title: 'Python ML Engineer – NLP Project', price: '₹1,20,000 fixed', desc: 'Build a text classification pipeline for our customer support automation tool.', tags: ['Python', 'NLP', 'TensorFlow'], posted: '1d ago', proposals: 6 },
    { title: 'Flutter Developer for E-Commerce App', price: '₹2,200/hr', desc: 'Develop a cross-platform e-commerce app with cart, payments, and order tracking.', tags: ['Flutter', 'Firebase', 'REST APIs'], posted: '3h ago', proposals: 11 },
    { title: 'Content Writer – Tech Blog (5 articles)', price: '₹15,000 fixed', desc: 'Write five high-quality, SEO-optimised articles for our software development blog.', tags: ['Content Writing', 'SEO', 'Tech'], posted: '2d ago', proposals: 22 }
  ];

  var openModalEl = null;   // the modal that is currently open
  var lastTrigger = null;   // the button that opened it (focus returns here on close)

  function byId(id) { return document.getElementById(id); }

  function make(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;   // textContent keeps user input safe
    return node;
  }

  /* ---------- open / close ---------- */
  function openModal(name) {
    var modal = byId('modal-' + name);
    if (!modal) return;
    if (openModalEl && openModalEl !== modal) closeModal(true);

    if (name === 'find-work') renderJobs();
    if (name === 'post-job') resetPostJob();

    modal.hidden = false;
    document.body.classList.add('p3-modal-open');
    openModalEl = modal;

    var first = modal.querySelector('input, .p3-modal-close');
    if (first) first.focus();
  }

  function closeModal(skipFocus) {
    if (!openModalEl) return;
    openModalEl.hidden = true;
    openModalEl = null;
    document.body.classList.remove('p3-modal-open');
    if (!skipFocus && lastTrigger) lastTrigger.focus();
  }

  document.addEventListener('click', function (e) {
    var opener = e.target.closest('[data-open-modal]');
    if (opener) {
      e.preventDefault();
      if (!openModalEl) lastTrigger = opener;
      openModal(opener.getAttribute('data-open-modal'));
      return;
    }
    if (e.target.closest('[data-close-modal]')) closeModal();
  });

  document.addEventListener('keydown', function (e) {
    if (!openModalEl) return;
    if (e.key === 'Escape') { closeModal(); return; }

    // keep Tab focus inside the open modal
    if (e.key === 'Tab') {
      var items = Array.prototype.slice.call(
        openModalEl.querySelectorAll('button, input, select, textarea')
      ).filter(function (x) { return x.offsetParent !== null && !x.disabled; });
      if (!items.length) return;
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- Find Work list ---------- */
  function renderJobs() {
    var list = byId('fw-list');
    list.textContent = '';
    jobs.forEach(function (job) {
      var card = make('article', 'fw-job');

      var top = make('div', 'fw-top');
      top.appendChild(make('h3', '', job.title));
      top.appendChild(make('span', 'fw-price', job.price));
      card.appendChild(top);

      if (job.desc) card.appendChild(make('p', 'fw-desc', job.desc));

      var tags = make('ul', 'fw-tags');
      job.tags.forEach(function (t) { tags.appendChild(make('li', '', t)); });
      card.appendChild(tags);

      var meta = make('div', 'fw-meta');
      meta.appendChild(make('span', '', 'Posted ' + job.posted));
      meta.appendChild(make('span', '', job.proposals + (job.proposals === 1 ? ' proposal' : ' proposals')));
      card.appendChild(meta);

      list.appendChild(card);
    });
  }

  /* ---------- Post a Job wizard ---------- */
  var form = byId('pj-form');
  var steps = form.querySelectorAll('.pj-step');
  var tabs = document.querySelectorAll('.pj-tabs li');
  var backBtn = byId('pj-back');
  var nextBtn = byId('pj-next');
  var step = 1;
  var budgetType = 'fixed';

  function money(n) { return '₹' + Number(n).toLocaleString('en-IN'); }

  function showError(input, message) {
    var msg = input.closest('.p3-field').querySelector('.p3-error');
    msg.textContent = message;
    msg.hidden = false;
    input.setAttribute('aria-invalid', 'true');
    input.focus();
  }

  function clearError(input) {
    var msg = input.closest('.p3-field').querySelector('.p3-error');
    if (msg) msg.hidden = true;
    input.removeAttribute('aria-invalid');
  }

  ['pj-job-title', 'pj-category', 'pj-budget'].forEach(function (id) {
    var input = byId(id);
    input.addEventListener('input', function () { clearError(input); });
    input.addEventListener('change', function () { clearError(input); });
  });

  function validate(n) {
    if (n === 1) {
      var title = byId('pj-job-title'), cat = byId('pj-category');
      if (!title.value.trim()) { showError(title, 'Enter a job title.'); return false; }
      if (!cat.value) { showError(cat, 'Choose a category.'); return false; }
    }
    if (n === 2) {
      var budget = byId('pj-budget');
      if (!(Number(budget.value) > 0)) { showError(budget, 'Enter a budget greater than 0.'); return false; }
    }
    return true;
  }

  function buildReview() {
    var dl = byId('pj-review');
    dl.textContent = '';
    var amount = money(byId('pj-budget').value) + (budgetType === 'fixed' ? ' fixed' : '/hr');
    [
      ['Job title', byId('pj-job-title').value.trim()],
      ['Category', byId('pj-category').value],
      ['Description', byId('pj-desc').value.trim() || 'No description added'],
      ['Budget', amount],
      ['Timeline', byId('pj-timeline').value]
    ].forEach(function (row) {
      var item = make('div');
      item.appendChild(make('dt', '', row[0]));
      item.appendChild(make('dd', '', row[1]));
      dl.appendChild(item);
    });
  }

  function showStep(n) {
    step = n;
    steps.forEach(function (s) { s.hidden = Number(s.getAttribute('data-step')) !== n; });
    tabs.forEach(function (t, i) {
      t.classList.toggle('is-active', i === n - 1);
      t.classList.toggle('is-done', i < n - 1);
    });
    backBtn.hidden = n === 1;
    nextBtn.textContent = n === 3 ? 'Post Job' : 'Continue →';
    if (n === 3) buildReview();

    var field = steps[n - 1].querySelector('input, select, textarea');
    if (field) field.focus();
  }

  function resetPostJob() {
    form.reset();
    budgetType = 'fixed';
    setBudgetType('fixed');
    form.querySelectorAll('.p3-error').forEach(function (m) { m.hidden = true; });
    form.querySelectorAll('[aria-invalid]').forEach(function (i) { i.removeAttribute('aria-invalid'); });
    byId('pj-main').hidden = false;
    byId('pj-success').hidden = true;
    showStep(1);
  }

  function setBudgetType(type) {
    budgetType = type;
    form.querySelectorAll('.pj-seg button').forEach(function (b) {
      b.setAttribute('aria-checked', String(b.getAttribute('data-type') === type));
    });
    byId('pj-budget-label').textContent = type === 'fixed' ? 'Budget (total)' : 'Hourly rate (per hour)';
  }

  form.querySelector('.pj-seg').addEventListener('click', function (e) {
    var btn = e.target.closest('button');
    if (btn) setBudgetType(btn.getAttribute('data-type'));
  });

  backBtn.addEventListener('click', function () { if (step > 1) showStep(step - 1); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();                       // also makes Enter move to the next step
    if (!validate(step)) return;
    if (step < 3) { showStep(step + 1); return; }

    // Final step: add the job to the top of the Find Work list (front-end only, no server)
    jobs.unshift({
      title: byId('pj-job-title').value.trim(),
      price: money(byId('pj-budget').value) + (budgetType === 'fixed' ? ' fixed' : '/hr'),
      desc: byId('pj-desc').value.trim(),
      tags: [byId('pj-category').value],
      posted: 'just now',
      proposals: 0
    });
    byId('pj-main').hidden = true;
    byId('pj-success').hidden = false;
    byId('pj-success').querySelector('button').focus();
  });
})();
