export type Collection = 'women' | 'men' | 'ski' | 'equipment';
export type Variant = { name: string; hex: string; image: string };
export type Product = {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: number;
  categories: Collection[];
  type: string;
  sizes: string[];
  variants: Variant[];
  details: string[];
};

export const asset = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;
export const money = (price: number) => `KWD ${price.toFixed(3)}`;
const clothing = ['XS', 'S', 'M', 'L', 'XL'];
const mens = ['S', 'M', 'L', 'XL', 'XXL'];
const shade = (name: string, hex: string, file: string): Variant => ({ name, hex, image: asset(`images/${file}.jpg`) });
const ice = (file: string) => shade('Ice Blue', '#C9DCEC', file);
const cream = (file: string) => shade('Soft Cream', '#E9E3D9', file);
const forest = (file: string) => shade('Forest Green', '#263B35', file);
const charcoal = (file: string) => shade('Charcoal', '#252729', file);
const silver = (file: string) => shade('Silver Grey', '#C5C8CC', file);
function product(slug: string, name: string, description: string, price: number, categories: Collection[], type: string, sizes: string[], variants: Variant[], details: string[]): Product {
  return { id: slug, slug, name, description, price, categories, type, sizes, variants, details };
}

// Prices and available options are edited here. Every variant has its own photograph.
export const products: Product[] = [
  product('sculpt-studio-set', 'The Sculpt Studio Set',
    'A softly supportive racerback bra and high-rise, ankle-length legging. Smooth, sculpting stretch follows every movement, from a morning stretch to a slow afternoon.',
    62, ['women'], 'Matching sets', clothing, [ice('sculpt-set-ice'), charcoal('sculpt-set-charcoal')],
    ['Two-piece matching set', '78% nylon, 22% elastane', 'Four-way stretch with a wide smoothing waistband', 'Cold wash inside out; air dry']),
  product('contour-fitted-tee', 'The Contour Fitted Tee',
    'A close-fitting crewneck with a curved waist and clean short sleeves, inspired by your favorite second-skin layer. Pair with the Sculpt Legging.',
    27, ['women'], 'Tops', clothing, [charcoal('contour-tee')],
    ['Fitted through the body', '88% modal, 12% elastane', 'Soft-touch performance jersey', 'Machine wash cold; dry flat']),
  product('form-jumpsuit', 'The Form Jumpsuit',
    'A full-length, body-skimming one-piece with a racerback neckline and subtle contour seams. A polished foundation for oversized winter layers.',
    58, ['women'], 'Jumpsuits', clothing, [forest('form-jumpsuit')],
    ['Full-length fitted silhouette', '78% nylon, 22% elastane', 'Double-layer front panel', 'Cold wash; air dry']),
  product('crossover-flare', 'The Crossover Flare',
    'A sculpted crossover waist, a close fit through the thigh, and a fluid flared leg. An effortless silhouette for the studio and après-ski mornings.',
    42, ['women'], 'Bottoms', clothing, [ice('crossover-flare')],
    ['High-rise crossover waistband', '78% nylon, 22% elastane', 'Full-length flared leg', 'Cold wash inside out']),
  product('second-skin-long-sleeve', 'The Second Skin Long Sleeve',
    'A refined fitted long sleeve with a high crew neckline and smooth, breathable stretch. Made to sit comfortably beneath a vest or ski layer.',
    34, ['women'], 'Tops', clothing, [cream('women-long-sleeve')],
    ['Close-to-body fit', '88% recycled polyester, 12% elastane', 'Flat seams and extended cuffs', 'Cold wash; air dry']),
  product('apres-faux-fur-vest', 'The Après Faux-Fur Vest',
    'A plush, oversized layer with a high collar and soft sculptural volume. Designed to drape over fitted activewear on slow mountain mornings.',
    79, ['women'], 'Layers', clothing, [cream('faux-fur-vest')],
    ['100% faux fur; no animal fur', 'Recycled polyester outer and lining', 'Concealed hook fastening and side pockets', 'Professional specialist cleaning']),
  product('sculpt-racer-bra', 'The Sculpt Racer Bra',
    'Gentle everyday support with a flattering scoop front and racerback. Wear with the matching Sculpt Legging for a considered studio uniform.',
    25, ['women'], 'Sports bras', clothing, [charcoal('sculpt-bra')],
    ['Light-to-medium support', '78% nylon, 22% elastane', 'Removable pads', 'Cold wash in a garment bag']),
  product('sculpt-high-rise-legging', 'The Sculpt High-Rise Legging',
    'A smooth, high-rise legging with an ankle-length cut and a wide, supportive waistband. Pairs with the Sculpt Racer Bra or Contour Fitted Tee.',
    38, ['women'], 'Bottoms', clothing, [charcoal('sculpt-legging')],
    ['Ankle-length, close fit', '78% nylon, 22% elastane', 'Hidden waistband pocket', 'Cold wash; do not tumble dry']),
  product('mens-performance-tee', 'The Performance Tee',
    'A lightweight performance tee, shaped through the chest and shoulders with room to move. A dependable foundation for every winter training routine.',
    28, ['men'], 'Tops', mens, [charcoal('mens-performance-tee')],
    ['Athletic fit', '88% recycled polyester, 12% elastane', 'Breathable quick-drying jersey', 'Cold wash with similar colors']),
  product('mens-training-long-sleeve', 'The Training Long Sleeve',
    'A fitted training layer with a clean crewneck and comfortable stretch. Wear it alone indoors or as the first layer on cooler days.',
    36, ['men'], 'Tops', mens, [ice('mens-training-long-sleeve')],
    ['Close athletic fit', '88% recycled polyester, 12% elastane', 'Flatlock stitching', 'Cold wash; air dry']),
  product('mens-winter-tight', 'The Winter Training Tight',
    'Full-length training tights with a soft brushed interior, supportive waistband, and articulated seams. Designed for movement in cooler conditions.',
    39, ['men'], 'Bottoms', mens, [charcoal('mens-winter-tight')],
    ['Full-length fitted leg', '82% nylon, 18% elastane', 'Brushed interior; back zip pocket', 'Machine wash cold']),
  product('lodge-oversized-hoodie', 'The Lodge Oversized Hoodie',
    'Generous brushed fleece, dropped shoulders, and a roomy double-layer hood. A true oversized fit to wear with relaxed joggers after the mountain.',
    52, ['men'], 'Hoodies', mens, [cream('lodge-hoodie-cream'), forest('lodge-hoodie-forest')],
    ['Oversized, boxy fit', '80% cotton, 20% recycled polyester', 'Ribbed cuffs and kangaroo pocket', 'Wash at 30°C inside out']),
  product('alpine-warmup-set', 'The Alpine Warm-Up Set',
    'A fitted quarter-zip paired with relaxed, straight-leg joggers. A coordinated two-piece uniform for travel, recovery, and everything in between.',
    88, ['men'], 'Matching sets', mens, [forest('mens-warmup-set')],
    ['Quarter-zip and jogger set', '74% cotton, 20% polyester, 6% elastane', 'Relaxed straight-leg bottoms', 'Cold wash; reshape while damp']),
  product('merino-performance-crew', 'The Merino Performance Crew',
    'A fine-knit, close-fitting crew in a comfortable merino blend. Lightweight warmth for layered days, finished with a clean ribbed neckline.',
    48, ['men'], 'Layers', mens, [silver('mens-merino-crew')],
    ['Fine-gauge knit', '60% merino wool, 40% recycled polyester', 'Raglan sleeves and ribbed trims', 'Wool cycle cold; dry flat']),
  product('summit-ski-jacket-women', 'The Summit Ski Jacket',
    'An insulated ski jacket with a defined waist, high protective collar, and adjustable hood. Clean cream panels bring an understated finish to slope-side layering.',
    125, ['women', 'ski'], 'Ski jackets', clothing, [cream('women-ski-jacket')],
    ['Women’s shaped fit', 'Recycled polyester shell and synthetic insulation', 'Zipped pockets, adjustable cuffs and snow skirt', 'Water-repellent finish; no certified waterproof rating claimed']),
  product('summit-ski-pant-women', 'The Summit Ski Pant',
    'An insulated high-rise ski pant with a flattering straight leg, reinforced hems, and room for a thermal base layer.',
    89, ['women', 'ski'], 'Ski pants', clothing, [cream('women-ski-pant')],
    ['Women’s high-rise fit', 'Recycled polyester shell and lining', 'Adjustable waist and internal boot gaiters', 'Machine wash cold following care label']),
  product('ridge-shell-jacket', 'The Ridge Shell Jacket',
    'A structured forest-green outer layer with an adjustable hood and clean technical detailing. Room through the body makes layering simple.',
    129, ['men', 'ski'], 'Ski jackets', mens, [forest('mens-ski-jacket')],
    ['Men’s regular layered fit', 'Recycled polyester outer', 'Taped critical seams, zip pockets, adjustable hood', 'Water-repellent shell; no certified waterproof rating claimed']),
  product('ridge-ski-pant', 'The Ridge Ski Pant',
    'A relaxed ski pant with an articulated knee and adjustable waist. Designed to sit comfortably over boots without restricting movement.',
    92, ['men', 'ski'], 'Ski pants', mens, [charcoal('mens-ski-pant')],
    ['Men’s relaxed straight fit', 'Recycled polyester shell with light insulation', 'Reinforced inner leg and boot gaiters', 'Machine wash cold; no fabric softener']),
  product('altitude-ski-suit', 'The Altitude Ski Suit',
    'A fitted, belted one-piece with flared boot-cut legs and a high collar. A confident silhouette for snowy days and alpine afternoons.',
    145, ['women', 'ski'], 'Ski suits', clothing, [ice('ski-suit-ice'), charcoal('ski-suit-charcoal')],
    ['Women’s fitted one-piece', 'Stretch polyester softshell with brushed backing', 'Removable belt and zipped front', 'Professional cleaning recommended']),
  product('thermal-base-top', 'The Thermal Base Top',
    'A lightweight, close-fitting thermal top for a smooth first layer. Long sleeves and flat seams keep bulk to a minimum under your ski jacket.',
    32, ['men', 'ski'], 'Base layers', mens, [charcoal('thermal-base-top')],
    ['Fitted long-sleeve base layer', '86% recycled polyester, 14% elastane', 'Soft brushed interior', 'Cold wash; air dry']),
  product('thermal-base-bottom', 'The Thermal Base Bottom',
    'Full-length thermal leggings in a soft stretch knit. A slim waistband and smooth seams make an easy foundation for insulated ski pants.',
    29, ['men', 'ski'], 'Base layers', mens, [silver('thermal-base-bottom')],
    ['Close-fitting full length', '86% recycled polyester, 14% elastane', 'Soft brushed interior and flat seams', 'Machine wash cold']),
  product('peak-insulated-gilet', 'The Peak Insulated Gilet',
    'A light quilted gilet with a high collar and streamlined cut. Layers neatly over a merino crew for a warm, easy alpine uniform.',
    68, ['men', 'ski'], 'Insulated layers', mens, [forest('insulated-gilet')],
    ['Regular fit', 'Recycled nylon shell with synthetic insulation', 'Two zipped pockets and internal pocket', 'Wash cold; dry following care label']),
  product('rib-knit-beanie', 'The Rib-Knit Beanie',
    'An extra-soft ribbed beanie with a deep turned cuff. The simple finishing touch for winter walks and après-ski afternoons.',
    18, ['women', 'men', 'ski'], 'Accessories', ['One size'], [cream('rib-knit-beanie')],
    ['Unisex', '50% merino wool, 50% acrylic', 'Turn-up cuff', 'Hand wash cold; dry flat']),
  product('carve-all-mountain-skis', 'The Carve All-Mountain Skis',
    'A balanced all-mountain ski with a clean forest-green top sheet. Choose your length and have bindings fitted by a qualified ski technician.',
    210, ['equipment'], 'Skis', ['156 cm', '164 cm', '172 cm', '180 cm'], [forest('equipment-skis')],
    ['Sold as a pair; bindings not included', 'Wood core with composite reinforcement', 'All-mountain directional shape', 'Professional mounting and release adjustment required']),
  product('traverse-ski-poles', 'The Traverse Ski Poles',
    'Lightweight aluminum poles with comfortable molded grips and adjustable wrist straps. A restrained silver finish pairs with the Carve ski.',
    29, ['equipment'], 'Ski poles', ['105 cm', '110 cm', '115 cm', '120 cm', '125 cm'], [silver('equipment-poles')],
    ['Sold as a pair', 'Aluminum shafts', 'Replaceable baskets and adjustable straps', 'Select length to suit your height']),
  product('contour-ski-helmet', 'The Contour Ski Helmet',
    'A low-profile helmet with an adjustable dial fit and soft removable ear pads. The matte charcoal shell gives a minimal, considered finish.',
    54, ['equipment'], 'Helmets', ['S (52–55 cm)', 'M (55–58 cm)', 'L (58–61 cm)'], [charcoal('equipment-helmet')],
    ['Adjustable fit dial and padded chin strap', 'Ventilated shell with removable lining', 'No independent safety certification is represented in this concept catalog', 'Confirm fit and applicable certification before real-world use']),
  product('panorama-ski-goggles', 'The Panorama Ski Goggles',
    'A wide-view goggle with a silver mirrored lens, soft face foam, and a flexible charcoal strap. Designed to sit neatly beneath a helmet.',
    42, ['equipment'], 'Goggles', ['One size'], [silver('equipment-goggles')],
    ['Helmet-compatible shape', 'Adjustable silicone-lined strap', 'Microfiber storage pouch included', 'Lens specification and certification must be confirmed before real-world use']),
  product('alpine-ski-gloves', 'The Alpine Ski Gloves',
    'Insulated five-finger gloves with a soft lining and adjustable long cuffs. A textured palm helps maintain a comfortable grip.',
    28, ['equipment'], 'Gloves', ['S', 'M', 'L', 'XL'], [charcoal('equipment-gloves')],
    ['Sold as a pair', 'Synthetic insulated outer with reinforced palm', 'Adjustable wrist and cuff', 'Spot clean; air dry']),
  product('precision-ski-boots', 'The Precision Ski Boots',
    'Four-buckle ski boots with an adjustable cuff strap and cushioned liner. A charcoal and cream finish complements the winter collection.',
    145, ['equipment'], 'Ski boots', ['23.5', '24.5', '25.5', '26.5', '27.5', '28.5'], [charcoal('equipment-boots')],
    ['Sold as a pair; Mondopoint sizing', 'Four adjustable buckles and cuff strap', 'Professional boot fitting recommended', 'Verify boot-binding compatibility with a qualified technician']),
  product('drift-all-mountain-snowboard', 'The Drift Snowboard',
    'An all-mountain board with a directional twin silhouette and understated cream top sheet. Built around a versatile shape for a considered mountain setup.',
    175, ['equipment'], 'Snowboards', ['146 cm', '152 cm', '158 cm'], [cream('equipment-snowboard')],
    ['Board only; bindings not included', 'Wood core with composite construction', 'Directional twin shape', 'Have bindings fitted and adjusted by a qualified technician']),
  product('flex-back-protector', 'The Flex Back Protector',
    'A low-profile protective insert with a lightweight harness and adjustable waist fastening. Designed to sit beneath a ski jacket.',
    45, ['equipment'], 'Protection', ['S', 'M', 'L'], [charcoal('equipment-protector')],
    ['Adjustable straps and breathable mesh harness', 'Flexible segmented foam construction', 'No independent protective certification represented in this concept catalog', 'Confirm fit and appropriate certification before real-world use']),
];
