import React, { useState } from 'react';
import { useAppContext } from '../hooks/AppContext';
import { Plus, Search, Filter, Edit2, Trash2, Package } from 'lucide-react';
import './Inventory.css';

const Inventory = () => {
    const { inventory, addInventoryItem, updateInventoryItem, deleteInventoryItem } = useAppContext();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [newItem, setNewItem] = useState({ name: '', category: 'Furniture', totalStock: 0, unitPrice: 0, condition: 'Good' });

    const handleEdit = (item) => {
        setEditingItem(item);
        setNewItem({ ...item });
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingItem(null);
        setNewItem({ name: '', category: 'Furniture', totalStock: 0, unitPrice: 0, condition: 'Good' });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editingItem) {
            updateInventoryItem({ ...newItem, availableStock: newItem.totalStock - (editingItem.totalStock - editingItem.availableStock) });
        } else {
            addInventoryItem(newItem);
        }
        handleCloseModal();
    };

    return (
        <div className="inventory-page">
            <div className="page-header">
                <div>
                    <h1>Inventory Management</h1>
                    <p>Track and manage your event supplies</p>
                </div>
                <button className="primary-btn" onClick={() => setIsModalOpen(true)}>
                    <Plus size={20} />
                    Add Item
                </button>
            </div>

            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon purple"><Package /></div>
                    <div className="stat-info">
                        <h3>{inventory.length}</h3>
                        <p>Total Items</p>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon blue"><Package /></div>
                    <div className="stat-info">
                        <h3>{inventory.reduce((acc, item) => acc + item.totalStock, 0)}</h3>
                        <p>Stock Count</p>
                    </div>
                </div>
            </div>

            <div className="table-container glass">
                <table className="inventory-table">
                    <thead>
                        <tr>
                            <th>Item Name</th>
                            <th>Category</th>
                            <th>Total Stock</th>
                            <th>Available</th>
                            <th>Price (Rent)</th>
                            <th>Condition</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {inventory.map((item) => (
                            <tr key={item.id}>
                                <td>
                                    <div className="item-name-cell">
                                        <div className="item-icon-small"><Package size={16} /></div>
                                        {item.name}
                                    </div>
                                </td>
                                <td><span className="badge-category">{item.category}</span></td>
                                <td>{item.totalStock}</td>
                                <td>
                                    <span className={`stock-status ${item.availableStock < 5 ? 'low' : ''}`}>
                                        {item.availableStock}
                                    </span>
                                </td>
                                <td>₹{item.unitPrice}</td>
                                <td>{item.condition}</td>
                                <td>
                                    <div className="action-btns">
                                        <button className="icon-btn-small" onClick={() => handleEdit(item)}><Edit2 size={16} /></button>
                                        <button className="icon-btn-small delete" onClick={() => deleteInventoryItem(item.id)}><Trash2 size={16} /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {isModalOpen && (
                <div className="modal-overlay">
                    <div className="modal-content glass">
                        <h2>{editingItem ? 'Edit Inventory Item' : 'Add New Inventory Item'}</h2>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Item Name</label>
                                <input
                                    type="text"
                                    required
                                    value={newItem.name}
                                    onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                                    placeholder="e.g. Wedding Chairs"
                                />
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Category</label>
                                    <select
                                        value={newItem.category}
                                        onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                                    >
                                        <option>Furniture</option>
                                        <option>Electronics</option>
                                        <option>Decor</option>
                                        <option>Catering</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Initial Stock</label>
                                    <input
                                        type="number"
                                        required
                                        value={newItem.totalStock}
                                        onChange={(e) => setNewItem({ ...newItem, totalStock: parseInt(e.target.value) })}
                                    />
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Rental Price (₹)</label>
                                    <input
                                        type="number"
                                        required
                                        value={newItem.unitPrice}
                                        onChange={(e) => setNewItem({ ...newItem, unitPrice: parseInt(e.target.value) })}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Condition</label>
                                    <select
                                        value={newItem.condition}
                                        onChange={(e) => setNewItem({ ...newItem, condition: e.target.value })}
                                    >
                                        <option>Excellent</option>
                                        <option>Good</option>
                                        <option>Fair</option>
                                    </select>
                                </div>
                            </div>
                            <div className="modal-actions">
                                <button type="button" className="secondary-btn" onClick={handleCloseModal}>Cancel</button>
                                <button type="submit" className="primary-btn">
                                    {editingItem ? 'Update Item' : 'Save Item'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Inventory;
