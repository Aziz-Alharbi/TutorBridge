import React, { useEffect } from 'react';
import './app.css';
import Chart from 'chart.js/auto';

function ProgressTracking() {
    useEffect(() => {
        // Initialize Progress Overview Chart
        const ctxProgress = document.getElementById('progressChart').getContext('2d');
        new Chart(ctxProgress, {
            type: 'doughnut',
            data: {
                labels: ['Completed', 'Remaining'],
                datasets: [{
                    data: [80, 20],
                    backgroundColor: ['#4CAF50', '#f44336']
                }]
            }
        });

        // Initialize Grades Chart
        const ctxGrades = document.getElementById('gradesChart').getContext('2d');
        new Chart(ctxGrades, {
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

        // Initialize Module Selection Chart
        const ctxModule = document.getElementById('moduleSelectionChart').getContext('2d');
        new Chart(ctxModule, {
            type: 'polarArea',
            data: {
                labels: ['Module 1', 'Module 2', 'Module 3'],
                datasets: [{
                    data: [30, 25, 45],
                    backgroundColor: ['#ff6384', '#36a2eb', '#cc65fe']
                }]
            }
        });

        // Initialize Goals and Needs Chart
        const ctxGoals = document.getElementById('goalsChart').getContext('2d');
        new Chart(ctxGoals, {
            type: 'pie',
            data: {
                labels: ['Algorithms', 'Usability', 'Development', 'Other'],
                datasets: [{
                    data: [20, 30, 40, 10],
                    backgroundColor: ['#ffcd56', '#ff6384', '#36a2eb', '#cc65fe']
                }]
            }
        });
    }, []);

    return (
        <div>
            <header className="header">TutorBridge</header>
            <nav className="nav-bar">
                <a href="#home">Home</a>
                <a href="#about-us">About Us</a>
                <a href="#booking">Booking</a>
                <a href="#progress-tracking" className="text-blue-600">Progress Tracking</a>
                <a href="#subscriptions">Subscriptions</a>
                <a href="#history">History</a>
                <a href="#profile">Profile</a>
            </nav>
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
            <footer className="footer">
                © 2025 TutorBridge. All rights reserved. <a href="#about-us" style={{ color: 'white', textDecoration: 'underline' }}>About Us</a>
            </footer>
        </div>
    );
}

export default ProgressTracking;

