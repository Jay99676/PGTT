/* ==========================================================================
   Prism Global — Site Script
   --------------------------------------------------------------------------
   1. Page switching (Home / Contact / Blog)
   2. Mobile menu
   3. Contact form → Formspree
   4. Scroll effects (fade-in animation, navbar shadow)
   5. Start-up
   ========================================================================== */

const FORMSPREE_ID = 'maqzllqo';
const CONTACT_EMAIL = 'business@prismglobal.in';

const PAGES = {
  home:       'page-home',
  contact:    'page-contact',
  'blog-dfm': 'page-blog-dfm',
};


/* 1. PAGE SWITCHING
   --------------------------------------------------------------------------
   The site is a single HTML file with several "pages" (<main class="page">).
   Only one is visible at a time. Any element with:
     data-page="contact"     → shows that page
     data-section="about"    → shows the home page and scrolls to #about
   ========================================================================== */

function showPage(name) {
  document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));

  const target = document.getElementById(PAGES[name] || PAGES.home);
  target.classList.add('active');

  // Highlight the matching Home / Contact link in both menus
  document.querySelectorAll('.nav-links a, .mobile-nav a:not(.mobile-cta)').forEach(link => {
    link.classList.toggle('active', link.dataset.page === name);
  });

  window.scrollTo(0, 0);
  closeMobileNav();
}

function scrollToSection(id) {
  showPage('home');

  // Wait a moment so the home page is visible before scrolling
  setTimeout(() => {
    const section = document.getElementById(id);
    if (section) section.scrollIntoView({ behavior: 'smooth' });
  }, 120);
}

function handleNavClick(event) {
  const link = event.target.closest('[data-page], [data-section]');
  if (!link) return;

  event.preventDefault();

  if (link.dataset.page) {
    showPage(link.dataset.page);
  } else {
    scrollToSection(link.dataset.section);
  }
}


/* 2. MOBILE MENU
   ========================================================================== */

const mobileNav = document.getElementById('mobileNav');
const hamburger = document.getElementById('hamburger');

function toggleMobileNav() {
  const isOpen = mobileNav.classList.toggle('open');
  hamburger.classList.toggle('open', isOpen);
  document.body.style.overflow = isOpen ? 'hidden' : '';  // stop background scroll
}

function closeMobileNav() {
  mobileNav.classList.remove('open');
  hamburger.classList.remove('open');
  document.body.style.overflow = '';
}

// Close the menu when the user taps outside it
function handleOutsideClick(event) {
  const clickedOutside = !mobileNav.contains(event.target) && !hamburger.contains(event.target);
  if (mobileNav.classList.contains('open') && clickedOutside) closeMobileNav();
}


/* 3. CONTACT FORM → FORMSPREE
   ========================================================================== */

const form = document.getElementById('contactForm');
const submitButton = form.querySelector('.form-submit');
const statusText = document.getElementById('formStatus');
const successBox = document.getElementById('successBox');

function fieldValue(id) {
  return document.getElementById(id).value.trim();
}

function setStatus(message, type = '') {
  statusText.textContent = message;
  statusText.className = 'form-status ' + type;
}

function validateForm() {
  if (!fieldValue('fname') || !fieldValue('fcompany')) return 'Please fill in your name and company.';
  if (!fieldValue('fphone')) return 'Please enter your phone number.';
  if (!fieldValue('femail')) return 'Please enter your email.';
  return null;
}

async function handleFormSubmit(event) {
  event.preventDefault();

  const error = validateForm();
  if (error) {
    alert(error);
    return;
  }

  const data = {
    name:     fieldValue('fname'),
    company:  fieldValue('fcompany'),
    role:     fieldValue('frole') || 'Not specified',
    city:     fieldValue('fcity') || 'Not specified',
    phone:    fieldValue('fphone'),
    email:    fieldValue('femail'),
    service:  document.getElementById('fservice').value || 'Not specified',
    message:  fieldValue('fmsg'),
    _subject: `New Enquiry from ${fieldValue('fname')} — ${fieldValue('fcompany')}`,
  };

  submitButton.disabled = true;
  submitButton.textContent = 'Sending…';
  setStatus('Sending your enquiry...', 'sending');

  try {
    const response = await fetch(`https://formspree.io/f/${FORMSPREE_ID}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const result = await response.json().catch(() => ({}));
      throw new Error(result.error || 'Submission failed');
    }

    // Success
    setStatus('');
    submitButton.textContent = '✓ Submitted';
    submitButton.classList.add('done');
    successBox.classList.add('show');
    successBox.scrollIntoView({ behavior: 'smooth', block: 'center' });

  } catch (err) {
    // Failure: let the user try again
    setStatus(`Could not send: ${err.message}. Please email ${CONTACT_EMAIL} directly.`, 'error');
    submitButton.disabled = false;
    submitButton.textContent = 'Submit Enquiry →';
  }
}


/* 4. SCROLL EFFECTS
   ========================================================================== */

// Fade elements in the first time they scroll into view
function setupFadeIn() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  document.querySelectorAll('.fade-up').forEach(el => observer.observe(el));
}

// Make the navbar fully opaque once the user scrolls down
function handleScroll() {
  document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 40);
}


/* 5. START-UP
   ========================================================================== */

document.addEventListener('click', handleNavClick);
document.addEventListener('click', handleOutsideClick);
hamburger.addEventListener('click', toggleMobileNav);
form.addEventListener('submit', handleFormSubmit);
window.addEventListener('scroll', handleScroll);

document.getElementById('year').textContent = new Date().getFullYear();
setupFadeIn();
