import { useState } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useAuthStore } from '../../stores/authStore';
import { useThemeColors, ScreenKeyboard } from '../../components/ui/Screen';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { Typography } from '../../constants/theme';

export default function SignupScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const signup = useAuthStore((s) => s.signup);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (name.trim().length < 2) e.name = 'Min 2 characters';
    if (!email.includes('@')) e.email = 'Enter a valid email';
    if (password.length < 8) e.password = 'Min 8 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSignup = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await signup(name.trim(), email.trim().toLowerCase(), password);
    } catch (err) {
      Alert.alert('Signup Failed', err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenKeyboard>
      <Animated.View entering={FadeInDown.duration(500)}>
        <Text style={{ ...Typography.h1, fontSize: 28, color: colors.textPrimary, marginBottom: 8 }}>Create account</Text>
        <Text style={{ fontSize: 16, color: colors.textMuted, marginBottom: 32 }}>Start your financial journey</Text>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(500).delay(100)}>
        <Input label="Full name" icon="person-outline" iconFamily="ionicons" placeholder="John Doe" value={name} onChangeText={setName} error={errors.name} />
        <Input label="Email" icon="mail-outline" iconFamily="ionicons" placeholder="name@email.com" value={email} onChangeText={setEmail} error={errors.email} keyboardType="email-address" autoCapitalize="none" />
        <Input label="Password" icon="lock-closed-outline" iconFamily="ionicons" placeholder="Min 8 characters" value={password} onChangeText={setPassword} error={errors.password} secureTextEntry />

        <Button title="Create account" onPress={handleSignup} loading={loading} style={{ marginTop: 8 }} />

        <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 24 }}>
          <Text style={{ color: colors.textMuted }}>Already have an account? </Text>
          <TouchableOpacity onPress={() => router.replace('/(auth)/login')}>
            <Text style={{ color: colors.primary, fontWeight: '600' }}>Sign in</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </ScreenKeyboard>
  );
}
