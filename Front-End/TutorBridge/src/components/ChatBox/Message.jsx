import React, { useState } from 'react';
import './Message.css';
const Message = () => {
  const [selectedTutor, setSelectedTutor] = useState(null);
  const [messages, setMessages] = useState([]);
  const [recentChats, setRecentChats] = useState([]);

  // Sample tutor list
  const tutors = [
    { id: 1, name: 'Dr. Sarah Johnson', subject: 'Mathematics', avatar: 'SJ' },
    { id: 2, name: 'Prof. Robert Chen', subject: 'Computer Science', avatar: 'RC' },
    { id: 3, name: 'Dr. Emily Williams', subject: 'Physics', avatar: 'EW' },
    { id: 4, name: 'Prof. Michael Taylor', subject: 'Chemistry', avatar: 'MT' },
    { id: 5, name: 'Dr. Lisa Brown', subject: 'Biology', avatar: 'LB' }
  ];

  // Handle sending a message
  const handleSendMessage = (message) => {
    if (!selectedTutor) return;

    const newMessage = {
      tutorId: selectedTutor.id,
      content: message,
      sender: 'You',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    // Add the message to the messages list
    setMessages([...messages, newMessage]);

    // Update recent chats with the latest message from the tutor
    const updatedRecentChats = recentChats.filter(chat => chat.tutorId !== selectedTutor.id);
    setRecentChats([
      {
        tutorId: selectedTutor.id,
        title: selectedTutor.name,
        subtitle: message,
        date: new Date().toLocaleDateString([], { month: '2-digit', day: '2-digit' }),
        icon: 'chat'
      },
      ...updatedRecentChats
    ]);
  };

  // Handle tutor replies (simulated)
  const handleTutorReply = (tutorId, message) => {
    const tutor = tutors.find(t => t.id === tutorId);
    if (!tutor) return;

    const newMessage = {
      tutorId: tutor.id,
      content: message,
      sender: tutor.name,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    // Add the message to the messages list
    setMessages([...messages, newMessage]);

    // Update recent chats with the latest message from the tutor
    const updatedRecentChats = recentChats.filter(chat => chat.tutorId !== tutor.id);
    setRecentChats([
      {
        tutorId: tutor.id,
        title: tutor.name,
        subtitle: message,
        date: new Date().toLocaleDateString([], { month: '2-digit', day: '2-digit' }),
        icon: 'chat'
      },
      ...updatedRecentChats
    ]);
  };

  // Handle clicking on a recent chat
  const handleRecentChatClick = (tutorId) => {
    const tutor = tutors.find(t => t.id === tutorId);
    if (tutor) {
      setSelectedTutor(tutor);
    }
  };

  // Filter messages for the selected tutor
  const filteredMessages = messages.filter(msg => selectedTutor && msg.tutorId === selectedTutor.id);

  return (
    <div className="app">
      {/* Left sidebar */}
      <div className="sidebar">
        <div className="sidebar-header">
          <h2>Chat</h2>
        </div>
        
        <div className="recent-chats-header">
          <div>◄ Recent</div>
        </div>
        
        <div className="recent-chats">
          {recentChats.map((chat) => (
            <div 
              key={chat.tutorId}
              onClick={() => handleRecentChatClick(chat.tutorId)}
              className={`recent-chat ${selectedTutor?.id === chat.tutorId ? 'active' : ''}`}
            >
              <div className="chat-icon">
                <span>💬</span>
              </div>
              <div className="chat-details">
                <div className="chat-title">
                  <div>{chat.title}</div>
                  <div className="chat-date">{chat.date}</div>
                </div>
                {chat.subtitle && (
                  <div className="chat-subtitle">
                    {chat.subtitle}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
      
      {/* Main area */}
      <div className="main-area">
        {/* Header */}
        <div className="header">
          <div className="header-title">
            <span>Student Messaging System</span>
          </div>
        </div>
        
        {/* Content area */}
        <div className="content">
          {/* Tutor list */}
          <div className="tutor-list">
            <div className="tutor-list-header">
              <h3>Available Tutors</h3>
              <input 
                type="text" 
                placeholder="Search tutors..." 
              />
            </div>
            {tutors.map(tutor => (
              <div 
                key={tutor.id}
                onClick={() => setSelectedTutor(tutor)}
                className={`tutor ${selectedTutor?.id === tutor.id ? 'active' : ''}`}
              >
                <div className="tutor-avatar">
                  {tutor.avatar}
                </div>
                <div className="tutor-info">
                  <div className="tutor-name">{tutor.name}</div>
                  <div className="tutor-subject">{tutor.subject}</div>
                </div>
              </div>
            ))}
          </div>
          
          {/* Messaging area */}
          <div className="messaging-area">
            {selectedTutor ? (
              <>
                {/* Selected tutor header */}
                <div className="selected-tutor-header">
                  <div className="tutor-avatar">
                    {selectedTutor.avatar}
                  </div>
                  <div className="tutor-info">
                    <div className="tutor-name">{selectedTutor.name}</div>
                    <div className="tutor-subject">{selectedTutor.subject}</div>
                  </div>
                </div>
                
                {/* Messages */}
                <div className="messages">
                  {filteredMessages.length > 0 ? (
                    filteredMessages.map((msg, index) => (
                      <div 
                        key={index} 
                        className={`message ${msg.sender === 'You' ? 'sent' : 'received'}`}
                      >
                        <div className="message-content">
                          <div>{msg.content}</div>
                          <div className="message-timestamp">
                            {msg.timestamp}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="no-messages">
                      <div>💬</div>
                      <div>No messages yet</div>
                      <div>Start a conversation with {selectedTutor.name}</div>
                    </div>
                  )}
                </div>
                
                {/* Message input */}
                <div className="message-input">
                  <input 
                    type="text" 
                    placeholder={`Message ${selectedTutor.name}...`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && e.target.value.trim()) {
                        handleSendMessage(e.target.value.trim());
                        e.target.value = '';
                      }
                    }}
                  />
                  <button 
                    onClick={(e) => {
                      const input = e.target.parentElement.querySelector('input');
                      if (input.value.trim()) {
                        handleSendMessage(input.value.trim());
                        input.value = '';
                      }
                    }}
                  >
                    ▶
                  </button>
                </div>
              </>
            ) : (
              <div className="select-tutor">
                <div>👨‍🏫</div>
                <h2>Select a Tutor</h2>
                <p>
                  Choose a tutor from the list to send a message. Your tutors are available to help with questions related to your courses.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Message;