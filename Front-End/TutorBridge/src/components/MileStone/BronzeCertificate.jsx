import React, { useEffect, useState } from "react";
import "./milestone.css";

const BronzeCertificate = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch("http://localhost:8080/api/tutors/stats", {
          credentials: "include",
        });

        if (response.ok) {
          const data = await response.json();
          setStats(data);
        } else {
          console.error("Failed to fetch tutor stats");
        }
      } catch (error) {
        console.error("Error fetching stats:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading || !stats) {
    return <div>Loading stats...</div>;
  }

  const isBronzeUnlocked =
    stats.rating >= 3.2 &&
    stats.studentsTaught >= 1 &&
    stats.hoursTaught >= 20;

  const isSilverUnlocked =
    stats.rating >= 4.0 &&
    stats.studentsTaught >= 20 &&
    stats.hoursTaught >= 45;

  const isGoldUnlocked =
    stats.rating >= 4.7 &&
    stats.studentsTaught >= 30 &&
    stats.hoursTaught >= 60;

  return (
    <div className="container">
      <div className="bannersContainer">
        <Banner
          extraClass="bronze"
          title="Bronze"
          unlocked={isBronzeUnlocked}
          conditions={{ rating: 3.2, students: 10, hours: 20 }}
          insignia="/images/bronze-insignia.png"
        />
        <Banner
          extraClass="silver"
          title="Silver"
          unlocked={isSilverUnlocked}
          conditions={{ rating: 4.0, students: 20, hours: 45 }}
          insignia="/images/silver-insignia.png"
        />
        <Banner
          extraClass="gold"
          title="Gold"
          unlocked={isGoldUnlocked}
          conditions={{ rating: 4.7, students: 30, hours: 60 }}
          insignia="/images/gold-insignia.png"
        />
      </div>

      <div className="testimonialContainer">
        <h2 className="testimonialTitle">Certificate Overview</h2>
        <div className="testimonialBoxes">
          {isBronzeUnlocked && (
            <InteractiveBox
              title="Bronze Certificate Overview"
              message="Well done, you achieved the bronze certificate. This shows you're on the right track to becoming a great tutor. Keep at it and you'll improve in no time. Many students and tutors will soon see how great of a tutor you are. Theres potential!"
              color="#B87333"
              frameColor="#DAA520"
            />
          )}
          {isSilverUnlocked && (
            <InteractiveBox
              title="Silver Certificate Overview"
              message="Fantastic, many students are starting to like the way you teach. You are wanted by a sizeable amount of students."
              color="#C0C0C0"
              frameColor="#E5E4E2"
            />
          )}
          {isGoldUnlocked && (
            <InteractiveBox
              title="Gold Certificate Overview"
              message="AMAZING! You are one of the best of the best. Every student wants you to tutor them. Keep up the great work."
              color="#FFD700"
              frameColor="#FFDF00"
            />
          )}
        </div>
      </div>
    </div>
  );
};

const Banner = ({ title, extraClass, unlocked, conditions, insignia }) => {
  return (
    <div className={`bannerWrapper ${extraClass}`}>
      <div className="bannerGlow"></div>
      <div className="banner">
        <h2 className="bannerTitle">{title} Certificate</h2>
        <div className="bannerContent">
          {unlocked ? (
            <>
              <img
                src={insignia}
                alt={`${title} Insignia`}
                className="insigniaImage"
              />
              <div className="achievedText">
                Achieved
                <img src="/images/tick.png" alt="tick" className="tickIcon" />
              </div>
            </>
          ) : (
            <>
              <div style={{ marginBottom: "10px", fontSize: "18px" }}>
                Unlock Requirements:
              </div>
              <div>Rating - {conditions.rating}</div>
              <div>Students taught - {conditions.students}</div>
              <div>Hours taught - {conditions.hours}</div>
            </>
          )}
        </div>
        {!unlocked && <div className="lockedOverlay"></div>}
      </div>
    </div>
  );
};

const InteractiveBox = ({ title, message, color, frameColor }) => {
  return (
    <div
      className="testimonialBox framed-box"
      style={{
        backgroundColor: color,
        "--frame-color": frameColor,
        color: "white",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
        textAlign: "center",
        fontWeight: "bold",
      }}
    >
      <h3 className="boxTitle" style={{ marginBottom: "12px" }}>{title}</h3>
      <div className="testimonialContent">{message}</div>
    </div>
  );
};

export default BronzeCertificate;
