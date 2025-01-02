import React from 'react';
import '/src/App.css'
import Content from './components/Content'
import Header from './components/Header'
import Footer from './components/Footer'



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
