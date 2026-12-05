/* ============================================================
   RAINY & SHINTO — BETROTHAL INVITATION
   ============================================================ */

/* ---------- CONFIGURATION (edit here) ---------- */
const CONFIG = {
  // Countdown target: the BETROTHAL ceremony — 4 January 2027, 11:30 AM India time (Asia/Kolkata, UTC+05:30)
  weddingDate: '2027-01-04T11:30:00+05:30',

  // "View Location" buttons. Paste the Google Maps share links for each venue here.
  // Leave as '' until you have the link: the button then stays hidden (no guessed/invented link).
  ceremonyMapUrl: 'https://maps.app.goo.gl/BeuUkZ2nv53qp36X9',   // St. John Nepumcian Forane Church, Parappur (betrothal ceremony)
  receptionMapUrl: 'https://maps.app.goo.gl/qjp5UzHtVixjjxx36'   // Mar Joseph Kundukulam Parish Hall, Parappur (reception)
};

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- OPEN INVITATION -> OPENING VIDEO -> HERO (final frame) ---------- */
  const openSection   = document.getElementById('open');
  const openBtn       = document.getElementById('openBtn');
  const openingVideo  = document.getElementById('openingVideo');
  const heroSection   = document.getElementById('hero');
  const heroPoster    = document.getElementById('heroPoster');

  let opened = false;

  // Preload + decode the hero poster before the opening video plays so the hand-off never flashes blank.
  const heroImg = new Image();
  heroImg.src = heroPoster.getAttribute('src');
  const heroReady = (heroImg.decode
    ? heroImg.decode()
    : new Promise(res => { heroImg.onload = res; heroImg.onerror = res; })
  ).catch(() => {});

  function finishOpening(){
    // Fade the opening overlay out over the hero (looping dancing video); the names then fade in.
    heroReady.then(() => {
      const hv = document.getElementById('heroVideo');
      hv.play().then(() => { hv.style.opacity = '1'; }).catch(() => { /* poster stays */ });
      openSection.classList.add('opened');
      setTimeout(() => heroSection.classList.add('names-in'), 300);
      setTimeout(() => {
        openSection.style.display = 'none';
        document.body.style.overflow = 'auto';
        heroSection.scrollIntoView({ behavior: 'auto' });
      }, 1200);
    });
  }

  function openInvitation(){
    if (opened) return;          // the opening plays only once
    opened = true;

    // Fade the overlay text/button (and scrim) away, letting the opening video take over the screen.
    openSection.classList.add('revealing');

    let settled = false;
    let guard = null;
    const proceed = (afterVideo) => {
      if (settled) return;
      settled = true;
      clearTimeout(guard);
      if (afterVideo === true){
        // Video holds on its last frame; fade the couple's details in over it, hold, then go to the hero.
        openSection.classList.add('ended');
        setTimeout(finishOpening, 4200);
      } else {
        finishOpening(); // playback problem: skip straight to the hero
      }
    };

    // No fixed timer: the transition is driven by the video's own `ended` event.
    // The guards below only cover playback failures (error, blocked play, never starting, long stall).
    openingVideo.addEventListener('ended', () => proceed(true), { once: true });
    openingVideo.addEventListener('error', () => proceed(), { once: true });
    openingVideo.addEventListener('playing', () => {
      openingVideo.style.opacity = '1';
      clearTimeout(guard);
    });
    openingVideo.addEventListener('waiting', () => {
      clearTimeout(guard);
      guard = setTimeout(() => proceed(), 8000);
    });

    // Skip button: stop the video and go straight to the hero (names fade in as usual).
    document.getElementById('skipBtn').addEventListener('click', () => {
      openingVideo.pause();
      proceed();
    }, { once: true });

    openingVideo.muted = true;
    openingVideo.currentTime = 0;
    guard = setTimeout(() => proceed(), 8000); // video never started

    const playPromise = openingVideo.play();
    if (playPromise !== undefined){
      playPromise.catch(() => {
        // Could not play the opening clip (e.g. blocked) — show the final-frame hero with the names.
        proceed();
      });
    }
  }

  // Lock scroll until the opening sequence finishes
  document.body.style.overflow = 'hidden';
  openBtn.addEventListener('click', openInvitation);
  openBtn.addEventListener('keypress', (e) => { if (e.key === 'Enter' || e.key === ' ') openInvitation(); });
  openBtn.setAttribute('tabindex', '0');
  openBtn.setAttribute('role', 'button');

  /* ---------- SCROLL REVEAL ---------- */
  const revealEls = document.querySelectorAll('.reveal, .reveal-scale');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting){
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.18, rootMargin: '0px 0px -40px 0px' });
  revealEls.forEach(el => io.observe(el));

  /* ---------- LIVE COUNTDOWN ---------- */
  const weddingDate = new Date(CONFIG.weddingDate).getTime();
  const cdDays  = document.getElementById('cd-days');
  const cdHours = document.getElementById('cd-hours');
  const cdMins  = document.getElementById('cd-mins');
  const cdSecs  = document.getElementById('cd-secs');
  const pad = n => String(n).padStart(2, '0');

  function updateCountdown(){
    const now = Date.now();
    let diff = weddingDate - now;
    if (diff < 0) diff = 0;
    const days  = Math.floor(diff / (1000*60*60*24));
    const hours = Math.floor((diff / (1000*60*60)) % 24);
    const mins  = Math.floor((diff / (1000*60)) % 60);
    const secs  = Math.floor((diff / 1000) % 60);
    if (cdDays)  cdDays.textContent  = pad(days);
    if (cdHours) cdHours.textContent = pad(hours);
    if (cdMins)  cdMins.textContent  = pad(mins);
    if (cdSecs)  cdSecs.textContent  = pad(secs);
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* ---------- VENUE MAP LINKS ---------- */
  function wireMapLink(id, url, onShown){
    const link = document.getElementById(id);
    if (!link) return;
    if (url){
      link.href = url;
      link.style.display = '';
      if (onShown) onShown();
    } else {
      link.style.display = 'none'; // no map URL supplied yet
    }
  }
  wireMapLink('ceremonyMapLink', CONFIG.ceremonyMapUrl);
  wireMapLink('receptionMapLink', CONFIG.receptionMapUrl, () => {
    const place = document.getElementById('receptionPlace');
    if (place) place.classList.remove('solo');
  });

  const bgMusic     = document.getElementById('bgMusic');
  const musicToggle = document.getElementById('musicToggle');
  let musicStarted = false;

  function startMusic(){
    if (musicStarted) return;
    musicStarted = true;
    bgMusic.volume = 0.55;
    bgMusic.play().then(() => {
      musicToggle.classList.add('playing');
    }).catch(() => { /* autoplay blocked — user can start via the toggle */ });
    musicToggle.classList.add('show');
  }

  musicToggle.addEventListener('click', () => {
    if (bgMusic.paused){
      bgMusic.play().then(() => musicToggle.classList.add('playing')).catch(()=>{});
    } else {
      bgMusic.pause();
      musicToggle.classList.remove('playing');
    }
  });

  // Start music the moment the guest opens the invitation (counts as a user gesture).
  openBtn.addEventListener('click', startMusic);

});
