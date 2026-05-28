import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Colors } from '../../constants/colors';
import { useThemeStore } from '../../stores/themeStore';
import { useAuthStore } from '../../stores/authStore';
import Card from '../../components/ui/Card';
import { ScreenScroll } from '../../components/ui/Screen';
import AppHeader from '../../components/ui/AppHeader';
import { AppIcon } from '../../components/ui/Icon';

const ROW_ICONS = {
  theme: { name: 'moon-outline', family: 'ionicons' },
  currency: { name: 'cash-outline', family: 'ionicons' },
  timezone: { name: 'globe-outline', family: 'ionicons' },
  version: { name: 'information-circle-outline', family: 'ionicons' },
  built: { name: 'heart-outline', family: 'ionicons' },
  logout: { name: 'log-out-outline', family: 'ionicons' },
};

export default function SettingsScreen() {
  const isDark = useThemeStore((s) => s.isDark);
  const toggleTheme = useThemeStore((s) => s.toggleTheme);
  const colors = isDark ? Colors.dark : Colors.light;
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: logout },
    ]);
  };

  const SettingRow = ({ iconKey, label, value, onPress, danger = false }) => {
    const ic = ROW_ICONS[iconKey];
    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={!onPress}
        activeOpacity={onPress ? 0.7 : 1}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingVertical: 14,
          borderBottomWidth: 0.5,
          borderColor: colors.borderSubtle,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: colors.surface2, justifyContent: 'center', alignItems: 'center' }}>
            <AppIcon name={ic.name} family={ic.family} size={20} color={danger ? colors.danger : colors.primary} />
          </View>
          <Text style={{ fontSize: 16, color: danger ? colors.danger : colors.textPrimary, fontWeight: '500' }}>{label}</Text>
        </View>
        {value ? <Text style={{ fontSize: 14, color: colors.textMuted }}>{value}</Text> : onPress ? (
          <AppIcon name="chevron-forward" family="ionicons" size={18} color={colors.textMuted} />
        ) : null}
      </TouchableOpacity>
    );
  };

  return (
    <ScreenScroll>
      <AppHeader title="Settings" />

      <Animated.View entering={FadeInDown.duration(500)}>
        <Card style={{ padding: 20, flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <View style={{ width: 56, height: 56, borderRadius: 16, backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ fontSize: 24, color: '#FFF', fontWeight: '800' }}>
              {(user?.name || 'U').charAt(0).toUpperCase()}
            </Text>
          </View>
          <View>
            <Text style={{ fontSize: 18, fontWeight: '700', color: colors.textPrimary }}>{user?.name}</Text>
            <Text style={{ fontSize: 14, color: colors.textMuted, marginTop: 2 }}>{user?.email}</Text>
          </View>
        </Card>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(500).delay(80)}>
        <Text style={{ fontSize: 11, fontWeight: '700', color: colors.textMuted, marginBottom: 8, marginTop: 8, letterSpacing: 1 }}>PREFERENCES</Text>
        <Card style={{ paddingHorizontal: 16, paddingVertical: 4 }}>
          <SettingRow iconKey="theme" label="Dark mode" value={isDark ? 'On' : 'Off'} onPress={toggleTheme} />
          <SettingRow iconKey="currency" label="Currency" value={user?.currency || 'USD'} />
          <SettingRow iconKey="timezone" label="Timezone" value={user?.timezone || 'UTC'} />
        </Card>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(500).delay(160)}>
        <Text style={{ fontSize: 11, fontWeight: '700', color: colors.textMuted, marginBottom: 8, marginTop: 8, letterSpacing: 1 }}>ABOUT</Text>
        <Card style={{ paddingHorizontal: 16, paddingVertical: 4 }}>
          <SettingRow iconKey="version" label="Version" value="1.0.0" />
          <SettingRow iconKey="built" label="Built with" value="SpendSense" />
        </Card>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(500).delay(240)} style={{ marginTop: 8 }}>
        <Card style={{ paddingHorizontal: 16, paddingVertical: 4 }}>
          <SettingRow iconKey="logout" label="Sign out" onPress={handleLogout} danger />
        </Card>
      </Animated.View>
    </ScreenScroll>
  );
}
