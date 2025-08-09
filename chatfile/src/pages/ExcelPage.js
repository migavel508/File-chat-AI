import React, { useState } from 'react';
import axios from 'axios';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  RadialLinearScale,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,

} from 'chart.js';
import { Bar, Line, Pie, Radar } from 'react-chartjs-2';
import zoomPlugin from 'chartjs-plugin-zoom';


// Register the necessary components from Chart.js
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  RadialLinearScale,
  ArcElement,
  Filler,
  Title,
  Tooltip,
  Legend,
  zoomPlugin // Register the zoom plugin
);

const ExcelVisualization = () => {
  const [data, setData] = useState([]);
  const [summary, setSummary] = useState('');
  const [file, setFile] = useState(null);
  const [columns, setColumns] = useState([]);
  const [selectedColumn, setSelectedColumn] = useState('');
  const [labelColumn, setLabelColumn] = useState('');
  const [chartType, setChartType] = useState('Bar'); // State to control chart type
  const [fullScreen, setFullScreen] = useState(false); // Fullscreen state

  // Handle file upload
  const handleFileUpload = (e) => {
    setFile(e.target.files[0]);
  };

  // Handle form submission to upload file and receive data
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return alert('Please upload a file');

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await axios.post('http://localhost:5000/extract-data', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const extractedData = response.data.data;
      setData(extractedData);
      setSummary(response.data.summary);

      if (extractedData.length > 0) {
        setColumns(Object.keys(extractedData[0]));
        setSelectedColumn(Object.keys(extractedData[0])[1]);
        setLabelColumn(Object.keys(extractedData[0])[0]);
      }
    } catch (error) {
      console.error('Error uploading file:', error);
    }
  };

  // Handle column selection for analysis
  const handleColumnChange = (e) => {
    setSelectedColumn(e.target.value);
  };

  // Handle label selection
  const handleLabelColumnChange = (e) => {
    setLabelColumn(e.target.value);
  };

  // Handle chart type selection
  const handleChartTypeChange = (e) => {
    setChartType(e.target.value);
  };

  // Toggle full-screen mode
  const toggleFullScreen = () => {
    setFullScreen(!fullScreen);
  };

  // Chart Data
  const chartData = {
    labels: data.map((item) => item[labelColumn]),
    datasets: [
      {
        label: selectedColumn,
        data: data.map((item) => item[selectedColumn]),
        backgroundColor: (context) => {
          const gradient = context.chart.ctx.createLinearGradient(0, 0, 0, 400);
          gradient.addColorStop(0, 'rgba(75, 192, 192, 0.8)');
          gradient.addColorStop(1, 'rgba(153, 102, 255, 0.8)');
          return gradient;
        },
        borderColor: 'rgba(75, 192, 192, 1)',
        borderWidth: 2,
        fill: true,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false, // To handle large/full-screen view
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: `Data Visualization for ${selectedColumn}`,
      },
      tooltip: {
        enabled: true,
        callbacks: {
          label: function (context) {
            return `${context.dataset.label}: ${context.raw}`;
          },
        },
      },
      zoom: {
        pan: {
          enabled: true,
          mode: 'x',
        },
        zoom: {
          enabled: true,
          drag: false,
          mode: 'x',
          speed: 0.1,
        },
      },
    },
    scales: {
      x: {
        type: 'category',
        ticks: {
          color: '#444',
        },
      },
      y: {
        beginAtZero: true,
        ticks: {
          color: '#444',
        },
      },
    },
  };

  // Determine which chart component to render
  const renderChart = () => {
    switch (chartType) {
      case 'Bar':
        return <Bar data={chartData} options={options} />;
      case 'Line':
        return <Line data={chartData} options={options} />;
      case 'Pie':
        return <Pie data={chartData} options={options} />;
      case 'Radar':
        return <Radar data={chartData} options={options} />;
      default:
        return <Bar data={chartData} options={options} />;
    }
  };

  return (
    <div>
      <h3>Excel Data Visualization</h3>

      {/* File Upload Form */}
      <form onSubmit={handleSubmit}>
        <input type="file" onChange={handleFileUpload} accept=".csv, .xlsx, .xls" />
        <button type="submit">Upload and Analyze</button>
      </form>

      {/* Dropdown to choose the label column */}
      {columns.length > 0 && (
        <div>
          <label htmlFor="label-column-select">Select Label Column:</label>
          <select id="label-column-select" value={labelColumn} onChange={handleLabelColumnChange}>
            {columns.map((col) => (
              <option key={col} value={col}>
                {col}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Dropdown to choose the column for analysis */}
      {columns.length > 0 && (
        <div>
          <label htmlFor="column-select">Select Column for Analysis:</label>
          <select id="column-select" value={selectedColumn} onChange={handleColumnChange}>
            {columns.map((col) => (
              <option key={col} value={col}>
                {col}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Dropdown to select chart type */}
      <div>
        <label htmlFor="chart-type-select">Select Chart Type:</label>
        <select id="chart-type-select" value={chartType} onChange={handleChartTypeChange}>
          <option value="Bar">Bar Chart</option>
          <option value="Line">Line Chart</option>
          <option value="Pie">Pie Chart</option>
          <option value="Radar">Radar Chart</option>
        </select>
      </div>

      {/* Fullscreen Toggle Button */}
      <button onClick={toggleFullScreen}>
        {fullScreen ? 'Exit Full Screen' : 'Enter Full Screen'}
      </button>

      {/* Display the summary */}
      <div>
        <h4>Summary</h4>
        <p>{summary}</p>
      </div>

      {/* Display the chart */}
      <div
        style={{
          width: fullScreen ? '100vw' : '80%',
          height: fullScreen ? '100vh' : '500px',
          margin: '0 auto',
        }}
      >
        {data.length > 0 && selectedColumn && labelColumn && renderChart()}
      </div>
    </div>
  );
};

export default ExcelVisualization;
