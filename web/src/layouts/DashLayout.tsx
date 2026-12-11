import '../styles/DashLayout.css'
import api from '../api/api';
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import { Toaster } from '../components/ui/sonner';
import { useRef, useEffect, useState } from "react";

import { IoCheckmarkCircle } from "react-icons/io5";
import { BiSolidInfoCircle } from "react-icons/bi";
import { IoIosWarning } from "react-icons/io";
import { MdError } from "react-icons/md";
import { IoReloadCircleSharp } from "react-icons/io5";

type Profile = {
    short_name: string;
    avatar: string | null;
};

function DashLayout () {

    const mainRef = useRef<HTMLElement>(null);
    const [profile, setProfile] = useState<Profile | null>(null)
    const [activeScene, setActiveScene] = useState('')
    
    useEffect(() => {
        const parentElement = mainRef.current?.parentElement;

        if (parentElement) {
            parentElement.classList = ''
            parentElement.classList.add('dash-layout');
        }
    }, []);

    useEffect(() => {
        const getDisplayProfile = async () => {
            try {
                const res = await api.get("/accounts/display-profile/");
                // console.log(res.data);

                setProfile(res.data);
            } catch (err) {
                console.error(err);
            }
        };

        getDisplayProfile()
    }, [])

    return (<>
        <Sidebar profile={profile} activeScene={activeScene}/>
        <main ref={mainRef}>
            <Outlet context={{profile, setActiveScene, activeScene}} />
            <Toaster
                duration={10000}
                position="bottom-right"
                toastOptions={{
                    classNames: {
                        toast: "site-toast",
                        title: "toast-title",
                        icon: "toast-icon",
                        description: "toast-description site-subtext",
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

export default DashLayout;