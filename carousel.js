const track = document.getElementById('offerings');
const dotsWrapper = document.getElementById('offeringsDots');

if (track && dotsWrapper) {
  // Wrap the track so the arrow buttons can be positioned over it
  const viewport = document.createElement('div');
  viewport.className = 'offerings-viewport';
  track.parentNode.insertBefore(viewport, track);
  viewport.appendChild(track);

  const originalCards = Array.from(track.children);
  const total = originalCards.length;

  // Clone first and last card for seamless looping
  const firstClone = originalCards[0].cloneNode(true);
  const lastClone = originalCards[total - 1].cloneNode(true);
  firstClone.setAttribute('aria-hidden', 'true');
  lastClone.setAttribute('aria-hidden', 'true');

  track.insertBefore(lastClone, originalCards[0]);
  track.appendChild(firstClone);

  const allSlides = Array.from(track.children); // [lastClone, real1..realN, firstClone]

  // Build dots for the real slides only
  originalCards.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
    dot.addEventListener('click', () => {
      track.scrollTo({ left: track.clientWidth * (i + 1), behavior: 'smooth' });
    });
    dotsWrapper.appendChild(dot);
  });

  const dots = Array.from(dotsWrapper.children);

  function setActiveDot(realIndex) {
    dots.forEach(d => d.classList.remove('active'));
    if (dots[realIndex]) dots[realIndex].classList.add('active');
  }

  // Jump instantly (no animation) to the real slide position
  function jumpTo(slideIndex) {
    track.style.scrollBehavior = 'auto';
    track.scrollLeft = track.clientWidth * slideIndex;
    track.style.scrollBehavior = '';
  }

  // Move one slide left (-1) or right (+1); the scroll handler below handles the looping
  function step(direction) {
    const index = Math.round(track.scrollLeft / track.clientWidth);
    const target = Math.max(0, Math.min(total + 1, index + direction));
    track.scrollTo({ left: track.clientWidth * target, behavior: 'smooth' });
  }

  // ===== Previous / next buttons =====
  const chevronLeft = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"></polyline></svg>';
  const chevronRight = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"></polyline></svg>';

  const prevBtn = document.createElement('button');
  prevBtn.type = 'button';
  prevBtn.className = 'carousel-btn carousel-btn-prev';
  prevBtn.setAttribute('aria-label', 'Previous slide');
  prevBtn.innerHTML = chevronLeft;
  prevBtn.addEventListener('click', () => step(-1));

  const nextBtn = document.createElement('button');
  nextBtn.type = 'button';
  nextBtn.className = 'carousel-btn carousel-btn-next';
  nextBtn.setAttribute('aria-label', 'Next slide');
  nextBtn.innerHTML = chevronRight;
  nextBtn.addEventListener('click', () => step(1));

  viewport.appendChild(prevBtn);
  viewport.appendChild(nextBtn);

  // Position at the first real slide on load (after layout is ready)
  requestAnimationFrame(() => {
    jumpTo(1);
  });

  let scrollTimeout;
  track.addEventListener('scroll', () => {
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(() => {
      const rawIndex = Math.round(track.scrollLeft / track.clientWidth);

      if (rawIndex === 0) {
        // landed on the cloned last slide -> silently jump to the real last slide
        jumpTo(total);
        setActiveDot(total - 1);
      } else if (rawIndex === total + 1) {
        // landed on the cloned first slide -> silently jump to the real first slide
        jumpTo(1);
        setActiveDot(0);
      } else {
        setActiveDot(rawIndex - 1);
      }
    }, 80);
  });

  // Re-align on resize so slide widths stay correct
  window.addEventListener('resize', () => {
    const rawIndex = Math.round(track.scrollLeft / track.clientWidth);
    jumpTo(rawIndex);
  });

  // ===== Keyboard support (works anywhere on the page, no click needed) =====
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;

    // Don't interfere with typing in form fields
    const el = e.target;
    if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;

    e.preventDefault();
    step(e.key === 'ArrowRight' ? 1 : -1);
  });

  // ===== Mouse drag support (desktop) =====
  let isDown = false;
  let startX = 0;
  let scrollStart = 0;
  let didDrag = false;

  track.addEventListener('mousedown', (e) => {
    isDown = true;
    didDrag = false;
    track.classList.add('dragging');
    startX = e.pageX;
    scrollStart = track.scrollLeft;
  });

  window.addEventListener('mouseup', () => {
    if (!isDown) return;
    isDown = false;
    track.classList.remove('dragging');

    if (didDrag) {
      const index = Math.round(track.scrollLeft / track.clientWidth);
      track.scrollTo({ left: track.clientWidth * index, behavior: 'smooth' });
    }
  });

  window.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    const delta = e.pageX - startX;
    if (Math.abs(delta) > 5) didDrag = true;
    track.scrollLeft = scrollStart - delta;
  });

  track.addEventListener('dragstart', (e) => e.preventDefault());

  track.addEventListener('click', (e) => {
    if (didDrag) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);
}