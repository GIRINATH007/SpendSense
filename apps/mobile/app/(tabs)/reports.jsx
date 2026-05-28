import { useState } from 'react';
import { View, Text, Alert } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Colors } from '../../constants/colors';
import { useThemeStore } from '../../stores/themeStore';
import { useDashboardSummary, useDashboardCharts } from '../../hooks/useDashboard';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { ScreenScroll } from '../../components/ui/Screen';
import AppHeader from '../../components/ui/AppHeader';
import { AppIcon } from '../../components/ui/Icon';
import api from '../../lib/api';
import { formatMoney } from '../../lib/formatMoney';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

export default function ReportsScreen() {
  const isDark = useThemeStore((s) => s.isDark);
  const colors = isDark ? Colors.dark : Colors.light;
  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();

  const { data: summary } = useDashboardSummary(month, year);
  const { data: charts } = useDashboardCharts(month, year);

  const [csvLoading, setCsvLoading] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);

  const downloadReport = async (format) => {
    const setLoading = format === 'csv' ? setCsvLoading : setPdfLoading;
    setLoading(true);
    try {
      const response = await api.get(`/reports/${format}`, { responseType: 'blob' });
      const fileUri = `${FileSystem.documentDirectory}fintrack-report.${format}`;
      const base64 = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(',')[1]);
        reader.readAsDataURL(response.data);
      });
      await FileSystem.writeAsStringAsync(fileUri, base64, { encoding: FileSystem.EncodingType.Base64 });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri);
      } else {
        Alert.alert('Saved', `Report saved to ${fileUri}`);
      }
    } catch {
      Alert.alert('Error', 'Failed to download report');
    } finally {
      setLoading(false);
    }
  };

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const summaryRows = [
    { label: 'Total income', value: formatMoney(summary?.totalIncome), color: colors.success, icon: 'trending-up' },
    { label: 'Total expenses', value: formatMoney(summary?.totalExpense), color: colors.danger, icon: 'trending-down' },
    { label: 'Net savings', value: formatMoney(summary?.savings), color: colors.primary, icon: 'wallet-outline' },
    { label: 'Savings rate', value: `${(summary?.savingsRate || 0).toFixed(1)}%`, color: colors.accent, icon: 'stats-chart-outline' },
  ];

  return (
    <ScreenScroll>
      <AppHeader title="Reports" subtitle={`${monthNames[month - 1]} ${year}`} />

      <Animated.View entering={FadeInDown.duration(500)}>
        <Card style={{ padding: 20 }}>
          <Text style={{ fontSize: 16, fontWeight: '700', color: colors.textPrimary, marginBottom: 16 }}>Monthly summary</Text>
          {summaryRows.map((item, i) => (
            <View key={i} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: i < summaryRows.length - 1 ? 14 : 0 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <AppIcon name={item.icon} family="ionicons" size={20} color={item.color} />
                <Text style={{ fontSize: 14, color: colors.textSecondary }}>{item.label}</Text>
              </View>
              <Text style={{ fontSize: 16, fontWeight: '700', color: item.color }}>{item.value}</Text>
            </View>
          ))}
        </Card>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(500).delay(80)}>
        <Card style={{ padding: 20 }}>
          <Text style={{ fontSize: 16, fontWeight: '700', color: colors.textPrimary, marginBottom: 16 }}>6-month trend</Text>
          {charts?.trend?.map((m, i) => {
            const maxVal = Math.max(...(charts.trend.map((t) => Math.max(t.income, t.expense))), 1);
            return (
              <View key={i} style={{ marginBottom: 14 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                  <Text style={{ fontSize: 13, color: colors.textMuted, fontWeight: '600' }}>{m.label}</Text>
                  <Text style={{ fontSize: 12, color: colors.textMuted }}>Save: {formatMoney(m.savings)}</Text>
                </View>
                <View style={{ gap: 4 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <AppIcon name="arrow-down" family="ionicons" size={12} color={colors.success} />
                    <View style={{ flex: 1, height: 6, backgroundColor: colors.border, borderRadius: 3 }}>
                      <View style={{ height: 6, backgroundColor: colors.success, borderRadius: 3, width: `${(m.income / maxVal) * 100}%` }} />
                    </View>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <AppIcon name="arrow-up" family="ionicons" size={12} color={colors.danger} />
                    <View style={{ flex: 1, height: 6, backgroundColor: colors.border, borderRadius: 3 }}>
                      <View style={{ height: 6, backgroundColor: colors.danger, borderRadius: 3, width: `${(m.expense / maxVal) * 100}%` }} />
                    </View>
                  </View>
                </View>
              </View>
            );
          })}
        </Card>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(500).delay(160)} style={{ gap: 12, marginTop: 4 }}>
        <Button title="Export CSV report" onPress={() => downloadReport('csv')} loading={csvLoading} variant="secondary" />
        <Button title="Export PDF report" onPress={() => downloadReport('pdf')} loading={pdfLoading} variant="secondary" />
      </Animated.View>
    </ScreenScroll>
  );
}
