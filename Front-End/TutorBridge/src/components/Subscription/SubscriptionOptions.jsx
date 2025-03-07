import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./SubscriptionOptionsStyle.css";

const SubscriptionOptions = () => {
  const navigate = useNavigate();
  const [selectedPlan, setSelectedPlan] = useState(null);

  const subscriptionPlans = [
    { id: 1, hours: 4, price: 19.99, label: "Basic" },
    { id: 2, hours: 6, price: 24.99, label: "Pro" },
    { id: 3, hours: 10, price: 29.99, label: "Premium" },
  ];

  const handleSubscriptionSelect = (plan) => {
    setSelectedPlan(plan);
  };

  const handleProceedToPayment = () => {
    if (selectedPlan) {
      navigate("/Paymentpage", { state: { selectedPlan } });
    } else {
      alert("Please select a subscription plan.");
    }
  };

  return (
    <main className="subscription-container">
      <h1>Choose Your Subscription</h1>
      <p>Select a plan that suits you.</p>

      {/* Subscription Cards with Labels */}
      <div className="subscription-options">
        {subscriptionPlans.map((plan) => (
          <div key={plan.id} className="subscription-card">
            <span className="subscription-label">{plan.label}</span>
            <button
              className={`subscription-option ${
                selectedPlan?.id === plan.id ? "selected" : ""
              }`}
              onClick={() => handleSubscriptionSelect(plan)}
            >
              {plan.hours} Hours per Month - ${plan.price}
            </button>
          </div>
        ))}
      </div>

      <button className="confirm-button" onClick={handleProceedToPayment}>
        Proceed to Payment
      </button>
    </main>
  );
};

export default SubscriptionOptions;
