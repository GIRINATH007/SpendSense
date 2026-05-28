/** MaterialCommunityIcons names for category keys */
export const CategoryIconNames = {
  utensils: 'silverware-fork-knife',
  car: 'car-outline',
  'shopping-bag': 'shopping-outline',
  film: 'movie-outline',
  heart: 'heart-outline',
  zap: 'flash-outline',
  book: 'book-outline',
  briefcase: 'briefcase-outline',
  laptop: 'laptop',
  'trending-up': 'trending-up',
  circle: 'circle-outline',
  home: 'home-outline',
  gift: 'gift-outline',
  coffee: 'coffee-outline',
  music: 'music-note-outline',
  plane: 'airplane',
};

export function getCategoryIconName(iconKey) {
  return CategoryIconNames[iconKey] || 'circle-outline';
}
