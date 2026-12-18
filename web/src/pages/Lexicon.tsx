import api from "../api/api";
import { useState } from "react";
import { useEffect, useRef } from "react"
import { useOutletContext } from "react-router-dom";
import { toast } from "sonner";

import axios from "axios";
import '../styles/Lexicon.css'

import { FaBookmark, FaRegBookmark  } from "react-icons/fa";
import { GiArchiveResearch } from "react-icons/gi";
import { LuSearchSlash } from "react-icons/lu";
import InputField from "../components/EricaUI/Input";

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
    examples: string[] | null;
    is_saved: boolean;
};

export function WordoftheDay () {

    type WordStatus = 'idle' | 'found' | 'not-found'

    const [word, setWord] = useState<SearchResult | null>(null)
    const [wordStatus, setWordStatus] = useState<WordStatus>('idle')

    const toggleSavedWord = async () => {
        if (!word) return;

        try {
            if (word.is_saved) {
                await api.post('/lexical/unsave/', word);
                word.is_saved = false
                toast.success("Gone but no forgotten", {description: "This word has been removed from your lexicon."})
            } else {
                await api.post('/lexical/save/', word);
                word.is_saved = true
                toast.success("Leleme le a rutega.", {description: "This word has been added from your lexicon."})
            }

        } catch (error) {
            if (axios.isAxiosError(error)) {
                if (error.response?.status === 409) {
                    console.log(
                        word.is_saved
                            ? toast.info("This word is not saved.")
                            : toast.info("This word is already saved.")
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

    const getWordoftheDay = async () => {
        try {
            setWordStatus('idle')
            const res = await api.get<SearchResult>('lexical/wordoftheday/')
            res.data.is_saved = true
            setWord(res.data)
            setWordStatus('found');
        } catch (error) {
            setWordStatus('not-found')
        }
    }

    useEffect(() => {
        getWordoftheDay();
    }, [])

    return (<>
            <Card id="dashboard-lexicon" className={`site-card lexicon-card ${wordStatus}`}
                header={<>
                        <h3 className="site-heading">
                            Word of the Day
                        </h3>
                        {word && wordStatus === 'found' && (
                            <button
                                className="site-btn primary outline"
                                data-id={word.id}
                                onClick={() => toggleSavedWord()}
                            >
                                {word.is_saved ? <FaBookmark /> : <FaRegBookmark />}
                            </button>
                        )}
                    </>}

                body={
                    <>
                        {word && wordStatus === 'found' && (
                            <>
                                <h4 className="site-heading">
                                    {word.word}
                                    <span className="site-subtext accent">
                                        {word.phonetic || "[phonetic not available]"} • {word.part_of_speech}
                                    </span>
                                </h4>

                                <p className="site-text definition">
                                    {word.definition}
                                </p>

                                <div className="word-example">
                                    <p className="example site-subtext primary">
                                        example
                                    </p>
                                    <p className="site-text example">
                                        {word.examples && (
                                            word.examples.map((example, _) => (
                                                <p className="site-p">`"${example}"`</p>
                                            ))
                                        )}
                                    </p>
                                </div>
                            </>
                        )}

                        {wordStatus === 'idle' && (
                            <p className="site-subtext primary">fetching your Word of the Day</p>
                        )}

                        {wordStatus === 'not-found' && (<>
                            <h3 className="site-heading">Your Lexicon is empty</h3>
                            <p className="site-subtext primary">Once you save words to your lexicon, they'll appear here on your <span>Word of the Day</span></p>
                            <a href="/dashboard/lexicon/" className="site-btn primary">Go to Lexical</a>
                        </>)}
                    </>
                }

                footer={
                    word && wordStatus === 'found' && (<>
                        <div className="footer-block">
                            <p className="site-subtext primary">Synonyms</p>
                            <ul className="synonyms">
                                {word?.synonyms?.length ? 
                                (word?.synonyms.map((synonym, idx) => (
                                    <li className="site-badge secondary" key={idx}>{synonym}</li>
                                )))
                                : 
                                (<li className="site-badge secondary">Synonyms not available</li>)
                                }
                            </ul>
                        </div>
                        <div className="footer-block">
                            <p className="site-subtext primary">Antonyms</p>
                            <ul className="antonyms">
                                {word?.antonyms?.length ? 
                                (word?.antonyms.map((antonym, idx) => (
                                    <li className="site-badge secondary" key={idx}>{antonym}</li>
                                )))
                                : 
                                (<li className="site-badge secondary">Antonyms not available</li>)
                                }
                            </ul>
                        </div>
                    </>)}
            />
    </>)
}

export default function Lexicon () {

    const mainRef = useRef<HTMLElement>(null)
    const stateRef = useRef<HTMLElement>(null)
    type SearchStatus = 'idle' | 'found' | 'not-found' | 'error'
    const [searchResults, setSearchResults] = useState<SearchResult[]>([])
    const [savedLexicon, setSavedLexicon] = useState<SearchResult[]>([])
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
                console.log(search.data);


            } catch (error) {
                if (axios.isAxiosError(error) && error.response?.status == 404) {
                    setSearchStatus('not-found')
                    setSearchResults([])
                    
                    toast.error(error.response?.data.detail, {description: "Check for any spelling mistakes, or reload and try again"})
                } else {
                    setSearchStatus('error')
                }
                console.error(error);
            }
        }, 500);

        return () => clearTimeout(timeout);
    }, [searchTerm]);

    useEffect(() => {
        const getSavedWords = async () => {
            try {
                const res = await api.get<SearchResult[]>('/lexical/saved/');
                setSavedLexicon(
                    res.data.map(({ id, ...word }) => ({
                        id,
                        ...word,
                        is_saved: true,
                    }))
                );
            } catch (error) {
                console.error(error);
            }
        };

        getSavedWords();
    }, []);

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

            // Update saved lexicon
            if (wordData.is_saved) {
                setSavedLexicon((prev) =>
                    prev?.filter((word) => word.word !== wordData.word)
                );
            } else {
                setSavedLexicon((prev) =>
                    prev ? [...prev, { ...wordData, is_saved: true }] : prev
                );
            }

        } catch (error) {
            if (axios.isAxiosError(error)) {
                if (error.response?.status === 409) {
                    console.log(
                        wordData.is_saved
                            ? toast.info("This word is not saved.")
                            : toast.info("This word is already saved.")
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
                <InputField Id="lexicon-search" inputClass="autosearch" inputType="text" placeholder="Search words..." changeEvent={(e) => setSearchTerm(e.target.value)}/>
            </header>
            <div className="main-content">
                <section id="searched-lexicon" className={searchStatus} ref={stateRef}>
                    {searchStatus === 'found' && 
                    (<>
                        {searchResults.map((result, idx) => (
                            <Card className="lexicon-card site-card" key={idx}
                                header={<>
                                        <h3 className="site-heading">
                                            {result.word}
                                            <span className="site-subtext accent">
                                                {result.phonetic ? result.phonetic : "[phonetic not available]"} • {result.part_of_speech}
                                            </span>
                                        </h3>
                                        <button
                                            className="site-btn primary outline"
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
                                            examples
                                        </p>
                                        {result.examples && (
                                            result.examples.map((example, _) => (
                                                <p className="site-p">"{example}"</p>
                                            ))
                                        )}
                                    </div>
                                </>}

                                footer={<>
                                <div className="footer-block">
                                    <p className="site-subtext primary">Synonyms</p>
                                    <ul className="synonyms">
                                        {result.synonyms?.length ? 
                                        (result.synonyms.map((synonym, idx) => (
                                            <li className="site-badge secondary" key={idx}>{synonym}</li>
                                        )))
                                        : 
                                        (<li className="site-badge secondary">Synonyms not available</li>)
                                        }
                                    </ul>
                                </div>
                                <div className="footer-block">
                                    <p className="site-subtext primary">Antonyms</p>
                                    <ul className="antonyms">
                                        {result.antonyms?.length ? 
                                        (result.antonyms.map((antonym, idx) => (
                                            <li className="site-badge secondary" key={idx}>{antonym}</li>
                                        )))
                                        : 
                                        (<li className="site-badge secondary">Antonyms not available</li>)
                                        }
                                    </ul>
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
                            You can also save words, and they'll appear in 
                            your lexicon and your <b>Word of the Day</b> collection
                        </p>
                    </>)}
                </section>
                <section id="saved-lexicon" >
                    <h3 className="site-heading">Your Lexicon</h3>
                    <div className='grid'>
                        {savedLexicon ? (<>
                            {savedLexicon.map((word, idx) => (
                                <Card className="lexicon-card site-card" key={idx}
                                    header={<>
                                            <h3 className="site-heading">
                                                {word.word}
                                                <span className="site-subtext accent">
                                                    {word.phonetic ? word.phonetic : "[phonetic not available]"} • {word.part_of_speech}
                                                </span>
                                            </h3>
                                            <button
                                                className="site-btn primary outline"
                                                data-id={word.id}
                                                onClick={() => toggleSavedWord(word)}
                                            >
                                                {word.is_saved ? <FaBookmark /> : <FaRegBookmark />}
                                            </button>
                                        </>}

                                    body={<>
                                        <p className="site-text definition">
                                            {word.definition}
                                        </p>
                                        <div className="word-example">
                                            <p className="example site-subtext primary">
                                                examples
                                            </p>
                                            <p className="site-text example">
                                                {word.examples && (
                                                    word.examples.map((example, _) => (
                                                        <p className="site-p">"{example}"</p>
                                                    ))
                                                )}
                                            </p>
                                        </div>
                                    </>}

                                    footer={<>
                                        <div className="footer-block">
                                            <p className="site-subtext primary">Synonyms</p>
                                            <ul className="synonyms">
                                                {word.synonyms?.length ? 
                                                (word.synonyms.map((synonym, idx) => (
                                                    <li className="site-badge secondary" key={idx}>{synonym}</li>
                                                )))
                                                : 
                                                (<li className="site-badge secondary">Synonyms not available</li>)
                                                }
                                            </ul>
                                        </div>
                                        <div className="footer-block">
                                            <p className="site-subtext primary">Antonyms</p>
                                            <ul className="antonyms">
                                                {word.antonyms?.length ? 
                                                (word.antonyms.map((antonym, idx) => (
                                                    <li className="site-badge secondary" key={idx}>{antonym}</li>
                                                )))
                                                : 
                                                (<li className="site-badge secondary">Antonyms not available</li>)
                                                }
                                            </ul>
                                        </div>
                                    </>}
                                />
                            ))}
                        </>) :
                        (<>
                            <GiArchiveResearch />
                            <h2 className="site-heading">
                                No saved words
                            </h2>
                            <p className="site-text">
                                Once you save words to your lexicon, and they'll
                                start showing up in your "Word of the day" collection
                            </p>
                        </>)}
                    </div>
                </section>
            </div>
        </>
    )
}