import type { LangCode } from '../types/shell';

export interface TabBI18nBundle {
  codeBadge: string;
  subNavAria: string;
  sectionCodes: {
    b1: string;
    b2: string;
    b3: string;
  };
  minutesShort: string;
  title: string;
  subtitle: string;
  subTabs: {
    b1: string;
    b2: string;
    b3: string;
    p2: string;
  };
  viewMode: {
    recipes: string;
    ingredients: string;
  };
  searchPlaceholder: string;
  allCategories: string;
  availabilityLabel: string;
  availability: {
    all: string;
    ready: string;
    partial: string;
  };
  sortLabel: string;
  sort: {
    stock: string;
    time: string;
    name: string;
  };
  layout: {
    grid: string;
    list: string;
  };
  resultsCount: (n: number) => string;
  emptyResults: string;
  resetFilters: string;
  b1Title: string;
  b2Title: string;
  b3Title: string;
  b3Subtitle: string;
  stockReady: string;
  stockPartial: string;
  stockMissing: string;
  tiles: {
    time: string;
    stock: string;
    difficulty: string;
    servings: string;
    shelfLife: string;
    refPrice: string;
    unit: string;
  };
  daysUnit: (d: number) => string;
  actions: {
    openSheet: string;
    addToFridge: string;
    addToP2: string;
    sendMissingToP2: string;
    goToA1: string;
    goToA3: string;
    goToA4: string;
    goToP2: string;
    closeSheet: string;
  };
  detail: {
    noSelection: string;
    servingsLabel: string;
    ingredientsTitle: string;
    stepsTitle: string;
    inStock: string;
    missing: string;
    speak: string;
    stopSpeak: string;
    speechUnavailable: string;
    audioCuesTitle: string;
    audioPrep: string;
    audioOven: string;
    audioDone: string;
    audioPlayed: (file: string) => string;
    audioSkipped: (file: string) => string;
  };
  feedback: {
    addedToFridge: (name: string) => string;
    addedToP2: (name: string) => string;
    sentMissing: (n: number) => string;
    noMissing: string;
  };
  difficulty: {
    easy: string;
    medium: string;
  };
  inFridgeBadge: string;
  notInFridgeBadge: string;
  priceNote: string;
}

