/**
 * RENDER ORDER (bottom layer -> top layer)
 */
const LAYER_ORDER = [
  'body',
  'breasts',
  'nipples',
  'slit',
  'pube',
  'eyebrows',
  'eyes',
  'nose',
  'mouth',
  'beautyMark',
  'eyeshadow',
  'eyewing',
  'lashes',
  'eyewear',
  'bottom',
  'stockings',
  'socks',
  'garter',
  'top',
  'scarf',
  'swimsuits',
  'costumes',
  'shoes',
  'dresses',
  'bracelets',
  'rings',
  'necklace',
  'hair',
  'hat',
  'earrings' // above hair so hoops/studs aren't covered by big styles
];

/**
 * DEFAULT VISIBLE SPRITES
 */
const DEFAULTS = {
  body: 'sprites/body/base.png'
};

/**
 * Breast shapes incompatible with nipple overlays
 */
const DISALLOWED_NIPPLES_FOR_BREASTS = {
  'sprites/breasts/slender.png': true,
  'sprites/breasts/relaxed.png': true
};

/**
 * EYE PRESET PALETTES
 */
const EYE_PRESETS = [
  { name: 'Sienna', color: '' },
  { name: 'Amber', color: '#e08a2e' },
  { name: 'Emerald', color: '#2ea86f' },
  { name: 'Gray Olive', color: '#979e75' },
  { name: 'Sapphire', color: '#3b82f6' },
  { name: 'Violet', color: '#9333ea' },
  { name: 'Hazel', color: '#8c6d3f' },
  { name: 'Crimson', color: '#dc2626' }
];

/**
 * SKIN TONE RAMPS (darkest outline -> lightest highlight)
 */
const SKIN_TONES = {
  ebony:      { name: 'Ebony',      ramp: ['#000000', '#160a08', '#21100d', '#2b1613', '#351c18', '#412420', '#4d2c28', '#593530'] },
  mahogany:   { name: 'Mahogany',   ramp: ['#050202', '#1e0d0a', '#2f140c', '#3b1a10', '#462115', '#552e1f', '#5e362e', '#6d3f32'] },
  chestnut:   { name: 'Chestnut',   ramp: ['#080303', '#22100d', '#341812', '#432019', '#522820', '#623329', '#713f33', '#824b3d'] },
  walnut:     { name: 'Walnut',     ramp: ['#0d0505', '#271411', '#3f1e19', '#512721', '#63322a', '#734035', '#7c4f44', '#975c50'] },
  sienna:     { name: 'Sienna',     ramp: ['#110606', '#2c191d', '#49241f', '#5f2e28', '#733b33', '#844d41', '#865e55', '#ac6d62'] },
  terracotta: { name: 'Terracotta', ramp: ['#1e0f0a', '#361b14', '#4e281e', '#693628', '#8c4b36', '#a8654e', '#bf7f66', '#d99c7d'] },
  caramel:    { name: 'Caramel',    ramp: ['#24110b', '#42231a', '#643627', '#804732', '#9e5c40', '#b77554', '#c98d6d', '#e0a886'] },
  ochre:      { name: 'Ochre',      ramp: ['#2a120c', '#4e2a1f', '#7a4330', '#96573c', '#af6d4a', '#c6845a', '#d29a73', '#e6b48e'] }
};

const SKIN_LAYERS = ['body', 'breasts', 'nipples', 'slit', 'nose', 'mouth', 'beautyMark', 'eyeshadow', 'hair'];
const HAIRLINE_SHADES = ['#321715', '#4a241f', '#562421', '#5f2e28', '#733b33', '#844d41', '#412620', '#6e322b', '#66322a', '#4b241f', '#7f463a'];
const SKIN_MAX_LUMA = 140;

/**
 * SUBCATEGORY DEFINITIONS (always show all pills + empty grids as placeholders)
 */
const BOTTOM_SUBCATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'panties', label: 'Panties' },
  { id: 'boyshorts', label: 'Boy Shorts' },
  { id: 'shorts', label: 'Shorts' },
  { id: 'pants', label: 'Pants' },
  { id: 'swim', label: 'Swim' }
];

