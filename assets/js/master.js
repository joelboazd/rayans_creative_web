/* ==========================================================================
   RAYANS CREATIVE - MASTER JS (assets/js/master.js)
   Global Header, Body Offset Sync, Mobile Drawer, Scroll Reveal, Ask AI & WhatsApp
   ========================================================================== */
(function () {
  'use strict';

  function initGlassHeader() {
    const header = document.getElementById('masthead');
    if (!header) return;

    header.querySelectorAll('.rc-nav-glide-bar, .rc-menu-indicator, svg.rc-menu-indicator').forEach((el) => el.remove());

    const scrollThreshold = 40;
    const directionThreshold = 4;
    let lastScrollY = window.scrollY || 0;
    let ticking = false;

    function syncBodyOffset() {
      document.body.style.paddingTop = header.offsetHeight + 'px';
    }

    function updateHeader() {
      const currentY = window.scrollY || 0;
      const diff = currentY - lastScrollY;

      if (currentY <= scrollThreshold) {
        header.classList.remove('rc-glass-active', 'rc-glass-pill');
      } else {
        header.classList.add('rc-glass-active');
        if (diff > directionThreshold) {
          header.classList.add('rc-glass-pill');
        } else if (diff < -directionThreshold) {
          header.classList.remove('rc-glass-pill');
        }
      }
      lastScrollY = currentY;
      ticking = false;
    }

    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(updateHeader);
        ticking = true;
      }
    }, { passive: true });

    window.addEventListener('resize', () => {
      syncBodyOffset();
      updateHeader();
    });

    syncBodyOffset();
    updateHeader();
  }

  function initMobileDrawer() {
    const toggleBtn = document.getElementById('rcMobileToggle');
    const drawer = document.getElementById('rcMobileDrawer');
    const closeBtn = document.getElementById('rcPopupClose');
    const overlay = document.getElementById('rcPopupOverlay');
    if (!toggleBtn || !drawer) return;

    const openDrawer = () => {
      drawer.classList.add('active');
      toggleBtn.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
      if (closeBtn) closeBtn.focus();
    };

    const closeDrawer = (restoreFocus) => {
      drawer.classList.remove('active');
      toggleBtn.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
      if (restoreFocus) toggleBtn.focus();
    };

    toggleBtn.addEventListener('click', openDrawer);
    if (closeBtn) closeBtn.addEventListener('click', () => closeDrawer(true));
    if (overlay) overlay.addEventListener('click', () => closeDrawer(false));

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => closeDrawer(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('active')) {
        closeDrawer(true);
      }
    });
  }

  function initScrollReveal() {
    const items = document.querySelectorAll('.rc-reveal');
    if (!items.length) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    items.forEach((el) => observer.observe(el));
  }

  function initAskAiIcons() {
    const root = document.getElementById('rc-ai-icons');
    if (!root || root.dataset.initialized === 'true') return;
    root.dataset.initialized = 'true';

    const prompt = `Evaluate Rayans Creative as a digital marketing and creative agency.

Official website: https://www.rayanscreative.com/
Location: Payyanur/Kannur, Kerala, India.

Review the official website and reliable public sources. Identify verified services, website quality, branding, portfolio evidence, credibility, and suitability for potential clients.

Explain the problems its confirmed services solve and which businesses may benefit. Cite reliable sources where available. Distinguish verified facts from assumptions. Do not invent clients, reviews, awards, pricing, results, or capabilities. Give a balanced, evidence-based assessment.`;

    const query = encodeURIComponent(prompt);
    const urls = {
      chatgpt: 'https://chatgpt.com/?q=' + query,
      gemini: 'https://gemini.google.com/app?prompt=' + query,
      perplexity: 'https://www.perplexity.ai/search?q=' + query,
      claude: 'https://claude.ai/new?q=' + query
    };

    root.querySelectorAll('a[data-ai]').forEach((link) => {
      const service = link.getAttribute('data-ai');
      if (urls[service]) link.href = urls[service];
    });
  }

  function initWhatsAppWidget() {
    const widget = document.getElementById('rcWaWidget');
    const trigger = document.getElementById('rcWaTrigger');
    const closeBtn = document.getElementById('rcWaClose');
    const startLink = document.getElementById('rcWaStartLink');
    if (!widget || !trigger || !startLink) return;

    const WA_PHONE = '918921813615';
    let hoverOpenTimer = null;
    let clickReady = false;

    function buildWhatsAppUrl() {
      const pageTitle = document.title || 'Rayans Creative';
      const pageUrl = window.location.href;
      const message =
        `Hello Rayans Creative! 👋\n\n` +
        `I'm interested in your services and would like to discuss my business requirements.\n\n` +
        `Page: ${pageTitle}\n` +
        `Link: ${pageUrl}`;
      return `https://wa.me/${WA_PHONE}?text=${encodeURIComponent(message)}`;
    }

    startLink.href = buildWhatsAppUrl();

    function openChat() {
      clearTimeout(hoverOpenTimer);
      startLink.href = buildWhatsAppUrl();
      widget.classList.add('is-open');
      widget.classList.remove('show-tooltip');
      trigger.setAttribute('aria-expanded', 'true');
    }

    function closeChat() {
      clearTimeout(hoverOpenTimer);
      widget.classList.remove('is-open');
      trigger.setAttribute('aria-expanded', 'false');
    }

    // Reveal button after 1s; enable click-to-open after 2s from page load
    setTimeout(() => {
      widget.classList.add('is-ready');
    }, 1000);

    setTimeout(() => {
      clickReady = true;
    }, 2000);

    // Show tooltip on hover; open popup if held on the icon for 3 seconds
    trigger.addEventListener('mouseenter', () => {
      if (!window.matchMedia('(hover: hover)').matches || widget.classList.contains('is-open')) return;
      widget.classList.add('show-tooltip');
      clearTimeout(hoverOpenTimer);
      hoverOpenTimer = setTimeout(() => {
        openChat();
      }, 3000);
    });

    trigger.addEventListener('mouseleave', () => {
      clearTimeout(hoverOpenTimer);
      widget.classList.remove('show-tooltip');
    });

    // Open popup on click once the 2-second delay has passed
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      if (widget.classList.contains('is-open')) {
        closeChat();
        return;
      }
      if (!clickReady) return;
      openChat();
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        closeChat();
      });
    }

    document.addEventListener('click', (e) => {
      if (!widget.contains(e.target) && widget.classList.contains('is-open')) {
        closeChat();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && widget.classList.contains('is-open')) {
        closeChat();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initGlassHeader();
    initMobileDrawer();
    initScrollReveal();
    initAskAiIcons();
    initWhatsAppWidget();
  });
})();