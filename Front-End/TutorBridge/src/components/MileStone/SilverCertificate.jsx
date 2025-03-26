import React from "react";

const BronzeCertificate = () => {
  return (
    <div style={styles.container}>
      {/* Bronze Certificate Box */}
      <div style={styles.certificateBox}>Bronze Certificate</div>

      {/* Right Side Message */}
      <div style={styles.message}>
        <h2>Congratulations!</h2>
        <p>You have achieved the Silver certificate</p>
      </div>

      {/* Legend */}
      <div style={styles.legend}>
        <div style={styles.legendBox}></div>
        <span>34 hr volunteering</span>
      </div>
    </div>
  );
};

// Inline CSS styles
const styles = {
  container: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    width: "80%",
    margin: "20px auto",
    fontFamily: "Arial, sans-serif",
  },
  certificateBox: {
    backgroundColor: "#B87333", // Bronze Color
    padding: "20px",
    fontSize: "18px",
    fontWeight: "bold",
    textAlign: "center",
    color: "#000",
    borderRadius: "8px",
  },
  message: {
    textAlign: "left",
  },
  legend: {
    display: "flex",
    alignItems: "center",
    marginTop: "20px",
  },
  legendBox: {
    width: "15px",
    height: "15px",
    backgroundColor: "#0044cc", // Blue square for volunteering hours
    marginRight: "8px",
  },
};

export default BronzeCertificate;