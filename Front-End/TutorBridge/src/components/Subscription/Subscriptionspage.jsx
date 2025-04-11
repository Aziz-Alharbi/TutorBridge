import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./SubscriptionsStyle.css";

const Subscriptionspage = () => {
  const navigate = useNavigate();
  const [selectedpage, setSelectedpage] = useState("welcome");
  const [optedPlan, setoptedPlan] = useState(null);
  const [activeSubscription, setActiveSubscription] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSubscriptionData = async () => {
      try {
        const userId = localStorage.getItem("userId");
        if (!userId) {
          setError("User not logged in");
          return;
        }

        // Fetch active subscription
        const activeResponse = await fetch(`http://localhost:8080/api/subscriptions/student/${userId}/active`);
        if (!activeResponse.ok) {
          throw new Error("Failed to fetch active subscription");
        }
        const activeData = await activeResponse.json();
        if (activeData.message) {
          setActiveSubscription(null);
        } else {
          setActiveSubscription(activeData);
        }
      } catch (err) {
        setError(err.message);
        setActiveSubscription(null);
      }
    };

    fetchSubscriptionData();
  }, []);

  const subscriptionplans = [
    { id: 1, hours: 5, price: 19.99, label: "Student-Lite", type: "student" },
    { id: 2, hours: 7, price: 22.99, label: "Student-Pro", type: "student" },
    { id: 3, hours: 10, price: 27.99, label: "Student-Premium", type: "student" },
    { id: 4, hours: 10, price: 34.99, label: "Tutor-lit", type: "tutor" },
    { id: 5, hours: 20, price: 44.99, label: "Tutor-Pro", type: "tutor" },
    { id: 6, hours: 50, price: 99.99, label: "Tutor-Premium", type: "tutor" },
  ];

  const handleSubscriptionSelect = (plan) => {
    setoptedPlan(plan);
  };

  const handleProceedToPayment = () => {
    if (optedPlan) {
      navigate("/Paymentpage", { state: { optedPlan } });
    } else {
      alert("Please select a subscription plan.");
    }
  };

  return (
    <div className="sayed-dashboard-container">
      <aside className="sayed-sidebar">
        <h2>Menu</h2>
        <button onClick={() => setSelectedpage("subscriptions")}>Subscriptions</button>
        <button onClick={() => navigate("/manage-cards")}>Card Management</button>
      </aside>

      <main className="sayed-main-content">
        {selectedpage === "welcome" && (
          <>
            <h1>Welcome to Your Payment Dashboard</h1>
            {activeSubscription ? (
              <div className="active-subscription">
                <h2>Your Active Subscription</h2>
                <div className="subscription-details">
                  <p><strong>Plan:</strong> {activeSubscription.planName}</p>
                  <p><strong>Hours:</strong> {activeSubscription.hours} hours/month</p>
                  <p><strong>Price:</strong> £{activeSubscription.price}</p>
                  <p><strong>Valid until:</strong> {new Date(activeSubscription.endDate).toLocaleDateString()}</p>
                </div>
              </div>
            ) : (
              <p className="no-subscription-message">You don't have an active subscription. Select a plan from the left menu.</p>
            )}

            {error && <p className="error-message">{error}</p>}
          </>
        )}

        {selectedpage === "subscriptions" && (
          <>
            <div className="sayed-subscription-wrapper">
              <div className="sayed-subscription-category sayed-student-subscriptions">
                <h2 className="sayed-subscription-heading">Student Subscriptions</h2>
                <div className="sayed-subscription-content">
                  {subscriptionplans
                    .filter((plan) => plan.type === "student")
                    .map((plan) => (
                      <div key={plan.id} className="sayed-subscription-card">
                        <span className="sayed-subscription-label">{plan.label}</span>
                        <p>{plan.hours} Hours per Month - £{plan.price}</p>
                        <button
                          className={`sayed-subscription-option ${optedPlan?.id === plan.id ? "sayed-selected" : ""}`}
                          onClick={() => handleSubscriptionSelect(plan)}
                        >
                          Select Plan
                        </button>
                      </div>
                    ))}
                </div>
              </div>

              <div className="sayed-subscription-category sayed-tutor-subscriptions">
                <h2 className="sayed-subscription-heading">Tutor Subscriptions</h2>
                <div className="sayed-subscription-content">
                  {subscriptionplans
                    .filter((plan) => plan.type === "tutor")
                    .map((plan) => (
                      <div key={plan.id} className="sayed-subscription-card">
                        <span className="sayed-subscription-label">{plan.label}</span>
                        <p>{plan.hours} Hours per Month - £{plan.price}</p>
                        <button
                          className={`sayed-subscription-option ${optedPlan?.id === plan.id ? "sayed-selected" : ""}`}
                          onClick={() => handleSubscriptionSelect(plan)}
                        >
                          Select Plan
                        </button>
                      </div>
                    ))}
                </div>
              </div>
            </div>

            <div className="sayed-proceed-button-container">
              <button className="sayed-back-text-button" onClick={() => setSelectedpage("welcome")}>
                ← Back
              </button>
              <button className="sayed-confirm-button" onClick={handleProceedToPayment}>
                Proceed to Payment
              </button>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default Subscriptionspage;