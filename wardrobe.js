/**
 * WARDROBE DEFINITIONS
 * Add new clothing items, lingerie, costumes, or new clothing slots here.
 */
const WARDROBE_SLOTS = [
  {
    id: 'tops',
    label: 'Tops',
    layer: 'top',
    allowNone: true,
    items: [
      { name: 'Lime Top', src: 'sprites/tops/string-top.png' },
      { name: 'White Cami', src: 'sprites/tops/White-Cami.png' },
      { name: 'Wet Cami', src: 'sprites/tops/wet-cami.png' },
      { name: 'Green String', src: 'sprites/tops/green-string-bikini-top-frt.png' },
      { name: 'Red Lingerie Bra', src: 'sprites/tops/red-lingerie-top.png' },
      { name: 'Black Tee', src: 'sprites/tops/black-tee.png' },
      { name: 'Rolled Jersey', src: 'sprites/tops/lakers-rolled.png' },
      { name: 'Lakers Jersey', src: 'sprites/tops/laker_jersey.png' },
      { name: 'Night Top', src: 'sprites/tops/night-top.png' },
      { name: 'Rolled Jersey', src: 'sprites/tops/rolled-jersey.png' }
    ]
  },
  {
    id: 'bottoms',
    label: 'Bottoms',
    layer: 'bottom',
    allowNone: true,
    items: [
      { name: 'Sling String', src: 'sprites/bottoms/white-string-bottom.png' },
      { name: 'Lime Bottom', src: 'sprites/bottoms/string-bottom.png' },
      { name: 'Green String', src: 'sprites/bottoms/green-string-bikini-bottom-frt.png' },
      { name: 'Red Lingerie Panty', src: 'sprites/bottoms/red-lingerie-bottom.png' },
      { name: 'Boy Shorts', src: 'sprites/bottoms/boy-shorts.png' },
      { name: 'Bell Bottoms', src: 'sprites/bottoms/peach-bells.png' },
      { name: 'Bottom Lace', src: 'sprites/bottoms/bottom-lace.png' }
    ]
  },
  {
    id: 'lingerie',
    label: 'Lingerie',
    layer: 'swimsuits',
    allowNone: true,
    items: [
      { name: 'Blue Teddy', src: 'sprites/teddies/blue-teddie.png' },
      { name: 'Pink Teddy', src: 'sprites/teddies/pink-teddy.png' },
      { name: 'White Teddy', src: 'sprites/teddies/white-teddy.png' }
    ]
  },
  {
    id: 'stockings',
    label: 'Stockings',
    layer: 'stockings',
    allowNone: true,
    items: [
      { name: 'Red Stockings', src: 'sprites/stockings/red-lingerie-stockings-1.png' },
    ]
  },
  {
    id: 'garter',
    label: 'Garter',
    layer: 'garter',
    allowNone: true,
    items: [
      { name: 'Red Garter', src: 'sprites/garter-belts/red-lingerie-garter.png' }
    ]
  },
  {
    id: 'socks',
    label: 'Socks',
    layer: 'socks',
    allowNone: true,
    items: [
      { name: 'Lakers Socks', src: 'sprites/socks/laker-socks.png' },
      { name: 'Lando Socks', src: 'sprites/socks/lando-socks.png' }
    ]
  },
  {
    id: 'swimsuits',
    label: 'Swimsuits',
    layer: 'swimsuits',
    allowNone: true,
    items: [
      { name: 'Powder Blue Swimsuit', src: 'sprites/swimsuits/powder-blue-swimsuit.png' },
      { name: '1 PC Swimsuit', src: 'sprites/swimsuits/open.png' }
    ]
  },
  {
    id: 'costumes',
    label: 'Costumes',
    layer: 'costumes',
    allowNone: true,
    items: [
      { name: 'Nurse', src: 'sprites/costumes/nurse-costume.png' },
      { name: 'Nurse Blue', src: 'sprites/costumes/nurse-costume-blue.png' }
    ]
  },
  {
    id: 'dresses',
    label: 'Dresses',
    layer: 'dresses',
    allowNone: true,
    items: [
      // sub: 'mini' | 'midi' | 'maxi' | 'formal'
      { name: 'My Dress', src: 'sprites/dresses/dress-2.png', sub: 'mini' },
      { name: 'Night Gown', src: 'sprites/dresses/night-gown.png' },
      { name: 'Yellow Dress', src: 'sprites/dresses/yellow-dress.png' }
    ]
  }
];