document.addEventListener('DOMContentLoaded', function () {
  /* -----------------------------------------------------------------------
     0. HERO HEADING SECOND-ROW TEXT ROTATOR
     ----------------------------------------------------------------------- */
  const rotatorItems = document.querySelectorAll('#rcHeroRotator .rc-hero-rotate-item');
  if (rotatorItems.length > 1) {
    let currentIndex = 0;

    setInterval(() => {
      const prevItem = rotatorItems[currentIndex];
      prevItem.classList.remove('is-active');
      prevItem.classList.add('is-exit');

      currentIndex = (currentIndex + 1) % rotatorItems.length;
      const nextItem = rotatorItems[currentIndex];
      nextItem.classList.remove('is-exit');
      nextItem.classList.add('is-active');

      setTimeout(() => {
        prevItem.classList.remove('is-exit');
      }, 600);
    }, 2800);
  }

  /* -----------------------------------------------------------------------
     1. PORTFOLIO CATEGORY FILTERING
     ----------------------------------------------------------------------- */
  const filterBtns = document.querySelectorAll('.rc-filter-btn');
  const workCards = document.querySelectorAll('.rc-work-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');

      filterBtns.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      workCards.forEach((card) => {
        const categories = (card.getAttribute('data-category') || '').split(' ');
        if (filter === 'all' || categories.includes(filter)) {
          card.classList.remove('is-hidden');
        } else {
          card.classList.add('is-hidden');
        }
      });
    });
  });

  /* -----------------------------------------------------------------------
     2. "READ MORE" PROJECT LIGHTBOX MODAL
     ----------------------------------------------------------------------- */
  const modal = document.getElementById('rcWorkModal');
  const modalBackdrop = document.getElementById('rcModalBackdrop');
  const modalClose = document.getElementById('rcModalClose');
  const modalImg = document.getElementById('rcModalImg');
  const modalCat = document.getElementById('rcModalCat');
  const modalTitle = document.getElementById('rcModalTitle');
  const modalClient = document.getElementById('rcModalClient');
  const modalDesc = document.getElementById('rcModalDesc');

  function openModal(btn) {
    if (!modal) return;
    modalImg.src = btn.dataset.img || '';
    modalImg.alt = btn.dataset.title || '';
    modalCat.textContent = btn.dataset.category || '';
    modalTitle.textContent = btn.dataset.title || '';
    modalClient.textContent = btn.dataset.client || '';
    modalDesc.textContent = btn.dataset.desc || '';
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.rc-work-readmore').forEach((btn) => {
    btn.addEventListener('click', () => openModal(btn));
  });

  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modalBackdrop) modalBackdrop.addEventListener('click', closeModal);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && !modal.hidden) closeModal();
  });

  /* -----------------------------------------------------------------------
     3. CASE STUDY HORIZONTAL SLIDER ("A Closer Look at Our Work")
     ----------------------------------------------------------------------- */
  const caseTrack = document.getElementById('rcCaseTrack');
  const prevBtn = document.getElementById('rcCasePrev');
  const nextBtn = document.getElementById('rcCaseNext');
  const dotsWrap = document.getElementById('rcCaseDots');

  if (caseTrack && dotsWrap) {
    const cards = Array.from(caseTrack.querySelectorAll('.rc-case-card'));

    function getStepWidth() {
      if (!cards.length) return 360;
      const style = window.getComputedStyle(caseTrack);
      const gap = parseFloat(style.columnGap || style.gap) || 24;
      return cards[0].offsetWidth + gap;
    }

    // Create pagination dots
    cards.forEach((_, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'rc-case-dot' + (idx === 0 ? ' active' : '');
      dot.setAttribute('aria-label', `Go to slide ${idx + 1}`);
      dot.addEventListener('click', () => {
        caseTrack.scrollTo({ left: idx * getStepWidth(), behavior: 'smooth' });
      });
      dotsWrap.appendChild(dot);
    });

    const dots = Array.from(dotsWrap.querySelectorAll('.rc-case-dot'));

    function updateDots() {
      const step = getStepWidth();
      const activeIdx = Math.min(
        dots.length - 1,
        Math.max(0, Math.round(caseTrack.scrollLeft / step))
      );
      dots.forEach((d, i) => d.classList.toggle('active', i === activeIdx));
    }

    caseTrack.addEventListener('scroll', updateDots, { passive: true });

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        caseTrack.scrollBy({ left: -getStepWidth(), behavior: 'smooth' });
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        caseTrack.scrollBy({ left: getStepWidth(), behavior: 'smooth' });
      });
    }
  }
});