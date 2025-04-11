import React from 'react';
import ChartWrapper from "./ChartWrapper";
import PlaceholderMessage from "./PlaceholderMessage";

const GradesCard = ({ studentData, selectedModules }) => {
  // Create custom tooltip to show letter grade
  const customTooltip = (props) => {
    const { active, payload, label } = props;
    
    if (active && payload && payload.length) {
      const moduleLabel = label;
      const percentageValue = payload[0].value;
      const letterGrade = studentData.letterGrades[moduleLabel];
      
      return (
        <div className="custom-tooltip" style={{ 
          backgroundColor: '#333', 
          color: '#fff', 
          padding: '10px', 
          borderRadius: '5px',
          border: '1px solid #666' 
        }}>
          <p className="label">{`${moduleLabel}`}</p>
          <p>{`Grade: ${letterGrade}`}</p>
          <p>{`Percentage: ${percentageValue}%`}</p>
        </div>
      );
    }
    
    return null;
  };

  const gradesOptions = {
    scales: {
      y: {
        beginAtZero: true,
        max: 100
      }
    },
    plugins: {
      tooltip: {
        callbacks: {
          label: function(context) {
            const moduleIndex = context.dataIndex;
            const moduleName = chartLabels[moduleIndex];
            const letterGrade = studentData.letterGrades[moduleName];
            return `Grade: ${letterGrade} (${context.formattedValue}%)`;
          }
        }
      }
    }
  };

  // Use the actual module names from selectedModules if available
  // Otherwise, fall back to generic labels
  const chartLabels = selectedModules && selectedModules.length > 0 
    ? selectedModules 
    : ['Module 1', 'Module 2', 'Module 3'];

  // Define a function to create custom tooltips
  const getLetterGradeLabel = (tooltipItem) => {
    const moduleIndex = tooltipItem.dataIndex;
    const moduleName = chartLabels[moduleIndex];
    const letterGrade = studentData.letterGrades[moduleName];
    return `${moduleName}: ${letterGrade} (${tooltipItem.formattedValue}%)`;
  };

  // Format the data to include letter grades as labels
  const gradesData = {
    labels: chartLabels,
    datasets: [{
      label: 'Grade %',
      data: studentData.grades,
      backgroundColor: ['#2196f3', '#00bcd4', '#009688']
    }]
  };

  // Custom plugins to display letter grades on bars
  const plugins = [{
    afterDraw: function(chart) {
      const ctx = chart.ctx;
      
      chart.data.datasets[0].data.forEach((value, index) => {
        const meta = chart.getDatasetMeta(0);
        const rect = meta.data[index];
        const moduleName = chartLabels[index];
        const letterGrade = studentData.letterGrades[moduleName] || "";
        
        // Text properties
        ctx.fillStyle = "#000";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = "14px Arial";
        
        // Position the letter grade on top of the bar
        const x = rect.x;
        const y = rect.y - 15; // Position above the bar
        
        ctx.fillText(letterGrade, x, y);
      });
    }
  }];

  return (
    <div className="card">
      <h3>Grades</h3>
      {studentData.gradesSubmitted ? (
        <ChartWrapper
          chartId="gradesChart"
          chartType="bar"
          data={gradesData}
          options={gradesOptions}
          plugins={plugins}
          ariaLabel="Student grades chart"
        />
      ) : (
        <PlaceholderMessage
          icon="📊"
          title="Grades Not Available Yet"
          messages={[
            "Your tutor has not uploaded your grades.",
            "Please check back later or contact your tutor."
          ]}
          className="grades-placeholder"
        />
      )}
    </div>
  );
};

export default GradesCard;