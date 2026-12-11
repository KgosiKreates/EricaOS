import api from "../api/api";
import '../styles/exchangeratecard.css'
import { useEffect, useState } from "react";

interface Currency {
    code: string;
    name: string;
    symbol: string;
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


function ExchangeRateCard() {
    const [rates, setRates] = useState<CurrencyResponse | null>(null);

    useEffect(() => {
        const fetchExchangeRates = async () => {
            const res = await api.get<CurrencyResponse>('/finance/exchange-rate-card/');
            setRates(res.data);
        };

        fetchExchangeRates();
    }, []);

    return (
        <div className="card exchange-rate">
            {!rates ? (
                <p>Loading...</p>
            ) : (<>
                    <div className="header">
                        <h2 className="site-heading">{rates.base.name}</h2>
                        <p className="site-p">{rates.base.code}</p>
                    </div>
                    {rates.rates.length > 0 ?
                        (<ul className="watched-currencies">
                            {rates.rates.map((pairing, index) => (
                                <li className="watched-currency" key={index}>
                                    <h3 className="site-heading">
                                        {pairing.code}
                                        <span>{pairing.name}</span>
                                    </h3>
                                    <p className="site-p exchange-rate-value">
                                        {Math.round(pairing.value * 1000) / 1000}
                                    </p>
                                </li>
                            ))}
                        </ul>)
                        :
                        (
                        <div className="watched-currencies empty">
                            <h4 className="site-header">
                                Money isn't real anyway...
                            </h4>
                            <p className="site-p">
                                Once you've picked exchange rates to watch, they'll appear here
                            </p>
                            <button className="site-btn primary">
                                Add rates
                            </button>
                        </div>
                        )
                    }
                </>
            )}
        </div>
    );
}

export default ExchangeRateCard;