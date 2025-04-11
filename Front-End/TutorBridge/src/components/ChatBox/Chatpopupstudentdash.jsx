import React, { useState } from 'react';
import Message from './Message'; // Your existing Message component
import './ChatPopup.css';

const Chatpopupstudentdash = () => {
    const [isOpen, setIsOpen] = useState(false);
  
    return (
      <div className="chat-popup-container">
        <button className="chat-toggle" onClick={() => setIsOpen(!isOpen)}>
          💬
        </button>
        {isOpen && (
          <div className="chat-popup">
            <div className="chat-header">
              <span>Chat</span>
              <button className="close-chat" onClick={() => setIsOpen(false)}>✖</button>
            </div>
            <Message />
          </div>
        )}
      </div>
    );
  };

export default Chatpopupstudentdash;
