import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useThemeColors } from './Screen';
import { AppIcon } from './Icon';

export default function AppHeader({
  title,
  subtitle,
  left,
  right,
  showBack = false,
  onBack,
  compact = false,
}) {
  const router = useRouter();
  const colors = useThemeColors();

  const handleBack = () => {
    if (onBack) return onBack();
    router.back();
  };

  const titleSize = compact ? 20 : 26;

  if (showBack || left) {
    return (
      <View style={{ paddingTop: compact ? 4 : 8, paddingBottom: compact ? 12 : 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          {left ?? (
            <TouchableOpacity onPress={handleBack} activeOpacity={0.7} style={{ flexDirection: 'row', alignItems: 'center', gap: 2, marginRight: 4 }}>
              <AppIcon name="chevron-back" family="ionicons" size={24} color={colors.primary} />
            </TouchableOpacity>
          )}
          <View style={{ flex: 1 }}>
            {!!title && (
              <Text style={{ fontSize: titleSize, fontWeight: '800', color: colors.textPrimary, letterSpacing: -0.3 }}>
                {title}
              </Text>
            )}
            {!!subtitle && (
              <Text style={{ marginTop: 4, fontSize: 13, color: colors.textMuted }}>{subtitle}</Text>
            )}
          </View>
          {right ? <View style={{ marginLeft: 8 }}>{right}</View> : null}
        </View>
      </View>
    );
  }

  return (
    <View style={{ paddingTop: compact ? 8 : 12, paddingBottom: 14 }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
        <View style={{ flex: 1 }}>
          {!!title && (
            <Text style={{ fontSize: titleSize, fontWeight: '800', color: colors.textPrimary, letterSpacing: -0.4 }}>
              {title}
            </Text>
          )}
          {!!subtitle && (
            <Text style={{ marginTop: 6, fontSize: 14, color: colors.textMuted, fontWeight: '500' }}>{subtitle}</Text>
          )}
        </View>
        {right}
      </View>
    </View>
  );
}
