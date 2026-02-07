import React, { useState } from 'react';
import { useAppContext } from '../hooks/AppContext';
import { Receipt, Download, ExternalLink, Printer, Search, X, Plus, Trash2, Eye, Share2, Edit2, Mail, Send, FileText, Image, FileImage } from 'lucide-react';
import ProfessionalInvoice from '../components/ProfessionalInvoice';
import { generateInvoicePDF, sharePDF, downloadPDF, generateInvoiceCanvas, downloadImage, generateInvoiceJPG, downloadJPG } from '../utils/pdfGenerator';
import './Invoices.css';

const Invoices = () => {
    const { invoices, addInvoice, updateInvoice, deleteInvoice } = useAppContext();
    const [searchTerm, setSearchTerm] = useState('');
    const [modalMode, setModalMode] = useState(null); // 'create', 'view', 'edit', 'share'
    const [selectedInvoice, setSelectedInvoice] = useState(null);
    
    const [newInvoice, setNewInvoice] = useState({
        clientName: '',
        clientCompany: '',
        clientEmail: '',
        billingAddress: '',
        rentalCost: 0,
        damageCost: 0,
        dueDate: '',
        paymentTerms: 'Net 15',
        items: []
    });

    const filteredInvoices = invoices.filter(inv =>
        inv.clientName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inv.id?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleSubmit = (e) => {
        e.preventDefault();
        if (modalMode === 'edit') {
            updateInvoice(newInvoice);
        } else {
            addInvoice(newInvoice);
        }
        setModalMode(null);
        resetForm();
    };

    const resetForm = () => {
        setNewInvoice({ 
            clientName: '', 
            clientCompany: '',
            clientEmail: '',
            billingAddress: '',
            rentalCost: 0, 
            damageCost: 0,
            dueDate: '',
            paymentTerms: 'Net 15',
            items: []
        });
    }

    const handleViewInvoice = (inv) => {
        setSelectedInvoice(inv);
        setModalMode('view');
    };

    const handleEditInvoice = (inv) => {
        setNewInvoice(inv);
        setModalMode('edit');
    };

    const handleDeleteInvoice = (id) => {
        if (window.confirm('Are you sure you want to delete this invoice?')) {
            deleteInvoice(id);
        }
    };

    const handleShareInvoice = (inv) => {
        setSelectedInvoice(inv);
        setModalMode('share');
    }

    const handleAddItem = () => {
        setNewInvoice({
            ...newInvoice,
            items: [...newInvoice.items, { name: '', quantity: 1, unitPrice: 0 }]
        });
    };

    const handleUpdateItem = (index, field, value) => {
        const updatedItems = [...newInvoice.items];
        updatedItems[index][field] = value;
        setNewInvoice({ ...newInvoice, items: updatedItems });
    };

    const handleRemoveItem = (index) => {
        setNewInvoice({
            ...newInvoice,
            items: newInvoice.items.filter((_, i) => i !== index)
        });
    };

    const shareViaWhatsApp = async () => {
        if (!selectedInvoice) return;
        try {
            const pdf = await generateInvoicePDF('invoice-capture-target');
            const fileName = `Invoice_${selectedInvoice.id}.pdf`;
            const shared = await sharePDF(pdf, fileName, 'Invoice Sharing', `Here is the invoice ${selectedInvoice.id}.`);
            
            if (!shared) {
                // Fallback: Download and open WhatsApp Web
                downloadPDF(pdf, fileName);
                const text = `Here is the invoice ${selectedInvoice.id}. Please see the downloaded file.`;
                window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
            }
        } catch (error) {
            console.error(error);
            alert('Failed to generate or share PDF.');
        }
    };

    const shareViaEmail = async () => {
        if (!selectedInvoice) return;
         try {
            const pdf = await generateInvoicePDF('invoice-capture-target');
            const fileName = `Invoice_${selectedInvoice.id}.pdf`;
            const shared = await sharePDF(pdf, fileName, `Invoice ${selectedInvoice.id}`, `Please find attached invoice ${selectedInvoice.id}.`);
            
            if (!shared) {
                 // Fallback: Download and open Mailto
                downloadPDF(pdf, fileName);
                const subject = `Invoice ${selectedInvoice.id}`;
                const body = `Please find the invoice ${selectedInvoice.id} attached (downloaded to your device).`;
                window.open(`mailto:${selectedInvoice.clientEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
            }
        } catch (error) {
            console.error(error);
            alert('Failed to generate or share PDF.');
        }
    }

    const handleExportPDF = async () => {
        if (!selectedInvoice) return;
        try {
            const pdf = await generateInvoicePDF('invoice-capture-target');
            downloadPDF(pdf, `Invoice_${selectedInvoice.id}.pdf`);
        } catch (error) {
            console.error(error);
            alert('Failed to generate PDF.');
        }
    };

    const handleExportImage = async () => {
        if (!selectedInvoice) return;
        try {
            const canvas = await generateInvoiceCanvas('invoice-capture-target');
            downloadImage(canvas, `Invoice_${selectedInvoice.id}.png`);
        } catch (error) {
            console.error(error);
            alert('Failed to generate image.');
        }
    };

    const handleExportJPG = async () => {
        if (!selectedInvoice) return;
        try {
            const canvas = await generateInvoiceJPG('invoice-capture-target');
            downloadJPG(canvas, `Invoice_${selectedInvoice.id}.jpg`);
        } catch (error) {
            console.error(error);
            alert('Failed to generate JPG.');
        }
    };

    return (
        <div className="invoices-page">
            <div className="page-header">
                <div>
                    <h1>Invoices</h1>
                    <p>Financial records and generated billings</p>
                </div>
                <div className="header-actions-group" style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                    <div className="header-search">
                        <Search size={18} className="search-icon" />
                        <input
                            type="text"
                            placeholder="Search by client or invoice ID..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <button className="primary-btn" onClick={() => { resetForm(); setModalMode('create'); }}>
                        <Receipt size={20} />
                        Create Manual Invoice
                    </button>
                </div>
            </div>

            <div className="table-container glass">
                {filteredInvoices.length === 0 ? (
                    <div className="empty-table">
                        <Receipt size={48} />
                        <p>No invoices found matching your search.</p>
                    </div>
                ) : (
                    <table className="invoice-table">
                        <thead>
                            <tr>
                                <th>Invoice ID</th>
                                <th>Client Name</th>
                                <th>Date</th>
                                <th>Total Amount</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredInvoices.map((inv) => (
                                <tr key={inv.id}>
                                    <td><strong>{inv.id}</strong></td>
                                    <td>{inv.clientName}</td>
                                    <td>{new Date(inv.date).toLocaleDateString()}</td>
                                    <td><strong>₹{inv.totalAmount}</strong></td>
                                    <td><span className={`status-badge ${inv.status?.toLowerCase().replace(' ', '-')}`}>{inv.status}</span></td>
                                    <td>
                                        <div className="action-btns">
                                            <button className="icon-btn-small" title="View" onClick={() => handleViewInvoice(inv)}>
                                                <Eye size={16} />
                                            </button>
                                            <button className="icon-btn-small" title="Share" onClick={() => handleShareInvoice(inv)}>
                                                <Share2 size={16} />
                                            </button>
                                            <button className="icon-btn-small" title="Edit" onClick={() => handleEditInvoice(inv)}>
                                                <Edit2 size={16} />
                                            </button>
                                            <button className="icon-btn-small danger" title="Delete" onClick={() => handleDeleteInvoice(inv.id)}>
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {(modalMode === 'create' || modalMode === 'edit') && (
                <div className="modal-overlay">
                    <div className="modal-content glass large-modal">
                        <div className="modal-header">
                            <h2>{modalMode === 'edit' ? 'Edit Invoice' : 'Create Manual Invoice'}</h2>
                            <button className="close-btn" onClick={() => setModalMode(null)}><X size={20} /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="invoice-form">
                            <div className="form-section">
                                <h3>Client Information</h3>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Client Name</label>
                                        <input
                                            type="text"
                                            required
                                            value={newInvoice.clientName}
                                            onChange={(e) => setNewInvoice({ ...newInvoice, clientName: e.target.value })}
                                            placeholder="e.g. John Doe"
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Client Company (Optional)</label>
                                        <input
                                            type="text"
                                            value={newInvoice.clientCompany}
                                            onChange={(e) => setNewInvoice({ ...newInvoice, clientCompany: e.target.value })}
                                            placeholder="e.g. Acme Corp"
                                        />
                                    </div>
                                </div>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Client Email</label>
                                        <input
                                            type="email"
                                            value={newInvoice.clientEmail}
                                            onChange={(e) => setNewInvoice({ ...newInvoice, clientEmail: e.target.value })}
                                            placeholder="john@example.com"
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Billing Address</label>
                                        <textarea
                                            rows="2"
                                            value={newInvoice.billingAddress}
                                            onChange={(e) => setNewInvoice({ ...newInvoice, billingAddress: e.target.value })}
                                            placeholder="Full address..."
                                        ></textarea>
                                    </div>
                                </div>
                            </div>

                            <div className="form-section">
                                <h3>Invoice Details</h3>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Due Date</label>
                                        <input
                                            type="date"
                                            value={newInvoice.dueDate ? newInvoice.dueDate.split('T')[0] : ''}
                                            onChange={(e) => setNewInvoice({ ...newInvoice, dueDate: e.target.value })}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Payment Terms</label>
                                        <select
                                            value={newInvoice.paymentTerms}
                                            onChange={(e) => setNewInvoice({ ...newInvoice, paymentTerms: e.target.value })}
                                        >
                                            <option value="Due on Receipt">Due on Receipt</option>
                                            <option value="Net 15">Net 15</option>
                                            <option value="Net 30">Net 30</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            <div className="form-section">
                                <div className="section-header">
                                    <h3>Line Items</h3>
                                    <button type="button" className="text-btn" onClick={handleAddItem}>
                                        <Plus size={16} /> Add Item
                                    </button>
                                </div>
                                {newInvoice.items?.map((item, index) => (
                                    <div key={index} className="form-row item-row">
                                        <div className="form-group flex-2">
                                            <input
                                                placeholder="Description"
                                                value={item.name}
                                                onChange={(e) => handleUpdateItem(index, 'name', e.target.value)}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <input
                                                type="number"
                                                placeholder="Qty"
                                                value={item.quantity}
                                                onChange={(e) => handleUpdateItem(index, 'quantity', parseInt(e.target.value))}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <input
                                                type="number"
                                                placeholder="Price"
                                                value={item.unitPrice}
                                                onChange={(e) => handleUpdateItem(index, 'unitPrice', parseInt(e.target.value))}
                                            />
                                        </div>
                                        <button type="button" className="icon-btn-danger" onClick={() => handleRemoveItem(index)}>
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                ))}
                                
                                {(!newInvoice.items || newInvoice.items.length === 0) && (
                                    <div className="form-row">
                                        <div className="form-group">
                                            <label>Base Rental Cost (₹)</label>
                                            <input
                                                type="number"
                                                value={newInvoice.rentalCost}
                                                onChange={(e) => setNewInvoice({ ...newInvoice, rentalCost: parseInt(e.target.value) || 0 })}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label>Damage Fee (₹)</label>
                                            <input
                                                type="number"
                                                value={newInvoice.damageCost}
                                                onChange={(e) => setNewInvoice({ ...newInvoice, damageCost: parseInt(e.target.value) || 0 })}
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="modal-actions">
                                <button type="button" className="secondary-btn" onClick={() => setModalMode(null)}>Cancel</button>
                                <button type="submit" className="primary-btn">{modalMode === 'edit' ? 'Update Invoice' : 'Create Invoice'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {modalMode === 'view' && selectedInvoice && (
                <div className="modal-overlay">
                    <div className="modal-content invoice-preview-modal">
                        <div className="preview-header no-print">
                            <button className="close-btn circle" onClick={() => setModalMode(null)}><X size={20} /></button>
                        </div>
                        <div className="preview-scale-wrapper">
                            <ProfessionalInvoice data={selectedInvoice} className="preview-mode" />
                        </div>
                    </div>
                </div>
            )}

            {modalMode === 'share' && (
                <div className="modal-overlay">
                    <div className="modal-content glass small-modal share-modal">
                        <div className="modal-header">
                            <h2>Share Invoice</h2>
                            <button className="close-btn" onClick={() => setModalMode(null)}><X size={20} /></button>
                        </div>
                        <div className="share-options">
                            <button className="share-btn whatsapp" onClick={shareViaWhatsApp}>
                                <div className="icon-wrapper"><Send size={24} /></div>
                                <span>WhatsApp PDF</span>
                            </button>
                            <button className="share-btn email" onClick={shareViaEmail}>
                                <div className="icon-wrapper"><Mail size={24} /></div>
                                <span>Email PDF</span>
                            </button>
                            <button className="share-btn export" onClick={handleExportPDF}>
                                <div className="icon-wrapper"><FileText size={24} /></div>
                                <span>Export PDF</span>
                            </button>
                            <button className="share-btn image" onClick={handleExportImage}>
                                <div className="icon-wrapper"><Image size={24} /></div>
                                <span>Export PNG</span>
                            </button>
                            <button className="share-btn jpg" onClick={handleExportJPG}>
                                <div className="icon-wrapper"><FileImage size={24} /></div>
                                <span>Export JPG</span>
                            </button>
                        </div>
                        <div className="modal-actions" style={{ marginTop: '20px' }}>
                            <button className="secondary-btn" style={{ width: '100%' }} onClick={() => setModalMode(null)}>Close</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Hidden invoice for PDF capture */}
            <div style={{ position: 'absolute', left: '-9999px', top: 0, width: '210mm', background: 'white' }}>
                <div id="invoice-capture-target">
                    {selectedInvoice && <ProfessionalInvoice data={selectedInvoice} />}
                </div>
            </div>
        </div>
    );
};

export default Invoices;
