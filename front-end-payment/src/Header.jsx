import React, { useState } from 'react';

const Header = () => {
  return (
      <>
        
        <header
          style={{
            background: '#4c7ca6',
            padding: '10px 5px',
            borderBottom: '1px solid #ddd',
            boxSizing: 'border-box',
            width: '100%',
          }}
        >
          <div className='Component' style={{ display: 'flex' }}>
            <a style={{ margin: '0px 5px 0px 5px', color: '#fff', fontWeight: 'bold', fontSize: 'x-large' }}>TutorBridge</a>
            <nav>
              <a href="/home" style={{ margin: '0px 10px 0px 540px', color: '#fff', fontWeight: 'bold', fontSize: 'large', borderLeft: '2px solid #ccc', borderRight: '2px solid #ccc', padding: '0px 10px' }} 
                onMouseEnter={(e) => (e.target.style.color = '#000')} 
                onMouseLeave={(e) => (e.target.style.color = '#fff')}>Home</a>
              <a href="/booking" style={{ color: '#fff', fontWeight: 'bold', fontSize: 'large', borderRight: '2px solid #ccc', padding: '0px 10px' }} 
                onMouseEnter={(e) => (e.target.style.color = '#000')} 
                onMouseLeave={(e) => (e.target.style.color = '#fff')}>Booking</a>
              <a href="/progress" style={{ color: '#fff', fontWeight: 'bold', fontSize: 'large', borderRight: '2px solid #ccc', padding: '0px 10px' }} 
                onMouseEnter={(e) => (e.target.style.color = '#000')} 
                onMouseLeave={(e) => (e.target.style.color = '#fff')}>Progress</a>
              <a href="/subscriptions" style={{ color: '#fff', fontWeight: 'bold', fontSize: 'large', borderRight: '2px solid #ccc', padding: '0px 10px' }} 
                onMouseEnter={(e) => (e.target.style.color = '#000')} 
                onMouseLeave={(e) => (e.target.style.color = '#fff')}>Subscriptions</a>
              <a href="/history" style={{ color: '#fff', fontWeight: 'bold', fontSize: 'large', borderRight: '2px solid #ccc', padding: '0px 10px' }} 
                onMouseEnter={(e) => (e.target.style.color = '#000')} 
                onMouseLeave={(e) => (e.target.style.color = '#fff')}>History</a>
              <a href="/profile" style={{ color: '#fff', fontWeight: 'bold', fontSize: 'large', borderRight: '2px solid #ccc', padding: '0px 10px' }} 
                onMouseEnter={(e) => (e.target.style.color = '#000')} 
                onMouseLeave={(e) => (e.target.style.color = '#fff')}>Profile</a>
            </nav>
          </div>
        </header>
      </>
  );
};

export default Header;

