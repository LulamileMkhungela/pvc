// Use actual colour-specific assets only; never imply a generic image is a match.
export function productImagesForColor(product, color) {
  const variants = product?.colorImages?.[color];
  if (Array.isArray(variants) && variants.length) return { images: variants, matched: true };
  const images = product?.images?.length ? product.images : (product?.image ? [product.image] : []);
  return { images, matched: !color || (product?.colors?.length || 0) <= 1 };
}
