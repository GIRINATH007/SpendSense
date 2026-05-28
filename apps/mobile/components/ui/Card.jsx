import { View } from 'react-native';
import { Colors } from '../../constants/colors';
import { useThemeStore } from '../../stores/themeStore';
import { Radius, cardShadow } from '../../constants/theme';

export default function Card({ children, style = {}, variant = 'default' }) {
  const isDark = useThemeStore((s) => s.isDark);
  const colors = isDark ? Colors.dark : Colors.light;

  const bg = variant === 'elevated' ? colors.surfaceElevated : colors.card;

  return (
    <View
      style={[
        {
          backgroundColor: bg,
          borderRadius: Radius.lg,
          padding: 18,
          marginBottom: 12,
          borderWidth: 1,
          borderColor: colors.borderSubtle,
          ...cardShadow(isDark),
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
