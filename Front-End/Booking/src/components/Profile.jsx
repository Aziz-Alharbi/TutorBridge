import '/src/components/Profile.css'
import React from 'react';
// import Modal from '/src/components/Modal';

function Profile() {

  // const [isModalOpen, setIsModalOpen] = useState(false);

  // const openModal = () => setIsModalOpen(true);
  // const closeModal = () => setIsModalOpen(false);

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


        <button className="more"
        onClick={() => (window.location.href = 'https://www.nhs.uk')}> more </button>

        

        
        <div className='Rating'> 3.4 </div>

        </div>
        </div>

        </div>

        

        </div>
        
        


      );
  
}

export default Profile;


