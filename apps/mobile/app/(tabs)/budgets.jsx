import { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Colors } from '../../constants/colors';
import { useThemeStore } from '../../stores/themeStore';
import { useBudgets, useCreateBudget, useCategories } from '../../hooks/useBudgets';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { ScreenScroll } from '../../components/ui/Screen';
import AppHeader from '../../components/ui/AppHeader';
import { AppIcon } from '../../components/ui/Icon';
import { Radius } from '../../constants/theme';
import { formatMoney } from '../../lib/formatMoney';

export default function BudgetsScreen() {
  const isDark = useThemeStore((s) => s.isDark);
  const colors = isDark ? Colors.dark : Colors.light;
  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();

  const { data: budgets } = useBudgets(month, year);
  const { data: categories } = useCategories();
  const createBudget = useCreateBudget();

  const [showAdd, setShowAdd] = useState(false);
  const [selectedCat, setSelectedCat] = useState(null);
  const [amount, setAmount] = useState('');

  const handleCreate = async () => {
    if (!amount || !selectedCat) return Alert.alert('Error', 'Select a category and enter an amount');
    try {
      await createBudget.mutateAsync({ categoryId: selectedCat, amount: parseFloat(amount), month, year });
      setShowAdd(false); setAmount(''); setSelectedCat(null);
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to create budget');
    }
  };

  const getStatusColor = (pct) => (pct >= 90 ? colors.danger : pct >= 70 ? colors.warning : colors.success);

  return (
    <ScreenScroll>
      <AppHeader
        title="Budgets"
        right={
          <TouchableOpacity
            onPress={() => setShowAdd(!showAdd)}
            style={{ backgroundColor: colors.primary, paddingHorizontal: 14, paddingVertical: 8, borderRadius: Radius.md }}
          >
            <Text style={{ color: '#FFF', fontWeight: '700', fontSize: 13 }}>{showAdd ? 'Cancel' : 'Add'}</Text>
          </TouchableOpacity>
        }
      />

      {showAdd && (
        <Animated.View entering={FadeInDown.duration(400)}>
          <Card>
            <Text style={{ fontSize: 16, fontWeight: '700', color: colors.textPrimary, marginBottom: 14 }}>New budget</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {(categories || []).filter((c) => c.type === 'EXPENSE').map((cat) => (
                  <TouchableOpacity
                    key={cat.id}
                    onPress={() => setSelectedCat(cat.id)}
                    style={{
                      paddingHorizontal: 14,
                      paddingVertical: 8,
                      borderRadius: Radius.pill,
                      backgroundColor: selectedCat === cat.id ? cat.color : colors.surface2,
                      borderWidth: 1,
                      borderColor: selectedCat === cat.id ? cat.color : colors.border,
                    }}
                  >
                    <Text style={{ color: selectedCat === cat.id ? '#FFF' : colors.textPrimary, fontSize: 13, fontWeight: '600' }}>{cat.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
            <Input label="Monthly amount" icon="cash-outline" iconFamily="ionicons" placeholder="500" value={amount} onChangeText={setAmount} keyboardType="numeric" />
            <Button title="Create budget" onPress={handleCreate} loading={createBudget.isPending} />
          </Card>
        </Animated.View>
      )}

      {budgets?.length > 0 ? (
        budgets.map((budget, i) => {
          const statusColor = getStatusColor(budget.percentage);
          return (
            <Animated.View key={budget.id} entering={FadeInDown.duration(500).delay(i * 60)}>
              <Card style={{ padding: 16 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <View>
                    <Text style={{ fontSize: 16, fontWeight: '700', color: colors.textPrimary }}>{budget.category?.name || 'Total'}</Text>
                    <Text style={{ fontSize: 12, color: colors.textMuted, marginTop: 2 }}>
                      {formatMoney(budget.spentAmount, { decimals: 0 })} of {formatMoney(budget.amount, { decimals: 0 })}
                    </Text>
                  </View>
                  <View style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, backgroundColor: statusColor + '22' }}>
                    <Text style={{ color: statusColor, fontSize: 13, fontWeight: '700' }}>{budget.percentage}%</Text>
                  </View>
                </View>
                <View style={{ height: 8, backgroundColor: colors.border, borderRadius: 4 }}>
                  <View style={{ height: 8, borderRadius: 4, backgroundColor: statusColor, width: `${Math.min(100, budget.percentage)}%` }} />
                </View>
                <Text style={{ color: budget.isOverBudget ? colors.danger : colors.textMuted, fontSize: 12, fontWeight: budget.isOverBudget ? '600' : '400', marginTop: 8 }}>
                  {budget.isOverBudget
                    ? `Over budget by ${formatMoney(Math.abs(budget.remaining), { decimals: 0 })}`
                    : `${formatMoney(budget.remaining, { decimals: 0 })} remaining`}
                </Text>
              </Card>
            </Animated.View>
          );
        })
      ) : (
        <View style={{ alignItems: 'center', paddingTop: 48 }}>
          <AppIcon name="pie-chart-outline" family="ionicons" size={48} color={colors.textMuted} />
          <Text style={{ color: colors.textMuted, fontSize: 16, marginTop: 12 }}>No budgets set yet</Text>
          <Text style={{ color: colors.textMuted, fontSize: 13, marginTop: 4 }}>Tap Add to create one</Text>
        </View>
      )}
    </ScreenScroll>
  );
}
