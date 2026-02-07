import React, { useState, useRef, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import { Menu, Search, Bell, X } from 'lucide-react';
import { useAppContext } from '../hooks/AppContext';
import './Layout.css';

const Layout = () => {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [showNotifications, setShowNotifications] = useState(false);
    const { notifications, markNotificationAsRead, clearNotifications } = useAppContext();
    const dropdownRef = useRef(null);

    const unreadCount = notifications.filter(n => !n.read).length;

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setShowNotifications(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleNotifClick = (id) => {
        markNotificationAsRead(id);
    };

    return (
        <div className="layout">
            <Sidebar isOpen={sidebarOpen} toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

            <div className="main-content">
                <header className="main-header glass">
                    <button className="menu-toggle" onClick={() => setSidebarOpen(true)}>
                        <Menu size={24} />
                    </button>

                    <div className="header-search">
                        <Search size={18} className="search-icon" />
                        <input type="text" placeholder="Search events, inventory..." />
                    </div>

                    <div className="header-actions">
                        <div className="notifications-wrapper" ref={dropdownRef}>
                            <button className="icon-btn" onClick={() => setShowNotifications(!showNotifications)}>
                                <Bell size={20} />
                                {unreadCount > 0 && <span className="badge"></span>}
                            </button>

                            {showNotifications && (
                                <div className="notifications-dropdown glass">
                                    <div className="notif-header">
                                        <h3>Notifications</h3>
                                        {notifications.length > 0 && (
                                            <button className="clear-btn" onClick={clearNotifications}>Clear All</button>
                                        )}
                                    </div>
                                    <div className="notif-list">
                                        {notifications.length === 0 ? (
                                            <div className="empty-notif">
                                                No new notifications
                                            </div>
                                        ) : (
                                            notifications.map(notif => (
                                                <div 
                                                    key={notif.id} 
                                                    className={`notif-item ${!notif.read ? 'unread' : ''}`}
                                                    onClick={() => handleNotifClick(notif.id)}
                                                >
                                                    <div className="notif-item-header">
                                                        <span className="notif-title">{notif.title}</span>
                                                        <span className="notif-time">
                                                            {new Date(notif.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                        </span>
                                                    </div>
                                                    <p className="notif-message">{notif.message}</p>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                <main className="content-area">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default Layout;
