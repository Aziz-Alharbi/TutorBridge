import React, { useEffect } from 'react';
import './Progress.css';
import Chart from 'chart.js/auto';

function ProgressTracking() {
    useEffect(() => {
        let progressChart, gradesChart, moduleSelectionChart, goalsChart;
      
        try {
          const ctxProgress = document.getElementById('progressChart').getContext('2d');
          progressChart = new Chart(ctxProgress, {
            type: 'doughnut',
            data: {
              labels: ['Completed', 'Remaining'],
              datasets: [{
                data: [80, 20],
                backgroundColor: ['#4CAF50', '#f44336']
              }]
            }
          });
      
          const ctxGrades = document.getElementById('gradesChart').getContext('2d');
          gradesChart = new Chart(ctxGrades, {
            type: 'bar',
            data: {
              labels: ['Module 1', 'Module 2', 'Module 3'],
              datasets: [{
                label: 'Grade %',
                data: [65, 85, 90],
                backgroundColor: ['#2196f3', '#00bcd4', '#009688']
              }]
            },
            options: {
              scales: {
                y: {
                  beginAtZero: true,
                  max: 100
                }
              }
            }
          });
      
          const ctxModule = document.getElementById('moduleSelectionChart').getContext('2d');
          moduleSelectionChart = new Chart(ctxModule, {
            type: 'polarArea',
            data: {
              labels: ['Module 1', 'Module 2', 'Module 3'],
              datasets: [{
                data: [30, 25, 45],
                backgroundColor: ['#ff6384', '#36a2eb', '#cc65fe']
              }]
            }
          });
      
          const ctxGoals = document.getElementById('goalsChart').getContext('2d');
          goalsChart = new Chart(ctxGoals, {
            type: 'pie',
            data: {
              labels: ['Algorithms', 'Usability', 'Development', 'Other'],
              datasets: [{
                data: [20, 30, 40, 10],
                backgroundColor: ['#ffcd56', '#ff6384', '#36a2eb', '#cc65fe']
              }]
            }
          });
      
        } catch (error) {
          console.error('Chart initialization error:', error);
        }
      
        // Cleanup function to destroy charts
        return () => {
          if (progressChart) progressChart.destroy();
          if (gradesChart) gradesChart.destroy();
          if (moduleSelectionChart) moduleSelectionChart.destroy();
          if (goalsChart) goalsChart.destroy();
        };
      }, []);
      

    return (
        <div>
           
            <div className="content">
                <div className="card">
                    <h3>Progress Overview</h3>
                    <canvas id="progressChart"></canvas>
                </div>
                <div className="card">
                    <h3>Grades</h3>
                    <canvas id="gradesChart"></canvas>
                </div>
                <div className="card">
                    <h3>Your Module Selection</h3>
                    <canvas id="moduleSelectionChart"></canvas>
                </div>
                <div className="card">
                    <h3>Goals and Needs</h3>
                    <canvas id="goalsChart"></canvas>
                </div>
            </div>
            
        </div>
    );
}

export default ProgressTracking;

