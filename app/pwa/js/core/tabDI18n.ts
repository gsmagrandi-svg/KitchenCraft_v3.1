import type { LangCode } from '../types/shell';

export type DaySlotKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export interface TabDI18nBundle {
  codeBadge: string;
  subNavAria: string;
  sectionCodes: {
    d1: string;
    d2: string;
  };
  title: string;
  subtitle: string;
  subTabs: {
    d1: string;
    d2: string;
    p2: string;
  };
  d1Title: string;
  d1Subtitle: string;
  d2Title: string;
  d2Subtitle: string;
  favoritesTitle: string;
  favoritesEmpty: string;
  notesTitle: string;
  notesEmpty: string;
  notePlaceholder: string;
  noteCategoryLabel: string;
  noteCategories: {
    tip: string;
    twist: string;
    guest: string;
  };
  historyTitle: string;
  historyEmpty: string;
  historyCount: (n: number) => string;
  logRecipePlaceholder: string;
  logRecipeButton: string;
  clearHistory: string;
  plannerTitle: string;
  plannerSubtitle: string;
  dayLabels: Record<DaySlotKey, string>;
  plannerRecipeNone: string;
  plannerNotePlaceholder: string;
  plannerServingsLabel: string;
  minutesShort: string;
  actions: {
    addNote: string;
    pin: string;
    unpin: string;
    remove: string;
    markCooked: string;
    speak: string;
    stopSpeak: string;
    sendMissingToP2: string;
    sendPlanMissingToP2: string;
    goToA1: string;
    goToA3: string;
    goToA4: string;
    goToP2: string;
    exportCsv: string;
    exportPdf: string;
    exportText: string;
    exportJson: string;
    exportEmail: string;
  };
  audioCues: {
    title: string;
    prep: string;
    oven: string;
    done: string;
    played: (file: string) => string;
    skipped: (file: string) => string;
  };
  ttsMessages: {
    unavailable: string;
    noArabicVoice: string;
    error: string;
  };
  exportsTitle: string;
  storageNote: string;
  feedback: {
    noteAdded: string;
    noteDeleted: string;
    favoriteRemoved: (title: string) => string;
    historyAdded: (title: string) => string;
    historyCleared: string;
    sentMissing: (n: number) => string;
    noMissing: string;
    copied: string;
    downloaded: string;
  };
}

