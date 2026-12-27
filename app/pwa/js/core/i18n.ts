import type { LangCode, TabId, ThemeName } from '../types/shell';
import { KC_KEYS, kcStore } from './storage';

export const LANG_TO_THEME: Record<LangCode, ThemeName> = {
  fr: 'cameleon',
  ar: 'noi',
  en: 'just-peachy',
};

export const THEME_LABELS: Record<ThemeName, Record<LangCode, string>> = {
  cameleon: { fr: 'Caméléon', ar: 'كاميليون (للفرنسية)', en: 'Caméléon' },
  noi: { fr: 'Noi (RTL)', ar: 'نوي (يمين إلى يسار)', en: 'Noi (RTL)' },
  'just-peachy': { fr: 'Just Peachy', ar: 'خوخي ناعم (للإنجليزية)', en: 'Just Peachy' },
};

export const FLAG_LABELS: Record<LangCode, string> = {
  fr: 'Français',
  ar: 'العربية',
  en: 'English',
};

export interface TabCopy {
  id: TabId;
  code: string;
  navLabel: string;
  mobileLabel: string;
  title: string;
  subtitle: string;
  plannedModules: string[];
}

export interface TranslationBundle {
  appName: string;
  tagline: string;
  splashToast: string;
  splashAlt: string;
  splashEnterLabel: string;
  flagLabel: Record<LangCode, string>;
  shortcuts: {
    home: string;
    impact: string;
    settings: string;
  };
  placeholderNotice: string;
  phaseBadge: string;
  tabs: Record<TabId, TabCopy>;
  impactPage: {
    code: string;
    title: string;
    subtitle: string;
    emptyNotice: string;
    liveNotice: string;
    currencyNote: string;
    alignedTitle: string;
    a1Label: string;
    a2Label: string;
    a3Label: string;
    fresh: string;
    soon: string;
    expired: string;
    totalCost: string;
    perPerson: string;
    servingsLabel: (n: number) => string;
    activeRecipes: (n: number) => string;
    openA1: string;
    openA3: string;
    openP2: (n: number) => string;
    cards: {
      savedKg: string;
      savings: string;
      co2: string;
    };
  };
  settingsPage: {
    code: string;
    title: string;
    subtitle: string;
    languageSection: string;
    languageHelp: string;
    currencySection: string;
    currencyHelp: string;
    currencyNote: string;
    audioSection: string;
    audioHelp: string;
    audioToggle: string;
    audioTest: string;
    audioCueLabels: Record<'prep' | 'oven' | 'done', string>;
    audioSkipped: string;
    audioPlayed: string;
    ttsTitle: string;
    ttsHelp: string;
    ttsPlay: string;
    ttsStop: string;
    ttsSample: string;
    ttsSpeaking: string;
    ttsStopped: string;
    ttsNoVoice: string;
    ttsUnavailable: string;
    installSection: string;
    installHelp: string;
    installButton: string;
    installIOSButton: string;
    installIOSInstructions: string;
    installedLabel: string;
    storageSection: string;
    storageHelp: string;
    resetButton: string;
    resetConfirmTitle: string;
    resetConfirmBody: string;
    resetCancel: string;
    resetConfirm: string;
    resetDone: string;
    aboutSection: string;
    aboutVersion: string;
    aboutDescription: string;
  };
  offlineLabel: string;
  closeLabel: string;
  removeLabel: string;
  p2ShortLabel: string;
  mainNavAria: string;
  mobileNavAria: string;
  backToFridge: string;
}

