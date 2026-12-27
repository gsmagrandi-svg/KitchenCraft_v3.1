import type { LangCode } from '../types/shell';

export type NavTooltipKey =
  | 'fridge'
  | 'budget'
  | 'recipes'
  | 'export'
  | 'missing'
  | 'timer'
  | 'search'
  | 'directory'
  | 'recipeSheet'
  | 'ideas'
  | 'studio'
  | 'notebook'
  | 'sharedTable'
  | 'kidsWorkshop'
  | 'kidsGuided'
  | 'kidsSafety'
  | 'chefMode'
  | 'chefPairings'
  | 'chefPrep';

export interface NavTooltipItem {
  label: string;
  tooltip: string;
}

/**
 * Single source of truth for sub-tab labels and exact hover tooltips (`title` + `aria-label`).
 * Any icon-link gateway pointing to a target MUST copy `tooltip` from here verbatim.
 * Zero visible codes (A.1–A.4, B.1–B.3, ..., P.2, 01–06).
 */
export const NAV_TOOLTIPS: Record<LangCode, Record<NavTooltipKey, NavTooltipItem>> = {
  fr: {
    fridge: { label: 'Frigo', tooltip: "Qu'est ce qu'il y a dans ton frigo ?" },
    budget: { label: 'Budget', tooltip: 'Calcule ton plat' },
    recipes: { label: 'Recettes', tooltip: 'Recettes phares' },
    export: { label: 'Export', tooltip: 'liste de courses' },
    missing: { label: 'Ingrédients manquants', tooltip: 'Planifier vos achats' },
    timer: { label: 'Minuterie', tooltip: 'Chrono Cuisine' },
    search: { label: 'Recherche', tooltip: 'Filtrer par envie & stock' },
    directory: { label: 'Répertoire', tooltip: 'Mes envies Culinaires' },
    recipeSheet: { label: 'Fiches Recettes', tooltip: 'Fiches pratiques' },
    ideas: { label: 'Idées', tooltip: 'Assistant culinaire' },
    studio: { label: 'Studio & favoris', tooltip: 'Mes recettes / Mon recueil' },
    notebook: { label: 'Carnet personnel', tooltip: 'Mes notes & favoris' },
    sharedTable: { label: 'Table partagée', tooltip: 'Repas & table partagée' },
    kidsWorkshop: { label: 'Atelier KIDS', tooltip: 'Cuisiner en famille' },
    kidsGuided: { label: 'Étapes Guidées', tooltip: 'Tutoriel culinaire' },
    kidsSafety: { label: 'Sécurité parentale', tooltip: 'Conseils & contrôle parental' },
    chefMode: { label: 'Mode chef', tooltip: 'Cuisiner pas-à-pas' },
    chefPairings: { label: 'Accords & substituts', tooltip: 'Remplacer sans gaspiller' },
    chefPrep: { label: 'Préparation & dressage', tooltip: "De l'idée à l'assiette" },
  },
  ar: {
    fridge: { label: 'الثلاجة', tooltip: 'ماذا يوجد في ثلاجتك؟' },
    budget: { label: 'الميزانية', tooltip: 'احسب تكلفة طبقك' },
    recipes: { label: 'الوصفات', tooltip: 'أبرز الوصفات' },
    export: { label: 'التصدير', tooltip: 'قائمة التسوق' },
    missing: { label: 'المكونات الناقصة', tooltip: 'خطّط لمشترياتك' },
    timer: { label: 'المؤقت', tooltip: 'مؤقت المطبخ' },
    search: { label: 'البحث', tooltip: 'التصفية حسب الرغبة والمخزون' },
    directory: { label: 'الدليل', tooltip: 'مختاراتي وشهواتي الطهوية' },
    recipeSheet: { label: 'بطاقات الوصفات', tooltip: 'بطاقات عملية مفصّلة' },
    ideas: { label: 'الأفكار', tooltip: 'المساعد الطهوي' },
    studio: { label: 'المفضلة والدفتر', tooltip: 'وصفاتي ومجموعتي المختارة' },
    notebook: { label: 'دفتري الشخصي', tooltip: 'ملاحظاتي ومفضلاتي' },
    sharedTable: { label: 'المائدة المشتركة', tooltip: 'الوجبات والمائدة المشتركة' },
    kidsWorkshop: { label: 'ركن الصغار', tooltip: 'الطبخ مع العائلة' },
    kidsGuided: { label: 'خطوات موجّهة', tooltip: 'دليل طهي مبسّط' },
    kidsSafety: { label: 'الأمان والرقابة', tooltip: 'إرشادات السلامة والأبوين' },
    chefMode: { label: 'وضع الشيف', tooltip: 'اطبخ خطوة بخطوة' },
    chefPairings: { label: 'التناغم والبدائل', tooltip: 'بدائل ذكية دون هدر' },
    chefPrep: { label: 'التحضير والتقديم', tooltip: 'من الفكرة إلى الطبق' },
  },
  en: {
    fridge: { label: 'Fridge', tooltip: "What's in your fridge?" },
    budget: { label: 'Budget', tooltip: 'Price your dish' },
    recipes: { label: 'Recipes', tooltip: 'Signature recipes' },
    export: { label: 'Export', tooltip: 'Shopping list' },
    missing: { label: 'Missing ingredients', tooltip: 'Plan your shopping' },
    timer: { label: 'Timer', tooltip: 'Kitchen timer' },
    search: { label: 'Search', tooltip: 'Filter by mood & stock' },
    directory: { label: 'Directory', tooltip: 'My culinary cravings' },
    recipeSheet: { label: 'Recipe cards', tooltip: 'Practical recipe guides' },
    ideas: { label: 'Ideas', tooltip: 'Culinary assistant' },
    studio: { label: 'Studio & favorites', tooltip: 'My recipes & collection' },
    notebook: { label: 'Personal notebook', tooltip: 'My notes & favorites' },
    sharedTable: { label: 'Shared table', tooltip: 'Meals & shared table' },
    kidsWorkshop: { label: 'Kids workshop', tooltip: 'Cook as a family' },
    kidsGuided: { label: 'Guided steps', tooltip: 'Cooking tutorial' },
    kidsSafety: { label: 'Parental safety', tooltip: 'Guidance & parental control' },
    chefMode: { label: 'Chef mode', tooltip: 'Cook step by step' },
    chefPairings: { label: 'Pairings & swaps', tooltip: 'Swap without waste' },
    chefPrep: { label: 'Prep & plating', tooltip: 'From idea to plate' },
  },
};
