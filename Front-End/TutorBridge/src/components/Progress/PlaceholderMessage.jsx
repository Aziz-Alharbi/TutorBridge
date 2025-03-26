import React from 'react';

const PlaceholderMessage = ({ 
  icon, 
  title, 
  messages, 
  className 
}) => {
  return (
    <div className={`placeholder-message ${className || ''}`}>
      <div className="placeholder-content">
        <div className="placeholder-icon">{icon}</div>
        <h4>{title}</h4>
        {messages.map((message, index) => (
          <p key={index}>{message}</p>
        ))}
      </div>
    </div>
  );
};

export default PlaceholderMessage;