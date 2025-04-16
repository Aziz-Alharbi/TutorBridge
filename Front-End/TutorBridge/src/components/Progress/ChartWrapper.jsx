import React, { useEffect, useRef, useState, useCallback } from 'react';
import Chart from 'chart.js/auto';

const ChartWrapper = ({
  chartId,
  chartType,
  data,
  options = {},
  onClick = null,
  onChartRef = null,
  ariaLabel = "Chart",
  plugins = []
}) => {
  const chartRef = useRef(null);
  const chartInstance = useRef(null);
  const [isRendered, setIsRendered] = useState(false);
  
  // Track if component is mounted to prevent updates after unmount
  const isMounted = useRef(true);
  
  // Use the provided chartId directly instead of generating a new random ID
  // This ensures chart IDs remain stable across renders
  const stableChartId = useRef(chartId);
  
  // Set mounted flag and clean up on unmount
  useEffect(() => {
    isMounted.current = true;
    
    return () => {
      isMounted.current = false;
      
      // Clean up the chart when component unmounts
      if (chartInstance.current) {
        try {
          chartInstance.current.destroy();
          chartInstance.current = null;
        } catch (err) {
          console.error("Error destroying chart:", err);
        }
      }
    };
  }, []);
  
  // Memoize chart destruction to avoid multiple teardowns
  const destroyChart = useCallback(() => {
    if (chartInstance.current) {
      console.log(`Destroying chart: ${stableChartId.current}`);
      try {
        chartInstance.current.destroy();
      } catch (err) {
        console.error("Error destroying chart:", err);
      }
      chartInstance.current = null;
    }
  }, []);
  
  // Use a specific function for chart creation to allow retries if needed
  const createChart = useCallback(() => {
    if (!chartRef.current || !isMounted.current) return;
    
    // Ensure any existing chart is destroyed first
    destroyChart();
    
    try {
      const ctx = chartRef.current.getContext('2d');
      if (ctx) {
        console.log(`Creating chart: ${stableChartId.current}`);
        
        // Create configuration with defaults optimized to prevent flickering
        const chartConfig = {
          type: chartType,
          data: JSON.parse(JSON.stringify(data)), // Create a deep copy to avoid reference issues
          options: {
            ...options,
            animation: {
              // Disable animation for initial render to prevent flickering
              duration: 0 
            },
            responsive: true,
            maintainAspectRatio: true,
            // Ensure rendering is optimized
            plugins: {
              legend: {
                display: options.plugins?.legend?.display !== false,
                labels: {
                  // Limit font updates to reduce reflows
                  font: {
                    ...options.plugins?.legend?.labels?.font
                  }
                }
              },
              tooltip: {
                enabled: true,
                ...options.plugins?.tooltip
              }
            }
          },
          plugins: plugins
        };
        
        // Create chart with optimized config
        chartInstance.current = new Chart(ctx, chartConfig);
        
        // Notify parent component of successful chart creation
        if (onChartRef && chartInstance.current) {
          onChartRef(chartInstance.current);
        }
        
        // Only enable animation after initial render
        if (chartInstance.current.options.animation) {
          chartInstance.current.options.animation.duration = 300; // Short animation for updates
        }
        
        if (isMounted.current) {
          setIsRendered(true);
        }
      }
    } catch (error) {
      console.error(`Error creating chart ${stableChartId.current}:`, error);
      // Clean up any partial chart instance
      destroyChart();
      
      if (isMounted.current) {
        setIsRendered(false);
      }
    }
  }, [chartType, destroyChart, onChartRef, options, plugins, data]);
  
  // Effect for initial chart creation
  useEffect(() => {
    // Add a small delay for DOM to be fully ready
    const timer = setTimeout(() => {
      if (isMounted.current) {
        createChart();
      }
    }, 50);
    
    // Cleanup function to destroy chart and cancel any pending timers
    return () => {
      clearTimeout(timer);
    };
  }, [createChart]);
  
  // Effect to update chart when data or options change
  useEffect(() => {
    // Only update if we already have a chart instance
    if (chartInstance.current && isRendered && isMounted.current) {
      try {
        // Optimize updates by checking for actual changes
        const currentDataStr = JSON.stringify(chartInstance.current.data);
        const newDataStr = JSON.stringify(data);
        
        // Only update if data actually changed
        if (currentDataStr !== newDataStr) {
          // Clone data to prevent reference issues
          const clonedData = JSON.parse(JSON.stringify(data));
          
          // Handle dataset updates more efficiently
          if (chartInstance.current.data.datasets && clonedData.datasets) {
            chartInstance.current.data.labels = [...clonedData.labels];
            
            // Update datasets in place
            clonedData.datasets.forEach((newDataset, i) => {
              if (chartInstance.current.data.datasets[i]) {
                // Update existing dataset
                Object.keys(newDataset).forEach(key => {
                  chartInstance.current.data.datasets[i][key] = newDataset[key];
                });
              } else {
                // Add new dataset if doesn't exist
                chartInstance.current.data.datasets[i] = newDataset;
              }
            });
            
            // Remove extra datasets if they exist
            if (chartInstance.current.data.datasets.length > clonedData.datasets.length) {
              chartInstance.current.data.datasets.length = clonedData.datasets.length;
            }
          } else {
            // If datasets structure is different, replace entire data object
            chartInstance.current.data = clonedData;
          }
        
          // Use 'none' mode for performance on updates
          chartInstance.current.update('none');
        }
        
        // Update options if needed
        if (options && Object.keys(options).length > 0) {
          let optionsChanged = false;
          
          // Check and update top-level options
          Object.keys(options).forEach(key => {
            if (JSON.stringify(chartInstance.current.options[key]) !== JSON.stringify(options[key])) {
              chartInstance.current.options[key] = options[key];
              optionsChanged = true;
            }
          });
          
          // Update chart if options changed
          if (optionsChanged) {
            chartInstance.current.update('none');
          }
        }
      } catch (error) {
        console.error(`Error updating chart ${stableChartId.current}:`, error);
        
        // If update fails, try to recreate the chart
        if (isMounted.current) {
          setTimeout(() => {
            createChart();
          }, 50);
        }
      }
    }
  }, [data, options, isRendered, createChart]);
  
  // Handle window resize events to properly redraw charts
  useEffect(() => {
    const handleResize = () => {
      if (chartInstance.current && isMounted.current) {
        chartInstance.current.resize();
      }
    };
    
    window.addEventListener('resize', handleResize);
    
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);
  
  return (
    <canvas
      id={stableChartId.current}
      ref={chartRef}
      onClick={onClick}
      aria-label={ariaLabel}
      role="img"
      tabIndex="0"
      style={{ width: '100%', height: '100%' }}
    ></canvas>
  );
};

export default React.memo(ChartWrapper);