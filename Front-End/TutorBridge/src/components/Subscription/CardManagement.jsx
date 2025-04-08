import { useState, useEffect } from "react";
import "./CardManagement.css";

const CardManagement = () => {
  const [cards, setCards] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    cardNumber: "",
    expiry: "",
    cvv: "",
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const API_BASE = "http://localhost:8080/api/cards";

  useEffect(() => {
    loadUserCards();
  }, []);

  const loadUserCards = async () => {
    try {
      const userId = localStorage.getItem("userId");
      if (!userId) throw new Error("Student not logged in");

      const response = await fetch(`${API_BASE}/student/${userId}`);
      const text = await response.text();
      const data = text ? JSON.parse(text) : [];

      if (!response.ok) throw new Error(data?.error || "Failed to load cards");

      setCards(data);
    } catch (error) {
      setErrorMessage(error.message || "Failed to load cards");
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) newErrors.name = "Cardholder name is required";
    if (!formData.cardNumber.trim()) {
      newErrors.cardNumber = "Card number is required";
    } else if (!/^\d{16}$/.test(formData.cardNumber.replace(/\s/g, ""))) {
      newErrors.cardNumber = "Card number must be 16 digits";
    }
    if (!formData.expiry.trim()) {
      newErrors.expiry = "Expiry date is required";
    } else if (!/^(0[1-9]|1[0-2])\/([0-9]{2})$/.test(formData.expiry)) {
      newErrors.expiry = "Invalid expiry date (MM/YY)";
    }
    if (!formData.cvv.trim()) {
      newErrors.cvv = "CVV is required";
    } else if (!/^\d{3}$/.test(formData.cvv)) {
      newErrors.cvv = "CVV must be 3 digits";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    setErrorMessage("");

    try {
      const userId = localStorage.getItem("userId");
      if (!userId) throw new Error("Student not logged in");

      const response = await fetch(`${API_BASE}/student/${userId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const text = await response.text();
      const data = text ? JSON.parse(text) : {};

      if (!response.ok) throw new Error(data.error || "Failed to add card");

      await loadUserCards();
      setFormData({ name: "", cardNumber: "", expiry: "", cvv: "" });
    } catch (error) {
      setErrorMessage(error.message || "Failed to add card");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteCard = async (cardId) => {
    try {
      const response = await fetch(`${API_BASE}/${cardId}`, { method: "DELETE" });
      const text = await response.text();
      const data = text ? JSON.parse(text) : {};

      if (!response.ok) throw new Error(data.error || "Failed to delete card");

      await loadUserCards();
    } catch (error) {
      setErrorMessage(error.message || "Failed to delete card");
    }
  };

  const handleSetDefault = async (cardId) => {
    try {
      const response = await fetch(`${API_BASE}/${cardId}/default`, { method: "PUT" });
      if (!response.ok) throw new Error("Failed to set default card");
      await loadUserCards();
    } catch (error) {
      setErrorMessage(error.message || "Failed to set default card");
    }
  };

  const handleCleanup = async () => {
    try {
      const userId = localStorage.getItem("userId");
      if (!userId) throw new Error("Student not logged in");

      const response = await fetch(`${API_BASE}/cleanup/${userId}`, { method: "POST" });
      const text = await response.text();
      const data = text ? JSON.parse(text) : {};

      if (!response.ok) throw new Error(data.error || "Failed to cleanup cards");

      await loadUserCards();
    } catch (error) {
      setErrorMessage(error.message || "Failed to cleanup cards");
    }
  };

  return (
    <div className="card-management">
      <h2>Card Management</h2>

      {errorMessage && <div className="error-message">{errorMessage}</div>}

      {cards.length > 2 && (
        <div className="cleanup-section">
          <p>You have more than 2 cards. Only the first 2 will be kept.</p>
          <button onClick={handleCleanup} className="cleanup-btn">
            Cleanup Extra Cards
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="card-form">
        <div className="form-group">
          <label htmlFor="name">Cardholder Name</label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            placeholder="Enter cardholder name"
          />
          {errors.name && <span className="error">{errors.name}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="cardNumber">Card Number</label>
          <input
            type="text"
            id="cardNumber"
            name="cardNumber"
            value={formData.cardNumber}
            onChange={handleInputChange}
            placeholder="Enter 16-digit card number"
          />
          {errors.cardNumber && <span className="error">{errors.cardNumber}</span>}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="expiry">Expiry Date</label>
            <input
              type="text"
              id="expiry"
              name="expiry"
              value={formData.expiry}
              onChange={handleInputChange}
              placeholder="MM/YY"
            />
            {errors.expiry && <span className="error">{errors.expiry}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="cvv">CVV</label>
            <input
              type="text"
              id="cvv"
              name="cvv"
              value={formData.cvv}
              onChange={handleInputChange}
              placeholder="123"
            />
            {errors.cvv && <span className="error">{errors.cvv}</span>}
          </div>
        </div>

        <button type="submit" disabled={isLoading}>
          {isLoading ? "Adding Card..." : "Add Card"}
        </button>
      </form>

      <div className="cards-list">
        <h3>Saved Cards</h3>
        {cards.length === 0 ? (
          <p>No saved cards</p>
        ) : (
          cards.map((card) => (
            <div key={card.id} className="card-item">
              <div className="card-info">
                <div className="card-name">{card.name}</div>
                <div className="card-number">
                  •••• •••• •••• {card.cardNumber?.slice(-4)}
                </div>
                <div className="card-expiry">{card.expiry}</div>
              </div>
              <div className="card-actions">
                {!card.isDefault && (
                  <button onClick={() => handleSetDefault(card.id)} className="set-default-btn">
                    Set as Default
                  </button>
                )}
                <button onClick={() => handleDeleteCard(card.id)} className="delete-btn">
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default CardManagement;
