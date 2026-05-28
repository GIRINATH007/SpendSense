import { View } from 'react-native';
import { AppIcon } from './Icon';
import { getCategoryIconName } from '../../constants/categoryIcons';
import { useThemeStore } from '../../stores/themeStore';
import { Colors } from '../../constants/colors';

export default function CategoryBadge({ iconKey, color, size = 42, iconSize = 20 }) {
  const isDark = useThemeStore((s) => s.isDark);
  const colors = isDark ? Colors.dark : Colors.light;
  const tint = color || colors.primary;

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.32,
        backgroundColor: tint + '22',
        borderWidth: 1,
        borderColor: tint + '33',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <AppIcon name={getCategoryIconName(iconKey)} size={iconSize} color={tint} />
    </View>
  );
}
