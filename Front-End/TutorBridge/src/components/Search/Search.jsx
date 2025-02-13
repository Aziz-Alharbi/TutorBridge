import React, { useState } from 'react';
import Profile from '/src/components/Booking/Profilebox';
import 'bootstrap/dist/css/bootstrap.min.css';


const Content = () => {
  // const [activeView, setActiveView] = useState('search');

  return (
    <>

           



          <h1 className="text-center mb-4 mt-4">TutorList</h1>
          <div className="d-flex justify-content-center">

          <input
            type="text"
            placeholder="Search tutors..."
            className=" form-control mb-3" 
            style={{ maxWidth: '70vw'}}
            // value={searchTerm}
            // onChange={(e) => setSearchTerm(e.target.value)}
          />
          </div>



          <div className="d-flex justify-content-center">
          <div className=" bg-light p-4 rounded border mb-4" style={{ minWidth: '70vw', maxHeight: '70vh', overflowY: 'auto' }}>
         
         
         {[...Array(20)].map((_, index) => (
           <Profile key={index} />
          ))}

          

        {/* {Profiles
          .filter((profile) => profile.name.toLowerCase().includes(searchTerm.toLowerCase()))
          .map((profile, index) => (
          <Profile key={index} data={profile} />
         ))} */}


         </div>
         </div>


      


                


    </>

        );
    };

export default Content;