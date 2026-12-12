// Mobile menu toggle
const toggleBtn = document.querySelector('.header__toggle');
const nav = document.querySelector('.nav');

function toggleMenu() {
  const expanded = toggleBtn.getAttribute('aria-expanded') === 'true';
  toggleBtn.setAttribute('aria-expanded', String(!expanded));
  nav.classList.toggle('nav--open');
}

if (toggleBtn && nav) {
  toggleBtn.addEventListener('click', toggleMenu);

  // Close menu when clicking a link (on mobile)
  nav.querySelectorAll('.nav__link').forEach(link => {
    link.addEventListener('click', () => {
      if (nav.classList.contains('nav--open')) {
        toggleMenu();
      }
    });
  });
}

// Theme toggle
const themeToggle = document.getElementById('theme-toggle');
const themeIcon = document.getElementById('theme-icon');
const STORAGE_KEY = 'theme';

function getSystemTheme() {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getCurrentTheme() {
  return localStorage.getItem(STORAGE_KEY) || getSystemTheme();
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  if (themeIcon) {
    themeIcon.textContent = theme === 'dark' ? '☽' : '☀';
  }
  if (themeToggle) {
    themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему');
  }
}

function toggleTheme() {
  const current = getCurrentTheme();
  const next = current === 'dark' ? 'light' : 'dark';
  localStorage.setItem(STORAGE_KEY, next);
  applyTheme(next);
}

if (themeToggle) {
  applyTheme(getCurrentTheme());
  themeToggle.addEventListener('click', toggleTheme);

  // Listen for system theme changes when no user preference stored
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    if (!localStorage.getItem(STORAGE_KEY)) {
      applyTheme(e.matches ? 'dark' : 'light');
    }
  });
}

// Modal + focus trap
const modal = document.getElementById('modal');
const openModalBtn = document.getElementById('open-modal');
const closeModalBtn = document.getElementById('close-modal');
const modalOverlay = document.getElementById('modal-overlay');
const modalGoToForm = document.getElementById('modal-go-to-form');

let lastFocusedElement = null;

function getFocusableElements(container) {
  return Array.from(container.querySelectorAll(
    'a[href], button:not([disabled]), textarea, input, select, details, [tabindex]:not([tabindex="-1"])'
  )).filter(el => {
    return el.offsetParent !== null && !el.hasAttribute('hidden') && el.tabIndex >= 0;
  });
}

function openModal() {
  if (!modal) return;
  lastFocusedElement = document.activeElement;
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  closeModalBtn?.focus();
}

function closeModal() {
  if (!modal) return;
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  lastFocusedElement?.focus();
}

openModalBtn?.addEventListener('click', openModal);
closeModalBtn?.addEventListener('click', closeModal);
modalOverlay?.addEventListener('click', closeModal);

modalGoToForm?.addEventListener('click', () => {
  closeModal();
});

// Close modal on Escape key + focus trap
document.addEventListener('keydown', (e) => {
  if (!modal || modal.getAttribute('aria-hidden') === 'true') return;

  if (e.key === 'Escape') {
    closeModal();
    return;
  }

  if (e.key === 'Tab') {
    const focusable = getFocusableElements(modal);
    if (focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (e.shiftKey) {
      if (document.activeElement === first) {
        e.preventDefault();
        last.focus();
      }
    } else {
      if (document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }
});

// Reveal on scroll
const revealSections = document.querySelectorAll('.reveal-section');
if (revealSections.length > 0 && 'IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1
  });

  revealSections.forEach(section => revealObserver.observe(section));
} else {
  // Fallback: show everything if observer not supported
  revealSections.forEach(section => section.classList.add('is-visible'));
}

// Reset form button
const resetBtn = document.getElementById('reset-form');
const form = document.querySelector('.form');

resetBtn?.addEventListener('click', () => {
  form?.reset();
});

// Simple form validation feedback
form?.addEventListener('submit', (e) => {
  const inputs = form.querySelectorAll('input[required], textarea[required]');
  let valid = true;
  inputs.forEach(input => {
    if (!input.value.trim()) {
      valid = false;
      input.style.borderColor = 'var(--color-error)';
    } else {
      input.style.borderColor = '';
    }
  });
  if (!valid) {
    e.preventDefault();
  }
});
