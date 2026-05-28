/**
 * SpendSense Premium UI — from Stitch project 16250819576043688
 * https://stitch.withgoogle.com/projects/16250819576043688
 *
 * Light palette: project designTheme (colorMode LIGHT, customColor #6c63ff)
 * Dark palette: inverse tokens + design.md dark surfaces (#1A1C1E)
 */

const stitchLight = {
  primary: '#4D41DF',
  primaryLight: '#675DF9',
  primaryDark: '#3622CA',
  accent: '#28DFB5',
  accentMuted: '#51F9CD',
  background: '#F9F9FC',
  surface: '#F9F9FC',
  surface2: '#EEEEF0',
  surfaceElevated: '#E8E8EA',
  textPrimary: '#1A1C1E',
  textSecondary: '#464555',
  textMuted: '#777587',
  border: '#C7C4D8',
  borderSubtle: 'rgba(26, 28, 30, 0.08)',
  danger: '#BA1A1A',
  warning: '#FFB703',
  success: '#006B55',
  card: '#FFFFFF',
  tabBar: '#FFFFFF',
  tabBarActive: '#6C63FF',
  tabBarInactive: '#777587',
  input: '#EEEEF0',
  placeholder: '#777587',
  overlay: 'rgba(0, 0, 0, 0.4)',
  skeleton: '#E2E2E5',
  heroStart: '#4D41DF',
  heroEnd: '#675DF9',
  glass: 'rgba(255, 255, 255, 0.85)',
};

const stitchDark = {
  primary: '#6C63FF',
  primaryLight: '#8B85FF',
  primaryDark: '#5A52E0',
  accent: '#28DFB5',
  accentMuted: '#51F9CD',
  background: '#1A1C1E',
  surface: '#2F3133',
  surface2: '#3A3D40',
  surfaceElevated: '#464555',
  textPrimary: '#F0F0F3',
  textSecondary: '#C7C4D8',
  textMuted: '#777587',
  border: '#464555',
  borderSubtle: 'rgba(255, 255, 255, 0.08)',
  danger: '#FFB4AB',
  warning: '#FFC703',
  success: '#28DFB5',
  card: '#2F3133',
  tabBar: '#1A1C1E',
  tabBarActive: '#6C63FF',
  tabBarInactive: '#777587',
  input: '#3A3D40',
  placeholder: '#777587',
  overlay: 'rgba(0, 0, 0, 0.6)',
  skeleton: '#464555',
  heroStart: '#6C63FF',
  heroEnd: '#675DF9',
  glass: 'rgba(42, 42, 48, 0.92)',
};

export const Colors = {
  light: stitchLight,
  dark: stitchDark,
};

/** @deprecated Use CategoryIconNames + AppIcon */
export const CategoryIcons = {
  utensils: '🍽️',
  car: '🚗',
  'shopping-bag': '🛍️',
  film: '🎬',
  heart: '❤️',
  zap: '⚡',
  book: '📚',
  briefcase: '💼',
  laptop: '💻',
  'trending-up': '📈',
  circle: '⚪',
  home: '🏠',
  gift: '🎁',
  coffee: '☕',
  music: '🎵',
  plane: '✈️',
};
