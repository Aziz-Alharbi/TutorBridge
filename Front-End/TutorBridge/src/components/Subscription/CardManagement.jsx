import React, { useState } from "react";
import "./CardManagement.css";

const CardManagement = ({ setDefaultCard }) => {
  const [usercards, setusercards] = useState([]);
  const [cardDetails, setcardDetails] = useState({ name: "", cardNumber: "", expiry: "", cvv: "" });
  const [errors, setErrors] = useState({});

  const validateCardNumber = (cardNumber) => /^\d{16}$/.test(cardNumber);
  const validateExpiryDate = (expiryDate) => /^(0[1-9]|1[0-2])\/\d{2}$/.test(expiryDate);
  const validateCVV = (cvv) => /^\d{3}$/.test(cvv);
  
  const validateForm = () => {
    let newErrors = {};
    if (!cardDetails.name.trim()) newErrors.name = "Enter a valid name.";
    if (!validateCardNumber(cardDetails.cardNumber)) newErrors.cardNumber = "Card number must be 16 digits. (NO SPACES)";
    if (!validateExpiryDate(cardDetails.expiry)) newErrors.expiry = "Enter a valid expiry date (MM/YY).";
    if (!validateCVV(cardDetails.cvv)) newErrors.cvv = "CVV must be 3 digits.";
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const SaveCard = () => {
    if (!validateForm()) return;
    
    if (usercards.length < 3) {
      setusercards([...usercards, { ...cardDetails, isDefault: usercards.length === 0 }]);
    }
    setcardDetails({ name: "", cardNumber: "", expiry: "", cvv: "" });
  };

  const DeleteCard = (index) => {
    const updatedusercards = usercards.filter((_, i) => i !== index);
    setusercards(updatedusercards);
    if (updatedusercards.length > 0 && !updatedusercards.some(card => card.isDefault)) {
      updatedusercards[0].isDefault = true;
    }
  };

  const SetAsDefualt = (index) => {
    const updatedusercards = usercards.map((card, i) => ({ ...card, isDefault: i === index }));
    setusercards(updatedusercards);
    setDefaultCard(updatedusercards[index]);
  };

  return (
    <div className="card-management-container">
      <h2>Save and Manage Your usercards</h2>
      
      <div className="card-form">
        <input type="text" placeholder="Cardholder Name" value={cardDetails.name} 
               onChange={(e) => setcardDetails({ ...cardDetails, name: e.target.value })} />
        {errors.name && <p className="error">{errors.name}</p>}

        <input type="text" placeholder="Card Number" value={cardDetails.cardNumber} 
               onChange={(e) => setcardDetails({ ...cardDetails, cardNumber: e.target.value })} />
        {errors.cardNumber && <p className="error">{errors.cardNumber}</p>}

        <input type="text" placeholder="Expiry (MM/YY)" value={cardDetails.expiry} 
               onChange={(e) => setcardDetails({ ...cardDetails, expiry: e.target.value })} />
        {errors.expiry && <p className="error">{errors.expiry}</p>}

        <input type="text" placeholder="CVV" value={cardDetails.cvv} 
               onChange={(e) => setcardDetails({ ...cardDetails, cvv: e.target.value })} />
        {errors.cvv && <p className="error">{errors.cvv}</p>}
        
        <button onClick={SaveCard}>Save Card</button>
      </div>
      
      <div className="card-list">
        {usercards.map((card, index) => (
          <div key={index} className={`card ${card.isDefault ? "default-card" : ""}`}>
            <p><strong>{card.name}</strong></p>
            <p>**** **** **** {card.cardNumber.slice(-4)}</p>
            <p>Expiry: {card.expiry}</p>
            <button onClick={() => SetAsDefualt(index)}>Set as Default</button>
            <button onClick={() => DeleteCard(index)}>Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CardManagement;
