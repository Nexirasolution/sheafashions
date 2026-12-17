import Category from '@/models/Category';
import Product from '@/models/Product';

/**
 * Builds a short SKU prefix from a category name.
 * "Silk Sarees" -> "SISA", "Kurtis" -> "KURT"
 */
function getPrefix(categoryName) {
  const words = (categoryName || '')
    .toUpperCase()
    .replace(/[^A-Z\s]/g, '')
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) return 'PROD';
  if (words.length === 1) return words[0].slice(0, 4);
  return words[0].slice(0, 2) + words[1].slice(0, 2);
}

/**
 * Generates the next available SKU for a given category,
 * e.g. SISA01, SISA02, ... SISA99, SISA100
 */
export async function generateSku(categoryId) {
  const category = await Category.findById(categoryId).select('name');
  const prefix = getPrefix(category?.name);

  const regex = new RegExp(`^${prefix}(\\d+)$`);
  const existing = await Product.find({ sku: regex }).select('sku').lean();

  const max = existing.reduce(
    (highest, p) => Math.max(highest, parseInt(p.sku.match(regex)[1], 10)),
    0
  );

  return `${prefix}${String(max + 1).padStart(2, '0')}`;
}