import React, { useState } from "react";
import '/src/components/BookingComponents/Profile.css'
import MoreInfoModal from './MoreInfoModal'; // Import modal component

// import Modal from '/src/components/Modal';

function Profile() {

  // const [isModalOpen, setIsModalOpen] = useState(false);

  // const openModal = () => setIsModalOpen(true);
  // const closeModal = () => setIsModalOpen(false);

  const [open, setOpen] = useState(false); // State to control modal visibility

  

      return (


        <div>
        <div className="Profile">

        <div className='List'>


        <div className="tutor-list">


        <div className="Photo"> </div>

        

        <div className='Info'> I am passionate about civil engineering, I have excelled in my 1st and 2nd year...</div>


        <div className="Photo1"> </div>  
            
        </div>

        <div className='Bottom'>
        <div className='Name'> Mohammed </div>

        

        <button className="button"
        onClick={() => (window.location.href = 'https://www.nhs.uk')}> Contact </button>


        {/* More Button - Opens Modal */}
        <button className="more" onClick={() => setOpen(true)}>More</button>

<div className="Rating">3.4</div>
</div>
</div>
</div>

{/* Ensure Modal Component is Rendered */}
<MoreInfoModal open={open} handleClose={() => setOpen(false)} />
</div>
        


      );
  
}

export default Profile;


