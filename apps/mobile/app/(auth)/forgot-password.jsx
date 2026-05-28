import { useState } from 'react';
import { Text, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useThemeColors, ScreenKeyboard } from '../../components/ui/Screen';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import api from '../../lib/api';
import { Typography } from '../../constants/theme';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const colors = useThemeColors();

  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async () => {
    if (!email.includes('@')) return;
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email: email.trim().toLowerCase() });
      setSent(true);
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenKeyboard>
      <Animated.View entering={FadeInDown.duration(500)}>
        <Text style={{ ...Typography.h1, fontSize: 28, color: colors.textPrimary, marginBottom: 8 }}>
          {sent ? 'Check your email' : 'Reset password'}
        </Text>
        <Text style={{ fontSize: 16, color: colors.textMuted, marginBottom: 32, lineHeight: 24 }}>
          {sent
            ? 'If that email exists, we sent a reset link. Check your inbox.'
            : "Enter your email and we'll send you a reset link."}
        </Text>
      </Animated.View>

      {!sent && (
        <Animated.View entering={FadeInDown.duration(500).delay(100)}>
          <Input label="Email" icon="mail-outline" iconFamily="ionicons" placeholder="name@email.com" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
          <Button title="Send reset link" onPress={handleSubmit} loading={loading} style={{ marginTop: 8 }} />
        </Animated.View>
      )}

      <Button title="Back to login" variant="ghost" onPress={() => router.back()} style={{ marginTop: 16 }} />
    </ScreenKeyboard>
  );
}
