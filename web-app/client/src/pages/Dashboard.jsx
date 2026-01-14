import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import event1 from '../assets/event1.png';
import event2 from '../assets/event2.png';

function Dashboard() {
    const [stats, setStats] = useState({ sold: 0, limit: 50, remaining: 50 });
    const [formData, setFormData] = useState({
        name: '',
        age: 18,
        email: '',
        event: 'Concert',
        ticketType: 'Regular',
        quantity: 1
    });
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const user = JSON.parse(localStorage.getItem('user'));

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }
        fetchStats();
        // Pre-fill user data
        setFormData(prev => ({ ...prev, name: user.username, email: user.email }));
    }, [user, navigate]);

    const fetchStats = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/tickets/stats');
            setStats(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleBuy = async (e) => {
        e.preventDefault();
        setMessage('');
        setError('');

        try {
            const res = await axios.post('http://localhost:5000/api/tickets', formData);
            setMessage('Tickets purchased successfully!');
            fetchStats();

            // Auto download PDF if available
            if (res.data.lastTicketId) {
                window.open(`http://localhost:5000/api/tickets/${res.data.lastTicketId}/pdf`, '_blank');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Purchase failed');
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('user');
        navigate('/login');
    };

    return (
        <div className="app-container">
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
                <h2>Welcome, {user?.username}</h2>
                <button onClick={handleLogout} style={{ width: 'auto', background: '#ff4757' }}>Logout</button>
            </header>

            <div className="stats-container">
                <div className="stat-item">
                    <div className="stat-value">{stats.sold}</div>
                    <div className="stat-label">Sold</div>
                </div>
                <div className="stat-item">
                    <div className="stat-value">{stats.remaining}</div>
                    <div className="stat-label">Remaining</div>
                </div>
            </div>

            <div className="dashboard-grid">
                <div className="card">
                    <h3>Buy Tickets</h3>
                    {message && <p style={{ color: '#00d4ff' }}>{message}</p>}
                    {error && <p className="error">{error}</p>}

                    <form onSubmit={handleBuy}>
                        <label style={{ display: 'block', textAlign: 'left', marginBottom: '5px', color: 'var(--text-secondary)' }}>Full Name</label>
                        <input
                            value={formData.name}
                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                            required
                        />

                        <label style={{ display: 'block', textAlign: 'left', marginBottom: '5px', color: 'var(--text-secondary)' }}>Email</label>
                        <input
                            type="email"
                            value={formData.email}
                            onChange={e => setFormData({ ...formData, email: e.target.value })}
                            required
                        />

                        <div style={{ display: 'flex', gap: '20px' }}>
                            <div style={{ flex: 1 }}>
                                <label style={{ display: 'block', textAlign: 'left', marginBottom: '5px', color: 'var(--text-secondary)' }}>Age</label>
                                <input
                                    type="number"
                                    min="1" max="120"
                                    value={formData.age}
                                    onChange={e => setFormData({ ...formData, age: e.target.value })}
                                />
                            </div>
                            <div style={{ flex: 1 }}>
                                <label style={{ display: 'block', textAlign: 'left', marginBottom: '5px', color: 'var(--text-secondary)' }}>Quantity</label>
                                <input
                                    type="number"
                                    min="1" max="2"
                                    value={formData.quantity}
                                    onChange={e => setFormData({ ...formData, quantity: e.target.value })}
                                />
                            </div>
                        </div>

                        <label style={{ display: 'block', textAlign: 'left', marginBottom: '5px', color: 'var(--text-secondary)' }}>Event</label>
                        <select
                            value={formData.event}
                            onChange={e => setFormData({ ...formData, event: e.target.value })}
                        >
                            <option>Concert</option>
                            <option>Theater</option>
                            <option>Festival</option>
                        </select>

                        <label style={{ display: 'block', textAlign: 'left', marginBottom: '5px', color: 'var(--text-secondary)' }}>Ticket Type</label>
                        <select
                            value={formData.ticketType}
                            onChange={e => setFormData({ ...formData, ticketType: e.target.value })}
                        >
                            <option>Regular</option>
                            <option>VIP</option>
                        </select>

                        <button type="submit">Purchase Ticket</button>
                    </form>
                </div>

                <div>
                    <div className="image-gallery">
                        <img src={event1} alt="Event 1" className="gallery-img" />
                        <img src={event2} alt="Event 2" className="gallery-img" />
                    </div>
                    <div className="card" style={{ marginTop: '40px', background: 'rgba(0,0,0,0.2)' }}>
                        <h3>Upcoming Events</h3>
                        <p style={{ color: '#b3b3b3' }}>Join us for the most spectacular events of the year. Secure your spot now!</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;
