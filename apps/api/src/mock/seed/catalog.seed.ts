import type { ImageRef } from '@zyvran/contracts';
import type { MockDataStore } from '../mock-data.store.js';
import type { CategoryRecord, ProductRecord, VariantRecord } from '../mock-data.types.js';
import { placeholderImage, subtreeIds } from '../helpers/catalog.js';
import { FASHION_IMAGES } from './fashion-images.js';
import type { Random } from './random.js';

type CategoryDef = { slug: string; name: string; description?: string; inactive?: boolean; children?: CategoryDef[] };

// A fashion store, nested up to three levels to exercise the any-depth tree.
const CATEGORY_TREE: CategoryDef[] = [
  {
    slug: 'women',
    name: 'Women',
    description: 'Dresses, frocks, shoes and bags for every occasion.',
    children: [
      { slug: 'dresses', name: 'Dresses' },
      { slug: 'tops-frocks', name: 'Tops & Frocks' },
      {
        slug: 'womens-shoes',
        name: 'Shoes',
        children: [
          { slug: 'heels', name: 'Heels' },
          { slug: 'flats', name: 'Flats & Slides' },
        ],
      },
      {
        slug: 'bags',
        name: 'Bags',
        children: [
          { slug: 'handbags', name: 'Handbags' },
          { slug: 'backpacks', name: 'Backpacks' },
        ],
      },
    ],
  },
  {
    slug: 'men',
    name: 'Men',
    description: 'Shirts, sneakers and watches, made to be worn.',
    children: [
      {
        slug: 'shirts',
        name: 'Shirts',
        children: [
          { slug: 'casual-shirts', name: 'Casual Shirts' },
          { slug: 'check-shirts', name: 'Check & Plaid' },
        ],
      },
      { slug: 'sneakers', name: 'Sneakers' },
      { slug: 'mens-watches', name: 'Watches' },
    ],
  },
  {
    slug: 'accessories',
    name: 'Accessories',
    description: 'The finishing touches: sunglasses, jewellery and watches.',
    children: [
      { slug: 'sunglasses', name: 'Sunglasses' },
      { slug: 'jewellery', name: 'Jewellery', children: [{ slug: 'earrings', name: 'Earrings' }] },
      { slug: 'watches', name: 'Watches' },
    ],
  },
  { slug: 'kids', name: 'Kids', description: 'Coming soon', inactive: true },
];

type ProductDef = {
  slug: string;
  title: string;
  /** First is the main category. Several show a product in more than one place. */
  categories: string[];
  /** Taka. */
  price: number;
  compareAt?: number;
  featured?: boolean;
  status?: ProductRecord['status'];
  description: string;
  details?: string[];
  options?: Record<string, string[]>;
  /** Source product in FASHION_IMAGES. Omit to fall back to placeholder artwork. */
  photos?: string;
  stock?: [number, number];
};

const SHIRT = ['S', 'M', 'L', 'XL'];
const DRESS = ['S', 'M', 'L'];
const MEN_SHOE = ['40', '41', '42', '43', '44'];
const WOMEN_SHOE = ['36', '37', '38', '39', '40'];

