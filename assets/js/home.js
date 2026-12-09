/* ==========================================================================
   RAYANS CREATIVE - HOME PAGE JS (assets/js/home.js)
   Stats Counter, Kannur 2-Up Carousel, Section 9 Crossfade & Smooth FAQ
   ========================================================================== */
jQuery(document).ready(function ($) {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Above-the-Fold Stats Bar Counter */
  let counted = false;

  function runCounters() {
    const $statsBar = $('#rcStatsBar');
    if (counted || !$statsBar.length) return;

    const trigger = $statsBar.offset().top - window.innerHeight + 60;
    if ($(window).scrollTop() > trigger) {
      counted = true;
      $('.rc-counter').each(function () {
        const $el = $(this);
        const target = parseInt($el.data('target'), 10) || 0;
        const suffix = $el.data('suffix') || '';

        if (prefersReducedMotion) {
          $el.text(target + suffix);
          return;
        }

        $({ val: 0 }).animate(
          { val: target },
          {
            duration: 1400,
            easing: 'swing',
            step: function () {
              $el.text(Math.floor(this.val) + suffix);
            },
            complete: function () {
              $el.text(target + suffix);
            }
          }
        );
      });
    }
  }

  runCounters();
  $(window).on('scroll load', runCounters);

  /* 2. Kannur Agency 2-Up Auto-Sliding + Mouse/Touch Drag Carousel */
  (function initKannurShowcaseCarousel() {
    const viewport = document.getElementById('rcKannurShowcase');
    const track = document.getElementById('rcKannurShowcaseTrack');
    if (!viewport || !track || track.dataset.rcCloned === 'true') return;

    const origSlides = Array.from(track.children);
    if (!origSlides.length) return;

    track.dataset.rcCloned = 'true';
    origSlides.forEach((slide) => {
      const clone = slide.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      track.appendChild(clone);
    });

    let rafId = null;
    let isDragging = false;
    let paused = false;
    let startX = 0;
    let offset = 0;
    let dragStartOffset = 0;
    let lastTime = performance.now();
    const speedPxPerSec = 52;

    function getLoopWidth() {
      return track.scrollWidth / 2;
    }

    function applyTransform() {
      const loopW = getLoopWidth();
      if (loopW <= 0) return;
      if (offset >= loopW) offset -= loopW;
      if (offset < 0) offset += loopW;
      track.style.transform = `translate3d(${-offset}px, 0, 0)`;
    }

    function tick(now) {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      if (!isDragging && !paused && !prefersReducedMotion) {
        offset += speedPxPerSec * dt;
        applyTransform();
      }
      rafId = requestAnimationFrame(tick);
    }

    viewport.addEventListener('pointerdown', (e) => {
      isDragging = true;
      startX = e.clientX;
      dragStartOffset = offset;
      viewport.setPointerCapture(e.pointerId);
      viewport.classList.add('is-dragging');
    });

    viewport.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const dx = e.clientX - startX;
      offset = dragStartOffset - dx;
      applyTransform();
    });

    function endDrag(e) {
      if (!isDragging) return;
      isDragging = false;
      viewport.classList.remove('is-dragging');
      if (e && e.pointerId && viewport.hasPointerCapture(e.pointerId)) {
        viewport.releasePointerCapture(e.pointerId);
      }
    }

    viewport.addEventListener('pointerup', endDrag);
    viewport.addEventListener('pointercancel', endDrag);
    viewport.addEventListener('mouseenter', () => { paused = true; });
    viewport.addEventListener('mouseleave', () => { paused = false; });

    rafId = requestAnimationFrame(tick);
    window.addEventListener('beforeunload', () => cancelAnimationFrame(rafId));
  })();

  /* 3. Section 9: Low-Opacity Background Crossfade Image Carousel */
  (function initLeadBgCrossfade() {
    const container = document.getElementById('rcLeadBgCarousel');
    if (!container) return;

    const slides = Array.from(container.querySelectorAll('.rc-lead-bg-slide'));
    if (slides.length < 2) return;

    let current = 0;
    const intervalMs = 4500;

    setInterval(() => {
      if (document.hidden || prefersReducedMotion) return;
      slides[current].classList.remove('is-active');
      current = (current + 1) % slides.length;
      slides[current].classList.add('is-active');
    }, intervalMs);
  })();

  /* 4. Section 10: Premium Smooth FAQ Accordion (Click-to-Open & Click-to-Close) */
  (function initSmoothFaq() {
    const items = Array.from(document.querySelectorAll('.rc-faq-item'));
    if (!items.length) return;

    items.forEach((item) => {
      const btn = item.querySelector('.rc-faq-btn');
      const body = item.querySelector('.rc-faq-body');
      if (!btn || !body) return;

      const icon = btn.querySelector('.rc-faq-icon');
      if (icon) icon.textContent = '+';

      body.style.display = 'block';
      body.style.maxHeight = item.classList.contains('is-open') ? (body.scrollHeight + 26) + 'px' : '0px';

      btn.addEventListener('click', function (e) {
        e.preventDefault();
        const isCurrentlyOpen = item.classList.contains('is-open');

        // Smoothly close any other open FAQ items
        items.forEach((other) => {
          if (other !== item && other.classList.contains('is-open')) {
            const otherBtn = other.querySelector('.rc-faq-btn');
            const otherBody = other.querySelector('.rc-faq-body');
            other.classList.remove('is-open');
            if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
            if (otherBody) otherBody.style.maxHeight = '0px';
          }
        });

        if (isCurrentlyOpen) {
          // Smooth Click-to-Close
          body.style.maxHeight = body.scrollHeight + 'px';
          requestAnimationFrame(() => {
            item.classList.remove('is-open');
            btn.setAttribute('aria-expanded', 'false');
            body.style.maxHeight = '0px';
          });
        } else {
          // Smooth Click-to-Open
          item.classList.add('is-open');
          btn.setAttribute('aria-expanded', 'true');
          body.style.maxHeight = (body.scrollHeight + 26) + 'px';
        }
      });
    });

    window.addEventListener('resize', () => {
      items.forEach((item) => {
        if (item.classList.contains('is-open')) {
          const body = item.querySelector('.rc-faq-body');
          if (body) body.style.maxHeight = (body.scrollHeight + 26) + 'px';
        }
      });
    });
  })();
});