import React, { useState, useEffect } from 'react';
import './ContactUs.css';
import emailjs from '@emailjs/browser';
import Chatpopupstudentdash from '../ChatBox/Chatpopupstudentdash';

const ContactForm = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  const [status, setStatus] = useState(null);

  const configured = Boolean(
    import.meta.env.VITE_EMAILJS_PUBLIC_KEY &&
    import.meta.env.VITE_EMAILJS_SERVICE_ID &&
    import.meta.env.VITE_EMAILJS_TEMPLATE_ID &&
    import.meta.env.VITE_FORMSPREE_URL
  );
  useEffect(() => {
    if (configured) emailjs.init(import.meta.env.VITE_EMAILJS_PUBLIC_KEY);
  }, [configured]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!configured) {
      setStatus('Contact delivery is disabled in this demo.');
      return;
    }
    setStatus('Sending...');

    try {
      // Prepare FormData for Formspree
      const formspreeData = new FormData();
      formspreeData.append('name', formData.name);
      formspreeData.append('email', formData.email);
      formspreeData.append('message', formData.message);
      formspreeData.append('_subject', formData.subject); // Optional hidden subject field

      // Send to Formspree
      const formspreeRes = await fetch(import.meta.env.VITE_FORMSPREE_URL, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
        },
        body: formspreeData,
      });

      const formspreeResult = await formspreeRes.json();

      // Send with EmailJS
      let emailSuccess = false;
      try {
        const emailjsRes = await emailjs.send(
          import.meta.env.VITE_EMAILJS_SERVICE_ID,
          import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
          formData
        );

        if (emailjsRes.status === 200) {
          emailSuccess = true;
        } else {
          console.error('EmailJS error:', emailjsRes);
        }
      } catch (emailErr) {
        console.error('EmailJS exception:', emailErr);
      }

      // Show combined result
      if (formspreeRes.ok && emailSuccess) {
        setStatus('Message sent successfully and confirmation email delivered!');
        setFormData({ name: '', email: '', subject: '', message: '' });
      } else if (!formspreeRes.ok && emailSuccess) {
        console.error('Formspree error:', formspreeResult);
        setStatus('Email sent, but form not submitted (Formspree error).');
      } else if (formspreeRes.ok && !emailSuccess) {
        setStatus('Form submitted, but confirmation email failed.');
      } else {
        setStatus('Both form submission and email failed. Please try again.');
      }

    } catch (err) {
      console.error('General error:', err);
      setStatus('Something went wrong. Please try again.');
    }
  };

  return (
    <div className="contact-container">
      <div className="contact-content">
        <h2 className="contact-heading">Contact Us</h2>
        <p className="contact-subtext">
          Whether you're a student or tutor, TutorBridge is here to help. <br />
          Share your thoughts, questions, or suggestions—we'd love to hear from <span className="highlight">you!</span>
        </p>

        <form className="contact-form" onSubmit={handleSubmit}>
          <div className="input-row">
            <input
              type="text"
              name="name"
              placeholder="Enter your name"
              value={formData.name}
              onChange={handleChange}
              required
            />
            <input
              type="email"
              name="email"
              placeholder="Enter email address"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>
          <input
            type="text"
            name="subject"
            placeholder="Write a subject"
            className="full-width"
            value={formData.subject}
            onChange={handleChange}
            required
          />
          <textarea
            name="message"
            placeholder="Write your message"
            className="full-width"
            value={formData.message}
            onChange={handleChange}
            required
          />
          <input type="hidden" name="_subject" value={formData.subject} />

          <button type="submit">Send</button>
          {status && <p className="form-status">{status}</p>}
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
      <Chatpopupstudentdash/>
    </div>
   
  );
};

export default ContactForm;
