import type { LangCode } from '../types/shell';

export interface TabFI18nBundle {
  codeBadge: string;
  subNavAria: string;
  sectionCodes: {
    f1: string;
    f2: string;
    f3: string;
  };
  title: string;
  subtitle: string;
  subTabs: {
    f1: string;
    f2: string;
    f3: string;
    p2: string;
  };
  f1Title: string;
  f1Subtitle: string;
  f2Title: string;
  f2Subtitle: string;
  f3Title: string;
  f3Subtitle: string;
  minutesShort: string;
  tiles: {
    time: string;
    temp: string;
    level: string;
  };
  levels: {
    core: string;
    pro: string;
  };
  pairingsTitle: string;
  substitutionsTitle: string;
  stockAvailable: string;
  stockMissing: string;
  servingsLabel: string;
  scaledIngredientsTitle: string;
  chefNotesTitle: string;
  chefNotePlaceholder: string;
  chefNotesEmpty: string;
  exportsTitle: string;
  actions: {
    speak: string;
    stopSpeak: string;
    saveFav: string;
    savedFav: string;
    addSwapToP2: string;
    addNote: string;
    remove: string;
    timerStart: string;
    timerPause: string;
    timerReset: string;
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
  storageNote: string;
  feedback: {
    favAdded: (title: string) => string;
    favRemoved: (title: string) => string;
    swapSentP2: (name: string) => string;
    noteAdded: string;
    copied: string;
    downloaded: string;
  };
}

export const TAB_F_I18N: Record<LangCode, TabFI18nBundle> = {
  fr: {
    codeBadge: 'Chef',
    subNavAria: 'Sections de l’onglet Chef',
    sectionCodes: { f1: 'Mode chef', f2: 'Accords & substituts', f3: 'Préparation & dressage' },
    title: 'Chef virtuel — Techniques & maîtrise',
    subtitle: 'Techniques de cuisson, accords de saveurs, substitutions futées, portions 1–12, audio multi-repères et exports complets.',
    subTabs: {
      f1: 'Mode chef',
      f2: 'Accords & substituts',
      f3: 'Préparation & dressage',
      p2: 'Ingrédients manquants',
    },
    f1Title: 'Fiches techniques de base & avancées',
    f1Subtitle: 'Chaque fiche inclut lecture vocale FR/AR/EN avec toggle Stop strict et repères audio verrouillés.',
    f2Title: 'Accords aromatiques & substitutions',
    f2Subtitle: 'Remplacez un ingrédient manquant sans gaspiller, en lien direct avec votre frigo.',
    f3Title: 'Calculateur portions (1–12), minuteur & exports',
    f3Subtitle: 'Ajustez vos quantités, notez vos réglages de chef et exportez en CSV, PDF, Texte, JSON ou e-mail.',
    minutesShort: 'min',
    tiles: {
      time: 'Durée',
      temp: 'Chaleur',
      level: 'Maîtrise',
    },
    levels: {
      core: 'Essentiel',
      pro: 'Avancé',
    },
    pairingsTitle: 'Accords de saveurs recommandés',
    substitutionsTitle: 'Substitutions intelligentes',
    stockAvailable: 'En stock',
    stockMissing: 'À acheter',
    servingsLabel: 'Portions (1–12)',
    scaledIngredientsTitle: 'Repères de base ajustés',
    chefNotesTitle: 'Carnets de réglages chef',
    chefNotePlaceholder: 'Ex. : Réduire la sauce tomate 12 min à feu doux avec une feuille de laurier…',
    chefNotesEmpty: 'Aucune note de chef enregistrée pour le moment.',
    exportsTitle: 'Exporter ou partager les fiches Chef',
    actions: {
      speak: 'Écouter',
      stopSpeak: 'Arrêter',
      saveFav: 'Garder',
      savedFav: 'Gardé',
      addSwapToP2: '+ Manquants',
      addNote: 'Ajouter',
      remove: 'Retirer',
      timerStart: 'Démarrer',
      timerPause: 'Pause',
      timerReset: 'Reset',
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
      title: 'Multi-repères audio verrouillés',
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
    storageNote: 'Persistance exclusive via window.KCStorage (kc_chef_favorites, kc_chef_notes, kc_servings).',
    feedback: {
      favAdded: (title) => `Technique « ${title} » ajoutée à vos favoris Chef.`,
      favRemoved: (title) => `Technique « ${title} » retirée.`,
      swapSentP2: (name) => `« ${name} » ajouté à la Ingrédients manquants.`,
      noteAdded: 'Note de chef enregistrée.',
      copied: 'Fiches Chef copiées dans le presse-papiers.',
      downloaded: 'Téléchargement lancé.',
    },
  },
  ar: {
    codeBadge: 'الشيف والتقنيات',
    subNavAria: 'أقسام الشيف والتقنيات',
    sectionCodes: { f1: 'وضع الشيف', f2: 'التناغم والبدائل', f3: 'التحضير والتقديم' },
    title: 'الشيف الافتراضي — التقنيات والمهارات',
    subtitle: 'تقنيات الطهي، تناغم النكهات، البدائل الذكية، ضبط الحصص (1–12)، تنبيهات صوتية وتصدير شامل.',
    subTabs: {
      f1: 'وضع الشيف',
      f2: 'التناغم والبدائل',
      f3: 'التحضير والتقديم',
      p2: 'قائمة التسوق',
    },
    f1Title: 'بطاقات تقنيات الطهي الأساسية والمتقدمة',
    f1Subtitle: 'تشمل كل بطاقة قراءة صوتية واضحة مع زر إيقاف فوري وتنبيهات طهي صوتية.',
    f2Title: 'تناغم النكهات والبدائل الذكية',
    f2Subtitle: 'استبدل أي مكوّن ناقص دون هدر مع التحقق المباشر من مخزون الثلاجة.',
    f3Title: 'ضبط الحصص (1–12) والمؤقت والتصدير',
    f3Subtitle: 'عدّل الكميات واحفظ ملاحظات الشيف وصدّرها بصيغ جدول بيانات أو للطباعة أو نص أو نسخة احتياطية أو بالبريد.',
    minutesShort: 'د',
    tiles: {
      time: 'المدة',
      temp: 'الحرارة',
      level: 'المستوى',
    },
    levels: {
      core: 'أساسي',
      pro: 'متقدم',
    },
    pairingsTitle: 'توليفات النكهات الموصى بها',
    substitutionsTitle: 'البدائل الذكية للمكونات',
    stockAvailable: 'متوفر',
    stockMissing: 'للشراء',
    servingsLabel: 'الحصص (1–12)',
    scaledIngredientsTitle: 'مقادير أساسية معدّلة',
    chefNotesTitle: 'ملاحظات وضبط الشيف',
    chefNotePlaceholder: 'مثال: ترك صلصة الطماطم تتسبك 12 دقيقة على نار هادئة…',
    chefNotesEmpty: 'لا توجد ملاحظات مسجلة للشيف حالياً.',
    exportsTitle: 'تصدير أو مشاركة بطاقات الشيف',
    actions: {
      speak: 'استماع',
      stopSpeak: 'إيقاف',
      saveFav: 'حفظ',
      savedFav: 'محفوظة',
      addSwapToP2: '+ التسوق',
      addNote: 'إضافة',
      remove: 'حذف',
      timerStart: 'بدء',
      timerPause: 'إيقاف',
      timerReset: 'إعادة',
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
      title: 'تنبيهات الطبخ الصوتية المتعددة',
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
    storageNote: 'يتم الحفظ حصرياً داخل الذاكرة المعزولة للتطبيق فقط.',
    feedback: {
      favAdded: (title) => `تم حفظ تقنية «${title}» في مفضلة الشيف.`,
      favRemoved: (title) => `تمت إزالة تقنية «${title}».`,
      swapSentP2: (name) => `تمت إضافة «${name}» إلى قائمة التسوق.`,
      noteAdded: 'تم حفظ ملاحظة الشيف بنجاح.',
      copied: 'تم نسخ ملخص الشيف إلى الحافظة.',
      downloaded: 'بدأ تنزيل الملف.',
    },
  },
  en: {
    codeBadge: 'Chef',
    subNavAria: 'Chef tab sections',
    sectionCodes: { f1: 'Chef mode', f2: 'Pairings & swaps', f3: 'Prep & plating' },
    title: 'Virtual chef — Techniques & craft',
    subtitle: 'Cooking techniques, flavor pairings, smart substitutions, 1–12 servings scaling, multi-cue audio, and full exports.',
    subTabs: {
      f1: 'Chef mode',
      f2: 'Pairings & swaps',
      f3: 'Prep & plating',
      p2: 'Missing ingredients',
    },
    f1Title: 'Core & advanced culinary techniques',
    f1Subtitle: 'Every card includes trilingual Web Speech with strict toggle-stop and locked audio cues.',
    f2Title: 'Flavor pairings & substitutions',
    f2Subtitle: 'Swap missing ingredients without waste, synced live with your fridge stock.',
    f3Title: 'Servings scaler (1–12), timer & exports',
    f3Subtitle: 'Scale base prep quantities, save chef notes, and export as CSV, PDF, text, JSON, or email.',
    minutesShort: 'min',
    tiles: {
      time: 'Time',
      temp: 'Heat',
      level: 'Level',
    },
    levels: {
      core: 'Core',
      pro: 'Advanced',
    },
    pairingsTitle: 'Recommended flavor pairings',
    substitutionsTitle: 'Smart ingredient swaps',
    stockAvailable: 'In stock',
    stockMissing: 'To buy',
    servingsLabel: 'Servings (1–12)',
    scaledIngredientsTitle: 'Scaled prep basics',
    chefNotesTitle: 'Chef adjustment notes',
    chefNotePlaceholder: 'e.g. Reduce tomato sauce gently for 12 min with a bay leaf…',
    chefNotesEmpty: 'No chef notes saved yet.',
    exportsTitle: 'Export or share Chef cards',
    actions: {
      speak: 'Listen',
      stopSpeak: 'Stop',
      saveFav: 'Save',
      savedFav: 'Saved',
      addSwapToP2: '+ Manquants',
      addNote: 'Add',
      remove: 'Remove',
      timerStart: 'Start',
      timerPause: 'Pause',
      timerReset: 'Reset',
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
      title: 'Multi-cue locked audio',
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
    storageNote: 'Exclusive persistence via window.KCStorage (kc_chef_favorites, kc_chef_notes, kc_servings).',
    feedback: {
      favAdded: (title) => `Saved technique “${title}” to Chef favorites.`,
      favRemoved: (title) => `Removed technique “${title}”.`,
      swapSentP2: (name) => `Added “${name}” to Missing ingredients.`,
      noteAdded: 'Chef note saved.',
      copied: 'Chef summary copied to clipboard.',
      downloaded: 'Download started.',
    },
  },
};