const PRODUCTS: ProductDef[] = [
  // Women · dresses
  { slug: 'midnight-floral-gown', title: 'Midnight Floral Gown', categories: ['dresses'], price: 8900, compareAt: 10500, featured: true, photos: "Black Women's Gown", options: { Size: DRESS }, description: 'Off-shoulder evening gown in a deep floral print, with a full, floor-length skirt.', details: ['Polyester satin, fully lined', 'Concealed back zip', 'Dry clean only'] },
  { slug: 'leather-corset-two-piece', title: 'Leather Corset Two-Piece', categories: ['dresses'], price: 7200, photos: 'Corset Leather With Skirt', options: { Size: DRESS }, description: 'A structured faux-leather corset paired with a matching A-line skirt.', details: ['Faux leather with cotton lining', 'Lace-up back', 'Wipe clean'] },
  { slug: 'corset-midi-skirt-set', title: 'Corset Top & Midi Skirt Set', categories: ['dresses'], price: 6400, photos: 'Corset With Black Skirt', options: { Size: DRESS }, description: 'Fitted corset top with a fluid black midi skirt. Wear together or apart.', details: ['Crepe skirt, elastic waist', 'Boned bodice', 'Hand wash cold'] },
  { slug: 'pea-green-wrap-dress', title: 'Pea Green Wrap Dress', categories: ['dresses'], price: 3990, compareAt: 4690, photos: 'Dress Pea', options: { Size: DRESS }, description: 'Easy wrap dress in a fresh pea green, with a tie waist and soft drape.', details: ['Viscose blend', 'Adjustable tie waist', 'Machine wash gentle'] },
  // Women · tops & frocks
  { slug: 'cornflower-tiered-frock', title: 'Cornflower Tiered Frock', categories: ['tops-frocks'], price: 2650, photos: 'Blue Frock', options: { Size: DRESS }, description: 'Light, tiered cotton frock in cornflower blue. Made for warm afternoons.', details: ['100% cotton', 'Puff sleeves', 'Machine wash cold'] },
  { slug: 'summer-sun-dress', title: 'Summer Sun Dress', categories: ['tops-frocks'], price: 2290, featured: true, photos: 'Girl Summer Dress', options: { Size: DRESS }, description: 'Breezy sun dress with thin straps and a swingy skirt.', details: ['Cotton voile', 'Adjustable straps', 'Machine wash cold'] },
  { slug: 'slate-knit-dress', title: 'Slate Knit Dress', categories: ['tops-frocks', 'dresses'], price: 2890, photos: 'Gray Dress', options: { Size: DRESS }, description: 'Soft rib-knit dress in slate grey. Smart enough for work, easy enough for weekends.', details: ['Cotton-modal knit', 'Relaxed fit', 'Machine wash gentle'] },
  { slug: 'daisy-short-frock', title: 'Daisy Short Frock', categories: ['tops-frocks'], price: 1990, photos: 'Short Frock', options: { Size: DRESS }, description: 'A short, playful frock with a gathered waist.', details: ['Cotton blend', 'Back button closure', 'Machine wash cold'] },
  { slug: 'tartan-pinafore-dress', title: 'Tartan Pinafore Dress', categories: ['tops-frocks'], price: 3150, compareAt: 3600, photos: 'Tartan Dress', options: { Size: DRESS }, description: 'Classic tartan pinafore with a squared neckline. Layer it over a tee or a blouse.', details: ['Brushed cotton twill', 'Side pockets', 'Machine wash cold'] },
  // Women · shoes
  { slug: 'gilded-party-heels', title: 'Gilded Party Heels', categories: ['heels'], price: 4990, featured: true, photos: 'Golden Shoes Woman', options: { Size: WOMEN_SHOE }, description: 'Metallic gold heels with a slim strap. Made for weddings and late nights.', details: ['Metallic synthetic upper', '9 cm heel', 'Cushioned insole'] },
  { slug: 'scarlet-block-heels', title: 'Scarlet Block Heels', categories: ['heels'], price: 3790, compareAt: 4290, photos: 'Red Shoes', options: { Size: WOMEN_SHOE }, description: 'Bold red heels on a steady block heel you can stand in all evening.', details: ['Patent finish', '7 cm block heel', 'Non-slip sole'] },
  { slug: 'two-tone-leather-slides', title: 'Two-Tone Leather Slides', categories: ['flats'], price: 1850, photos: 'Black & Brown Slipper', options: { Size: WOMEN_SHOE }, description: 'Everyday slides in black and tan leather with a moulded footbed.', details: ['Leather straps', 'Contoured footbed', 'Rubber sole'] },
  { slug: 'everyday-ballet-flats', title: 'Everyday Ballet Flats', categories: ['flats'], price: 2190, photos: 'Pampi Shoes', options: { Size: WOMEN_SHOE }, description: 'Soft, foldable ballet flats that go with everything.', details: ['Synthetic upper', 'Padded heel', 'Flexible sole'], stock: [1, 6] },
  // Women · bags
  { slug: 'azure-structured-handbag', title: 'Azure Structured Handbag', categories: ['handbags'], price: 5490, photos: "Blue Women's Handbag", description: 'A structured top-handle bag in azure, with a detachable shoulder strap.', details: ['Faux leather', 'Two inner pockets', '28 × 20 × 11 cm'] },
  { slug: 'noir-everyday-tote', title: 'Noir Everyday Tote', categories: ['handbags'], price: 4690, featured: true, photos: 'Women Handbag Black', description: 'Roomy black tote with a zip top. Fits a laptop, lunch and everything else.', details: ['Faux leather', 'Zip closure', 'Fits a 13" laptop'] },
  { slug: 'ivory-mini-backpack', title: 'Ivory Mini Backpack', categories: ['backpacks'], price: 3290, compareAt: 3890, photos: 'White Faux Leather Backpack', description: 'Compact ivory backpack with adjustable straps and a front zip pocket.', details: ['Faux leather', 'Adjustable straps', '24 × 28 × 10 cm'] },
  // Men · shirts
  { slug: 'indigo-check-shirt', title: 'Indigo Check Cotton Shirt', categories: ['check-shirts'], price: 1890, featured: true, photos: 'Blue & Black Check Shirt', options: { Size: SHIRT }, description: 'A soft brushed-cotton shirt in an indigo and black check.', details: ['100% cotton', 'Regular fit', 'Machine wash cold'] },
  { slug: 'flannel-plaid-overshirt', title: 'Flannel Plaid Overshirt', categories: ['check-shirts'], price: 2490, compareAt: 2990, photos: 'Man Plaid Shirt', options: { Size: SHIRT }, description: 'Heavyweight flannel overshirt to layer over a tee on cooler evenings.', details: ['Cotton flannel', 'Two chest pockets', 'Relaxed fit'] },
  { slug: 'short-sleeve-camp-shirt', title: 'Short-Sleeve Camp Shirt', categories: ['casual-shirts'], price: 1450, photos: 'Man Short Sleeve Shirt', options: { Size: SHIRT }, description: 'A relaxed camp-collar shirt for hot days.', details: ['Cotton-linen blend', 'Camp collar', 'Machine wash cold'] },
  { slug: 'oxford-check-shirt', title: 'Oxford Check Shirt', categories: ['check-shirts', 'casual-shirts'], price: 1690, photos: 'Men Check Shirt', options: { Size: SHIRT }, description: 'Crisp everyday shirt in a small check. Tuck it in or wear it loose.', details: ['Cotton oxford', 'Button-down collar', 'Machine wash warm'] },
  // Men · sneakers
  { slug: 'court-runner-sneakers', title: 'Court Runner Sneakers', categories: ['sneakers'], price: 4250, featured: true, photos: 'Sports Sneakers Off White & Red', options: { Size: MEN_SHOE }, description: 'Clean off-white sneakers with a red heel tab and a cushioned sole.', details: ['Synthetic leather upper', 'EVA midsole', 'Rubber outsole'] },
  { slug: 'retro-low-sneakers', title: 'Retro Low Sneakers', categories: ['sneakers'], price: 3890, compareAt: 4590, photos: 'Sports Sneakers Off White Red', options: { Size: MEN_SHOE }, description: 'Low-profile retro sneakers that work with jeans or chinos.', details: ['Suede and mesh upper', 'Padded collar', 'Rubber cupsole'] },
  // Men · watches
  { slug: 'heritage-leather-watch', title: 'Heritage Leather Strap Watch', categories: ['mens-watches', 'watches'], price: 6900, photos: 'Brown Leather Belt Watch', description: 'A clean dial on a brown leather strap. The watch you wear every day.', details: ['Quartz movement', '40 mm steel case', '3 ATM water resistant'], stock: [2, 9] },
  // Accessories · jewellery
  { slug: 'emerald-crystal-drops', title: 'Emerald Crystal Drops', categories: ['earrings'], price: 1290, photos: 'Green Crystal Earring', description: 'Sparkling emerald-green crystal drop earrings.', details: ['Gold-plated brass', 'Glass crystal', 'Hypoallergenic hooks'] },
  { slug: 'jade-oval-earrings', title: 'Jade Oval Earrings', categories: ['earrings'], price: 990, photos: 'Green Oval Earring', description: 'Polished oval earrings in a soft jade green.', details: ['Resin stone', 'Gold-plated studs'] },
  { slug: 'tropical-statement-earrings', title: 'Tropical Statement Earrings', categories: ['earrings'], price: 1450, featured: true, photos: 'Tropical Earring', description: 'Bold, colourful statement earrings for the festive season.', details: ['Enamel on brass', 'Lightweight', 'Hook fastening'] },
  // Accessories · watches
  { slug: 'aurelia-gold-watch', title: 'Aurelia Gold Bracelet Watch', categories: ['watches'], price: 7400, photos: 'Watch Gold for Women', description: 'A slim gold-tone bracelet watch with a mother-of-pearl dial.', details: ['Quartz movement', '32 mm case', 'Fold-over clasp'] },
  { slug: 'petite-mesh-watch', title: 'Petite Mesh Watch', categories: ['watches'], price: 4900, photos: "Women's Wrist Watch", description: 'A petite watch on a fine mesh strap.', details: ['Quartz movement', '28 mm case', 'Adjustable mesh strap'], stock: [1, 4] },
  // Accessories · sunglasses
  { slug: 'classic-black-wayfarers', title: 'Classic Black Wayfarers', categories: ['sunglasses'], price: 1690, photos: 'Black Sun Glasses', description: 'Timeless black frames with UV400 lenses.', details: ['Acetate frame', 'UV400 protection', 'Case included'] },
  { slug: 'tortoise-round-sunglasses', title: 'Tortoise Round Sunglasses', categories: ['sunglasses'], price: 1890, featured: true, photos: 'Classic Sun Glasses', description: 'Round tortoiseshell frames for a vintage look.', details: ['Acetate frame', 'UV400 protection', 'Case included'] },
  { slug: 'two-tone-aviators', title: 'Two-Tone Aviators', categories: ['sunglasses'], price: 2190, compareAt: 2590, photos: 'Green and Black Glasses', description: 'Lightweight aviators with green-tinted lenses.', details: ['Metal frame', 'UV400 protection', 'Adjustable nose pads'] },
  { slug: 'party-cat-eye-shades', title: 'Party Cat-Eye Shades', categories: ['sunglasses'], price: 1250, photos: 'Party Glasses', description: 'Playful cat-eye frames for festivals and holidays.', details: ['Acetate frame', 'UV400 protection'] },
  { slug: 'oversized-square-sunglasses', title: 'Oversized Square Sunglasses', categories: ['sunglasses'], price: 1990, photos: 'Sunglasses', description: 'Oversized square frames. Sold out for now; back soon.', details: ['Acetate frame', 'UV400 protection'], stock: [0, 0] },
  // Not on the storefront: a draft (placeholder art, no photos yet) and an archived product.
  { slug: 'eid-embroidered-panjabi', title: 'Eid Embroidered Panjabi', categories: ['shirts'], price: 3450, status: 'draft', options: { Size: SHIRT }, description: 'Coming for Eid. Photos to follow.' },
  { slug: 'last-season-denim-jacket', title: 'Last Season Denim Jacket', categories: ['casual-shirts'], price: 2990, status: 'archived', description: 'Discontinued.' },
];

