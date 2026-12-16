import { products, categories } from '../../server/products.js';

export function localCatalogue(path) {
  const url = new URL(path, 'https://local.invalid');
  const q = url.searchParams;
  const scoped = (list) => list.filter(p => (!q.get('school') || q.get('school') === 'all' || !p.school || p.school === 'all' || p.school === q.get('school')) && (!q.get('branch') || !p.branches || p.branches.includes(q.get('branch'))));
  if (url.pathname === '/api/categories') {
    const list = scoped(products);
    return { categories: categories.map(c => ({ ...c, count: list.filter(p => p.category === c.slug).length })).filter(c => c.count) };
  }
  if (url.pathname.startsWith('/api/products/')) {
    const slug = decodeURIComponent(url.pathname.slice('/api/products/'.length));
    const product = products.find(p => p.slug === slug || p.id === slug);
    if (!product) throw new Error('Product not found');
    return { product, related: scoped(products.filter(p => p.category === product.category && p.id !== product.id)).slice(0, 4) };
  }
  if (url.pathname !== '/api/products') return null;
  let list = scoped(products).filter(p => (!q.get('category') || p.category === q.get('category')) && (!q.get('subcategory') || p.subcategory === q.get('subcategory')) && (!q.get('tag') || (p.tags || []).includes(q.get('tag'))) && (q.get('featured') !== 'true' || p.featured));
  const needle = (q.get('q') || '').toLowerCase();
  if (needle) list = list.filter(p => [p.name, p.description, ...(p.tags || [])].some(x => (x || '').toLowerCase().includes(needle)));
  switch (q.get('sort')) {
    case 'price-asc': list.sort((a, b) => a.priceCents - b.priceCents); break;
    case 'price-desc': list.sort((a, b) => b.priceCents - a.priceCents); break;
    case 'name': list.sort((a, b) => a.name.localeCompare(b.name)); break;
    case 'newest': list.sort((a, b) => Number(!!b.isNew) - Number(!!a.isNew)); break;
    default: list.sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || a.name.localeCompare(b.name));
  }
  return { products: list, total: list.length };
}
