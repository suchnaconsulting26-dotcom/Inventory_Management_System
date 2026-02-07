import { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [inventory, setInventory] = useState(() => {
    const saved = localStorage.getItem('inventory');
    return saved ? JSON.parse(saved) : [
      { id: 1, name: 'Chairs (Plastic)', category: 'Furniture', totalStock: 200, availableStock: 200, unitPrice: 10, condition: 'Good' },
      { id: 2, name: 'Tables (Round)', category: 'Furniture', totalStock: 40, availableStock: 40, unitPrice: 50, condition: 'Good' },
      { id: 3, name: 'Sound System (JBL)', category: 'Electronics', totalStock: 5, availableStock: 5, unitPrice: 1500, condition: 'Excellent' },
    ];
  });

  const [events, setEvents] = useState(() => {
    const saved = localStorage.getItem('events');
    return saved ? JSON.parse(saved) : [];
  });

  const [invoices, setInvoices] = useState(() => {
    const saved = localStorage.getItem('invoices');
    return saved ? JSON.parse(saved) : [];
  });

  const [notifications, setNotifications] = useState(() => {
    const saved = localStorage.getItem('notifications');
    return saved ? JSON.parse(saved) : [
      { id: 1, title: 'Welcome to EventMaster!', message: 'Explore your dashboard to see your event summaries.', type: 'info', read: false, time: new Date().toISOString() },
      { id: 2, title: 'Stock Low Notice', message: 'Sound System (JBL) stock is running low.', type: 'warning', read: false, time: new Date().toISOString() }
    ];
  });

  useEffect(() => {
    localStorage.setItem('inventory', JSON.stringify(inventory));
  }, [inventory]);

  useEffect(() => {
    localStorage.setItem('events', JSON.stringify(events));
  }, [events]);

  useEffect(() => {
    localStorage.setItem('invoices', JSON.stringify(invoices));
  }, [invoices]);

  useEffect(() => {
    localStorage.setItem('notifications', JSON.stringify(notifications));
  }, [notifications]);

  const addNotification = (title, message, type = 'info') => {
    const newNotif = {
      id: Date.now(),
      title,
      message,
      type,
      read: false,
      time: new Date().toISOString()
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const markNotificationAsRead = (id) => {
    setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const addInventoryItem = (item) => {
    setInventory([...inventory, { ...item, id: Date.now(), availableStock: item.totalStock }]);
    addNotification('Inventory Updated', `New item "${item.name}" added to inventory.`, 'success');
  };

  const updateInventoryItem = (updatedItem) => {
    setInventory(inventory.map(item => item.id === updatedItem.id ? updatedItem : item));
    if (updatedItem.availableStock < 5) {
      addNotification('Low Stock Alert', `Stock for "${updatedItem.name}" is getting low (${updatedItem.availableStock} left).`, 'warning');
    }
  };

  const deleteInventoryItem = (id) => {
    const item = inventory.find(i => i.id === id);
    setInventory(inventory.filter(item => item.id !== id));
    if (item) {
      addNotification('Item Removed', `"${item.name}" has been removed from inventory.`, 'info');
    }
  };

  const createEvent = (eventData) => {
    const newEvent = {
      ...eventData,
      id: Date.now(),
      status: 'Active',
      createdAt: new Date().toISOString()
    };

    // Update available stock
    const newInventory = [...inventory];
    eventData.items.forEach(allocatedItem => {
      const itemIndex = newInventory.findIndex(i => i.id === allocatedItem.id);
      if (itemIndex > -1) {
        newInventory[itemIndex].availableStock -= allocatedItem.quantity;
      }
    });

    setInventory(newInventory);
    setEvents([...events, newEvent]);
    addNotification('New Event Created', `Event "${eventData.name || eventData.clientName}" has been successfully scheduled.`, 'success');
    
    if (eventData.endDate) {
      addNotification('Material Return Reminder', `Reminder: Material return for "${eventData.name || eventData.clientName}" is expected on ${new Date(eventData.endDate).toLocaleDateString()}.`, 'warning');
    }
  };

  const returnMaterials = (eventId, returnedItems) => {
    const event = events.find(e => e.id === eventId);
    if (!event) return;

    let damageCost = 0;
    const newInventory = [...inventory];

    returnedItems.forEach(ret => {
      const itemIndex = newInventory.findIndex(i => i.id === ret.id);
      if (itemIndex > -1) {
        // Return to available stock
        newInventory[itemIndex].availableStock += ret.returnedQuantity;
        // If damage, maybe reduce total stock or just log cost?
        // For now, let's assume damaged items are removed from total stock if they are 'lost'
        if (ret.damagedQuantity > 0) {
          newInventory[itemIndex].totalStock -= ret.damagedQuantity;
          damageCost += ret.damagedQuantity * (newInventory[itemIndex].unitPrice * 5); // Penalty 5x rental
        }
      }
    });

    setInventory(newInventory);

    // Update event status
    const updatedEvents = events.map(e =>
      e.id === eventId ? { ...e, status: 'Material Returned', damageCost } : e
    );
    setEvents(updatedEvents);

    // Generate Invoice Automatically
    const targetEvent = updatedEvents.find(e => e.id === eventId);
    const rentalCost = targetEvent.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
    const finalAmount = rentalCost + damageCost;

    const newInvoice = {
      id: `INV-${Date.now()}`,
      eventId: targetEvent.id,
      clientName: targetEvent.clientName,
      clientCompany: targetEvent.clientCompany || '',
      billingAddress: targetEvent.billingAddress || '',
      clientEmail: targetEvent.clientEmail || '',
      date: new Date().toISOString(),
      dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(), // Default 15 days
      paymentTerms: 'Net 15',
      rentalCost,
      damageCost,
      subtotal: rentalCost + damageCost,
      tax: Math.round((rentalCost + damageCost) * 0.18), // 18% GST example
      totalAmount: Math.round((rentalCost + damageCost) * 1.18),
      status: 'Pending Payment',
      items: targetEvent.items || []
    };

    setInvoices([...invoices, newInvoice]);
    addNotification('Invoice Generated', `Invoice ${newInvoice.id} generated for ${targetEvent.clientName}.`, 'info');
  };

  const addInvoice = (invoiceData) => {
    const subtotal = parseInt(invoiceData.rentalCost) + parseInt(invoiceData.damageCost);
    const tax = Math.round(subtotal * 0.18);
    const newInvoice = {
      ...invoiceData,
      id: `INV-MANUAL-${Date.now()}`,
      date: new Date().toISOString(),
      dueDate: invoiceData.dueDate || new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
      subtotal,
      tax,
      totalAmount: subtotal + tax,
      status: 'Pending Payment'
    };
    setInvoices([...invoices, newInvoice]);
    addNotification('Manual Invoice Created', `New manual invoice ${newInvoice.id} has been created.`, 'info');
  };

  const updateInvoice = (updatedInvoice) => {
    const subtotal = parseInt(updatedInvoice.rentalCost) + parseInt(updatedInvoice.damageCost);
    const tax = Math.round(subtotal * 0.18);
    const finalInvoice = {
      ...updatedInvoice,
      subtotal,
      tax,
      totalAmount: subtotal + tax,
    };
    setInvoices(invoices.map(inv => inv.id === updatedInvoice.id ? finalInvoice : inv));
  };

  const deleteInvoice = (id) => {
    setInvoices(invoices.filter(inv => inv.id !== id));
  };

  return (
    <AppContext.Provider value={{
      inventory, addInventoryItem, updateInventoryItem, deleteInventoryItem,
      events, createEvent, returnMaterials,
      invoices, addInvoice, updateInvoice, deleteInvoice,
      notifications, addNotification, markNotificationAsRead, clearNotifications
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => useContext(AppContext);
