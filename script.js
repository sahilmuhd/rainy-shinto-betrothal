/* ============================================================
   RAINY & SHINTO — BETROTHAL INVITATION
   ============================================================ */

/* ---------- CONFIGURATION (edit here) ---------- */
const CONFIG = {
  // Countdown / calendar target: Monday, 4 January 2027, 11:30 AM India time (Asia/Kolkata, UTC+05:30)
  eventDate: '2027-01-04T11:30:00+05:30',

  // "View Location" buttons. Paste the real Google Maps share links here.
  // While a value is '' the matching button stays hidden (no guessed or invented links).
  ceremonyMapUrl: '',   // St. John Nepumcian Forane Church, Parappur
  receptionMapUrl: '',  // Mar Joseph Kundukulam Parish Hall, Parappur

  // "Add to Calendar" details. No end time was supplied, so a 1-hour block is used by default.
  calendar: {
    title: 'Betrothal of Rainy & Shinto',
    location: 'St. John Nepumcian Forane Church, Parappur, Thrissur',
    description: 'Betrothal ceremony of Rainy & Shinto. Together with our families, we cordially invite you.',
    durationMinutes: 60
  },

  // "Our Moments" gallery. Leave empty to keep the section hidden.
  // Example: { src: 'assets/gallery/rainy-shinto-01.jpg', alt: 'Rainy and Shinto', width: 1280, height: 855 }
  // Seconds the names stay on the opening video's last frame before the dance video fades in (kept short so it reads as the hero). -1 = never (keep last frame).
  heroVideoDelaySec: 0.5,

  gallery: []
};

