import type { IngredientCategory } from '../types/fridge';
import type { LangCode } from '../types/shell';

export interface TabAI18nBundle {
  headerBadge: string;
  headerTitle: string;
  headerSubtitle: string;
  subNavAria: string;
  sectionCodes: {
    a1: string;
    a2: string;
    a3: string;
    a4: string;
  };
  sectionNav: {
    a1: string;
    a2: string;
    a3: string;
    a4: string;
    p2: string;
  };
  categories: Record<IngredientCategory, string>;
  a1: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    addCustom: string;
    quickAddLabel: string;
    scanButton: string;
    scanTitle: string;
    scanHelp: string;
    scanConfirm: string;
    scanCancel: string;
    scanEmpty: string;
    scanAddCustomPlaceholder: string;
    expiryLabel: string;
    priceLabel: string;
    autoRefLabel: string;
    removeAria: string;
    emptyStock: string;
    freshLabel: string;
    soonLabel: (daysLeft: number) => string;
    expiredLabel: string;
    allCategories: string;
    itemCount: (n: number) => string;
  };
  a2: {
    title: string;
    subtitle: string;
    currencyLabel: string;
    currencyNote: string;
    servingsLabel: string;
    servingsBadge: string;
    totalCost: string;
    costPerPerson: string;
    estimatedSavings: string;
    stockBreakdown: (fresh: number, soon: number, expired: number) => string;
  };
  a3: {
    title: string;
    subtitle: string;
    rotateButton: string;
    matchLabel: (pct: number) => string;
    prepTime: (min: number) => string;
    easy: string;
    medium: string;
    timerStart: string;
    timerPause: string;
    timerReset: string;
    timerDone: string;
    speak: string;
    stopSpeak: string;
    speechUnavailable: string;
    launchRecipe: string;
    modalIngredients: string;
    modalSteps: string;
    inStock: string;
    missing: string;
    sendRecipeMissing: string;
    close: string;
    rotationNote: string;
    timeTile: string;
    stockTile: string;
    timerTile: string;
  };
  a4: {
    title: string;
    subtitle: string;
    missingPreview: string;
    missingCount: (n: number) => string;
    noMissing: string;
    sendToP2: string;
    openP2: string;
    sentSuccess: (n: number) => string;
    exportsLabel: string;
    exportCsv: string;
    exportPdf: string;
    exportText: string;
    exportJson: string;
    exportEmail: string;
    copied: string;
    downloaded: string;
  };
  p2: {
    code: string;
    title: string;
    subtitle: string;
    backToFridge: string;
    addPlaceholder: string;
    addButton: string;
    clearChecked: string;
    empty: string;
    remaining: (n: number) => string;
    checkedTitle: string;
  };
}

