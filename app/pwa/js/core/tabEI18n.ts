import type { LangCode } from '../types/shell';

export interface TabEI18nBundle {
  codeBadge: string;
  subNavAria: string;
  sectionCodes: {
    e1: string;
    e2: string;
    e3: string;
  };
  title: string;
  subtitle: string;
  subTabs: {
    e1: string;
    e2: string;
    e3: string;
    p2: string;
  };
  e1Title: string;
  e1Subtitle: string;
  e2Title: string;
  e2Subtitle: string;
  e3Title: string;
  e3Subtitle: string;
  ageBadge: (range: string) => string;
  minutesShort: string;
  stepsLabel: string;
  completedBadge: string;
  tiles: {
    time: string;
    level: string;
    timer: string;
  };
  levels: {
    little: string;
    junior: string;
  };
  actions: {
    timerStart: string;
    timerPause: string;
    timerReset: string;
    markDone: string;
    doneSaved: string;
    speak: string;
    stopSpeak: string;
    goToA1: string;
    goToA3: string;
    goToA4: string;
    goToP2: string;
    resetQuiz: string;
    nextQuestion: string;
    sendIngredientsP2: string;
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
  quiz: {
    progress: (current: number, total: number) => string;
    scoreLabel: (score: number, total: number) => string;
    correct: string;
    wrong: string;
    finishedTitle: string;
    finishedText: (score: number, total: number) => string;
  };
  safety: {
    parentalLockLabel: string;
    parentalLockOn: string;
    parentalLockOff: string;
    parentalHint: string;
    rulesTitle: string;
    rules: string[];
  };
  storageNote: string;
  feedback: {
    workshopDone: (title: string) => string;
    sentToP2: (n: number) => string;
    noMissing: string;
  };
}

export const TAB_E_I18N: Record<LangCode, TabEI18nBundle> = {
  fr: {
    codeBadge: 'Kids',
    subNavAria: 'Sections de l’espace Kids',
    sectionCodes: { e1: 'Atelier KIDS', e2: 'Étapes Guidées', e3: 'Sécurité parentale' },
    title: 'Espace Kids — Ateliers juniors',
    subtitle: 'Recettes ludiques sans risque, minuteurs visuels avec repères audio, quiz culinaire et contrôle parental.',
    subTabs: {
      e1: 'Atelier KIDS',
      e2: 'Étapes Guidées',
      e3: 'Sécurité parentale',
      p2: 'Ingrédients manquants',
    },
    e1Title: 'Ateliers guidés & minuteurs visuels',
    e1Subtitle: 'Des recettes faciles à réaliser en famille avec lecture vocale adaptée et suivi des réussites.',
    e2Title: 'Petit quiz des chefs juniors',
    e2Subtitle: 'Testez vos connaissances sur les légumes, la fraîcheur et les bons gestes anti-gaspi.',
    e3Title: 'Contrôle parental & règles de sécurité',
    e3Subtitle: 'Activez le rappel d’accompagnement adulte avant toute cuisson ou découpe.',
    ageBadge: (range) => `${range} ans`,
    minutesShort: 'min',
    stepsLabel: 'Étapes faciles',
    completedBadge: 'Réussi',
    tiles: {
      time: 'Temps',
      level: 'Niveau',
      timer: 'Minuteur',
    },
    levels: {
      little: 'Tout-petits',
      junior: 'Junior',
    },
    actions: {
      timerStart: 'Démarrer',
      timerPause: 'Pause',
      timerReset: 'Reset',
      markDone: 'Atelier réussi',
      doneSaved: 'Validé',
      speak: 'Écouter',
      stopSpeak: 'Arrêter',
      goToA1: 'Frigo',
      goToA3: 'Recettes',
      goToA4: 'Export',
      goToP2: 'Ingrédients manquants',
      resetQuiz: 'Rejouer le quiz',
      nextQuestion: 'Question suivante',
      sendIngredientsP2: 'Ingrédients manquants',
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
    quiz: {
      progress: (current, total) => `Question ${current} / ${total}`,
      scoreLabel: (score, total) => `Score : ${score} / ${total}`,
      correct: 'Bravo ! Bonne réponse.',
      wrong: 'Presque ! Retiens bien l’astuce ci-dessus.',
      finishedTitle: 'Bravo jeune chef !',
      finishedText: (score, total) => `Tu as obtenu ${score} sur ${total}. Ton score est sauvegardé localement.`,
    },
    safety: {
      parentalLockLabel: 'Mode accompagnement adulte',
      parentalLockOn: 'Activé — un adulte valide chaque étape chaude ou coupante.',
      parentalLockOff: 'Désactivé — recommandé pour les moins de 10 ans.',
      parentalHint: 'Préférence mémorisée dans window.KCStorage (kc_kids_parental_mode).',
      rulesTitle: 'Check-list sécurité en cuisine',
      rules: [
        'Se laver les mains à l’eau tiède et au savon avant de commencer.',
        'Confier le four, les plaques et les couteaux pointus à un adulte.',
        'Tourner les manches de casseroles vers l’intérieur du plan de travail.',
        'Ranger les ingrédients frais au réfrigérateur dès la fin de l’atelier.',
      ],
    },
    storageNote: 'Isolation mémoire stricte via window.KCStorage (kc_kids_completed, kc_kids_quiz_score, kc_kids_parental_mode).',
    feedback: {
      workshopDone: (title) => `Bravo ! « ${title} » est marqué comme réussi.`,
      sentToP2: (n) => `${n} ingrédient${n > 1 ? 's' : ''} envoyé${n > 1 ? 's' : ''} vers Ingrédients manquants.`,
      noMissing: 'Tous les ingrédients de cet atelier sont déjà dans le frigo.',
    },
  },
  ar: {
    codeBadge: 'ركن الصغار',
    subNavAria: 'أقسام ركن الصغار',
    sectionCodes: { e1: 'ركن الصغار', e2: 'خطوات موجّهة', e3: 'الأمان والرقابة' },
    title: 'ركن الصغار — ورش الطبخ الممتعة',
    subtitle: 'وصفات سهلة وآمنة للأطفال مع مؤقتات بصرية وتنبيهات صوتية ومسابقات تعليمية وإشراف عائلي.',
    subTabs: {
      e1: 'ركن الصغار',
      e2: 'خطوات موجّهة',
      e3: 'الأمان والرقابة',
      p2: 'قائمة التسوق',
    },
    e1Title: 'ورش تعليمية مع مؤقت بصري',
    e1Subtitle: 'خطوات بسيطة مناسبة للعائلة مع قراءة صوتية واضحة وتتبع الإنجازات.',
    e2Title: 'مسابقة الطهاة الصغار',
    e2Subtitle: 'اختبر معلوماتك حول الخضروات والطزاجة وتقليل هدر الطعام.',
    e3Title: 'الإشراف العائلي وقواعد السلامة',
    e3Subtitle: 'فعّل تذكير مرافقة الكبار قبل استخدام الحرارة أو الأدوات الحادة.',
    ageBadge: (range) => `${range} سنوات`,
    minutesShort: 'د',
    stepsLabel: 'خطوات سهلة',
    completedBadge: 'مكتمل',
    tiles: {
      time: 'الوقت',
      level: 'المستوى',
      timer: 'المؤقت',
    },
    levels: {
      little: 'للصغار',
      junior: 'ناشئ',
    },
    actions: {
      timerStart: 'بدء',
      timerPause: 'إيقاف',
      timerReset: 'إعادة',
      markDone: 'تم الإنجاز',
      doneSaved: 'تم الحفظ',
      speak: 'استماع',
      stopSpeak: 'إيقاف',
      goToA1: 'الثلاجة',
      goToA3: 'الوصفات السريعة',
      goToA4: 'التصدير',
      goToP2: 'قائمة التسوق',
      resetQuiz: 'إعادة المسابقة',
      nextQuestion: 'السؤال التالي',
      sendIngredientsP2: 'المكونات ← التسوق',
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
    quiz: {
      progress: (current, total) => `السؤال ${current} من ${total}`,
      scoreLabel: (score, total) => `النتيجة: ${score} / ${total}`,
      correct: 'أحسنت! إجابة صحيحة.',
      wrong: 'محاولة جيدة! تذكّر المعلومة المفيدة.',
      finishedTitle: 'أحسنت أيها الشيف الصغير!',
      finishedText: (score, total) => `حصلت على ${score} من ${total}. تم حفظ نتيجتك محلياً.`,
    },
    safety: {
      parentalLockLabel: 'وضع مرافقة الكبار',
      parentalLockOn: 'مفعّل — يتابع أحد الوالدين كل خطوة ساخنة أو حادة.',
      parentalLockOff: 'غير مفعّل — يُنصح بتفعيله لمن هم دون العاشرة.',
      parentalHint: 'يُحفظ هذا التفضيل محلياً داخل ذاكرة التطبيق المعزولة فقط.',
      rulesTitle: 'قائمة التحقق للسلامة في المطبخ',
      rules: [
        'غسل اليدين بالماء والصابون قبل لمس المكونات.',
        'ترك استخدام الفرن والمواقد والسكاكين الحادة للكبار فقط.',
        'توجيه مقابض الأواني نحو داخل سطح العمل بعيداً عن الحافة.',
        'إعادة الأطعمة الطازجة إلى الثلاجة فور انتهاء الورشة.',
      ],
    },
    storageNote: 'يتم الحفظ محلياً داخل الذاكرة المعزولة للتطبيق فقط.',
    feedback: {
      workshopDone: (title) => `ممتاز! تم تسجيل إنجاز «${title}».`,
      sentToP2: (n) => `تم إرسال ${n} مكوّن إلى قائمة التسوق.`,
      noMissing: 'جميع مكونات هذه الورشة متوفرة بالفعل في الثلاجة.',
    },
  },
  en: {
    codeBadge: 'Kids',
    subNavAria: 'Kids space sections',
    sectionCodes: { e1: 'Kids workshop', e2: 'Guided steps', e3: 'Parental safety' },
    title: 'Kids space — Junior workshops',
    subtitle: 'Safe playful recipes, visual countdown timers with locked audio cues, culinary quiz, and parental supervision.',
    subTabs: {
      e1: 'Kids workshop',
      e2: 'Guided steps',
      e3: 'Parental safety',
      p2: 'Missing ingredients',
    },
    e1Title: 'Guided workshops & visual timers',
    e1Subtitle: 'Simple family-friendly recipes with voice readout and progress tracking.',
    e2Title: 'Junior chef quiz',
    e2Subtitle: 'Test your knowledge of veggies, freshness, and smart anti-waste habits.',
    e3Title: 'Parental controls & kitchen safety',
    e3Subtitle: 'Enable adult guidance reminders before any heat or sharp cutting step.',
    ageBadge: (range) => `Ages ${range}`,
    minutesShort: 'min',
    stepsLabel: 'Easy steps',
    completedBadge: 'Completed',
    tiles: {
      time: 'Time',
      level: 'Level',
      timer: 'Timer',
    },
    levels: {
      little: 'Little chef',
      junior: 'Junior',
    },
    actions: {
      timerStart: 'Start',
      timerPause: 'Pause',
      timerReset: 'Reset',
      markDone: 'Mark done',
      doneSaved: 'Done',
      speak: 'Listen',
      stopSpeak: 'Stop',
      goToA1: 'Fridge',
      goToA3: 'Recipes',
      goToA4: 'Export',
      goToP2: 'Missing ingredients',
      resetQuiz: 'Play again',
      nextQuestion: 'Next question',
      sendIngredientsP2: 'Missing ingredients',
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
    quiz: {
      progress: (current, total) => `Question ${current} / ${total}`,
      scoreLabel: (score, total) => `Score: ${score} / ${total}`,
      correct: 'Great job! That is correct.',
      wrong: 'Nice try! Remember this helpful kitchen tip.',
      finishedTitle: 'Well done, junior chef!',
      finishedText: (score, total) => `You scored ${score} out of ${total}. Saved locally.`,
    },
    safety: {
      parentalLockLabel: 'Adult supervision mode',
      parentalLockOn: 'On — an adult approves every hot or sharp step.',
      parentalLockOff: 'Off — recommended for ages under 10.',
      parentalHint: 'Preference saved via window.KCStorage (kc_kids_parental_mode).',
      rulesTitle: 'Kitchen safety checklist',
      rules: [
        'Wash hands with warm water and soap before touching food.',
        'Let adults handle ovens, stoves, and sharp knives.',
        'Turn pot handles inward away from the counter edge.',
        'Put fresh ingredients back into the fridge right after cooking.',
      ],
    },
    storageNote: 'Strict isolated storage via window.KCStorage (kc_kids_completed, kc_kids_quiz_score, kc_kids_parental_mode).',
    feedback: {
      workshopDone: (title) => `Awesome! “${title}” marked as completed.`,
      sentToP2: (n) => `${n} ingredient${n === 1 ? '' : 's'} sent to Missing ingredients.`,
      noMissing: 'All ingredients for this workshop are already in your fridge.',
    },
  },
};
