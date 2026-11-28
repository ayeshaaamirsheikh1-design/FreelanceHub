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
    if (e.key === 'ArrowDown') next = triggers[(i + 1) % triggers.length];
    else if (e.key === 'ArrowUp') next = triggers[(i - 1 + triggers.length) % triggers.length];
    else if (e.key === 'Home') next = triggers[0];
    else if (e.key === 'End') next = triggers[triggers.length - 1];

    if (next) { e.preventDefault(); next.focus(); }
  });
})();
