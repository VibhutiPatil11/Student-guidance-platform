import React from 'react';
import { Line, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

export function TimeSeriesChart({ dataPoints = [], label = 'Score', color = 'rgba(79,70,229,0.8)' }) {
  const labels = dataPoints.map((d) => new Date(d.created_at).toLocaleDateString());
  const data = {
    labels,
    datasets: [
      {
        label,
        data: dataPoints.map((d) => d.value),
        borderColor: color,
        backgroundColor: color,
        tension: 0.3,
        fill: false,
      },
    ],
  };

  return <Line data={data} />;
}

export function CategoryBar({ categories = {} }) {
  const labels = Object.keys(categories);
  const data = {
    labels,
    datasets: [
      {
        label: 'Category scores',
        data: Object.values(categories),
        backgroundColor: labels.map(() => 'rgba(99,102,241,0.85)'),
      },
    ],
  };

  return <Bar data={data} />;
}
