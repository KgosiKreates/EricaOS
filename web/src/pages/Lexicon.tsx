import api from "../api/api";
import { useState } from "react";
import { useEffect, useRef } from "react"
import { useOutletContext } from "react-router-dom";

import axios from "axios";
import '../styles/Lexicon.css'

import { FaBookmark, FaRegBookmark  } from "react-icons/fa";
import { IoSearch } from "react-icons/io5";
import { GiArchiveResearch } from "react-icons/gi";
import { LuSearchSlash } from "react-icons/lu";

import Card from "../components/EricaUI/Card";

interface OutletContextType {
    setActiveScene: (scene: string) => void;
}

type SearchResult = {
    id: string;
    word: string;
    definition: string;
    part_of_speech: string;
    phonetic: string | null;
    synonyms: string[] | null;
    antonyms: string[] | null;
    example: string | null;
    is_saved: boolean;
};

export default function Lexicon () {

    const mainRef = useRef<HTMLElement>(null)
    const stateRef = useRef<HTMLElement>(null)
    type SearchStatus = 'idle' | 'found' | 'not-found' | 'error'
    const [searchResults, setSearchResults] = useState<SearchResult[]>([])
    const [searchStatus, setSearchStatus] = useState<SearchStatus>('idle')
    const [searchTerm, setSearchTerm] = useState<string>('')
    const { setActiveScene } = useOutletContext<OutletContextType>();
    // const [lexiconArray, getLexiconArray] = useState<List[]>([])

    useEffect(() => {
            document.title = "EricaOS - Lexical";
            const parentElement = mainRef.current?.parentElement;
    
            if (parentElement) {
                parentElement.classList = ''
                parentElement.id = 'lexicon';
            }
    
            setActiveScene('lexicon')
        }, []);

    useEffect(() => {
        const searchContainer = stateRef.current;

        if (searchContainer) {
            searchContainer.classList = searchStatus
        }

    }, [searchStatus])
    
    useEffect(() => {
        if (!searchTerm.trim()) {
            setSearchResults([])
            setSearchStatus('idle')
            return
        };

        const timeout = setTimeout(async () => {
            try {
                const search = await api.get<SearchResult[]>(
                    `/lexical/lookup/${searchTerm}`
                );
                
                search.data.forEach((result, idx) => {
                    result.id = `${result.word}-${idx}`;
                });
                
                setSearchStatus('found')
                setSearchResults(search.data);
                // console.log(search.data);


            } catch (error) {
                if (axios.isAxiosError(error) && error.response?.status == 404) {
                    setSearchStatus('not-found')
                    setSearchResults([])
                } else {
                    setSearchStatus('error')
                }
                // console.error(error);
            }
        }, 500);

        return () => clearTimeout(timeout);
    }, [searchTerm]);

    const toggleSavedWord = async (wordData: SearchResult) => {
        const { id, ...savedWord } = wordData;

        try {
            if (wordData.is_saved) {
                await api.post('/lexical/unsave/', savedWord);
            } else {
                await api.post('/lexical/save/', savedWord);
            }

            setSearchResults((prev) =>
                prev.map((word) =>
                    word.id === id
                        ? { ...word, is_saved: !word.is_saved }
                        : word
                )
            );

        } catch (error) {
            if (axios.isAxiosError(error)) {
                if (error.response?.status === 409) {
                    console.log(
                        wordData.is_saved
                            ? "This word is not saved."
                            : "This word is already saved."
                    );
                } else if (error.response?.status === 404) {
                    console.log(error.message)
                } else {
                    console.error(error);
                }
            } else {
                console.error(error);
            }
        }
    };

    // searchWord('hello')

    return (
        <>
            <header ref={mainRef}>
                <h3 className="site-heading">
                    {searchStatus == 'found' ? `Results for "${searchTerm}"`: "Lexical"}
                </h3>
                <div id="searchbar">
                    <IoSearch />
                    <input 
                        type="search"
                        name="search-input"
                        className='search-input'
                        onChange={(e) => setSearchTerm(e.currentTarget.value)}
                        placeholder={`Search Words...`}
                        value={searchTerm}
                    />
                </div>
            </header>
            <div className="main-content">
                <section id="searched-lexicon" className={searchStatus} ref={stateRef}>
                    {searchStatus === 'found' && 
                    (<>
                        {searchResults.map((result, idx) => (
                            <Card key={idx}
                                header={<>
                                        <h3 className="site-heading">
                                            {result.word}
                                            <span className="site-subtext accent">
                                                {result.phonetic ? result.phonetic : "[phonetic not available]"} • {result.part_of_speech}
                                            </span>
                                        </h3>
                                        <button
                                            className="erica-site-btn primary outline"
                                            data-id={result.id}
                                            onClick={() => toggleSavedWord(result)}
                                        >
                                            {result.is_saved ? <FaBookmark /> : <FaRegBookmark />}
                                        </button>
                                    </>}

                                body={<>
                                    <p className="site-text definition">
                                        {result.definition}
                                    </p>
                                    <div className="word-example">
                                        <p className="example site-subtext primary">
                                            example
                                        </p>
                                        <p className="site-text example">
                                            {result.example ? `“${result.example}”` : "[no example]"}
                                        </p>
                                    </div>
                                </>}
                            />
                        ))}
                    </>)
                    }
                    {searchStatus === 'not-found' && (<>
                        <LuSearchSlash />
                        <h2 className="site-heading">
                            Word not found
                        </h2>
                        <p className="site-text">
                            Check for any spelling mistakes, or reload and try again
                        </p>
                    </>)}
                    {searchStatus === 'error' && (<p>Something went wrong, troubleshooting time.</p>)}
                    {searchStatus === 'idle' && (<>
                        <GiArchiveResearch />
                        <h2 className="site-heading">
                            Search for Words
                        </h2>
                        <p className="site-text">
                            You can also save words to your lexicon, and they'll
                            start showing up in your "Word of the day" collection
                        </p>
                    </>)}
                </section>
            </div>
        </>
    )
}