import React, { useState, useEffect } from "react";
import "./CardManagement.css";

const CardManagement = () => {
  const [usercards, setUsercards] = useState([]);
  const [cardDetails, setCardDetails] = useState({
    name: "",
    cardNumber: "",
    expiry: "",
    cvv: "",
  });
  const [errors, setErrors] = useState({});

  
  useEffect(() => {
    const savedCards = JSON.parse(localStorage.getItem('userCards') || '[]');
    setUsercards(savedCards);
  }, []);

 
  const validateCardNumber = (num) => /^\d{16}$/.test(num);
  const validateExpiryDate = (date) => /^(0[1-9]|1[0-2])\/\d{2}$/.test(date);
  const validateCVV = (cvv) => /^\d{3}$/.test(cvv);

  const validateForm = () => {
    const newErrors = {};
    if (!cardDetails.name.trim()) newErrors.name = "Enter a valid name.";
    if (!validateCardNumber(cardDetails.cardNumber))
      newErrors.cardNumber = "Card number must be 16 digits.";
    if (!validateExpiryDate(cardDetails.expiry))
      newErrors.expiry = "Enter expiry date as MM/YY.";
    if (!validateCVV(cardDetails.cvv)) newErrors.cvv = "CVV must be 3 digits.";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  
  const SaveCard = () => {
    if (!validateForm()) return;

    
    const newCard = {
      id: Date.now().toString(),
      ...cardDetails,
      isDefault: usercards.length === 0 
    };

    
    const updatedCards = [...usercards, newCard];
    setUsercards(updatedCards);
    localStorage.setItem('userCards', JSON.stringify(updatedCards));
    
    // Reset form
    setCardDetails({ name: "", cardNumber: "", expiry: "", cvv: "" });
  };

  
  const SetAsDefault = (cardId) => {
    const updatedCards = usercards.map(card => ({
      ...card,
      isDefault: card.id === cardId
    }));

    setUsercards(updatedCards);
    localStorage.setItem('userCards', JSON.stringify(updatedCards));
  };

  // Delete card
  const DeleteCard = (cardId) => {
    const updatedCards = usercards.filter(card => card.id !== cardId);
    setUsercards(updatedCards);
    localStorage.setItem('userCards', JSON.stringify(updatedCards));
  };

  return (
    <div className="card-management-container">
      <h2>Manage Your Cards</h2>

      <div className="card-form">
        <input
          type="text"
          placeholder="Cardholder Name"
          value={cardDetails.name}
          onChange={(e) => setCardDetails({ ...cardDetails, name: e.target.value })}
        />
        {errors.name && <p className="error">{errors.name}</p>}

        <input
          type="text"
          placeholder="Card Number"
          value={cardDetails.cardNumber}
          onChange={(e) => setCardDetails({ ...cardDetails, cardNumber: e.target.value })}
        />
        {errors.cardNumber && <p className="error">{errors.cardNumber}</p>}

        <input
          type="text"
          placeholder="Expiry (MM/YY)"
          value={cardDetails.expiry}
          onChange={(e) => setCardDetails({ ...cardDetails, expiry: e.target.value })}
        />
        {errors.expiry && <p className="error">{errors.expiry}</p>}

        <input
          type="text"
          placeholder="CVV"
          value={cardDetails.cvv}
          onChange={(e) => setCardDetails({ ...cardDetails, cvv: e.target.value })}
        />
        {errors.cvv && <p className="error">{errors.cvv}</p>}

        <button onClick={SaveCard}>Save Card</button>
      </div>

      <div className="card-list">
        {usercards.map((card) => (
          <div key={card.id} className={`card ${card.isDefault ? "default-card" : ""}`}>
            <p><strong>{card.name}</strong></p>
            <p>**** **** **** {card.cardNumber.slice(-4)}</p>
            <p>Expiry: {card.expiry}</p>
            <button onClick={() => SetAsDefault(card.id)}>
              {card.isDefault ? "Default" : "Set as Default"}
            </button>
            <button onClick={() => DeleteCard(card.id)}>Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CardManagement;