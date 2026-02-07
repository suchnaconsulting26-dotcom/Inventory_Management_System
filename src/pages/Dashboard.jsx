import React from 'react';
import { useAppContext } from '../hooks/AppContext';
import { Box, Calendar, Receipt, TrendingUp, TriangleAlert } from 'lucide-react';
import './Dashboard.css';

const Dashboard = () => {
    const { inventory, events, invoices } = useAppContext();

    const activeEvents = events.filter(e => e.status === 'Active');
    const totalRevenue = invoices.reduce((sum, inv) => sum + inv.totalAmount, 0);
    const lowStockItems = inventory.filter(item => item.availableStock < 5);

    const stats = [
        { title: 'Total Revenue', value: `₹${totalRevenue.toLocaleString()}`, icon: <TrendingUp />, color: 'green' },
        { title: 'Active Events', value: activeEvents.length, icon: <Calendar />, color: 'blue' },
        { title: 'Inventory Items', value: inventory.length, icon: <Box />, color: 'purple' },
        { title: 'Invoices Issued', value: invoices.length, icon: <Receipt />, color: 'orange' },
    ];

    return (
        <div className="dashboard-page">
            <div className="page-header">
                <h1>Overview</h1>
                <p>Your event management business at a glance</p>
            </div>

            <div className="stats-grid">
                {stats.map((stat, idx) => (
                    <div key={idx} className="stat-card glass">
                        <div className={`stat-icon ${stat.color}`}>{stat.icon}</div>
                        <div className="stat-info">
                            <h3>{stat.value}</h3>
                            <p>{stat.title}</p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="dashboard-content">
                <div className="dashboard-main">
                    <section className="dashboard-section glass">
                        <div className="section-header">
                            <h2>Active Functions</h2>
                            <button className="text-btn">View All</button>
                        </div>
                        <div className="activity-list">
                            {activeEvents.length === 0 ? (
                                <p className="empty-msg">No active functions currently.</p>
                            ) : (
                                activeEvents.map(event => (
                                    <div key={event.id} className="activity-item">
                                        <div className="activity-info">
                                            <strong>{event.clientName}</strong>
                                            <span>{new Date(event.eventDate).toLocaleDateString()}</span>
                                        </div>
                                        <span className="badge-active">In Progress</span>
                                    </div>
                                ))
                            )}
                        </div>
                    </section>
                </div>

                <div className="dashboard-sidebar">
                    <section className="dashboard-section glass">
                        <div className="section-header">
                            <h2><TriangleAlert size={18} /> Low Stock Alerts</h2>
                        </div>
                        <div className="alert-list">
                            {lowStockItems.length === 0 ? (
                                <p className="empty-msg">All items well stocked.</p>
                            ) : (
                                lowStockItems.map(item => (
                                    <div key={item.id} className="alert-item">
                                        <span>{item.name}</span>
                                        <strong className="text-error">{item.availableStock} left</strong>
                                    </div>
                                ))
                            )}
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
