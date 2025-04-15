// TutorMessage.jsx
import React, { useEffect, useState } from 'react';
import './Message.css'; // Reuse same styles

const TutorMessages = () => {
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [messages, setMessages] = useState([]);
  const [recentChats, setRecentChats] = useState([]);
  const [students, setStudents] = useState([]);

  // Fetch student list from backend (dummy endpoint shown)
  useEffect(() => {
    fetch('/api/students') // Replace with actual API
      .then(res => res.json())
      .then(data => setStudents(data))
      .catch(err => console.error('Failed to fetch students:', err));
  }, []);

  const handleSendMessage = (message) => {
    if (!selectedStudent) return;

    const newMessage = {
      studentId: selectedStudent.id,
      content: message,
      sender: 'You',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages([...messages, newMessage]);

    const updatedRecentChats = recentChats.filter(chat => chat.studentId !== selectedStudent.id);
    setRecentChats([
      {
        studentId: selectedStudent.id,
        title: selectedStudent.name,
        subtitle: message,
        date: new Date().toLocaleDateString([], { month: '2-digit', day: '2-digit' }),
        icon: 'chat'
      },
      ...updatedRecentChats
    ]);
  };

  const handleStudentReply = (studentId, message) => {
    const student = students.find(s => s.id === studentId);
    if (!student) return;

    const newMessage = {
      studentId: student.id,
      content: message,
      sender: student.name,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages([...messages, newMessage]);

    const updatedRecentChats = recentChats.filter(chat => chat.studentId !== student.id);
    setRecentChats([
      {
        studentId: student.id,
        title: student.name,
        subtitle: message,
        date: new Date().toLocaleDateString([], { month: '2-digit', day: '2-digit' }),
        icon: 'chat'
      },
      ...updatedRecentChats
    ]);
  };

  const handleRecentChatClick = (studentId) => {
    const student = students.find(s => s.id === studentId);
    if (student) setSelectedStudent(student);
  };

  const filteredMessages = messages.filter(msg => selectedStudent && msg.studentId === selectedStudent.id);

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
              key={chat.studentId}
              onClick={() => handleRecentChatClick(chat.studentId)}
              className={`recent-chat ${selectedStudent?.id === chat.studentId ? 'active' : ''}`}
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
            <span>Tutor Messaging System</span>
          </div>
        </div>

        <div className="content">
          <div className="tutor-list">
            <div className="tutor-list-header">
              <h3>Students</h3>
              <input type="text" placeholder="Search students..." />
            </div>
            {students.map(student => (
              <div
                key={student.id}
                onClick={() => setSelectedStudent(student)}
                className={`tutor ${selectedStudent?.id === student.id ? 'active' : ''}`}
              >
                <div className="tutor-avatar">
                  {student.avatar || student.name?.slice(0, 2).toUpperCase() || 'ST'}
                </div>
                <div className="tutor-info">
                  <div className="tutor-name">{student.name}</div>
                  <div className="tutor-subject">{student.subject || 'Student'}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="messaging-area">
            {selectedStudent ? (
              <>
                <div className="selected-tutor-header">
                  <div className="tutor-avatar">
                    {selectedStudent.avatar || selectedStudent.name?.slice(0, 2).toUpperCase() || 'ST'}
                  </div>
                  <div className="tutor-info">
                    <div className="tutor-name">{selectedStudent.name}</div>
                    <div className="tutor-subject">{selectedStudent.subject || 'Student'}</div>
                  </div>
                </div>

                <div className="messages">
                  {filteredMessages.length > 0 ? (
                    filteredMessages.map((msg, index) => (
                      <div
                        key={index}
                        className={`message ${msg.sender === 'You' ? 'sent' : 'received'}`}
                      >
                        <div className="message-content">
                          <div>{msg.content}</div>
                          <div className="message-timestamp">{msg.timestamp}</div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="no-messages">
                      <div>💬</div>
                      <div>No messages yet</div>
                      <div>Start a conversation with {selectedStudent.name}</div>
                    </div>
                  )}
                </div>

                <div className="message-input">
                  <input
                    type="text"
                    placeholder={`Message ${selectedStudent.name}...`}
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
                <div>🎓</div>
                <h2>Select a Student</h2>
                <p>
                  Choose a student from the list to respond to their messages and provide help with their questions.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TutorMessages;
