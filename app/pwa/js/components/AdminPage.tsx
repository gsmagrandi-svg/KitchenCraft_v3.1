import { useState } from 'react';
import { STARTER_INGREDIENTS, STARTER_RECIPES } from '../data/tabAData';
import { kcStore } from '../core/storage';
import type { RecipeItem } from '../types/fridge';
import type { LangCode } from '../types/shell';

const DRAFT_KEY = 'kc_admin_recipes';
const LANGS: ReadonlyArray<[LangCode, string]> = [['fr', 'Français'], ['ar', 'العربية'], ['en', 'English']];
const CATEGORIES = [['vegetables', 'Légumes'], ['meat', 'Viandes, œufs, poissons'], ['dairy', 'Produits laitiers'], ['spices', 'Épices']] as const;

function loadDraft(): RecipeItem[] {
  try {
    const saved: unknown = JSON.parse(kcStore.get(DRAFT_KEY) ?? 'null');
    if (Array.isArray(saved)) return saved as RecipeItem[];
  } catch {
    // unreadable draft: start from the published recipes
  }
  return [...STARTER_RECIPES];
}

const copy = (r: RecipeItem): RecipeItem => JSON.parse(JSON.stringify(r)) as RecipeItem;

function blank(list: RecipeItem[]): RecipeItem {
  const next = Math.max(0, ...list.map((r) => Number(r.id.slice(1)) || 0)) + 1;
  const empty = () => ({ fr: '', ar: '', en: '' });
  return { id: `r${next}`, category: 'vegetables', prepMinutes: 20, difficulty: 'easy', title: empty(), description: empty(), ingredients: [], steps: { fr: [], ar: [], en: [] } };
}

const field = 'mt-1 w-full rounded-lg border bg-white p-2 text-sm text-black';