const DRESS_SUBCATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'mini', label: 'Mini' },
  { id: 'midi', label: 'Midi' },
  { id: 'maxi', label: 'Maxi' },
  { id: 'formal', label: 'Formal' }
];

const SLOT_SUBCATEGORIES = {
  bottoms: BOTTOM_SUBCATEGORIES,
  dresses: DRESS_SUBCATEGORIES
};

/**
 * Layers that can't be worn together with a dress.
 * 'swimsuits' is the shared layer for both the Lingerie and Swimsuits slots.
 */
const BLOCKED_BY_DRESS = ['top', 'swimsuits', 'costumes'];

const BOTTOM_ITEM_SUBCATEGORIES = {
  'sprites/bottoms/white-string-bottom.png': 'swim',
  'sprites/bottoms/string-bottom.png': 'swim',
  'sprites/bottoms/green-string-bikini-bottom-frt.png': 'swim',
  'sprites/bottoms/red-lingerie-bottom.png': 'panties',
  'sprites/bottoms/boy-shorts.png': 'boyshorts',
  'sprites/bottoms/peach-bells.png': 'pants',
  'sprites/bottoms/bottom-lace.png': 'boyshorts',
};

/**
 * MASTER CATALOG
 */
const CATALOG = [
  {
    id: 'body',
    label: 'Body',
    icon: { src: 'sprites/icons/body.png' },
    slots: [
      {
        id: 'skin',
        label: 'Skin',
        type: 'tone',
        layer: 'body',
        allowNone: false,
        items: [{ name: 'Base', src: 'sprites/body/base.png' }]
      },
      {
        id: 'breasts',
        label: 'Breasts',
        layer: 'breasts',
        allowNone: true,
        items: [
          { name: 'Archetypal', src: 'sprites/breasts/archetypal.png' },
          { name: 'Athletic', src: 'sprites/breasts/athletic.png' },
          { name: 'Bell Shape', src: 'sprites/breasts/bell-shape.png' },
          { name: 'Close Set', src: 'sprites/breasts/close-set.png' },
          { name: 'Conical', src: 'sprites/breasts/conical.png' },
          { name: 'East West', src: 'sprites/breasts/east-west.png' },
          { name: 'Relaxed', src: 'sprites/breasts/relaxed.png' },
          { name: 'Round', src: 'sprites/breasts/round.png' },
          { name: 'Side Set', src: 'sprites/breasts/side-set.png' },
          { name: 'Slender', src: 'sprites/breasts/slender.png' },
          { name: 'Teardrop', src: 'sprites/breasts/teardrop.png' }
        ]
      },
      {
        id: 'nipples',
        label: 'Nipples',
        layer: 'nipples',
        items: [
          { name: '4-Low-Center', src: 'sprites/body/nipples/nipples-3.png' },
          { name: '4-Low Outer', src: 'sprites/body/nipples/nipples-4.png' },
          { name: '4-Mid Center', src: 'sprites/body/nipples/nipples-5.png' },
          { name: '4-Mid Outer', src: 'sprites/body/nipples/nipples-6.png' },
          { name: '4-High Center', src: 'sprites/body/nipples/nipples-7.png' },
          { name: '4-High Outer', src: 'sprites/body/nipples/nipples-8.png' }
        ]
      },
      {
        id: 'slit',
        label: 'Slit',
        layer: 'slit',
        items: [
          { name: 'Slit 1', src: 'sprites/body/slit-1.png' },
          { name: 'Slit 2', src: 'sprites/body/slit-2.png' }
        ]
      },
      {
        id: 'pube',
        label: 'Pubic Hair',
        layer: 'pube',
        items: [
          { name: 'Pubic Hair 1', src: 'sprites/body/pubes/pubic-hair-1.png' },
          { name: 'Pubic Hair 2', src: 'sprites/body/pubes/pubic-hair-2.png' },
          { name: 'Pubic Hair 3', src: 'sprites/body/pubes/pubic-hair-3.png' },
          { name: 'Pubic Hair 4', src: 'sprites/body/pubes/pubic-hair-4.png' },
          { name: 'Pubic Hair 5', src: 'sprites/body/pubes/pubic-hair-5.png' },
          { name: 'Pubic Hair 6', src: 'sprites/body/pubes/pubic-hair-6.png' },
        ]
      }
    ]
  },
  {
    id: 'face',
    label: 'Face',
    icon: { src: 'sprites/icons/face.png' },
    slots: [
      {
        id: 'eyes',
        label: 'Eyes',
        layer: 'eyes',
        items: [
          { name: 'Eyes 1', src: 'sprites/face/eyes-1.png' },
          { name: 'Eyes 2', src: 'sprites/face/eyes-2.png' },
          { name: 'Eyes 3', src: 'sprites/face/eyes-5.png' },
          // { name: 'Eyes Closed', src: 'sprites/face/eye-closed.png' }
        ]
      },
      {
        id: 'eyebrows',
        label: 'Brows',
        layer: 'eyebrows',
        items: [{ name: 'Brows 1', src: 'sprites/face/eyebrows.png' }]
      },
      {
        id: 'nose',
        label: 'Nose',
        layer: 'nose',
        items: [
          { name: 'Nose 1', src: 'sprites/face/nose.png' },
          { name: 'Nose 2', src: 'sprites/face/nose-2.png' },
          { name: 'Nose 3', src: 'sprites/face/nose-3.png' },
          { name: 'Nose 4', src: 'sprites/face/nose-4.png' }
        ]
      },
      {
        id: 'mouth',
        label: 'Mouth',
        layer: 'mouth',
        items: [
          { name: 'Neutral', src: 'sprites/face/mouth.png' },
          { name: 'Pout', src: 'sprites/face/mouth-2.png' },
          { name: 'Smile', src: 'sprites/face/mouth-3.png' },
          { name: 'Wide Smile', src: 'sprites/face/smile.png' }
        ]
      }
    ]
  },
  {
    id: 'makeup',
    label: 'Makeup',
    icon: { src: 'sprites/icons/make-up.png' },
    slots: [
      {
        id: 'eyeshadow',
        label: 'Shadow',
        layer: 'eyeshadow',
        items: [{ name: 'Shadow 1', src: 'sprites/makeup/eye-shadow.png' }]
      },
      {
        id: 'eyewing',
        label: 'Liner',
        layer: 'eyewing',
        items: [
          { name: 'Wing 1', src: 'sprites/makeup/eye-wings-1.png' },
          { name: 'Wing 2', src: 'sprites/makeup/eye-wings-2.png' }
        ]
      },
      {
        id: 'lashes',
        label: 'Lashes',
        layer: 'lashes',
        items: [{ name: 'Lashes 1', src: 'sprites/makeup/lashes.png' }]
      },
      {
        id: 'beautyMark',
        label: 'Mark',
        layer: 'beautyMark',
        items: [{ name: 'Beauty Mark', src: 'sprites/makeup/beauty-mark.png' }]
      }
    ]
  },
  {
    id: 'hair',
    label: 'Hair',
    icon: { src: 'sprites/icons/hair.png' },
    slots: [
      {
        id: 'hairstyles',
        label: 'Hairstyles',
        layer: 'hair',
        items: [
          { name: 'Puff Buns', src: 'sprites/hair/hair-1.png' },
          { name: 'Short Fade', src: 'sprites/hair/hair-2.png' },
          { name: 'Long Hair', src: 'sprites/hair/hair-3.png' },
          { name: 'Curl', src: 'sprites/hair/hair-4.png' },
          { name: 'Finger Waves', src: 'sprites/hair/hair-5.png' },
          { name: 'Bantu Knots', src: 'sprites/hair/bantu-knots.png' },
          { name: 'Blonde Curls', src: 'sprites/hair/blonde-curly.png' },
          { name: 'Black Afro', src: 'sprites/hair/afro.png' }
        ]
      }
    ]
  },
  {
    id: 'wardrobe',
    label: 'Wardrobe',
    icon: { src: 'sprites/icons/wardrobe.png' },
    slots: WARDROBE_SLOTS
  },
  {
    id: 'shoes',
    label: 'Shoes',
    icon: { src: 'sprites/icons/shoe-icon.png' },
    slots: [
      {
        id: 'shoes',
        label: 'Shoes',
        layer: 'shoes',
        allowNone: true,
        items: [
          // paste your Black Boots line here
          { name: 'Black Boots', src: 'sprites/shoes/black-boots-1.png' }
        ]
      }
    ]
  },
  {
    id: 'jewelry',
    label: 'Jewelry',
    icon: { src: 'sprites/icons/jewelry.png' },
    slots: [
      {
        id: 'bracelets',
        label: 'Bracelets',
        layer: 'bracelets',
        allowNone: true,
        items: [{ name: 'Bracelet 1', src: 'sprites/jewelry/bracelet-1.png' }]
      },
      {
        id: 'rings',
        label: 'Rings',
        layer: 'rings',
        allowNone: true,
        items: [{ name: 'Ring 1', src: 'sprites/jewelry/ring-1.png' }]
      },
      {
        id: 'earrings',
        label: 'Earrings',
        layer: 'earrings',
        allowNone: true,
        items: [
          { name: 'Diamond Studs', src: 'sprites/jewelry/diamond-studs.png' },
          { name: 'Gold Hoops', src: 'sprites/jewelry/gold-hoops.png' }
        ]
      },
      {
        id: 'necklace',
        label: 'Necklace',
        layer: 'necklace',
        allowNone: true,
        items: [{ name: 'Necklace 1', src: 'sprites/jewelry/necklace-1.png' }]
      }
    ]
  },
  {
    id: 'background',
    label: 'Background',
    icon: { src: 'sprites/icons/background.png' },
    slots: [
      {
        id: 'bgColor',
        label: 'Background',
        type: 'color',
        items: [
          { name: 'Poolside', src: 'sprites/backgrounds/poolside.png' },
          { name: 'Beach', src: 'sprites/backgrounds/beach-32.png' },
          { name: 'Vacation', src: 'sprites/backgrounds/sky.png' },
          { name: 'Wall', src: 'sprites/backgrounds/wall-2.png' },
          { name: 'Room', src: 'sprites/backgrounds/room.png' },
          { name: 'Pixelated', src: 'sprites/backgrounds/pixelated-image.png' },
          { name: 'White', color: '#ffffff' },
          { name: 'Blush', color: '#f9c6d3' },
          { name: 'Peach', color: '#fcd9b8' },
          { name: 'Butter', color: '#fdf1b8' },
          { name: 'Mint', color: '#c4ecd9' },
          { name: 'Sky', color: '#bfe0f7' },
          { name: 'Lilac', color: '#d9c9f2' },
          { name: 'Charcoal', color: '#2b2f3a' }
        ]
      }
    ]
  },
  // {
  //   id: 'eyewear',
  //   label: 'Eyewear',
  //   icon: { src: 'sprites/eyewear/shades.png' },
  //   slots: [
  //     {
  //       id: 'eyewear',
  //       label: 'Eyewear',
  //       layer: 'eyewear',
  //       allowNone: true,
  //       items: [{ name: 'Shades', src: 'sprites/eyewear/shades.png' }]
  //     }
  //   ]
  // },
  // {
  //   id: 'hats',
  //   label: 'Hats',
  //   icon: { src: 'sprites/hats/hat2.png' },
  //   slots: [
  //     {
  //       id: 'hats',
  //       label: 'Hats',
  //       layer: 'hat',
  //       allowNone: true,
  //       items: [
  //         { name: 'Hat 2', src: 'sprites/hats/hat2.png' },
  //         { name: 'Nursing Hat', src: 'sprites/hats/nursing-hat.png' }
  //       ]
  //     }
  //   ]
  // },
  // {
  //   id: 'scarves',
  //   label: 'Scarves',
  //   icon: { src: 'sprites/scarves/scarf-2.png' },
  //   slots: [
  //     {
  //       id: 'scarves',
  //       label: 'Scarves',
  //       layer: 'scarf',
  //       allowNone: true,
  //       items: [{ name: 'Scarf 2', src: 'sprites/scarves/scarf-2.png' }]
  //     }
  //   ]
  // }
];