const SEED_DATE = (daysAgo: number) => new Date(Date.now() - daysAgo * 86_400_000).toISOString();

function cartesian(options: Record<string, string[]>): Record<string, string>[] {
  return Object.entries(options).reduce<Record<string, string>[]>(
    (combos, [name, values]) => combos.flatMap((combo) => values.map((value) => ({ ...combo, [name]: value }))),
    [{}],
  );
}

function skuFor(slug: string, combo: Record<string, string>): string {
  const base = slug
    .split('-')
    .map((p) => p.slice(0, 3))
    .join('')
    .toUpperCase()
    .slice(0, 10);
  const suffix = Object.values(combo)
    .map((v) => v.replace(/[^A-Za-z0-9]/g, '').slice(0, 3).toUpperCase())
    .join('-');
  return suffix ? `${base}-${suffix}` : base;
}

function photosFor(def: ProductDef): ImageRef[] {
  const urls = def.photos ? FASHION_IMAGES[def.photos] : undefined;
  if (def.photos && !urls) throw new Error(`Seed: no photos for ${def.photos}`);
  if (!urls) return [placeholderImage(def.slug, def.title, 'shirt')];
  return urls.map((url, i) => ({ key: `seed/${def.slug}/${i + 1}.webp`, url, alt: `${def.title}, view ${i + 1}` }));
}

