import React, { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';

const ChartWrapper = ({
  chartId,
  chartType,
  data,
  options = {},
  onClick = null,
  onChartRef = null,
  ariaLabel = "Chart",
  plugins = [] // Add this line to accept plugins
}) => {
  const chartRef = useRef(null);
  const chartInstance = useRef(null);

  useEffect(() => {
    if (!chartRef.current) return;
    // Destroy existing chart if it exists
    if (chartInstance.current) {
      chartInstance.current.destroy();
    }
    // Create new chart
    const ctx = chartRef.current.getContext('2d');
    if (ctx) {
      chartInstance.current = new Chart(ctx, {
        type: chartType,
        data: data,
        options: options,
        plugins: plugins // Add this line to use the plugins
      });
      // Pass chart instance to parent if needed
      if (onChartRef) {
        onChartRef(chartInstance.current);
      }
    }
    // Cleanup on unmount
    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [chartType, data, options, onChartRef, plugins]); // Add plugins to dependency array

  return (
    <canvas
      id={chartId}
      ref={chartRef}
      onClick={onClick}
      aria-label={ariaLabel}
      role="img"
      tabIndex="0"
    ></canvas>
  );
};

export default ChartWrapper;