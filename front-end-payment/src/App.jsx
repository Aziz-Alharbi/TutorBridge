import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import HomePage from './Homepage';  
import PaymentPage from "./Paymentpage";  

const App = () => {
  return (
    <Router>
      <Header />
      <Routes>
        <Route path="/" element={<HomePage />} />  
        <Route path="/payment" element={<PaymentPage />} />  
      </Routes>
      <Footer />
    </Router>
  );
};

export default App;
