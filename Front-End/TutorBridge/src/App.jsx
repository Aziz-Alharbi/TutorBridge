import React, { useState } from 'react';
import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';
import '/src/App.css';
import Content from './components/Booking/Content';
import Header from './Header';
import Footer from './Footer';
import Subscriptions from './components/Subscription/Subscriptionspage';
import CardManagement from './components/Subscription/CardManagement'; 
import PaymentPage from './components/Subscription/Paymentpage';
import Progress from './components/Progress/ProgressTracking';
import SignIn from "./components/Login/SignIn";
import Register from "./components/Login/Register";
import History from "./components/History/History"; // Updated import
import Profile from "./components/Profile/Profile";
import Search from "./components/Search/Search";
import MileStone from "./components/MileStone/BronzeCertificate"
import Message from './components/ChatBox/Message';
import TutorCalendar from './components/Booking/TutorCalendar';
// import CardManagement from "./components/Subscription/CardManagement.jsx";

const Layout = ({ children }) => {
  const location = useLocation();
  const noHeaderFooter = ['/signin', '/register', '/'].includes(location.pathname.toLowerCase());

  return (
    <div className="app" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {!noHeaderFooter && <Header />}
      <div style={{ flex: '1' }}>{children}</div>
      {!noHeaderFooter && <Footer />}
    </div>
  );
};

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/Booking" element={<Content />} />
          <Route path="/subscriptions" element={<Subscriptions />} />
          <Route path="/manage-cards" element={<CardManagement />} />  
          <Route path="/progress" element={<Progress />} />
          <Route path="/History" element={<History />} />
          <Route path="/Profile" element={<Profile />} />
          <Route path="/Home" element={<Search />} />
          <Route path="/Paymentpage" element={<PaymentPage />} />
          <Route path="/" element={<SignIn />} />
          <Route path="/signin" element={<SignIn />} />
          <Route path="/register" element={<Register />} />
          <Route path="/MileStone" element={<MileStone />} />
          <Route path="/Message" element={<Message />} />
          <Route path="/calendar/:tutorId" element={<TutorCalendar />} />
          <Route path="/manage-cards" element={<CardManagement />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;