document.addEventListener('DOMContentLoaded', () => {

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);

  /* ---------- OPEN INVITATION -> HERO TRANSITION ---------- */
  const body         = document.body;
  const openSection  = document.getElementById('open');
  const openBtn      = document.getElementById('openBtn');
  const openingVideo = document.getElementById('openingVideo');
  const hero         = document.getElementById('hero');
  const heroPoster   = document.getElementById('heroPoster');
  const heroVideo    = document.getElementById('heroVideo');
  const heroScrim    = document.getElementById('heroScrim');

  let opened = false;
  let finished = false;

  // Make sure the last-frame hero still is fully decoded before the video ends, so the hand-off never flickers.
  const heroReady = (heroPoster.decode ? heroPoster.decode() : Promise.resolve()).catch(() => {});

  function finishOpening(){
    if (finished) return;
    finished = true;
    clearTimeout(startGuard);
    clearTimeout(endGuard);
    heroReady.then(() => {
      // The video holds its final frame, which is pixel-identical to the hero still underneath.
      // Fading the overlay therefore reveals the same picture: no flash, jump or zoom.
      try { openingVideo.pause(); } catch(e){}
      openSection.classList.add('opened');
      setTimeout(startHeroVideo, prefersReduced ? 0 : 350);
      setTimeout(() => {
        openSection.style.display = 'none';
        body.classList.remove('locked');
        window.scrollTo(0, 0);
      }, prefersReduced ? 50 : 1000);
    });
  }


  // Hero: the original dance video loops over the identical last-frame still. If it cannot play, the still stays.
  function startHeroVideo(){
    // 1) Names appear on the last frame of the opening video.
    hero.classList.add('show');
    if (prefersReduced || !heroVideo || CONFIG.heroVideoDelaySec < 0) return;
    // 2) After a hold, the original dance video fades in behind the same text (falls back silently if it cannot play).
    setTimeout(() => {
      try { heroVideo.currentTime = 0; } catch(e){}
      const p = heroVideo.play();
      heroVideo.addEventListener('playing', () => { hero.classList.add('vid'); heroVideo.classList.add('on'); }, { once:true });
      if (p && p.catch) p.catch(() => {});
    }, CONFIG.heroVideoDelaySec * 1000);
  }

  let startGuard = null, endGuard = null;

  function armEndGuard(){
    clearTimeout(endGuard);
    const d = isFinite(openingVideo.duration) && openingVideo.duration > 0 ? openingVideo.duration : 8;
    // Safety net: if 'ended' never fires, continue shortly after the clip should have finished.
    endGuard = setTimeout(finishOpening, (d - (openingVideo.currentTime || 0)) * 1000 + 1500);
  }

  // Warm up the dance video during the opening clip so it starts the instant the hero appears.
  function primeHeroVideo(){
    if (!heroVideo || prefersReduced || CONFIG.heroVideoDelaySec < 0) return;
    try {
      heroVideo.muted = true; heroVideo.load();
      const p = heroVideo.play();
      if (p && p.then) p.then(() => { if (!hero.classList.contains('show')) heroVideo.pause(); }).catch(() => {});
    } catch(e){}
  }

  function openInvitation(){
    if (opened) return;
    opened = true;
    openSection.classList.add('revealing');   // fade the button away; nothing else is ever drawn over the video
    startMusic();                              // the tap counts as the user gesture
    primeHeroVideo();

    // Users who prefer reduced motion skip the cinematic clip and land on the hero directly.
    if (prefersReduced){ finishOpening(); return; }

    openingVideo.muted = true;
    openingVideo.currentTime = 0;

    // The video fades in over the identical first-frame poster once it is actually painting frames.
    openingVideo.addEventListener('playing', () => {
      clearTimeout(startGuard);
      openingVideo.classList.add('on');
      armEndGuard();
    }, { once: true });

    // Play once: no loop, finish on the 'ended' event.
    openingVideo.addEventListener('ended', finishOpening, { once: true });
    openingVideo.addEventListener('error', finishOpening, { once: true });

    // Graceful fallback if playback never starts (blocked, slow or unsupported).
    startGuard = setTimeout(finishOpening, 4500);

    const p = openingVideo.play();
    if (p && p.catch) p.catch(() => { setTimeout(finishOpening, 400); });
  }

  openBtn.addEventListener('click', openInvitation);

  /* ---------- SCROLL REVEAL ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting){
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -40px 0px' });
  const observeReveals = (root=document) => root.querySelectorAll('.reveal, .reveal-scale, .moment').forEach(el => io.observe(el));
  observeReveals();

  /* ---------- LIVE COUNTDOWN ---------- */
  const target = new Date(CONFIG.eventDate).getTime();
  const cdDays  = document.getElementById('cd-days');
  const cdHours = document.getElementById('cd-hours');
  const cdMins  = document.getElementById('cd-mins');
  const cdSecs  = document.getElementById('cd-secs');
  const pad = n => String(n).padStart(2, '0');

  function updateCountdown(){
    const diff = Math.max(0, target - Date.now());   // never negative after the event
    const s = Math.floor(diff / 1000);
    cdDays.textContent  = pad(Math.floor(s / 86400));
    cdHours.textContent = pad(Math.floor((s % 86400) / 3600));
    cdMins.textContent  = pad(Math.floor((s % 3600) / 60));
    cdSecs.textContent  = pad(s % 60);
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* ---------- VENUE MAP LINKS ---------- */
  function wireMap(id, url){
    const a = document.getElementById(id);
    if (!a) return;
    if (url && /^https?:\/\//i.test(url)){ a.href = url; a.hidden = false; }
    else { a.hidden = true; }
  }
  wireMap('ceremonyMapLink', CONFIG.ceremonyMapUrl);
  wireMap('receptionMapLink', CONFIG.receptionMapUrl);

  /* ---------- ADD TO CALENDAR (.ics, Asia/Kolkata event expressed in UTC) ---------- */
  const addCalBtn = document.getElementById('addCalBtn');
  function icsStamp(d){ return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); }
  const esc = s => String(s).replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\n/g,'\\n');

  addCalBtn.addEventListener('click', () => {
    const c = CONFIG.calendar;
    const start = new Date(CONFIG.eventDate);            // 11:30 IST = 06:00 UTC
    const end   = new Date(start.getTime() + c.durationMinutes * 60000);
    const ics = [
      'BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Rainy and Shinto//Betrothal Invitation//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH',
      'BEGIN:VEVENT',
      'UID:betrothal-rainy-shinto-20270104@rainy-shinto',
      'DTSTAMP:' + icsStamp(new Date()),
      'DTSTART:' + icsStamp(start),
      'DTEND:' + icsStamp(end),
      'SUMMARY:' + esc(c.title),
      'LOCATION:' + esc(c.location),
      'DESCRIPTION:' + esc(c.description + ' (11:30 AM IST)'),
      'BEGIN:VALARM','TRIGGER:-P1D','ACTION:DISPLAY','DESCRIPTION:Betrothal of Rainy & Shinto tomorrow','END:VALARM',
      'END:VEVENT','END:VCALENDAR'
    ].join('\r\n');

    try {
      const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'Rainy-Shinto-Betrothal.ics';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    } catch (e) {
      // Fallback: Google Calendar template link
      const g = 'https://calendar.google.com/calendar/render?action=TEMPLATE'
        + '&text=' + encodeURIComponent(c.title)
        + '&dates=' + icsStamp(start) + '/' + icsStamp(end)
        + '&location=' + encodeURIComponent(c.location)
        + '&details=' + encodeURIComponent(c.description);
      window.open(g, '_blank', 'noopener');
    }
  });

  /* ---------- OUR MOMENTS (only shown when photos are supplied) ---------- */
  const moments = document.getElementById('moments');
  const album = document.getElementById('momentsAlbum');
  if (moments && album && Array.isArray(CONFIG.gallery) && CONFIG.gallery.length){
    CONFIG.gallery.forEach((g, i) => {
      const fig = document.createElement('figure');
      fig.className = 'moment moment-' + (i % 3 + 1);
      fig.style.setProperty('--i', i);
      const img = document.createElement('img');
      img.src = g.src; if (g.srcset) img.srcset = g.srcset;
      img.alt = g.alt || ''; img.loading = 'lazy'; img.decoding = 'async';
      if (g.width) img.width = g.width; if (g.height) img.height = g.height;
      fig.appendChild(img); album.appendChild(fig);
    });
    moments.hidden = false;
    observeReveals(moments);
  }

  /* ---------- BACKGROUND MUSIC ---------- */
  const bgMusic     = document.getElementById('bgMusic');
  const musicToggle = document.getElementById('musicToggle');
  let musicStarted = false;

  function startMusic(){
    if (musicStarted) return;
    musicStarted = true;
    bgMusic.volume = 0.55;
    const p = bgMusic.play();
    if (p && p.then) p.then(() => musicToggle.classList.add('playing')).catch(() => {});
    musicToggle.classList.add('show');
  }
  musicToggle.addEventListener('click', () => {
    if (bgMusic.paused){
      bgMusic.play().then(() => musicToggle.classList.add('playing')).catch(() => {});
    } else {
      bgMusic.pause();
      musicToggle.classList.remove('playing');
    }
  });
  // Pause music when the tab is hidden, resume if it was playing
  let wasPlaying = false;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden){ wasPlaying = !bgMusic.paused; bgMusic.pause(); }
    else if (wasPlaying){ bgMusic.play().catch(() => {}); }
  });
});
