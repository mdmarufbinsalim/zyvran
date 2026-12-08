import type { MockDataStore } from '../mock-data.store.js';
import type { CategoryRecord, ProductRecord, VariantRecord } from '../mock-data.types.js';
import { placeholderImage } from '../helpers/catalog.js';
import type { Random } from './random.js';

type CategoryDef = { slug: string; name: string; description?: string; inactive?: boolean; children?: CategoryDef[] };

// Nested to show multi-level trees (up to four levels).
const CATEGORY_TREE: CategoryDef[] = [
  {
    slug: 'electronics',
    name: 'Electronics',
    description: 'Phones, laptops and accessories',
    children: [
      {
        slug: 'mobile-phones',
        name: 'Mobile Phones',
        children: [
          { slug: 'smartphones', name: 'Smartphones' },
          { slug: 'feature-phones', name: 'Feature Phones' },
        ],
      },
      { slug: 'laptops', name: 'Laptops' },
      {
        slug: 'accessories',
        name: 'Accessories',
        children: [
          { slug: 'chargers-cables', name: 'Chargers & Cables' },
          { slug: 'headphones', name: 'Headphones' },
          { slug: 'phone-cases', name: 'Phone Cases', children: [{ slug: 'leather-cases', name: 'Leather Cases' }] },
        ],
      },
    ],
  },
  {
    slug: 'fashion',
    name: 'Fashion',
    description: 'Clothing for men and women',
    children: [
      { slug: 'men', name: 'Men', children: [{ slug: 'shirts', name: 'Shirts' }, { slug: 'panjabi', name: 'Panjabi' }] },
      { slug: 'women', name: 'Women', children: [{ slug: 'saree', name: 'Saree' }, { slug: 'salwar-kameez', name: 'Salwar Kameez' }] },
    ],
  },
  {
    slug: 'home-kitchen',
    name: 'Home & Kitchen',
    children: [
      { slug: 'cookware', name: 'Cookware' },
      { slug: 'home-decor', name: 'Home Decor' },
    ],
  },
  {
    slug: 'groceries',
    name: 'Groceries',
    children: [
      { slug: 'rice-grains', name: 'Rice & Grains' },
      { slug: 'tea-coffee', name: 'Tea & Coffee' },
    ],
  },
  { slug: 'toys', name: 'Toys & Games', description: 'Coming soon', inactive: true },
];

type ProductDef = {
  slug: string;
  title: string;
  categories: string[];
  /** Taka. */
  price: number;
  compareAt?: number;
  featured?: boolean;
  status?: ProductRecord['status'];
  description: string;
  options?: Record<string, string[]>;
  /** Taka added to the price per option value, e.g. { '256 GB': 3000 }. */
  priceAdd?: Record<string, number>;
  stock?: [number, number];
};

