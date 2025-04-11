import React, { useState } from 'react';
import TutorMessage from './TutorMessage';
import './ChatPopup.css';

const TutorChatPopups = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="chat-popup-container">
      <button className="chat-toggle" onClick={() => setIsOpen(!isOpen)}>
        💬
      </button>
      {isOpen && (
        <div className="chat-popup">
          <div className="chat-header">
            <span>Tutor Chat</span>
            <button className="close-chat" onClick={() => setIsOpen(false)}>✖</button>
          </div>
          <TutorMessage />
        </div>
      )}
    </div>
  );
};

export default TutorChatPopups;
