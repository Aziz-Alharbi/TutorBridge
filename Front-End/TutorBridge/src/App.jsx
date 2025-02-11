import React from 'react';
import '/src/App.css'
import Content from './components/Booking/Content'
import Header from './Header'
import Footer from './Footer'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';

import Subscriptions from './components/Subscription/Subscriptionspage'; // Ensure the path is correct
import Progress from './components/Progress/ProgressTracking'; 


import SignIn from "./components/Login/SignIn";
import Register from "./components/Login/Register";
import History from "./components/History/TutorRating";
import Profile from "./components/Profile/Profile";


function App() {
  

  return (
    <Router>
    <div className="app" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Header />
      <div style={{ flex: '1' }}>

      <Routes>
        <Route path="/Booking" element={<Content />} />
        <Route path="/subscriptions" element={<Subscriptions />} />
        <Route path="/progress" element={<Progress />} />
        <Route path="/History" element={<History />} />
        <Route path="/Profile" element={<Profile />} />


        <Route path="/" element={<SignIn />} />
        <Route path="/signin" element={<SignIn />} />
        <Route path="/register" element={<Register />} />
        
        </Routes>

        </div>

      <Footer />
      

    </div>
  </Router>
  );
  
}

export default App
