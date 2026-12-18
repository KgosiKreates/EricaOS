import api from "../api/api";
import '../styles/exchangeratecard.css'
import Card from "./EricaUI/Card";
import Modal from "./EricaUI/Modal";
import { TiPin } from "react-icons/ti"
import { TiPinOutline } from "react-icons/ti"
import { useEffect, useState } from "react";
import InputField from "./EricaUI/Input";

interface Currency {
    name: string;
    currency_code: string;
}

interface CurrencyRate {
    code: string;
    name: string;
    value: number;
}

interface CurrencyResponse {
    base: Currency;
    rates: CurrencyRate[];
}

interface RatesLookupResponse {
    base: string;
    rates: Record<string, number>;
}

type RateStatus = "idle" | "loading" | "unavailable" | "found"

function ExchangeRateCard() {
    const [query, setQuery] = useState('')
    const [rateModal, setRateModal] = useState(false)
    const [availableRates, setAvailableRates] = useState<RatesLookupResponse | null>(null)
    const [addedRates, setAddedRates] = useState<string[]>([])
    const [rates, setRates] = useState<CurrencyResponse | null>(null);
    const [rateStatus, setRateStatus] = useState<RateStatus>('idle')

    useEffect(() => {
        const fetchExchangeRates = async () => {
            const res = await api.get<CurrencyResponse>('/finance/exchange-rate-card/');
            setRates(res.data);
            setAddedRates(res.data.rates.map(rate => rate.code));
        };

        fetchExchangeRates();
    }, []);

    const closeRateModal = () => {
        setQuery('')
        setAddedRates(rates ? rates.rates.map(r => r.code) : [])
        setRateModal(false)
    }

    const openRateModal = async () => {
        setRateStatus("loading")
        setRateModal(true)

        try {
            const ratesRes = (await api.get<RatesLookupResponse>('/finance/rates/ZAR/'))
            setAvailableRates(ratesRes.data)
            setRateStatus("found")
        } catch (error) {
            setRateStatus("unavailable")
        }
    }

    const toggleRate = (code: string) => {
        setAddedRates(prev =>
            prev.includes(code) ? prev.filter(c => c !== code) : [...prev, code]
        )
    }

    const updateRates = async () => {
        await api.post('/finance/rates/ZAR/', { base: availableRates?.base, rates: addedRates })
        const res = await api.get<CurrencyResponse>('/finance/exchange-rate-card/')
        setRates(res.data)
        setRateModal(false)
    }

    const search = query.trim().toLowerCase()
    const filteredRates = Object.entries(availableRates?.rates ?? {}).filter(
        ([code]) => code.toLowerCase().includes(search)
    )

    return (
        // <div className="card exchange-rate">
        //     {!rates ? (
        //         <p>Loading...</p>
        //     ) : (<>
        //             <div className="header">
        //                 <h2 className="site-heading">{rates.base.name}</h2>
        //                 <p className="site-p">{rates.base.code}</p>
        //             </div>
        //             {rates.rates.length > 0 ?
        //                 (<ul className="watched-currencies">
        //                     {rates.rates.map((pairing, index) => (
        //                         <li className="watched-currency" key={index}>
        //                             <h3 className="site-heading">
        //                                 {pairing.code}
        //                                 <span>{pairing.name}</span>
        //                             </h3>
        //                             <p className="site-p exchange-rate-value">
        //                                 {Math.round(pairing.value * 1000) / 1000}
        //                             </p>
        //                         </li>
        //                     ))}
        //                 </ul>)
        //                 :
        //                 (
        //                 <div className="watched-currencies empty">
        //                     <h4 className="site-header">
        //                         Money isn't real anyway...
        //                     </h4>
        //                     <p className="site-p">
        //                         Once you've picked exchange rates to watch, they'll appear here
        //                     </p>
        //                     <button className="site-btn primary">
        //                         Add rates
        //                     </button>
        //                 </div>
        //                 )
        //             }
        //         </>
        //     )}
        // </div>
        <>
            <Card 
                header={<>
                    <h3 className="site-heading">
                        Exchange Rates
                        <span className="currency_code">{rates && rates.base.currency_code}</span>
                    </h3>
                    {rates && (
                        <button className="site-btn secondary" onClick={openRateModal}>
                            <TiPin />
                        </button>
                    )}
                </>}
                
                body={
                    rates && rates.rates.length > 0 ? (
                        <ul className="watched-currencies">
                            {rates.rates.map((pairing, index) => (
                                <li className="watched-currency" key={index}>
                                    <h3 className="site-heading">
                                        {pairing.code}
                                    </h3>
                                    <p className="site-p name">{pairing.name}</p>
                                    <p className="site-p exchange-rate-value">
                                        {(1 / pairing.value).toFixed(3)}
                                    </p>
                                </li>
                            ))}
                        </ul>
                    ) : (<>
                        <h4 className="site-header">
                            Money isn't real anyway...
                        </h4>
                        <p className="site-p">
                            Once you've picked exchange rates to watch, they'll appear here
                        </p>
                        <button className="site-btn primary" onClick={openRateModal}>
                            Add rates
                        </button>
                    </>)
                }

                className={`exchange-rate ${rates && rates?.rates.length > 0 ? '' : 'empty'}`}
            />

            {rateModal && (
                <Modal
                    modalId="dashboard-exchange-rates"
                    modalTitle="Add Exchange Rates"
                    body={<>
                        {rateStatus === "loading" && (
                            <p className="site-p">Loading Rates...</p>
                        )}

                        {rateStatus === "found" && availableRates && (<>
                            <InputField
                                Id="exchange-rate-search"
                                inputClass="autosearch"
                                inputType="text"
                                placeholder="Search by code"
                                changeEvent={(e) => setQuery(e.target.value)}
                            />
                            {filteredRates && filteredRates.length > 0 ? (
                                <ul className="rate-list">
                                    {filteredRates.map(([code, value]) => (
                                        <li key={code}>
                                            <h3 className="site-heading">{code}</h3>
                                            <p className="site-p">{(1/value).toFixed(2)}</p>
                                            <button className="site-btn secondary" onClick={() => toggleRate(code)}>
                                                {addedRates.includes(code) ? <TiPin /> : <TiPinOutline />}
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="site-p">No rates match {query}</p>
                            )}
                        </>)}

                        {rateStatus === "unavailable" && (<>
                            <p className="site-p">No rates available</p>
                            <button className="site-btn secondary" onClick={openRateModal}>
                                Retry
                            </button>
                        </>)}
                    </>} 
                    
                    footer={<>
                        <button className="site-btn primary" onClick={() => updateRates()}>Update</button>
                    </>}

                    className={rateStatus === "unavailable" || "loading" ? 'empty': ''}
    
                    onClose={closeRateModal}
                />
            )}
    </>);
}

export default ExchangeRateCard;