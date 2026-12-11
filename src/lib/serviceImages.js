const CATEGORY_IMAGE_FALLBACKS = {
  cleaning: '/images/service-home-cleaning.jpg',
  'home cleaning': '/images/service-home-cleaning.jpg',
  electrical: '/images/service-electrical.jpg',
  plumbing: '/images/service-plumbing.jpg',
  'ac & cooling': '/images/service-ac-repair.jpg',
};

function firstImageValue(...values) {
  return values.find((value) => typeof value === 'string' && value.trim())?.trim() || '';
}

export function getServiceImageCandidates(service = {}) {
  const serviceImage = firstImageValue(service.imageUrl, service.image);
  const categoryName = firstImageValue(
    service.category?.name,
    service.categoryName
  ).toLowerCase();
  const categoryImage = CATEGORY_IMAGE_FALLBACKS[categoryName] || '';

  return [...new Set([serviceImage, categoryImage].filter(Boolean))];
}
