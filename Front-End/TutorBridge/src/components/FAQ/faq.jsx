import React, { useState } from 'react';
import './faq.css.css';

const faqs = [
  {
    question: "What is TutorBridge?",
    answer: "TutorBridge is a platform that connects students with qualified tutors for academic support, progress tracking, and personalized learning."
  },
  {
    question: "How do I sign up as a student?",
    answer: "You can register on our platform using your email address. Once signed up, you'll have access to our tutor network and dashboard."
  },
  {
    question: "How can I become a tutor on TutorBridge?",
    answer: "To become a tutor, fill out the tutor application form on our website. After review, our team will contact you for onboarding."
  },
  {
    question: "Is TutorBridge free to use?",
    answer: "TutorBridge offers both free and subscription-based services depending on your needs and the services used."
  },
  {
    question: "Can I track my academic progress?",
    answer: "Yes! Our dashboard provides detailed analytics on your performance across selected modules and topics."
  },
  {
    question: "What subjects are available on TutorBridge?",
    answer: "We offer tutoring in a wide range of subjects including Math, Science, English, and more across different academic levels."
  },
  {
    question: "How do I book a session with a tutor?",
    answer: "You can browse tutors, view their availability, and book a session directly through the dashboard."
  },
  {
    question: "What if I miss a session?",
    answer: "If you miss a session, you can reschedule it through the platform or contact the tutor directly to find a new time."
  },
  {
    question: "Is my data safe on TutorBridge?",
    answer: "Absolutely. We prioritize user data protection and comply with relevant data protection laws."
  },
  {
    question: "How can I contact support?",
    answer: "You can reach out to our support team through the Contact Us page or by emailing demo@example.invalid."
  }
];

const FAQPage = () => {
  const [activeIndex, setActiveIndex] = useState(null);

  const toggleFAQ = index => {
    setActiveIndex(prevIndex => (prevIndex === index ? null : index));
  };

  return (
    <div className="contact-container">
      <header className="navbar">
        <h1 className="logo">TutorBridge</h1>
      </header>

      <div className="contact-content">
        <h2 className="contact-heading">Frequently Asked Questions</h2>
        <p className="contact-subtext">
          Here are some common questions and answers to help you get started with TutorBridge.
        </p>

        <div className="faq-list">
          {faqs.map((faq, index) => (
            <div key={index} className="faq-item">
              <div className="faq-question" onClick={() => toggleFAQ(index)}>
                <h4>{faq.question}</h4>
                <span>{activeIndex === index ? '-' : '+'}</span>
              </div>
              {activeIndex === index && <p className="faq-answer">{faq.answer}</p>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FAQPage;
