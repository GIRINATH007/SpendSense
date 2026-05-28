import { View, TextInput, Text } from 'react-native';
import { Colors } from '../../constants/colors';
import { useThemeStore } from '../../stores/themeStore';
import { Radius } from '../../constants/theme';
import { AppIcon } from './Icon';

export default function Input({
  label,
  error,
  icon,
  iconFamily = 'material',
  style = {},
  containerStyle = {},
  ...props
}) {
  const isDark = useThemeStore((s) => s.isDark);
  const colors = isDark ? Colors.dark : Colors.light;

  return (
    <View style={[{ marginBottom: 16 }, containerStyle]}>
      {label && (
        <Text style={{ color: colors.textMuted, fontSize: 12, fontWeight: '600', marginBottom: 8, letterSpacing: 0.4 }}>
          {label.toUpperCase()}
        </Text>
      )}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: colors.input,
          borderRadius: Radius.md,
          borderWidth: 1,
          borderColor: error ? colors.danger : colors.border,
          paddingHorizontal: 14,
        }}
      >
        {icon && (
          <View style={{ marginRight: 10 }}>
            <AppIcon name={icon} family={iconFamily} size={20} color={colors.textMuted} />
          </View>
        )}
        <TextInput
          placeholderTextColor={colors.placeholder}
          style={[
            {
              flex: 1,
              color: colors.textPrimary,
              fontSize: 16,
              paddingVertical: 14,
            },
            style,
          ]}
          {...props}
        />
      </View>
      {error && (
        <Text style={{ color: colors.danger, fontSize: 12, marginTop: 6, marginLeft: 2 }}>{error}</Text>
      )}
    </View>
  );
}
