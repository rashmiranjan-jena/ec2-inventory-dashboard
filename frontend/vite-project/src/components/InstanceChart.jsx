import React from "react";
import { Pie } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

function InstanceChart({ chartData, loading, error }) {
  if (loading) return <div className="loading">Loading chart...</div>;
  if (error) return <div className="error">{error}</div>;
  if (!chartData.labels.length) return <div>No data available for chart.</div>;

  return (
    <div style={{ width: "400px", marginTop: "40px" }}>
      <h2>Instances by State</h2>
      <Pie
        data={chartData}
        options={{ responsive: true, plugins: { legend: { position: "top" } } }}
      />
    </div>
  );
}

export default InstanceChart;
