import { useQuery } from '@tanstack/react-query';
import api from '../lib/api';

export const useDashboardSummary = (month, year) => {
  return useQuery({
    queryKey: ['dashboard', 'summary', month, year],
    queryFn: async () => {
      const { data } = await api.get('/dashboard/summary', { params: { month, year } });
      return data.data;
    },
  });
};

export const useDashboardCharts = (month, year) => {
  return useQuery({
    queryKey: ['dashboard', 'charts', month, year],
    queryFn: async () => {
      const { data } = await api.get('/dashboard/charts', { params: { month, year } });
      return data.data;
    },
  });
};
