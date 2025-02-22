import React, { useState, useEffect } from 'react';
import Profile from '/src/components/Booking/Profilebox';
import 'bootstrap/dist/css/bootstrap.min.css';


import '../Search/Search.css';
import axios from "axios";



const Search = () => {
  const [tutors, setTutors] = useState([]);

  useEffect(() => {
    axios.get("http://localhost:8080/api/tutors")
      .then((response) => {
        setTutors(response.data);
      })
      .catch((error) => {
        console.error("Error fetching tutors:", error);
      });
  }, []);
  return (

    
    <>


      <div className="d-flex justify-content-center" style= {{marginBottom:'100px'}}>
      <div className="bg-light p-4 rounded border" style={{ minWidth: "70vw", maxHeight: "60vh", overflowY: "auto" }}>
        {tutors.map((tutor) => (
          <Profile key={tutor.id} tutor={tutor} />
        ))}
      </div>
      </div>


    </>

        );
    };

export default Search;