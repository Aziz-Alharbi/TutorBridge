import React from 'react';


const Footer = () => {
  return (
    <footer style={{ background: '#4c7ca6', padding: '5px 20px', borderTop: '1px solid #ddd', marginTop: '20px' }}>
      <p>&copy; {new Date().getFullYear()} TutorBridge. All rights reserved.</p>
    </footer>
  );
};

export default Footer;


