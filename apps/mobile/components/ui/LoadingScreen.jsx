import { View, ActivityIndicator } from 'react-native';
import { Colors } from '../../constants/colors';
import { useThemeStore } from '../../stores/themeStore';

export default function LoadingScreen() {
  const isDark = useThemeStore((s) => s.isDark);
  const colors = isDark ? Colors.dark : Colors.light;

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background }}>
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  );
}
