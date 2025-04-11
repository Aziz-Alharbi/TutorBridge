import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import './PaymentSuccess.css';

const PaymentSuccess = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const paymentDetails = location.state?.paymentDetails;
  const optedPlan = location.state?.optedPlan;
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [subscriptionCreated, setSubscriptionCreated] = useState(false);

  useEffect(() => {
    const createSubscription = async () => {
      if (!paymentDetails || !optedPlan) {
        console.error("Missing payment details or plan");
        navigate('/subscriptions');
        return;
      }

      try {
        const userId = localStorage.getItem("userId");
        if (!userId) {
          throw new Error("User not logged in");
        }

        console.log("Creating subscription with:", {
          planName: optedPlan.label,
          price: optedPlan.price,
          hours: optedPlan.hours
        });

        const response = await fetch(`http://localhost:8080/api/subscriptions/student/${userId}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            planName: optedPlan.label,
            price: optedPlan.price,
            hours: optedPlan.hours,
          }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || "Failed to create subscription");
        }

        const subscriptionData = await response.json();
        console.log("Subscription created successfully:", subscriptionData);
        setSubscriptionCreated(true);
        setIsLoading(false);
      } catch (error) {
        console.error("Error creating subscription:", error);
        setError(error.message);
        setIsLoading(false);
      }
    };

    createSubscription();
  }, [paymentDetails, optedPlan, navigate]);

  if (!paymentDetails) {
    console.error("No payment details found");
    navigate('/subscriptions');
    return null;
  }

  return (
    <div className="payment-success-container">
      <div className="success-card">
        <div className="success-icon">✓</div>
        <h1>Payment Successful!</h1>
        <div className="payment-details">
          <p><strong>Transaction ID:</strong> {paymentDetails.transactionId}</p>
          <p><strong>Amount:</strong> £{paymentDetails.amount}</p>
          <p><strong>Plan:</strong> {paymentDetails.plan}</p>
        </div>
        <div className="success-message">
          {isLoading ? (
            <p>Setting up your subscription...</p>
          ) : error ? (
            <p className="error-message">{error}</p>
          ) : subscriptionCreated ? (
            <p>Thank you for your subscription! Your account has been updated.</p>
          ) : (
            <p>Processing your subscription...</p>
          )}
        </div>
        <div className="action-buttons">
          <button 
            onClick={() => navigate('/home')} 
            className="primary-button"
            disabled={isLoading || !subscriptionCreated}
          >
            Go to Dashboard
          </button>
          <button 
            onClick={() => navigate('/subscriptions')} 
            className="secondary-button"
            disabled={isLoading || !subscriptionCreated}
          >
            View Subscriptions
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccess; 