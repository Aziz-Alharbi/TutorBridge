import React, { useState, useEffect } from 'react';
import './Message.css';

const Message = () => {
  const [selectedTutor, setSelectedTutor] = useState(null);
  const [messages, setMessages] = useState([]);
  const [recentChats, setRecentChats] = useState([]);
  const [tutors, setTutors] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  const studentId = localStorage.getItem('userId');

  useEffect(() => {
    fetch('http://localhost:8080/api/tutors')
      .then(res => res.json())
      .then(data => setTutors(data))
      .catch(err => console.error('Failed to load tutors:', err));

    if (studentId) {
      fetch(`http://localhost:8080/api/messages?userId=${studentId}`)
        .then(res => res.json())
        .then(data => {
          setMessages(data);

          const recent = [];
          const seen = new Set();
          for (let i = data.length - 1; i >= 0; i--) {
            const msg = data[i];
            const tutorId = msg.senderId !== parseInt(studentId) ? msg.senderId : msg.receiverId;
            if (!seen.has(tutorId)) {
              const matchedTutor = tutors.find(t => t.id === tutorId);
              const title = matchedTutor ? `${matchedTutor.firstName} ${matchedTutor.lastName}` : `Tutor ${tutorId}`;
              const isUnread = msg.senderId !== parseInt(studentId);
              recent.push({
                tutorId,
                title,
                subtitle: msg.content,
                date: new Date(msg.timestamp).toLocaleDateString([], { month: '2-digit', day: '2-digit' }),
                icon: 'chat',
                unread: isUnread
              });
              seen.add(tutorId);
            }
          }
          setRecentChats(recent);
        });
    }
  }, [studentId, tutors]);

  const handleSendMessage = async (message) => {
    if (!selectedTutor) return;

    const newMessage = {
      tutorId: selectedTutor.id,
      content: message,
      sender: 'You',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, newMessage]);

    try {
      await fetch('http://localhost:8080/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderId: parseInt(studentId),
          receiverId: selectedTutor.id,
          content: message
        })
      });
    } catch (error) {
      console.error('Failed to save message to backend:', error);
    }

    const updatedRecentChats = recentChats.filter(chat => chat.tutorId !== selectedTutor.id);
    setRecentChats([
      {
        tutorId: selectedTutor.id,
        title: `${selectedTutor.firstName} ${selectedTutor.lastName}`,
        subtitle: message,
        date: new Date().toLocaleDateString([], { month: '2-digit', day: '2-digit' }),
        icon: 'chat',
        unread: false
      },
      ...updatedRecentChats
    ]);
  };

  const handleRecentChatClick = (tutorId) => {
    const tutor = tutors.find(t => t.id === tutorId);
    if (tutor) setSelectedTutor(tutor);
  };

  const filteredMessages = messages.filter(
    msg => selectedTutor && (msg.senderId === selectedTutor.id || msg.receiverId === selectedTutor.id)
  );

  const filteredTutors = tutors.filter(tutor => {
    const fullName = `${tutor.firstName} ${tutor.lastName}`.toLowerCase();
    const subject = tutor.subject?.toLowerCase() || '';
    const email = tutor.email?.toLowerCase() || '';
    return (
      fullName.includes(searchTerm.toLowerCase()) ||
      subject.includes(searchTerm.toLowerCase()) ||
      email.includes(searchTerm.toLowerCase())
    );
  });

  return (
    <div className="app">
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
                {chat.unread && <span className="unread-dot"></span>}
              </div>
              <div className="chat-details">
                <div className="chat-title">
                  <div>{chat.title}</div>
                  <div className="chat-date">{chat.date}</div>
                </div>
                {chat.subtitle && (
                  <div className="chat-subtitle">{chat.subtitle}</div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="main-area">
        <div className="header">
          <div className="header-title">
            <span>Messaging System</span>
          </div>
        </div>

        <div className="content">
          <div className="tutor-list">
            <div className="tutor-list-header">
              <h3>Available Users</h3>
              <input
                type="text"
                placeholder="Search tutors..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            {filteredTutors.map(tutor => (
              <div
                key={tutor.id}
                onClick={() => setSelectedTutor(tutor)}
                className={`tutor ${selectedTutor?.id === tutor.id ? 'active' : ''}`}
              >
                <div className="tutor-avatar">
                  {(tutor.firstName[0] + tutor.lastName[0]).toUpperCase()}
                </div>
                <div className="tutor-info">
                  <div className="tutor-name">{tutor.firstName} {tutor.lastName}</div>
                  <div className="tutor-subject">{tutor.subject || 'No Subject'}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="messaging-area">
            {selectedTutor ? (
              <>
                <div className="selected-tutor-header">
                  <div className="tutor-avatar">
                    {(selectedTutor.firstName[0] + selectedTutor.lastName[0]).toUpperCase()}
                  </div>
                  <div className="tutor-info">
                    <div className="tutor-name">{selectedTutor.firstName} {selectedTutor.lastName}</div>
                    <div className="tutor-subject">{selectedTutor.subject || 'No Subject'}</div>
                  </div>
                </div>

                <div className="messages">
                  {filteredMessages.length > 0 ? (
                    filteredMessages.map((msg, index) => (
                      <div
                        key={index}
                        className={`message ${msg.senderId === parseInt(studentId) ? 'sent' : 'received'}`}
                      >
                        <div className="message-content">
                          <div>{msg.content}</div>
                          <div className="message-timestamp">{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="no-messages">
                      <div>💬</div>
                      <div>No messages yet</div>
                      <div>Start a conversation with {selectedTutor.firstName}</div>
                    </div>
                  )}
                </div>

                <div className="message-input">
                  <input
                    type="text"
                    placeholder={`Message ${selectedTutor.firstName}...`}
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
                <h2>Select a Contact</h2>
                <p>
                  Choose a contact from the list to send a message. Your tutors are available to help with questions related to your courses.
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