const PRODUCTS: ProductDef[] = [
  { slug: 'nova-x5-smartphone', title: 'Nova X5 Smartphone', categories: ['smartphones'], price: 24999, compareAt: 27999, featured: true, description: '6.5" AMOLED display, 50 MP camera and a 5000 mAh battery.', options: { Storage: ['128 GB', '256 GB'], Color: ['Midnight', 'Ocean Blue'] }, priceAdd: { '256 GB': 3000 } },
  { slug: 'nova-a2-smartphone', title: 'Nova A2 Smartphone', categories: ['smartphones'], price: 13499, description: 'Everyday phone with a 6.1" screen and dual SIM.', options: { Color: ['Black', 'Mint'] } },
  { slug: 'pulse-feature-phone', title: 'Pulse 2G Feature Phone', categories: ['feature-phones'], price: 1450, description: 'Long battery life, FM radio and torch.', stock: [0, 0] },
  { slug: 'aero-14-laptop', title: 'Aero 14 Laptop', categories: ['laptops'], price: 78500, compareAt: 84000, featured: true, description: '14" laptop, 16 GB RAM, 512 GB SSD, 1.3 kg.', options: { Memory: ['16 GB', '32 GB'] }, priceAdd: { '32 GB': 9000 }, stock: [2, 8] },
  { slug: 'fastcharge-65w-adapter', title: 'FastCharge 65W Adapter', categories: ['chargers-cables'], price: 1890, description: 'USB-C power delivery for phones and laptops.' },
  { slug: 'braided-usb-c-cable', title: 'Braided USB-C Cable', categories: ['chargers-cables'], price: 450, description: 'Durable nylon braid, 60W charging.', options: { Length: ['1 m', '2 m'] }, priceAdd: { '2 m': 100 } },
  { slug: 'beat-wireless-earbuds', title: 'Beat Wireless Earbuds', categories: ['headphones'], price: 2990, compareAt: 3990, featured: true, description: 'Noise reduction, 30-hour battery with case.', options: { Color: ['White', 'Black'] } },
  { slug: 'studio-over-ear-headphones', title: 'Studio Over-Ear Headphones', categories: ['headphones'], price: 5490, description: 'Closed-back, foldable, with a detachable cable.', stock: [1, 3] },
  { slug: 'classic-leather-case', title: 'Classic Leather Phone Case', categories: ['leather-cases'], price: 990, description: 'Genuine leather case for Nova X5.', options: { Color: ['Tan', 'Black'] } },
  { slug: 'oxford-cotton-shirt', title: 'Oxford Cotton Shirt', categories: ['shirts'], price: 1650, featured: true, description: '100% cotton, regular fit, button-down collar.', options: { Size: ['S', 'M', 'L', 'XL'], Color: ['White', 'Sky Blue'] } },
  { slug: 'linen-casual-shirt', title: 'Linen Casual Shirt', categories: ['shirts'], price: 1890, compareAt: 2290, description: 'Breathable linen blend for warm days.', options: { Size: ['M', 'L', 'XL'] } },
  { slug: 'eid-cotton-panjabi', title: 'Eid Cotton Panjabi', categories: ['panjabi'], price: 2450, featured: true, description: 'Soft cotton with embroidered collar.', options: { Size: ['38', '40', '42', '44'], Color: ['Off White', 'Maroon'] } },
  { slug: 'jamdani-saree', title: 'Handwoven Jamdani Saree', categories: ['saree'], price: 8500, compareAt: 9500, featured: true, description: 'Traditional handwoven jamdani from Narayanganj.', stock: [1, 4] },
  { slug: 'cotton-tant-saree', title: 'Cotton Tant Saree', categories: ['saree'], price: 1850, description: 'Lightweight everyday tant saree.', options: { Color: ['Red', 'Green', 'Yellow'] } },
  { slug: 'printed-salwar-kameez', title: 'Printed Salwar Kameez Set', categories: ['salwar-kameez'], price: 2200, description: 'Three-piece printed lawn set.', options: { Size: ['S', 'M', 'L'] } },
  { slug: 'non-stick-fry-pan', title: 'Non-Stick Fry Pan 26 cm', categories: ['cookware'], price: 1350, description: 'Granite coating, induction compatible.' },
  { slug: 'pressure-cooker-5l', title: 'Pressure Cooker 5 L', categories: ['cookware'], price: 2850, description: 'Stainless steel with safety valve.', stock: [0, 2] },
  { slug: 'nakshi-kantha-cushion', title: 'Nakshi Kantha Cushion Cover', categories: ['home-decor'], price: 650, description: 'Hand-stitched cushion cover, 16" × 16".', options: { Color: ['Indigo', 'Rust'] } },
  { slug: 'terracotta-vase', title: 'Terracotta Vase', categories: ['home-decor'], price: 890, description: 'Handmade clay vase from Bogura.' },
  { slug: 'miniket-rice-5kg', title: 'Miniket Rice 5 kg', categories: ['rice-grains'], price: 420, description: 'Premium miniket rice.', stock: [20, 60] },
  { slug: 'chinigura-rice-1kg', title: 'Chinigura Aromatic Rice 1 kg', categories: ['rice-grains'], price: 165, description: 'Fragrant rice for polao.' },
  { slug: 'sylhet-premium-tea', title: 'Sylhet Premium Tea 400 g', categories: ['tea-coffee'], price: 320, featured: true, description: 'Strong black tea from Sylhet gardens.' },
  { slug: 'arabica-ground-coffee', title: 'Arabica Ground Coffee 250 g', categories: ['tea-coffee'], price: 750, description: 'Medium roast, freshly ground.' },
  { slug: 'nova-x6-smartphone', title: 'Nova X6 Smartphone', categories: ['smartphones'], price: 32999, status: 'draft', description: 'Coming soon.' },
  { slug: 'old-model-charger', title: 'Micro-USB Charger (old model)', categories: ['chargers-cables'], price: 350, status: 'archived', description: 'Discontinued.' },
];

