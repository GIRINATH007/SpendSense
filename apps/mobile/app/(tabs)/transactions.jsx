import { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, RefreshControl, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../../constants/colors';
import { useThemeStore } from '../../stores/themeStore';
import { useTransactions, useDeleteTransaction } from '../../hooks/useTransactions';
import Card from '../../components/ui/Card';
import CategoryBadge from '../../components/ui/CategoryBadge';
import { Screen } from '../../components/ui/Screen';
import AppHeader from '../../components/ui/AppHeader';
import Fab from '../../components/ui/Fab';
import { AppIcon } from '../../components/ui/Icon';
import { Radius, Spacing } from '../../constants/theme';
import { formatMoneySigned } from '../../lib/formatMoney';
import { getTabBarBottomOffset } from '../../lib/tabBar';

export default function TransactionsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const isDark = useThemeStore((s) => s.isDark);
  const colors = isDark ? Colors.dark : Colors.light;

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState(null);
  const [page, setPage] = useState(1);

  const params = { page, limit: 20, ...(search && { search }), ...(typeFilter && { type: typeFilter }) };
  const { data, refetch } = useTransactions(params);
  const deleteMutation = useDeleteTransaction();

  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = useCallback(async () => { setRefreshing(true); await refetch(); setRefreshing(false); }, []);

  const transactions = data?.data || [];
  const meta = data?.meta || {};
  const listBottomPad = getTabBarBottomOffset(insets);

  const handleDelete = (id) => {
    Alert.alert('Delete', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteMutation.mutate(id) },
    ]);
  };

  const FilterPill = ({ label, value }) => {
    const active = typeFilter === value;
    return (
      <TouchableOpacity
        onPress={() => setTypeFilter(typeFilter === value ? null : value)}
        style={{
          paddingHorizontal: 14,
          paddingVertical: 8,
          borderRadius: Radius.pill,
          backgroundColor: active ? colors.primary : colors.surface2,
          borderWidth: 1,
          borderColor: active ? colors.primary : colors.border,
        }}
      >
        <Text style={{ color: active ? '#FFF' : colors.textPrimary, fontSize: 13, fontWeight: '600' }}>{label}</Text>
      </TouchableOpacity>
    );
  };

  const renderItem = ({ item: tx }) => (
    <TouchableOpacity onPress={() => router.push(`/transaction/${tx.id}`)} onLongPress={() => handleDelete(tx.id)} activeOpacity={0.7}>
      <Card style={{ padding: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
            <CategoryBadge
              iconKey={tx.type === 'INCOME' ? 'trending-up' : tx.category?.icon}
              color={tx.type === 'INCOME' ? colors.success : colors.danger}
            />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 15, fontWeight: '600', color: colors.textPrimary }}>{tx.category?.name || tx.type}</Text>
              <Text style={{ fontSize: 12, color: colors.textMuted, marginTop: 2 }} numberOfLines={1}>
                {new Date(tx.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
                {tx.note ? ` · ${tx.note}` : ''}
              </Text>
            </View>
          </View>
          <Text style={{ fontSize: 16, fontWeight: '700', color: tx.type === 'INCOME' ? colors.success : colors.danger }}>
            {formatMoneySigned(tx.amount, { isIncome: tx.type === 'INCOME' })}
          </Text>
        </View>
      </Card>
    </TouchableOpacity>
  );

  return (
    <Screen paddingHorizontal={0}>
      <View style={{ flex: 1, paddingHorizontal: Spacing.screenHorizontal }}>
        <AppHeader title="Transactions" />

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: colors.input,
            borderRadius: Radius.md,
            paddingHorizontal: 12,
            marginBottom: 12,
            borderWidth: 1,
            borderColor: colors.border,
          }}
        >
          <AppIcon name="search" family="ionicons" size={20} color={colors.textMuted} />
          <TextInput
            placeholder="Search notes..."
            placeholderTextColor={colors.placeholder}
            value={search}
            onChangeText={setSearch}
            style={{ flex: 1, color: colors.textPrimary, paddingVertical: 12, fontSize: 15, marginLeft: 8 }}
          />
        </View>

        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 8 }}>
          <FilterPill label="All" value={null} />
          <FilterPill label="Income" value="INCOME" />
          <FilterPill label="Expense" value="EXPENSE" />
        </View>

        <FlatList
          data={transactions}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: listBottomPad }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
          ListEmptyComponent={
            <View style={{ alignItems: 'center', paddingTop: 48 }}>
              <AppIcon name="file-tray-outline" family="ionicons" size={48} color={colors.textMuted} />
              <Text style={{ fontSize: 16, color: colors.textMuted, marginTop: 12 }}>No transactions yet</Text>
            </View>
          }
          ListFooterComponent={
            meta.hasNextPage ? (
              <TouchableOpacity onPress={() => setPage(page + 1)} style={{ alignItems: 'center', paddingVertical: 16 }}>
                <Text style={{ color: colors.primary, fontWeight: '600' }}>Load more</Text>
              </TouchableOpacity>
            ) : null
          }
        />
      </View>

      <Fab onPress={() => router.push('/transaction/add')} />
    </Screen>
  );
}
