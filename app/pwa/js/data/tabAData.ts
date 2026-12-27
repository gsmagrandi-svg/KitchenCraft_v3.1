import recipesData from './recipes.json';
import type { IngredientCatalogItem, RecipeItem } from '../types/fridge';

/**
 * Clean trilingual starter catalog (ready to swap when full local datasets are provided).
 * Categories match A.1 quick-add chips: Vegetables, Meat, Dairy, Spices.
 */
export const STARTER_INGREDIENTS: readonly IngredientCatalogItem[] = [
  // Vegetables
  { id: 'tomato', category: 'vegetables', name: { fr: 'Tomates', ar: 'طماطم', en: 'Tomatoes' }, unit: { fr: 'pcs', ar: 'حبات', en: 'pcs' }, defaultQty: 4, defaultUnitPrice: 0.65, defaultShelfLifeDays: 5 },
  { id: 'onion', category: 'vegetables', name: { fr: 'Oignons', ar: 'بصل', en: 'Onions' }, unit: { fr: 'pcs', ar: 'حبات', en: 'pcs' }, defaultQty: 2, defaultUnitPrice: 0.45, defaultShelfLifeDays: 14 },
  { id: 'garlic', category: 'vegetables', name: { fr: 'Ail', ar: 'ثوم', en: 'Garlic' }, unit: { fr: 'gousses', ar: 'فصوص', en: 'cloves' }, defaultQty: 4, defaultUnitPrice: 0.15, defaultShelfLifeDays: 21 },
  { id: 'zucchini', category: 'vegetables', name: { fr: 'Courgettes', ar: 'كوسة', en: 'Zucchini' }, unit: { fr: 'pcs', ar: 'حبات', en: 'pcs' }, defaultQty: 2, defaultUnitPrice: 0.9, defaultShelfLifeDays: 2 },
  { id: 'carrot', category: 'vegetables', name: { fr: 'Carottes', ar: 'جزر', en: 'Carrots' }, unit: { fr: 'pcs', ar: 'حبات', en: 'pcs' }, defaultQty: 4, defaultUnitPrice: 0.4, defaultShelfLifeDays: 10 },
  { id: 'potato', category: 'vegetables', name: { fr: 'Pommes de terre', ar: 'بطاطس', en: 'Potatoes' }, unit: { fr: 'pcs', ar: 'حبات', en: 'pcs' }, defaultQty: 5, defaultUnitPrice: 0.45, defaultShelfLifeDays: 18 },
  { id: 'bell_pepper', category: 'vegetables', name: { fr: 'Poivron rouge', ar: 'فلفل أحمر', en: 'Bell pepper' }, unit: { fr: 'pcs', ar: 'حبات', en: 'pcs' }, defaultQty: 2, defaultUnitPrice: 1.1, defaultShelfLifeDays: 4 },
  { id: 'spinach', category: 'vegetables', name: { fr: 'Épinards frais', ar: 'سبانخ طازجة', en: 'Fresh spinach' }, unit: { fr: 'poignées', ar: 'حفنة', en: 'handfuls' }, defaultQty: 2, defaultUnitPrice: 1.25, defaultShelfLifeDays: 1 },
  { id: 'chickpeas', category: 'vegetables', name: { fr: 'Pois chiches', ar: 'حمص مطبوخ', en: 'Chickpeas' }, unit: { fr: 'portions', ar: 'حصص', en: 'cups' }, defaultQty: 2, defaultUnitPrice: 0.95, defaultShelfLifeDays: 30 },
  { id: 'eggplant', category: 'vegetables', name: { fr: 'Aubergine', ar: 'باذنجان', en: 'Eggplant' }, unit: { fr: 'pcs', ar: 'حبات', en: 'pcs' }, defaultQty: 1, defaultUnitPrice: 1.4, defaultShelfLifeDays: 3 },
  { id: 'lemon', category: 'vegetables', name: { fr: 'Citron', ar: 'ليمون', en: 'Lemon' }, unit: { fr: 'pcs', ar: 'حبات', en: 'pcs' }, defaultQty: 2, defaultUnitPrice: 0.55, defaultShelfLifeDays: 12 },

  // Meat & Proteins
  { id: 'chicken', category: 'meat', name: { fr: 'Blanc de poulet', ar: 'صدر دجاج', en: 'Chicken breast' }, unit: { fr: 'portions', ar: 'قطع', en: 'portions' }, defaultQty: 2, defaultUnitPrice: 2.6, defaultShelfLifeDays: 2 },
  { id: 'beef', category: 'meat', name: { fr: 'Viande hachée', ar: 'لحم مفروم', en: 'Ground beef' }, unit: { fr: 'portions', ar: 'حصص', en: 'portions' }, defaultQty: 2, defaultUnitPrice: 3.1, defaultShelfLifeDays: 1 },
  { id: 'eggs', category: 'meat', name: { fr: 'Œufs', ar: 'بيض', en: 'Eggs' }, unit: { fr: 'pcs', ar: 'بيضات', en: 'pcs' }, defaultQty: 6, defaultUnitPrice: 0.35, defaultShelfLifeDays: 9 },
  { id: 'tuna', category: 'meat', name: { fr: 'Thon au naturel', ar: 'تونة طبيعية', en: 'Canned tuna' }, unit: { fr: 'boîtes', ar: 'علب', en: 'cans' }, defaultQty: 2, defaultUnitPrice: 1.8, defaultShelfLifeDays: 90 },
  { id: 'salmon', category: 'meat', name: { fr: 'Pavé de saumon', ar: 'فيليه سلمون', en: 'Salmon fillet' }, unit: { fr: 'portions', ar: 'قطع', en: 'portions' }, defaultQty: 2, defaultUnitPrice: 4.2, defaultShelfLifeDays: 2 },

  // Dairy
  { id: 'milk', category: 'dairy', name: { fr: 'Lait', ar: 'حليب', en: 'Milk' }, unit: { fr: 'verres', ar: 'أكواب', en: 'cups' }, defaultQty: 4, defaultUnitPrice: 0.45, defaultShelfLifeDays: 4 },
  { id: 'yogurt', category: 'dairy', name: { fr: 'Yaourt nature', ar: 'زبادي طبيعي', en: 'Plain yogurt' }, unit: { fr: 'pots', ar: 'علب', en: 'cups' }, defaultQty: 2, defaultUnitPrice: 0.65, defaultShelfLifeDays: 2 },
  { id: 'cheese', category: 'dairy', name: { fr: 'Fromage râpé', ar: 'جبن مبشور', en: 'Grated cheese' }, unit: { fr: 'portions', ar: 'حصص', en: 'portions' }, defaultQty: 3, defaultUnitPrice: 0.9, defaultShelfLifeDays: 7 },
  { id: 'butter', category: 'dairy', name: { fr: 'Beurre', ar: 'زبدة', en: 'Butter' }, unit: { fr: 'c. à s.', ar: 'ملاعق', en: 'tbsp' }, defaultQty: 4, defaultUnitPrice: 0.3, defaultShelfLifeDays: 14 },
  { id: 'cream', category: 'dairy', name: { fr: 'Crème fraîche', ar: 'كريمة طبخ', en: 'Cooking cream' }, unit: { fr: 'portions', ar: 'حصص', en: 'portions' }, defaultQty: 2, defaultUnitPrice: 0.95, defaultShelfLifeDays: 3 },

  // Spices & Pantry Basics
  { id: 'cumin', category: 'spices', name: { fr: 'Cumin', ar: 'كمون', en: 'Cumin' }, unit: { fr: 'c. à c.', ar: 'ملعقة صغيرة', en: 'tsp' }, defaultQty: 4, defaultUnitPrice: 0.12, defaultShelfLifeDays: 180 },
  { id: 'paprika', category: 'spices', name: { fr: 'Paprika doux', ar: 'بابريكا حلوة', en: 'Sweet paprika' }, unit: { fr: 'c. à c.', ar: 'ملعقة صغيرة', en: 'tsp' }, defaultQty: 4, defaultUnitPrice: 0.12, defaultShelfLifeDays: 180 },
  { id: 'turmeric', category: 'spices', name: { fr: 'Curcuma', ar: 'كركم', en: 'Turmeric' }, unit: { fr: 'c. à c.', ar: 'ملعقة صغيرة', en: 'tsp' }, defaultQty: 4, defaultUnitPrice: 0.15, defaultShelfLifeDays: 180 },
  { id: 'olive_oil', category: 'spices', name: { fr: 'Huile d’olive', ar: 'زيت زيتون', en: 'Olive oil' }, unit: { fr: 'c. à s.', ar: 'ملاعق', en: 'tbsp' }, defaultQty: 6, defaultUnitPrice: 0.25, defaultShelfLifeDays: 120 },
  { id: 'ginger', category: 'spices', name: { fr: 'Gingembre', ar: 'زنجبيل', en: 'Ginger' }, unit: { fr: 'c. à c.', ar: 'ملعقة صغيرة', en: 'tsp' }, defaultQty: 3, defaultUnitPrice: 0.18, defaultShelfLifeDays: 20 },
  { id: 'black_pepper', category: 'spices', name: { fr: 'Poivre noir', ar: 'فلفل أسود', en: 'Black pepper' }, unit: { fr: 'c. à c.', ar: 'ملعقة صغيرة', en: 'tsp' }, defaultQty: 5, defaultUnitPrice: 0.1, defaultShelfLifeDays: 180 },
  { id: 'parsley', category: 'spices', name: { fr: 'Persil frais', ar: 'بقدونس طازج', en: 'Fresh parsley' }, unit: { fr: 'bouquets', ar: 'حزمة', en: 'bunches' }, defaultQty: 1, defaultUnitPrice: 0.8, defaultShelfLifeDays: 2 },
] as const;

/** Recipes live in recipes.json: edit them from the #admin page. */
export const STARTER_RECIPES: readonly RecipeItem[] = recipesData as RecipeItem[];
