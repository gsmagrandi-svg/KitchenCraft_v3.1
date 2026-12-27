import type { LangCode } from '../types/shell';

export type IdeaMood =
  | 'all'
  | 'quick'
  | 'antiwaste'
  | 'budget'
  | 'protein'
  | 'spicy'
  | 'comfort';

export interface TabCI18nBundle {
  codeBadge: string;
  subNavAria: string;
  sectionCodes: {
    c1: string;
    c2: string;
  };
  title: string;
  subtitle: string;
  subTabs: {
    c1: string;
    c2: string;
    p2: string;
  };
  c1Title: string;
  c1Subtitle: string;
  c2Title: string;
  c2Subtitle: string;
  searchPlaceholder: string;
  surpriseButton: string;
  moodsLabel: string;
  moods: Record<IdeaMood, string>;
  maxTimeLabel: string;
  maxTimeAny: string;
  maxTimeValue: (m: number) => string;
  allCategories: string;
  minutesShort: string;
  resultsCount: (n: number) => string;
  emptyResults: string;
  resetFilters: string;
  tiles: {
    time: string;
    stock: string;
    level: string;
  };
  difficulty: {
    easy: string;
    medium: string;
  };
  badges: {
    ready: string;
    partial: string;
    toBuy: string;
  };
  actions: {
    saveIdea: string;
    savedIdea: string;
    removeSaved: string;
    speak: string;
    stopSpeak: string;
    sendMissingToP2: string;
    goToA1: string;
    goToA3: string;
    goToA4: string;
    goToP2: string;
    printCards: string;
    addNote: string;
  };
  audioCues: {
    title: string;
    prep: string;
    oven: string;
    done: string;
    played: (file: string) => string;
    skipped: (file: string) => string;
  };
  studio: {
    emptySaved: string;
    noteLabel: string;
    notePlaceholder: string;
    notesTitle: string;
    storageNote: string;
  };
  feedback: {
    saved: (title: string) => string;
    unsaved: (title: string) => string;
    surprised: (title: string) => string;
    sentMissing: (n: number) => string;
    noMissing: string;
    noteAdded: string;
    speechUnavailable: string;
  };
}

