import { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Colors } from '../../constants/colors';
import { useThemeStore } from '../../stores/themeStore';
import { useCreateTransaction } from '../../hooks/useTransactions';
import { useCategories } from '../../hooks/useBudgets';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import CategoryBadge from '../../components/ui/CategoryBadge';
import { Screen } from '../../components/ui/Screen';
import AppHeader from '../../components/ui/AppHeader';
import { AppIcon } from '../../components/ui/Icon';
import { Radius, Spacing } from '../../constants/theme';

export default function AddTransactionScreen() {
  const router = useRouter();
  const isDark = useThemeStore((s) => s.isDark);
  const colors = isDark ? Colors.dark : Colors.light;

  const { data: categories } = useCategories();
  const createMutation = useCreateTransaction();

  const [type, setType] = useState('EXPENSE');
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState(null);
  const [note, setNote] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [isRecurring, setIsRecurring] = useState(false);

  const filteredCategories = (categories || []).filter((c) => !c.type || c.type === type);

  const handleSubmit = async () => {
    if (!amount || parseFloat(amount) <= 0) return Alert.alert('Error', 'Enter a valid amount');
    try {
      await createMutation.mutateAsync({
        type,
        amount: parseFloat(amount),
        categoryId,
        note: note.trim() || undefined,
        date: new Date(date).toISOString(),
        isRecurring,
        tags: [],
      });
      router.back();
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to create transaction');
    }
  };

  return (
    <Screen edges={['top', 'bottom']} paddingHorizontal={0}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <View style={{ flex: 1, paddingHorizontal: Spacing.screenHorizontal }}>
          <AppHeader title="Add transaction" showBack compact />

          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 32 }}>
            <Animated.View
              entering={FadeInDown.duration(400)}
              style={{ flexDirection: 'row', backgroundColor: colors.surface2, borderRadius: Radius.lg, padding: 4, marginBottom: 20, borderWidth: 1, borderColor: colors.borderSubtle }}
            >
              {['EXPENSE', 'INCOME'].map((t) => (
                <TouchableOpacity
                  key={t}
                  onPress={() => { setType(t); setCategoryId(null); }}
                  style={{
                    flex: 1,
                    paddingVertical: 12,
                    borderRadius: Radius.md,
                    alignItems: 'center',
                    flexDirection: 'row',
                    justifyContent: 'center',
                    gap: 6,
                    backgroundColor: type === t ? (t === 'EXPENSE' ? colors.danger : colors.success) : 'transparent',
                  }}
                >
                  <AppIcon
                    name={t === 'EXPENSE' ? 'arrow-up' : 'arrow-down'}
                    family="ionicons"
                    size={16}
                    color={type === t ? '#FFF' : colors.textMuted}
                  />
                  <Text style={{ fontWeight: '700', fontSize: 14, color: type === t ? '#FFF' : colors.textMuted }}>
                    {t === 'EXPENSE' ? 'Expense' : 'Income'}
                  </Text>
                </TouchableOpacity>
              ))}
            </Animated.View>

            <Animated.View entering={FadeInDown.duration(400).delay(60)}>
              <Card style={{ alignItems: 'center', padding: 24 }}>
                <Text style={{ color: colors.textMuted, fontSize: 12, fontWeight: '600', letterSpacing: 0.5 }}>AMOUNT</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8 }}>
                  <Text style={{ fontSize: 32, fontWeight: '800', color: type === 'INCOME' ? colors.success : colors.danger }}>₹</Text>
                  <Input
                    placeholder="0.00"
                    value={amount}
                    onChangeText={setAmount}
                    keyboardType="decimal-pad"
                    containerStyle={{ marginBottom: 0, flex: 1 }}
                    style={{ fontSize: 32, fontWeight: '800', color: colors.textPrimary, textAlign: 'center', paddingVertical: 4 }}
                  />
                </View>
              </Card>
            </Animated.View>

            <Animated.View entering={FadeInDown.duration(400).delay(120)}>
              <Text style={{ fontSize: 12, fontWeight: '600', color: colors.textMuted, marginBottom: 10, letterSpacing: 0.4 }}>CATEGORY</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {filteredCategories.map((cat) => (
                  <TouchableOpacity
                    key={cat.id}
                    onPress={() => setCategoryId(cat.id)}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 8,
                      paddingHorizontal: 12,
                      paddingVertical: 8,
                      borderRadius: Radius.pill,
                      backgroundColor: categoryId === cat.id ? cat.color : colors.surface2,
                      borderWidth: 1,
                      borderColor: categoryId === cat.id ? cat.color : colors.border,
                    }}
                  >
                    <CategoryBadge iconKey={cat.icon} color={cat.color} size={32} iconSize={16} />
                    <Text style={{ fontSize: 13, fontWeight: '600', color: categoryId === cat.id ? '#FFF' : colors.textPrimary }}>{cat.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </Animated.View>

            <Animated.View entering={FadeInDown.duration(400).delay(180)} style={{ marginTop: 16 }}>
              <Input label="Note (optional)" icon="document-text-outline" iconFamily="ionicons" placeholder="What was this for?" value={note} onChangeText={setNote} />
              <Input label="Date" icon="calendar-outline" iconFamily="ionicons" placeholder="YYYY-MM-DD" value={date} onChangeText={setDate} />

              <TouchableOpacity
                onPress={() => setIsRecurring(!isRecurring)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  backgroundColor: colors.surface2,
                  padding: 16,
                  borderRadius: Radius.md,
                  marginBottom: 20,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <AppIcon name="repeat" family="ionicons" size={20} color={colors.primary} />
                  <Text style={{ fontSize: 15, color: colors.textPrimary, fontWeight: '500' }}>Recurring</Text>
                </View>
                <View
                  style={{
                    width: 44,
                    height: 26,
                    borderRadius: 13,
                    backgroundColor: isRecurring ? colors.primary : colors.border,
                    justifyContent: 'center',
                    padding: 2,
                    alignItems: isRecurring ? 'flex-end' : 'flex-start',
                  }}
                >
                  <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: '#FFF' }} />
                </View>
              </TouchableOpacity>

              <Button title="Save transaction" onPress={handleSubmit} loading={createMutation.isPending} />
            </Animated.View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}
