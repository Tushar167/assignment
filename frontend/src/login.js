import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { GOOGLE_CLIENT_ID } from './config'
import axiosInstance from './axios';

function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const googleButtonRef = useRef(null);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            navigate('/dashboard');
            return;
        }

        const initializeGoogle = () => {
            if (window.google) {
                window.google.accounts.id.initialize({
                    client_id: GOOGLE_CLIENT_ID,
                    callback: handleGoogleResponse,
                    ux_mode: 'popup'
                });

                if (googleButtonRef.current) {
                    window.google.accounts.id.renderButton(
                        googleButtonRef.current,
                        {
                            type: 'standard',
                            theme: 'outline',
                            size: 'large',
                            text: 'signin_with',
                            width: 368,
                            logo_alignment: 'left'
                        }
                    );
                }
            }
        };

        if (window.google) {
            initializeGoogle();
        } else {
            const checkGoogle = setInterval(() => {
                if (window.google) {
                    initializeGoogle();
                    clearInterval(checkGoogle);
                }
            }, 100);

            return () => clearInterval(checkGoogle);
        }
    }, [navigate]);

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        if (!email || !password) {
            setError('Please enter both email and password');
            setLoading(false);
            return;
        }

        try {
            const response = await axiosInstance.post('/login', {
                email,
                password
            });

            const data = response.data;

            if (data.status_code === 200) {
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));
                console.log('✓ Login successful:', data.user);

                navigate('/dashboard');
            } else {
                setError(data.message || 'Login failed');
            }
        } catch (err) {
            console.error('Login error:', err);
            setError(err.response?.data?.detail || 'Cannot connect to server. Make sure backend is running on port 8000.');
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleResponse = async (response) => {
        console.log('Google JWT Token received');

        try {
            const apiResponse = await axiosInstance.post('/googleLogin', {
                token: response.credential
            });

            const data = apiResponse.data;

            if (data.status_code === 200) {
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));
                console.log('✓ User authenticated and saved to database:', data.user);

                navigate('/dashboard');
            } else {
                setError(data.message || 'Google login failed');
            }
        } catch (err) {
            console.error('Google login error:', err);
            setError(err.response?.data?.detail || 'Cannot connect to server. Make sure backend is running on port 8000.');
        }
    };


    return (
        <div style={styles.container}>
            <div style={styles.loginBox}>
                <h2 style={styles.title}>Login</h2>

                {error && (
                    <div style={styles.errorBox}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleLogin} style={styles.form}>
                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            style={styles.input}
                            placeholder="Enter your email"
                            disabled={loading}
                        />
                    </div>

                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            style={styles.input}
                            placeholder="Enter your password"
                            disabled={loading}
                        />
                    </div>

                    <button
                        type="submit"
                        style={{
                            ...styles.loginButton,
                            opacity: loading ? 0.7 : 1,
                            cursor: loading ? 'not-allowed' : 'pointer'
                        }}
                        disabled={loading}
                    >
                        {loading ? 'Logging in...' : 'Login'}
                    </button>
                </form>

                <div style={styles.divider}>
                    <span style={styles.dividerText}>OR</span>
                </div>

                <div style={styles.googleButtonContainer}>
                    <div ref={googleButtonRef}></div>
                </div>
            </div>
        </div>
    );
}

const styles = {
    container: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        backgroundColor: '#f5f5f5',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
    },
    loginBox: {
        backgroundColor: 'white',
        padding: '40px',
        borderRadius: '8px',
        boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
        width: '100%',
        maxWidth: '400px'
    },
    title: {
        textAlign: 'center',
        marginBottom: '30px',
        color: '#333',
        fontSize: '28px',
        fontWeight: '600'
    },
    errorBox: {
        padding: '12px',
        marginBottom: '20px',
        backgroundColor: '#fee',
        color: '#c33',
        border: '1px solid #fcc',
        borderRadius: '4px',
        fontSize: '14px',
        textAlign: 'center'
    },
    form: {
        display: 'flex',
        flexDirection: 'column'
    },
    inputGroup: {
        marginBottom: '20px'
    },
    label: {
        display: 'block',
        marginBottom: '8px',
        color: '#555',
        fontSize: '14px',
        fontWeight: '500'
    },
    input: {
        width: '100%',
        padding: '12px',
        border: '1px solid #ddd',
        borderRadius: '4px',
        fontSize: '14px',
        boxSizing: 'border-box',
        outline: 'none',
        transition: 'border-color 0.2s'
    },
    loginButton: {
        width: '100%',
        padding: '12px',
        backgroundColor: '#007bff',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        fontSize: '16px',
        fontWeight: '500',
        cursor: 'pointer',
        marginTop: '10px',
        transition: 'opacity 0.2s'
    },
    divider: {
        display: 'flex',
        alignItems: 'center',
        margin: '25px 0',
        color: '#999'
    },
    dividerText: {
        padding: '0 10px',
        fontSize: '14px',
        width: '100%',
        textAlign: 'center'
    },
    googleButtonContainer: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
    }
};

export default Login