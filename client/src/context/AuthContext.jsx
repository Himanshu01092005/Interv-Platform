import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

// 1. Create the context
const AuthContext = createContext();

// 2. Custom hook — use this to access auth anywhere
export const useAuth = () => useContext(AuthContext);

// 3. Provider component — wraps the entire app
export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [loading, setLoading] = useState(true);
    const [aiEnabled, setAiEnabled] = useState(true);
    const [seniorAdviceEnabled, setSeniorAdviceEnabled] = useState(true);
    const [isLight, setIsLight] = useState(false);

    // Initialize Theme
    useEffect(() => {
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'light') {
            setIsLight(true);
            document.documentElement.classList.add('light');
        }
    }, []);

    // Load global settings
    useEffect(() => {
        const loadSettings = async () => {
            try {
                const res = await axios.get(`${import.meta.env.VITE_API_URL}/settings/public`);
                setAiEnabled(res.data.ai_enabled ?? true);
                setSeniorAdviceEnabled(res.data.senior_advice_enabled ?? true);
            } catch (err) {
                console.error('Failed to load settings in AuthContext:', err);
            }
        };
        loadSettings();
    }, []);

    const toggleTheme = () => {
        if (isLight) {
            document.documentElement.classList.remove('light');
            localStorage.setItem('theme', 'dark');
            setIsLight(false);
        } else {
            document.documentElement.classList.add('light');
            localStorage.setItem('theme', 'light');
            setIsLight(true);
        }
    };

    // On app load: if there's a token in localStorage, fetch the user
    useEffect(() => {
        const loadUser = async () => {
            if (token) {
                try {
                    const res = await axios.get(`${import.meta.env.VITE_API_URL}/auth/me`, {
                        headers: { Authorization: `Bearer ${token}` },
                    });
                    setUser(res.data);
                } catch (err) {
                    console.error('Token expired or invalid');
                    localStorage.removeItem('token');
                    setToken(null);
                    setUser(null);
                }
            }
            setLoading(false);
        };
        loadUser();
    }, [token]);

    // Login: save token + user
    const login = (newToken, userData) => {
        localStorage.setItem('token', newToken);
        setToken(newToken);
        setUser(userData);
    };

    // Logout: clear everything
    const logout = () => {
        localStorage.removeItem('token');
        setToken(null);
        setUser(null);
    };

    // Refresh user data from server (e.g. after payment)
    const refreshUser = async () => {
        if (token) {
            try {
                const res = await axios.get(`${import.meta.env.VITE_API_URL}/auth/me`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                setUser(res.data);
            } catch (err) {
                console.error('Failed to refresh user:', err);
            }
        }
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                isAuthenticated: !!user,
                loading,
                aiEnabled,
                seniorAdviceEnabled,
                isLight,
                toggleTheme,
                login,
                logout,
                refreshUser,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};
