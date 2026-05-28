import { View, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Colors } from '../../constants/colors';
import { useThemeStore } from '../../stores/themeStore';
import { Spacing } from '../../constants/theme';
import { getTabBarBottomOffset } from '../../lib/tabBar';

export function useThemeColors() {
  const isDark = useThemeStore((s) => s.isDark);
  return isDark ? Colors.dark : Colors.light;
}

function ScreenChrome({ children, edges, backgroundColor, paddingHorizontal, style }) {
  const colors = useThemeColors();
  const isDark = useThemeStore((s) => s.isDark);
  const bg = backgroundColor ?? colors.background;

  return (
    <View style={[{ flex: 1, backgroundColor: bg }, style]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <SafeAreaView style={{ flex: 1 }} edges={edges}>
        <View style={{ flex: 1, paddingHorizontal }}>{children}</View>
      </SafeAreaView>
    </View>
  );
}

export function Screen({
  children,
  edges = ['top'],
  backgroundColor,
  paddingHorizontal = Spacing.screenHorizontal,
  style,
}) {
  return (
    <ScreenChrome edges={edges} backgroundColor={backgroundColor} paddingHorizontal={paddingHorizontal} style={style}>
      {children}
    </ScreenChrome>
  );
}

export function ScreenScroll({
  children,
  edges = ['top'],
  backgroundColor,
  paddingHorizontal = Spacing.screenHorizontal,
  contentStyle,
  style,
  showsVerticalScrollIndicator = false,
  keyboardShouldPersistTaps = 'handled',
  refreshControl,
}) {
  const insets = useSafeAreaInsets();
  const bottomPad = getTabBarBottomOffset(insets);

  return (
    <ScreenChrome edges={edges} backgroundColor={backgroundColor} paddingHorizontal={0} style={style}>
      <ScrollView
        showsVerticalScrollIndicator={showsVerticalScrollIndicator}
        keyboardShouldPersistTaps={keyboardShouldPersistTaps}
        refreshControl={refreshControl}
        contentContainerStyle={[
          { paddingHorizontal, paddingTop: 8, paddingBottom: bottomPad },
          contentStyle,
        ]}
      >
        {children}
      </ScrollView>
    </ScreenChrome>
  );
}

export function ScreenKeyboard({
  children,
  edges = ['top', 'bottom'],
  centerContent = true,
  contentStyle,
}) {
  return (
    <Screen edges={edges} paddingHorizontal={Spacing.screenHorizontal}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={[
            { flexGrow: 1, paddingBottom: 24, ...(centerContent && { justifyContent: 'center' }) },
            contentStyle,
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
