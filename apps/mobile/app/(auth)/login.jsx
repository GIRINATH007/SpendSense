import { useState } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useAuthStore } from '../../stores/authStore';
import { useThemeColors, ScreenKeyboard } from '../../components/ui/Screen';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { Typography } from '../../constants/theme';

export default function LoginScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const login = useAuthStore((s) => s.login);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!email.includes('@')) e.email = 'Enter a valid email';
    if (password.length < 8) e.password = 'Min 8 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await login(email.trim().toLowerCase(), password);
    } catch (err) {
      Alert.alert('Login Failed', err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenKeyboard>
      <Animated.View entering={FadeInDown.duration(500)}>
        <Text style={{ ...Typography.h1, fontSize: 28, color: colors.textPrimary, marginBottom: 8 }}>Welcome back</Text>
        <Text style={{ fontSize: 16, color: colors.textMuted, marginBottom: 32 }}>Sign in to continue tracking</Text>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(500).delay(100)}>
        <Input
          label="Email"
          icon="mail-outline"
          iconFamily="ionicons"
          placeholder="name@email.com"
          value={email}
          onChangeText={setEmail}
          error={errors.email}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <Input
          label="Password"
          icon="lock-closed-outline"
          iconFamily="ionicons"
          placeholder="••••••••"
          value={password}
          onChangeText={setPassword}
          error={errors.password}
          secureTextEntry
        />

        <TouchableOpacity onPress={() => router.push('/(auth)/forgot-password')} style={{ alignSelf: 'flex-end', marginBottom: 24 }}>
          <Text style={{ color: colors.primary, fontSize: 14, fontWeight: '600' }}>Forgot password?</Text>
        </TouchableOpacity>

        <Button title="Sign in" onPress={handleLogin} loading={loading} />

        <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 24 }}>
          <Text style={{ color: colors.textMuted }}>Don't have an account? </Text>
          <TouchableOpacity onPress={() => router.replace('/(auth)/signup')}>
            <Text style={{ color: colors.primary, fontWeight: '600' }}>Sign up</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </ScreenKeyboard>
  );
}