function describe(def: ProductDef): string {
  const details = def.details?.length ? `<ul>${def.details.map((d) => `<li>${d}</li>`).join('')}</ul>` : '';
  return `<p>${def.description}</p>${details}`;
}

export function seedCatalog(store: MockDataStore, random: Random) {
  const categories: CategoryRecord[] = [];
  const walk = (defs: CategoryDef[], parentId: string | null) => {
    defs.forEach((def, index) => {
      const id = `cat_${def.slug.replace(/-/g, '_')}`;
      categories.push({
        id,
        name: def.name,
        slug: def.slug,
        description: def.description,
        parentId,
        sortOrder: index,
        isActive: !def.inactive,
        createdAt: SEED_DATE(150),
      });
      if (def.children) walk(def.children, id);
    });
  };
  walk(CATEGORY_TREE, null);
  store.categories = categories;

  const bySlug = new Map(categories.map((c) => [c.slug, c]));
  PRODUCTS.forEach((def, index) => {
    const id = `prd_${def.slug.replace(/-/g, '_')}`;
    const categoryIds = def.categories.map((slug) => {
      const category = bySlug.get(slug);
      if (!category) throw new Error(`Seed: unknown category ${slug}`);
      return category.id;
    });
    // Interleave dates across the list so "newest" mixes categories.
    const createdAt = SEED_DATE(5 + ((index * 13) % PRODUCTS.length) * 2.5);
    const product: ProductRecord = {
      id,
      title: def.title,
      slug: def.slug,
      description: describe(def),
      status: def.status ?? 'active',
      isFeatured: Boolean(def.featured),
      images: photosFor(def),
      categoryIds,
      primaryCategoryId: categoryIds[0],
      options: Object.entries(def.options ?? {}).map(([name, values]) => ({ name, values })),
      createdAt,
      updatedAt: createdAt,
    };
    store.products.push(product);

    cartesian(def.options ?? {}).forEach((combo, position) => {
      const [minStock, maxStock] = def.stock ?? [2, 24];
      const variant: VariantRecord = {
        id: `var_${def.slug.replace(/-/g, '_')}_${position + 1}`,
        productId: id,
        sku: skuFor(def.slug, combo),
        options: combo,
        price: def.price * 100,
        compareAtPrice: def.compareAt ? def.compareAt * 100 : undefined,
        onHand: random.int(minStock, maxStock),
        lowStockThreshold: 3,
        position,
        updatedAt: createdAt,
      };
      store.variants.push(variant);
      store.stockMovements.push({
        id: `stk_init_${variant.id}`,
        variantId: variant.id,
        delta: variant.onHand,
        quantityAfter: variant.onHand,
        reason: 'initial',
        note: 'Opening stock',
        actor: { type: 'system', name: 'Seed' },
        createdAt,
      });
    });
  });

  // Category images: the first photographed active product in each category's subtree.
  for (const category of categories) {
    const ids = subtreeIds(store, category.id);
    const candidates = store.products.filter(
      (p) => p.status === 'active' && p.images[0] && !p.images[0].key.startsWith('mock/') && p.categoryIds.some((c) => ids.has(c)),
    );
    // Prefer a featured product for the cover.
    const product = candidates.find((p) => p.isFeatured) ?? candidates[0];
    category.image = product ? { ...product.images[0], alt: category.name } : undefined;
  }
}
