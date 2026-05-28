import { TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useThemeStore } from '../../stores/themeStore';
import { Colors } from '../../constants/colors';
import { AppIcon } from './Icon';
import { Radius, Spacing } from '../../constants/theme';
import { getFabBottom } from '../../lib/tabBar';

export default function Fab({ onPress, style }) {
  const insets = useSafeAreaInsets();
  const isDark = useThemeStore((s) => s.isDark);
  const colors = isDark ? Colors.dark : Colors.light;

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.88}
      style={[
        {
          position: 'absolute',
          right: Spacing.screenHorizontal,
          bottom: getFabBottom(insets),
          width: 56,
          height: 56,
          borderRadius: Radius.lg,
          backgroundColor: colors.primary,
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 100,
          elevation: 12,
          shadowColor: colors.primary,
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.45,
          shadowRadius: 12,
        },
        style,
      ]}
    >
      <AppIcon name="add" family="ionicons" size={28} color="#FFF" />
    </TouchableOpacity>
  );
}
