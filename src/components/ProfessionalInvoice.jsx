import React from 'react';
import { Download, Printer } from 'lucide-react';
import './ProfessionalInvoice.css';

const ProfessionalInvoice = ({ data, onPrint, className = '' }) => {
  if (!data) return null;

  const {
    id,
    date,
    dueDate,
    paymentTerms,
    currency = '₹',
    clientName,
    clientCompany,
    billingAddress,
    clientEmail,
    items = [],
    subtotal,
    tax,
    discount,
    totalAmount,
    status,
    notes
  } = data;

  return (
    <div className={`invoice-container modern-invoice ${className}`}>
      <div className="invoice-header">
        <div className="company-branding">
          <div className="logo-placeholder">
            <div className="logo-icon">EM</div>
          </div>
          <div className="company-details">
            <h1 className="company-name">Event Management Co.</h1>
            <p className="company-address">123 Event Plaza, Suite 100</p>
            <p className="company-address">New Delhi, Delhi 110001</p>
            <p className="contact-details">Email: contact@eventmgmt.com | Phone: +91 9876543210</p>
            <p className="contact-details">Website: www.eventmgmt.com</p>
          </div>
        </div>
        <div className="invoice-title">
          <h2>INVOICE</h2>
          <div className={`status-tag ${status?.toLowerCase().replace(' ', '-')}`}>
            {status}
          </div>
        </div>
      </div>

      <div className="invoice-meta-info">
        <div className="meta-item">
          <span className="label">Invoice Number</span>
          <span className="value">{id}</span>
        </div>
        <div className="meta-item">
          <span className="label">Issue Date</span>
          <span className="value">{new Date(date).toLocaleDateString()}</span>
        </div>
        <div className="meta-item">
          <span className="label">Due Date</span>
          <span className="value">{dueDate ? new Date(dueDate).toLocaleDateString() : 'N/A'}</span>
        </div>
        <div className="meta-item">
          <span className="label">Payment Terms</span>
          <span className="value">{paymentTerms || 'Net 15'}</span>
        </div>
      </div>

      <div className="billing-info">
        <div className="billing-to">
          <h3>Bill To:</h3>
          <p className="client-name">{clientName}</p>
          {clientCompany && <p className="client-company">{clientCompany}</p>}
          {billingAddress && <p className="billing-address" style={{ whiteSpace: 'pre-line' }}>{billingAddress}</p>}
          {clientEmail && <p className="client-email">{clientEmail}</p>}
        </div>
      </div>

      <table className="items-table">
        <thead>
          <tr>
            <th>Description</th>
            <th className="text-center">Qty</th>
            <th className="text-right">Unit Price</th>
            <th className="text-right">Total</th>
          </tr>
        </thead>
        <tbody>
          {items.length > 0 ? (
            items.map((item, index) => (
              <tr key={index}>
                <td>
                  <div className="item-name">{item.name}</div>
                  {item.description && <div className="item-desc">{item.description}</div>}
                </td>
                <td className="text-center">{item.quantity}</td>
                <td className="text-right">{currency}{item.unitPrice}</td>
                <td className="text-right">{currency}{(item.quantity * item.unitPrice).toFixed(2)}</td>
              </tr>
            ))
          ) : (
            <>
              <tr>
                <td>Rental Cost</td>
                <td className="text-center">1</td>
                <td className="text-right">{currency}{data.rentalCost}</td>
                <td className="text-right">{currency}{data.rentalCost}</td>
              </tr>
              {data.damageCost > 0 && (
                <tr>
                  <td>Damage Fee</td>
                  <td className="text-center">1</td>
                  <td className="text-right">{currency}{data.damageCost}</td>
                  <td className="text-right">{currency}{data.damageCost}</td>
                </tr>
              )}
            </>
          )}
        </tbody>
      </table>

      <div className="invoice-summary-section">
        <div className="payment-instructions">
          <h3>Payment Information</h3>
          <div className="instruction-item">
            <span className="label">Bank Name:</span>
            <span className="value">HDFC Bank</span>
          </div>
          <div className="instruction-item">
            <span className="label">Account Name:</span>
            <span className="value">Event Management Co.</span>
          </div>
          <div className="instruction-item">
            <span className="label">Account Number:</span>
            <span className="value">50100456789012</span>
          </div>
          <div className="instruction-item">
            <span className="label">IFSC Code:</span>
            <span className="value">HDFC0001234</span>
          </div>
          <div className="late-fee-policy">
            <p><strong>Late Payment Policy:</strong> A 2% late fee applies to invoices paid 15 days past the due date.</p>
          </div>
        </div>

        <div className="totals-section">
          <div className="total-row">
            <span>Subtotal</span>
            <span>{currency}{subtotal || totalAmount}</span>
          </div>
          {tax > 0 && (
            <div className="total-row">
              <span>Tax (GST 18%)</span>
              <span>{currency}{tax}</span>
            </div>
          )}
          {discount > 0 && (
            <div className="total-row discount">
              <span>Discount</span>
              <span>-{currency}{discount}</span>
            </div>
          )}
          <div className="total-row grand-total">
            <span>Grand Total</span>
            <span>{currency}{totalAmount}</span>
          </div>
          
          <div className="qr-code-placeholder">
            <div className="qr-box">
              <div className="qr-inner">QR</div>
            </div>
            <p>Scan to Pay</p>
          </div>
        </div>
      </div>

      <div className="invoice-footer">
        <div className="footer-notes">
          <h3>Notes / Comments</h3>
          <p>{notes || 'Thank you for your business! We appreciate the opportunity to serve you.'}</p>
        </div>
        <div className="legal-info">
          <p>Registration No: ABCDE1234F | Tax ID: 987-654-321</p>
          <p className="disclaimer">Computer generated invoice. No signature required.</p>
        </div>
        <div className="signature-section">
          <div className="sig-line"></div>
          <p>Authorized Signature</p>
        </div>
      </div>
      
      <div className="no-print print-actions">
          <button className="secondary-btn" onClick={() => window.print()} style={{ marginRight: '10px' }}>
            <Download size={18} style={{ marginRight: '8px' }} />
            Download PDF
          </button>
          <button className="primary-btn" onClick={() => window.print()}>
            <Printer size={18} style={{ marginRight: '8px' }} />
            Print Invoice
          </button>
      </div>
    </div>
  );
};

export default ProfessionalInvoice;
