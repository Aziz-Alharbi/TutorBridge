import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "./Paymentstyle.css";

const PaymentPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const API_BASE = "http://localhost:8080";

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
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const fetchDefaultCard = async () => {
      try {
        const userId = localStorage.getItem("userId");
        if (!userId) return;

        const response = await fetch(`${API_BASE}/api/cards/student/${userId}`);
        if (!response.ok) throw new Error("Failed to fetch cards");

        const cards = await response.json();

        const foundDefault = cards.find((card) => card.isDefault === true);
        setDefaultCard(foundDefault || null);
      } catch (error) {
        console.error("Error in fetchDefaultCard:", error);
        setErrorMessage("Failed to load default card");
      }
    };

    fetchDefaultCard();
  }, [location.pathname]);

  const inputChange = (e) => {
    const { name, value } = e.target;
    setinputInfo((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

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
    const newErrors = {};
    if (!validateFirstName(inputInfo.firstName)) {
      newErrors.firstName = "Please enter a valid first name";
    }
    if (!validateLastName(inputInfo.lastName)) {
      newErrors.lastName = "Please enter a valid last name";
    }
    if (!validateCardNumber(inputInfo.cardNumber)) {
      newErrors.cardNumber = "Please enter a valid 16-digit card number";
    }
    if (!validateExpiryDate(inputInfo.expiryDate)) {
      newErrors.expiryDate = "Please enter a valid expiry date (MM/YY)";
    }
    if (!validateCVV(inputInfo.cvv)) {
      newErrors.cvv = "Please enter a valid 3-digit CVV";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    if (!validateForm()) return;
    setIsProcessing(true);

    try {
      const cvvResponse = await fetch(`${API_BASE}/api/cards/validate-cvv`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          cardId: defaultCard.id,
          cvv: inputInfo.cvv,
        }),
      });

      const cvvData = await cvvResponse.json();

      if (!cvvData.success) {
        setErrorMessage(cvvData.message || "Invalid CVV. Please try again.");
        setIsProcessing(false);
        return;
      }

      const validateResponse = await fetch(`${API_BASE}/api/payment/validate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: `${inputInfo.firstName} ${inputInfo.lastName}`,
          cardNumber: inputInfo.cardNumber,
          expiry: inputInfo.expiryDate,
          cvv: inputInfo.cvv,
        }),
      });

      const validateData = await validateResponse.json();

      if (!validateData.success) {
        throw new Error(validateData.message || "Card validation failed");
      }

      const processResponse = await fetch(`${API_BASE}/api/payment/process`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          cardNumber: inputInfo.cardNumber,
          amount: optedPlan?.price || "0",
          plan: optedPlan?.label || "Unknown Plan",
        }),
      });

      const processData = await processResponse.json();

      if (!processData.success) {
        throw new Error(processData.message || "Payment processing failed");
      }

      navigate("/payment-success", {
        state: {
          paymentDetails: processData,
          optedPlan: optedPlan,
        },
      });
    } catch (error) {
      setErrorMessage(error.message || "An error occurred during payment processing");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="payment-info-container">
      <div className="main-content">
        <div className="card-container">
          <h2 className="form-title">Payment Details</h2>

          {optedPlan && (
            <p className="selected-plan">
              You selected: <strong>{optedPlan.label} - £{optedPlan.price}</strong>
            </p>
          )}

          {defaultCard && (
            <div className="default-select-button">
              <button type="button" onClick={handleUseDefaultCard} className="default-badge">
                Use Default Card
              </button>
            </div>
          )}

          {errorMessage && <div className="error-message">{errorMessage}</div>}

          <form onSubmit={handleSubmit}>
            {["firstName", "lastName", "cardNumber", "expiryDate", "cvv"].map((field) => (
              <div className="input-group" key={field}>
                <input
                  type="text"
                  name={field}
                  placeholder={`Enter ${field.replace(/([A-Z])/g, " $1")}`}
                  className="input-field"
                  value={inputInfo[field]}
                  onChange={inputChange}
                />
                {errors[field] && <p className="error">{errors[field]}</p>}
              </div>
            ))}

            <button type="submit" className="submit-button" disabled={isProcessing}>
              {isProcessing ? "Processing..." : "Pay Now"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PaymentPage;
