import React from 'react'
import Header from './components/Header'
import Footer from './components/Footer'
import TutorRating from './components/TutorRating'
import './App.css'

function App() {
  return (
    <div className="app-container">
      <Header />
      <main className="main-content">
        <TutorRating />
      </main>
      <Footer />
    </div>
  )
}

export default App