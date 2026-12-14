(function () {
  'use strict';
  

  /* =====================================================================
     CONFIG: fill these in before publishing.
     The Supabase URL and anon/publishable key are SAFE to put here: they are
     public by design. Security comes from the rules in supabase-setup.sql.
     NEVER put the "service_role" key in this file.
     ===================================================================== */
  const PRIVACY_DEFAULTS = {
    who: 'JE-DI Logistics Services ("we", "us") is the personal information controller for details collected on this website. You can find our contact information at the end of this notice.',
    collect: 'When you send a quote request, we collect your name, phone number or email, pickup and drop-off addresses, preferred date and time, distance, item details, and the price estimate shown to you.\nWhen you use the chat, we collect your name, phone number or email, the messages you write, and our replies.\nWhen you receive a tracking code, we keep a private code linked to your request so you can check its status.\n\nSaved on your own device:\n• An unfinished quote form, kept for up to 7 days or until you send the request.\n• The tracking codes of requests you made, so My Requests works.\n• A random chat number, so you can see our replies when you come back.\n• A temporary anonymous session, created after a human check, so we can accept your messages and requests.\nWe do not use advertising or analytics cookies.',
    why: 'We use your information to prepare and confirm your quote, schedule and carry out your delivery or move, reply to your messages, and keep records of our services. We do not sell your information or use it for advertising.',
    share: 'Only authorized JE-DI staff who sign in to our admin area can see your requests and messages. We share your information with other people only when the law requires it.',
    services: 'Some companies help us run this website. They process information on our behalf.\n\n• Supabase hosts our database, sign-in system and website photos. Our data is stored on servers in Singapore.\n• Google Fonts supplies the website typeface. Your browser contacts Google to load it, so Google may receive your IP address.\n• Cloudflare Turnstile checks that a visitor is a real person before a message or request is sent. Cloudflare may receive your IP address and browser details for this check.\n• jsDelivr delivers a software library the website needs, so it may also receive your IP address.',
    keep: 'We keep information only as long as needed for our services and legal requirements, then we delete or anonymize it.',
    protect: 'Information travels between your device and our website over an encrypted (HTTPS) connection.\nRequests and messages are stored in a database that visitors cannot read. Staff must sign in to see them.\nWe limit how often a form can be submitted to prevent abuse and spam.\n\nNo system is perfectly secure, but we work to keep your information safe and will act quickly if something goes wrong.',
    rights: 'Under the Philippine Data Privacy Act of 2012 (Republic Act 10173) you have the right to:\n\n• be informed about how your information is used;\n• access the information we hold about you;\n• correct information that is wrong or out of date;\n• ask us to delete or block your information;\n• object to how we use it, or withdraw your consent;\n• receive a copy of your information in a usable format; and\n• claim compensation if you were harmed by misuse of your information.\n\nYou may also file a complaint with the National Privacy Commission at privacy.gov.ph.',
    changes: 'We may update this notice from time to time. The date at the top of the page shows when it last changed.',
    contact: 'Contact JE-DI Logistics Services with questions or requests, and we will help.'
  };
  const CONFIG = {
    // Business details, rates and time slots can be edited in Admin > Settings.
    // The values here are only used until the admin saves their own.
    supabaseUrl: 'https://mipundgkoilklqhlbsrg.supabase.co',              // e.g. https://abcdxyz.supabase.co
    supabaseKey: 'sb_publishable_taZ-6PZBqcGdzfBqnWltEw_mkdRsh7g',              // the "anon" / "publishable" key
    turnstileSiteKey: '0x4AAAAAAGuExfJHt_3aH81m',         // Cloudflare Turnstile SITE key (public). Blank = human check off.
    serviceArea: '',              // e.g. 'Rizal & Metro Manila'
    phone: '',
    email: '',
    address: '',
    facebook: '',
    terms: '',
    privacy: 'privacy.html',
    privacySections: { ...PRIVACY_DEFAULTS },
    replyTime: '',                // e.g. '2 hours'
    heroIntro: 'Flexible, local and affordable logistics for businesses and the public, from a single parcel to a full move.',
    ticks: ['Free quotes', 'Local & flexible', 'Negotiable rates'],   // short points under the home page buttons
    slotCapacity: 1,              // bookings allowed per date + time slot (the database enforces it)
    chatOnline: false,            // live chat status shown to visitors; switched in Admin > Settings (starts Offline until you turn it on)
    example: { label: '', low: '', high: '' },   // home page example estimate
    privacyContact: '',
    retention: '',                // e.g. '2 years after your last request'
    slots: ['9:00 AM', '1:00 PM', '4:00 PM'],
    rates: {                      // [base price, per km]; confirm your real rates
      delivery: [150, 25],
      moving:   [2200, 80],
      supplies: [900, 60],
      business: null              // null = custom quote
    },
    stats: [],                    // e.g. [['120+', 'Deliveries completed']]; leave empty to hide
    photos: { hero: null, about: null, gallery: [] }   // managed in Admin > Settings > Website photos
  };

  const SERVICES = [
    { key: 'delivery', name: 'Delivery & Courier',  short: 'Delivery', icon: 'zap',      desc: 'Same-day parcels and documents across town, picked up and handed over with care.' },
    { key: 'moving',   name: 'Moving & Transport',  short: 'Moving',   icon: 'truck',    desc: 'Homes, offices and small shops moved safely with the right truck and crew.' },
    { key: 'supplies', name: 'Supplies Hauling',    short: 'Supplies', icon: 'box',      desc: 'Construction, store and farm supplies hauled in bulk, on your schedule.' },
    { key: 'business', name: 'Business Logistics',  short: 'Business', icon: 'building', desc: 'Recurring routes and restocking runs for local shops, cafés and offices.' }
  ];

  const STATUS = ['Pending', 'Confirmed', 'In Transit', 'Completed', 'Cancelled'];

  const STATUS_CLASS = {
    'Pending':    's-pe',
    'Confirmed':  's-co',
    'In Transit': 's-in',
    'Completed':  's-do',
    'Cancelled':  's-ca'
  };
  const isOpen = b => b.status !== 'Completed' && b.status !== 'Cancelled';

  const ICONS = {
    zap:      'M13 2 3 14h9l-1 8 10-12h-9z',
    truck:    'M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11h2M9 18h6M19 18h2v-5l-3-5h-4M15 18a2 2 0 1 0 4 0a2 2 0 1 0-4 0M5 18a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
    box:      'M21 8l-9-5-9 5v8l9 5 9-5zM3.3 7 12 12l8.7-5M12 22V12',
    building: 'M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18zM10 6h4M10 10h4M10 14h4M10 18h4',
    chat:     'M7.9 20A9 9 0 1 0 4 16.1L2 22z',
    store:    'M3 9l2-6h14l2 6M3 9v12h18V9M3 9h18M9 21v-6h6v6',
    tag:      'M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8zM7.5 7.5h.01',
    clip:     'M9 2h6v4H9zM15 4h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h3M9 12h6M9 16h6',
    cal:      'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
    pin:      'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0zM10 10a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
    check:    'M20 6 9 17l-5-5',
    users:    'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M5 7a4 4 0 1 0 8 0a4 4 0 1 0-8 0M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8',
    folder:   'M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-8l-2-3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2z',
    sliders:  'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6',
    grid:     'M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z',
    arrow:    'M5 12h14M12 5l7 7-7 7',
    globe:    'M12 2a10 10 0 1 0 0 20a10 10 0 0 0 0-20zM2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0-20',
    phone:    'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z',
    mail:     'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM22 6l-10 7L2 6',
    clock:    'M12 2a10 10 0 1 0 0 20a10 10 0 0 0 0-20zM12 6v6l4 2',
    lock:     'M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zM7 11V7a5 5 0 0 1 10 0v4',
    facebook: 'M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z',
    left:     'M15 18l-6-6 6-6',
    right:    'M9 18l6-6-6-6'
  };

  const STORAGE_PREFIX = 'jedi.';
  const CHAT_GREETING = 'Hi! How can we help? Leave your name and phone number so we can reply even if you close this page.';
  const chatGreeting = () => (CONFIG.chatOnline
    ? CHAT_GREETING
    : `Hi! We're offline right now. Leave your message with your name and phone number and we'll reply ${replyPhrase()}.`);

  const $  = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  /* ---- Backend client ---- */
  const sb = (CONFIG.supabaseUrl && CONFIG.supabaseKey && window.supabase)
    ? window.supabase.createClient(CONFIG.supabaseUrl, CONFIG.supabaseKey)
    : null;


  /* ---- Human check: Cloudflare Turnstile + a Supabase "anonymous" session ----
     Chat messages and quote requests are only accepted from a browser that
     passed the check (or from a signed-in admin). Turns on when
     CONFIG.turnstileSiteKey is filled in. The site key is public; the SECRET key
     lives only in Supabase (Authentication > Attack Protection). */
  const HUMAN_FAIL = 'We could not confirm you are a real person. Please refresh the page and try again.';
  let tsLoading = null;
  let tsWidget = null;
  let sessionPending = null;

  function loadTurnstile() {
    if (window.turnstile) return Promise.resolve();
    if (!tsLoading) {
      tsLoading = new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        s.async = true;
        s.onload = resolve;
        s.onerror = () => { tsLoading = null; reject(new Error('Turnstile did not load')); };
        document.head.appendChild(s);
      });
    }
    return tsLoading;
  }

  /* Returns a one-time token, or undefined when the check is switched off. The widget stays
     invisible unless Cloudflare needs the visitor to tick a box. */
  async function getCaptchaToken() {
    if (!CONFIG.turnstileSiteKey) return undefined;
    await loadTurnstile();
    const box = $('#tsBox');
    if (tsWidget !== null) { try { window.turnstile.remove(tsWidget); } catch (e) { /* already gone */ } tsWidget = null; }
    box.innerHTML = '';

    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => finish(reject, new Error('Turnstile timed out')), 60000);
      const finish = (fn, value) => {
        clearTimeout(timer);
        if (tsWidget !== null) { try { window.turnstile.remove(tsWidget); } catch (e) { /* ignore */ } tsWidget = null; }
        fn(value);
      };
      tsWidget = window.turnstile.render(box, {
        sitekey: CONFIG.turnstileSiteKey,
        appearance: 'interaction-only',
        callback: token => finish(resolve, token),
        'error-callback': () => finish(reject, new Error('Turnstile error')),
        'timeout-callback': () => finish(reject, new Error('Turnstile expired'))
      });
    });
  }

  /* Makes sure this browser has a session. true = OK to call the protected functions. */
  async function ensureSession() {
    if (!sb) return false;
    if (!sessionPending) {
      sessionPending = (async () => {
        try {
          const { data } = await sb.auth.getSession();
          let userId = data.session && data.session.user ? data.session.user.id : null;
          if (!userId) {
            const captchaToken = CONFIG.turnstileSiteKey ? await getCaptchaToken() : undefined;
            const { data: signed, error } = await sb.auth.signInAnonymously({ options: { captchaToken } });
            if (error) return false;
            userId = signed && signed.user ? signed.user.id : null;
          }
          if (!userId) return false;
          if (sessionId !== userId) {
            sessionId = userId;
            save('sess', sessionId);
            chat = [];
          }
          return true;
        } catch (e) {
          return false;
        } finally {
          sessionPending = null;
        }
      })();
    }
    return sessionPending;
  }
  /* Calls a database function that needs the human check. */
  async function rpcHuman(name, args) {
    if (!(await ensureSession())) return { data: null, error: { message: HUMAN_FAIL } };
    const callArgs = () => name === 'send_message' ? { ...args, p_session: sessionId } : args;
    let res = await sb.rpc(name, callArgs());
    if (res.error && (res.status === 401 || /jwt|not authenticated/i.test(res.error.message || ''))) {
      await sb.auth.signOut({ scope: 'local' });
      if (await ensureSession()) res = await sb.rpc(name, callArgs());
    }
    return res;
  }
  const NOT_READY = 'The website is not connected to its database yet. Please call or message us directly.';

  /* ---- Dates ---- */
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const pad = n => String(n).padStart(2, '0');
  const toISO = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parseDate = iso => new Date(`${iso}T00:00`);

  const formatDate = (iso, long = false) =>
    parseDate(iso).toLocaleDateString(
      'en-US',
      long ? { weekday: 'short', month: 'short', day: 'numeric' } : { month: 'short', day: 'numeric' }
    );

  const timeAgo = timestamp => {
    const minutes = Math.max(1, Math.round((Date.now() - timestamp) / 60000));
    if (minutes < 60)   return `${minutes} min`;
    if (minutes < 1440) return `${Math.round(minutes / 60)} hrs`;
    return `${Math.round(minutes / 1440)} days`;
  };

  /* ---- Numbers & text ---- */
  const roundTo = (value, step) => Math.round(value / step) * step;
  const peso = n => '₱' + Number(n).toLocaleString('en-PH');

  const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ESCAPES[c]);

  const validContact = v => {
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return true;
    const digits = v.replace(/[\s\-()+]/g, '');
    return /^\d{7,15}$/.test(digits);
  };

  /* Tracking codes: stored as 16 hex chars, shown as XXXX-XXXX-XXXX-XXXX */
  const fmtCode  = c => String(c).toUpperCase().replace(/(.{4})(?=.)/g, '$1-');
  const normCode = s => String(s).toLowerCase().replace(/[^0-9a-f]/g, '');

  /* ---- HTML builders ---- */
  const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[name]}"/></svg>`;
  const findService = key => SERVICES.find(s => s.key === key) || SERVICES[1];

  const statusPill = b =>
    `<select class="stsel ${STATUS_CLASS[b.status]}" data-id="${b.id}" aria-label="Status of request #${b.id}">${
      STATUS.map(st => `<option${st === b.status ? ' selected' : ''}>${st}</option>`).join('')
    }</select>`;

  /* ---- Local storage (only non-sensitive convenience data on the visitor's device) ---- */
  function load(key, fallback) {
    try {
      const value = JSON.parse(localStorage.getItem(STORAGE_PREFIX + key));
      return value == null ? fallback : value;
    } catch (e) {
      return fallback;
    }
  }

  function save(key, value) {
    try {
      localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
    } catch (e) { /* storage unavailable: ignore */ }
  }

  let myCodes   = load('my', []);      // tracking codes of requests made from this device
  let sessionId = load('sess', null);  // private random id for this visitor's chat
  let chatWho   = load('who', null);   // { name, contact } once this visitor has started a chat
  let chat      = [];                  // visitor's chat thread: { w: 'me' | 'team', x: text, t: time }

  /* Admin-only data (loaded from the database after login) */
  let bookings = [];
  let allMsgs  = [];

  const fromRow = r => ({
    id: r.id,
    tracking: r.tracking_code,
    client: r.client,
    contact: r.contact,
    service: r.service,
    date: r.pickup_date,
    time: r.pickup_time,
    from: r.pickup,
    to: r.dropoff,
    km: Number(r.km) || 0,
    details: r.details,
    est: r.est_low != null && r.est_high != null ? [r.est_low, r.est_high] : null,
    status: r.status,
    created: new Date(r.created_at).getTime()
  });

  const unreadMessages = () => allMsgs.filter(m => m.sender === 'customer' && !m.is_read);

  /* ---- Business details saved by the admin (table: site_settings) ---- */
  const TEXT_KEYS = ['serviceArea', 'phone', 'email', 'address', 'facebook', 'replyTime', 'privacyContact', 'retention', 'terms'];
  const STATS_MAX = 4;
  let settingsUpdated = null;

  const toAmount = v => {
    const n = Number(v);
    return v !== '' && v != null && Number.isFinite(n) && n >= 0 && n <= 1000000 ? n : '';
  };
  const safeUrl = v => (/^https?:\/\//i.test(v) ? v : '');

  function applySettings(d) {
    if (!d || typeof d !== 'object') return;
    TEXT_KEYS.forEach(k => { if (typeof d[k] === 'string') CONFIG[k] = d[k].slice(0, 200); });
    CONFIG.privacySections = { ...PRIVACY_DEFAULTS, ...(d.privacySections && typeof d.privacySections === 'object' ? d.privacySections : {}) };
    CONFIG.replyTime = CONFIG.replyTime.replace(/^\s*(we\s+)?(usually\s+)?(repl(y|ies)\s+)?within\s+/i, '');   // sentences add "within" themselves
    CONFIG.facebook = safeUrl(CONFIG.facebook);
    if ('terms' in d) CONFIG.terms = safeUrl(CONFIG.terms);        // blank = no Terms link
    if (Array.isArray(d.stats)) {
      CONFIG.stats = d.stats
        .filter(x => Array.isArray(x) && String(x[0] || '').trim() && String(x[1] || '').trim())
        .map(x => [String(x[0]).trim().slice(0, 20), String(x[1]).trim().slice(0, 40)])
        .slice(0, STATS_MAX);
    }
    if (typeof d.chatOnline === 'boolean') CONFIG.chatOnline = d.chatOnline;
    if (typeof d.heroIntro === 'string' && d.heroIntro.trim()) CONFIG.heroIntro = d.heroIntro.trim().slice(0, 200);
    if (Array.isArray(d.ticks)) {
      CONFIG.ticks = d.ticks.filter(t => typeof t === 'string' && t.trim()).map(t => t.trim().slice(0, 40)).slice(0, 3);
    }
    if ('slotCapacity' in d) { const n = Math.floor(Number(d.slotCapacity)); CONFIG.slotCapacity = n >= 1 && n <= 20 ? n : 1; }

    if (Array.isArray(d.slots)) {
      const slots = d.slots.filter(t => typeof t === 'string' && t.trim()).map(t => t.trim().slice(0, 20)).slice(0, 8);
      if (slots.length) CONFIG.slots = slots;
    }
    if (d.rates && typeof d.rates === 'object') {
      Object.keys(CONFIG.rates).forEach(key => {
        if (!(key in d.rates)) return;
        const r = d.rates[key];
        CONFIG.rates[key] = Array.isArray(r) && toAmount(r[0]) !== '' ? [toAmount(r[0]), toAmount(r[1]) || 0] : null;
      });
    }
    if (d.example && typeof d.example === 'object') {
      CONFIG.example = {
        label: String(d.example.label || '').slice(0, 60),
        low: toAmount(d.example.low),
        high: toAmount(d.example.high)
      };
    }
  }

  /* ---- Website photos (files live in Supabase Storage, bucket "site-photos") ---- */
  const PHOTO_BUCKET = 'site-photos';
  const PHOTO_TYPES = { 'image/jpeg': 'JPG', 'image/png': 'PNG', 'image/webp': 'WebP' };
  const PHOTO_MAX_INPUT = 10 * 1024 * 1024;     // biggest file the admin may pick
  const PHOTO_MAX_SIDE = 1600;                  // pixels on the longest side after resizing
  const PHOTO_MAX_OUTPUT = 2.5 * 1024 * 1024;   // stays under the 3 MB limit of the bucket
  const PHOTO_MAX_PIXELS = 60e6;                // refuse absurdly large pictures
  const GALLERY_MAX = 6;
  const PHOTO_PATH = /^(hero|about|gallery)\/\d{10,14}-[a-z0-9]{6,12}\.jpg$/;

  const PHOTO_SLOTS = [
    { key: 'hero',  label: 'Home page main photo', hint: 'Shown beside the headline, in place of the truck drawing. A wide photo (3:2) works best.' },
    { key: 'about', label: 'About section photo',  hint: 'Shown in the dark "About us" section, in place of the crew drawing. A square-ish photo works best.' }
  ];

  const cleanPhoto = (p, slot) =>
    p && typeof p === 'object' && typeof p.path === 'string' && PHOTO_PATH.test(p.path) && p.path.startsWith(`${slot}/`)
      ? { path: p.path, alt: String(p.alt || '').slice(0, 120) }
      : null;

  const cleanPhotos = d => {
    const src = d && typeof d === 'object' ? d : {};
    return {
      hero: cleanPhoto(src.hero, 'hero'),
      about: cleanPhoto(src.about, 'about'),
      gallery: (Array.isArray(src.gallery) ? src.gallery : []).map(g => cleanPhoto(g, 'gallery')).filter(Boolean).slice(0, GALLERY_MAX)
    };
  };

  const photoUrl = path => `${CONFIG.supabaseUrl.replace(/\/+$/, '')}/storage/v1/object/public/${PHOTO_BUCKET}/${path}`;

  /* Show the chosen photos on the public pages (falls back to the drawings when there is none) */
  function renderPhotos() {
    const heroImg = $('#heroImg');
    if (!heroImg) return;                              // privacy.html has no photos

    [[heroImg, CONFIG.photos.hero], [$('#aboutImg'), CONFIG.photos.about]].forEach(([img, photo]) => {
      const holder = img.parentElement;
      if (photo) {
        img.onerror = () => { img.hidden = true; holder.classList.remove('has-photo'); };   // broken link: show the drawing again
        img.src = photoUrl(photo.path);
        img.alt = photo.alt;
        img.hidden = false;
        holder.classList.add('has-photo');
      } else {
        img.onerror = null;
        img.removeAttribute('src');
        img.alt = '';
        img.hidden = true;
        holder.classList.remove('has-photo');
      }
    });

    const gallery = CONFIG.photos.gallery;
    $('#gallery').hidden = !gallery.length;
    $('#galGrid').innerHTML = gallery.map(g => `
      <figure>
        <img src="${esc(photoUrl(g.path))}" alt="${esc(g.alt)}" loading="lazy">
        ${g.alt ? `<figcaption>${esc(g.alt)}</figcaption>` : ''}
      </figure>`).join('');
    syncGallery();
  }

  /* Gallery carousel: arrows + dots over a scroll-snap strip */
  function galleryState() {
    const track = $('#galGrid'), figs = [...track.children];
    const step = figs.length > 1 ? figs[1].offsetLeft - figs[0].offsetLeft : track.clientWidth;
    const visible = Math.max(1, Math.round(track.clientWidth / (step || 1)));
    const pages = Math.max(1, figs.length - visible + 1);
    const index = step ? Math.min(pages - 1, Math.round(track.scrollLeft / step)) : 0;
    return { track, step, pages, index };
  }

  function syncGallery() {
    if (!$('#galGrid')) return;
    const { track, pages, index } = galleryState();
    $('#galPrev').hidden = $('#galNext').hidden = pages <= 1;
    $('#galDots').innerHTML = pages > 1
      ? Array.from({ length: pages }, (_, i) => `<button type="button" data-i="${i}" class="${i === index ? 'on' : ''}" aria-label="Photo ${i + 1}"></button>`).join('')
      : '';
    track.dataset.sync = '1';
  }

  function initGallery() {
    const track = $('#galGrid');
    if (!track) return;
    const go = i => { const { step, pages } = galleryState(); track.scrollTo({ left: Math.max(0, Math.min(pages - 1, i)) * step }); };
    $('#galPrev').addEventListener('click', () => go(galleryState().index - 1));
    $('#galNext').addEventListener('click', () => go(galleryState().index + 1));
    $('#galDots').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) go(Number(b.dataset.i)); });
    track.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft')  { e.preventDefault(); go(galleryState().index - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); go(galleryState().index + 1); }
    });
    let raf = 0;
    track.addEventListener('scroll', () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const { index } = galleryState();
        document.querySelectorAll('#galDots button').forEach((b, i) => b.classList.toggle('on', i === index));
      });
    }, { passive: true });
    window.addEventListener('resize', syncGallery);
    window.addEventListener('hashchange', () => setTimeout(syncGallery, 50));   // sizes are 0 while the home page is hidden
  }

  async function loadSettings() {
    if (!sb) return false;
    try {
      let res = await sb.from('site_settings').select('data, photos, updated_at').eq('id', 1).maybeSingle();
      if (res.error) res = await sb.from('site_settings').select('data, updated_at').eq('id', 1).maybeSingle();   // patch 3 not installed yet
      const { data, error } = res;
      if (error || !data) return false;
      applySettings(data.data);
      CONFIG.photos = cleanPhotos(data.photos);
      settingsUpdated = Object.keys(data.data || {}).length ? data.updated_at : null;
      return true;
    } catch (e) {
      return false;
    }
  }

  const replyPhrase = () => (CONFIG.replyTime ? `within ${CONFIG.replyTime}` : 'as soon as we can');

  /* "Call us" goes to the phone from Settings; with no phone it falls back to the quote page */
  function renderCallBtn() {
    const a = $('#callBtn'), p = $('#ctaText');
    if (!a) return;
    const digits = String(CONFIG.phone).replace(/[^\d+]/g, '');
    if (digits) {
      a.href = 'tel:' + digits;
      a.textContent = 'Call us';
      if (p) p.textContent = 'Chat with us now or give us a call. We reply fast.';
    } else {
      a.href = '#quote';
      a.textContent = 'Get a Quote';
      if (p) p.textContent = 'Chat with us now or request a quote. We reply fast.';
    }
  }

  function renderBusinessBits() {
    const note = $('#qForm button[type=submit]').nextElementSibling;
    if (note) note.textContent = `We usually reply ${replyPhrase()}.`;
    renderChatStatus();
    renderCallBtn();

    const card = $('.hest');
    const { label, low, high } = CONFIG.example;
    const show = low !== '' && high !== '';
    card.hidden = !show;
    card.parentElement.classList.toggle('noest', !show);
    if (show) {
      $('.big', card).textContent = `${peso(low)} – ${peso(high)}`;
      $('p:last-child', card).textContent = label;
    }
  }

  function refreshSite() {
    if (!CONFIG.slots.includes(quote.time)) quote.time = CONFIG.slots[0];
    renderStaticContent();
    renderBusinessBits();
    renderPhotos();
    renderOptions();
    renderSummary();
  }

  /* privacy.html loads this same script */
  function fillPrivacyPage() {
    const contact = CONFIG.privacyContact || [CONFIG.email, CONFIG.phone].filter(Boolean).join(' / ') || 'the chat on our website';
    const address = CONFIG.address ? 'Address: ' + CONFIG.address + '.' : '';
    const retention = CONFIG.retention ? 'Current retention period: ' + CONFIG.retention + '.' : '';
    Object.entries(CONFIG.privacySections).forEach(([key, value]) => {
      const section = document.getElementById(key);
      if (!section) return;
      const heading = section.querySelector('h2');
      const paragraphs = String(value || '').split(/\n{2,}/).filter(Boolean).map(part => '<p>' + esc(part.trim()).replace(/\n/g, '<br>') + '</p>').join('');
      section.innerHTML = '';
      if (heading) section.appendChild(heading);
      section.insertAdjacentHTML('beforeend', paragraphs);
      const extra = key === 'who' ? address : key === 'keep' ? retention : key === 'contact' ? 'Contact: ' + contact : '';
      if (extra) section.insertAdjacentHTML('beforeend', '<p>' + esc(extra) + '</p>');
    });
    if (settingsUpdated) $('[data-privacy=date]').textContent = 'Last updated: ' + new Date(settingsUpdated).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  }
  /* ---- Footer (used by the home page and by privacy.html) ---- */
  function renderFooter() {
    if (!$('#fServices')) return;
    $$('.foot [data-i]').forEach(el => {
      el.classList.add('ic');
      el.innerHTML = icon(el.dataset.i);
    });

    const base = $('#v-home') ? '' : 'index.html';          // links work from privacy.html too

    $('#fServices').innerHTML = SERVICES
      .map(sv => `<li><a href="${base}#quote" data-svc="${sv.key}">${sv.name}</a></li>`)
      .join('');

    const area = $('#fArea');
    area.hidden = !CONFIG.serviceArea;
    area.innerHTML = CONFIG.serviceArea ? `<span class="ic">${icon('pin')}</span>Serving ${esc(CONFIG.serviceArea)}` : '';

    const phoneDigits = String(CONFIG.phone).replace(/[^\d+]/g, '');
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(CONFIG.email);
    const rows = [
      CONFIG.phone   && ['phone', phoneDigits ? `<a href="tel:${esc(phoneDigits)}">${esc(CONFIG.phone)}</a>` : `<span>${esc(CONFIG.phone)}</span>`],
      CONFIG.email   && ['mail', emailOk ? `<a href="mailto:${esc(CONFIG.email)}">${esc(CONFIG.email)}</a>` : `<span>${esc(CONFIG.email)}</span>`],
      CONFIG.address && ['pin', `<span>${esc(CONFIG.address)}</span>`],
      CONFIG.replyTime && ['clock', `<span>We usually reply within ${esc(CONFIG.replyTime)}</span>`],
      CONFIG.facebook  && ['facebook', `<a href="${esc(CONFIG.facebook)}" target="_blank" rel="noopener">Facebook page</a>`]
    ].filter(Boolean);

    $('#fContact').innerHTML = rows.map(([name, html]) => `<li><span class="ic">${icon(name)}</span>${html}</li>`).join('');
    $('#fContact').hidden = !rows.length;
    $('#fEmpty').hidden = !!rows.length;

    $('#fLinks').innerHTML = [['Privacy Notice', CONFIG.privacy], ['Terms', CONFIG.terms]]
      .filter(([, url]) => url)
      .map(([label, url]) => `<a href="${esc(url)}" target="_blank" rel="noopener">${label}</a>`)
      .join('');
  }

  /* ---- Static content (home page + footer) ---- */
  function renderStaticContent() {
    $$('i[data-i]').forEach(el => {
      el.classList.add('ic');
      el.innerHTML = icon(el.dataset.i);
    });

    $('#heroLead').textContent = CONFIG.heroIntro;
    $('#heroTicks').innerHTML = CONFIG.ticks.map(t => `<li><span class="ic">${icon('check')}</span>${esc(t)}</li>`).join('');
    $('#heroTicks').hidden = !CONFIG.ticks.length;

    $('#eyebrow').textContent = 'Local logistics' + (CONFIG.serviceArea ? ` · ${CONFIG.serviceArea}` : '');

    $('#svcGrid').innerHTML = SERVICES.map(s => `
      <div class="card">
        <div class="ico">${icon(s.icon)}</div>
        <h3>${s.name}</h3>
        <p class="mut">${s.desc}</p>
        <a class="more" href="#quote" data-svc="${s.key}">Learn more ${icon('arrow')}</a>
      </div>`).join('');

    $('#priceGrid').innerHTML = SERVICES.map(s => {
      const rate = CONFIG.rates[s.key];
      const price = rate ? `From ${peso(rate[0])}` : 'Custom quote';
      const note = (rate ? `plus ${peso(rate[1])} per km. ` : 'Priced around your routes. ')
        + 'Negotiable, with the final rate confirmed after we talk.';
      return `
      <div class="card">
        <h3>${s.name}</h3>
        <p class="price">${price}</p>
        <p class="mut small">${note}</p>
      </div>`;
    }).join('');

    $('#stats').innerHTML = CONFIG.stats
      .map(([value, label]) => `<div><b>${esc(value)}</b><span>${esc(label)}</span></div>`)
      .join('');
    $('#stats').hidden = !CONFIG.stats.length;

    renderFooter();
  }

  /* ---- Mobile menu ---- */
  function initMenu() {
    const button = $('#menuBtn');
    button.addEventListener('click', () => {
      const isOpen = $('#nav').classList.toggle('open');
      button.setAttribute('aria-expanded', isOpen);
    });
  }

  /* ---- Modal ---- */
  function openModal(html) {
    $('#nav').classList.remove('open');          // close the phone menu behind the window
    $('#menuBtn').setAttribute('aria-expanded', 'false');
    $('#box').innerHTML = html;
    $('#modal').hidden = false;
    const firstButton = $('#box .btn');
    if (firstButton) firstButton.focus();
  }

  function closeModal() {
    $('#modal').hidden = true;
  }

  function initModal() {
    $('#modal').addEventListener('click', e => {
      if (e.target === e.currentTarget || e.target.closest('[data-close]')) closeModal();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeModal();
    });

    $('#box').addEventListener('submit', e => {
      if (e.target.id === 'trackF') trackByCode(e);
    });

    document.addEventListener('click', e => {
      const btn = e.target.closest('[data-copy]');
      if (!btn) return;
      navigator.clipboard.writeText(btn.dataset.copy)
        .then(() => { btn.textContent = 'Copied'; })
        .catch(() => { btn.textContent = 'Copy it by hand'; });
    });
  }

  /* =====================================================================
     QUOTE PAGE
     ===================================================================== */
  /* Times already full on the chosen date (the database decides; this only greys them out) */
  let takenSlots = new Set();
  let takenFor = null;
  const isTaken = t => takenFor === quote.date && takenSlots.has(String(t).toLowerCase());
  /* A time that has already passed today (uses the visitor's clock; the date picker already blocks past days) */
  function isPast(t) {
    if (!quote.date || quote.date !== toISO(new Date())) return false;
    const m = /^\s*(\d{1,2})(?::(\d{2}))?\s*([AaPp])\.?[Mm]?\.?\s*$/.exec(String(t));
    if (!m) return false;                                   // unusual wording: leave it selectable
    let h = Number(m[1]) % 12;
    if (/p/i.test(m[3])) h += 12;
    const now = new Date();
    return h * 60 + Number(m[2] || 0) <= now.getHours() * 60 + now.getMinutes();
  }
  const isOff = t => isTaken(t) || isPast(t);

  const quote = {
    service: 'moving',
    date: null,
    time: CONFIG.slots[0],
    year: today.getFullYear(),
    month: today.getMonth()
  };

  /* Price estimate: returns [low, high] or null for custom quotes */
  function estimate(serviceKey, km) {
    const rate = CONFIG.rates[serviceKey];
    if (!rate) return null;
    const low = roundTo(rate[0] + rate[1] * km, 50);
    const high = Math.max(roundTo(low * 1.4, 100), low + 50);
    return [low, high];
  }

  function renderOptions() {
    $('#svcOpts').innerHTML = SERVICES.map(s => `
      <button type="button" class="opt" data-k="${s.key}" aria-pressed="${quote.service === s.key}">
        <span class="ic">${icon(s.icon)}</span>${s.name}
      </button>`).join('');

    $('#times').innerHTML = CONFIG.slots.filter(t => !isPast(t)).map(t => {   // times already gone today are hidden, not shown
      const off = isOff(t);
      return `
      <button type="button" class="time" data-t="${esc(t)}" aria-pressed="${quote.time === t}"${off ? ' disabled' : ''}>${esc(t)}${isTaken(t) ? ' · Taken' : ''}</button>`;
    }).join('');
  }

  async function loadTaken() {
    const date = quote.date;
    if (!sb || !date) {
      takenSlots = new Set();
      takenFor = date;
      if (!quote.time || isOff(quote.time)) quote.time = CONFIG.slots.find(t => !isOff(t)) || '';
      renderOptions();
      renderSummary();
      return;
    }
    const { data, error } = await sb.rpc('get_taken_slots', { p_date: date });
    if (quote.date !== date) return;                       // the visitor picked another date meanwhile
    takenSlots = new Set(error || !Array.isArray(data) ? [] : data.map(r => String(r.slot_time || '').toLowerCase()));
    takenFor = date;
    if (!quote.time || isOff(quote.time)) quote.time = CONFIG.slots.find(t => !isOff(t)) || '';
    renderOptions();
    renderSummary();
    saveDraft();
  }

  function renderCalendar() {
    const { year, month } = quote;
    const first = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const todayISO = toISO(today);
    let html = '';

    $('#calT').textContent = first.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    $('#calPrev').disabled = year === today.getFullYear() && month === today.getMonth();

    for (let i = 0; i < first.getDay(); i++) html += '<span></span>';

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const iso = toISO(date);
      const isPast = date < today;
      const classes = ['day', isPast && 'past', iso === todayISO && 'now', iso === quote.date && 'sel']
        .filter(Boolean).join(' ');
      html += `<button type="button" class="${classes}" data-d="${iso}"${isPast ? ' disabled' : ''}>${day}</button>`;
    }

    $('#calG').innerHTML = html;
  }

  function renderSummary() {
    const km = parseFloat($('#km').value) || 0;
    const est = estimate(quote.service, km);
    const pickup = $('#from').value.trim() || 'Pickup';
    const dropoff = $('#to').value.trim() || 'Drop-off';

    $('#sSvc').textContent = findService(quote.service).short;
    $('#sDate').textContent = quote.date ? `${formatDate(quote.date, true)}${quote.time ? ' · ' + quote.time : ''}` : 'Choose a date';
    $('#sRoute').textContent = `${pickup} → ${dropoff}`;
    $('#sKm').textContent = km ? `${km} km` : 'Not set';
    $('#sEst').textContent = est ? `${peso(est[0])} – ${peso(est[1])}` : 'Custom quote';

    $('#sNote').textContent = !est
      ? 'We’ll price your routes and reply with a quote.'
      : km
        ? 'Final rate confirmed after we talk.'
        : 'Add the distance for a closer estimate.';

    const allTaken = quote.date && CONFIG.slots.length && CONFIG.slots.every(isOff);
    $('#dateLbl').textContent = !quote.date
      ? 'Choose a date'
      : allTaken
        ? (CONFIG.slots.every(isPast) ? 'Today’s pickup times are over. Please choose another date.' : 'No times left on this day. Please choose another date.')
        : parseDate(quote.date).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
  }

  const refreshQuote = () => {
    renderOptions();
    renderSummary();
  };

  /* ---- Auto-save of the unfinished form (on this device only) ---- */
  const DRAFT_FIELDS = ['from', 'to', 'km', 'details', 'name', 'qContact'];
  const DRAFT_MAX_AGE = 7 * 864e5;   // 7 days

  function clearDraft() {
    try { localStorage.removeItem(STORAGE_PREFIX + 'draft'); } catch (e) { /* ignore */ }
  }

  function saveDraft() {
    const fields = {};
    DRAFT_FIELDS.forEach(id => { fields[id] = $(`#${id}`).value; });
    const empty = DRAFT_FIELDS.every(id => !fields[id].trim()) && !quote.date;
    if (empty) { clearDraft(); return; }
    save('draft', { t: Date.now(), fields, service: quote.service, date: quote.date, time: quote.time });
  }

  function restoreDraft() {
    const d = load('draft', null);
    if (!d || !d.fields || Date.now() - d.t > DRAFT_MAX_AGE) { clearDraft(); return false; }

    DRAFT_FIELDS.forEach(id => {
      if (typeof d.fields[id] === 'string') $(`#${id}`).value = d.fields[id].slice(0, 2000);
    });
    if (SERVICES.some(sv => sv.key === d.service)) quote.service = d.service;
    if (CONFIG.slots.includes(d.time)) quote.time = d.time;
    if (/^\d{4}-\d{2}-\d{2}$/.test(d.date || '') && parseDate(d.date) >= today) {
      quote.date = d.date;
      const dt = parseDate(d.date);
      quote.year = dt.getFullYear();
      quote.month = dt.getMonth();
    }
    return true;
  }

  /* ---- Submit ---- */
  async function submitQuote(e) {
    e.preventDefault();

    const form = e.currentTarget;
    const error = $('#qErr');
    const submitBtn = $('button[type=submit]', form);
    const name = $('#name').value.trim();
    const contact = $('#qContact').value.trim();
    const from = $('#from').value.trim();
    const to = $('#to').value.trim();

    if (!from || !to)  { error.textContent = 'Enter the pickup and drop-off addresses.'; return; }
    if (!quote.date)   { error.textContent = 'Choose a date for pickup.'; return; }
    if (!quote.time)   { error.textContent = 'Choose an available pickup time.'; return; }
    if (!name)         { error.textContent = 'Enter your name.'; return; }
    if (!validContact(contact)) { error.textContent = 'Enter a valid phone number or email so we can reply.'; return; }
    if (!$('#consent').checked) { error.textContent = 'Please tick the box to agree to the privacy notice.'; return; }
    if (!sb) { error.textContent = NOT_READY; return; }
    error.textContent = '';

    const km = parseFloat($('#km').value) || 0;
    const est = estimate(quote.service, km);

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending…';

    const { data, error: rpcError } = await rpcHuman('submit_booking', {
      p_client: name,
      p_contact: contact,
      p_service: quote.service,
      p_date: quote.date,
      p_time: quote.time,
      p_pickup: from,
      p_dropoff: to,
      p_km: km,
      p_details: $('#details').value.trim(),
      p_est_low: est ? est[0] : null,
      p_est_high: est ? est[1] : null,
      p_hp: $('#hp').value
    });

    submitBtn.disabled = false;
    submitBtn.textContent = 'Send Request';

    if (rpcError || !data || !data[0]) {
      if (rpcError && /taken|full/i.test(rpcError.message || '')) loadTaken();
      error.textContent = (rpcError && rpcError.message && rpcError.message.length < 140)
        ? rpcError.message
        : 'Sorry, we could not send your request. Please try again or contact us directly.';
      return;
    }

    const record = {
      id: data[0].out_id,
      tracking: data[0].out_code,
      service: quote.service,
      date: quote.date,
      time: quote.time
    };

    myCodes.push(record.tracking);
    save('my', myCodes);
    showConfirmation(record);

    clearDraft();
    $('#draftNote').hidden = true;
    form.reset();
    quote.date = null;
    renderCalendar();
    renderSummary();
  }

  function showConfirmation(record) {
    openModal(`
      <div class="chk">${icon('check')}</div>
      <h3>Request sent!</h3>
      <p class="mut">Thanks! We received your ${findService(record.service).short} request for ${formatDate(record.date, true)} at ${esc(record.time)}. We’ll message you a confirmed quote ${esc(replyPhrase())}.</p>
      <p class="chip">Request ID &nbsp; <strong>#${record.id}</strong></p>
      <p class="chip">Tracking code &nbsp; <strong>${fmtCode(record.tracking)}</strong> <button class="link" type="button" data-copy="${fmtCode(record.tracking)}">Copy</button></p>
      <p class="mut small"><strong>Save this tracking code.</strong> It lets you check your request from any device under “My Requests”.</p>
      <div class="row">
        <a class="btn" href="#home" data-close>Back to Home</a>
        <button class="btn o" type="button" data-close>Close</button>
      </div>`);
  }

  /* ---- "My requests" modal (looked up by private tracking code, never by ID) ---- */
  async function showMyRequests() {
    let rows = [];
    let failed = false;

    if (myCodes.length && sb) {
      const { data, error } = await sb.rpc('track_bookings', { p_codes: myCodes.slice(-20) });
      if (error) failed = true; else rows = data || [];
    }

    const list = failed
      ? '<p class="mut">Could not load your requests. Please try again.</p>'
      : rows.length
        ? rows.map(b => `
          <article class="req">
            <div class="req-top">
              <strong>Request #${b.id}</strong>
              <span class="pill2 ${STATUS_CLASS[b.status]}">${esc(b.status)}</span>
            </div>
            <p class="mut small">${findService(b.service).name} · ${formatDate(b.pickup_date, true)} at ${esc(b.pickup_time)}</p>
            ${b.tracking_code ? `
            <div class="req-code">
              <span><span class="lbl">Tracking code</span><code>${fmtCode(b.tracking_code)}</code></span>
              <button class="link small" type="button" data-copy="${fmtCode(b.tracking_code)}">Copy</button>
            </div>` : ''}
          </article>`).join('')
        : '<p class="mut">No requests from this device yet.</p>';

    openModal(`
      <h3>My requests</h3>
      <div class="mylist">${list}</div>
      <p class="small">Request made on another device? Enter its tracking code:</p>
      <form id="trackF" class="reply">
        <input id="trackIn" placeholder="XXXX-XXXX-XXXX-XXXX" aria-label="Tracking code" autocomplete="off" maxlength="30">
        <button class="btn o s" type="submit">Find</button>
      </form>
      <p class="err" id="trackErr" role="alert"></p>
      <button class="btn o" type="button" data-close>Close</button>`);
  }

  async function trackByCode(e) {
    e.preventDefault();
    const err = $('#trackErr');
    const code = normCode($('#trackIn').value);

    if (code.length !== 16) { err.textContent = 'Enter the full 16-character tracking code.'; return; }
    if (!sb) { err.textContent = NOT_READY; return; }

    const { data, error } = await sb.rpc('track_bookings', { p_codes: [code] });
    if (error) { err.textContent = 'Could not look that up. Please try again.'; return; }
    if (!data || !data.length) { err.textContent = 'No request found with that code. Please check it and try again.'; return; }

    if (!myCodes.includes(code)) {
      myCodes.push(code);
      save('my', myCodes);
    }
    showMyRequests();
  }

  function initQuote() {
    $('#svcOpts').addEventListener('click', e => {
      const button = e.target.closest('.opt');
      if (!button) return;
      quote.service = button.dataset.k;
      refreshQuote();
      saveDraft();
    });

    $('#times').addEventListener('click', e => {
      const button = e.target.closest('.time');
      if (!button) return;
      quote.time = button.dataset.t;
      refreshQuote();
      saveDraft();
    });

    $('#calG').addEventListener('click', e => {
      const button = e.target.closest('.day');
      if (!button || button.disabled) return;
      quote.date = button.dataset.d;
      renderCalendar();
      renderSummary();
      saveDraft();
      loadTaken();
    });

    $('#calPrev').addEventListener('click', () => {
      quote.month--;
      if (quote.month < 0) { quote.month = 11; quote.year--; }
      renderCalendar();
    });

    $('#calNext').addEventListener('click', () => {
      quote.month++;
      if (quote.month > 11) { quote.month = 0; quote.year++; }
      renderCalendar();
    });

    ['from', 'to', 'km'].forEach(id => $(`#${id}`).addEventListener('input', renderSummary));

    // "Learn more" links on the home page pre-select a service
    document.addEventListener('click', e => {
      const link = e.target.closest('[data-svc]');
      if (!link) return;
      quote.service = link.dataset.svc;
      refreshQuote();
    });

    $('#qForm').addEventListener('input', saveDraft);

    $('#clearDraft').addEventListener('click', () => {
      $('#qForm').reset();
      quote.date = null;
      clearDraft();
      $('#draftNote').hidden = true;
      renderCalendar();
      refreshQuote();
    });

    $('#qForm').addEventListener('submit', submitQuote);
    $('#myBtn').addEventListener('click', showMyRequests);
  }

  /* =====================================================================
     LIVE CHAT (visitor side): messages go to the database; replies from the
     admin panel appear here.
     ===================================================================== */
  function renderChatLog() {
    const log = $('#log');
    const bubbles = chat
      .map(m => `<div class="b${m.w === 'me' ? ' me' : ''}">${esc(m.x)}</div>`)
      .join('');

    log.innerHTML = `<div class="b">${esc(chatGreeting())}</div>${bubbles}`;
    log.scrollTop = 1e6;
  }

  /* Online / Offline label in the chat header and the dot on the chat button */
  function renderChatStatus() {
    const online = CONFIG.chatOnline;
    const status = $('#chatStatus');
    status.classList.toggle('off', !online);
    $('span', status).textContent = online ? 'Online' : 'Offline';
    $('#pillDot').classList.toggle('off', !online);
    $('#pillDot').title = online ? 'Online' : 'Offline';
    renderChatLog();
  }

  let threadFetchPending = false;
  async function fetchThread() {
    if (threadFetchPending) return;
    if (!sb || !(await ensureSession()) || !sessionId) return;
    threadFetchPending = true;
    try {
      const { data, error } = await sb.rpc('get_thread', { p_session: sessionId });
      if (error || !data) return;
      const next = data.map(m => ({
        w: m.sender === 'customer' ? 'me' : 'team',
        x: m.body,
        t: new Date(m.created_at).getTime()
      }));
      if (next.length === chat.length && next.every((m, i) => m.w === chat[i].w && m.x === chat[i].x && m.t === chat[i].t)) return;
      chat = next;
      renderChatLog();
    } finally {
      threadFetchPending = false;
    }
  }
  async function sendChatMessage(e) {
    e.preventDefault();

    const input = $('#chatIn');
    const text = input.value.trim();
    if (!text) return;

    const err = $('#chatErr');
    err.hidden = true;
    let who = chatWho;
    if (!who) {
      const name = $('#chatName').value.trim();
      const contact = $('#chatContact').value.trim();
      if (!name) { err.textContent = 'Please enter your name.'; err.hidden = false; $('#chatName').focus(); return; }
      if (!validContact(contact)) { err.textContent = 'Enter a valid phone number or email so we can reply.'; err.hidden = false; $('#chatContact').focus(); return; }
      who = { name: name.slice(0, 60), contact: contact.slice(0, 120) };
    }

    if (!sb) {
      chat.push({ w: 'team', x: NOT_READY, t: Date.now() });
      renderChatLog();
      return;
    }

    if (!(await ensureSession())) {
      err.textContent = HUMAN_FAIL;
      err.hidden = false;
      return;
    }

    chat.push({ w: 'me', x: text, t: Date.now() });
    input.value = '';
    renderChatLog();

    const { error } = await rpcHuman('send_message', { p_session: sessionId, p_body: text, p_name: who.name, p_contact: who.contact });
    if (error) {
      chat.pop();                                      // take the unsent bubble back and let them retry
      input.value = text;
      err.textContent = /name|phone|email/i.test(error.message || '')
        ? error.message
        : 'Your message could not be sent. Please try again in a moment.';
      err.hidden = false;
      renderChatLog();
      return;
    }
    if (!chatWho) { chatWho = who; save('who', who); }
    renderChatWho();
  }

  /* Name + contact fields show only until the visitor's first message has gone through */
  function renderChatWho() {
    $('#chatWho').hidden = !!chatWho;
    if (chatWho) { $('#chatErr').hidden = true; }
  }

  /* The chat lives in the quote sidebar on the quote page, and floats elsewhere */
  function placeChat() {
    const onQuotePage = document.body.dataset.view === 'quote';
    const floating = $('#chatFloat');

    (onQuotePage ? $('#chatSlot') : floating).appendChild($('#chat'));
    if (onQuotePage) floating.hidden = true;
  }

  function toggleChat(open) {
    const floating = $('#chatFloat');
    floating.hidden = open === undefined ? !floating.hidden : !open;
    if (!floating.hidden) {
      $('#chatIn').focus();
      fetchThread();
    }
  }

  const chatVisible = () => document.body.dataset.view === 'quote' || !$('#chatFloat').hidden;

  function initChat() {
    $('#chatF').addEventListener('submit', sendChatMessage);
    renderChatWho();
    $('#pill').addEventListener('click', () => toggleChat());
    $('#chatX').addEventListener('click', () => toggleChat(false));
    $('#chatNow').addEventListener('click', () => toggleChat(true));

    // Pick up admin replies while the chat is open, and refresh immediately on return.
    setInterval(() => {
      if (document.visibilityState === 'visible' && chatVisible()) fetchThread();
    }, 3000);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && chatVisible()) fetchThread();
    });
    window.addEventListener('focus', () => { if (chatVisible()) fetchThread(); });
  }

  /* =====================================================================
     ADMIN (real login via Supabase Auth; data protected by database rules)
     ===================================================================== */
  const admin = {
    tab: 'dashboard',
    filter: 'All',
    search: '',
    thread: null,          // the conversation open in Messages
    stickBottom: false,
    focusReply: false,
    ok: false
  };

  async function verifyAdmin() {
    const { data, error } = await sb.rpc('is_admin');
    return !error && data === true;
  }

  /* "Admin Dashboard" link in the website menu: only for a signed-in admin.
     This is a convenience only. The real protection is the database login rules. */
  let isAdminUser = false;

  function updateAdminLink() {
    const link = $('#adminLink');
    if (link) link.hidden = !(isAdminUser && document.body.dataset.view !== 'admin');
  }

  async function detectAdmin() {
    if (!sb) return;
    try {
      const { data } = await sb.auth.getSession();
      isAdminUser = !!data.session && await verifyAdmin();
    } catch (e) {
      isAdminUser = false;
    }
    updateAdminLink();
  }

  function watchSignOut() {
    if (!sb) return;
    sb.auth.onAuthStateChange(event => {
      if (event !== 'SIGNED_OUT') return;
      isAdminUser = false;
      updateAdminLink();
      if (admin.ok) {
        admin.ok = false;
        bookings = [];
        allMsgs = [];
        renderAdmin();
      }
    });
  }

  async function loadAdminData() {
    const [b, m] = await Promise.all([
      sb.from('bookings').select('*').order('id', { ascending: false }).limit(2000),
      sb.from('messages').select('*').order('created_at', { ascending: true }).limit(2000)
    ]);
    if (b.error || m.error) return false;
    bookings = b.data.map(fromRow);
    allMsgs = m.data;
    return true;
  }

  async function refreshAdminMessages() {
    const { data, error } = await sb.from('messages')
      .select('*').order('created_at', { ascending: true }).limit(2000);
    if (error || !data) return false;
    const changed = data.length !== allMsgs.length || data.some((m, i) => {
      const old = allMsgs[i];
      return !old || m.id !== old.id || m.body !== old.body || m.sender !== old.sender || m.is_read !== old.is_read;
    });
    allMsgs = data;
    return changed;
  }

  async function enterAdmin() {
    if (!sb) {
      $('#pinErr').textContent = 'Not connected to the database yet. Add your Supabase details in script.js.';
      renderAdmin();
      return;
    }
    if (!admin.ok) {
      const { data } = await sb.auth.getSession();
      if (data.session && await verifyAdmin() && await loadAdminData()) admin.ok = true;
    }
    renderAdmin();
  }

  /* ---- Export ---- */
  const csvCell = v => {
    let s = String(v ?? '');
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;          // block spreadsheet formula injection
    return `"${s.replace(/"/g, '""')}"`;
  };

  function download(filename, text, type) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([text], { type }));
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  function exportCsv(list = bookings) {
    const header = ['ID', 'Client', 'Contact', 'Service', 'Date', 'Time', 'Pickup', 'Drop-off', 'Distance km', 'Estimate', 'Status', 'Details'];

    const rows = list
      .slice()
      .sort((a, b) => a.id - b.id)
      .map(b => [
        b.id, b.client, b.contact, findService(b.service).name, b.date, b.time,
        b.from, b.to, b.km, b.est ? `${b.est[0]}-${b.est[1]}` : '', b.status, b.details
      ]);

    const csv = [header, ...rows].map(row => row.map(csvCell).join(',')).join('\n');
    download(`jedi-bookings-${toISO(today)}.csv`, csv, 'text/csv');
  }

  function recordsFilteredBookings() {
    const from = $('#recordFrom').value;
    const to = $('#recordTo').value;
    return bookings.filter(b => (!from || b.date >= from) && (!to || b.date <= to));
  }

  function renderRecordsSummary() {
    const target = $('#recordCounts');
    if (!target) return;
    const list = recordsFilteredBookings();
    const from = $('#recordFrom').value;
    const to = $('#recordTo').value;
    $('#recordCount').textContent =
      list.length + ' of ' + bookings.length + ' bookings match' +
      (from || to ? ' the selected pickup-date range.' : '.');
    const groups = [
      ['By service', SERVICES.map(s => [s.name, list.filter(b => b.service === s.key).length])],
      ['By status', STATUS.map(status => [status, list.filter(b => b.status === status).length])]
    ];
    target.innerHTML = groups.map(group =>
      '<section class="card"><h3>' + group[0] + '</h3>' +
      group[1].map(row => '<p class="split"><span>' + esc(row[0]) +
        '</span><strong>' + row[1] + '</strong></p>').join('') +
      '</section>'
    ).join('');
  }

  function exportRecordsCsv() {
    exportCsv(recordsFilteredBookings());
  }
  function exportBackup() {
    const json = JSON.stringify({ bookings, messages: allMsgs }, null, 2);
    download(`jedi-backup-${toISO(today)}.json`, json, 'application/json');
  }

  /* ---- Shared HTML pieces ---- */
  const simpleHead = title => `<div class="ah"><h1>${title}</h1></div>`;

  const pageHead = (title, subtitle) => `
    <div class="ah">
      <div>
        <h1>${title}</h1>
        <p class="mut small">${subtitle}</p>
      </div>
      <div class="row">
        <input id="q" type="search" placeholder="Search bookings, clients" aria-label="Search" value="${esc(admin.search)}">
      </div>
    </div>`;

  const tableHtml = (headers, rowsHtml) => `
    <div class="tw">
      <table>
        <thead><tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr></thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>`;

  /* On phones each row becomes a card, so every cell needs its column name */
  function labelCells() {
    $$('#main table').forEach(table => {
      const names = $$('th', table).map(th => th.textContent);
      $$('tbody tr', table).forEach(tr => [...tr.cells].forEach((td, i) => { td.dataset.label = names[i]; }));
    });
  }

  /* ---- Bookings table ---- */
  function filteredBookings() {
    const query = admin.search.toLowerCase();

    return bookings
      .filter(b => {
        const matchesStatus = admin.filter === 'All' || b.status === admin.filter;
        const haystack = `${b.client} ${findService(b.service).name} ${b.id} ${b.contact}`.toLowerCase();
        return matchesStatus && (!query || haystack.includes(query));
      })
      .sort((a, b) => b.id - a.id);
  }

  function renderBookingsTable() {
    const list = filteredBookings();

    $('#cnt').textContent = `Click a client name to see full details · ${list.length} of ${bookings.length} records`;

    $('#tbl').innerHTML = list.length
      ? tableHtml(
          ['ID', 'Client', 'Service', 'Date', 'Status'],
          list.map(b => `
            <tr>
              <td>#${b.id}</td>
              <td><button class="link" data-b="${b.id}">${esc(b.client)}</button></td>
              <td>${findService(b.service).name}</td>
              <td>${formatDate(b.date)}</td>
              <td>${statusPill(b)}</td>
            </tr>`).join('')
        )
      : '<p class="empty">No bookings match. New requests from the website appear here.</p>';
    labelCells();
  }

  function bookingsCard() {
    const filters = ['All', ...STATUS]
      .map(s => `<button class="fc${admin.filter === s ? ' on' : ''}" data-f="${s}">${s}</button>`)
      .join('');

    return `
      <section class="card">
        <div class="split">
          <div>
            <h3>Bookings</h3>
            <p class="mut small" id="cnt"></p>
          </div>
          <button class="btn o s" data-a="csv">Export CSV</button>
        </div>
        <p class="lbl flbl">Filter by status</p>
        <div class="chips">${filters}</div>
        <div id="tbl"></div>
      </section>`;
  }

  function showBooking(id) {
    const b = bookings.find(x => x.id === id);
    if (!b) return;

    const row = (label, value) => `<dt>${label}</dt><dd>${value || '<span class="mut">Not provided</span>'}</dd>`;

    openModal(`
      <h3>Request #${b.id}</h3>
      <dl class="detail">
        ${row('Client', esc(b.client))}
        ${row('Contact', esc(b.contact))}
        ${row('Service', findService(b.service).name)}
        ${row('When', `${formatDate(b.date, true)} · ${esc(b.time)}`)}
        ${row('Pickup', esc(b.from))}
        ${row('Drop-off', esc(b.to))}
        ${row('Distance', b.km ? `${b.km} km` : '')}
        ${row('Estimate', b.est ? `${peso(b.est[0])} – ${peso(b.est[1])}` : 'Custom quote')}
        ${row('Details', esc(b.details))}
        ${row('Received', new Date(b.created).toLocaleString('en-US'))}
        ${row('Status', esc(b.status))}
      </dl>
      <button class="btn o" type="button" data-close>Close</button>`);
  }

  /* ---- Admin views ---- */
  const VIEWS = {
    dashboard() {
      const DAY = 864e5;
      const todayISO = toISO(today);

      const newRequests = bookings.filter(b => Date.now() - b.created < DAY).length;
      const pending = bookings.filter(b => b.status === 'Pending').length;
      const scheduledToday = bookings.filter(b => b.date === todayISO && isOpen(b));
      const inTransit = scheduledToday.filter(b => b.status === 'In Transit').length;
      const unread = unreadMessages();
      const oldest = unread.length ? `Oldest ${timeAgo(Date.parse(unread[0].created_at))} ago` : 'All caught up';

      const stats = [
        ['New requests',    newRequests,           'In the last 24 hours',    'clip'],
        ['Scheduled today', scheduledToday.length, `${inTransit} in transit`, 'cal'],
        ['Unread messages', unread.length,         oldest,                    'chat'],
        ['Pending quotes',  pending,               'Awaiting reply',          'tag']
      ];

      const statCards = stats.map(([label, value, note, iconName]) => `
        <div class="card stat">
          <p class="lbl">${label}</p>
          <span class="ic">${icon(iconName)}</span>
          <b>${value}</b>
          <p class="mut small">${note}</p>
        </div>`).join('');

      const dateLabel = today.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

      return pageHead('Dashboard', dateLabel) + `<div class="statg">${statCards}</div>` + bookingsCard();
    },

    bookings() {
      return pageHead('Bookings', 'Choose a new status from the dropdown in each row.') + bookingsCard();
    },

    clients() {
      const byClient = {};

      bookings.forEach(b => {
        const key = `${b.client}|${b.contact}`;
        const c = byClient[key] = byClient[key] || { name: b.client, count: 0, last: b, contact: b.contact };
        c.count++;
        if (b.id > c.last.id) c.last = b;
      });

      const rows = Object.values(byClient)
        .sort((a, b) => a.name.localeCompare(b.name))
        .map(c => `
          <tr>
            <td>${esc(c.name)}</td>
            <td>${esc(c.contact || 'Not provided')}</td>
            <td>${c.count}</td>
            <td>${findService(c.last.service).name}</td>
          </tr>`).join('');

      const body = rows
        ? tableHtml(['Client', 'Contact', 'Requests', 'Last service'], rows)
        : '<p class="empty">No clients yet.</p>';

      return `${simpleHead('Clients')}<section class="card">${body}</section>`;
    },

    schedule() {
      const upcoming = bookings
        .filter(isOpen)
        .sort((a, b) => a.date.localeCompare(b.date));

      const rows = upcoming.map(b => `
        <tr>
          <td>${formatDate(b.date, true)}</td>
          <td>${esc(b.time)}</td>
          <td>${esc(b.client)}</td>
          <td>${findService(b.service).name}</td>
          <td>${esc(b.from ? `${b.from} → ${b.to}` : '')}</td>
          <td>${statusPill(b)}</td>
        </tr>`).join('');

      const body = upcoming.length
        ? tableHtml(['Date', 'Time', 'Client', 'Service', 'Route', 'Status'], rows)
        : '<p class="empty">Nothing scheduled.</p>';

      return `${simpleHead('Schedule')}<section class="card">${body}</section>`;
    },

    messages() {
      const threads = {};
      allMsgs.forEach(m => (threads[m.session_id] = threads[m.session_id] || []).push(m));
      const last = sid => threads[sid][threads[sid].length - 1];
      const ids = Object.keys(threads).sort((a, b) => Date.parse(last(b).created_at) - Date.parse(last(a).created_at));
      if (admin.thread && !threads[admin.thread]) admin.thread = null;

      if (!ids.length) return `${simpleHead('Messages')}<section class="card"><p class="empty">No messages yet.</p></section>`;

      const today = new Date().toDateString();
      const yesterday = new Date(Date.now() - 86400000).toDateString();
      const clock = iso => new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
      const shortTime = iso => (new Date(iso).toDateString() === today
        ? clock(iso)
        : new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
      const dayLabel = iso => {
        const day = new Date(iso).toDateString();
        if (day === today) return 'Today';
        if (day === yesterday) return 'Yesterday';
        return new Date(iso).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
      };
      const who = sid => threads[sid].find(m => m.customer_name) || {};
      const label = sid => who(sid).customer_name || `Visitor ${sid.slice(0, 6)}`;
      const contactLink = c => !c ? '' : /@/.test(c)
        ? `<a href="mailto:${esc(c)}">${esc(c)}</a>`
        : `<a href="tel:${esc(c.replace(/[^\d+]/g, ''))}">${esc(c)}</a>`;
      const hue = sid => [...sid.slice(0, 6)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 0);
      const avatar = sid => `<span class="av" style="--h:${hue(sid)}">${who(sid).customer_name ? esc([...who(sid).customer_name][0].toUpperCase()) : icon('users')}</span>`;

      const list = ids.map(sid => {
        const msgs = threads[sid];
        const lm = last(sid);
        const unread = msgs.filter(m => m.sender === 'customer' && !m.is_read).length;
        return `
          <button type="button" class="conv${sid === admin.thread ? ' on' : ''}${unread ? ' unread' : ''}" data-thread="${esc(sid)}">
            ${avatar(sid)}
            <span class="cmain">
              <span class="crow"><b class="cname">${esc(label(sid))}</b><span class="ctime">${esc(shortTime(lm.created_at))}</span></span>
              <span class="crow"><span class="cprev">${lm.sender === 'admin' ? 'You: ' : ''}${esc(lm.body)}</span>${unread ? `<span class="cbadge">${unread}</span>` : ''}</span>
            </span>
          </button>`;
      }).join('');

      let chat;
      if (admin.thread) {
        const sid = admin.thread;
        const msgs = threads[sid];
        let prevDay = '';
        const bubbles = msgs.map(m => {
          const day = new Date(m.created_at).toDateString();
          const sep = day !== prevDay ? `<div class="dsep"><span>${esc(dayLabel(m.created_at))}</span></div>` : '';
          prevDay = day;
          return `${sep}
            <div class="bub ${m.sender === 'admin' ? 'out' : 'in'}">
              <p>${esc(m.body)}</p>
              <span class="bt">${esc(clock(m.created_at))}</span>
            </div>`;
        }).join('');

        chat = `
          <div class="chead">
            <button type="button" class="cback" data-thread="" aria-label="Back to conversations">←</button>
            ${avatar(sid)}
            <div><b>${esc(label(sid))}</b><p class="small mut">${who(sid).customer_contact ? `${contactLink(who(sid).customer_contact)} · ` : ''}${msgs.length} message${msgs.length === 1 ? '' : 's'}</p></div>
          </div>
          <div class="cscroll" id="chatScroll" data-sid="${esc(sid)}">${bubbles}</div>
          <form class="reply" data-session="${esc(sid)}">
            <input name="body" id="replyIn" maxlength="1000" placeholder="Write a reply" aria-label="Reply" autocomplete="off">
            <button class="btn s" type="submit">Send</button>
          </form>`;
      } else {
        chat = `<div class="cempty"><p><b>Select a conversation</b></p><p class="small mut">Choose a customer on the left to read and reply.</p></div>`;
      }

      return `${simpleHead('Messages')}
        <div class="inbox${admin.thread ? ' has-thread' : ''}">
          <aside class="clist" aria-label="Conversations">${list}</aside>
          <section class="cchat">${chat}</section>
        </div>`;
    },

    records() {
      return simpleHead('Records') +
        '<section class="card">' +
          '<h3>Filter records by pickup date</h3>' +
          '<p class="mut">Choose a start date, end date, or both. Leave both blank to include all bookings.</p>' +
          '<div class="two">' +
            '<label>From<input type="date" id="recordFrom"></label>' +
            '<label>To<input type="date" id="recordTo"></label>' +
          '</div>' +
          '<p class="mut small" id="recordCount"></p>' +
          '<div class="grid3" id="recordCounts"></div>' +
          '<div class="row" style="margin-top:18px">' +
            '<button class="btn" data-a="records-csv">Export filtered CSV</button>' +
            '<button class="btn o" data-a="json">Download full backup (JSON)</button>' +
          '</div>' +
        '</section>';
    },
    settings() {
      const field = (name, label, value, hint = '', type = 'text') => `
        <label>${label}
          <input name="${name}" type="${type}" value="${esc(value)}" placeholder="${esc(hint)}" maxlength="200"${type === 'number' ? ' min="0" step="any"' : ''}>
        </label>`;

      const rateRows = SERVICES.map(s => {
        const r = CONFIG.rates[s.key] || ['', ''];
        return `
          <p class="setname">${s.name}</p>
          <div class="two">
            ${field(`base_${s.key}`, 'Starting price (₱)', r[0], 'Blank = custom quote', 'number')}
            ${field(`km_${s.key}`, 'Price per km (₱)', r[1], '0', 'number')}
          </div>`;
      }).join('');

      const tickRows = Array.from({ length: 3 }, (_, i) => field(`tick_${i}`, `Point ${i + 1}`, CONFIG.ticks[i] || '', 'e.g. Free quotes')).join('');
      const statRows = Array.from({ length: STATS_MAX }, (_, i) => {
        const [value, label] = CONFIG.stats[i] || ['', ''];
        return `
          <div class="two">
            ${field(`statv_${i}`, `Number ${i + 1}`, value, 'e.g. 120+')}
            ${field(`statl_${i}`, `Label ${i + 1}`, label, 'e.g. Deliveries completed')}
          </div>`;
      }).join('');

      return `${simpleHead('Settings')}
        <form id="setF">
          <section class="card">
            <h3>Business details</h3>
            <p class="mut small">Shown on the website. Anything left blank is hidden.</p>
            <div class="two">
              ${field('phone', 'Phone', CONFIG.phone, '09XX XXX XXXX')}
              ${field('email', 'Email', CONFIG.email, 'name@email.com', 'email')}
            </div>
            ${field('address', 'Address', CONFIG.address, 'Street, barangay, city')}
            <div class="two">
              ${field('serviceArea', 'Areas you serve', CONFIG.serviceArea, 'e.g. your city and nearby towns')}
              ${field('facebook', 'Facebook page link', CONFIG.facebook, 'https://www.facebook.com/yourpage', 'url')}
            </div>
            ${field('terms', 'Terms and conditions link (optional)', CONFIG.terms, 'https://... Blank = no Terms link', 'url')}
            ${field('privacyContact', 'Privacy contact (optional)', CONFIG.privacyContact, 'Blank = uses your email and phone')}
            ${field('retention', 'How long you keep customer records (optional)', CONFIG.retention, 'e.g. 2 years after your last request')}
          </section>

          <section class="card">
            <h3>About us numbers</h3>
            <p class="mut small">Optional highlights shown in the "About us" section, such as "120+ Deliveries completed". Only use real figures. Leave a row blank to hide it. If all rows are blank, the section is hidden.</p>
            ${statRows}
          </section>

          <section class="card">
            <h3>Prices</h3>
            <p class="mut small">Please check these before publishing. They set the estimates customers see.</p>
            ${rateRows}
          </section>

          <section class="card">
            <h3>Live chat</h3>
            <label class="switch">
              <input name="chatOnline" type="checkbox"${CONFIG.chatOnline ? ' checked' : ''}>
              <span class="track" aria-hidden="true"></span>
              <span><strong>Show as online</strong><br><span class="mut small">When off, visitors see "Offline" and are asked to leave their name and phone number. They can still send messages.</span></span>
            </label>
          </section>

          <section class="card">
            <h3>Home page text</h3>
            ${field('heroIntro', 'Intro under the main headline', CONFIG.heroIntro, 'One or two short sentences')}
            <p class="setname">Short points under the buttons (up to 3, leave blank to hide)</p>
            ${tickRows}
          </section>

          <section class="card">
            <h3>Schedule and replies</h3>
            ${field('slots', 'Pickup times (separate with commas)', CONFIG.slots.join(', '), '9:00 AM, 1:00 PM')}
            ${field('slotCapacity', 'Bookings allowed per time slot', CONFIG.slotCapacity, '1 = once a time is booked, nobody else can pick it', 'number')}
            ${field('replyTime', 'How fast do you reply?', CONFIG.replyTime, 'e.g. 2 hours')}
            <p class="setname">Example estimate on the home page</p>
            ${field('exLabel', 'Description', CONFIG.example.label, 'e.g. Moving · 3 rooms')}
            <div class="two">
              ${field('exLow', 'From (₱)', CONFIG.example.low, 'Blank = hide the card', 'number')}
              ${field('exHigh', 'To (₱)', CONFIG.example.high, '', 'number')}
            </div>
          </section>

          <section class="card">
            <h3>Privacy notice text</h3>
            <p class="mut small">Edit the text under each heading. Use a blank line to separate paragraphs. Contact details, address, and retention time use the fields above. Reset restores the original wording.</p>
            <label>Who we are<textarea name="privacy_who" rows="3" maxlength="1200"></textarea></label>
            <label>What we collect<textarea name="privacy_collect" rows="6" maxlength="1200"></textarea></label>
            <label>Why we use it<textarea name="privacy_why" rows="4" maxlength="1200"></textarea></label>
            <label>Who can see it<textarea name="privacy_share" rows="3" maxlength="1200"></textarea></label>
            <label>Services we use<textarea name="privacy_services" rows="6" maxlength="1200"></textarea></label>
            <label>How long we keep it<textarea name="privacy_keep" rows="3" maxlength="1200"></textarea></label>
            <label>How we protect it<textarea name="privacy_protect" rows="5" maxlength="1200"></textarea></label>
            <label>Your rights<textarea name="privacy_rights" rows="7" maxlength="1200"></textarea></label>
            <label>Changes to this notice<textarea name="privacy_changes" rows="3" maxlength="1200"></textarea></label>
            <label>Questions or requests<textarea name="privacy_contact" rows="3" maxlength="1200"></textarea></label>
            <button class="btn o s" type="button" data-a="reset-privacy">Reset privacy text to defaults</button>
          </section>

          <div class="row">
            <button class="btn" type="submit">Save changes</button>
            <span class="small" id="setMsg" role="status"></span>
          </div>
        </form>

        <section class="card" id="photoCard">${photoCardHtml()}</section>

        <section class="card">
          <h3>Account</h3>
          <div class="row" style="margin-top:14px">
            <button class="btn d" type="button" data-a="out">Sign out</button>
          </div>
        </section>`;
    }
  };

  /* =====================================================================
     ADMIN: WEBSITE PHOTOS (Settings > Website photos)
     Files are stored in Supabase Storage. The list of which photo goes where
     is stored in site_settings.photos. Only a signed-in admin can change either.
     ===================================================================== */
  let phMsg = { text: '', kind: '' };
  let phBusy = false;
  let phTarget = null;                       // { slot, path } chosen before the file picker opens

  const setPhMsg = (text, kind = '') => {
    phMsg = { text, kind };
    const el = $('#phMsg');
    if (el) { el.textContent = text; el.className = `small ${kind}`; }
  };

  function photoItemHtml(slot, photo, label, hint) {
    const path = photo ? photo.path : '';
    const alt = photo ? photo.alt : '';
    return `
      <div class="ph-item">
        <div class="ph-thumb">${photo
          ? `<img src="${esc(photoUrl(path))}" alt="${esc(alt)}">`
          : '<span class="mut small">No photo yet</span>'}</div>
        <div class="ph-info">
          ${label ? `<p class="setname">${label}</p>` : ''}
          ${hint ? `<p class="mut small">${hint}</p>` : ''}
          ${photo ? `
          <form class="phform" data-slot="${slot}" data-path="${esc(path)}">
            <label>Description
              <input name="alt" maxlength="120" value="${esc(alt)}" placeholder="What does this photo show?">
            </label>
            <button class="btn o s" type="submit">Save description</button>
          </form>` : ''}
          <div class="row">
            <button type="button" class="btn s" data-ph-pick="${slot}"${photo ? ` data-path="${esc(path)}"` : ''}${phBusy ? ' disabled' : ''}>${photo ? 'Replace photo' : 'Upload photo'}</button>
            ${photo ? `<button type="button" class="btn o s rm" data-ph-remove="${slot}" data-path="${esc(path)}"${phBusy ? ' disabled' : ''}>Remove</button>` : ''}
          </div>
        </div>
      </div>`;
  }

  function photoCardHtml() {
    const { gallery } = CONFIG.photos;
    const slots = PHOTO_SLOTS.map(s => photoItemHtml(s.key, CONFIG.photos[s.key], s.label, s.hint)).join('');
    const galleryItems = gallery.map(g => photoItemHtml('gallery', g, '', '')).join('');
    const canAdd = gallery.length < GALLERY_MAX;

    return `
      <h3>Website photos</h3>
      <p class="mut small">Photo changes are saved straight away. You do not need to press "Save changes" for them. Use JPG, PNG or WebP files up to 10 MB. Photos are resized automatically and hidden location data is removed.</p>
      ${slots}
      <p class="setname">Gallery (the "Our work" section)</p>
      <p class="mut small">Up to ${GALLERY_MAX} photos. The section only appears on the website when it has at least one photo. ${gallery.length} of ${GALLERY_MAX} used.</p>
      ${galleryItems}
      ${canAdd ? `<div class="row ph-add"><button type="button" class="btn o s" data-ph-pick="gallery"${phBusy ? ' disabled' : ''}>Add a gallery photo</button></div>` : ''}
      <p class="${phMsg.kind ? `small ${phMsg.kind}` : 'small'}" id="phMsg" role="status">${esc(phMsg.text)}</p>`;
  }

  function renderPhotoCard() {
    const card = $('#photoCard');
    if (card) card.innerHTML = photoCardHtml();      // only this card, so unsaved business details are not lost
  }

  const randomId = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), b => (b % 36).toString(36)).join('');

  /* Check the file, then resize it and save it as a clean JPEG (this also strips GPS/camera data) */
  async function prepareImage(file) {
    if (!PHOTO_TYPES[file.type]) throw new Error('Please choose a JPG, PNG or WebP photo.');
    if (file.size > PHOTO_MAX_INPUT) throw new Error('That photo is bigger than 10 MB. Please choose a smaller one.');

    // Look at the real contents, because a file name or type can be faked
    const head = new Uint8Array(await file.slice(0, 12).arrayBuffer());
    const ascii = (a, b) => String.fromCharCode(...head.slice(a, b));
    const looksReal =
      (head[0] === 0xFF && head[1] === 0xD8 && head[2] === 0xFF) ||                                  // JPG
      (head[0] === 0x89 && ascii(1, 4) === 'PNG') ||                                                  // PNG
      (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP');                                            // WebP
    if (!looksReal) throw new Error('That file is not a real JPG, PNG or WebP picture.');

    let bitmap;
    try {
      bitmap = await createImageBitmap(file);
    } catch (e) {
      throw new Error('That picture could not be opened. It may be damaged. Please try another one.');
    }
    if (bitmap.width * bitmap.height > PHOTO_MAX_PIXELS) {
      bitmap.close();
      throw new Error('That picture is extremely large. Please choose a smaller one.');
    }

    let scale = Math.min(1, PHOTO_MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    for (let attempt = 0; attempt < 4; attempt++) {
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#fff';                                   // transparent PNGs get a white background
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.85 - attempt * 0.1));
      if (blob && blob.size <= PHOTO_MAX_OUTPUT) { bitmap.close(); return blob; }
      scale *= 0.75;
    }
    bitmap.close();
    throw new Error('Could not make that photo small enough. Please choose a different one.');
  }

  async function fetchPhotos() {
    const { data, error } = await sb.from('site_settings').select('photos').eq('id', 1).maybeSingle();
    if (error || !data) throw new Error('Photo storage is not set up yet. Run supabase-patch-3.sql in Supabase, then reload this page.');
    return cleanPhotos(data.photos);
  }

  async function savePhotos(next) {
    const { data, error } = await sb.from('site_settings').update({ photos: next }).eq('id', 1).select('id');
    if (error || !data || !data.length) throw new Error('Could not save the photo list. Please sign in again and retry.');
  }

  const removeFile = path => sb.storage.from(PHOTO_BUCKET).remove([path]).catch(() => {});   // tidy-up only

  async function runPhotoTask(task) {
    if (phBusy) return;
    phBusy = true;
    renderPhotoCard();
    try {
      await task();
    } catch (e) {
      setPhMsg(e.message || 'Something went wrong. Please try again.', 'err');
    } finally {
      phBusy = false;
      renderPhotoCard();
    }
  }

  function uploadPhoto(file, slot, oldPath) {
    return runPhotoTask(async () => {
      setPhMsg('Preparing your photo…');
      const blob = await prepareImage(file);

      setPhMsg('Uploading…');
      const path = `${slot}/${Date.now()}-${randomId()}.jpg`;
      const up = await sb.storage.from(PHOTO_BUCKET).upload(path, blob, { contentType: 'image/jpeg', cacheControl: '31536000', upsert: false });
      if (up.error) throw new Error('The upload was refused. Check that supabase-patch-3.sql was run and that you are signed in.');

      let saved = false;
      try {
        const photos = await fetchPhotos();
        if (slot === 'gallery') {
          const i = oldPath ? photos.gallery.findIndex(g => g.path === oldPath) : -1;
          if (i >= 0) photos.gallery[i] = { path, alt: photos.gallery[i].alt };
          else if (photos.gallery.length >= GALLERY_MAX) throw new Error(`The gallery is full (${GALLERY_MAX} photos). Remove one first.`);
          else photos.gallery.push({ path, alt: '' });
        } else {
          photos[slot] = { path, alt: photos[slot] ? photos[slot].alt : '' };
        }
        await savePhotos(photos);
        saved = true;
        CONFIG.photos = photos;
      } finally {
        if (!saved) removeFile(path);                    // do not leave an unused file behind
      }

      if (oldPath) removeFile(oldPath);                  // the replaced photo is no longer needed
      renderPhotos();
      setPhMsg('Photo saved. The website now shows it.', 'ok');
    });
  }

  function removePhoto(slot, path) {
    if (!confirm('Remove this photo from the website?')) return;
    return runPhotoTask(async () => {
      setPhMsg('Removing…');
      const photos = await fetchPhotos();
      if (slot === 'gallery') photos.gallery = photos.gallery.filter(g => g.path !== path);
      else if (photos[slot] && photos[slot].path === path) photos[slot] = null;
      await savePhotos(photos);
      CONFIG.photos = photos;
      removeFile(path);
      renderPhotos();
      setPhMsg('Photo removed.', 'ok');
    });
  }

  function savePhotoText(slot, path, alt) {
    return runPhotoTask(async () => {
      setPhMsg('Saving…');
      const photos = await fetchPhotos();
      const item = slot === 'gallery' ? photos.gallery.find(g => g.path === path) : photos[slot];
      if (!item || item.path !== path) throw new Error('That photo has changed. Please reload the page.');
      item.alt = alt.trim().slice(0, 120);
      await savePhotos(photos);
      CONFIG.photos = photos;
      renderPhotos();
      setPhMsg('Description saved.', 'ok');
    });
  }

  function initPhotos() {
    $('#main').addEventListener('click', e => {
      const pick = e.target.closest('[data-ph-pick]');
      if (pick && !phBusy) {
        phTarget = { slot: pick.dataset.phPick, path: pick.dataset.path || null };
        $('#phFile').click();
        return;
      }
      const remove = e.target.closest('[data-ph-remove]');
      if (remove && !phBusy) removePhoto(remove.dataset.phRemove, remove.dataset.path);
    });

    $('#phFile').addEventListener('change', e => {
      const file = e.target.files[0];
      e.target.value = '';                                 // so choosing the same file again still works
      if (file && phTarget) uploadPhoto(file, phTarget.slot, phTarget.path);
    });

    $('#main').addEventListener('submit', e => {
      const form = e.target.closest('form.phform');
      if (!form) return;
      e.preventDefault();
      savePhotoText(form.dataset.slot, form.dataset.path, form.elements.alt.value);
    });
  }

  async function saveSettings(form) {
    const val = name => form.elements[name].value.trim();
    const msg = $('#setMsg');
    const button = $('button[type=submit]', form);
    const fail = text => { msg.className = 'small err'; msg.textContent = text; };

    const data = {};
    TEXT_KEYS.forEach(k => { data[k] = val(k); });
    data.privacySections = Object.fromEntries(Object.keys(PRIVACY_DEFAULTS).map(k => [k, form.elements['privacy_' + k].value.trim()]));
    if (Object.values(data.privacySections).reduce((sum, value) => sum + value.length, 0) > 8000) { fail('Keep the combined privacy notice text under 8,000 characters.'); return; }
    data.slots = val('slots').split(',').map(t => t.trim()).filter(Boolean);
    data.rates = {};
    SERVICES.forEach(s => {
      const base = toAmount(val(`base_${s.key}`));
      data.rates[s.key] = base === '' ? null : [base, toAmount(val(`km_${s.key}`)) || 0];
    });
    data.example = { label: val('exLabel'), low: toAmount(val('exLow')), high: toAmount(val('exHigh')) };
    data.chatOnline = form.elements.chatOnline.checked;
    data.slotCapacity = Number(val('slotCapacity') || 1);
    data.heroIntro = val('heroIntro');
    data.ticks = [0, 1, 2].map(i => val(`tick_${i}`)).filter(Boolean);
    data.stats = Array.from({ length: STATS_MAX }, (_, i) => [val(`statv_${i}`), val(`statl_${i}`)])
      .filter(([v, l]) => v || l);

    if (!form.checkValidity())  { form.reportValidity(); return; }
    if (data.facebook && !safeUrl(data.facebook)) { fail('The Facebook link must start with https://'); return; }
    if (data.terms && !safeUrl(data.terms)) { fail('The Terms link must start with https://'); return; }
    if (data.stats.some(([v, l]) => !v || !l)) { fail('Each "About us" number needs both a number and a label, or leave the row blank.'); return; }
    if (data.stats.some(([v, l]) => v.length > 20 || l.length > 40)) { fail('Keep "About us" numbers under 20 characters and labels under 40.'); return; }
    if (!data.slots.length)     { fail('Add at least one pickup time.'); return; }
    if (data.ticks.some(t => t.length > 40)) { fail('Keep each short point under 40 characters.'); return; }
    if (!Number.isInteger(data.slotCapacity) || data.slotCapacity < 1 || data.slotCapacity > 20) { fail('Bookings per time slot must be a whole number from 1 to 20.'); return; }
    if (data.slots.length > 8 || data.slots.some(t => t.length > 20)) { fail('Use up to 8 pickup times, each 20 characters or fewer.'); return; }

    button.disabled = true;
    msg.className = 'small';
    msg.textContent = 'Saving…';

    let result;
    try {
      result = await sb.from('site_settings')
        .update({ data, updated_at: new Date().toISOString() }).eq('id', 1).select();
    } catch (error) {
      fail(`Save failed: ${error && error.message ? error.message : 'The database request could not be completed.'}`);
      button.disabled = false;
      return;
    }

    button.disabled = false;
    const { data: rows, error } = result;
    if (error) {
      fail(`Save failed: ${error.message || 'The database rejected the update.'}`);
      return;
    }
    if (!rows || !rows.length) {
      fail('No settings row was updated. Confirm the settings SQL patch was run and you are signed in as an admin.');
      return;
    }
    applySettings(data);
    refreshSite();
    msg.textContent = 'Saved. The website now shows these details.';
  }

  /* ---- Render ---- */
  function renderAdmin() {
    $('#login').hidden = admin.ok;
    $('#shell').hidden = !admin.ok;
    if (!admin.ok) return;

    const before = $('#chatScroll');
    const reply = $('#replyIn');
    const replyState = reply ? {
      sid: admin.thread,
      value: reply.value,
      focused: document.activeElement === reply,
      start: reply.selectionStart,
      end: reply.selectionEnd
    } : null;
    const keep = before ? {
      sid: before.dataset.sid,
      top: before.scrollTop,
      atBottom: before.scrollHeight - before.scrollTop - before.clientHeight < 40
    } : null;

    $('#main').innerHTML = VIEWS[admin.tab]();
    if (admin.tab === 'settings') populatePrivacyFields();
    if ($('#tbl')) renderBookingsTable();
    if ($('#recordCounts')) renderRecordsSummary();
    labelCells();

    const scroller = $('#chatScroll');
    if (scroller) {
      const stay = keep && keep.sid === scroller.dataset.sid && !keep.atBottom && !admin.stickBottom;
      scroller.scrollTop = stay ? keep.top : scroller.scrollHeight;
      admin.stickBottom = false;
    }
    const nextReply = $('#replyIn');
    if (nextReply && replyState && replyState.sid === admin.thread) {
      nextReply.value = replyState.value;
      if (replyState.focused || admin.focusReply) {
        nextReply.focus();
        if (replyState.start !== null && replyState.end !== null) nextReply.setSelectionRange(replyState.start, replyState.end);
      }
    } else if (admin.focusReply && nextReply) {
      nextReply.focus();
    }
    admin.focusReply = false;

    $$('#side [data-s]').forEach(b => b.classList.toggle('act', b.dataset.s === admin.tab));

    const unreadCount = unreadMessages().length;
    $('#badge').textContent = unreadCount;
    $('#badge').hidden = !unreadCount;
    $('#menuBadge').textContent = unreadCount;
    $('#menuBadge').hidden = !unreadCount;
  }

  /* ---- Actions ---- */
  async function changeStatus(select) {
    const id = Number(select.dataset.id);
    const booking = bookings.find(b => b.id === id);
    if (!booking) return;

    const previous = booking.status;
    const next = select.value;
    select.blur();                       // lets the auto-refresh run again

    if (!confirm(`Change request #${id} (${booking.client}) from ${previous} to ${next}?`)) {
      select.value = previous;
      return;
    }

    booking.status = next;
    renderAdmin();

    const { error } = await sb.from('bookings').update({ status: next }).eq('id', id);
    if (error) {
      booking.status = previous;
      renderAdmin();
      alert(/slot|full/i.test(error.message || '') ? error.message : 'Could not update the status. Please sign in again and retry.');
    }
  }

  async function markThreadRead(sid) {
    const unread = allMsgs.filter(m => m.session_id === sid && m.sender === 'customer' && !m.is_read);
    if (!unread.length) return;
    unread.forEach(m => { m.is_read = true; });
    renderAdmin();
    await sb.from('messages').update({ is_read: true }).eq('session_id', sid).eq('sender', 'customer').eq('is_read', false);
  }

  function openThread(sid) {
    admin.thread = sid || null;
    admin.stickBottom = true;
    renderAdmin();
    if (sid) markThreadRead(sid);
  }

  async function signOut() {
    await sb.auth.signOut();
    admin.thread = null;
    admin.ok = false;
    isAdminUser = false;
    updateAdminLink();
    setDrawer(false);
    bookings = [];
    allMsgs = [];
    renderAdmin();
  }

  function populatePrivacyFields() {
    Object.entries(CONFIG.privacySections).forEach(([key, value]) => {
      const field = document.querySelector('[name="privacy_' + key + '"]');
      if (field) field.value = value;
    });
  }

  function resetPrivacyFields() {
    Object.entries(PRIVACY_DEFAULTS).forEach(([key, value]) => {
      const field = document.querySelector('[name="privacy_' + key + '"]');
      if (field) field.value = value;
    });
  }
  function handleAction(action) {
    if (action === 'reset-privacy') resetPrivacyFields();
    else if (action === 'csv')       exportCsv();
    else if (action === 'records-csv') exportRecordsCsv();
    else if (action === 'json') exportBackup();
    else if (action === 'out')  signOut();
  }

  /* ---- Phone / tablet: title bar + slide-in sidebar ---- */
  function setDrawer(open) {
    $('#shell').classList.toggle('drawer-open', open);
    $('#admMenu').setAttribute('aria-expanded', open);
  }

  function initDrawer() {
    $('#shell').insertAdjacentHTML('afterbegin', `
      <header class="abar">
        <button type="button" id="admMenu" aria-label="Open admin menu" aria-expanded="false" aria-controls="side">
          <span aria-hidden="true">☰</span><span class="badge" id="menuBadge" hidden></span>
        </button>
        <strong>JE-DI Logistics Admin</strong>
      </header>
      <div class="shade" id="shade"></div>`);

    $('#admMenu').addEventListener('click', () => setDrawer(true));
    $('#shade').addEventListener('click', () => setDrawer(false));
    $('#side').addEventListener('click', e => { if (e.target.closest('[data-s]')) setDrawer(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setDrawer(false); });
    window.addEventListener('hashchange', () => setDrawer(false));
  }

  /* ---- Events ---- */
  function initAdmin() {
    initDrawer();
    initPhotos();

    $('#loginF').addEventListener('submit', async e => {
      e.preventDefault();
      const err = $('#pinErr');
      const btn = $('button[type=submit]', e.currentTarget);

      if (!sb) { err.textContent = 'Not connected to the database yet.'; return; }

      btn.disabled = true;
      err.textContent = '';

      let captchaToken;
      try {
        captchaToken = await getCaptchaToken();
      } catch (ex) {
        err.textContent = HUMAN_FAIL;
        btn.disabled = false;
        return;
      }

      const { error } = await sb.auth.signInWithPassword({
        email: $('#aemail').value.trim(),
        password: $('#apass').value,
        options: { captchaToken }
      });

      if (error) {
        err.textContent = /captcha/i.test(error.message || '') ? HUMAN_FAIL : 'Incorrect email or password.';
      } else if (!(await verifyAdmin())) {
        await sb.auth.signOut();
        err.textContent = 'This account does not have admin access.';
      } else if (!(await loadAdminData())) {
        err.textContent = 'Signed in, but the data could not be loaded.';
      } else {
        admin.ok = true;
        isAdminUser = true;
        $('#apass').value = '';
        renderAdmin();
        updateAdminLink();
      }

      btn.disabled = false;
    });

    $('#side').addEventListener('click', e => {
      const button = e.target.closest('[data-s]');
      if (!button) return;
      admin.tab = button.dataset.s;
      renderAdmin();
      if (admin.tab === 'messages' && admin.thread) markThreadRead(admin.thread);
    });

    $('#main').addEventListener('input', e => {
      if (e.target.id === 'q') {
        admin.search = e.target.value;
        if ($('#tbl')) renderBookingsTable();
      } else if (e.target.id === 'recordFrom' || e.target.id === 'recordTo') {
        renderRecordsSummary();
      }
    });

    $('#main').addEventListener('click', e => {
      const target = e.target.closest('[data-f],[data-a],[data-b],[data-thread]');
      if (!target) return;

      if (target.dataset.thread !== undefined) {
        openThread(target.dataset.thread);
      } else if (target.dataset.f) {
        admin.filter = target.dataset.f;
        renderAdmin();
      } else if (target.dataset.b) {
        showBooking(Number(target.dataset.b));
      } else {
        handleAction(target.dataset.a);
      }
    });

    $('#main').addEventListener('change', e => {
      if (e.target.matches('select[data-id]')) changeStatus(e.target);
    });

    $('#main').addEventListener('submit', async e => {
      if (e.target.id === 'setF') {
        e.preventDefault();
        saveSettings(e.target);
        return;
      }
      const form = e.target.closest('form.reply');
      if (!form) return;
      e.preventDefault();

      const input = form.elements.body;
      const body = input.value.trim();
      if (!body) return;

      const { data, error } = await sb.from('messages')
        .insert({ session_id: form.dataset.session, sender: 'admin', body, is_read: true })
        .select()
        .single();

      if (error) { alert('Could not send the reply. Please sign in again and retry.'); return; }
      allMsgs.push(data);
      input.value = '';
      admin.stickBottom = true;
      admin.focusReply = true;
      renderAdmin();
    });

    // Refresh bookings and site data periodically, without disturbing active edits.
    setInterval(async () => {
      if (!admin.ok || document.body.dataset.view !== 'admin' || document.visibilityState !== 'visible') return;
      if (admin.tab === 'settings') return;
      if (document.activeElement && document.activeElement.matches('input, textarea, select')) return;
      if (await loadAdminData() && admin.tab !== 'settings') {
        if (admin.tab === 'messages' && admin.thread) markThreadRead(admin.thread);
        renderAdmin();
      }
    }, 20000);
    // Check messages more often; re-render only when the message data changed.
    setInterval(async () => {
      if (!admin.ok || document.body.dataset.view !== 'admin' || document.visibilityState !== 'visible' || admin.tab === 'settings') return;
      if (await refreshAdminMessages()) {
        if (admin.tab === 'messages' && admin.thread) markThreadRead(admin.thread);
        renderAdmin();
      }
    }, 3000);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && admin.ok && document.body.dataset.view === 'admin') loadAdminData().then(ok => {
        if (ok && admin.tab !== 'settings') { renderAdmin(); }
      });
    });
    window.addEventListener('focus', () => {
      if (admin.ok && document.body.dataset.view === 'admin') loadAdminData().then(ok => {
        if (ok && admin.tab !== 'settings') { renderAdmin(); }
      });
    });
  }

  /* =====================================================================
     ROUTING
     ===================================================================== */
  function route() {
    const hash = location.hash.slice(1);
    const view = hash === 'quote' || hash === 'admin' ? hash : 'home';

    document.body.dataset.view = view;
    ['home', 'quote', 'admin'].forEach(name => { $(`#v-${name}`).hidden = name !== view; });

    $('#nav').classList.remove('open');
    $('#menuBtn').setAttribute('aria-expanded', 'false');
    updateAdminLink();

    placeChat();
    renderChatLog();
    if (view === 'quote') fetchThread();
    if (view === 'admin') { renderAdmin(); enterAdmin(); }

    // On the home page, "#section" links scroll to that section
    const section = view === 'home' && hash && document.getElementById(hash);
    if (section) section.scrollIntoView();
    else window.scrollTo(0, 0);
  }

  function init() {
    if (!$('#v-home')) {                       // privacy.html
      renderFooter();
      loadSettings().then(() => { fillPrivacyPage(); renderFooter(); });
      return;
    }
    renderStaticContent();
    initGallery();
    initMenu();
    initModal();
    initQuote();
    initChat();
    initAdmin();

    window.addEventListener('hashchange', route);

    if (restoreDraft()) $('#draftNote').hidden = false;

    renderOptions();
    renderCalendar();
    renderSummary();
    if (quote.date) loadTaken();                       // a restored draft may point at a full day
    renderBusinessBits();
    route();
    fetchThread();
    detectAdmin();
    watchSignOut();
    loadSettings().then(ok => {
      if (!ok) return;
      refreshSite();
      if (admin.ok) renderAdmin();
    });

    /* Keep the Online/Offline label and business details current without a page reload */
    let lastSync = Date.now();
    const resync = async () => {
      if (document.hidden || Date.now() - lastSync < 15000) return;
      if (location.hash === '#admin') return;            // never redraw over the admin's unsaved edits
      lastSync = Date.now();
      if (await loadSettings()) refreshSite();
    };
    document.addEventListener('visibilitychange', resync);
    window.addEventListener('focus', resync);
    setInterval(resync, 60000);
    $('#chatNow').addEventListener('click', () => { lastSync = 0; resync(); });
  }

  init();
})();
