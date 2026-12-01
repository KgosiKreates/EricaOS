import '../styles/DashLayout.css'
import api from '../api/api';
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import { useRef, useEffect, useState } from "react";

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
        </main>
    </>)
}

export default DashLayout;