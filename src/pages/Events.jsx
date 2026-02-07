import React, { useState } from 'react';
import { useAppContext } from '../hooks/AppContext';
import { Plus, Calendar, User, Package, ChevronRight, CircleCheck, CircleAlert, RefreshCcw } from 'lucide-react';
import './Events.css';

const Events = () => {
    const { events, inventory, createEvent, returnMaterials } = useAppContext();
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
    const [selectedEvent, setSelectedEvent] = useState(null);

    // New Event State
    const [newEvent, setNewEvent] = useState({ clientName: '', eventDate: '', endDate: '', items: [] });
    const [allocation, setAllocation] = useState({}); // { itemId: quantity }

    // Return State
    const [returnDetails, setReturnDetails] = useState({}); // { itemId: { returned: X, damaged: Y } }

    const handleCreateEvent = (e) => {
        e.preventDefault();
        const allocatedItems = Object.entries(allocation)
            .filter(([_, qty]) => qty > 0)
            .map(([id, qty]) => {
                const item = inventory.find(i => i.id === parseInt(id));
                return { ...item, quantity: parseInt(qty) };
            });

        createEvent({ ...newEvent, items: allocatedItems });
        setIsAddModalOpen(false);
        setNewEvent({ clientName: '', eventDate: '', endDate: '', items: [] });
        setAllocation({});
    };

    const handleOpenReturn = (event) => {
        setSelectedEvent(event);
        const initialReturn = {};
        event.items.forEach(item => {
            initialReturn[item.id] = { returned: item.quantity, damaged: 0 };
        });
        setReturnDetails(initialReturn);
        setIsReturnModalOpen(true);
    };

    const handleReturnSubmit = (e) => {
        e.preventDefault();
        const processedReturns = Object.entries(returnDetails).map(([id, details]) => ({
            id: parseInt(id),
            returnedQuantity: parseInt(details.returned),
            damagedQuantity: parseInt(details.damaged)
        }));

        returnMaterials(selectedEvent.id, processedReturns);
        setIsReturnModalOpen(false);
    };

    return (
        <div className="events-page">
            <div className="page-header">
                <div>
                    <h1>Events & Functions</h1>
                    <p>Manage bookings and material tracking</p>
                </div>
                <button className="primary-btn" onClick={() => setIsAddModalOpen(true)}>
                    <Plus size={20} />
                    Plan New Event
                </button>
            </div>

            <div className="events-grid">
                {events.length === 0 ? (
                    <div className="empty-state glass">
                        <Calendar size={48} />
                        <h3>No events planned yet</h3>
                        <p>Start by creating your first function booking.</p>
                    </div>
                ) : (
                    events.map(event => (
                        <div key={event.id} className="event-card glass">
                            <div className="event-card-header">
                                <span className={`status-pill ${event.status.toLowerCase().replace(' ', '-')}`}>
                                    {event.status}
                                </span>
                                <span className="event-date">
                                    {new Date(event.eventDate).toLocaleDateString()}
                                    {event.endDate && ` - ${new Date(event.endDate).toLocaleDateString()}`}
                                </span>
                            </div>
                            <div className="event-card-body">
                                <h3>{event.clientName}</h3>
                                <div className="event-meta">
                                    <Package size={14} />
                                    <span>{event.items.length} items allocated</span>
                                </div>
                            </div>
                            <div className="event-card-footer">
                                {event.status === 'Active' ? (
                                    <button className="action-link" onClick={() => handleOpenReturn(event)}>
                                        Process Material Return <ChevronRight size={16} />
                                    </button>
                                ) : (
                                    <div className="success-msg">
                                        <CircleCheck size={16} />
                                        <span>Materials Returned & Invoice Generated</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Add Event Modal */}
            {isAddModalOpen && (
                <div className="modal-overlay">
                    <div className="modal-content glass wide">
                        <h2>New Event Booking</h2>
                        <form onSubmit={handleCreateEvent}>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Client Name</label>
                                    <input
                                        type="text" required
                                        value={newEvent.clientName}
                                        onChange={e => setNewEvent({ ...newEvent, clientName: e.target.value })}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Event Date</label>
                                    <input
                                        type="date" required
                                        value={newEvent.eventDate}
                                        onChange={e => setNewEvent({ ...newEvent, eventDate: e.target.value })}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Event End Date (Optional)</label>
                                    <input
                                        type="date"
                                        value={newEvent.endDate}
                                        onChange={e => setNewEvent({ ...newEvent, endDate: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="allocation-section">
                                <h3>Select & Allot Inventory</h3>
                                <div className="allocation-list">
                                    {inventory.map(item => (
                                        <div key={item.id} className="allocation-item">
                                            <div className="item-info">
                                                <span className="item-name">{item.name}</span>
                                                <span className="item-stock">Available: {item.availableStock}</span>
                                            </div>
                                            <input
                                                type="number"
                                                min="0"
                                                max={item.availableStock}
                                                placeholder="Qty"
                                                value={allocation[item.id] || ''}
                                                onChange={e => setAllocation({ ...allocation, [item.id]: e.target.value })}
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="modal-actions">
                                <button type="button" className="secondary-btn" onClick={() => setIsAddModalOpen(false)}>Cancel</button>
                                <button type="submit" className="primary-btn">Confirm Booking</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Return Modal */}
            {isReturnModalOpen && (
                <div className="modal-overlay">
                    <div className="modal-content glass">
                        <h2>Material Return Process</h2>
                        <p className="modal-sub">Check items for damage. Damages will be auto-calculated in the final invoice.</p>
                        <form onSubmit={handleReturnSubmit}>
                            <div className="return-list">
                                {selectedEvent?.items.map(item => (
                                    <div key={item.id} className="return-item">
                                        <div className="return-item-header">
                                            <strong>{item.name}</strong>
                                            <span>Out: {item.quantity}</span>
                                        </div>
                                        <div className="return-inputs">
                                            <div className="form-group">
                                                <label>Returned OK</label>
                                                <input
                                                    type="number" max={item.quantity} required
                                                    value={returnDetails[item.id]?.returned || ''}
                                                    onChange={e => setReturnDetails({
                                                        ...returnDetails,
                                                        [item.id]: { ...returnDetails[item.id], returned: e.target.value }
                                                    })}
                                                />
                                            </div>
                                            <div className="form-group">
                                                <label>Damaged/Lost</label>
                                                <input
                                                    type="number" max={item.quantity} required
                                                    value={returnDetails[item.id]?.damaged || ''}
                                                    onChange={e => setReturnDetails({
                                                        ...returnDetails,
                                                        [item.id]: { ...returnDetails[item.id], damaged: e.target.value }
                                                    })}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="modal-actions">
                                <button type="button" className="secondary-btn" onClick={() => setIsReturnModalOpen(false)}>Cancel</button>
                                <button type="submit" className="primary-btn bg-success">Complete & Generate Invoice</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Events;
