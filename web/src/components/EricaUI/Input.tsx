import { Search } from "lucide-react";
import { useState, type ChangeEvent } from "react";

type InputType =
  | "button"
  | "checkbox"
  | "color"
  | "date"
  | "datetime-local"
  | "email"
  | "file"
  | "hidden"
  | "image"
  | "month"
  | "number"
  | "password"
  | "radio"
  | "range"
  | "reset"
  | "search"
  | "submit"
  | "tel"
  | "text"
  | "time"
  | "url"
  | "week";

type InputClass = "search" | "autosearch" | "form"

interface SiteInput {
    Id: string;
    inputClass: InputClass;
    inputType: InputType;
    placeholder?: string;
    className?: string;
    changeEvent?: (e: ChangeEvent<HTMLInputElement>) => void;
}

export default function InputField({Id, inputClass, inputType, changeEvent, placeholder='', className=''}: SiteInput) {

    const [userInput, setUserInput] = useState('')

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        setUserInput(e.target.value)   // internal update
        changeEvent?.(e)   
    }

    return (<div id={Id} className={`site-input ${inputClass} ${className}`}>
        <Search className="site-icon" />
        <input type={inputType} placeholder={placeholder} value={userInput} onChange={(e) => handleChange(e)} />

        {inputClass === "search" && (
            <button className={`site-btn primary ${inputClass}`}>
                <Search />
            </button>
        )}
    </div>)
}