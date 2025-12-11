import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function Dashboard() {
    const navigate = useNavigate();
    const [profileData, setProfileData] = useState([]);
    const [creditCardData, setCreditCardData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [profilePage, setProfilePage] = useState(1);
    const [profileSearch, setProfileSearch] = useState('');
    const itemsPerPage = 10;

    const [cardPage, setCardPage] = useState(1);
    const [cardSearch, setCardSearch] = useState('');

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/');
            return;
        }

        fetchData();
    }, [navigate]);

    const fetchData = async () => {
        setLoading(true);
        setError('');

        try {
            const profileResponse = await axios.post(
                'https://7q3k6vhat1.execute-api.ap-south-1.amazonaws.com/dev/profile',
                {
                    count: 150,
                    country_code: "en_IN",
                    aadhar: true,
                    dl: true,
                    credit: true,
                    debit: true,
                    pan: true,
                    passport: true,
                    ssn: false
                }
            );

            const creditCardResponse = await axios.post(
                'https://7q3k6vhat1.execute-api.ap-south-1.amazonaws.com/dev/card/credit',
                {
                    count: 250,
                    country_code: "en_IN"
                }
            );

            const profiles = Array.isArray(profileResponse.data)
                ? profileResponse.data
                : (profileResponse.data?.data || profileResponse.data?.profiles || []);

            const cards = Array.isArray(creditCardResponse.data)
                ? creditCardResponse.data
                : (creditCardResponse.data?.data || creditCardResponse.data?.cards || []);

            console.log('Profile data:', profiles);
            console.log('Credit card data:', cards);

            setProfileData(profileResponse.data?.data);
            setCreditCardData(creditCardResponse.data?.data);
        } catch (err) {
            console.error('Error fetching data:', err);
            setError('Failed to fetch data from APIs');
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/');
    };

    const filteredProfiles = Array.isArray(profileData) ? profileData.filter(item => {
        if (!profileSearch) return true;
        const searchLower = profileSearch.toLowerCase();
        return Object.values(item).some(val =>
            String(val).toLowerCase().includes(searchLower)
        );
    }) : [];

    const profileStartIndex = (profilePage - 1) * itemsPerPage;
    const paginatedProfiles = filteredProfiles.slice(profileStartIndex, profileStartIndex + itemsPerPage);
    const totalProfilePages = Math.ceil(filteredProfiles.length / itemsPerPage);

    const filteredCards = Array.isArray(creditCardData) ? creditCardData.filter(item => {
        if (!cardSearch) return true;
        const searchLower = cardSearch.toLowerCase();
        return Object.values(item).some(val =>
            String(val).toLowerCase().includes(searchLower)
        );
    }) : [];

    const cardStartIndex = (cardPage - 1) * itemsPerPage;
    const paginatedCards = filteredCards.slice(cardStartIndex, cardStartIndex + itemsPerPage);
    const totalCardPages = Math.ceil(filteredCards.length / itemsPerPage);

    if (loading) {
        return (
            <div style={styles.container}>
                <div style={styles.loadingContainer}>
                    <h2>Loading dashboard data...</h2>
                </div>
            </div>
        );
    }

    return (
        <div style={styles.container}>
            <div style={styles.dashboard}>
                <div style={styles.header}>
                    <h1 style={styles.title}>Dashboard</h1>
                    <button onClick={handleLogout} style={styles.logoutButton}>
                        Logout
                    </button>
                </div>

                {error && (
                    <div style={styles.errorBox}>
                        {error}
                    </div>
                )}

                <div style={styles.section}>
                    <h2 style={styles.sectionTitle}>Profile Data ({Array.isArray(profileData) ? profileData.length : 0} records)</h2>

                    <input
                        type="text"
                        placeholder="Search profiles..."
                        value={profileSearch}
                        onChange={(e) => {
                            setProfileSearch(e.target.value);
                            setProfilePage(1);
                        }}
                        style={styles.searchInput}
                    />

                    <div style={styles.tableContainer}>
                        <table style={styles.table}>
                            <thead>
                                <tr>
                                    {paginatedProfiles[0] && Object.keys(paginatedProfiles[0]).map(key => (
                                        <th key={key} style={styles.th}>{key}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {paginatedProfiles.map((item, index) => (
                                    <tr key={index} style={index % 2 === 0 ? styles.evenRow : styles.oddRow}>
                                        {Object.values(item).map((val, i) => (
                                            <td key={i} style={styles.td}>
                                                {typeof val === 'object' ? JSON.stringify(val) : String(val)}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination for profiles */}
                    <div style={styles.pagination}>
                        <button
                            onClick={() => setProfilePage(prev => Math.max(1, prev - 1))}
                            disabled={profilePage === 1}
                            style={{ ...styles.pageButton, ...(profilePage === 1 ? styles.disabledButton : {}) }}
                        >
                            Previous
                        </button>
                        <span style={styles.pageInfo}>
                            Page {profilePage} of {totalProfilePages}
                        </span>
                        <button
                            onClick={() => setProfilePage(prev => Math.min(totalProfilePages, prev + 1))}
                            disabled={profilePage === totalProfilePages}
                            style={{ ...styles.pageButton, ...(profilePage === totalProfilePages ? styles.disabledButton : {}) }}
                        >
                            Next
                        </button>
                    </div>
                </div>

                <div style={styles.section}>
                    <h2 style={styles.sectionTitle}>Credit Card Data ({Array.isArray(creditCardData) ? creditCardData.length : 0} records)</h2>

                    <input
                        type="text"
                        placeholder="Search credit cards..."
                        value={cardSearch}
                        onChange={(e) => {
                            setCardSearch(e.target.value);
                            setCardPage(1);
                        }}
                        style={styles.searchInput}
                    />

                    <div style={styles.tableContainer}>
                        <table style={styles.table}>
                            <thead>
                                <tr>
                                    {paginatedCards[0] && Object.keys(paginatedCards[0]).map(key => (
                                        <th key={key} style={styles.th}>{key}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {paginatedCards.map((item, index) => (
                                    <tr key={index} style={index % 2 === 0 ? styles.evenRow : styles.oddRow}>
                                        {Object.values(item).map((val, i) => (
                                            <td key={i} style={styles.td}>
                                                {typeof val === 'object' ? JSON.stringify(val) : String(val)}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination for credit cards */}
                    <div style={styles.pagination}>
                        <button
                            onClick={() => setCardPage(prev => Math.max(1, prev - 1))}
                            disabled={cardPage === 1}
                            style={{ ...styles.pageButton, ...(cardPage === 1 ? styles.disabledButton : {}) }}
                        >
                            Previous
                        </button>
                        <span style={styles.pageInfo}>
                            Page {cardPage} of {totalCardPages}
                        </span>
                        <button
                            onClick={() => setCardPage(prev => Math.min(totalCardPages, prev + 1))}
                            disabled={cardPage === totalCardPages}
                            style={{ ...styles.pageButton, ...(cardPage === totalCardPages ? styles.disabledButton : {}) }}
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

const styles = {
    container: {
        minHeight: '100vh',
        backgroundColor: '#f5f5f5',
        padding: '20px',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
    },
    loadingContainer: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh'
    },
    dashboard: {
        maxWidth: '1400px',
        margin: '0 auto',
        backgroundColor: 'white',
        borderRadius: '12px',
        boxShadow: '0 2px 20px rgba(0, 0, 0, 0.1)',
        overflow: 'hidden'
    },
    header: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '30px 40px',
        backgroundColor: '#007bff',
        color: 'white'
    },
    title: {
        margin: 0,
        fontSize: '28px',
        fontWeight: '600'
    },
    logoutButton: {
        padding: '10px 20px',
        backgroundColor: 'white',
        color: '#007bff',
        border: 'none',
        borderRadius: '6px',
        fontSize: '14px',
        fontWeight: '600',
        cursor: 'pointer',
        transition: 'transform 0.2s'
    },
    errorBox: {
        padding: '12px',
        margin: '20px 40px',
        backgroundColor: '#fee',
        color: '#c33',
        border: '1px solid #fcc',
        borderRadius: '4px',
        fontSize: '14px',
        textAlign: 'center'
    },
    section: {
        padding: '30px 40px',
        borderBottom: '1px solid #eee'
    },
    sectionTitle: {
        margin: '0 0 20px 0',
        fontSize: '22px',
        color: '#333',
        fontWeight: '600'
    },
    searchInput: {
        width: '100%',
        padding: '12px',
        marginBottom: '20px',
        border: '1px solid #ddd',
        borderRadius: '6px',
        fontSize: '14px',
        boxSizing: 'border-box'
    },
    tableContainer: {
        overflowX: 'auto',
        marginBottom: '20px'
    },
    table: {
        width: '100%',
        borderCollapse: 'collapse',
        fontSize: '14px'
    },
    th: {
        backgroundColor: '#f8f9fa',
        padding: '12px',
        textAlign: 'left',
        fontWeight: '600',
        color: '#333',
        borderBottom: '2px solid #dee2e6',
        position: 'sticky',
        top: 0
    },
    td: {
        padding: '12px',
        borderBottom: '1px solid #dee2e6',
        color: '#555'
    },
    evenRow: {
        backgroundColor: 'white'
    },
    oddRow: {
        backgroundColor: '#f9f9f9'
    },
    pagination: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: '20px',
        marginTop: '20px'
    },
    pageButton: {
        padding: '8px 16px',
        backgroundColor: '#007bff',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        fontSize: '14px',
        cursor: 'pointer',
        transition: 'background-color 0.2s'
    },
    disabledButton: {
        backgroundColor: '#ccc',
        cursor: 'not-allowed'
    },
    pageInfo: {
        fontSize: '14px',
        color: '#555'
    }
};

export default Dashboard;

