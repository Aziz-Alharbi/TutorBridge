import React, { useState, useEffect } from 'react';
import Profile from '/src/components/Booking/Profilebox';
import 'bootstrap/dist/css/bootstrap.min.css';
import Submit from '../../assets/Submit.webp';
import Hired from '../../assets/Hired.webp';
import Review from '../../assets/Review.webp';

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
          {/* <div className= " bg-light container round border mt-4 border-dark p-3" style= {{position: 'fixed', width: '13vw', height: '20vh', marginLeft: '20px'}} > 

            <h4> - About us</h4>
            <h4> - Search!</h4>
            <h4> - Become a tutor! </h4>
          </div> */}

   
          <h1 className="text-center mt-7 mb-4 mt-50 fw-bold" style= {{marginTop: '100px'}}>TutorList</h1>
          <div className="d-flex justify-content-center">

          <input
            type="text"
            placeholder="Search tutors..."
            className=" form-control mb-3 " 
            style={{ maxWidth: '70vw'}}
            // value={searchTerm}
            // onChange={(e) => setSearchTerm(e.target.value)}
          />
          </div>
        



         <div className="d-flex justify-content-center" style= {{marginBottom:'200px'}}>
      <div className="bg-light p-4 rounded border" style={{ minWidth: "70vw", maxHeight: "60vh", overflowY: "auto" }}>
        {tutors.map((tutor) => (
          <Profile key={tutor.id} tutor={tutor} />
        ))}
      </div>
    </div>






        <div className=" container mt-5 rounded " style= {{ width: '70vw',  marginBottom: '150px', height: '65vh', padding: '50px 0px'}}>
        <h2 className= "text-center fw-bold"> Become a tutor! </h2>

          <div className = "d-flex container justify-content-between " style= {{ width: '70vw',  marginBottom: '150px', height: '45vh', padding: '50px 0px'}}>
        
        <div className="container-2 " style= {{  marginLeft: "0px",}}>
        <div
              className=" rounded rounded-border rounded-circle bg-secondary  "
              style={{
                width: "250px",
                height: "250px",
                backgroundSize: "cover",
                backgroundImage: `url(${Submit})`,
              }}
            ></div>  

            <h4 className= "text-center fw-bold" style= {{  }}>Submit</h4>

            
            </div>

            

        <div className="container-3" style= {{ marginLeft: "85px",}}>
          <div
              className=" rounded rounded-border rounded-circle bg-secondary "
              style={{
                width: "250px",
                height: "250px",
                
                backgroundSize: "cover",
                backgroundImage: `url(${Review})`,
              }}
            ></div> 

        <h4 className= "text-center fw-bold" >Under review</h4>

          </div>

        <div className="container-3" style= {{ marginLeft: "85px",}}>
          <div
              className=" rounded rounded-border rounded-circle bg-secondary "
              style={{
                width: "250px",
                height: "250px",
                backgroundSize: "cover",
                backgroundImage: `url(${Hired})`,
              }}
            ></div>  

        <h4 className= "text-center fw-bold" >Hired</h4>

            </div>


          </div>
        </div>

                


    </>

        );
    };

export default Search;