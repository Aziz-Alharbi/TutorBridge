import React, { useState } from 'react';





const Header = () => {
  const [activeView, setActiveView] = useState('search'); // Default view is 'search'

  return (
      <>
        {/* Header Section */}

        <header
          style={{
            background: '#4c7ca6',
            padding: '10px 20px',
            borderBottom: '1px solid #ddd',
            boxSizing: 'border-box',
            width: '100%',
            
          }}
        >

          <div className= 'Component' style={{ display: 'flex' }}>
          <a style={{ margin: '0px 20px 0px 10px', color: '#fff', fontWeight: 'bold', fontSize: 'x-large' }}>TutorBridge</a>
          <nav>
            <a href="/Booking" style={{ margin: '0px 10px 0px 620px', color: '#fff', fontWeight: 'bold', fontSize: 'large', borderLeft: '2px solid #ccc', borderRight: '2px solid #ccc', padding: '0px 10px 0px 10px' }} 
            onMouseEnter={(e) => (e.target.style.color = '#000')} onMouseLeave={(e) => (e.target.style.color = '#fff')}>Home</a>
            <a href="/about" style={{ color: '#fff', fontWeight: 'bold', fontSize: 'large', borderRight: '2px solid #ccc', padding: '0px 10px 0px 10px' }} 
            onMouseEnter={(e) => (e.target.style.color = '#000')} onMouseLeave={(e) => (e.target.style.color = '#fff')}>Booking</a>
            <a href="/about" style={{  color: '#fff' , fontWeight: 'bold', fontSize: 'large', borderRight: '2px solid #ccc', padding: '0px 10px 0px 10px' }} 
            onMouseEnter={(e) => (e.target.style.color = '#000')} onMouseLeave={(e) => (e.target.style.color = '#fff')}>Progress</a>
            <a href="/about" style={{  color: '#fff', fontWeight: 'bold', fontSize: 'large', borderRight: '2px solid #ccc', padding: '0px 10px 0px 10px' }} 
            onMouseEnter={(e) => (e.target.style.color = '#000')} onMouseLeave={(e) => (e.target.style.color = '#fff')}>Subscriptions</a>
            <a href="http://localhost:3000/tutor-list" style={{  color: '#fff', fontWeight: 'bold', fontSize: 'large', borderRight: '2px solid #ccc', padding: '0px 10px 0px 10px' }} 
            onMouseEnter={(e) => (e.target.style.color = '#000')} onMouseLeave={(e) => (e.target.style.color = '#fff')}>History</a>
            <a href="/Home" style={{  color: '#fff', fontWeight: 'bold', fontSize: 'large', borderRight: '2px solid #ccc', padding: '0px 10px 0px 10px' }} 
            onMouseEnter={(e) => (e.target.style.color = '#000')} onMouseLeave={(e) => (e.target.style.color = '#fff')}>Profile</a>
          </nav>

          </div>
        </header>


        
        
     
      </>
    );
  };


export default Header;
