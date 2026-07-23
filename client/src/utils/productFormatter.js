import { BASE_URL } from "../axios";

export const formatProductImage = (images) => {
  const firstImage = images?.[0];
  if (!firstImage) return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="150" height="150" viewBox="0 0 150 150"><rect width="100%" height="100%" fill="%23f3f4f6"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="system-ui,sans-serif" font-size="14" fill="%239ca3af">No Image</text></svg>`;
  if (firstImage.startsWith("http")) return firstImage;
  return `${BASE_URL}/${firstImage.replace(/\\/g, "/")}`;
};

export const formatProduct = (product) => {
  if (!product) return null;
  if (product.id && !product._id) return product;
  const price = product.salePrice > 0 ? product.salePrice : product.price;
  const originalPrice = product.salePrice > 0 ? product.price : null;
  const discountPercentage = product.salePrice > 0 
    ? Math.round(((product.price - product.salePrice) / product.price) * 100) 
    : null;

  return {
    id: product._id,
    name: product.title,
    title: product.title,
    price,
    originalPrice,
    discountPercentage,
    badge: "New",
    img: formatProductImage(product.images),
    image: formatProductImage(product.images),
    description: product.description || "No description available for this product.",
    category: product.category?.name || "Uncategorized",
    categoryName: product.category?.name || "Uncategorized",
    quantity: product.quantity !== undefined ? product.quantity : 0,
    createdAt: product.createdAt,
    tags: product.tags || [],
  };
};