export const TAB_C_I18N: Record<LangCode, TabCI18nBundle> = {
  fr: {
    codeBadge: 'Idées',
    subNavAria: 'Sections de la boîte à idées',
    sectionCodes: { c1: 'Idées', c2: 'Studio & favoris' },
    title: 'La boîte à idées & inspiration',
    subtitle: 'Trouvez une idée repas selon vos envies, votre temps et votre stock, puis sauvegardez vos fiches.',
    subTabs: {
      c1: 'Idées',
      c2: 'Studio & favoris',
      p2: 'Ingrédients manquants',
    },
    c1Title: 'Filtres d’envies & suggestions',
    c1Subtitle: 'Sélectionnez une ambiance ou un temps maximum pour renouveler vos idées.',
    c2Title: 'Fiches sauvegardées & notes perso',
    c2Subtitle: 'Vos inspirations enregistrées localement via window.KCStorage et prêtes à imprimer.',
    searchPlaceholder: 'Filtrer par mot-clé ou ingrédient…',
    surpriseButton: 'Surprends-moi',
    moodsLabel: 'Envie du moment',
    moods: {
      all: 'Toutes',
      quick: 'Rapide (≤ 20 min)',
      antiwaste: 'Anti-gaspi',
      budget: 'Économique',
      protein: 'Protéiné',
      spicy: 'Épicé',
      comfort: 'Réconfortant',
    },
    maxTimeLabel: 'Temps max',
    maxTimeAny: 'Indifférent',
    maxTimeValue: (m) => `≤ ${m} min`,
    allCategories: 'Tout',
    minutesShort: 'min',
    resultsCount: (n) => `${n} idée${n > 1 ? 's' : ''}`,
    emptyResults: 'Aucune idée ne correspond à ces envies.',
    resetFilters: 'Réinitialiser',
    tiles: {
      time: 'Temps',
      stock: 'Stock',
      level: 'Niveau',
    },
    difficulty: {
      easy: 'Facile',
      medium: 'Intermédiaire',
    },
    badges: {
      ready: 'Prêt',
      partial: 'Partiel',
      toBuy: 'À compléter',
    },
    actions: {
      saveIdea: 'Sauvegarder',
      savedIdea: 'Sauvegardé',
      removeSaved: 'Retirer',
      speak: 'Écouter',
      stopSpeak: 'Arrêter',
      sendMissingToP2: 'Manquants → Liste',
      goToA1: 'Frigo',
      goToA3: 'Recettes',
      goToA4: 'Export',
      goToP2: 'Ingrédients manquants',
      printCards: 'Imprimer / PDF',
      addNote: 'Ajouter la note',
    },
    audioCues: {
      title: 'Repères audio',
      prep: 'Préparation (prep.mp3)',
      oven: 'Four (oven.mp3)',
      done: 'Terminé (done.mp3)',
      played: (file) => `Lecture audio lancée : ${file}`,
      skipped: (file) => `Fichier ${file} absent — ignoré sans erreur.`,
    },
    studio: {
      emptySaved: 'Aucune idée sauvegardée pour l’instant. Cliquez sur « Sauvegarder » sur une idée.',
      noteLabel: 'Note ou idée personnelle',
      notePlaceholder: 'Ex. : Essayer la shakshuka avec du fromage frais…',
      notesTitle: 'Notes d’inspiration',
      storageNote: 'Sauvegardé exclusivement via window.KCStorage (kc_saved_ideas, kc_idea_notes).',
    },
    feedback: {
      saved: (title) => `« ${title} » ajouté à vos favoris.`,
      unsaved: (title) => `« ${title} » retiré de vos favoris.`,
      surprised: (title) => `Suggestion du moment : « ${title} ».`,
      sentMissing: (n) => `${n} ingrédient${n > 1 ? 's' : ''} envoyé${n > 1 ? 's' : ''} vers Ingrédients manquants.`,
      noMissing: 'Tous les ingrédients sont déjà disponibles dans le frigo.',
      noteAdded: 'Note enregistrée dans votre recueil.',
      speechUnavailable: 'Synthèse vocale indisponible sur ce navigateur.',
    },
  },
  ar: {
    codeBadge: 'صندوق الأفكار',
    subNavAria: 'أقسام صندوق الأفكار',
    sectionCodes: { c1: 'الأفكار', c2: 'المفضلة والدفتر' },
    title: 'صندوق الأفكار والإلهام',
    subtitle: 'اكتشف أفكار وجبات تناسب مزاجك ووقتك ومخزون الثلاجة، واحفظ بطاقاتك المفضلة.',
    subTabs: {
      c1: 'الأفكار',
      c2: 'المفضلة والدفتر',
      p2: 'قائمة التسوق',
    },
    c1Title: 'فلاتر الرغبة والاقتراحات',
    c1Subtitle: 'اختر الطابع المناسب أو الحد الأقصى للوقت لتجديد أفكارك اليومية.',
    c2Title: 'البطاقات المحفوظة وملاحظاتك',
    c2Subtitle: 'تُحفظ أفكارك محلياً بأمان داخل التطبيق وتكون جاهزة للطباعة.',
    searchPlaceholder: 'ابحث بكلمة مفتاحية أو مكوّن…',
    surpriseButton: 'اقترح لي فكرة',
    moodsLabel: 'رغبة اليوم',
    moods: {
      all: 'الكل',
      quick: 'سريع (20 د فأقل)',
      antiwaste: 'مضاد للهدر',
      budget: 'اقتصادي',
      protein: 'غني بالبروتين',
      spicy: 'متبل وحار',
      comfort: 'دافئ ومريح',
    },
    maxTimeLabel: 'الوقت الأقصى',
    maxTimeAny: 'بدون تحديد',
    maxTimeValue: (m) => `${m} د فأقل`,
    allCategories: 'الكل',
    minutesShort: 'د',
    resultsCount: (n) => `${n} فكرة`,
    emptyResults: 'لا توجد أفكار مطابقة لهذه الخيارات حالياً.',
    resetFilters: 'إعادة الضبط',
    tiles: {
      time: 'الوقت',
      stock: 'المخزون',
      level: 'المستوى',
    },
    difficulty: {
      easy: 'سهل',
      medium: 'متوسط',
    },
    badges: {
      ready: 'جاهز',
      partial: 'جزئي',
      toBuy: 'يحتاج نواقص',
    },
    actions: {
      saveIdea: 'حفظ',
      savedIdea: 'محفوظة',
      removeSaved: 'إزالة',
      speak: 'استماع',
      stopSpeak: 'إيقاف',
      sendMissingToP2: 'النواقص ← التسوق',
      goToA1: 'الثلاجة',
      goToA3: 'الوصفات السريعة',
      goToA4: 'التصدير',
      goToP2: 'قائمة التسوق',
      printCards: 'طباعة البطاقات',
      addNote: 'إضافة ملاحظة',
    },
    audioCues: {
      title: 'تنبيهات الطبخ الصوتية',
      prep: 'تنبيه التحضير',
      oven: 'تنبيه الفرن',
      done: 'تنبيه الانتهاء',
      played: () => 'تم تشغيل التنبيه الصوتي.',
      skipped: () => 'الملف الصوتي غير متوفر حالياً — تم التخطي بدون أخطاء.',
    },
    studio: {
      emptySaved: 'لا توجد أفكار محفوظة بعد. اضغط على «حفظ» في أي بطاقة أعلاه.',
      noteLabel: 'ملاحظة أو فكرة شخصية',
      notePlaceholder: 'مثال: تجربة الشكشوكة مع الجبن الأبيض…',
      notesTitle: 'ملاحظات الإلهام',
      storageNote: 'يتم الحفظ محلياً داخل الذاكرة المعزولة للتطبيق فقط.',
    },
    feedback: {
      saved: (title) => `تم حفظ «${title}» في المفضلة.`,
      unsaved: (title) => `تمت إزالة «${title}» من المفضلة.`,
      surprised: (title) => `اقتراح اليوم: «${title}».`,
      sentMissing: (n) => `تم إرسال ${n} مكوّن إلى قائمة التسوق.`,
      noMissing: 'جميع المكونات متوفرة حالياً في مخزون الثلاجة.',
      noteAdded: 'تم حفظ الملاحظة بنجاح.',
      speechUnavailable: 'القراءة الصوتية غير متاحة في هذا المتصفح.',
    },
  },
  en: {
    codeBadge: 'Ideas',
    subNavAria: 'Ideas tab sections',
    sectionCodes: { c1: 'Ideas', c2: 'Studio & favorites' },
    title: 'Gourmet ideas & inspiration',
    subtitle: 'Find meal ideas matched to your mood, time, and fridge stock, then save favorite cards.',
    subTabs: {
      c1: 'Ideas',
      c2: 'Studio & favorites',
      p2: 'Missing ingredients',
    },
    c1Title: 'Mood filters & suggestions',
    c1Subtitle: 'Pick a craving or max cooking time to spark fresh meal ideas.',
    c2Title: 'Saved cards & personal notes',
    c2Subtitle: 'Your local inspiration stored cleanly via window.KCStorage and ready to print.',
    searchPlaceholder: 'Filter by keyword or ingredient…',
    surpriseButton: 'Surprise me',
    moodsLabel: 'Current craving',
    moods: {
      all: 'All',
      quick: 'Quick (≤ 20 min)',
      antiwaste: 'Anti-waste',
      budget: 'Budget-friendly',
      protein: 'Protein-rich',
      spicy: 'Spiced',
      comfort: 'Comforting',
    },
    maxTimeLabel: 'Max time',
    maxTimeAny: 'Any time',
    maxTimeValue: (m) => `≤ ${m} min`,
    allCategories: 'All',
    minutesShort: 'min',
    resultsCount: (n) => `${n} idea${n === 1 ? '' : 's'}`,
    emptyResults: 'No ideas match your current selection.',
    resetFilters: 'Reset',
    tiles: {
      time: 'Time',
      stock: 'Stock',
      level: 'Level',
    },
    difficulty: {
      easy: 'Easy',
      medium: 'Medium',
    },
    badges: {
      ready: 'Ready',
      partial: 'Partial',
      toBuy: 'To buy',
    },
    actions: {
      saveIdea: 'Save',
      savedIdea: 'Saved',
      removeSaved: 'Remove',
      speak: 'Listen',
      stopSpeak: 'Stop',
      sendMissingToP2: 'Missing → List',
      goToA1: 'Fridge',
      goToA3: 'Recipes',
      goToA4: 'Export',
      goToP2: 'Missing ingredients',
      printCards: 'Print / PDF',
      addNote: 'Add note',
    },
    audioCues: {
      title: 'Audio cues',
      prep: 'Prep (prep.mp3)',
      oven: 'Oven (oven.mp3)',
      done: 'Done (done.mp3)',
      played: (file) => `Audio played: ${file}`,
      skipped: (file) => `File ${file} absent — skipped cleanly.`,
    },
    studio: {
      emptySaved: 'No saved ideas yet. Tap “Save” on any idea card to pin it here.',
      noteLabel: 'Personal note or twist',
      notePlaceholder: 'e.g. Try shakshuka topped with soft cheese…',
      notesTitle: 'Inspiration notes',
      storageNote: 'Saved exclusively via window.KCStorage (kc_saved_ideas, kc_idea_notes).',
    },
    feedback: {
      saved: (title) => `Saved “${title}” to your favorites.`,
      unsaved: (title) => `Removed “${title}” from favorites.`,
      surprised: (title) => `Today’s pick: “${title}”.`,
      sentMissing: (n) => `${n} missing ingredient${n === 1 ? '' : 's'} sent to Missing ingredients.`,
      noMissing: 'All ingredients are already available in your fridge.',
      noteAdded: 'Note saved to your collection.',
      speechUnavailable: 'Speech synthesis is unavailable in this browser.',
    },
  },
};
