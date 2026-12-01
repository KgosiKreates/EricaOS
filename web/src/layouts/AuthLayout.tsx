import '../styles/AuthLayout.css';
import { Outlet } from "react-router-dom";
import { useEffect, useRef, useState } from 'react';
import { Toaster } from '../components/ui/sonner';

import { FaRotate } from "react-icons/fa6";
import { IoCheckmarkCircle } from "react-icons/io5";
import { BiSolidInfoCircle } from "react-icons/bi";
import { IoIosWarning } from "react-icons/io";
import { MdError } from "react-icons/md";
import { IoReloadCircleSharp } from "react-icons/io5";

function AuthLayout () {

    const mainRef = useRef<HTMLElement>(null);

    useEffect(() => {
        const parentElement = mainRef.current?.parentElement;

        if (parentElement) {
            parentElement.classList = ''
            parentElement.classList.add('auth-layout');
        }
    }, []);
    
    const [heroId, setHeroId] = useState(() =>
        Math.floor(Math.random() * 10)
    );
    
    const rotateWallpaper = () => {
        setHeroId(Math.floor(Math.random() * 10));
    };

    return (<>
        <aside>
            <Outlet />
        </aside>
        <main ref={mainRef}>
            <img src={`/auth-wallpapers/${heroId}.webp`} className='hero-image' />
            <button
                id="rotate-wallpaper"
                onClick={() => rotateWallpaper()}
                className='erica-site-btn primary'>
                <FaRotate />
            </button>
            <Toaster
                duration={10000}
                position="top-center"
                toastOptions={{
                    classNames: {
                        toast: "site-toast",
                        title: "toast-title",
                        icon: "toast-icon",
                        description: "toast-description",
                    },
                }}
                icons={{
                    success: <IoCheckmarkCircle />,
                    info: <BiSolidInfoCircle />,
                    warning: <IoIosWarning />,
                    error: <MdError />,
                    loading: <IoReloadCircleSharp />,
                }}

            />
        </main>
    </>)
}

export default AuthLayout;