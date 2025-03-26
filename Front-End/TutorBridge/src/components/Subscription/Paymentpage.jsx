import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "./Paymentstyle.css"; 

const PaymentPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  const optedPlan = location.state?.optedPlan || null;
  
  const [inputInfo, setinputInfo] = useState({
    firstName: "",
    lastName: "",
    cardNumber: "",
    expiryDate: "",
    cvv: "",
  });
  
  const [errors, setErrors] = useState({});
  const [defaultCard, setDefaultCard] = useState(null);

  // Load default card only
  useEffect(() => {
    const cards = JSON.parse(localStorage.getItem('userCards') || '[]');
    const foundDefault = cards.find(card => card.isDefault);
    setDefaultCard(foundDefault || null);
  }, []);

  const inputChange = (e) => {
    const { name, value } = e.target;
    setinputInfo((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Fill form with default card data
  const handleUseDefaultCard = () => {
    if (defaultCard) {
      const [firstName, lastName] = defaultCard.name.split(" ");
      setinputInfo({
        firstName: firstName || "",
        lastName: lastName || "",
        cardNumber: defaultCard.cardNumber,
        expiryDate: defaultCard.expiry,
        cvv: "",
      });
    }
  };

  const validateFirstName = (name) => /^[a-zA-Z\s]+$/.test(name);
  const validateLastName = (lastname) => /^[a-zA-Z\s]+$/.test(lastname);
  const validateCardNumber = (cardNumber) => /^\d{16}$/.test(cardNumber);
  const validateExpiryDate = (expiryDate) => /^(0[1-9]|1[0-2])\/\d{2}$/.test(expiryDate);
  const validateCVV = (cvv) => /^\d{3}$/.test(cvv);

  const validateForm = () => {
    let newErrors = {};
    if (!validateFirstName(inputInfo.firstName)) newErrors.firstName = "Enter a valid first name.";
    if (!validateLastName(inputInfo.lastName)) newErrors.lastName = "Enter a valid last-name.";
    if (!validateCardNumber(inputInfo.cardNumber)) newErrors.cardNumber = "Card number must be 16 digits (NO SPACES).";
    if (!validateExpiryDate(inputInfo.expiryDate)) newErrors.expiryDate = "Enter a valid expiry date (MM/YY).";
    if (!validateCVV(inputInfo.cvv)) newErrors.cvv = "CVV must be 3 digits.";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return false;
    }
    setErrors({});
    return true;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      alert(`Payment of $${optedPlan.price} Successful!`);
      navigate("/subscriptions");
    }
  };

  return (
    <div className="payment-info-container">
      <div className="main-content">
        <div className="card-container">
          <h2 className="form-title">Payment Details</h2>

          {optedPlan && (
            <p className="selected-plan">
              You selected: <strong>{optedPlan.label} - ${optedPlan.price}</strong>
            </p>
          )}

          {/* Default card button only */}
          {defaultCard && (
            <div className="default-select-button">
              <button type="button" onClick={handleUseDefaultCard} className="default-badge">
                Use Default
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <input
                type="text"
                name="firstName"
                placeholder="Enter First Name"
                className="input-field"
                value={inputInfo.firstName}
                onChange={inputChange}
              />
              {errors.firstName && <p className="error">{errors.firstName}</p>}
            </div>

            <div className="input-group">
              <input
                type="text"
                name="lastName"
                placeholder="Enter Last Name"
                className="input-field"
                value={inputInfo.lastName}
                onChange={inputChange}
              />
              {errors.lastName && <p className="error">{errors.lastName}</p>}
            </div>

            <div className="input-group">
              <input
                type="text"
                name="cardNumber"
                placeholder="Enter Card Number"
                className="input-field"
                value={inputInfo.cardNumber}
                onChange={inputChange}
              />
              {errors.cardNumber && <p className="error">{errors.cardNumber}</p>}
            </div>

            <div className="input-group">
              <input
                type="text"
                name="expiryDate"
                placeholder="MM/YY"
                className="input-field"
                value={inputInfo.expiryDate}
                onChange={inputChange}
              />
              {errors.expiryDate && <p className="error">{errors.expiryDate}</p>}
            </div>

            <div className="input-group">
              <input
                type="text"
                name="cvv"
                placeholder="CVV"
                className="input-field"
                value={inputInfo.cvv}
                onChange={inputChange}
              />
              {errors.cvv && <p className="error">{errors.cvv}</p>}
            </div>

            <div className="button-group">
              <button
                type="button"
                className="sayed-back-text-button"
                onClick={() => navigate(-1)}
              >
                Go Back
              </button>
              <button type="submit" className="submit-button">
                Confirm Payment
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PaymentPage;