export const TAB_D_I18N: Record<LangCode, TabDI18nBundle> = {
  fr: {
    codeBadge: 'Carnet',
    subNavAria: 'Sections du carnet & table partagée',
    sectionCodes: { d1: 'Carnet personnel', d2: 'Table partagée' },
    title: 'La table partagée & carnet perso',
    subtitle: 'Centralisez vos favoris, notes culinaires et historique, puis planifiez vos repas partagés.',
    subTabs: {
      d1: 'Carnet personnel',
      d2: 'Table partagée',
      p2: 'Ingrédients manquants',
    },
    d1Title: 'Carnet personnel : favoris, notes & historique',
    d1Subtitle: 'Tout est enregistré localement via window.KCStorage (favoris synchronisés avec l’onglet Idées).',
    d2Title: 'Table partagée & planification hebdomadaire',
    d2Subtitle: 'Assignez une recette à chaque jour, ajustez les convives et envoyez tous les ingrédients manquants vers Ingrédients manquants.',
    favoritesTitle: 'Recettes favorites',
    favoritesEmpty: 'Aucun favori enregistré. Sauvegardez une fiche depuis l’onglet Idées (C) pour la retrouver ici.',
    notesTitle: 'Notes culinaires',
    notesEmpty: 'Aucune note pour l’instant. Ajoutez une astuce, une variante ou une préférence de vos convives.',
    notePlaceholder: 'Ex. : Réduire le sel pour les enfants, servir avec du citron…',
    noteCategoryLabel: 'Catégorie',
    noteCategories: {
      tip: 'Astuce',
      twist: 'Variante',
      guest: 'Convives',
    },
    historyTitle: 'Historique de cuisine',
    historyEmpty: 'Aucune réalisation enregistrée. Marquez une recette comme cuisinée pour garder une trace.',
    historyCount: (n) => `${n} entrée${n > 1 ? 's' : ''}`,
    logRecipePlaceholder: 'Choisir une recette cuisinée…',
    logRecipeButton: 'Enregistrer',
    clearHistory: 'Vider l’historique',
    plannerTitle: 'Semainier de la table partagée',
    plannerSubtitle: 'Préparez vos repas entre proches et exportez votre carnet complet en CSV, PDF, Texte, JSON ou e-mail.',
    dayLabels: {
      mon: 'Lundi',
      tue: 'Mardi',
      wed: 'Mercredi',
      thu: 'Jeudi',
      fri: 'Vendredi',
      sat: 'Samedi',
      sun: 'Dimanche',
    },
    plannerRecipeNone: '— Aucune recette —',
    plannerNotePlaceholder: 'Invités ou note du repas…',
    plannerServingsLabel: 'Convives',
    minutesShort: 'min',
    actions: {
      addNote: 'Ajouter la note',
      pin: 'Épingler',
      unpin: 'Détacher',
      remove: 'Retirer',
      markCooked: 'Cuisiné',
      speak: 'Écouter',
      stopSpeak: 'Arrêter',
      sendMissingToP2: 'Manquants → Liste',
      sendPlanMissingToP2: 'Manquants semaine',
      goToA1: 'Frigo',
      goToA3: 'Recettes',
      goToA4: 'Export',
      goToP2: 'Ingrédients manquants',
      exportCsv: 'Export CSV',
      exportPdf: 'PDF imprimable',
      exportText: 'Copier texte',
      exportJson: 'Backup JSON',
      exportEmail: 'Envoyer par e-mail',
    },
    audioCues: {
      title: 'Repères audio verrouillés',
      prep: 'Préparation (prep.mp3)',
      oven: 'Four (oven.mp3)',
      done: 'Terminé (done.mp3)',
      played: (file) => `Lecture audio lancée : ${file}`,
      skipped: (file) => `Fichier ${file} absent — ignoré sans erreur.`,
    },
    ttsMessages: {
      unavailable: 'Synthèse vocale indisponible sur ce navigateur.',
      noArabicVoice: 'Aucune voix arabe installée sur cet appareil.',
      error: 'Lecture vocale interrompue sur ce navigateur.',
    },
    exportsTitle: 'Exporter ou partager le carnet',
    storageNote: 'Isolation mémoire stricte via window.KCStorage (kc_saved_ideas, kc_idea_notes, kc_cooking_history, kc_shared_table_plan).',
    feedback: {
      noteAdded: 'Note ajoutée au carnet.',
      noteDeleted: 'Note supprimée.',
      favoriteRemoved: (title) => `« ${title} » retiré des favoris.`,
      historyAdded: (title) => `« ${title} » ajouté à l’historique.`,
      historyCleared: 'Historique vidé.',
      sentMissing: (n) => `${n} ingrédient${n > 1 ? 's' : ''} envoyé${n > 1 ? 's' : ''} vers Ingrédients manquants.`,
      noMissing: 'Tous les ingrédients sont déjà disponibles dans le frigo.',
      copied: 'Carnet copié dans le presse-papiers.',
      downloaded: 'Téléchargement lancé.',
    },
  },
  ar: {
    codeBadge: 'دفتري والمائدة',
    subNavAria: 'أقسام الدفتر والمائدة المشتركة',
    sectionCodes: { d1: 'دفتري الشخصي', d2: 'المائدة المشتركة' },
    title: 'المائدة المشتركة والدفتر الشخصي',
    subtitle: 'اجمع وصفاتك المفضلة وملاحظاتك وسجل الطبخ، وخطط وجبات الأسبوع مع ربط مباشر بالمخزون وقائمة التسوق.',
    subTabs: {
      d1: 'دفتري الشخصي',
      d2: 'المائدة المشتركة',
      p2: 'قائمة التسوق',
    },
    d1Title: 'الدفتر الشخصي: المفضلة والملاحظات والسجل',
    d1Subtitle: 'يُحفظ كل شيء محلياً بأمان داخل الذاكرة المعزولة للتطبيق فقط.',
    d2Title: 'المائدة المشتركة وجدول الأسبوع',
    d2Subtitle: 'عيّن وصفة لكل يوم، واضبط عدد الضيوف، وأرسل جميع النواقص إلى قائمة التسوق.',
    favoritesTitle: 'الوصفات المفضلة',
    favoritesEmpty: 'لا توجد وصفات مفضلة بعد. احفظ أي بطاقة من تبويب الأفكار لتظهر هنا تلقائياً.',
    notesTitle: 'الملاحظات المطبخية',
    notesEmpty: 'لا توجد ملاحظات حالياً. أضف نصيحة أو تعديلاً أو تفضيلاً عائلياً.',
    notePlaceholder: 'مثال: تقليل الملح للأطفال، التقديم مع الليمون…',
    noteCategoryLabel: 'التصنيف',
    noteCategories: {
      tip: 'نصيحة',
      twist: 'تعديل',
      guest: 'الضيوف',
    },
    historyTitle: 'سجل الطبخ',
    historyEmpty: 'لا توجد وجبات مسجلة بعد. اضغط على «تم الطهي» لحفظها في السجل.',
    historyCount: (n) => `${n} سجل`,
    logRecipePlaceholder: 'اختر وصفة تم طهيها…',
    logRecipeButton: 'تسجيل',
    clearHistory: 'مسح السجل',
    plannerTitle: 'جدول المائدة الأسبوعي',
    plannerSubtitle: 'خطط وجباتك مع العائلة وصدّر دفترك بصيغة جدول بيانات أو للطباعة أو نسخ نص أو نسخة احتياطية أو بالبريد.',
    dayLabels: {
      mon: 'الاثنين',
      tue: 'الثلاثاء',
      wed: 'الأربعاء',
      thu: 'الخميس',
      fri: 'الجمعة',
      sat: 'السبت',
      sun: 'الأحد',
    },
    plannerRecipeNone: '— بدون وصفة —',
    plannerNotePlaceholder: 'الضيوف أو ملاحظة الوجبة…',
    plannerServingsLabel: 'الأفراد',
    minutesShort: 'د',
    actions: {
      addNote: 'إضافة ملاحظة',
      pin: 'تثبيت',
      unpin: 'إلغاء التثبيت',
      remove: 'حذف',
      markCooked: 'تم الطهي',
      speak: 'استماع',
      stopSpeak: 'إيقاف',
      sendMissingToP2: 'النواقص ← التسوق',
      sendPlanMissingToP2: 'نواقص الأسبوع ← التسوق',
      goToA1: 'الثلاجة',
      goToA3: 'الوصفات السريعة',
      goToA4: 'التصدير',
      goToP2: 'قائمة التسوق',
      exportCsv: 'تصدير جدول بيانات',
      exportPdf: 'نسخة للطباعة',
      exportText: 'نسخ النص',
      exportJson: 'نسخة احتياطية',
      exportEmail: 'إرسال بالبريد',
    },
    audioCues: {
      title: 'تنبيهات الطبخ الصوتية',
      prep: 'تنبيه التحضير',
      oven: 'تنبيه الفرن',
      done: 'تنبيه الانتهاء',
      played: () => 'تم تشغيل التنبيه الصوتي بنجاح.',
      skipped: () => 'الملف الصوتي غير متوفر حالياً — تم التخطي دون أخطاء.',
    },
    ttsMessages: {
      unavailable: 'القراءة الصوتية غير متاحة في هذا المتصفح.',
      noArabicVoice: 'لا يوجد صوت عربي على هذا الجهاز. في أندرويد ثبّت الصوت العربي من إعدادات «تحويل النص إلى كلام»، وفي ويندوز جرّب متصفح Edge ثم أعد المحاولة.',
      error: 'تعذر إكمال القراءة الصوتية على هذا المتصفح.',
    },
    exportsTitle: 'تصدير الدفتر أو مشاركته',
    storageNote: 'يتم الحفظ محلياً داخل الذاكرة المعزولة للتطبيق فقط دون أي إرسال خارجي.',
    feedback: {
      noteAdded: 'تمت إضافة الملاحظة إلى الدفتر الشخصي.',
      noteDeleted: 'تم حذف الملاحظة.',
      favoriteRemoved: (title) => `تمت إزالة «${title}» من المفضلة.`,
      historyAdded: (title) => `تم تسجيل «${title}» في سجل الطبخ.`,
      historyCleared: 'تم مسح سجل الطبخ.',
      sentMissing: (n) => `تم إرسال ${n} مكوّن إلى قائمة التسوق.`,
      noMissing: 'جميع المكونات متوفرة حالياً في مخزون الثلاجة.',
      copied: 'تم نسخ ملخص الدفتر إلى الحافظة.',
      downloaded: 'بدأ تنزيل الملف.',
    },
  },
  en: {
    codeBadge: 'Notebook',
    subNavAria: 'Notebook & shared table sections',
    sectionCodes: { d1: 'Personal notebook', d2: 'Shared table' },
    title: 'Shared table & personal notebook',
    subtitle: 'Manage favorites, culinary notes, and cooking history, then plan shared meals.',
    subTabs: {
      d1: 'Personal notebook',
      d2: 'Shared table',
      p2: 'Missing ingredients',
    },
    d1Title: 'Personal notebook: favorites, notes & history',
    d1Subtitle: 'Stored strictly locally via window.KCStorage and synced with the Ideas tab.',
    d2Title: 'Shared table & weekly planner',
    d2Subtitle: 'Assign a recipe to each day, adjust guests, and send all missing ingredients to Missing ingredients.',
    favoritesTitle: 'Favorite recipes',
    favoritesEmpty: 'No favorites saved yet. Bookmark a card from the Ideas tab (C) to see it here.',
    notesTitle: 'Culinary notes',
    notesEmpty: 'No notes yet. Save a cooking tip, twist, or guest preference.',
    notePlaceholder: 'e.g. Less salt for the kids, serve with fresh lemon…',
    noteCategoryLabel: 'Category',
    noteCategories: {
      tip: 'Tip',
      twist: 'Twist',
      guest: 'Guests',
    },
    historyTitle: 'Cooking history',
    historyEmpty: 'No cooked meals logged yet. Mark a recipe as cooked to keep track.',
    historyCount: (n) => `${n} entr${n === 1 ? 'y' : 'ies'}`,
    logRecipePlaceholder: 'Choose a cooked recipe…',
    logRecipeButton: 'Log meal',
    clearHistory: 'Clear history',
    plannerTitle: 'Weekly shared table',
    plannerSubtitle: 'Coordinate meals with family and export your notebook as CSV, PDF, text, JSON, or email.',
    dayLabels: {
      mon: 'Monday',
      tue: 'Tuesday',
      wed: 'Wednesday',
      thu: 'Thursday',
      fri: 'Friday',
      sat: 'Saturday',
      sun: 'Sunday',
    },
    plannerRecipeNone: '— No recipe —',
    plannerNotePlaceholder: 'Guests or meal note…',
    plannerServingsLabel: 'Guests',
    minutesShort: 'min',
    actions: {
      addNote: 'Add note',
      pin: 'Pin',
      unpin: 'Unpin',
      remove: 'Remove',
      markCooked: 'Cooked',
      speak: 'Listen',
      stopSpeak: 'Stop',
      sendMissingToP2: 'Missing → List',
      sendPlanMissingToP2: 'Week missing',
      goToA1: 'Fridge',
      goToA3: 'Recipes',
      goToA4: 'Export',
      goToP2: 'Missing ingredients',
      exportCsv: 'Export CSV',
      exportPdf: 'Printable PDF',
      exportText: 'Copy text',
      exportJson: 'JSON backup',
      exportEmail: 'Send by email',
    },
    audioCues: {
      title: 'Locked audio cues',
      prep: 'Prep (prep.mp3)',
      oven: 'Oven (oven.mp3)',
      done: 'Done (done.mp3)',
      played: (file) => `Audio played: ${file}`,
      skipped: (file) => `File ${file} absent — skipped cleanly.`,
    },
    ttsMessages: {
      unavailable: 'Speech synthesis is unavailable in this browser.',
      noArabicVoice: 'No Arabic voice is installed on this device.',
      error: 'Speech playback could not complete in this browser.',
    },
    exportsTitle: 'Export or share notebook',
    storageNote: 'Strict isolated storage via window.KCStorage (kc_saved_ideas, kc_idea_notes, kc_cooking_history, kc_shared_table_plan).',
    feedback: {
      noteAdded: 'Note added to your notebook.',
      noteDeleted: 'Note deleted.',
      favoriteRemoved: (title) => `Removed “${title}” from favorites.`,
      historyAdded: (title) => `Logged “${title}” in cooking history.`,
      historyCleared: 'Cooking history cleared.',
      sentMissing: (n) => `${n} missing ingredient${n === 1 ? '' : 's'} sent to Missing ingredients.`,
      noMissing: 'All ingredients are already available in your fridge.',
      copied: 'Notebook summary copied to clipboard.',
      downloaded: 'Download started.',
    },
  },
};
