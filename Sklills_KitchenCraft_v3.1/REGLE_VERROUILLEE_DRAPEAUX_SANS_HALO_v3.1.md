# RÈGLE VERROUILLÉE — BOUTONS DRAPEAUX SANS HALO & SPLASH (KitchenCraft_v3.1)

## Comportement au lancement
- Détecter la langue dans cet ordre : `?lang=` > `window.KCStorage.get('kc_lang')` > langue du navigateur (`en` par défaut).
- Générer dynamiquement le manifest PWA.
- Afficher l'écran sac kraft avec le bandeau traduit pendant ~1,2 s, puis disparaître en fondu (0,4 s) pour ouvrir automatiquement l'interface principale.
- Au clic sur l'une des 3 zones drapeaux invisibles : enregistrer la langue dans `kc_lang` et recharger `./index.html?lang=<code>` (actualisation immédiate du splash, de la palette et du sens RTL en arabe).

## Règles UI verrouillées
- L’image sac kraft contient déjà les 3 drapeaux (FR, AE/AR, UK). Ne superposer aucune image de drapeau.
- Conserver 3 boutons `<button>` circulaires totalement invisibles (`.flag-hotspot.fr` / `.ar` / `.uk`) aux positions :
  `top: 37.5%; width: 7.8%; left: 20.2% (fr), 29.3% (ar), 38.9% (uk);`
- Aucune bordure, ombre ou halo sur aucun état (`:hover`, `:focus-visible`, `:active`) :
  `background: transparent; border: none; box-shadow: none; outline: none; cursor: pointer;`
- Retour visuel au survol/focus : afficher une pilule flottante (`.flag-hover-label`) centrée sous la rangée
  (`top: 41.6%; left: 29.3%`) avec le nom de la langue (`Français` / `العربية` / `English`) en fondu `opacity: 0 → 1` (`0.2s`).
- Fond de page : `linear-gradient(to bottom, #c9a876, #a8895c);`