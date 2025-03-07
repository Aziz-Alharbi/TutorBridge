import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "./Paymentstyle.css";

const PaymentPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  // Retrieve selected plan from previous page
  const selectedPlan = location.state?.selectedPlan || null;

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    cardNumber: "",
    expiryDate: "",
    cvv: "",
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const validateFirstName = (name) => /^[a-zA-Z\s]+$/.test(name);
  const validateLastName = (lastname) => /^[a-zA-Z\s]+$/.test(lastname);
  const validateCardNumber = (cardNumber) => /^\d{16}$/.test(cardNumber);
  const validateExpiryDate = (expiryDate) => /^(0[1-9]|1[0-2])\/\d{2}$/.test(expiryDate);
  const validateCVV = (cvv) => /^\d{3}$/.test(cvv);

  const validateForm = () => {
    let newErrors = {};

    if (!validateFirstName(formData.firstName)) {
      newErrors.firstName = "Incorrect entry, please enter a valid first name.";
    }
    if (!validateLastName(formData.lastName)) {
      newErrors.lastName = "Incorrect entry, please enter a valid last name.";
    }
    if (!validateCardNumber(formData.cardNumber)) {
      newErrors.cardNumber = "Card number must be exactly 16 digits. No spaces between digits";
    }
    if (!validateExpiryDate(formData.expiryDate)) {
      newErrors.expiryDate = "Invalid expiry date format (MM/YY).";
    }
    if (!validateCVV(formData.cvv)) {
      newErrors.cvv = "CVV must be exactly 3 digits.";
    }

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
      alert(`Payment of $${selectedPlan.price} Successful!`);
      navigate("/return");
    }
  };

  return (
    <div className="payment-info-container">
      <div className="main-content">
        <div className="card-container">
          <h2 className="form-title">Payment Details</h2>

          {/* Display Selected Plan */}
          {selectedPlan && (
            <p className="selected-plan">
              You selected: <strong>{selectedPlan.label} - ${selectedPlan.price}</strong>
            </p>
          )}

          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <input
                type="text"
                name="firstName"
                placeholder="Enter First Name"
                className="input-field"
                value={formData.firstName}
                onChange={handleChange}
                required
              />
              {errors.firstName && <p className="error">{errors.firstName}</p>}
            </div>

            <div className="input-group">
              <input
                type="text"
                name="lastName"
                placeholder="Enter Last Name"
                className="input-field"
                value={formData.lastName}
                onChange={handleChange}
                required
              />
              {errors.lastName && <p className="error">{errors.lastName}</p>}
            </div>

            <div className="input-group">
              <input
                type="text"
                name="cardNumber"
                placeholder="Enter Card Number"
                className="input-field"
                value={formData.cardNumber}
                onChange={handleChange}
                required
              />
              {errors.cardNumber && <p className="error">{errors.cardNumber}</p>}
            </div>

            <div className="input-group">
              <input
                type="text"
                name="expiryDate"
                placeholder="MM/YY"
                className="input-field"
                value={formData.expiryDate}
                onChange={handleChange}
                required
              />
              {errors.expiryDate && <p className="error">{errors.expiryDate}</p>}
            </div>

            <div className="input-group">
              <input
                type="text"
                name="cvv"
                placeholder="CVV"
                className="input-field"
                value={formData.cvv}
                onChange={handleChange}
                required
              />
              {errors.cvv && <p className="error">{errors.cvv}</p>}
            </div>

            <button type="submit" className="submit-button">
              Confirm Payment
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PaymentPage;

