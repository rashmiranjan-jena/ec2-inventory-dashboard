import { useState, useEffect } from 'react';
import axios from 'axios';

export function useInstances(page, limit, search, stateFilter, regionFilter) {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchInstances = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await axios.get('/api/instances', {
          params: { page, limit, search, state: stateFilter, region: regionFilter },
        });
        setData(res.data.data);
        setTotal(res.data.total);
      } catch (err) {
        setError('Failed to fetch instances. Please try again.');
        console.error('Error fetching instances:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchInstances();
  }, [page, limit, search, stateFilter, regionFilter]);

  return { data, total, loading, error };
}

export function useChartData() {
  const [chartData, setChartData] = useState({ labels: [], datasets: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchChartData = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await axios.get('/api/instances-by-state');
        const labels = res.data.map(item => item.state);
        const counts = res.data.map(item => item.count);
        setChartData({
          labels,
          datasets: [
            {
              label: 'Instances by State',
              data: counts,
              backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF'],
            },
          ],
        });
      } catch (err) {
        setError('Failed to fetch chart data. Please try again.');
        console.error('Error fetching chart data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchChartData();
  }, []);

  return { chartData, loading, error };
}