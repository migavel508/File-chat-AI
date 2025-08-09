import React from 'react';
import { Chart } from 'react-chartjs-2';

const ExcelVisualization = ({ data }) => {
  const chartData = {
    labels: data.map(item => item.label),  // Adjust based on your data structure
    datasets: [{
      label: 'Data Visualization',
      data: data.map(item => item.value),  // Adjust based on your data structure
      backgroundColor: 'rgba(75, 192, 192, 0.6)',
    }]
  };

  return (
    <div>
      <h3>Excel Data Visualization</h3>
      <Chart type="bar" data={chartData} />
    </div>
  );
};

export default ExcelVisualization;
