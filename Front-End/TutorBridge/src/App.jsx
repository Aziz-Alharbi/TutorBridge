import React from 'react';
import '/src/App.css'
import Content from './components/BookingComponents/Content'
import Header from './components/BookingComponents/Header'
import Footer from './components/BookingComponents/Footer'



function App() {
  

  return (
    <div className="app">
      <Header />
      <Content />
      <Footer />
      {/* Add other components here */}
    </div>
  );
}

export default App
