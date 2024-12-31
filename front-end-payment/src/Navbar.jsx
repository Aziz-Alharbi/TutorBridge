import HomeLogo from './assets/Homepg.png';
import UserLogo from './assets/userprof.png';



export default function Navbar() {
    return (
        <nav className="nav">

            <ul>
                <li>
                    <a href="/Home">
                        <img src={HomeLogo} alt="Homepage" className="logo" />
                    </a>
                
                    <a href="/Profile">
                        <img src={UserLogo} alt="Your Profile" className="logo" />
                    </a>
                </li>
            </ul>
  
         <a href="/" className="Page-title">Payment</a>
        </nav>
    );
}



