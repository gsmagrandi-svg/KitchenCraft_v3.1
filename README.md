# README (FR_AR_EN) — 🍳 KitchenCraft v3.1

[Français](#français) · [العربية](#العربية) · [English](#english)

---

## Français

**Assistant culinaire intelligent & PWA anti-gaspillage alimentaire**

**KitchenCraft v3.1** est une application web progressive (PWA) moderne et autonome conçue pour transformer la cuisine du quotidien grâce à la gestion intelligente du réfrigérateur, la réduction du gaspillage et une accessibilité fluide sur mobile, tablette et ordinateur.

### ✨ Fonctionnalités clés
- **Frigo intelligent anti-gaspillage :** suivez les stocks périssables, surveillez les dates de péremption et obtenez des suggestions de recettes selon ce que vous avez déjà.
- **Trilingue & RTL natif :** prise en charge complète du **français (FR)**, de **l'arabe (AR)** avec mise en page `rtl` automatique et chiffres latins `0-9` (`numberingSystem: 'latn'`), et de **l'anglais (EN)**.
- **UI néo-tactile & règle « papier déchiré » :** esthétique artisanale chaleureuse avec 3 palettes dynamiques (`FR` Caméléon, `AR` Noi, `EN` Just Peachy) et bordures dentelées uniformisées sur tous les onglets et sous-vues.
- **Mode mains libres & synthèse vocale :** navigation assistée par la voix sans toucher l'écran (`Read` en EN, `استماع` synchrone en AR avec arrêt strict au 2e clic).
- **Minuterie électronique & audio verrouillé :** minuteur multi-onglets (`Chrono Cuisine`) avec les 6 fichiers MP3 (`prep.mp3`, `oven.mp3`, `done.mp3`, `Minuterie.mp3`, `Reset.mp3`, `Minuterie_finale.mp3`).
- **Budget repas & impact écologique :** suivi en temps réel en 13 devises (EUR par défaut, sans conversion automatique) et estimation des économies de CO₂.
- **Espace Junior / Atelier KIDS :** quiz culinaires interactifs et défis quotidiens pour cuisiner en famille.
- **Stockage isolé (`window.KCStorage`) :** gestion d'état persistante côté client, sans accès direct à `localStorage` ni `sessionStorage`.

### 🚀 Stack technique
- **Framework :** React 19 + Vite (SPA / PWA)
- **Style :** Tailwind CSS v4 avec jetons néo-tactiles et en-têtes « papier déchiré »
- **Icônes :** Lucide React
- **Architecture :** composants modulaires autonomes, sans redirection externe

---

<div dir="rtl">

## العربية

**مساعد الطهي الذكي وتطبيق ويب تقدمي (PWA) للحد من هدر الطعام**

**KitchenCraft v3.1** هو تطبيق ويب تقدمي حديث ومستقل صُمّم لتبسيط الطهي المنزلي عبر الإدارة الذكية لمخزون الثلاجة، والحد من هدر الطعام، وإتاحة تجربة سلسة على الهاتف والجهاز اللوحي والحاسوب.

### ✨ المزايا الرئيسية
- **ثلاجة ذكية ضد الهدر:** تتبّع المنتجات القابلة للتلف، ومراقبة تواريخ الصلاحية، والحصول على اقتراحات وصفات فورية مما هو متوفر لديك.
- **ثلاث لغات ودعم RTL أصلي:** دعم كامل للـ**فرنسية (FR)**، و**العربية (AR)** باتجاه `rtl` تلقائي وأرقام لاتينية `0-9` (`numberingSystem: 'latn'`)، و**الإنجليزية (EN)**.
- **واجهة نيو-تاكتيل وحافة الورق الممزق:** تصميم دافئ بـ 3 لوحات ألوان ديناميكية (`FR` Caméléon، `AR` Noi، `EN` Just Peachy) وحواف مسنّنة موحّدة في جميع التبويبات والعروض الفرعية.
- **وضع الأيدي الحرة والقراءة الصوتية:** تنقّل صوتي بين خطوات الوصفة دون لمس الشاشة (`Read` في الإنجليزية، وزر `استماع` المتزامن في العربية مع إيقاف صارم عند النقر الثاني).
- **مؤقّت إلكتروني وملفات صوتية معتمدة:** مؤقّت متعدد التبويبات مع الملفات الستة (`prep.mp3`, `oven.mp3`, `done.mp3`, `Minuterie.mp3`, `Reset.mp3`, `Minuterie_finale.mp3`).
- **ميزانية الوجبات والأثر البيئي:** متابعة الميزانية بـ 13 عملة (اليورو افتراضيًا دون تحويل تلقائي) وتحليل توفير انبعاثات CO₂.
- **مساحة الأطفال (Atelier KIDS):** اختبارات طهي تفاعلية وتحديات يومية للطهي مع العائلة.
- **تخزين معزول (`window.KCStorage`):** إدارة آمنة ومستمرة للحالة محليًا دون استخدام مباشر لـ `localStorage` أو `sessionStorage`.

### 🚀 التقنيات المستخدمة
- **إطار العمل:** React 19 + Vite (SPA / PWA)
- **التصميم:** Tailwind CSS v4 مع رموز تصميم نيو-تاكتيل وحواف الورق الممزق
- **الأيقونات:** Lucide React
- **البنية:** معمارية مكوّنات معيارية دون أي إعادة توجيه خارجية

</div>

---

## English

**Smart Culinary Assistant & Anti-Food Waste PWA**

**KitchenCraft v3.1** is a modern, autonomous Progressive Web App designed to revolutionize home cooking through smart inventory management, food waste reduction, and seamless multi-device accessibility.

### ✨ Key Features
- **Anti-Waste Smart Fridge:** Track perishable inventory, monitor expiration dates, and get instant recipe suggestions based on what you already have.
- **Trilingual & RTL Ready:** Full native runtime support for **French (FR)**, **Arabic (AR)** with automatic `rtl` layout switching and Latin digits `0-9` (`numberingSystem: 'latn'`), and **English (EN)**.
- **Neo-Tactile Soft UI & Torn-Paper Headers:** Artisanal, warm aesthetic featuring 3 dynamic palettes (`FR` Caméléon, `AR` Noi, `EN` Just Peachy) and uniform torn-paper SVG borders across all tabs and sub-views.
- **Hands-Free Cooking Mode & TTS:** Voice-assisted navigation to flip through recipe steps without touching your screen (`Read` in EN, synchronous `استماع` in AR with strict Stop on the 2nd click).
- **Electronic Timer & Locked Audio:** Multi-tab timer (`Chrono Cuisine`) using the 6 locked MP3 assets (`prep.mp3`, `oven.mp3`, `done.mp3`, `Minuterie.mp3`, `Reset.mp3`, `Minuterie_finale.mp3`).
- **Meal Budget & Eco Impact Tracker:** Real-time multi-currency budget tracking (13 currencies, EUR default, no auto-conversion) and CO₂ savings analytics.
- **Junior Master Chefs Space:** Interactive culinary quizzes and daily cooking quests for children.
- **Isolated Storage Layer (`window.KCStorage`):** Secure, persistent client-side state management without raw `localStorage` or `sessionStorage` coupling.

### 🚀 Tech Stack
- **Framework:** React 19 + Vite (SPA / PWA)
- **Styling:** Tailwind CSS v4 with custom Neo-Tactile design tokens
- **Icons:** Lucide React
- **Architecture:** Modular component-driven architecture with zero external redirection
