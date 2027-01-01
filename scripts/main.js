window.addEventListener('DOMContentLoaded', () => {

  // Setting a live region to the text it already holds
  // announces nothing: copying the email twice, or pressing
  // the same filter twice, read as if it had not happened.
  // The status clears and lands again next frame; a newer
  // message in between still wins over the pending repeat.
  // Empty is a newer message too: pressing All inside that
  // frame cleared the status for good, but the pending
  // repeat saw the empty status it expected and put the
  // old count back beside the unfiltered grid. Each status
  // carries its own run, so a repeat only lands if nothing
  // newer has been announced on that status since.
  const announceRuns = new WeakMap();
  const announce = (status, text) => {
    if (!status) return;
    const run = (announceRuns.get(status) || 0) + 1;
    announceRuns.set(status, run);
    if (status.textContent === text && text) {
      status.textContent = '';
      requestAnimationFrame(() => {
        if (announceRuns.get(status) === run) status.textContent = text;
      });
    } else {
      status.textContent = text;
    }
  };

  const copyEmail = document.querySelector('[data-copy-email]');
  if (copyEmail && navigator.clipboard?.writeText) {
    copyEmail.hidden = false;
    copyEmail.addEventListener('click', async () => {
      const status = document.querySelector('.copy-status');
      try {
        await navigator.clipboard.writeText('tehjpatel@gmail.com');
        announce(status, 'Email address copied.');
      } catch {
        announce(status, 'Please select the email address above to copy it.');
      }
    });
  }

  const year = document.getElementById('year');
  if (year) {
    year.textContent = new Date().getFullYear();
  }

  const progressBar = document.querySelector('.scroll-progress span');
  const updateProgress = () => {
    if (!progressBar) {
      return;
    }

    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    // Overscroll past either end is not negative or over-full.
    const progress = scrollHeight > 0
      ? Math.min(100, Math.max(0, (scrollTop / scrollHeight) * 100)) : 0;
    progressBar.style.width = `${progress}%`;
  };

  updateProgress();
  window.addEventListener('scroll', updateProgress, { passive: true });

  const otherProjects = document.querySelector('[data-other-projects]');
  const otherToggle = document.querySelector('.other-projects-toggle');
  const otherPanel = document.getElementById('otherProjectsPanel');

  if (otherToggle && otherPanel) {
    const countNode = document.querySelector('[data-other-count]');
    if (countNode) {
      const otherCount = otherPanel.querySelectorAll('.project-card').length;
      countNode.textContent = `(${otherCount})`;
    }

    const setOtherOpen = (open) => {
      otherToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      otherProjects?.classList.toggle('is-open', open);
      otherPanel.inert = !open;
    };

    // The panel ships reachable (no inert in the HTML) so the
    // projects behind it survive with JavaScript off; the
    // script is what closes it.
    setOtherOpen(false);

    otherToggle.addEventListener('click', () => {
      const isOpen = otherToggle.getAttribute('aria-expanded') === 'true';
      setOtherOpen(!isOpen);
    });
  }


  const carousel = document.querySelector('[data-carousel]');
  let refreshCarousel = () => {};
  if (carousel) {
    const track = carousel.querySelector('.carousel-track');
    const previous = carousel.querySelector('[data-carousel-prev]');
    const next = carousel.querySelector('[data-carousel-next]');
    const controls = carousel.querySelector('[data-carousel-controls]');
    const position = carousel.querySelector('[data-carousel-position]');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const visibleCards = () => [...track.querySelectorAll('.project-card:not(.is-hidden)')];
    const cardLeft = (card) => card.getBoundingClientRect().left - track.getBoundingClientRect().left + track.scrollLeft;
    const update = () => {
      const cards = visibleCards();
      const overflow = track.scrollWidth - track.clientWidth > 2;
      controls.hidden = !overflow || cards.length < 2;
      // Hiding the controls under the focused arrow (a filter or
      // a resize ending the overflow) dropped focus to the page
      // body; the track is the keyboard home for this carousel.
      if (controls.hidden && controls.contains(document.activeElement)) {
        track.focus({preventScroll: true});
      }
      previous.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
      // Clicking an arrow to the end of the carousel disabled
      // the very button focus was sitting on, and focus fell to
      // the page body; the track is the keyboard home here too.
      if ((previous.disabled && document.activeElement === previous)
        || (next.disabled && document.activeElement === next)) {
        track.focus({preventScroll: true});
      }
      const bounds = track.getBoundingClientRect();
      const inView = cards.map((card, index) => ({card, index})).filter(({card}) => {
        const rect = card.getBoundingClientRect();
        return rect.left >= bounds.left - 2 && rect.right <= bounds.right + 2;
      });
      // A card wider than the track, or straddling both edges, is
      // fully in view nowhere: the position went blank mid-scroll
      // instead of naming the card nearest the centre.
      const shown = inView.length ? inView : cards.map((card, index) => {
        const rect = card.getBoundingClientRect();
        const centre = (bounds.left + bounds.right) / 2;
        return {card, index, distance: Math.abs((rect.left + rect.right) / 2 - centre)};
      }).sort((a, b) => a.distance - b.distance).slice(0, 1);
      if (shown.length) {
        const first = shown[0].index + 1;
        const last = shown[shown.length - 1].index + 1;
        const label = first === last ? String(first) : first + '–' + last;
        const text = label + ' of ' + cards.length;
        if (position.textContent !== text) position.textContent = text;
      } else position.textContent = '';
    };
    const navigate = (direction) => {
      const cards = visibleCards();
      const left = track.scrollLeft;
      const target = direction > 0
        ? cards.find((card) => cardLeft(card) > left + 4)
        : [...cards].reverse().find((card) => cardLeft(card) < left - 4);
      if (target) track.scrollTo({left: cardLeft(target), behavior: reducedMotion.matches ? 'instant' : 'smooth'});
    };
    previous.addEventListener('click', () => navigate(-1));
    next.addEventListener('click', () => navigate(1));
    track.addEventListener('keydown', (event) => {
      if (event.target !== track) return;
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        navigate(event.key === 'ArrowRight' ? 1 : -1);
      } else if (event.key === 'Home' || event.key === 'End') {
        event.preventDefault();
        track.scrollTo({left: event.key === 'Home' ? 0 : track.scrollWidth, behavior: reducedMotion.matches ? 'instant' : 'smooth'});
      }
    });
    let frame;
    track.addEventListener('scroll', () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    }, {passive: true});
    refreshCarousel = () => {
      const hasCards = visibleCards().length > 0;
      carousel.hidden = !hasCards;
      const heading = carousel.previousElementSibling;
      if (heading?.classList.contains('project-section-heading')) heading.hidden = !hasCards;
      track.scrollTo({left: 0, behavior: 'instant'});
      requestAnimationFrame(update);
    };
    if ('ResizeObserver' in window) new ResizeObserver(update).observe(track);
    else window.addEventListener('resize', update);
    refreshCarousel();
  }

  const filterButtons = document.querySelectorAll('[data-filter]');
  const projectCards = document.querySelectorAll('.project-card');

  if (filterButtons.length > 0 && projectCards.length > 0) {
    filterButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const filter = button.getAttribute('data-filter');

        filterButtons.forEach((item) => item.classList.remove('is-active'));
        button.classList.add('is-active');
        filterButtons.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));

        let matchesHiddenPanel = false;
        let shown = 0;
        projectCards.forEach((card) => {
          const tags = (card.getAttribute('data-tags') || '').split(/\s+/).filter(Boolean);
          const shouldShow = filter === 'all' || tags.includes(filter);
          card.classList.toggle('is-hidden', !shouldShow);
          // Native hidden also wins over the featured/flip card display rules.
          card.hidden = !shouldShow;
          if (shouldShow) shown += 1;
          if (shouldShow && otherPanel && otherPanel.contains(card)) {
            matchesHiddenPanel = true;
          }
        });

        document.querySelectorAll('#projects .project-grid').forEach((grid) => {
          const hasMatches = [...grid.querySelectorAll('.project-card')].some((card) => !card.classList.contains('is-hidden'));
          grid.hidden = !hasMatches;
          const heading = grid.previousElementSibling;
          if (heading?.classList.contains('project-section-heading')) heading.hidden = !hasMatches;
        });
        const filterStatus = document.querySelector('[data-filter-status]');
        announce(filterStatus, filter === 'all'
          ? ''
          : `Showing ${shown} of ${projectCards.length} projects.`);
        refreshCarousel();
        if (otherProjects && otherPanel) {
          otherProjects.hidden = !matchesHiddenPanel;
        }

        if (otherToggle && otherPanel) {
          if (filter !== 'all' && matchesHiddenPanel) {
            otherToggle.setAttribute('aria-expanded', 'true');
            otherProjects?.classList.add('is-open');
            otherPanel.inert = false;
          } else {
            // 'all', or a filter with no matches in the panel:
            // close it. Leaving it expanded and non-inert while
            // the wrapper is hidden kept aria-expanded="true"
            // on a panel nobody could see.
            otherToggle.setAttribute('aria-expanded', 'false');
            otherProjects?.classList.remove('is-open');
            otherPanel.inert = true;
          }
        }

        // Filtering can hide the very thing keyboard focus is
        // sitting in: a card link under a card this filter hid,
        // a link inside the panel it just closed, or a carousel
        // button under controls that no longer overflow. Focus
        // fell to the page body and the next Tab restarted from
        // the top; it returns to the filter that was pressed.
        const active = document.activeElement;
        if (active && active !== button && active.closest
          && (active.closest('[hidden], .is-hidden')
            || (otherPanel && otherPanel.inert && otherPanel.contains(active)))) {
          button.focus({preventScroll: true});
        }
      });
    });
  }

});


