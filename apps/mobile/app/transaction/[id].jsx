import { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Colors } from '../../constants/colors';
import { useThemeStore } from '../../stores/themeStore';
import { useUpdateTransaction, useDeleteTransaction } from '../../hooks/useTransactions';
import { useCategories } from '../../hooks/useBudgets';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import CategoryBadge from '../../components/ui/CategoryBadge';
import { Screen } from '../../components/ui/Screen';
import AppHeader from '../../components/ui/AppHeader';
import { AppIcon } from '../../components/ui/Icon';
import { Radius, Spacing } from '../../constants/theme';
import api from '../../lib/api';

export default function TransactionDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const isDark = useThemeStore((s) => s.isDark);
  const colors = isDark ? Colors.dark : Colors.light;

  const { data: categories } = useCategories();
  const updateMutation = useUpdateTransaction();
  const deleteMutation = useDeleteTransaction();

  const [loading, setLoading] = useState(true);
  const [type, setType] = useState('EXPENSE');
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState(null);
  const [note, setNote] = useState('');
  const [date, setDate] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get('/transactions', { params: { limit: 100 } });
        const tx = data.data.find((t) => t.id === id);
        if (tx) {
          setType(tx.type);
          setAmount(tx.amount.toString());
          setCategoryId(tx.categoryId);
          setNote(tx.note || '');
          setDate(tx.date.split('T')[0]);
        }
      } catch {
        /* keep form empty */
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const handleUpdate = async () => {
    try {
      await updateMutation.mutateAsync({
        id,
        type,
        amount: parseFloat(amount),
        categoryId,
        note: note.trim() || undefined,
        date: new Date(date).toISOString(),
      });
      router.back();
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Update failed');
    }
  };

  const handleDelete = () => {
    Alert.alert('Delete', 'Delete this transaction?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteMutation.mutateAsync(id);
          router.back();
        },
      },
    ]);
  };

  if (loading) {
    return (
      <Screen edges={['top', 'bottom']}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </Screen>
    );
  }

  const filteredCategories = (categories || []).filter((c) => !c.type || c.type === type);

  return (
    <Screen edges={['top', 'bottom']} paddingHorizontal={0}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <View style={{ flex: 1, paddingHorizontal: Spacing.screenHorizontal }}>
          <AppHeader
            title="Edit transaction"
            showBack
            compact
            right={
              <TouchableOpacity onPress={handleDelete} hitSlop={12}>
                <AppIcon name="trash-outline" family="ionicons" size={22} color={colors.danger} />
              </TouchableOpacity>
            }
          />

          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 32 }}>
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

            <Text style={{ fontSize: 12, fontWeight: '600', color: colors.textMuted, marginBottom: 10, marginTop: 4, letterSpacing: 0.4 }}>CATEGORY</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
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

            <Input label="Note" icon="document-text-outline" iconFamily="ionicons" placeholder="Note..." value={note} onChangeText={setNote} />
            <Input label="Date" icon="calendar-outline" iconFamily="ionicons" placeholder="YYYY-MM-DD" value={date} onChangeText={setDate} />

            <Button title="Update transaction" onPress={handleUpdate} loading={updateMutation.isPending} />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}
