
import React from 'react';

const Footer = () => {
  return (
    <footer style={{ 
      background: '#4c7ca6', 
      padding: '25px 20px', 
      width: '100vw',  // Use 100% instead of 100vw for better responsiveness 
      boxSizing: 'border-box', 
      borderTop: '1px solid #ddd',
      position: 'relative',  // Ensure it's part of the normal flow
      bottom: '0' 
      
    }}>

      <p className="m-0">&copy; {new Date().getFullYear()} TutorBridge. All rights reserved.</p>
     
    </footer>
   
  );
};

export default Footer;