export const TRANSLATIONS: Record<LangCode, TranslationBundle> = {
  fr: {
    appName: 'KitchenCraft',
    tagline: 'Assistant culinaire & anti-gaspi',
    splashToast: 'Bienvenue · Thème Caméléon chargé',
    splashAlt: 'Sac kraft KitchenCraft_v3.1 avec les drapeaux français, émirati et britannique',
    splashEnterLabel: 'Entrer dans l’application',
    flagLabel: FLAG_LABELS,
    shortcuts: {
      home: 'Accueil',
      impact: 'Impact',
      settings: 'Paramètres',
    },
    placeholderNotice:
      'Emplacement réservé — ce module sera implémenté lors de la prochaine phase.',
    phaseBadge: 'Onglets A–F actifs',
    tabs: {
      A: {
        id: 'A',
        code: 'A',
        navLabel: 'Frigo',
        mobileLabel: 'Frigo',
        title: 'Frigo anti-gaspi & budget repas',
        subtitle:
          'Inventaire dynamique du stock, calculateur budget & portions, recettes phares et passerelle liste de courses.',
        plannedModules: ['Inventaire', 'Budget & portions', 'Recettes & minuteurs', 'Export'],
      },
      B: {
        id: 'B',
        code: 'B',
        navLabel: 'Catalogue',
        mobileLabel: 'Catalogue',
        title: 'Catalogue & idées recettes',
        subtitle:
          'Recherche multicritère, répertoire de recettes et fiches détaillées avec recalcul des portions.',
        plannedModules: ['Recherche multicritère', 'Répertoire', 'Fiches recettes'],
      },
      C: {
        id: 'C',
        code: 'C',
        navLabel: 'Idées',
        mobileLabel: 'Idées',
        title: 'La boîte à idées gourmandes',
        subtitle:
          'Générateur de recettes sur mesure et studio de création de supports culinaires.',
        plannedModules: ['Assistant culinaire', 'Studio & favoris'],
      },
      D: {
        id: 'D',
        code: 'D',
        navLabel: 'Carnet',
        mobileLabel: 'Carnet',
        title: 'La table partagée & carnet perso',
        subtitle:
          'Collections privées de recettes, notes personnelles et planification collaborative entre proches.',
        plannedModules: ['Carnet personnel', 'Table partagée'],
      },
      E: {
        id: 'E',
        code: 'E',
        navLabel: 'Kids',
        mobileLabel: 'Kids',
        title: 'Espace Kids',
        subtitle:
          'Ateliers culinaires juniors sécurisés, quiz éducatifs et contrôle parental.',
        plannedModules: ['Atelier KIDS', 'Étapes guidées', 'Sécurité parentale'],
      },
      F: {
        id: 'F',
        code: 'F',
        navLabel: 'Chef',
        mobileLabel: 'Chef',
        title: 'Chef virtuel — Expériences & partages',
        subtitle:
          'Communauté internationale, albums photo étape par étape et sélection éditoriale.',
        plannedModules: ['Techniques', 'Accords & substituts', 'Préparation & dressage'],
      },
    },
    impactPage: {
      code: 'Impact',
      title: 'Tableau d’impact',
      subtitle: 'Suivez les aliments sauvés, les économies réalisées et l’empreinte carbone estimée.',
      emptyNotice:
        'Aucune donnée enregistrée pour le moment. Les indicateurs s’alimenteront dès l’ajout d’ingrédients dans l’onglet Frigo.',
      liveNotice:
        'Indicateurs synchronisés en direct avec votre stock du frigo, votre budget et vos recettes actives.',
      currencyNote: 'Devise affichée sans conversion automatique (13 devises verrouillées).',
      alignedTitle: 'Vue d’ensemble en direct',
      a1Label: 'Stock Frigo',
      a2Label: 'Budget',
      a3Label: 'Recettes actives',
      fresh: 'Frais',
      soon: 'À consommer',
      expired: 'Périmé',
      totalCost: 'Valeur stock',
      perPerson: 'Par personne',
      servingsLabel: (n) => `${n} ${n > 1 ? 'portions' : 'portion'}`,
      activeRecipes: (n) => `${n} recettes en rotation`,
      openA1: 'Frigo',
      openA3: 'Recettes',
      openP2: (n) => `Ingrédients manquants (${formatNumber(n, 'fr')})`,
      cards: {
        savedKg: 'Nourriture sauvée',
        savings: 'Économies estimées',
        co2: 'CO₂ évité',
      },
    },
    settingsPage: {
      code: 'Paramètres',
      title: 'Paramètres globaux',
      subtitle: 'Gérez la langue, le thème visuel, la devise par défaut, les sons et la mémoire locale.',
      languageSection: 'Langue & thème',
      languageHelp: 'Chaque langue applique automatiquement son thème visuel et son sens de lecture.',
      currencySection: 'Devise par défaut',
      currencyHelp: 'Liste verrouillée de 13 devises (EUR par défaut).',
      currencyNote: 'Sélection strictement déclarative : aucune conversion automatique des montants.',
      audioSection: 'Moteur audio',
      audioHelp: 'Fichiers externes verrouillés dans assets/sounds/ (prep.mp3, oven.mp3, done.mp3).',
      audioToggle: 'Activer les effets sonores',
      audioTest: 'Tester',
      audioCueLabels: {
        prep: 'Préparation (prep.mp3)',
        oven: 'Four (oven.mp3)',
        done: 'Terminé (done.mp3)',
      },
      audioSkipped: 'Fichier absent ou lecture ignorée sans erreur.',
      audioPlayed: 'Son lu.',
      ttsTitle: 'Lecture vocale des recettes (Web Speech)',
      ttsHelp: 'Testez le toggle lecture/arrêt : un second clic coupe immédiatement la dictée.',
      ttsPlay: 'Tester la voix',
      ttsStop: 'Arrêter la dictée',
      ttsSample: 'KitchenCraft prêt : vérifiez votre inventaire et lancez vos minuteurs.',
      ttsSpeaking: 'Lecture vocale en cours — cliquez à nouveau pour arrêter.',
      ttsStopped: 'Lecture vocale arrêtée.',
      ttsNoVoice: 'Aucune voix disponible pour cette langue sur cet appareil.',
      ttsUnavailable: 'La synthèse vocale n’est pas prise en charge par ce navigateur.',
      installSection: 'Application installable',
      installHelp: 'Installez KitchenCraft sur votre écran d’accueil pour un accès rapide.',
      installButton: 'Installer l’application',
      installIOSButton: 'Guide d’installation iOS',
      installIOSInstructions:
        'Ouvrez le menu Partager de Safari, puis sélectionnez « Sur l’écran d’accueil ».',
      installedLabel: 'Application déjà installée en mode autonome.',
      storageSection: 'Mémoire locale isolée',
      storageHelp: 'Toutes les préférences sont lues et écrites exclusivement via window.KCStorage.',
      resetButton: 'Réinitialiser le stockage',
      resetConfirmTitle: 'Réinitialiser les préférences locales ?',
      resetConfirmBody:
        'Toutes les clés locales kc_* stockées via window.KCStorage seront supprimées.',
      resetCancel: 'Annuler',
      resetConfirm: 'Confirmer la réinitialisation',
      resetDone: 'Stockage local réinitialisé.',
      aboutSection: 'À propos',
      aboutVersion: 'KitchenCraft_v3.1',
      aboutDescription: 'Plateforme culinaire trilingue responsive (Web, Android, iOS) — Onglets A à F actifs.',
    },
    offlineLabel: 'Mode hors ligne — les préférences locales restent disponibles.',
    closeLabel: 'Fermer',
    removeLabel: 'Supprimer',
    p2ShortLabel: 'Manquants',
    mainNavAria: 'Navigation principale',
    mobileNavAria: 'Navigation mobile',
    backToFridge: 'Aller au Frigo',
  },
  ar: {
    appName: 'KitchenCraft',
    tagline: 'مساعدك الذكي للمطبخ ومنع الهدر',
    splashToast: 'أهلاً بك · تم تفعيل سمة نوي',
    splashAlt: 'حقيبة كرافت مزينة بأعلام فرنسا والإمارات والمملكة المتحدة',
    splashEnterLabel: 'الدخول إلى التطبيق',
    flagLabel: FLAG_LABELS,
    shortcuts: {
      home: 'الرئيسية',
      impact: 'الأثر',
      settings: 'الإعدادات',
    },
    placeholderNotice: 'مساحة مخصصة — سيتم تطوير هذه الوحدة في المرحلة القادمة.',
    phaseBadge: 'الأقسام كاملة جاهزة',
    tabs: {
      A: {
        id: 'A',
        code: 'أ',
        navLabel: 'الثلاجة',
        mobileLabel: 'الثلاجة',
        title: 'الثلاجة الذكية وميزانية الوجبات',
        subtitle: 'جرد ديناميكي للمخزون، حاسبة الميزانية والحصص، وصفات سريعة وقائمة التسوق.',
        plannedModules: ['جرد المخزون', 'الميزانية والحصص', 'الوصفات والمؤقتات', 'تصدير البيانات'],
      },
      B: {
        id: 'B',
        code: 'ب',
        navLabel: 'الدليل',
        mobileLabel: 'الدليل',
        title: 'دليل الوصفات والأفكار',
        subtitle: 'بحث متعدد المعايير، مكتبة وصفات شاملة وبطاقات تفصيلية مع تعديل الحصص.',
        plannedModules: ['البحث متعدد المعايير', 'مكتبة الوصفات', 'بطاقة الوصفة'],
      },
      C: {
        id: 'C',
        code: 'ج',
        navLabel: 'أفكار',
        mobileLabel: 'أفكار',
        title: 'صندوق الأفكار والإلهام',
        subtitle: 'اقتراحات وصفات حسب رغبتك واستوديو لحفظ بطاقاتك المفضلة.',
        plannedModules: ['مولد الأفكار', 'البطاقات المحفوظة'],
      },
      D: {
        id: 'D',
        code: 'د',
        navLabel: 'دفتري',
        mobileLabel: 'دفتري',
        title: 'المائدة المشتركة والدفتر الشخصي',
        subtitle: 'مجموعات خاصة للوصفات، ملاحظات التحضير وتخطيط مشترك مع العائلة والأصدقاء.',
        plannedModules: ['الدفتر الشخصي', 'المائدة المشتركة'],
      },
      E: {
        id: 'E',
        code: 'هـ',
        navLabel: 'الأطفال',
        mobileLabel: 'الأطفال',
        title: 'ركن الصغار',
        subtitle: 'ورش طبخ آمنة للأطفال، اختبارات تعليمية ومراقبة أبوية متكاملة.',
        plannedModules: ['ورش الصغار', 'الألعاب والاختبارات', 'الرقابة الأبوية'],
      },
      F: {
        id: 'F',
        code: 'و',
        navLabel: 'الشيف',
        mobileLabel: 'الشيف',
        title: 'الشيف الافتراضي — تجارب ومشاركات',
        subtitle: 'مجتمع دولي للطبخ، ألبومات صور للخطوات واختيارات المحررين.',
        plannedModules: ['المنشورات', 'ألبومات الصور', 'المركز الدولي', 'المختارات', 'المشاركة الاجتماعية'],
      },
    },
    impactPage: {
      code: 'لوحة الأثر',
      title: 'لوحة الأثر',
      subtitle: 'تابع كمية الطعام المنقذة، التوفير المالي والأثر البيئي التقديري.',
      emptyNotice: 'لا توجد بيانات مسجلة بعد. ستبدأ المؤشرات بالظهور بعد إضافة عناصر إلى مخزون الثلاجة.',
      liveNotice: 'المؤشرات متزامنة مباشرةً مع مخزون الثلاجة والميزانية والوصفات النشطة.',
      currencyNote: 'يُعرض المبلغ بالعملة المختارة دون أي تحويل تلقائي لأسعار الصرف.',
      alignedTitle: 'تزامن المخزون والميزانية والوصفات',
      a1Label: 'مخزون الثلاجة',
      a2Label: 'الميزانية والحصص',
      a3Label: 'تدوير الوصفات',
      fresh: 'طازج',
      soon: 'قريب الانتهاء',
      expired: 'منتهي',
      totalCost: 'قيمة المخزون',
      perPerson: 'لكل شخص',
      servingsLabel: (n) => `${formatNumber(n, 'ar')} حصص`,
      activeRecipes: (n) => `${formatNumber(n, 'ar')} وصفات نشطة`,
      openA1: 'فتح المخزون',
      openA3: 'فتح الوصفات',
      openP2: (n) => `المكونات الناقصة (${formatNumber(n, 'ar')})`,
      cards: {
        savedKg: 'الطعام المنقذ',
        savings: 'التوفير التقديري',
        co2: 'الانبعاثات المتجنبة',
      },
    },
    settingsPage: {
      code: 'الإعدادات',
      title: 'الإعدادات العامة',
      subtitle: 'إدارة اللغة، السمة البصرية، العملة الافتراضية، الأصوات والذاكرة المحلية.',
      languageSection: 'اللغة والسمة',
      languageHelp: 'تُطبق كل لغة سمتها البصرية واتجاه القراءة تلقائياً.',
      currencySection: 'العملة الافتراضية',
      currencyHelp: 'قائمة مقفلة تضم 13 عملة (اليورو افتراضياً).',
      currencyNote: 'اختيار تعريفي فقط دون أي تحويل تلقائي لأسعار الصرف.',
      audioSection: 'محرك الصوت',
      audioHelp: 'ملفات تنبيهات الطبخ الخارجية (التحضير، الفرن، الانتهاء).',
      audioToggle: 'تفعيل المؤثرات الصوتية',
      audioTest: 'تجربة',
      audioCueLabels: {
        prep: 'تنبيه التحضير',
        oven: 'تنبيه الفرن',
        done: 'تنبيه الانتهاء',
      },
      audioSkipped: 'الملف غير موجود أو تم التخطي دون أخطاء.',
      audioPlayed: 'تم تشغيل الصوت.',
      ttsTitle: 'القراءة الصوتية للوصفات',
      ttsHelp: 'اضغط للتجربة، ثم اضغط مرة ثانية لإيقاف القراءة فوراً.',
      ttsPlay: 'تجربة الصوت',
      ttsStop: 'إيقاف القراءة',
      ttsSample: 'التطبيق جاهز: راجع مخزون الثلاجة وشغّل مؤقتات الطهي بسهولة.',
      ttsSpeaking: 'القراءة قيد التشغيل — اضغط مرة أخرى للإيقاف.',
      ttsStopped: 'تم إيقاف القراءة الصوتية.',
      ttsNoVoice: 'لا يوجد صوت عربي على هذا الجهاز. في أندرويد ثبّت الصوت العربي من إعدادات «تحويل النص إلى كلام»، وفي ويندوز جرّب متصفح Edge ثم أعد المحاولة.',
      ttsUnavailable: 'ميزة تحويل النص إلى كلام غير مدعومة في هذا المتصفح.',
      installSection: 'تثبيت التطبيق',
      installHelp: 'أضف التطبيق إلى الشاشة الرئيسية للوصول السريع.',
      installButton: 'تثبيت التطبيق',
      installIOSButton: 'طريقة التثبيت على آيفون',
      installIOSInstructions: 'اضغط على زر المشاركة في المتصفح ثم اختر «إضافة إلى الشاشة الرئيسية».',
      installedLabel: 'التطبيق مثبت ويعمل بوضع مستقل.',
      storageSection: 'الذاكرة المحلية المعزولة',
      storageHelp: 'تتم جميع عمليات القراءة والكتابة حصرياً عبر الذاكرة المعزولة للتطبيق.',
      resetButton: 'إعادة تعيين التخزين',
      resetConfirmTitle: 'هل تريد إعادة تعيين الإعدادات المحلية؟',
      resetConfirmBody: 'سيتم حذف جميع التفضيلات المحلية المحفوظة في التطبيق.',
      resetCancel: 'إلغاء',
      resetConfirm: 'تأكيد الحذف',
      resetDone: 'تمت إعادة تعيين التخزين المحلي.',
      aboutSection: 'حول التطبيق',
      aboutVersion: 'الإصدار 3.1',
      aboutDescription: 'منصة طبخ متعددة اللغات ومتجاوبة — جميع الأقسام متاحة.',
    },
    offlineLabel: 'وضع عدم الاتصال — التفضيلات المحلية لا تزال متاحة.',
    closeLabel: 'إغلاق',
    removeLabel: 'حذف',
    p2ShortLabel: 'النواقص',
    mainNavAria: 'التنقل الرئيسي',
    mobileNavAria: 'شريط التنقل السفلي',
    backToFridge: 'الانتقال إلى الثلاجة',
  },
  en: {
    appName: 'KitchenCraft',
    tagline: 'Smart culinary & anti-waste companion',
    splashToast: 'Welcome · Just Peachy theme loaded',
    splashAlt: 'KitchenCraft_v3.1 kraft bag featuring French, UAE, and UK flags',
    splashEnterLabel: 'Enter the app',
    flagLabel: FLAG_LABELS,
    shortcuts: {
      home: 'Home',
      impact: 'Impact',
      settings: 'Settings',
    },
    placeholderNotice: 'Placeholder view — this module will be implemented in an upcoming phase.',
    phaseBadge: 'Tabs A–F active',
    tabs: {
      A: {
        id: 'A',
        code: 'A',
        navLabel: 'Fridge',
        mobileLabel: 'Fridge',
        title: 'Anti-waste fridge & meal budget',
        subtitle:
          'Dynamic stock inventory, budget & servings calculator, featured recipes, and shopping list bridge.',
        plannedModules: ['Inventory', 'Budget & servings', 'Recipes & timers', 'Export'],
      },
      B: {
        id: 'B',
        code: 'B',
        navLabel: 'Catalog',
        mobileLabel: 'Catalog',
        title: 'Catalog & recipe ideas',
        subtitle:
          'Multi-criteria search, full recipe directory, and detailed recipe sheets with servings scaling.',
        plannedModules: ['Multi-criteria search', 'Directory', 'Recipe cards'],
      },
      C: {
        id: 'C',
        code: 'C',
        navLabel: 'Ideas',
        mobileLabel: 'Ideas',
        title: 'Gourmet ideas box',
        subtitle: 'Custom recipe generator and culinary media creation studio.',
        plannedModules: ['Culinary assistant', 'Studio & favorites'],
      },
      D: {
        id: 'D',
        code: 'D',
        navLabel: 'Notebook',
        mobileLabel: 'Notebook',
        title: 'Shared table & personal notebook',
        subtitle:
          'Private recipe collections, personal cooking notes, and collaborative meal planning.',
        plannedModules: ['Personal notebook', 'Shared table'],
      },
      E: {
        id: 'E',
        code: 'E',
        navLabel: 'Kids',
        mobileLabel: 'Kids',
        title: 'Kids space',
        subtitle: 'Safe junior cooking workshops, educational quizzes, and parental controls.',
        plannedModules: ['Kids workshop', 'Guided steps', 'Parental safety'],
      },
      F: {
        id: 'F',
        code: 'F',
        navLabel: 'Chef',
        mobileLabel: 'Chef',
        title: 'Virtual chef — experiences & shares',
        subtitle: 'International community feed, step-by-step photo albums, and editorial highlights.',
        plannedModules: ['Techniques', 'Pairings & swaps', 'Prep & plating'],
      },
    },
    impactPage: {
      code: 'Impact',
      title: 'Impact dashboard',
      subtitle: 'Track food saved, estimated household savings, and avoided carbon footprint.',
      emptyNotice:
        'No data recorded yet. Indicators will populate once ingredients are added in Fridge.',
      liveNotice:
        'Indicators are synced live with your fridge stock, budget, and active recipe rotation.',
      currencyNote: 'Displayed in your selected currency with no automatic FX conversion (13 locked).',
      alignedTitle: 'Live overview',
      a1Label: 'Fridge stock',
      a2Label: 'Budget',
      a3Label: 'Active recipes',
      fresh: 'Fresh',
      soon: 'Use soon',
      expired: 'Expired',
      totalCost: 'Stock value',
      perPerson: 'Per person',
      servingsLabel: (n) => `${n} ${n > 1 ? 'servings' : 'serving'}`,
      activeRecipes: (n) => `${n} rotated recipes`,
      openA1: 'Fridge',
      openA3: 'Recipes',
      openP2: (n) => `Missing ingredients (${formatNumber(n, 'en')})`,
      cards: {
        savedKg: 'Food saved',
        savings: 'Estimated savings',
        co2: 'CO₂ avoided',
      },
    },
    settingsPage: {
      code: 'Settings',
      title: 'Global settings',
      subtitle: 'Manage language, visual theme, default currency, audio cues, and isolated storage.',
      languageSection: 'Language & theme',
      languageHelp: 'Each language automatically applies its theme palette and reading direction.',
      currencySection: 'Default currency',
      currencyHelp: 'Locked list of 13 currencies (EUR default).',
      currencyNote: 'Strictly declarative selection — no automatic exchange-rate conversion.',
      audioSection: 'Sound engine',
      audioHelp: 'Locked external files in assets/sounds/ (prep.mp3, oven.mp3, done.mp3).',
      audioToggle: 'Enable sound effects',
      audioTest: 'Test',
      audioCueLabels: {
        prep: 'Prep (prep.mp3)',
        oven: 'Oven (oven.mp3)',
        done: 'Done (done.mp3)',
      },
      audioSkipped: 'File not present or playback skipped cleanly.',
      audioPlayed: 'Sound played.',
      ttsTitle: 'Recipe voice reading (Web Speech)',
      ttsHelp: 'Test play/stop toggle: clicking a second time immediately stops playback.',
      ttsPlay: 'Test voice',
      ttsStop: 'Stop reading',
      ttsSample: 'KitchenCraft is ready: check your inventory and start your cooking timers.',
      ttsSpeaking: 'Reading — click again to stop.',
      ttsStopped: 'Voice reading stopped.',
      ttsNoVoice: 'No voice installed for this language on this device/browser.',
      ttsUnavailable: 'Speech synthesis is not supported in this browser.',
      installSection: 'Installable app',
      installHelp: 'Install KitchenCraft on your home screen for quick standalone access.',
      installButton: 'Install app',
      installIOSButton: 'iOS install guide',
      installIOSInstructions:
        'Tap the Share button in Safari, then scroll down and tap Add to Home Screen.',
      installedLabel: 'App is running in standalone mode.',
      storageSection: 'Isolated local storage',
      storageHelp: 'All reads and writes go exclusively through window.KCStorage.',
      resetButton: 'Reset storage',
      resetConfirmTitle: 'Reset local preferences?',
      resetConfirmBody: 'All kc_* keys saved through window.KCStorage will be cleared.',
      resetCancel: 'Cancel',
      resetConfirm: 'Confirm reset',
      resetDone: 'Local storage cleared.',
      aboutSection: 'About',
      aboutVersion: 'KitchenCraft_v3.1',
      aboutDescription: 'Trilingual responsive culinary platform (Web, Android, iOS) — Tabs A to F active.',
    },
    offlineLabel: 'Offline mode — local preferences remain available.',
    closeLabel: 'Close',
    removeLabel: 'Remove',
    p2ShortLabel: 'Missing',
    mainNavAria: 'Primary navigation',
    mobileNavAria: 'Mobile navigation',
    backToFridge: 'Go to Fridge',
  },
};

