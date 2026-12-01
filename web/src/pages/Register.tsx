import '../styles/Form.css'
import { Link } from 'react-router-dom';
import { register } from '../utils/authService';
import { useState } from 'react';
import { debounce, validateField } from '../utils/validators';
import sidebarLogo from '../assets/sidebar-logo.png';

import { LuEye } from "react-icons/lu";
import { LuEyeOff } from "react-icons/lu";

import { login } from '../utils/authService';
import { useNavigate } from "react-router-dom";
import axios from 'axios';

export default function Register() {
    // Form fields
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    
    // Validation errors
    const [privacy, setPrivacy] = useState(true)
    const [emailError, setEmailError] = useState("");
    const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
    const [phoneError, setPhoneError] = useState("");

    // Loading states
    const [checkingEmail, setCheckingEmail] = useState(false);
    const [checkingPhone, setCheckingPhone] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    
    const [messages, setMessages] = useState<string[]>([]);

    const navigate = useNavigate();

    type FieldErrors = {
        password?: string;
        password2?: string;
        detail?: string;
    };

    /** LIVE EMAIL VALIDATION */
    const validateEmail = debounce(async (value) => {
        if (!value) {
            setEmailError("");
            setCheckingEmail(false);
            return;
        }

        setCheckingEmail(true);

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(value)) {
            setEmailError("Invalid email format");
            setCheckingEmail(false);
            return;
        }

        try {
            const exists = await validateField(
                "/accounts/validate/email/",
                value
            );

            if (exists) {
                setEmailError("Email already in use.");
            } else {
                setEmailError("");
            }

        } catch {
            setEmailError("Could not validate email.");
        } finally {
            setCheckingEmail(false);
        }
    }, 400);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            await register({
                first_name: firstName,
                last_name: lastName,
                email,
                password,
                confirmPassword
            });

            setMessages(["Account created successfully! Signing in...", ...messages]);

            await login({
                email,
                password
            });

            navigate("/dashboard");

        } catch (error) {

            if (axios.isAxiosError(error)) {
                const err = error.response?.data;
                
                if (err?.email) setEmailError(err.email[0]);
                if (err?.phone) setPhoneError(err.phone[0]); console.log(phoneError);
    
                setFieldErrors(prev => ({
                    ...prev,
                    password: err?.password?.[0],
                    password2: err?.password2?.[0],
                    detail: err?.detail
                }));
    
                if (!err) alert(error);
            }


        } finally {
            setSubmitting(false);
        }
    };

    return (
        <>
            <form onSubmit={handleSubmit} className="erica-form" id="register">

                <div className="form-header">
                    <img src={sidebarLogo} alt="Erica Logo" className="logo" />
                    <h1 className="erica-site-heading">Create Account</h1>
                </div>

                <div className="form-block">

                    <div className="form-input">
                        <input
                            type="text"
                            value={firstName}
                            className='erica-input-field'
                            onChange={(e) => setFirstName(e.target.value)}
                            placeholder="first name"
                        />
                    </div>

                    <div className="form-input">
                        <input
                            type="text"
                            value={lastName}
                            className='erica-input-field'
                            onChange={(e) => setLastName(e.target.value)}
                            placeholder="last name"
                        />
                    </div>

                    <div className="form-input">
                        <input
                            type="email"
                            value={email}
                            className='erica-input-field'
                            onChange={(e) => {
                                setEmail(e.target.value);
                                validateEmail(e.target.value);
                            }}
                            placeholder="email address"
                        />

                        {emailError && (
                            <small className="field-error">
                                {emailError}
                            </small>
                        )}
                    </div>

                    <div className="form-input">
                        <input
                            type={privacy ? "password" : "text"}
                            value={password}
                            className='erica-input-field'
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="password"
                        />

                        <button
                            type="button"
                            onClick={() => setPrivacy(prev => !prev)}
                            className={`toggle-privacy ${privacy ? "" : "toggled"}`}
                        >
                            {privacy ? <LuEyeOff /> : <LuEye />}
                        </button>
                    </div>

                    <div className="form-input">
                        <input
                            type={privacy ? "password" : "text"}
                            value={confirmPassword}
                            className='erica-input-field'
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="confirm password"
                        />

                        <button
                            type="button"
                            onClick={() => setPrivacy(prev => !prev)}
                            className={`toggle-privacy ${privacy ? "" : "toggled"}`}
                        >
                            {privacy ? <LuEyeOff /> : <LuEye />}
                        </button>
                    </div>
                </div>

                {fieldErrors.detail && (
                    <small className="field-error">
                        {fieldErrors.detail}
                    </small>
                )}

                <button
                    type="submit"
                    onClick={() => setCheckingPhone(prev => !prev)}
                    disabled={submitting || checkingEmail || checkingPhone}
                    className="erica-site-btn primary submit"
                >
                    {submitting ? "Creating Account..." : "Create Account"}
                </button>

            </form>
            <Link to={'/login'} className='erica-site-link'>
                Already have an account? <span>Sign In</span>
            </Link>
        </>
    );
}