export const TAB_A_I18N: Record<LangCode, TabAI18nBundle> = {
  fr: {
    headerBadge: 'Frigo & Cuisine',
    headerTitle: 'Frigo anti-gaspi & budget repas',
    headerSubtitle: 'Gérez votre stock, maîtrisez vos portions et transformez vos ingrédients avant péremption.',
    subNavAria: 'Sections de l’onglet Frigo',
    sectionCodes: {
      a1: 'Frigo',
      a2: 'Budget',
      a3: 'Recettes',
      a4: 'Export',
    },
    sectionNav: {
      a1: 'Frigo',
      a2: 'Budget',
      a3: 'Recettes',
      a4: 'Export',
      p2: 'Ingrédients manquants',
    },
    categories: {
      vegetables: 'Légumes',
      meat: 'Viandes',
      dairy: 'Produits laitiers',
      spices: 'Épices',
    },
    a1: {
      title: 'Gestion du frigo & inventaire dynamique',
      subtitle: 'Recherchez un ingrédient, utilisez les puces d’ajout rapide ou scannez une photo avec confirmation.',
      searchPlaceholder: 'Rechercher ou ajouter un ingrédient…',
      addCustom: 'Ajouter',
      quickAddLabel: 'Ajout rapide par catégorie',
      scanButton: 'Scanner frigo / ticket (Photo)',
      scanTitle: 'Confirmation des éléments détectés',
      scanHelp: 'Vérifiez et cochez les ingrédients à ajouter à votre inventaire avant validation.',
      scanConfirm: 'Confirmer l’ajout',
      scanCancel: 'Annuler',
      scanEmpty: 'Aucun article sélectionné.',
      scanAddCustomPlaceholder: 'Ajouter un article vu sur la photo…',
      expiryLabel: 'Péremption',
      priceLabel: 'Prix / unité',
      autoRefLabel: 'Réf.',
      removeAria: 'Retirer du stock',
      emptyStock: 'Votre frigo est vide. Ajoutez un ingrédient ci-dessus pour démarrer.',
      freshLabel: 'Frais',
      soonLabel: (d) => (d <= 0 ? 'J-0 · Aujourd’hui' : `J-${d} · Urgent`),
      expiredLabel: 'Périmé',
      allCategories: 'Tout',
      itemCount: (n) => `${n} article${n > 1 ? 's' : ''}`,
    },
    a2: {
      title: 'Calculateur budget & portions',
      subtitle: 'Ajustez le nombre de convives (1 à 12) et suivez le coût réel selon vos prix saisis.',
      currencyLabel: 'Devise (13 verrouillées)',
      currencyNote: 'Changement de symbole uniquement : aucune conversion automatique.',
      servingsLabel: 'Portions',
      servingsBadge: 'Portions (1–12)',
      totalCost: 'Coût total estimé',
      costPerPerson: 'Coût par personne',
      estimatedSavings: 'Économies anti-gaspi estimées',
      stockBreakdown: (f, s, e) => `${f} frais · ${s} urgent(s) · ${e} périmé(s)`,
    },
    a3: {
      title: '8 recettes phares & minuteurs',
      subtitle: 'Sélection rotative à chaque session avec correspondance frigo, lecture vocale et minuteur indépendant.',
      rotateButton: 'Nouvelle sélection (8)',
      matchLabel: (p) => `${p}% en stock`,
      prepTime: (m) => `${m} min`,
      easy: 'Facile',
      medium: 'Intermédiaire',
      timerStart: 'Démarrer',
      timerPause: 'Pause',
      timerReset: 'Reset',
      timerDone: 'Terminé',
      speak: 'Écouter',
      stopSpeak: 'Arrêter',
      speechUnavailable: 'Synthèse vocale indisponible sur ce navigateur.',
      launchRecipe: 'Lancer la recette',
      modalIngredients: 'Ingrédients ajustés',
      modalSteps: 'Étapes de préparation',
      inStock: 'En stock',
      missing: 'Manquant',
      sendRecipeMissing: 'Envoyer les ingrédients manquants',
      close: 'Fermer',
      rotationNote: 'Rotation mémorisée dans window.KCStorage (kc_last_seen_recipes).',
      timeTile: 'Temps',
      stockTile: 'Stock',
      timerTile: 'Minuteur',
    },
    a4: {
      title: 'Exports & passerelle ingrédients manquants',
      subtitle: 'Déduisez automatiquement votre stock et exportez votre bilan dans le format souhaité.',
      missingPreview: 'Ingrédients manquants détectés',
      missingCount: (n) => `${n} manquant${n > 1 ? 's' : ''}`,
      noMissing: 'Tous les ingrédients des recettes affichées sont déjà disponibles en stock.',
      sendToP2: 'Envoyer vers Ingrédients manquants',
      openP2: 'Ouvrir Ingrédients manquants',
      sentSuccess: (n) => `${n} ingrédient${n > 1 ? 's' : ''} envoyé${n > 1 ? 's' : ''} vers Ingrédients manquants.`,
      exportsLabel: 'Exporter ou partager',
      exportCsv: 'Export CSV',
      exportPdf: 'PDF imprimable',
      exportText: 'Copier texte',
      exportJson: 'Backup JSON',
      exportEmail: 'Envoyer par e-mail',
      copied: 'Résumé copié dans le presse-papiers.',
      downloaded: 'Téléchargement lancé.',
    },
    p2: {
      code: 'Achats',
      title: 'Ingrédients manquants',
      subtitle: 'Ingrédients manquants déduits automatiquement de votre stock frigo et classés par rayon.',
      backToFridge: 'Retour au Frigo',
      addPlaceholder: 'Ajouter un article manuel…',
      addButton: 'Ajouter',
      clearChecked: 'Retirer cochés',
      empty: 'Aucun ingrédient manquant. Envoyez vos manquants depuis l’onglet Export.',
      remaining: (n) => `${n} à acheter`,
      checkedTitle: 'Dans le caddie',
    },
  },
  ar: {
    headerBadge: 'الثلاجة والمطبخ',
    headerTitle: 'الثلاجة الذكية وميزانية الوجبات',
    headerSubtitle: 'أدر مخزونك وتحكم في الحصص واستفد من المكونات قبل انتهاء صلاحيتها.',
    subNavAria: 'أقسام تبويب الثلاجة',
    sectionCodes: {
      a1: 'الثلاجة',
      a2: 'الميزانية',
      a3: 'الوصفات',
      a4: 'التصدير',
    },
    sectionNav: {
      a1: 'الثلاجة',
      a2: 'الميزانية',
      a3: 'الوصفات',
      a4: 'التصدير',
      p2: 'المكونات الناقصة',
    },
    categories: {
      vegetables: 'خضروات',
      meat: 'لحوم',
      dairy: 'ألبان',
      spices: 'توابل',
    },
    a1: {
      title: 'إدارة الثلاجة والجرد الديناميكي',
      subtitle: 'ابحث عن مكوّن، أو استخدم الإضافة السريعة، أو صوّر الثلاجة/الفاتورة مع التأكيد اليدوي.',
      searchPlaceholder: 'ابحث عن مكوّن أو أضفه…',
      addCustom: 'إضافة',
      quickAddLabel: 'إضافة سريعة حسب الفئة',
      scanButton: 'مسح الثلاجة / الفاتورة (صورة)',
      scanTitle: 'تأكيد المكونات المقترحة',
      scanHelp: 'راجع وحدد المكونات التي ترغب في إضافتها إلى مخزونك قبل الحفظ.',
      scanConfirm: 'تأكيد الإضافة',
      scanCancel: 'إلغاء',
      scanEmpty: 'لم يتم تحديد أي عنصر.',
      scanAddCustomPlaceholder: 'أضف عنصراً ظهر في الصورة…',
      expiryLabel: 'الصلاحية',
      priceLabel: 'السعر / وحدة',
      autoRefLabel: 'مرجع',
      removeAria: 'إزالة من المخزون',
      emptyStock: 'ثلاجتك فارغة. أضف مكوّناً من الأعلى للبدء.',
      freshLabel: 'طازج',
      soonLabel: (d) => (d <= 0 ? 'اليوم · عاجل' : `باقي ${d} يوم`),
      expiredLabel: 'منتهي الصلاحية',
      allCategories: 'الكل',
      itemCount: (n) => `${n} عنصر`,
    },
    a2: {
      title: 'حاسبة الميزانية والحصص',
      subtitle: 'اضبط عدد الأفراد (1 إلى 12) وتابع التكلفة الحقيقية بناءً على الأسعار المدخلة.',
      currencyLabel: 'العملة (13 عملة مقفلة)',
      currencyNote: 'تغيير الرمز فقط دون أي تحويل تلقائي لأسعار الصرف.',
      servingsLabel: 'الحصص',
      servingsBadge: 'الحصص (1–12)',
      totalCost: 'التكلفة الإجمالية التقديرية',
      costPerPerson: 'التكلفة للشخص الواحد',
      estimatedSavings: 'التوفير التقديري من منع الهدر',
      stockBreakdown: (f, s, e) => `${f} طازج · ${s} عاجل · ${e} منتهي`,
    },
    a3: {
      title: '8 وصفات مميزة ومؤقتات',
      subtitle: 'تبديل تلقائي في كل جلسة مع نسبة التطابق والقراءة الصوتية ومؤقت مستقل لكل وصفة.',
      rotateButton: 'تبديل التشكيلة (8)',
      matchLabel: (p) => `متوفر ${p}%`,
      prepTime: (m) => `${m} د`,
      easy: 'سهل',
      medium: 'متوسط',
      timerStart: 'بدء',
      timerPause: 'إيقاف',
      timerReset: 'إعادة',
      timerDone: 'انتهى',
      speak: 'استماع',
      stopSpeak: 'إيقاف الصوت',
      speechUnavailable: 'القراءة الصوتية غير متاحة في هذا المتصفح.',
      launchRecipe: 'تشغيل الوصفة',
      modalIngredients: 'المكونات المعدّلة',
      modalSteps: 'خطوات التحضير',
      inStock: 'متوفر',
      missing: 'ناقص',
      sendRecipeMissing: 'إرسال النواقص إلى قائمة التسوق',
      close: 'إغلاق',
      rotationNote: 'يتم حفظ تبديل الوصفات تلقائياً داخل ذاكرة التطبيق المعزولة.',
      timeTile: 'الوقت',
      stockTile: 'المخزون',
      timerTile: 'المؤقت',
    },
    a4: {
      title: 'التصدير والربط مع قائمة التسوق',
      subtitle: 'اخصم مخزون الثلاجة تلقائياً وصدّر الملخص بالصيغة المناسبة لك.',
      missingPreview: 'المكونات الناقصة المكتشفة',
      missingCount: (n) => `${n} ناقص`,
      noMissing: 'جميع مكونات الوصفات المعروضة متوفرة حالياً في الثلاجة.',
      sendToP2: 'إرسال إلى قائمة التسوق',
      openP2: 'فتح قائمة التسوق',
      sentSuccess: (n) => `تم إرسال ${n} مكوّن إلى قائمة التسوق.`,
      exportsLabel: 'تصدير أو مشاركة',
      exportCsv: 'تصدير جدول بيانات',
      exportPdf: 'نسخة للطباعة',
      exportText: 'نسخ النص',
      exportJson: 'نسخة احتياطية',
      exportEmail: 'إرسال بالبريد',
      copied: 'تم نسخ الملخص إلى الحافظة.',
      downloaded: 'بدأ التنزيل.',
    },
    p2: {
      code: 'التسوق',
      title: 'المكونات الناقصة',
      subtitle: 'المكونات الناقصة مخصومة تلقائياً من مخزون الثلاجة ومصنفة حسب الأقسام.',
      backToFridge: 'العودة إلى الثلاجة',
      addPlaceholder: 'أضف عنصراً يدوياً…',
      addButton: 'إضافة',
      clearChecked: 'مسح المشتراة',
      empty: 'لا توجد مكونات ناقصة. أرسل النواقص من قسم التصدير.',
      remaining: (n) => `${n} للشراء`,
      checkedTitle: 'تمت إضافتها للعربة',
    },
  },
  en: {
    headerBadge: 'Fridge & Kitchen',
    headerTitle: 'Anti-waste fridge & meal budget',
    headerSubtitle: 'Track what you have, scale servings smartly, and cook ingredients before they expire.',
    subNavAria: 'Fridge tab sections',
    sectionCodes: {
      a1: 'Fridge',
      a2: 'Budget',
      a3: 'Recipes',
      a4: 'Export',
    },
    sectionNav: {
      a1: 'Fridge',
      a2: 'Budget',
      a3: 'Recipes',
      a4: 'Export',
      p2: 'Missing ingredients',
    },
    categories: {
      vegetables: 'Vegetables',
      meat: 'Meat',
      dairy: 'Dairy',
      spices: 'Spices',
    },
    a1: {
      title: 'Fridge management & dynamic inventory',
      subtitle: 'Search ingredients, tap quick-add chips, or scan a photo with manual confirmation.',
      searchPlaceholder: 'Search or add an ingredient…',
      addCustom: 'Add',
      quickAddLabel: 'Quick-add by category',
      scanButton: 'Scan fridge / receipt (Photo)',
      scanTitle: 'Confirm items to add',
      scanHelp: 'Review and check the ingredients you want added to your inventory before confirming.',
      scanConfirm: 'Confirm & add',
      scanCancel: 'Cancel',
      scanEmpty: 'No items selected.',
      scanAddCustomPlaceholder: 'Add an item seen in the photo…',
      expiryLabel: 'Expiry',
      priceLabel: 'Price / unit',
      autoRefLabel: 'Ref.',
      removeAria: 'Remove from stock',
      emptyStock: 'Your fridge is empty. Add an ingredient above to get started.',
      freshLabel: 'Fresh',
      soonLabel: (d) => (d <= 0 ? 'Use today' : `Use soon · ${d}d`),
      expiredLabel: 'Expired',
      allCategories: 'All',
      itemCount: (n) => `${n} item${n === 1 ? '' : 's'}`,
    },
    a2: {
      title: 'Budget & servings calculator',
      subtitle: 'Scale servings from 1 to 12 and track costs using optional manual unit prices.',
      currencyLabel: 'Currency (13 locked)',
      currencyNote: 'Symbol change only — no automatic FX conversion.',
      servingsLabel: 'Servings',
      servingsBadge: 'Servings (1–12)',
      totalCost: 'Estimated total cost',
      costPerPerson: 'Cost per person',
      estimatedSavings: 'Estimated anti-waste savings',
      stockBreakdown: (f, s, e) => `${f} fresh · ${s} use soon · ${e} expired`,
    },
    a3: {
      title: '8 featured recipes & timers',
      subtitle: 'Rotates each session with live fridge match %, speech readout, and per-card countdown timers.',
      rotateButton: 'Rotate selection (8)',
      matchLabel: (p) => `${p}% in stock`,
      prepTime: (m) => `${m} min`,
      easy: 'Easy',
      medium: 'Medium',
      timerStart: 'Start',
      timerPause: 'Pause',
      timerReset: 'Reset',
      timerDone: 'Done',
      speak: 'Read',
      stopSpeak: 'Stop',
      speechUnavailable: 'Speech synthesis is not available in this browser.',
      launchRecipe: 'Launch recipe',
      modalIngredients: 'Scaled ingredients',
      modalSteps: 'Preparation steps',
      inStock: 'In stock',
      missing: 'Missing',
      sendRecipeMissing: 'Send missing ingredients',
      close: 'Close',
      rotationNote: 'Session rotation stored via window.KCStorage (kc_last_seen_recipes).',
      timeTile: 'Time',
      stockTile: 'In stock',
      timerTile: 'Timer',
    },
    a4: {
      title: 'Exports & missing ingredients bridge',
      subtitle: 'Automatically deduct fridge stock and export your summary in any format.',
      missingPreview: 'Missing ingredients detected',
      missingCount: (n) => `${n} missing`,
      noMissing: 'All ingredients for the active recipes are already in stock.',
      sendToP2: 'Send to Missing ingredients',
      openP2: 'Open Missing ingredients',
      sentSuccess: (n) => `${n} ingredient${n === 1 ? '' : 's'} sent to Missing ingredients.`,
      exportsLabel: 'Export or share',
      exportCsv: 'Export CSV',
      exportPdf: 'Printable PDF',
      exportText: 'Copy text',
      exportJson: 'JSON backup',
      exportEmail: 'Send by email',
      copied: 'Summary copied to clipboard.',
      downloaded: 'Download started.',
    },
    p2: {
      code: 'Shopping',
      title: 'Missing ingredients',
      subtitle: 'Missing ingredients deducted from your fridge stock and grouped by aisle.',
      backToFridge: 'Back to Fridge',
      addPlaceholder: 'Add manual item…',
      addButton: 'Add',
      clearChecked: 'Clear checked',
      empty: 'No missing ingredients yet. Send missing items from Export.',
      remaining: (n) => `${n} remaining`,
      checkedTitle: 'In cart',
    },
  },
};
