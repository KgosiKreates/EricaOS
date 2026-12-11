import '../styles/dashboard.css'
import { useEffect, useRef } from "react";
import { WordoftheDay } from './Lexicon';
import ExchangeRateCard from '../components/ExchangeRateCard';
import { useOutletContext } from 'react-router-dom';
// import SkeletonLoader from '../components/SkeletonLoader';

type Profile = {
    short_name: string;
    avatar: string | null;
};

type OutletContext = {
    profile: Profile | null;
    setActiveScene: (scene: string) => void;
};

function Dashboard() {

    const mainRef = useRef<HTMLElement>(null)
    const { profile, setActiveScene } = useOutletContext<OutletContext>();

    const username = profile?.short_name
    
    useEffect(() => {
        document.title = "Dashboard - EricaOS";
        
        const parentElement = mainRef.current?.parentElement;

        if (parentElement) {
            parentElement.classList = ''
            parentElement.id = 'dashboard';
        }
        setActiveScene('dashboard')
    }, []);

    return (
        <>
            <header ref={mainRef}>
                {!username ? (
                    "loading"
                    // <SkeletonLoader classNames={'header-username-skeleton'} />
                ) :
                <h3 className="site-heading">Welcome back, {username}</h3>
                }
            </header>
            <div className="main-content">
                <ExchangeRateCard />
                <WordoftheDay />
            </div>
        </>
    )
}

export default Dashboard