import { Tabs } from 'expo-router';
import { View, Text, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../../constants/colors';
import { useThemeStore } from '../../stores/themeStore';
import { AppIcon } from '../../components/ui/Icon';
import { Radius, Spacing } from '../../constants/theme';
import { TAB_BAR_HEIGHT } from '../../lib/tabBar';

const TABS = {
  index: { label: 'Home', active: 'home', inactive: 'home-outline' },
  transactions: { label: 'Activity', active: 'card', inactive: 'card-outline' },
  budgets: { label: 'Budgets', active: 'pie-chart', inactive: 'pie-chart-outline' },
  reports: { label: 'Reports', active: 'bar-chart', inactive: 'bar-chart-outline' },
  settings: { label: 'Settings', active: 'settings', inactive: 'settings-outline' },
};

function TabIcon({ routeName, focused, color }) {
  const cfg = TABS[routeName] || TABS.index;
  const name = focused ? cfg.active : cfg.inactive;

  return (
    <View style={{ alignItems: 'center', justifyContent: 'center', minWidth: 56 }}>
      <AppIcon name={name} family="ionicons" size={22} color={color} />
      <Text
        style={{
          fontSize: 10,
          fontWeight: focused ? '700' : '500',
          color,
          marginTop: 4,
        }}
        numberOfLines={1}
      >
        {cfg.label}
      </Text>
    </View>
  );
}

export default function TabsLayout() {
  const isDark = useThemeStore((s) => s.isDark);
  const colors = isDark ? Colors.dark : Colors.light;
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, Platform.OS === 'android' ? 12 : 0);

  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: false,
        tabBarActiveTintColor: colors.tabBarActive,
        tabBarInactiveTintColor: colors.tabBarInactive,
        tabBarIcon: ({ focused, color }) => (
          <TabIcon routeName={route.name} focused={focused} color={color} />
        ),
        tabBarStyle: {
          position: 'absolute',
          left: 12,
          right: 12,
          bottom: bottomInset + Spacing.tabBarBottomMargin,
          height: TAB_BAR_HEIGHT,
          paddingTop: 10,
          paddingBottom: 8,
          backgroundColor: isDark ? colors.glass : colors.card,
          borderTopWidth: 0,
          borderWidth: 1,
          borderColor: colors.borderSubtle,
          borderRadius: Radius.xl,
          elevation: 16,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: isDark ? 0.35 : 0.1,
          shadowRadius: 16,
        },
      })}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="transactions" />
      <Tabs.Screen name="budgets" />
      <Tabs.Screen name="reports" />
      <Tabs.Screen name="settings" />
    </Tabs>
  );
}
