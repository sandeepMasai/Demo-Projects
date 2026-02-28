/**
 * CareWell Clinic - Main JavaScript
 * Handles: theme, loader, navbar, smooth scroll, active link, mobile menu,
 * form validation, testimonials slider, scroll reveal, stats counter, floating CTA
 */

(function () {
  'use strict';

  // ========== Theme (dark/light) ==========
  function initTheme() {
    var toggle = document.getElementById('theme-toggle');
    var root = document.documentElement;
    if (!toggle) return;

    function setTheme(theme) {
      root.setAttribute('data-theme', theme);
      try { localStorage.setItem('carewell-theme', theme); } catch (e) {}
    }

    toggle.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      var current = root.getAttribute('data-theme') || 'light';
      var next = current === 'dark' ? 'light' : 'dark';
      setTheme(next);
    });
  }

  // ========== Loader ==========
  function initLoader() {
    var loader = document.getElementById('loader');
    if (!loader) return;

    function hideLoader() {
      document.body.classList.add('loaded');
      loader.classList.add('hidden');
      setTimeout(function () {
        loader.style.display = 'none';
      }, 500);
    }

    if (document.readyState === 'complete') {
      setTimeout(hideLoader, 800);
    } else {
      window.addEventListener('load', function () {
        setTimeout(hideLoader, 800);
      });
    }
  }

  // ========== Header scroll ==========
  function initHeaderScroll() {
    var header = document.getElementById('header');
    if (!header) return;

    function onScroll() {
      if (window.scrollY > 80) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // ========== Active nav link on scroll ==========
  function initActiveNavLink() {
    var sections = document.querySelectorAll('section[id]');
    var navLinks = document.querySelectorAll('.nav-link');

    function updateActiveLink() {
      var scrollY = window.scrollY + 120;
      var current = '';

      sections.forEach(function (section) {
        var top = section.offsetTop;
        var height = section.offsetHeight;
        var id = section.getAttribute('id');
        if (scrollY >= top && scrollY < top + height && id) {
          current = id;
        }
      });

      navLinks.forEach(function (link) {
        var href = link.getAttribute('href');
        if (href && href.startsWith('#') && href.slice(1) === current) {
          link.classList.add('active');
        } else {
          link.classList.remove('active');
        }
      });
    }

    window.addEventListener('scroll', updateActiveLink, { passive: true });
    updateActiveLink();
  }

  // ========== Smooth scroll ==========
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
      anchor.addEventListener('click', function (e) {
        var href = this.getAttribute('href');
        if (href === '#') return;
        var target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          var menu = document.getElementById('nav-menu');
          var toggle = document.getElementById('nav-toggle');
          var overlay = document.getElementById('nav-overlay');
          if (menu && menu.classList.contains('open')) {
            menu.classList.remove('open');
            if (toggle) toggle.classList.remove('active');
            if (overlay) overlay.classList.remove('open');
            document.body.style.overflow = '';
          }
        }
      });
    });
  }

  // ========== Mobile menu ==========
  function initMobileMenu() {
    var toggle = document.getElementById('nav-toggle');
    var menu = document.getElementById('nav-menu');
    var overlay = document.getElementById('nav-overlay');
    if (!toggle || !menu) return;

    function closeMenu() {
      menu.classList.remove('open');
      toggle.classList.remove('active');
      toggle.setAttribute('aria-expanded', 'false');
      if (overlay) overlay.classList.remove('open');
      document.body.style.overflow = '';
    }

    function openMenu() {
      menu.classList.add('open');
      toggle.classList.add('active');
      toggle.setAttribute('aria-expanded', 'true');
      if (overlay) overlay.classList.add('open');
      document.body.style.overflow = 'hidden';
    }

    toggle.addEventListener('click', function () {
      if (menu.classList.contains('open')) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    if (overlay) {
      overlay.addEventListener('click', closeMenu);
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('open')) {
        closeMenu();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 768) {
        closeMenu();
      }
    });
  }

  // ========== Form validation ==========
  function initAppointmentForm() {
    var form = document.getElementById('appointment-form');
    var successEl = document.getElementById('form-success');
    if (!form) return;

    var fields = {
      name: { el: form.querySelector('#name'), error: document.getElementById('name-error'), min: 2, pattern: null },
      phone: { el: form.querySelector('#phone'), error: document.getElementById('phone-error'), min: 10, pattern: /^[6-9]\d{9}$/ },
      email: { el: form.querySelector('#email'), error: document.getElementById('email-error'), required: false, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
      date: { el: form.querySelector('#date'), error: document.getElementById('date-error'), required: true },
      department: { el: form.querySelector('#department'), error: document.getElementById('department-error'), required: true }
    };

    function showError(fieldKey, message) {
      var f = fields[fieldKey];
      if (f && f.el && f.error) {
        f.el.classList.add('error');
        f.error.textContent = message;
      }
    }

    function clearError(fieldKey) {
      var f = fields[fieldKey];
      if (f && f.el && f.error) {
        f.el.classList.remove('error');
        f.error.textContent = '';
      }
    }

    function validateField(key) {
      var f = fields[key];
      if (!f || !f.el) return true;
      var val = (f.el.value || '').trim();
      var required = f.required !== false;

      if (required && !val) {
        showError(key, 'This field is required.');
        return false;
      }
      if (val && f.pattern && !f.pattern.test(val)) {
        if (key === 'phone') showError(key, 'Enter a valid 10-digit mobile number.');
        else if (key === 'email') showError(key, 'Enter a valid email address.');
        return false;
      }
      if (val && f.min && val.length < f.min) {
        showError(key, 'Please enter at least ' + f.min + ' characters.');
        return false;
      }
      if (key === 'date' && val) {
        var chosen = new Date(val);
        var today = new Date();
        today.setHours(0, 0, 0, 0);
        if (chosen < today) {
          showError(key, 'Please select today or a future date.');
          return false;
        }
      }
      clearError(key);
      return true;
    }

    Object.keys(fields).forEach(function (key) {
      var el = fields[key].el;
      if (el) {
        el.addEventListener('blur', function () { validateField(key); });
        el.addEventListener('input', function () { clearError(key); el.classList.remove('error'); });
      }
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var valid = true;
      Object.keys(fields).forEach(function (key) {
        if (!validateField(key)) valid = false;
      });
      if (!valid) return;

      form.style.display = 'none';
      if (successEl) successEl.classList.add('visible');
      form.reset();
    });
  }

  // ========== Testimonials slider ==========
  function initTestimonialsSlider() {
    var track = document.getElementById('slider-track');
    var slides = document.querySelectorAll('.testimonial-slide');
    var prevBtn = document.getElementById('slider-prev');
    var nextBtn = document.getElementById('slider-next');
    var dotsContainer = document.getElementById('slider-dots');
    if (!track || !slides.length) return;

    var current = 0;
    var total = slides.length;

    function goTo(index) {
      current = (index + total) % total;
      slides.forEach(function (slide, i) {
        slide.classList.toggle('active', i === current);
      });
      if (dotsContainer) {
        var dots = dotsContainer.querySelectorAll('.slider-dot');
        dots.forEach(function (dot, i) {
          dot.classList.toggle('active', i === current);
        });
      }
    }

    slides.forEach(function (_, i) {
      var dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'slider-dot' + (i === 0 ? ' active' : '');
      dot.setAttribute('aria-label', 'Go to testimonial ' + (i + 1));
      dot.addEventListener('click', function () { goTo(i); });
      if (dotsContainer) dotsContainer.appendChild(dot);
    });

    if (prevBtn) prevBtn.addEventListener('click', function () { goTo(current - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { goTo(current + 1); });

    goTo(0);
  }

  // ========== Scroll reveal ==========
  function initScrollReveal() {
    var reveals = document.querySelectorAll('.reveal');
    if (!reveals.length) return;

    function reveal() {
      var windowHeight = window.innerHeight;
      var revealPoint = 120;
      reveals.forEach(function (el) {
        var top = el.getBoundingClientRect().top;
        if (top < windowHeight - revealPoint) {
          el.classList.add('visible');
        }
      });
    }

    window.addEventListener('scroll', reveal, { passive: true });
    reveal();
  }

  // ========== Stats counter ==========
  function initStatsCounter() {
    var statNums = document.querySelectorAll('.stat-num[data-target]');
    if (!statNums.length) return;

    function animateValue(el, end, duration) {
      var start = 0;
      var startTime = null;
      function step(timestamp) {
        if (!startTime) startTime = timestamp;
        var progress = Math.min((timestamp - startTime) / duration, 1);
        var easeOut = 1 - Math.pow(1 - progress, 2);
        var current = Math.round(start + (end - start) * easeOut);
        el.textContent = current >= 1000 ? current.toLocaleString('en-IN') : current;
        if (progress < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var target = parseInt(el.getAttribute('data-target'), 10);
        if (isNaN(target)) return;
        animateValue(el, target, 1500);
        observer.unobserve(el);
      });
    }, { threshold: 0.3 });

    statNums.forEach(function (el) { observer.observe(el); });
  }

  // ========== Floating CTA ==========
  function initFloatCTA() {
    var floatCta = document.getElementById('float-cta');
    if (!floatCta) return;
    var hero = document.getElementById('hero');
    if (!hero) return;
    var heroHeight = hero.offsetHeight;

    function onScroll() {
      if (window.scrollY > heroHeight * 0.6) {
        floatCta.classList.add('visible');
      } else {
        floatCta.classList.remove('visible');
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // ========== Init ==========
  function init() {
    initTheme();
    initLoader();
    initHeaderScroll();
    initActiveNavLink();
    initSmoothScroll();
    initMobileMenu();
    initAppointmentForm();
    initTestimonialsSlider();
    initScrollReveal();
    initStatsCounter();
    initFloatCTA();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
