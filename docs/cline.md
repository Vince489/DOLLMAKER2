I now have a complete picture of your project. Here's my analysis and plan.

## Findings

Your sprites have been reorganized into category subfolders under `sprites/` (e.g., `sprites/body/`, `sprites/face/`, `sprites/tops/`, `sprites/backgrounds/`, etc.), but the code in `catalog.js`, `wardrobe.js`, and `legacy-index.html` still references the **old flat/root paths** like `sprites/base.png`, `sprites/string-top.png`, `sprites/eyes-1.png`, etc.

Additionally, there are **new sprite files on disk** that aren't referenced in any code yet (new backgrounds, costumes, dresses, eyewear, faces, hats, scarves, socks, stockings, teddies, tops variants).

## Plan

### Files to edit
1. **`catalog.js`** — Update all sprite `src` paths, icon paths, `DEFAULTS.body`, `DISALLOWED_NIPPLES_FOR_BREASTS` keys, and `BOTTOM_ITEM_SUBCATEGORIES` keys.
2. **`wardrobe.js`** — Update all item `src` paths (tops, bottoms, teddies, stockings, garter, socks, swimsuits).
3. **`legacy-index.html`** — Update the duplicated catalog content (icons, body parts, face, makeup, backgrounds, wardrobe items).

### Old → New path mapping (every reference that needs changing)

| Category | Old path | New path |
|----------|----------|----------|
| Icons | `sprites/body.png` | `sprites/icons/body.png` |
| Icons | `sprites/face.png` | `sprites/icons/face.png` |
| Icons | `sprites/make-up.png` | `sprites/icons/make-up.png` |
| Icons | `sprites/hair.png` | `sprites/icons/hair.png` |
| Icons | `sprites/wardrobe.png` | `sprites/icons/wardrobe.png` |
| Icons | `sprites/shoe-icon.png` | `sprites/icons/shoe-icon.png` |
| Icons | `sprites/jewelry.png` | `sprites/icons/jewelry.png` |
| Icons | `sprites/background.png` | `sprites/icons/background.png` |
| Body | `sprites/base.png` | `sprites/body/base.png` |
| Body | `sprites/slit-1.png` | `sprites/body/slit-1.png` |
| Body | `sprites/slit-2.png` | `sprites/body/slit-2.png` |
| Nipples | `sprites/nipples/nipples-*.png` | `sprites/body/nipples/nipples-*.png` |
| Pubic hair | `sprites/pubes/pubic-hair-*.png` | `sprites/body/pubes/pubic-hair-*.png` |
| Face | `sprites/eyes-*.png` | `sprites/face/eyes-*.png` |
| Face | `sprites/eyebrows.png` | `sprites/face/eyebrows.png` |
| Face | `sprites/nose*.png` | `sprites/face/nose*.png` |
| Face | `sprites/mouth*.png` | `sprites/face/mouth*.png` |
| Makeup | `sprites/eye-shadow.png` | `sprites/makeup/eye-shadow.png` |
| Makeup | `sprites/eye-wings-*.png` | `sprites/makeup/eye-wings-*.png` |
| Makeup | `sprites/lashes.png` | `sprites/makeup/lashes.png` |
| Makeup | `sprites/beauty-mark.png` | `sprites/makeup/beauty-mark.png` |
| Backgrounds | `sprites/poolside.png` | `sprites/backgrounds/poolside.png` |
| Backgrounds | `sprites/beach-32.png` | `sprites/backgrounds/beach-32.png` |
| Backgrounds | `sprites/sky.png` | `sprites/backgrounds/sky.png` |
| Backgrounds | `sprites/wall*.png` | `sprites/backgrounds/wall*.png` |
| Backgrounds | `sprites/room.png` | `sprites/backgrounds/room.png` |
| Tops | `sprites/string-top.png` | `sprites/tops/string-top.png` |
| Tops | `sprites/White-Cami.png` | `sprites/tops/white-cami.png` (case fix) |
| Tops | `sprites/wet-cami.png`, `black-tee.png`, etc. | `sprites/tops/` |
| Bottoms | `sprites/*-bottom*.png` | `sprites/bottoms/` |
| Teddies | `sprites/blue-teddie.png` | `sprites/teddies/blue-teddie.png` |
| Stockings | `sprites/red-lingerie-stockings-1.png` | `sprites/stockings/red-lingerie-stockings-1.png` |
| Garter | `sprites/red-lingerie-garter.png` | `sprites/garter-belts/red-lingerie-garter.png` |
| Socks | `sprites/laker-socks.png` | `sprites/socks/laker-socks.png` |
| Swimsuits | `sprites/powder-blue-swimsuit.png`, `open.png` | `sprites/swimsuits/` |

**No change needed** (already correct): `sprites/breasts/*`, `sprites/hair/*`, `sprites/shoes/black-boots-1.png`, `sprites/costumes/nurse-costume.png`, `sprites/dresses/dress-2.png`.

### New sprites available on disk but not yet in code
These exist as files but aren't referenced anywhere:
- Backgrounds: `pixelated-image.png`
- Costumes: `nurse-costume-blue.png`, `nurse-hat.png` (may need new hat layer)
- Dresses: `night-gown.png`, `yellow-dress.png`
- Eyewear: `shades.png` (may need new eyewear layer)
- Face: `eye-closed.png`, `nose-3.png`, `nose-4.png`, `smile.png`
- Hats: `hat2.png`, `nursing-hat.png` (may need new hat layer)
- Scarves: `scarf-2.png` (may need new scarf layer)
- Socks: `lando-socks.png`
- Stockings: `red-lingerie-stockings-2.png`
- Teddies: `pink.png`, `pink-teddy.png`, `white.png`, `white-teddy.png`
- Tops: `night-top.png`, `rolled-jersey.png`

---

I'm currently in **Plan mode**, so I haven't made any edits yet. Before I switch to Act mode and implement everything, I need to know about the **new sprites**:

**Which new sprites would you like me to add to the catalog, and to which slots/categories?** For any that require a new layer (like hats, scarves, eyewear), I'll need to know the layer name and where it fits in `LAYER_ORDER` so it draws correctly.

You can just list the new sprites you want added and their intended slot/category. Once you confirm, toggle to Act mode and I'll make all the changes.