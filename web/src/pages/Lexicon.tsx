import api from "../api/api";
import { useState, type ReactHTMLElement } from "react";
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
    const [selectedWords, setSelectedWords] = useState<Number[]>([])
    const [selectedWord, setSelectedWord] = useState<string | null | undefined>(null) 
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

    useEffect(() => {
        if (selectedWord === null) return;

        const saveWord = async () => {
            try {
                const wordData = searchResults.filter(
                    (word) => word.id === selectedWord
                )[0];

                const { id, ...savedWord } = wordData;

                const save = await api.post<SearchResult[]>('/lexical/save/', savedWord);
                
                setSearchResults((prev) =>
                    prev.map((word) =>
                        word.id === selectedWord
                            ? { ...word, is_saved: true }
                            : word
                    )
                );

                // const save = await api.post('/lexical/save/', savedWord)
                // setSelectedWords([...selectedWords, Number(selectedWord)])

            }
    
            catch (error) {
                if (axios.isAxiosError(error) && error.status === 409) {
                    setSelectedWord(null)
                    // setSelectedWords([...selectedWords, Number(selectedWord)])
                    console.log("This word is already saved.")
                } else if (axios.isAxiosError(error) && error.status === 404) {
                    setSearchStatus('not-found')
                } else {
                    console.log(error)
                }
                
                console.log(`selected word ID should be ${selectedWord}`)
                console.log(setSelectedWord(null))
            }
        }

        saveWord()
    }, [selectedWord])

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
                                            onClick={() => setSelectedWord(result.id)}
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