export function AdminPage() {
  const [list, setList] = useState<RecipeItem[]>(loadDraft);
  const [form, setForm] = useState<RecipeItem>(() => copy(loadDraft()[0]));
  const [message, setMessage] = useState('');

  const patch = (changes: Partial<RecipeItem>) => setForm((f) => ({ ...f, ...changes }));

  const open = (id: string) => {
    const found = list.find((r) => r.id === id);
    setForm(found ? copy(found) : blank(list));
    setMessage('');
  };

  const save = () => {
    const clean: RecipeItem = {
      ...form,
      steps: {
        fr: form.steps.fr.map((s) => s.trim()).filter(Boolean),
        ar: form.steps.ar.map((s) => s.trim()).filter(Boolean),
        en: form.steps.en.map((s) => s.trim()).filter(Boolean),
      },
    };
    const incomplete = LANGS.some(([l]) => !clean.title[l].trim() || !clean.description[l].trim() || clean.steps[l].length === 0);
    if (incomplete || clean.ingredients.length === 0) {
      setMessage('Incomplet : titre, description et étapes dans les 3 langues, et au moins un ingrédient.');
      return;
    }
    const next = list.some((r) => r.id === clean.id) ? list.map((r) => (r.id === clean.id ? clean : r)) : [...list, clean];
    setList(next);
    kcStore.set(DRAFT_KEY, JSON.stringify(next));
    setMessage('Enregistrée dans le brouillon. Télécharge le fichier quand tu as terminé.');
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(list, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'recipes.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const reset = () => {
    if (!window.confirm('Effacer le brouillon et revenir aux recettes publiées ?')) return;
    kcStore.remove(DRAFT_KEY);
    setList([...STARTER_RECIPES]);
    setForm(copy(STARTER_RECIPES[0]));
  };

  const addIngredient = (catalogId: string) => {
    const item = STARTER_INGREDIENTS.find((i) => i.id === catalogId);
    if (!item || form.ingredients.some((i) => i.catalogId === catalogId)) return;
    patch({ ingredients: [...form.ingredients, { catalogId, name: item.name, qtyFor4: 1, unit: item.unit, unitPrice: item.defaultUnitPrice }] });
  };

  return (
    <main dir="ltr" className="mx-auto max-w-2xl px-4 py-6" style={{ color: 'var(--kc-text)' }}>
      <h1 className="text-2xl font-bold">ADMIN : recettes ({list.length})</h1>
      <p className="mt-2 text-sm">Tes changements restent sur cet appareil. Pour les publier : télécharge recipes.json, remplace le fichier du projet, puis envoie sur GitHub.</p>
      <a href="./index.html" className="mt-2 inline-block text-sm underline">Retour à l’application</a>

      <label className="mt-4 block text-sm font-bold">
        Recette
        <select className={field} value={list.some((r) => r.id === form.id) ? form.id : 'new'} onChange={(e) => open(e.target.value)}>
          <option value="new">+ Nouvelle recette</option>
          {list.map((r) => (
            <option key={r.id} value={r.id}>{r.id} · {r.title.fr}</option>
          ))}
        </select>
      </label>

      <div className="mt-3 grid grid-cols-3 gap-2">
        <label className="text-sm font-bold">
          Catégorie
          <select className={field} value={form.category} onChange={(e) => patch({ category: e.target.value as RecipeItem['category'] })}>
            {CATEGORIES.map(([id, label]) => (<option key={id} value={id}>{label}</option>))}
          </select>
        </label>
        <label className="text-sm font-bold">
          Minutes
          <input type="number" min={1} className={field} value={form.prepMinutes} onChange={(e) => patch({ prepMinutes: Number(e.target.value) })} />
        </label>
        <label className="text-sm font-bold">
          Difficulté
          <select className={field} value={form.difficulty} onChange={(e) => patch({ difficulty: e.target.value as RecipeItem['difficulty'] })}>
            <option value="easy">Facile</option>
            <option value="medium">Moyenne</option>
          </select>
        </label>
      </div>

      {LANGS.map(([l, label]) => (
        <fieldset key={l} className="mt-4 rounded-xl border p-3" dir={l === 'ar' ? 'rtl' : 'ltr'}>
          <legend className="px-1 font-bold">{label}</legend>
          <input className={field} placeholder="Titre" value={form.title[l]} onChange={(e) => patch({ title: { ...form.title, [l]: e.target.value } })} />
          <input className={field} placeholder="Description" value={form.description[l]} onChange={(e) => patch({ description: { ...form.description, [l]: e.target.value } })} />
          <textarea rows={4} className={field} placeholder="Une étape par ligne" value={form.steps[l].join('\n')} onChange={(e) => patch({ steps: { ...form.steps, [l]: e.target.value.split('\n') } })} />
        </fieldset>
      ))}

      <h2 className="mt-4 font-bold">Ingrédients pour 4</h2>
      {form.ingredients.map((ing) => (
        <div key={ing.catalogId} className="mt-2 flex items-center gap-2 text-sm">
          <span className="flex-1">{ing.name.fr} ({ing.unit.fr})</span>
          <input type="number" min={0} step={0.5} aria-label={`Quantité ${ing.name.fr}`} className="w-20 rounded-lg border bg-white p-2 text-black" value={ing.qtyFor4} onChange={(e) => patch({ ingredients: form.ingredients.map((i) => (i.catalogId === ing.catalogId ? { ...i, qtyFor4: Number(e.target.value) } : i)) })} />
          <button type="button" className="kc-btn-b2 px-3 py-1" onClick={() => patch({ ingredients: form.ingredients.filter((i) => i.catalogId !== ing.catalogId) })}>Retirer</button>
        </div>
      ))}
      <select className={field} value="" onChange={(e) => addIngredient(e.target.value)} aria-label="Ajouter un ingrédient">
        <option value="">+ Ajouter un ingrédient</option>
        {STARTER_INGREDIENTS.map((i) => (<option key={i.id} value={i.id}>{i.name.fr}</option>))}
      </select>

      {message && <p role="status" className="mt-3 text-sm font-bold">{message}</p>}
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className="kc-btn-b2-primary min-h-[44px] px-4" onClick={save}>Enregistrer la recette</button>
        <button type="button" className="kc-btn-b2 min-h-[44px] px-4" onClick={download}>Télécharger recipes.json</button>
        <button type="button" className="kc-btn-b2 min-h-[44px] px-4" onClick={reset}>Annuler le brouillon</button>
      </div>
    </main>
  );
}
