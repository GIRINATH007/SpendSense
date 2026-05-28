/** State Precision design tokens (from Stitch dark theme) */
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  screenHorizontal: 20,
  tabBarClearance: 110,
  tabBarBottomMargin: 8,
};

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 999,
};

export const Typography = {
  display: { fontSize: 32, fontWeight: '800', letterSpacing: -0.5 },
  h1: { fontSize: 24, fontWeight: '800' },
  h2: { fontSize: 18, fontWeight: '700' },
  body: { fontSize: 16, fontWeight: '400' },
  bodySm: { fontSize: 14, fontWeight: '500' },
  label: { fontSize: 12, fontWeight: '600', letterSpacing: 0.5 },
  caption: { fontSize: 11, fontWeight: '500' },
};

export function cardShadow(isDark, color = '#000') {
  return {
    shadowColor: color,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: isDark ? 0.35 : 0.08,
    shadowRadius: isDark ? 16 : 12,
    elevation: isDark ? 6 : 4,
  };
}
