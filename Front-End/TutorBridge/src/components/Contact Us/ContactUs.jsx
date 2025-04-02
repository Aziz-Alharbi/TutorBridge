import React from 'react';
import './Chatbox.css';

const ContactForm = () => {
  return (
    <div className="contact-container">
      <header className="navbar">
        <h1 className="logo">TutorBridge</h1>
      </header>

      <div className="contact-content">
        <h2 className="contact-heading">Contact Us</h2>
        <p className="contact-subtext">
          Whether you're a student or tutor, TutorBridge is here to help. <br />
          Share your thoughts, questions, or suggestions—we'd love to hear from <span className="highlight">you!</span>
        </p>

        <form className="contact-form">
          <div className="input-row">
            <input type="text" placeholder="Enter your name" />
            <input type="email" placeholder="Enter email address" />
          </div>
          <input type="text" placeholder="Write a subject" className="full-width" />
          <textarea placeholder="Write your message" className="full-width" />
          <button type="submit">Send</button>
        </form>

        <div className="contact-info">
          <div>
            <strong>Call Us:</strong><br />
            <span className="phone">0208 429 8201</span>
          </div>
          <div>
            <strong>Hours:</strong><br />
            Mon–Fri: 11am – 8pm<br />
            Sat, Sun: 9am – 10pm
          </div>
          <div>
            <strong>Our Location:</strong><br />
            TutorBridge HQ<br />
            Kingston Lane, UB8 3PH<br />
            United Kingdom
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactForm;
