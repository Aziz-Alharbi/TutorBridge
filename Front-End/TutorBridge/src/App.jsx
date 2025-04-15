import React, { useState } from 'react';
import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';
import '/src/App.css';
import Content from './components/Booking/Content';
import Header from './Header';
import Footer from './Footer';
import Subscriptions from './components/Subscription/Subscriptionspage';
import PaymentPage from './components/Subscription/Paymentpage';
import PaymentSuccess from './components/Subscription/PaymentSuccess';
import Progress from './components/Progress/ProgressTracking';
import SignIn from "./components/Login/SignIn";
import Register from "./components/Login/Register";
import History from "./components/History/History";
import Profile from "./components/Profile/Profile";
import StudentProfile from "./components/Profile/StudentProfile";
import Search from "./components/Search/Search";
import MileStone from "./components/MileStone/BronzeCertificate";
import Message from './components/ChatBox/Message';
import TutorCalendar from './components/Booking/TutorCalendar';
import CardManagement from "./components/Subscription/CardManagement.jsx";
import FAQPage from './components/FAQ/faq.jsx';
import ContactForm from './components/ContactUs/ContactUs.jsx';
import Chatpopupstudentdash from './components/ChatBox/Chatpopupstudentdash.jsx';
import TutorMessages from './components/ChatBox/TutorMessage.jsx';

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
  const userRole = localStorage.getItem("userRole");

  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/Booking" element={<Content />} />
          <Route path="/subscriptions" element={<Subscriptions />} />
          <Route path="/progress" element={<Progress />} />
          <Route path="/History" element={<History />} />
          <Route path="/Profile" element={userRole === "student" ? <StudentProfile /> : <Profile />} />
          <Route path="/Home" element={<Search />} />
          <Route path="/Paymentpage" element={<PaymentPage />} />
          <Route path="/payment-success" element={<PaymentSuccess />} />
          <Route path="/" element={<SignIn />} />
          <Route path="/signin" element={<SignIn />} />
          <Route path="/register" element={<Register />} />
          <Route path="/MileStone" element={<MileStone />} />
          <Route path="/Message" element={<Message />} />
          <Route path="/calendar/:tutorId" element={<TutorCalendar />} />
          <Route path="/Faq" element={<FAQPage />} />
          <Route path="/Contact" element={<ContactForm />} />
          <Route path="/Studentchatpopup" element={<Chatpopupstudentdash />} />
          <Route path="/TutorMessage" element={<TutorMessages />} />
          <Route path="/manage-cards" element={<CardManagement />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
