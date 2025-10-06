import React, { useState } from 'react';
import { useInstances, useChartData } from './hooks/useInstances';
import InstanceTable from './components/InstanceTable';
import InstanceChart from './components/InstanceChart';

function App() {
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState('');
  const [stateFilter, setStateFilter] = useState('');
  const [regionFilter, setRegionFilter] = useState('');

  const { data, total, loading: tableLoading, error: tableError } = useInstances(
    page,
    limit,
    search,
    stateFilter,
    regionFilter
  );
  const { chartData, loading: chartLoading, error: chartError } = useChartData();

  return (
    <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      <h1>EC2 Inventory Admin Dashboard</h1>

      {/* Filters and Search */}
      <div style={{ marginBottom: '20px', display: 'flex', gap: '10px' }}>
        <input
          placeholder="Search by ID or Type"
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ width: '200px' }}
        />
        <input
          placeholder="Filter by State (e.g., running)"
          value={stateFilter}
          onChange={e => setStateFilter(e.target.value)}
          style={{ width: '200px' }}
        />
        <input
          placeholder="Filter by Region (e.g., us-east-1)"
          value={regionFilter}
          onChange={e => setRegionFilter(e.target.value)}
          style={{ width: '200px' }}
        />
      </div>

      {/* Table */}
      {tableLoading && <div className="loading">Loading instances...</div>}
      {tableError && <div className="error">{tableError}</div>}
      {!tableLoading && !tableError && (
        <InstanceTable data={data} total={total} page={page} setPage={setPage} limit={limit} />
      )}

      {/* Chart */}
      <InstanceChart chartData={chartData} loading={chartLoading} error={chartError} />
    </div>
  );
}

export default App;