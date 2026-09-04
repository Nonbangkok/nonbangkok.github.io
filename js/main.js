(function () {
  'use strict';

  function createEmbedUrl(videoId) {
    if (!/^[A-Za-z0-9_-]{11}$/.test(videoId)) throw new Error('Invalid YouTube video id');
    return `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&controls=0&loop=1&playlist=${videoId}&rel=0`;
  }

  function clampProfileOffset(value, maximum) {
    return Math.min(Math.max(value, -maximum), maximum);
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { createEmbedUrl, clampProfileOffset };
  if (typeof document === 'undefined') return;

  const musicButton = document.querySelector('.music-button');
  const musicPlayer = document.querySelector('.music-player');
  const musicFallback = document.querySelector('.music-fallback');
  if (musicButton && musicPlayer) {
    musicButton.addEventListener('click', () => {
      const playing = musicButton.getAttribute('aria-pressed') === 'true';
      const icon = musicButton.querySelector('.music-icon');
      const label = musicButton.querySelector('.music-label');
      if (playing) {
        musicPlayer.replaceChildren();
        musicPlayer.hidden = true;
        musicButton.setAttribute('aria-pressed', 'false');
        icon.textContent = '▶';
        label.textContent = 'play background_music';
        return;
      }
      try {
        const iframe = document.createElement('iframe');
        iframe.src = createEmbedUrl(musicButton.dataset.youtubeId);
        iframe.title = 'LoFi Background Music by Lukrembo';
        iframe.allow = 'autoplay; encrypted-media; picture-in-picture';
        iframe.referrerPolicy = 'strict-origin-when-cross-origin';
        iframe.allowFullscreen = true;
        musicPlayer.replaceChildren(iframe);
        musicPlayer.hidden = false;
        musicButton.setAttribute('aria-pressed', 'true');
        icon.textContent = '■';
        label.textContent = 'stop background_music';
      } catch (error) { musicFallback.hidden = false; }
    });

    musicButton.click();
  }

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const typedText = document.querySelector('[data-type-text]');
  if (typedText && !reduced) {
    const text = typedText.textContent;
    typedText.textContent = '';
    let index = 0;
    const typeNext = () => {
      typedText.textContent += text.charAt(index++);
      if (index < text.length) window.setTimeout(typeNext, 48);
    };
    window.setTimeout(typeNext, 320);
  }

  const revealItems = document.querySelectorAll('.reveal');
  if (reduced || !('IntersectionObserver' in window)) {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach((item) => observer.observe(item));
  }

  if ('IntersectionObserver' in window) {
    const navLinks = document.querySelectorAll('.nav-links a');
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          const current = link.getAttribute('href') === `#${entry.target.id}`;
          link.classList.toggle('is-active', current);
          if (current) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    document.querySelectorAll('main section[id]').forEach((section) => navObserver.observe(section));
  }

  const profileTerminal = document.querySelector('[data-profile-interaction="drag"]');
  if (profileTerminal) {
    let positionX = 0;
    let positionY = 0;
    let startX = 0;
    let startY = 0;
    let startPositionX = 0;
    let startPositionY = 0;
    let dragLimit = 28;
    let dragging = false;
    let moved = false;

    const updatePosition = () => {
      profileTerminal.style.setProperty('--profile-x', `${positionX}px`);
      profileTerminal.style.setProperty('--profile-y', `${positionY}px`);
    };
    const selectProfile = (selected) => {
      profileTerminal.classList.toggle('is-selected', selected);
      profileTerminal.setAttribute('aria-pressed', String(selected));
    };

    profileTerminal.addEventListener('pointerdown', (event) => {
      dragging = true;
      moved = false;
      startX = event.clientX;
      startY = event.clientY;
      startPositionX = positionX;
      startPositionY = positionY;
      dragLimit = Math.max(20, Math.round(Math.min(profileTerminal.clientWidth, profileTerminal.clientHeight) * 0.075));
      profileTerminal.setPointerCapture(event.pointerId);
      profileTerminal.classList.add('is-dragging');
    });
    profileTerminal.addEventListener('pointermove', (event) => {
      if (dragging) {
        const deltaX = event.clientX - startX;
        const deltaY = event.clientY - startY;
        if (Math.abs(deltaX) > 3 || Math.abs(deltaY) > 3) {
          moved = true;
          selectProfile(true);
          positionX = clampProfileOffset(startPositionX + deltaX, dragLimit);
          positionY = clampProfileOffset(startPositionY + deltaY, dragLimit);
          updatePosition();
        }
        return;
      }
      if (!reduced && event.pointerType === 'mouse') {
        const rect = profileTerminal.getBoundingClientRect();
        const tiltX = ((event.clientY - rect.top) / rect.height - 0.5) * -3;
        const tiltY = ((event.clientX - rect.left) / rect.width - 0.5) * 3;
        profileTerminal.style.setProperty('--profile-tilt-x', `${tiltX.toFixed(2)}deg`);
        profileTerminal.style.setProperty('--profile-tilt-y', `${tiltY.toFixed(2)}deg`);
      }
    });
    const finishDragging = (event) => {
      if (!dragging) return;
      dragging = false;
      profileTerminal.classList.remove('is-dragging');
      if (event && profileTerminal.hasPointerCapture(event.pointerId)) profileTerminal.releasePointerCapture(event.pointerId);
    };
    profileTerminal.addEventListener('pointerup', finishDragging);
    profileTerminal.addEventListener('pointercancel', finishDragging);
    profileTerminal.addEventListener('lostpointercapture', finishDragging);
    window.addEventListener('pointerup', finishDragging);
    profileTerminal.addEventListener('pointerleave', () => {
      if (!dragging) {
        profileTerminal.style.removeProperty('--profile-tilt-x');
        profileTerminal.style.removeProperty('--profile-tilt-y');
      }
    });
    profileTerminal.addEventListener('click', () => {
      if (moved) return;
      selectProfile(profileTerminal.getAttribute('aria-pressed') !== 'true');
    });
    profileTerminal.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        selectProfile(profileTerminal.getAttribute('aria-pressed') !== 'true');
        return;
      }
      const movements = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] };
      if (!movements[event.key]) return;
      event.preventDefault();
      dragLimit = Math.max(20, Math.round(Math.min(profileTerminal.clientWidth, profileTerminal.clientHeight) * 0.075));
      positionX = clampProfileOffset(positionX + movements[event.key][0], dragLimit);
      positionY = clampProfileOffset(positionY + movements[event.key][1], dragLimit);
      selectProfile(true);
      updatePosition();
    });
  }
}());
