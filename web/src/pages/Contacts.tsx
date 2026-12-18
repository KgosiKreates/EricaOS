// import api from "../api/api";
import '../styles/contacts.css'
import { useRef, useState, useEffect } from "react";
import InputField from "../components/EricaUI/Input";
import { useOutletContext } from "react-router-dom";
import { FaPersonCircleXmark } from "react-icons/fa6";

interface OutletContextType {
    setActiveScene: (scene: string) => void;
}

export default function Contacts () {

    const mainRef = useRef<HTMLElement>(null)
    // const stateRef = useRef<HTMLElement>(null)
    type SearchStatus = 'idle' | 'found' | 'not-found' | 'error'
    const [searchStatus, setSearchStatus] = useState<SearchStatus>('idle')
    const [searchTerm, setSearchTerm] = useState<string>('')
    const { setActiveScene } = useOutletContext<OutletContextType>();

    useEffect(() => {
        document.title = "Your Contacts";
        const parentElement = mainRef.current?.parentElement;

        if (parentElement) {
            parentElement.classList = ''
            parentElement.id = 'contacts';
        }

        setSearchStatus('idle')
        setActiveScene('contacts')
    }, []);

    return (<>
        <header ref={mainRef}>
            <h3 className="site-heading">
                {searchStatus == 'found' ? `Results for "${searchTerm}"`: "Contacts"}
            </h3>
            <InputField Id="contact-search" inputClass="autosearch" inputType="text" placeholder="Search people..." changeEvent={(e) => setSearchTerm(e.target.value)}/>
        </header>
        <div className="main-content">
            <FaPersonCircleXmark />
            <h3 className="site-heading">
                Streets are saying you're a loser
            </h3>
            <p className="site-p">
                But if you do ever manage to make friends, 
                or any substantial relationship for that matter,
                Add a contact and they'll start showing up here.
            </p>
            <button className="site-btn primary">
                Add a contact
            </button>
        </div>
    </>)
}