/** Icon used for placeholder artwork, by category slug (nearest ancestor wins). */
const CATEGORY_ICONS: Record<string, string> = {
  smartphones: 'smartphone', 'feature-phones': 'phone', laptops: 'laptop', 'chargers-cables': 'cable',
  headphones: 'headphones', 'phone-cases': 'smartphone', 'leather-cases': 'smartphone', shirts: 'shirt',
  panjabi: 'shirt', saree: 'sparkles', 'salwar-kameez': 'sparkles', cookware: 'cooking-pot', 'home-decor': 'flower',
  'rice-grains': 'wheat', 'tea-coffee': 'coffee', electronics: 'cpu', fashion: 'shirt', 'home-kitchen': 'sofa',
  groceries: 'shopping-basket', toys: 'gamepad',
};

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

export function seedCatalog(store: MockDataStore, random: Random) {
  const categories: CategoryRecord[] = [];
  const walk = (defs: CategoryDef[], parentId: string | null, depth: number) => {
    defs.forEach((def, index) => {
      const id = `cat_${def.slug.replace(/-/g, '_')}`;
      categories.push({
        id,
        name: def.name,
        slug: def.slug,
        description: def.description,
        image: depth === 0 ? placeholderImage(`category-${def.slug}`, def.name, CATEGORY_ICONS[def.slug]) : undefined,
        parentId,
        sortOrder: index,
        isActive: !def.inactive,
        createdAt: SEED_DATE(150),
      });
      if (def.children) walk(def.children, id, depth + 1);
    });
  };
  walk(CATEGORY_TREE, null, 0);
  store.categories = categories;

  const bySlug = new Map(categories.map((c) => [c.slug, c]));
  PRODUCTS.forEach((def, index) => {
    const id = `prd_${def.slug.replace(/-/g, '_')}`;
    const categoryIds = def.categories.map((slug) => {
      const category = bySlug.get(slug);
      if (!category) throw new Error(`Seed: unknown category ${slug}`);
      return category.id;
    });
    const createdAt = SEED_DATE(100 - index * 3);
    const imageCount = def.options ? 3 : 2;
    const product: ProductRecord = {
      id,
      title: def.title,
      slug: def.slug,
      description: `<p>${def.description}</p>`,
      status: def.status ?? 'active',
      isFeatured: Boolean(def.featured),
      images: Array.from({ length: imageCount }, (_, i) =>
        placeholderImage(`${def.slug}-${i + 1}`, def.title, CATEGORY_ICONS[def.categories[0]] ?? 'package'),
      ),
      categoryIds,
      primaryCategoryId: categoryIds[0],
      options: Object.entries(def.options ?? {}).map(([name, values]) => ({ name, values })),
      createdAt,
      updatedAt: createdAt,
    };
    store.products.push(product);

    cartesian(def.options ?? {}).forEach((combo, position) => {
      const extra = Object.values(combo).reduce((sum, value) => sum + (def.priceAdd?.[value] ?? 0), 0);
      const [minStock, maxStock] = def.stock ?? [3, 40];
      const variant: VariantRecord = {
        id: `var_${def.slug.replace(/-/g, '_')}_${position + 1}`,
        productId: id,
        sku: skuFor(def.slug, combo),
        options: combo,
        price: (def.price + extra) * 100,
        compareAtPrice: def.compareAt ? (def.compareAt + extra) * 100 : undefined,
        onHand: random.int(minStock, maxStock),
        lowStockThreshold: 5,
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
}
