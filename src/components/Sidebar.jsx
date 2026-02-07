import { useNavigate, NavLink } from 'react-router-dom';
import { useAuth } from '../hooks/AuthContext';
import { LayoutDashboard, Box, Calendar, Receipt, LogOut, Menu, X } from 'lucide-react';
import './Sidebar.css';

const Sidebar = ({ isOpen, toggleSidebar }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const navItems = [
        { title: 'Dashboard', path: '/', icon: <LayoutDashboard size={20} /> },
        { title: 'Inventory', path: '/inventory', icon: <Box size={20} /> },
        { title: 'Events', path: '/events', icon: <Calendar size={20} /> },
        { title: 'Invoices', path: '/invoices', icon: <Receipt size={20} /> },
    ];

    return (
        <>
            <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
                <div className="sidebar-header">
                    <div className="logo">
                        <Calendar className="logo-icon" />
                        <span>EventMaster</span>
                    </div>
                    <button className="close-btn" onClick={toggleSidebar}>
                        <X size={24} />
                    </button>
                </div>
                <nav className="sidebar-nav">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                            onClick={() => window.innerWidth < 768 && toggleSidebar()}
                        >
                            {item.icon}
                            <span>{item.title}</span>
                        </NavLink>
                    ))}
                </nav>
                <div className="sidebar-footer">
                    <div className="user-profile">
                        <div className="avatar">{user?.username?.[0]?.toUpperCase() || 'A'}</div>
                        <div className="user-info">
                            <p className="name">{user?.username || 'Admin Manager'}</p>
                            <button onClick={handleLogout} className="logout-btn">
                                <LogOut size={14} />
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            </aside>
            {isOpen && <div className="sidebar-overlay" onClick={toggleSidebar}></div>}
        </>
    );
};

export default Sidebar;
