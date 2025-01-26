import React from 'react';

const Footer = () => {
  return (
    <footer style={{ 
      backgroundColor: '#4c7ca6', // Use the blue color from your design
      color: 'white', // Ensure text is readable on the blue background
      padding: '20px', // Add padding for better spacing
      textAlign: 'left', // Center the text
      width: '100%', // Ensure the footer spans the full width
    }}>
      <p>© 2025 TutorBridge. All rights reserved.</p>
    </footer>
  );
};

export default Footer;