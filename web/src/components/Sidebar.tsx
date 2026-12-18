import '../styles/Sidebar.css'
// import Searchbar from './Searchbar';
// import SkeletonLoader from './SkeletonLoader';
import { logout } from '../utils/authService';
import sidebarLogo from '../assets/sidebar-logo.png';
import { Link, useNavigate } from 'react-router-dom'

import { RxExit } from "react-icons/rx";
import InputField from './EricaUI/Input';
import { BiMenuAltRight } from "react-icons/bi";
import { useEffect, useRef, useState } from 'react';
import { PiUserFill } from "react-icons/pi";
import { RiContactsLine } from "react-icons/ri";
import { MdDashboard } from "react-icons/md";
import { LuUtensilsCrossed } from "react-icons/lu"
import { MdOutlineLibraryBooks } from "react-icons/md";

type Profile = {
    short_name: string;
    avatar: string | null;
};

type SidebarProps = {
    profile: Profile | null;
    activeScene: string;
};

function Sidebar ({profile, activeScene}: SidebarProps) {

    const username = profile?.short_name;
    const avatar = profile?.avatar;
    
    const sidebarRef = useRef<HTMLElement>(null)
    const activePillRef = useRef<HTMLSpanElement>(null)

    const navigate = useNavigate()
    const [loggingOut, setLoggingOut] = useState(false)
    const [sidebarExpanded, setSidebarExpanded] = useState(false)
    const [sidebarDropped, setSidebarDropped] = useState(false)

    const handleLogout = () => {
        setLoggingOut(true);
        logout();
        setTimeout(() => {
            navigate('/')
        }, 2000)
    }

    const sidebarOnClose = () => {
        setSidebarDropped(prev => !prev)
    }

    const updateActivePill = (targetElement: HTMLElement) => {

        if (activePillRef.current) {
            activePillRef.current.style.top = `${targetElement.offsetTop}px`
            activePillRef.current.style.height = `${targetElement.offsetHeight}px`
        }
    }
    
    useEffect(() => {
        const activeTab = document.querySelector<HTMLElement>("li.active")

        if (activeTab && activePillRef.current) {
            updateActivePill(activeTab)
        }
    }, [activeScene])


    return (<>
        <aside id="sidebar" ref={sidebarRef} className={`${sidebarDropped ? "dropped" : ""} ${sidebarExpanded ? "expanded" : ''}`}>
            <div className="sidebar-container">

                <div className="sidebar-header">
                    <Link to={'/'} className='sidebar-logo'>
                        <img src={sidebarLogo} alt="The Official EricaOS Logo" />
                    </Link>
                    <button
                        type="submit"
                        onClick={() => setSidebarDropped(prev => !prev)}
                        className="site-btn menu-toggle drop"
                    >
                        <BiMenuAltRight />
                    </button>
                    <button
                        type="submit"
                        onClick={() => setSidebarExpanded(prev => !prev)}
                        className="site-btn menu-toggle expand"
                    >
                        <BiMenuAltRight />
                    </button>
                </div>
                <div className="sidebar-main">
                    <InputField Id='sidebar-search' inputType='text' inputClass='search' />
                    <ul className='sidebar-list'>
                        <span id="active-pill" ref={activePillRef}></span>
                        <li className={`${activeScene === 'dashboard' ? 'active' : ''}`} onClick={(e) => updateActivePill(e.currentTarget)}>
                            <Link
                                onClick={() => sidebarOnClose}
                                to="/dashboard">
                                <MdDashboard className='link-icon' />
                                Dashboard
                            </Link>
                        </li>
                        <li className={`${activeScene === 'lexicon' ? 'active' : ''}`} onClick={(e) => updateActivePill(e.currentTarget)}>
                            <Link
                                onClick={() => sidebarOnClose}
                                to="lexicon">
                                <MdOutlineLibraryBooks className='link-icon' />
                                Lexicon
                            </Link>
                        </li>
                        <li className={`${activeScene === 'contacts' ? 'active' : ''}`} onClick={(e) => updateActivePill(e.currentTarget)}>
                            <Link
                                onClick={() => sidebarOnClose}
                                to="contacts">
                                <RiContactsLine className='link-icon' />
                                Contacts
                            </Link>
                        </li>
                        <li className={`${activeScene === 'culinary' ? 'active' : ''}`} onClick={(e) => updateActivePill(e.currentTarget)}>
                            <Link
                                onClick={() => sidebarOnClose}
                                to="lexicon">
                                <LuUtensilsCrossed className='link-icon' />
                                Culinary
                            </Link>
                        </li>
                    </ul>
                </div>
                <div className={`sidebar-footer ${avatar ? '' : 'loading'}`}>
                    {!avatar ? (
                        // <SkeletonLoader classNames="sidebar-footer-skeleton" />
                        "nothing"
                    ) : (
                        <>
                            <button className="site-btn user-toggle">
                                <span className="user-icon">
                                    {avatar ? (
                                        <img src={avatar} alt="" />
                                    ) : (
                                        <PiUserFill />
                                    )}
                                </span>
                                {username || "Anonymous"}
                            </button>

                            <button
                                onClick={handleLogout}
                                className="site-btn user-logout"
                            >
                                {loggingOut ? "Logging Out..." : <RxExit />}
                            </button>
                        </>
                    )}
                </div>
            </div>
        </aside>
    </>)
}

export default Sidebar