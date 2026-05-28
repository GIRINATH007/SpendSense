import { View, Text } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { Colors } from '../../constants/colors';
import { useThemeStore } from '../../stores/themeStore';
import Button from '../../components/ui/Button';
import { Screen } from '../../components/ui/Screen';
import { AppIcon } from '../../components/ui/Icon';
import { Radius, Typography } from '../../constants/theme';

export default function WelcomeScreen() {
  const router = useRouter();
  const isDark = useThemeStore((s) => s.isDark);
  const colors = isDark ? Colors.dark : Colors.light;

  const features = [
    { icon: 'bar-chart-outline', title: 'Smart analytics', desc: 'Visualize your spending patterns' },
    { icon: 'pie-chart-outline', title: 'Budget goals', desc: 'Set and track monthly budgets' },
    { icon: 'shield-checkmark-outline', title: 'Secure & private', desc: 'Your data stays encrypted' },
  ];

  return (
    <Screen>
      <View style={{ flex: 1, justifyContent: 'space-between', paddingBottom: 24 }}>
        <Animated.View entering={FadeInUp.duration(700).delay(100)} style={{ alignItems: 'center', marginTop: 48 }}>
          <View
            style={{
              width: 88,
              height: 88,
              borderRadius: Radius.xl,
              backgroundColor: colors.surface2,
              borderWidth: 1,
              borderColor: colors.borderSubtle,
              justifyContent: 'center',
              alignItems: 'center',
              marginBottom: 20,
            }}
          >
            <AppIcon name="wallet-outline" family="ionicons" size={40} color={colors.primary} />
          </View>
          <Text style={{ ...Typography.display, fontSize: 34, color: colors.textPrimary, marginBottom: 8 }}>SpendSense</Text>
          <Text style={{ fontSize: 16, color: colors.textMuted, textAlign: 'center', lineHeight: 24 }}>
            Smart expense tracking.{'\n'}Take control of your money.
          </Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(700).delay(250)} style={{ gap: 12 }}>
          {features.map((item, i) => (
            <View
              key={i}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: colors.card,
                padding: 16,
                borderRadius: Radius.lg,
                gap: 14,
                borderWidth: 1,
                borderColor: colors.borderSubtle,
              }}
            >
              <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: colors.primary + '22', justifyContent: 'center', alignItems: 'center' }}>
                <AppIcon name={item.icon} family="ionicons" size={22} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 16, fontWeight: '600', color: colors.textPrimary }}>{item.title}</Text>
                <Text style={{ fontSize: 13, color: colors.textMuted, marginTop: 2 }}>{item.desc}</Text>
              </View>
            </View>
          ))}
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(700).delay(400)} style={{ gap: 12 }}>
          <Button title="Get started" onPress={() => router.push('/(auth)/signup')} />
          <Button title="I already have an account" variant="ghost" onPress={() => router.push('/(auth)/login')} />
        </Animated.View>
      </View>
    </Screen>
  );
}
