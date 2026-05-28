import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '../../stores/themeStore';
import { Colors } from '../../constants/colors';

export function AppIcon({
  name,
  family = 'material',
  size = 22,
  color,
  style,
}) {
  const isDark = useThemeStore((s) => s.isDark);
  const colors = isDark ? Colors.dark : Colors.light;
  const tint = color ?? colors.textPrimary;

  if (family === 'ionicons') {
    return <Ionicons name={name} size={size} color={tint} style={style} />;
  }

  return <MaterialCommunityIcons name={name} size={size} color={tint} style={style} />;
}