/* Enhance readable native case studies into explicit, keyboard-operated card flips. */
document.querySelectorAll('.project-case').forEach((details, index) => {
  const card = details.closest('.project-card');
  // A card without its heading or case-study body keeps the readable
  // native details instead of breaking every flip on the page.
  if (!card || !card.querySelector('h3') || !details.querySelector('.project-case-content')) return;
  const title = card.querySelector('h3').textContent;
  const front = document.createElement('div');
  front.className = 'project-flip-front';
  const back = document.createElement('div');
  back.className = 'project-flip-back';
  back.id = 'project-story-' + index;
  back.inert = true;
  back.setAttribute('aria-hidden', 'true');
  const heading = document.createElement('h3');
  heading.textContent = title + ' / Behind the build';
  heading.tabIndex = -1;
  const open = document.createElement('button');
  open.type = 'button';
  open.className = 'project-flip-control';
  open.innerHTML = 'Behind the build <span aria-hidden="true">↻</span>';
  open.setAttribute('aria-label', 'Behind the build — ' + title);
  open.setAttribute('aria-controls', back.id);
  open.setAttribute('aria-expanded', 'false');
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'project-flip-control';
  close.textContent = '← Back to project';
  close.setAttribute('aria-label', 'Back to ' + title);
  const content = details.querySelector('.project-case-content');
  Array.from(card.childNodes).forEach(node => { if (node !== details) front.append(node); });
  back.append(close, heading, content);
  details.remove();
  front.append(open);
  card.append(front, back);
  card.classList.add('project-flippable');
  const flip = (showBack) => {
    front.inert = showBack;
    back.inert = !showBack;
    front.setAttribute('aria-hidden', String(showBack));
    back.setAttribute('aria-hidden', String(!showBack));
    open.setAttribute('aria-expanded', String(showBack));
    card.classList.toggle('is-flipped', showBack);
    (showBack ? close : open).focus({ preventScroll: true });
  };
  open.addEventListener('click', () => flip(true));
  close.addEventListener('click', () => flip(false));
  card.addEventListener('keydown', event => {
    if (event.key === 'Escape' && card.classList.contains('is-flipped')) {
      event.preventDefault();
      flip(false);
    }
  });
});
