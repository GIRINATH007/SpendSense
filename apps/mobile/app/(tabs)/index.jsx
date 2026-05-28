import { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Colors } from '../../constants/colors';
import { useThemeStore } from '../../stores/themeStore';
import { useAuthStore } from '../../stores/authStore';
import { useDashboardSummary, useDashboardCharts } from '../../hooks/useDashboard';
import Card from '../../components/ui/Card';
import CategoryBadge from '../../components/ui/CategoryBadge';
import { ScreenScroll } from '../../components/ui/Screen';
import Fab from '../../components/ui/Fab';
import { AppIcon } from '../../components/ui/Icon';
import { Radius } from '../../constants/theme';
import { formatMoney } from '../../lib/formatMoney';

export default function DashboardScreen() {
  const router = useRouter();
  const isDark = useThemeStore((s) => s.isDark);
  const colors = isDark ? Colors.dark : Colors.light;
  const user = useAuthStore((s) => s.user);

  const now = new Date();
  const [month] = useState(now.getMonth() + 1);
  const [year] = useState(now.getFullYear());

  const { data: summary, refetch: refetchSummary } = useDashboardSummary(month, year);
  const { data: charts, refetch: refetchCharts } = useDashboardCharts(month, year);

  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([refetchSummary(), refetchCharts()]);
    setRefreshing(false);
  }, []);

  const getChangeText = (val) => (val > 0 ? `+${val.toFixed(0)}%` : val < 0 ? `${val.toFixed(0)}%` : '0%');

  const greeting = now.getHours() < 12 ? 'Morning' : now.getHours() < 17 ? 'Afternoon' : 'Evening';

  return (
    <View style={{ flex: 1 }}>
    <ScreenScroll
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
    >
      <Animated.View entering={FadeInDown.duration(500)} style={{ marginBottom: 20 }}>
        <Text style={{ fontSize: 14, color: colors.textMuted, fontWeight: '500' }}>Good {greeting}</Text>
        <Text style={{ fontSize: 26, fontWeight: '800', color: colors.textPrimary, marginTop: 4, letterSpacing: -0.4 }}>
          {user?.name || 'User'}
        </Text>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(500).delay(80)}>
        <Card
          style={{
            padding: 22,
            borderRadius: Radius.xl,
            backgroundColor: colors.primary,
            borderColor: colors.primaryLight + '55',
            shadowColor: colors.primary,
            shadowOpacity: 0.35,
          }}
        >
          <Text style={{ color: 'rgba(255,255,255,0.75)', fontSize: 12, fontWeight: '600', letterSpacing: 0.8 }}>NET BALANCE</Text>
          <Text style={{ color: '#FFF', fontSize: 36, fontWeight: '800', marginTop: 8 }}>{formatMoney(summary?.savings)}</Text>
          <View style={{ flexDirection: 'row', gap: 20, marginTop: 22 }}>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                <AppIcon name="arrow-down" family="ionicons" size={14} color={colors.success} />
                <Text style={{ color: 'rgba(255,255,255,0.65)', fontSize: 12 }}>Income</Text>
              </View>
              <Text style={{ color: '#FFF', fontSize: 17, fontWeight: '700' }}>{formatMoney(summary?.totalIncome)}</Text>
              <Text style={{ color: colors.success, fontSize: 11, marginTop: 2 }}>{summary ? getChangeText(summary.incomeChange) : ''}</Text>
            </View>
            <View style={{ width: 1, backgroundColor: 'rgba(255,255,255,0.15)' }} />
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                <AppIcon name="arrow-up" family="ionicons" size={14} color={colors.danger} />
                <Text style={{ color: 'rgba(255,255,255,0.65)', fontSize: 12 }}>Expenses</Text>
              </View>
              <Text style={{ color: '#FFF', fontSize: 17, fontWeight: '700' }}>{formatMoney(summary?.totalExpense)}</Text>
                  <Text style={{ color: '#FF9999', fontSize: 11, marginTop: 2 }}>{summary ? getChangeText(summary.expenseChange) : ''}</Text>
            </View>
          </View>
        </Card>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(500).delay(160)}>
        <Text style={{ fontSize: 18, fontWeight: '700', color: colors.textPrimary, marginBottom: 12, marginTop: 8 }}>Spending by Category</Text>
        {charts?.byCategory?.length > 0 ? (
          charts.byCategory.slice(0, 5).map((cat, i) => (
            <Card key={cat.categoryId || i} style={{ padding: 14 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
                  <CategoryBadge iconKey={cat.icon} color={cat.color} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 15, fontWeight: '600', color: colors.textPrimary }}>{cat.name}</Text>
                    <View style={{ height: 5, backgroundColor: colors.border, borderRadius: 3, marginTop: 8 }}>
                      <View style={{ height: 5, backgroundColor: cat.color, borderRadius: 3, width: `${cat.percentage}%` }} />
                    </View>
                  </View>
                </View>
                <View style={{ alignItems: 'flex-end', marginLeft: 12 }}>
                  <Text style={{ fontSize: 15, fontWeight: '700', color: colors.textPrimary }}>{formatMoney(cat.amount)}</Text>
                  <Text style={{ fontSize: 12, color: colors.textMuted }}>{cat.percentage}%</Text>
                </View>
              </View>
            </Card>
          ))
        ) : (
          <Card><Text style={{ color: colors.textMuted, textAlign: 'center' }}>No spending data yet</Text></Card>
        )}
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(500).delay(240)}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, marginBottom: 12 }}>
          <Text style={{ fontSize: 18, fontWeight: '700', color: colors.textPrimary }}>Recent Activity</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/transactions')}>
            <Text style={{ color: colors.primary, fontSize: 14, fontWeight: '600' }}>See all</Text>
          </TouchableOpacity>
        </View>
        {charts?.recentTransactions?.length > 0 ? (
          charts.recentTransactions.map((tx) => (
            <Card key={tx.id} style={{ padding: 14 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <CategoryBadge
                    iconKey={tx.type === 'INCOME' ? 'trending-up' : tx.category?.icon}
                    color={tx.type === 'INCOME' ? colors.success : colors.danger}
                  />
                  <View>
                    <Text style={{ fontSize: 15, fontWeight: '600', color: colors.textPrimary }}>
                      {tx.category?.name || (tx.type === 'INCOME' ? 'Income' : 'Expense')}
                    </Text>
                    <Text style={{ fontSize: 12, color: colors.textMuted, marginTop: 2 }}>
                      {new Date(tx.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      {tx.note ? ` · ${tx.note.substring(0, 20)}` : ''}
                    </Text>
                  </View>
                </View>
                <Text style={{ fontSize: 16, fontWeight: '700', color: tx.type === 'INCOME' ? colors.success : colors.danger }}>
                  {(tx.type === 'INCOME' ? '+' : '-') + formatMoney(tx.amount)}
                </Text>
              </View>
            </Card>
          ))
        ) : (
          <Card><Text style={{ color: colors.textMuted, textAlign: 'center' }}>No transactions yet. Tap + to add one.</Text></Card>
        )}
      </Animated.View>
    </ScreenScroll>
    <Fab onPress={() => router.push('/transaction/add')} />
    </View>
  );
}
