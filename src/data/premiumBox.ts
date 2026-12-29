/**
 * The box an order can be packed in, one per order. Keep in step with the
 * server: run "npm run catalogue" after changing it.
 */
export const PREMIUM_BOX = {
  id: 'premium-box',
  brand: 'Himalayan Fragrance',
  name: 'Premium box',
  sizeId: 'box',
  sizeLabel: 'Packaging',
  priceNpr: 100,
  image: `${import.meta.env.BASE_URL}images/premium-box.webp`,
};