export const TAB_B_I18N: Record<LangCode, TabBI18nBundle> = {
  fr: {
    codeBadge: 'Catalogue',
    subNavAria: 'Sections du catalogue',
    sectionCodes: {
      b1: 'Recherche',
      b2: 'Répertoire',
      b3: 'Fiches Recettes',
    },
    minutesShort: 'min',
    title: 'Catalogue & idées recettes',
    subtitle: 'Recherche multicritère FR/AR/EN, répertoire synchronisé avec votre stock et fiche recette détaillée avec portions 1–12.',
    subTabs: {
      b1: 'Recherche',
      b2: 'Répertoire',
      b3: 'Fiches Recettes',
      p2: 'Ingrédients manquants',
    },
    viewMode: {
      recipes: 'Recettes (16)',
      ingredients: 'Ingrédients (28)',
    },
    searchPlaceholder: 'Rechercher en FR, AR ou EN (titre, ingrédient…)…',
    allCategories: 'Tout',
    availabilityLabel: 'Disponibilité',
    availability: {
      all: 'Toutes',
      ready: 'En stock (≥ 60%)',
      partial: 'À compléter (< 60%)',
    },
    sortLabel: 'Trier par',
    sort: {
      stock: 'Pertinence (% stock)',
      time: 'Temps croissant',
      name: 'Nom A → Z',
    },
    layout: {
      grid: 'Grille',
      list: 'Liste',
    },
    resultsCount: (n) => `${n} résultat${n > 1 ? 's' : ''}`,
    emptyResults: 'Aucun élément ne correspond à vos filtres actuels.',
    resetFilters: 'Réinitialiser les filtres',
    b1Title: 'Recherche & filtres catalogue',
    b2Title: 'Répertoire filtré',
    b3Title: 'Fiche recette interactive',
    b3Subtitle: 'Ajustez les portions (1–12), écoutez les étapes et déclenchez vos repères audio de cuisson.',
    stockReady: 'Prêt',
    stockPartial: 'Partiel',
    stockMissing: 'À acheter',
    tiles: {
      time: 'Temps',
      stock: 'Stock',
      difficulty: 'Niveau',
      servings: 'Portions',
      shelfLife: 'Durée',
      refPrice: 'Prix réf.',
      unit: 'Unité',
    },
    daysUnit: (d) => `${d} j`,
    actions: {
      openSheet: 'Voir la fiche',
      addToFridge: 'Ajouter au frigo',
      addToP2: '+ Manquants',
      sendMissingToP2: 'Manquants → Liste',
      goToA1: 'Frigo',
      goToA3: 'Recettes',
      goToA4: 'Export',
      goToP2: 'Ingrédients manquants',
      closeSheet: 'Réduire',
    },
    detail: {
      noSelection: 'Sélectionnez une recette dans le répertoire pour afficher sa fiche détaillée.',
      servingsLabel: 'Portions (1–12)',
      ingredientsTitle: 'Ingrédients ajustés',
      stepsTitle: 'Étapes de préparation',
      inStock: 'En stock',
      missing: 'Manquant',
      speak: 'Écouter la recette',
      stopSpeak: 'Arrêter la lecture',
      speechUnavailable: 'Synthèse vocale indisponible sur ce navigateur.',
      audioCuesTitle: 'Repères audio verrouillés',
      audioPrep: 'Préparation (prep.mp3)',
      audioOven: 'Four (oven.mp3)',
      audioDone: 'Terminé (done.mp3)',
      audioPlayed: (file) => `Lecture audio lancée : ${file}`,
      audioSkipped: (file) => `Fichier ${file} absent ou bloqué — ignoré sans erreur.`,
    },
    feedback: {
      addedToFridge: (name) => `« ${name} » ajouté au frigo.`,
      addedToP2: (name) => `« ${name} » ajouté à la Ingrédients manquants.`,
      sentMissing: (n) => `${n} ingrédient${n > 1 ? 's' : ''} manquant${n > 1 ? 's' : ''} envoyé${n > 1 ? 's' : ''} vers Ingrédients manquants.`,
      noMissing: 'Tous les ingrédients sont déjà disponibles dans le frigo.',
    },
    difficulty: {
      easy: 'Facile',
      medium: 'Intermédiaire',
    },
    inFridgeBadge: 'En frigo',
    notInFridgeBadge: 'Absent',
    priceNote: 'Prix indicatifs affichés avec le symbole actif sans conversion automatique.',
  },
  ar: {
    codeBadge: 'الدليل والوصفات',
    subNavAria: 'أقسام الدليل',
    sectionCodes: {
      b1: 'البحث',
      b2: 'الدليل',
      b3: 'بطاقات الوصفات',
    },
    minutesShort: 'د',
    title: 'دليل الوصفات والأفكار',
    subtitle: 'بحث متعدد المعايير، فهرس متزامن مع مخزون الثلاجة وبطاقة وصفة تفاعلية (1–12 حصة).',
    subTabs: {
      b1: 'البحث',
      b2: 'الدليل',
      b3: 'بطاقات الوصفات',
      p2: 'قائمة التسوق',
    },
    viewMode: {
      recipes: 'الوصفات (16)',
      ingredients: 'المكونات (28)',
    },
    searchPlaceholder: 'ابحث بالعربية أو الفرنسية أو الإنجليزية (عنوان أو مكوّن)…',
    allCategories: 'الكل',
    availabilityLabel: 'التوفر',
    availability: {
      all: 'الكل',
      ready: 'متوفر (60% فأكثر)',
      partial: 'يحتاج نواقص (أقل من 60%)',
    },
    sortLabel: 'الترتيب حسب',
    sort: {
      stock: 'الأكثر توفراً',
      time: 'الأسرع وقتاً',
      name: 'الاسم أبجدياً',
    },
    layout: {
      grid: 'شبكة',
      list: 'قائمة',
    },
    resultsCount: (n) => `${n} نتيجة`,
    emptyResults: 'لا توجد عناصر مطابقة لمعايير البحث الحالية.',
    resetFilters: 'إعادة ضبط الفلاتر',
    b1Title: 'البحث وفلاتر الدليل',
    b2Title: 'نتائج الدليل',
    b3Title: 'بطاقة الوصفة التفاعلية',
    b3Subtitle: 'اضبط الحصص (1–12)، واستمع للخطوات، وشغّل التنبيهات الصوتية للطبخ.',
    stockReady: 'جاهز',
    stockPartial: 'جزئي',
    stockMissing: 'للشراء',
    tiles: {
      time: 'الوقت',
      stock: 'المخزون',
      difficulty: 'المستوى',
      servings: 'الحصص',
      shelfLife: 'الصلاحية',
      refPrice: 'السعر',
      unit: 'الوحدة',
    },
    daysUnit: (d) => `${d} ي`,
    actions: {
      openSheet: 'عرض البطاقة',
      addToFridge: '+ الثلاجة',
      addToP2: '+ التسوق',
      sendMissingToP2: 'النواقص ← التسوق',
      goToA1: 'فتح الثلاجة',
      goToA3: 'الوصفات السريعة',
      goToA4: 'التصدير',
      goToP2: 'قائمة التسوق',
      closeSheet: 'إخفاء',
    },
    detail: {
      noSelection: 'اختر وصفة من الدليل لعرض تفاصيلها الكاملة.',
      servingsLabel: 'الحصص (1–12)',
      ingredientsTitle: 'المكونات المعدّلة',
      stepsTitle: 'خطوات التحضير',
      inStock: 'متوفر',
      missing: 'ناقص',
      speak: 'استماع',
      stopSpeak: 'إيقاف القراءة',
      speechUnavailable: 'القراءة الصوتية غير متاحة في هذا المتصفح.',
      audioCuesTitle: 'التنبيهات الصوتية للطبخ',
      audioPrep: 'تنبيه التحضير',
      audioOven: 'تنبيه الفرن',
      audioDone: 'تنبيه الانتهاء',
      audioPlayed: () => 'تم تشغيل التنبيه الصوتي بنجاح.',
      audioSkipped: () => 'الملف الصوتي غير متاح حالياً — تم التخطي بدون أخطاء.',
    },
    feedback: {
      addedToFridge: (name) => `تمت إضافة «${name}» إلى مخزون الثلاجة.`,
      addedToP2: (name) => `تمت إضافة «${name}» إلى قائمة التسوق.`,
      sentMissing: (n) => `تم إرسال ${n} مكوّن ناقص إلى قائمة التسوق.`,
      noMissing: 'جميع المكونات متوفرة حالياً في مخزون الثلاجة.',
    },
    difficulty: {
      easy: 'سهل',
      medium: 'متوسط',
    },
    inFridgeBadge: 'في الثلاجة',
    notInFridgeBadge: 'غير متوفر',
    priceNote: 'تُعرض الأسعار بالرمز النشط فقط دون أي تحويل تلقائي للعملات.',
  },
  en: {
    codeBadge: 'Catalog',
    subNavAria: 'Catalog sections',
    sectionCodes: {
      b1: 'Search',
      b2: 'Directory',
      b3: 'Recipe cards',
    },
    minutesShort: 'min',
    title: 'Catalog & recipe ideas',
    subtitle: 'Trilingual multi-criteria search (FR/AR/EN), directory synced to fridge stock, and interactive recipe sheet with 1–12 servings.',
    subTabs: {
      b1: 'Search',
      b2: 'Directory',
      b3: 'Recipe cards',
      p2: 'Missing ingredients',
    },
    viewMode: {
      recipes: 'Recipes (16)',
      ingredients: 'Ingredients (28)',
    },
    searchPlaceholder: 'Search in FR, AR, or EN (title, ingredient…)…',
    allCategories: 'All',
    availabilityLabel: 'Availability',
    availability: {
      all: 'All',
      ready: 'In stock (≥ 60%)',
      partial: 'Needs items (< 60%)',
    },
    sortLabel: 'Sort by',
    sort: {
      stock: 'Relevance (% stock)',
      time: 'Shortest time',
      name: 'Name A → Z',
    },
    layout: {
      grid: 'Grid',
      list: 'List',
    },
    resultsCount: (n) => `${n} result${n === 1 ? '' : 's'}`,
    emptyResults: 'No catalog items match your current filters.',
    resetFilters: 'Reset filters',
    b1Title: 'Search & catalog filters',
    b2Title: 'Filtered directory',
    b3Title: 'Interactive recipe sheet',
    b3Subtitle: 'Adjust servings (1–12), listen to steps aloud, and test locked kitchen audio cues.',
    stockReady: 'Ready',
    stockPartial: 'Partial',
    stockMissing: 'To buy',
    tiles: {
      time: 'Time',
      stock: 'Stock',
      difficulty: 'Level',
      servings: 'Servings',
      shelfLife: 'Shelf life',
      refPrice: 'Ref. price',
      unit: 'Unit',
    },
    daysUnit: (d) => `${d}d`,
    actions: {
      openSheet: 'Open sheet',
      addToFridge: 'Add to fridge',
      addToP2: '+ Manquants',
      sendMissingToP2: 'Missing → List',
      goToA1: 'Fridge',
      goToA3: 'Recipes',
      goToA4: 'Export',
      goToP2: 'Missing ingredients',
      closeSheet: 'Collapse',
    },
    detail: {
      noSelection: 'Select a recipe from the directory to inspect its full card.',
      servingsLabel: 'Servings (1–12)',
      ingredientsTitle: 'Scaled ingredients',
      stepsTitle: 'Preparation steps',
      inStock: 'In stock',
      missing: 'Missing',
      speak: 'Read',
      stopSpeak: 'Stop reading',
      speechUnavailable: 'Speech synthesis is unavailable in this browser.',
      audioCuesTitle: 'Locked audio cues',
      audioPrep: 'Prep (prep.mp3)',
      audioOven: 'Oven (oven.mp3)',
      audioDone: 'Done (done.mp3)',
      audioPlayed: (file) => `Audio played: ${file}`,
      audioSkipped: (file) => `File ${file} absent or blocked — skipped cleanly.`,
    },
    feedback: {
      addedToFridge: (name) => `Added “${name}” to your fridge.`,
      addedToP2: (name) => `Added “${name}” to Missing ingredients.`,
      sentMissing: (n) => `${n} missing ingredient${n === 1 ? '' : 's'} sent to Missing ingredients.`,
      noMissing: 'All ingredients are already in your fridge.',
    },
    difficulty: {
      easy: 'Easy',
      medium: 'Medium',
    },
    inFridgeBadge: 'In fridge',
    notInFridgeBadge: 'Not stocked',
    priceNote: 'Reference prices shown with the active currency symbol without automatic FX conversion.',
  },
};
