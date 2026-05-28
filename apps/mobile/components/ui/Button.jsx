import { TouchableOpacity, Text, ActivityIndicator } from 'react-native';
import { Colors } from '../../constants/colors';
import { useThemeStore } from '../../stores/themeStore';
import { Radius } from '../../constants/theme';

export default function Button({ title, onPress, variant = 'primary', loading = false, disabled = false, style = {} }) {
  const isDark = useThemeStore((s) => s.isDark);
  const colors = isDark ? Colors.dark : Colors.light;

  const variants = {
    primary: { backgroundColor: colors.primary, textColor: '#FFFFFF' },
    secondary: { backgroundColor: colors.surface2, textColor: colors.textPrimary, borderColor: colors.border },
    outline: { backgroundColor: 'transparent', textColor: colors.primary, borderColor: colors.primary },
    danger: { backgroundColor: colors.danger, textColor: '#FFFFFF' },
    ghost: { backgroundColor: 'transparent', textColor: colors.primary },
  };
  const v = variants[variant] || variants.primary;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.85}
      style={[
        {
          backgroundColor: v.backgroundColor,
          paddingVertical: 15,
          paddingHorizontal: 24,
          borderRadius: Radius.md,
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'row',
          opacity: disabled ? 0.5 : 1,
          ...(v.borderColor && { borderWidth: 1.5, borderColor: v.borderColor }),
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={v.textColor} size="small" />
      ) : (
        <Text style={{ color: v.textColor, fontSize: 16, fontWeight: '700' }}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}
