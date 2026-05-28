import { Platform } from 'react-native';
import { Spacing } from '../constants/theme';

export const TAB_BAR_HEIGHT = 76;

/** Bottom offset for scroll content / FAB — sits above floating tab bar */
export function getTabBarBottomOffset(insets) {
  const safeBottom = Math.max(insets?.bottom ?? 0, Platform.OS === 'android' ? 12 : 0);
  return safeBottom + Spacing.tabBarBottomMargin + TAB_BAR_HEIGHT + 20;
}

/** FAB position from bottom of screen */
export function getFabBottom(insets) {
  const safeBottom = Math.max(insets?.bottom ?? 0, Platform.OS === 'android' ? 12 : 0);
  return safeBottom + Spacing.tabBarBottomMargin + TAB_BAR_HEIGHT + 14;
}
