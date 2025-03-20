import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./SubscriptionsStyle.css";

const Subscriptionspage = () => {
  const navigate = useNavigate();
  const [selectedpage, setSelectedpage] = useState("welcome");
  const [optedPlan, setoptedPlan] = useState(null);

  const subscriptionplans = [
    { id: 1, hours: 4, price: 19.99, label: "Student-Basic", type: "student" },
    { id: 2, hours: 6, price: 24.99, label: "Student-Pro", type: "student" },
    { id: 3, hours: 10, price: 29.99, label: "Student-Premium", type: "student" },
    { id: 4, hours: 4, price: 19.99, label: "Tutor-Basic", type: "tutor" },
    { id: 5, hours: 6, price: 24.99, label: "Tutor-Pro", type: "tutor" },
    { id: 6, hours: 10, price: 29.99, label: "Tutor-Premium", type: "tutor" },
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
    <div className="dashboard-container">
      <aside className="sidebar">
        <h2>Menu</h2>
        <button onClick={() => setSelectedpage("subscriptions")}>Subscriptions</button>
        <button onClick={() => navigate("/manage-cards")}> Card Management </button>
        <button onClick={() => setSelectedpage("issues")}>Issues</button>
      </aside>

      <main className="main-content">
        {selectedpage === "welcome" && (
          <>
            <h1>Welcome to Your Payment Dashboard</h1>
            <p>Select an option from the left menu.</p>
          </>
        )}

        {selectedpage === "subscriptions" && (
          <>
            <div className="subscription-wrapper">
              
              <div className="subscription-category student-subscriptions">
                <h2 className="subscription-heading">Student Subscriptions</h2>
                <div className="subscription-content">
                  {subscriptionplans.filter(plan => plan.type === "student").map((plan) => (
                    <div key={plan.id} className="subscription-card">
                      <span className="subscription-label">{plan.label}</span>
                      <p>{plan.hours} Hours per Month - £{plan.price}</p>
                      <button
                        
                        className={`subscription-option ${optedPlan?.id === plan.id ? "selected" : ""}`}
                        onClick={() => handleSubscriptionSelect(plan)}
                      >
                        Select Plan
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              
              <div className="subscription-category tutor-subscriptions">
                <h2 className="subscription-heading">Tutor Subscriptions</h2>
                <div className="subscription-content">
                  {subscriptionplans.filter(plan => plan.type === "tutor").map((plan) => (
                    <div key={plan.id} className="subscription-card">
                      <span className="subscription-label">{plan.label}</span>
                      <p>{plan.hours} Hours per Month - £{plan.price}</p>
                      <button
                       
                        className={`subscription-option ${optedPlan?.id === plan.id ? "selected" : ""}`}
                        onClick={() => handleSubscriptionSelect(plan)}
                      >
                        Select Plan
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="proceed-button-container">
              <button className="confirm-button" onClick={handleProceedToPayment}>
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