export function isSupportedLang(value: string | null | undefined): value is LangCode {
  return value === 'fr' || value === 'ar' || value === 'en';
}

/**
 * Resolve initial language strictly following locked priority:
 * 1) ?lang= query parameter
 * 2) window.KCStorage.get('kc_lang')
 * 3) navigator.language
 * 4) fallback 'en'
 */
export function resolveInitialLanguage(): LangCode {
  if (typeof window === 'undefined') return 'en';

  try {
    const params = new URLSearchParams(window.location.search);
    const queryLang = (params.get('lang') ?? '').toLowerCase().slice(0, 2);
    if (isSupportedLang(queryLang)) {
      kcStore.set(KC_KEYS.LANG, queryLang);
      return queryLang;
    }
  } catch {
    // ignore URL parsing issues
  }

  const stored = (kcStore.get(KC_KEYS.LANG) ?? '').toLowerCase().slice(0, 2);
  if (isSupportedLang(stored)) {
    return stored;
  }

  const navLang = ((typeof navigator !== 'undefined' ? navigator.language : '') ?? '')
    .toLowerCase()
    .slice(0, 2);
  if (isSupportedLang(navLang)) {
    return navLang;
  }

  return 'en';
}

export function getLocaleTag(lang: LangCode): string {
  if (lang === 'ar') return 'ar-u-nu-latn-ca-gregory';
  if (lang === 'fr') return 'fr-FR';
  return 'en-US';
}

export function formatNumber(
  value: number,
  lang: LangCode,
  options?: Intl.NumberFormatOptions
): string {
  return new Intl.NumberFormat(getLocaleTag(lang), {
    ...options,
    numberingSystem: 'latn',
  }).format(value);
}

export function applyLanguageToDocument(lang: LangCode): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.setAttribute('lang', lang);
  root.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
  root.setAttribute('data-theme', LANG_TO_THEME[lang]);
  document.title = 'KitchenCraft_v3.1';
}

export function persistAndReloadLanguage(lang: LangCode): void {
  kcStore.set(KC_KEYS.LANG, lang);
  const url = `./index.html?lang=${lang}`;
  window.location.href = url;
}
