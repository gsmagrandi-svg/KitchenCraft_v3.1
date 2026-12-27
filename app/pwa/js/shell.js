(function () {
  'use strict';

  var LANG_TO_THEME = { fr: 'morning', ar: 'bois', en: 'just-peachy' };
  var FLAG_LABELS = { fr: 'Français', ar: 'العربية', en: 'English' };
  var SOUND_FILES = {
    prep: './assets/sounds/prep.mp3',
    oven: './assets/sounds/oven.mp3',
    done: './assets/sounds/done.mp3'
  };
  var CURRENCIES = [
    { code: 'EUR', symbol: '€', fr: 'Euro', ar: 'يورو', en: 'Euro' },
    { code: 'USD', symbol: '$', fr: 'Dollar US', ar: 'دولار أمريكي', en: 'US Dollar' },
    { code: 'DZD', symbol: 'DA', fr: 'Dinar algérien', ar: 'دينار جزائري', en: 'Algerian Dinar' },
    { code: 'TND', symbol: 'DT', fr: 'Dinar tunisien', ar: 'دينار تونسي', en: 'Tunisian Dinar' },
    { code: 'MAD', symbol: 'DH', fr: 'Dirham marocain', ar: 'درهم مغربي', en: 'Moroccan Dirham' },
    { code: 'GBP', symbol: '£', fr: 'Livre sterling', ar: 'جنيه إسترليني', en: 'British Pound' },
    { code: 'CHF', symbol: 'CHF', fr: 'Franc suisse', ar: 'فرنك سويسري', en: 'Swiss Franc' },
    { code: 'CAD', symbol: 'CA$', fr: 'Dollar canadien', ar: 'دولار كندي', en: 'Canadian Dollar' },
    { code: 'SAR', symbol: 'SAR', fr: 'Riyal saoudien', ar: 'ريال سعودي', en: 'Saudi Riyal' },
    { code: 'AED', symbol: 'AED', fr: 'Dirham émirati', ar: 'درهم إماراتي', en: 'UAE Dirham' },
    { code: 'EGP', symbol: 'E£', fr: 'Livre égyptienne', ar: 'جنيه مصري', en: 'Egyptian Pound' },
    { code: 'QAR', symbol: 'QAR', fr: 'Riyal qatari', ar: 'ريال قطري', en: 'Qatari Riyal' },
    { code: 'KWD', symbol: 'KWD', fr: 'Dinar koweïtien', ar: 'دينار كويتي', en: 'Kuwaiti Dinar' }
  ];

  var I18N = {
    fr: {
      phase: 'Phase 1 · Shell global prêt',
      toast: 'Bienvenue · Thème Morning chargé',
      enter: 'Entrer dans l’application',
      placeholder: 'Emplacement réservé — ce module sera implémenté lors de la prochaine phase.',
      impactTitle: 'Tableau d’impact',
      impactSub: 'Suivez les aliments sauvés, les économies réalisées et l’empreinte carbone estimée.',
      impactEmpty: 'Aucune donnée enregistrée pour le moment.',
      savedKg: 'Nourriture sauvée',
      savings: 'Économies estimées',
      co2: 'CO₂ évité',
      goFridge: 'Aller au Frigo',
      settingsTitle: 'Paramètres globaux',
      settingsSub: 'Gérez la langue, le thème visuel, la devise par défaut, les sons et la mémoire locale.',
      langTitle: 'Langue & thème',
      langHelp: 'Chaque langue applique son thème visuel et son sens de lecture automatiquement.',
      currTitle: 'Devise par défaut',
      currHelp: '13 devises verrouillées sans conversion automatique (EUR par défaut).',
      audioTitle: 'Moteur audio',
      audioHelp: 'Fichiers externes verrouillés dans assets/sounds/ (prep.mp3, oven.mp3, done.mp3).',
      audioToggle: 'Activer les effets sonores',
      audioSkip: 'Fichier absent ou lecture ignorée sans erreur.',
      audioOk: 'Son lu.',
      storageTitle: 'Mémoire locale isolée',
      storageHelp: 'Toutes les lectures/écritures passent exclusivement par window.KCStorage.',
      resetBtn: 'Réinitialiser le stockage',
      resetTitle: 'Réinitialiser les préférences locales ?',
      resetBody: 'Toutes les clés kc_* enregistrées via window.KCStorage seront supprimées.',
      cancel: 'Annuler',
      confirm: 'Confirmer',
      resetDone: 'Stockage local réinitialisé.',
      tabs: {
        A: { label: 'Frigo', title: 'Frigo anti-gaspi & budget repas', sub: 'Inventaire dynamique, budget & portions, recettes phares et passerelle liste de courses.', mods: ['A.1 Inventaire', 'A.2 Budget & portions', 'A.3 Recettes & minuteurs', 'A.4 Export CSV'] },
        B: { label: 'Catalogue', title: 'Catalogue & idées recettes', sub: 'Recherche multicritère, répertoire de recettes et fiches détaillées.', mods: ['B.1 Recherche', 'B.2 Répertoire', 'B.3 Fiche recette'] },
        C: { label: 'Idées', title: 'La boîte à idées gourmandes', sub: 'Générateur de recettes sur mesure et studio média culinaire.', mods: ['C.1 Assistant recettes', 'C.2 Studio média'] },
        D: { label: 'Carnet', title: 'La table partagée & carnet perso', sub: 'Collections privées, notes personnelles et planification collaborative.', mods: ['D.1 Carnet perso', 'D.2 Table partagée'] },
        E: { label: 'Kids', title: 'Espace Kids', sub: 'Ateliers culinaires juniors sécurisés, quiz éducatifs et contrôle parental.', mods: ['E.1 Ateliers juniors', 'E.2 Jeux & quiz', 'E.3 Sécurité parentale'] },
        F: { label: 'Chef', title: 'Chef virtuel — Expériences & partages', sub: 'Communauté internationale, albums photo et sélection éditoriale.', mods: ['F.1 Feed', 'F.2 Albums', 'F.3 Hub international', 'F.4 Éditorial', 'F.5 Facebook'] }
      }
    },
    ar: {
      phase: 'المرحلة 1 · الهيكل العام جاهز',
      toast: 'أهلاً بك · تم تفعيل سمة Bois',
      enter: 'الدخول إلى التطبيق',
      placeholder: 'مساحة مخصصة — سيتم تطوير هذه الوحدة في المرحلة القادمة.',
      impactTitle: 'لوحة الأثر',
      impactSub: 'تابع كمية الطعام المنقذة والتوفير المالي والأثر البيئي التقديري.',
      impactEmpty: 'لا توجد بيانات مسجلة بعد.',
      savedKg: 'الطعام المنقذ',
      savings: 'التوفير التقديري',
      co2: 'انبعاثات CO₂ المتجنبة',
      goFridge: 'الانتقال إلى الثلاجة',
      settingsTitle: 'الإعدادات العامة',
      settingsSub: 'إدارة اللغة والسمة البصرية والعملة الافتراضية والأصوات والذاكرة المحلية.',
      langTitle: 'اللغة والسمة',
      langHelp: 'تُطبق كل لغة سمتها البصرية واتجاه القراءة تلقائياً.',
      currTitle: 'العملة الافتراضية',
      currHelp: '13 عملة مقفلة دون تحويل تلقائي (اليورو افتراضياً).',
      audioTitle: 'محرك الصوت',
      audioHelp: 'ملفات خارجية مقفلة داخل assets/sounds/ (prep.mp3, oven.mp3, done.mp3).',
      audioToggle: 'تفعيل المؤثرات الصوتية',
      audioSkip: 'الملف غير موجود أو تم التخطي دون أخطاء.',
      audioOk: 'تم تشغيل الصوت.',
      storageTitle: 'الذاكرة المحلية المعزولة',
      storageHelp: 'تتم جميع عمليات القراءة والكتابة حصرياً عبر window.KCStorage.',
      resetBtn: 'إعادة تعيين التخزين',
      resetTitle: 'هل تريد إعادة تعيين الإعدادات المحلية؟',
      resetBody: 'سيتم حذف جميع مفاتيح kc_* المحفوظة عبر window.KCStorage.',
      cancel: 'إلغاء',
      confirm: 'تأكيد',
      resetDone: 'تمت إعادة تعيين التخزين المحلي.',
      tabs: {
        A: { label: 'الثلاجة', title: 'الثلاجة الذكية وميزانية الوجبات', sub: 'جرد ديناميكي للمخزون وحاسبة الميزانية والحصص ووصفات سريعة.', mods: ['A.1 جرد المخزون', 'A.2 الميزانية', 'A.3 الوصفات', 'A.4 تصدير CSV'] },
        B: { label: 'الدليل', title: 'دليل الوصفات والأفكار', sub: 'بحث متعدد المعايير ومكتبة وصفات وبطاقات تفصيلية.', mods: ['B.1 البحث', 'B.2 المكتبة', 'B.3 بطاقة الوصفة'] },
        C: { label: 'أفكار', title: 'صندوق الأفكار الشهية', sub: 'مولد وصفات مخصص واستوديو إنشاء محتوى للطبخ.', mods: ['C.1 مولد الوصفات', 'C.2 استوديو الوسائط'] },
        D: { label: 'دفتري', title: 'المائدة المشتركة والدّفتر الشخصي', sub: 'مجموعات خاصة للوصفات وتخطيط مشترك مع العائلة.', mods: ['D.1 الدفتر الشخصي', 'D.2 المائدة المشتركة'] },
        E: { label: 'الأطفال', title: 'ركن الصغار', sub: 'ورش طبخ آمنة للأطفال واختبارات تعليمية ورقابة أبوية.', mods: ['E.1 ورش الصغار', 'E.2 الألعاب', 'E.3 الرقابة الأبوية'] },
        F: { label: 'الشيف', title: 'الشيف الافتراضي — تجارب ومشاركات', sub: 'مجتمع دولي للطبخ وألبومات صور واختيارات المحررين.', mods: ['F.1 المنشورات', 'F.2 الألبومات', 'F.3 المركز الدولي', 'F.4 المختارات', 'F.5 فيسبوك'] }
      }
    },
    en: {
      phase: 'Phase 1 · Global shell ready',
      toast: 'Welcome · Just Peachy theme loaded',
      enter: 'Enter the app',
      placeholder: 'Placeholder view — this module will be implemented in an upcoming phase.',
      impactTitle: 'Impact dashboard',
      impactSub: 'Track food saved, estimated household savings, and avoided carbon footprint.',
      impactEmpty: 'No data recorded yet.',
      savedKg: 'Food saved',
      savings: 'Estimated savings',
      co2: 'CO₂ avoided',
      goFridge: 'Go to Fridge',
      settingsTitle: 'Global settings',
      settingsSub: 'Manage language, visual theme, default currency, audio cues, and isolated storage.',
      langTitle: 'Language & theme',
      langHelp: 'Each language automatically applies its theme palette and reading direction.',
      currTitle: 'Default currency',
      currHelp: '13 locked currencies with no automatic conversion (EUR default).',
      audioTitle: 'Sound engine',
      audioHelp: 'Locked external files in assets/sounds/ (prep.mp3, oven.mp3, done.mp3).',
      audioToggle: 'Enable sound effects',
      audioSkip: 'File not present or playback skipped cleanly.',
      audioOk: 'Sound played.',
      storageTitle: 'Isolated local storage',
      storageHelp: 'All reads and writes go exclusively through window.KCStorage.',
      resetBtn: 'Reset storage',
      resetTitle: 'Reset local preferences?',
      resetBody: 'All kc_* keys saved through window.KCStorage will be cleared.',
      cancel: 'Cancel',
      confirm: 'Confirm',
      resetDone: 'Local storage cleared.',
      tabs: {
        A: { label: 'Fridge', title: 'Anti-waste fridge & meal budget', sub: 'Dynamic stock inventory, budget & servings calculator, featured recipes, and shopping bridge.', mods: ['A.1 Inventory', 'A.2 Budget & servings', 'A.3 Recipes & timers', 'A.4 CSV export'] },
        B: { label: 'Catalog', title: 'Catalog & recipe ideas', sub: 'Multi-criteria search, full recipe directory, and detailed recipe sheets.', mods: ['B.1 Search', 'B.2 Directory', 'B.3 Recipe sheet'] },
        C: { label: 'Ideas', title: 'Gourmet ideas box', sub: 'Custom recipe generator and culinary media studio.', mods: ['C.1 Recipe assistant', 'C.2 Media studio'] },
        D: { label: 'Notebook', title: 'Shared table & personal notebook', sub: 'Private recipe collections, notes, and collaborative planning.', mods: ['D.1 Notebook', 'D.2 Shared table'] },
        E: { label: 'Kids', title: 'Kids space', sub: 'Safe junior cooking workshops, quizzes, and parental controls.', mods: ['E.1 Junior workshops', 'E.2 Games & quizzes', 'E.3 Parental safety'] },
        F: { label: 'Chef', title: 'Virtual chef — experiences & shares', sub: 'International community feed, photo albums, and editorial picks.', mods: ['F.1 Feed', 'F.2 Photo albums', 'F.3 International hub', 'F.4 Editorial', 'F.5 Facebook'] }
      }
    }
  };

  function resolveLang() {
    var params = new URLSearchParams(window.location.search);
    var q = (params.get('lang') || '').toLowerCase().slice(0, 2);
    if (LANG_TO_THEME[q]) {
      window.KCStorage.set('kc_lang', q);
      return q;
    }
    var s = (window.KCStorage.get('kc_lang') || '').toLowerCase().slice(0, 2);
    if (LANG_TO_THEME[s]) return s;
    var n = (navigator.language || 'en').toLowerCase().slice(0, 2);
    return LANG_TO_THEME[n] ? n : 'en';
  }

  var state = {
    lang: resolveLang(),
    currency: window.KCStorage.get('kc_currency') || 'EUR',
    soundEnabled: window.KCStorage.get('kc_sound_enabled') !== 'false',
    route: 'A',
    audioMsg: ''
  };

  var soundMissingCache = {};
  window.KCAudio = {
    files: SOUND_FILES,
    isEnabled: function () { return state.soundEnabled; },
    setEnabled: function (v) {
      state.soundEnabled = Boolean(v);
      window.KCStorage.set('kc_sound_enabled', state.soundEnabled ? 'true' : 'false');
    },
    play: function (key) {
      if (!state.soundEnabled || soundMissingCache[key] || !SOUND_FILES[key]) {
        return Promise.resolve(false);
      }
      return new Promise(function (resolve) {
        try {
          var audio = new Audio(SOUND_FILES[key]);
          audio.preload = 'none';
          audio.addEventListener('error', function () {
            soundMissingCache[key] = true;
            resolve(false);
          }, { once: true });
          var p = audio.play();
          if (p && typeof p.then === 'function') {
            p.then(function () { resolve(true); }).catch(function () { resolve(false); });
          } else {
            resolve(true);
          }
        } catch (_e) {
          resolve(false);
        }
      });
    }
  };

  function applyLang(lang) {
    state.lang = lang;
    window.KCStorage.set('kc_lang', lang);
    document.documentElement.setAttribute('lang', lang);
    document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    document.documentElement.setAttribute('data-theme', LANG_TO_THEME[lang]);
  }

  function el(tag, attrs, text) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (k === 'className') node.className = attrs[k];
        else node.setAttribute(k, attrs[k]);
      });
    }
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function renderNavLabels() {
    var t = I18N[state.lang];
    document.querySelectorAll('[data-nav-route]').forEach(function (btn) {
      var r = btn.getAttribute('data-nav-route');
      var active = r === state.route;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-current', active ? 'page' : 'false');
      var lbl = btn.querySelector('[data-nav-label]');
      if (lbl && t.tabs[r]) lbl.textContent = t.tabs[r].label;
    });
  }

  function renderMain() {
    var main = document.getElementById('kc-main');
    if (!main) return;
    main.innerHTML = '';
    var t = I18N[state.lang];
    var card = el('section', { className: 'kc-card' });

    if (state.route === 'P4') {
      var k = el('div', { className: 'kc-kicker' });
      k.appendChild(el('span', { className: 'kc-kicker-accent' }, 'P.4'));
      k.appendChild(el('span', { 'aria-hidden': 'true' }, '·'));
      k.appendChild(el('span', null, t.phase));
      card.appendChild(k);
      card.appendChild(el('h1', { className: 'kc-title' }, t.impactTitle));
      card.appendChild(el('p', { className: 'kc-subtitle' }, t.impactSub));

      var curr = CURRENCIES.find(function (c) { return c.code === state.currency; }) || CURRENCIES[0];
      var grid = el('div', { className: 'kc-grid-3' });
      [
        [t.savedKg, '— kg'],
        [t.savings, '— ' + curr.symbol],
        [t.co2, '— kg CO₂']
      ].forEach(function (pair) {
        var box = el('div', { className: 'kc-inset-box' });
        box.appendChild(el('div', { className: 'kc-metric-label' }, pair[0]));
        box.appendChild(el('div', { className: 'kc-metric-value' }, pair[1]));
        grid.appendChild(box);
      });
      card.appendChild(grid);
      card.appendChild(el('hr', { className: 'kc-divider' }));
      card.appendChild(el('p', { className: 'kc-help' }, t.impactEmpty));
      var goRow = el('div', { className: 'kc-row' });
      var goBtn = el('button', { type: 'button', className: 'kc-btn-primary kc-focus' }, t.goFridge);
      goBtn.addEventListener('click', function () { state.route = 'A'; renderAll(); });
      goRow.appendChild(goBtn);
      card.appendChild(goRow);
    } else if (state.route === 'P5') {
      var ks = el('div', { className: 'kc-kicker' });
      ks.appendChild(el('span', { className: 'kc-kicker-accent' }, 'P.5'));
      ks.appendChild(el('span', { 'aria-hidden': 'true' }, '·'));
      ks.appendChild(el('span', null, t.phase));
      card.appendChild(ks);
      card.appendChild(el('h1', { className: 'kc-title' }, t.settingsTitle));
      card.appendChild(el('p', { className: 'kc-subtitle' }, t.settingsSub));
      card.appendChild(el('hr', { className: 'kc-divider' }));

      card.appendChild(el('h2', { className: 'kc-section-title' }, t.langTitle));
      card.appendChild(el('p', { className: 'kc-help' }, t.langHelp));
      var langRow = el('div', { className: 'kc-row' });
      ['fr', 'ar', 'en'].forEach(function (code) {
        var b = el('button', {
          type: 'button',
          className: 'kc-btn-soft kc-focus' + (state.lang === code ? ' is-selected' : ''),
          dir: code === 'ar' ? 'rtl' : 'ltr'
        }, FLAG_LABELS[code] + ' · ' + LANG_TO_THEME[code]);
        b.addEventListener('click', function () { applyLang(code); renderAll(); });
        langRow.appendChild(b);
      });
      card.appendChild(langRow);

      card.appendChild(el('hr', { className: 'kc-divider' }));
      card.appendChild(el('h2', { className: 'kc-section-title' }, t.currTitle));
      card.appendChild(el('p', { className: 'kc-help' }, t.currHelp));
      var selRow = el('div', { className: 'kc-row' });
      var sel = el('select', { className: 'kc-select kc-focus', 'aria-label': t.currTitle });
      CURRENCIES.forEach(function (c) {
        var opt = el('option', { value: c.code }, c.code + ' (' + c.symbol + ') — ' + c[state.lang]);
        if (c.code === state.currency) opt.selected = true;
        sel.appendChild(opt);
      });
      sel.addEventListener('change', function () {
        state.currency = sel.value;
        window.KCStorage.set('kc_currency', state.currency);
      });
      selRow.appendChild(sel);
      card.appendChild(selRow);

      card.appendChild(el('hr', { className: 'kc-divider' }));
      card.appendChild(el('h2', { className: 'kc-section-title' }, t.audioTitle));
      card.appendChild(el('p', { className: 'kc-help' }, t.audioHelp));
      var audioRow = el('div', { className: 'kc-row' });
      var toggle = el('button', {
        type: 'button',
        className: 'kc-btn-soft kc-focus' + (state.soundEnabled ? ' is-selected' : '')
      }, t.audioToggle + ': ' + (state.soundEnabled ? 'ON' : 'OFF'));
      toggle.addEventListener('click', function () {
        window.KCAudio.setEnabled(!state.soundEnabled);
        state.audioMsg = '';
        renderMain();
      });
      audioRow.appendChild(toggle);
      ['prep', 'oven', 'done'].forEach(function (kAudio) {
        var tb = el('button', { type: 'button', className: 'kc-btn-soft kc-focus' }, kAudio + '.mp3');
        tb.addEventListener('click', function () {
          window.KCAudio.play(kAudio).then(function (ok) {
            state.audioMsg = kAudio + '.mp3 — ' + (ok ? t.audioOk : t.audioSkip);
            renderMain();
          });
        });
        audioRow.appendChild(tb);
      });
      card.appendChild(audioRow);
      if (state.audioMsg) {
        card.appendChild(el('p', { className: 'kc-help' }, state.audioMsg));
      }

      card.appendChild(el('hr', { className: 'kc-divider' }));
      card.appendChild(el('h2', { className: 'kc-section-title' }, t.storageTitle));
      card.appendChild(el('p', { className: 'kc-help' }, t.storageHelp));
      var resetRow = el('div', { className: 'kc-row' });
      var resetBtn = el('button', { type: 'button', className: 'kc-btn-soft kc-focus' }, t.resetBtn);
      resetBtn.addEventListener('click', openResetModal);
      resetRow.appendChild(resetBtn);
      card.appendChild(resetRow);
    } else {
      var tab = t.tabs[state.route] || t.tabs.A;
      var kt = el('div', { className: 'kc-kicker' });
      kt.appendChild(el('span', { className: 'kc-kicker-accent' }, state.route));
      kt.appendChild(el('span', { 'aria-hidden': 'true' }, '·'));
      kt.appendChild(el('span', null, t.phase));
      card.appendChild(kt);
      card.appendChild(el('h1', { className: 'kc-title' }, tab.title));
      card.appendChild(el('p', { className: 'kc-subtitle' }, tab.sub));
      card.appendChild(el('hr', { className: 'kc-divider' }));
      card.appendChild(el('p', { className: 'kc-section-title' }, t.placeholder));
      var ul = el('ul', { className: 'kc-modules' });
      tab.mods.forEach(function (m) {
        ul.appendChild(el('li', null, m));
      });
      card.appendChild(ul);
    }

    main.appendChild(card);
  }

  function openResetModal() {
    var modal = document.getElementById('kc-reset-modal');
    if (!modal) return;
    var t = I18N[state.lang];
    document.getElementById('kc-reset-title').textContent = t.resetTitle;
    document.getElementById('kc-reset-body').textContent = t.resetBody;
    document.getElementById('kc-reset-cancel').textContent = t.cancel;
    document.getElementById('kc-reset-confirm').textContent = t.confirm;
    modal.classList.remove('is-hidden');
  }

  function renderAll() {
    renderNavLabels();
    renderMain();
  }

  function initSplash() {
    var splash = document.getElementById('kc-splash');
    var toast = document.getElementById('kc-splash-toast');
    var enterBtn = document.getElementById('kc-splash-enter');
    var hoverLabel = document.getElementById('flag-hover-label');
    if (!splash) return;

    var t0 = I18N[state.lang];
    if (toast) {
      toast.textContent = t0.toast;
      toast.setAttribute('dir', state.lang === 'ar' ? 'rtl' : 'ltr');
    }
    if (enterBtn) {
      enterBtn.textContent = t0.enter;
      enterBtn.setAttribute('dir', state.lang === 'ar' ? 'rtl' : 'ltr');
      enterBtn.addEventListener('click', function () {
        splash.classList.add('is-fading');
        setTimeout(function () { splash.classList.add('is-hidden'); }, 400);
      });
    }

    // Locked hover / focus / click flag hotspot behavior
    document.querySelectorAll('.flag-hotspot[data-lang-btn]').forEach(function (btn) {
      var code = btn.getAttribute('data-lang-btn');
      function showLabel() {
        if (!hoverLabel) return;
        hoverLabel.textContent = FLAG_LABELS[code];
        hoverLabel.setAttribute('dir', code === 'ar' ? 'rtl' : 'ltr');
        hoverLabel.classList.add('is-visible');
      }
      function hideLabel() {
        if (!hoverLabel) return;
        hoverLabel.classList.remove('is-visible');
      }
      btn.addEventListener('mouseenter', showLabel);
      btn.addEventListener('mouseleave', hideLabel);
      btn.addEventListener('focus', showLabel);
      btn.addEventListener('blur', hideLabel);
      btn.addEventListener('click', function () {
        window.KCStorage.set('kc_lang', code);
        window.location.href = './index.html?lang=' + code;
      });
    });

    // Auto-launch: ~1.2s toast, then 0.4s fade-out
    setTimeout(function () {
      splash.classList.add('is-fading');
      setTimeout(function () {
        splash.classList.add('is-hidden');
      }, 400);
    }, 1200);
  }

  document.addEventListener('DOMContentLoaded', function () {
    applyLang(state.lang);
    renderAll();
    initSplash();

    document.querySelectorAll('[data-nav-route]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.route = btn.getAttribute('data-nav-route');
        renderAll();
      });
    });

    document.querySelectorAll('[data-open-splash]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var splash = document.getElementById('kc-splash');
        var toast = document.getElementById('kc-splash-toast');
        var enterBtn = document.getElementById('kc-splash-enter');
        if (!splash) return;
        if (toast) toast.style.display = 'none';
        if (enterBtn) {
          enterBtn.textContent = I18N[state.lang].enter;
          enterBtn.setAttribute('dir', state.lang === 'ar' ? 'rtl' : 'ltr');
          enterBtn.style.display = 'inline-block';
        }
        splash.classList.remove('is-hidden', 'is-fading');
      });
    });

    var cancelBtn = document.getElementById('kc-reset-cancel');
    var confirmBtn = document.getElementById('kc-reset-confirm');
    var modal = document.getElementById('kc-reset-modal');
    if (cancelBtn && modal) {
      cancelBtn.addEventListener('click', function () { modal.classList.add('is-hidden'); });
    }
    if (confirmBtn && modal) {
      confirmBtn.addEventListener('click', function () {
        window.KCStorage.clear();
        state.currency = 'EUR';
        state.soundEnabled = true;
        applyLang(resolveLang());
        modal.classList.add('is-hidden');
        state.audioMsg = I18N[state.lang].resetDone;
        renderAll();
      });
    }
  });
})();