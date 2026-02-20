// Billing Management
let invoices = [];
let editingInvoiceId = null;
let currentInvoiceForPayment = null;

// DOM Elements
const invoicesTableBody = document.getElementById('invoicesTableBody');
const invoiceModal = document.getElementById('invoiceModal');
const paymentModal = document.getElementById('paymentModal');
const invoiceForm = document.getElementById('invoiceForm');
const paymentForm = document.getElementById('paymentForm');
const addInvoiceBtn = document.getElementById('addInvoiceBtn');
const statusFilter = document.getElementById('statusFilter');
const filterBtn = document.getElementById('filterBtn');
const clearFilterBtn = document.getElementById('clearFilterBtn');
const lineItemsContainer = document.getElementById('lineItemsContainer');
const addItemBtn = document.getElementById('addItemBtn');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    loadInvoices();
    loadPatients();
    loadAppointments();
    setupEventListeners();
    updateStats();
});

function setupEventListeners() {
    addInvoiceBtn.addEventListener('click', openAddInvoiceModal);
    invoiceForm.addEventListener('submit', saveInvoice);
    paymentForm.addEventListener('submit', recordPayment);
    filterBtn.addEventListener('click', applyFilters);
    clearFilterBtn.addEventListener('click', clearFilters);
    addItemBtn.addEventListener('click', addLineItem);
    
    // Modal close buttons
    document.querySelectorAll('.modal-overlay .close, .cancel-btn').forEach(btn => {
        btn.addEventListener('click', closeModals);
    });
    
    // Close on overlay click
    [invoiceModal, paymentModal].forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModals();
        });
    });
    
    // Auto-calculate totals
    document.getElementById('discount').addEventListener('input', calculateTotals);
    document.getElementById('tax').addEventListener('input', calculateTotals);
}

function loadInvoices() {
    invoices = getLocalData('invoices') || [];
    updateInvoiceStatus();
    renderInvoices();
    updateStats();
}

function updateInvoiceStatus() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    invoices.forEach(invoice => {
        if (invoice.status === 'CANCELLED') return;
        
        const dueDate = new Date(invoice.dueDate);
        dueDate.setHours(0, 0, 0, 0);
        
        if (invoice.balance === 0) {
            invoice.status = 'PAID';
        } else if (dueDate < today) {
            invoice.status = 'OVERDUE';
        } else if (invoice.balance > 0 && invoice.balance < invoice.total) {
            invoice.status = 'PARTIAL';
        } else {
            invoice.status = 'PENDING';
        }
    });
    
    setLocalData('invoices', invoices);
}

function renderInvoices(filteredInvoices = null) {
    const toRender = filteredInvoices || invoices;
    
    if (toRender.length === 0) {
        invoicesTableBody.innerHTML = '<tr><td colspan="9" class="loading">No invoices found</td></tr>';
        return;
    }
    
    invoicesTableBody.innerHTML = toRender.map(invoice => `
        <tr>
            <td><strong class="mono">#${String(invoice.invoiceId).padStart(4, '0')}</strong></td>
            <td>${escapeHtml(invoice.patientName)}</td>
            <td>${formatDate(invoice.invoiceDate)}</td>
            <td>${formatDate(invoice.dueDate)}</td>
            <td class="mono">$${invoice.total.toFixed(2)}</td>
            <td class="mono">$${invoice.amountPaid.toFixed(2)}</td>
            <td class="mono ${invoice.balance > 0 ? 'err' : ''}"><strong>$${invoice.balance.toFixed(2)}</strong></td>
            <td><span class="badge badge-${getStatusClass(invoice.status)}">${invoice.status}</span></td>
            <td>
                <div class="action-btns">
                    <button onclick="viewInvoice(${invoice.invoiceId})" class="btn-icon" title="View">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                    </button>
                    ${invoice.status !== 'PAID' && invoice.status !== 'CANCELLED' ? `
                    <button onclick="openPaymentModal(${invoice.invoiceId})" class="btn-icon" title="Record Payment">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
                    </button>
                    ` : ''}
                    <button onclick="printInvoice(${invoice.invoiceId})" class="btn-icon" title="Print">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
                    </button>
                    ${invoice.status !== 'PAID' ? `
                    <button onclick="deleteInvoice(${invoice.invoiceId})" class="btn-icon btn-danger" title="Delete">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6h14z"/></svg>
                    </button>
                    ` : ''}
                </div>
            </td>
        </tr>
    `).join('');
}

function getStatusClass(status) {
    switch(status) {
        case 'PAID': return 'success';
        case 'PENDING': return 'warning';
        case 'PARTIAL': return 'info';
        case 'OVERDUE': return 'danger';
        case 'CANCELLED': return 'secondary';
        default: return 'secondary';
    }
}

function updateStats() {
    const totalRevenue = invoices
        .filter(i => i.status === 'PAID')
        .reduce((sum, i) => sum + i.total, 0);
    
    const pending = invoices
        .filter(i => i.status === 'PENDING' || i.status === 'PARTIAL')
        .reduce((sum, i) => sum + i.balance, 0);
    
    const overdue = invoices
        .filter(i => i.status === 'OVERDUE')
        .reduce((sum, i) => sum + i.balance, 0);
    
    document.getElementById('totalRevenue').textContent = `$${totalRevenue.toFixed(2)}`;
    document.getElementById('pendingAmount').textContent = `$${pending.toFixed(2)}`;
    document.getElementById('overdueAmount').textContent = `$${overdue.toFixed(2)}`;
}

function applyFilters() {
    const status = statusFilter.value;
    
    let filtered = invoices;
    if (status) {
        filtered = invoices.filter(i => i.status === status);
    }
    
    renderInvoices(filtered);
}

function clearFilters() {
    statusFilter.value = '';
    renderInvoices();
}

function openAddInvoiceModal() {
    editingInvoiceId = null;
    document.getElementById('modalTitle').textContent = 'Create Invoice';
    invoiceForm.reset();
    
    // Set default dates
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('invoiceDate').value = today;
    
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 30);
    document.getElementById('dueDate').value = dueDate.toISOString().split('T')[0];
    
    // Clear line items
    lineItemsContainer.innerHTML = '';
    addLineItem();
    
    calculateTotals();
    invoiceModal.classList.add('active');
}

function addLineItem() {
    const itemIndex = lineItemsContainer.children.length;
    const itemDiv = document.createElement('div');
    itemDiv.className = 'line-item';
    itemDiv.innerHTML = `
        <div class="line-item-row">
            <input type="text" class="form-input" placeholder="Description" data-field="description" required>
            <input type="number" class="form-input sm" placeholder="Qty" data-field="quantity" min="1" value="1" required>
            <input type="number" class="form-input sm" placeholder="Price" data-field="unitPrice" step="0.01" min="0" required>
            <span class="line-item-amount mono">$0.00</span>
            <button type="button" class="btn-icon btn-danger" onclick="removeLineItem(this)" title="Remove">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
        </div>
    `;
    
    lineItemsContainer.appendChild(itemDiv);
    
    // Add event listeners for auto-calculation
    itemDiv.querySelectorAll('input[data-field]').forEach(input => {
        input.addEventListener('input', () => {
            updateLineItemAmount(itemDiv);
            calculateTotals();
        });
    });
}

function removeLineItem(btn) {
    if (lineItemsContainer.children.length > 1) {
        btn.closest('.line-item').remove();
        calculateTotals();
    } else {
        showNotification('At least one line item is required', 'error');
    }
}

function updateLineItemAmount(itemDiv) {
    const qty = parseFloat(itemDiv.querySelector('[data-field="quantity"]').value) || 0;
    const price = parseFloat(itemDiv.querySelector('[data-field="unitPrice"]').value) || 0;
    const amount = qty * price;
    itemDiv.querySelector('.line-item-amount').textContent = `$${amount.toFixed(2)}`;
}

function calculateTotals() {
    let subtotal = 0;
    
    lineItemsContainer.querySelectorAll('.line-item').forEach(itemDiv => {
        const qty = parseFloat(itemDiv.querySelector('[data-field="quantity"]').value) || 0;
        const price = parseFloat(itemDiv.querySelector('[data-field="unitPrice"]').value) || 0;
        subtotal += qty * price;
    });
    
    const discount = parseFloat(document.getElementById('discount').value) || 0;
    const taxRate = parseFloat(document.getElementById('tax').value) || 0;
    
    const afterDiscount = subtotal - discount;
    const tax = afterDiscount * (taxRate / 100);
    const total = afterDiscount + tax;
    
    document.getElementById('subtotalDisplay').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('discountDisplay').textContent = `-$${discount.toFixed(2)}`;
    document.getElementById('taxDisplay').textContent = `$${tax.toFixed(2)}`;
    document.getElementById('totalDisplay').textContent = `$${total.toFixed(2)}`;
}

async function saveInvoice(e) {
    e.preventDefault();
    
    // Collect line items
    const items = [];
    lineItemsContainer.querySelectorAll('.line-item').forEach(itemDiv => {
        const description = itemDiv.querySelector('[data-field="description"]').value;
        const quantity = parseFloat(itemDiv.querySelector('[data-field="quantity"]').value);
        const unitPrice = parseFloat(itemDiv.querySelector('[data-field="unitPrice"]').value);
        const amount = quantity * unitPrice;
        
        items.push({ description, quantity, unitPrice, amount });
    });
    
    if (items.length === 0) {
        showNotification('At least one line item is required', 'error');
        return;
    }
    
    // Calculate totals
    const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
    const discount = parseFloat(document.getElementById('discount').value) || 0;
    const taxRate = parseFloat(document.getElementById('tax').value) || 0;
    const afterDiscount = subtotal - discount;
    const tax = afterDiscount * (taxRate / 100);
    const total = afterDiscount + tax;
    
    // Get patient info
    const patientIdValue = document.getElementById('patientId').value;
    if (!patientIdValue) {
        showNotification('Please select a patient', 'error');
        return;
    }
    
    const patientId = parseInt(patientIdValue);
    const patients = getLocalData('patients') || [];
    const patient = patients.find(p => p.patientId === patientId);
    
    if (!patient) {
        showNotification('Invalid patient selected', 'error');
        return;
    }
    
    const appointmentId = document.getElementById('appointmentId').value || null;
    
    const invoice = {
        invoiceId: editingInvoiceId || Date.now(),
        patientId: patientId,
        patientName: `${patient.firstName} ${patient.lastName}`,
        appointmentId: appointmentId ? parseInt(appointmentId) : null,
        invoiceDate: document.getElementById('invoiceDate').value,
        dueDate: document.getElementById('dueDate').value,
        items: items,
        subtotal: subtotal,
        discount: discount,
        tax: tax,
        total: total,
        amountPaid: 0,
        balance: total,
        status: 'PENDING',
        paymentMethod: null,
        notes: document.getElementById('notes').value
    };
    
    if (editingInvoiceId) {
        const index = invoices.findIndex(i => i.invoiceId === editingInvoiceId);
        // Preserve payment history
        invoice.amountPaid = invoices[index].amountPaid;
        invoice.balance = invoice.total - invoice.amountPaid;
        invoice.paymentMethod = invoices[index].paymentMethod;
        invoice.status = invoices[index].status;
        invoices[index] = invoice;
        showNotification('Invoice updated successfully', 'success');
    } else {
        invoices.push(invoice);
        showNotification('Invoice created successfully', 'success');
    }
    
    setLocalData('invoices', invoices);
    loadInvoices();
    closeModals();
}

function viewInvoice(invoiceId) {
    const invoice = invoices.find(i => i.invoiceId === invoiceId);
    if (!invoice) return;
    
    editingInvoiceId = invoiceId;
    document.getElementById('modalTitle').textContent = `Invoice #${String(invoiceId).padStart(4, '0')}`;
    
    // Populate form
    document.getElementById('patientId').value = invoice.patientId;
    document.getElementById('invoiceDate').value = invoice.invoiceDate;
    document.getElementById('dueDate').value = invoice.dueDate;
    document.getElementById('appointmentId').value = invoice.appointmentId || '';
    document.getElementById('discount').value = invoice.discount;
    document.getElementById('tax').value = ((invoice.tax / (invoice.subtotal - invoice.discount)) * 100).toFixed(2);
    document.getElementById('notes').value = invoice.notes || '';
    
    // Populate line items
    lineItemsContainer.innerHTML = '';
    invoice.items.forEach(item => {
        addLineItem();
        const lastItem = lineItemsContainer.lastElementChild;
        lastItem.querySelector('[data-field="description"]').value = item.description;
        lastItem.querySelector('[data-field="quantity"]').value = item.quantity;
        lastItem.querySelector('[data-field="unitPrice"]').value = item.unitPrice;
        updateLineItemAmount(lastItem);
    });
    
    calculateTotals();
    invoiceModal.classList.add('active');
}

function openPaymentModal(invoiceId) {
    const invoice = invoices.find(i => i.invoiceId === invoiceId);
    if (!invoice) return;
    
    currentInvoiceForPayment = invoice;
    document.getElementById('paymentInvoiceId').textContent = String(invoiceId).padStart(4, '0');
    document.getElementById('balanceDue').textContent = `$${invoice.balance.toFixed(2)}`;
    document.getElementById('amountPaid').value = invoice.balance.toFixed(2);
    document.getElementById('amountPaid').max = invoice.balance;
    paymentForm.reset();
    document.getElementById('amountPaid').value = invoice.balance.toFixed(2);
    
    paymentModal.classList.add('active');
}

function recordPayment(e) {
    e.preventDefault();
    
    if (!currentInvoiceForPayment) return;
    
    const amount = parseFloat(document.getElementById('amountPaid').value);
    const method = document.getElementById('paymentMethod').value;
    const notes = document.getElementById('paymentNotes').value;
    
    if (amount <= 0) {
        showNotification('Payment amount must be greater than 0', 'error');
        return;
    }
    
    if (amount > currentInvoiceForPayment.balance) {
        showNotification('Payment amount cannot exceed balance due', 'error');
        return;
    }
    
    // Update invoice
    const invoice = invoices.find(i => i.invoiceId === currentInvoiceForPayment.invoiceId);
    invoice.amountPaid += amount;
    invoice.balance = invoice.total - invoice.amountPaid;
    invoice.paymentMethod = method;
    
    if (invoice.balance === 0) {
        invoice.status = 'PAID';
    } else {
        invoice.status = 'PARTIAL';
    }
    
    // Add to payment history (optional enhancement)
    if (!invoice.paymentHistory) {
        invoice.paymentHistory = [];
    }
    invoice.paymentHistory.push({
        date: new Date().toISOString(),
        amount: amount,
        method: method,
        notes: notes
    });
    
    setLocalData('invoices', invoices);
    loadInvoices();
    closeModals();
    showNotification('Payment recorded successfully', 'success');
}

async function deleteInvoice(invoiceId) {
    const invoice = invoices.find(i => i.invoiceId === invoiceId);
    if (!invoice) return;
    
    const confirmed = await window.confirmAction(
        'Delete Invoice',
        `Delete invoice #${String(invoiceId).padStart(4, '0')} for ${invoice.patientName}? This action cannot be undone.`,
        'Delete',
        'destructive'
    );
    
    if (confirmed) {
        invoices = invoices.filter(i => i.invoiceId !== invoiceId);
        setLocalData('invoices', invoices);
        loadInvoices();
        showNotification('Invoice deleted successfully', 'success');
    }
}

function printInvoice(invoiceId) {
    const invoice = invoices.find(i => i.invoiceId === invoiceId);
    if (!invoice) return;
    
    // Create a printable HTML window
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Invoice #${String(invoiceId).padStart(4, '0')}</title>
            <style>
                body { font-family: Arial, sans-serif; padding: 20px; max-width: 800px; margin: 0 auto; }
                .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #333; padding-bottom: 20px; }
                .info-row { display: flex; justify-content: space-between; margin-bottom: 20px; }
                .info-block { flex: 1; }
                table { width: 100%; border-collapse: collapse; margin: 20px 0; }
                th, td { text-align: left; padding: 10px; border-bottom: 1px solid #ddd; }
                th { background: #f5f5f5; font-weight: bold; }
                .text-right { text-align: right; }
                .totals { margin-left: auto; width: 300px; }
                .totals-row { display: flex; justify-content: space-between; padding: 5px 0; }
                .total { font-weight: bold; font-size: 1.2em; border-top: 2px solid #333; padding-top: 10px; margin-top: 10px; }
                .badge { display: inline-block; padding: 4px 12px; border-radius: 4px; font-size: 0.85em; font-weight: bold; }
                .badge-success { background: #dcfce7; color: #166534; }
                .badge-warning { background: #fef9c3; color: #854d0e; }
                .badge-danger { background: #fee2e2; color: #991b1b; }
                @media print {
                    .no-print { display: none; }
                }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>Poliklinika</h1>
                <h2>INVOICE #${String(invoiceId).padStart(4, '0')}</h2>
            </div>
            
            <div class="info-row">
                <div class="info-block">
                    <strong>Bill To:</strong><br>
                    ${escapeHtml(invoice.patientName)}<br>
                    Patient ID: ${invoice.patientId}
                </div>
                <div class="info-block">
                    <strong>Invoice Date:</strong> ${formatDate(invoice.invoiceDate)}<br>
                    <strong>Due Date:</strong> ${formatDate(invoice.dueDate)}<br>
                    <strong>Status:</strong> <span class="badge badge-${getStatusClass(invoice.status)}">${invoice.status}</span>
                </div>
            </div>
            
            <table>
                <thead>
                    <tr>
                        <th>Description</th>
                        <th class="text-right">Qty</th>
                        <th class="text-right">Unit Price</th>
                        <th class="text-right">Amount</th>
                    </tr>
                </thead>
                <tbody>
                    ${invoice.items.map(item => `
                        <tr>
                            <td>${escapeHtml(item.description)}</td>
                            <td class="text-right">${item.quantity}</td>
                            <td class="text-right">$${item.unitPrice.toFixed(2)}</td>
                            <td class="text-right">$${item.amount.toFixed(2)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
            
            <div class="totals">
                <div class="totals-row">
                    <span>Subtotal:</span>
                    <span>$${invoice.subtotal.toFixed(2)}</span>
                </div>
                <div class="totals-row">
                    <span>Discount:</span>
                    <span>-$${invoice.discount.toFixed(2)}</span>
                </div>
                <div class="totals-row">
                    <span>Tax:</span>
                    <span>$${invoice.tax.toFixed(2)}</span>
                </div>
                <div class="totals-row total">
                    <span>Total:</span>
                    <span>$${invoice.total.toFixed(2)}</span>
                </div>
                <div class="totals-row">
                    <span>Amount Paid:</span>
                    <span>$${invoice.amountPaid.toFixed(2)}</span>
                </div>
                <div class="totals-row total">
                    <span>Balance Due:</span>
                    <span>$${invoice.balance.toFixed(2)}</span>
                </div>
            </div>
            
            ${invoice.notes ? `<div style="margin-top: 30px;"><strong>Notes:</strong><br>${escapeHtml(invoice.notes)}</div>` : ''}
            
            <div class="no-print" style="margin-top: 30px; text-align: center;">
                <button onclick="window.print()" style="padding: 10px 20px; font-size: 16px; cursor: pointer;">Print Invoice</button>
                <button onclick="window.close()" style="padding: 10px 20px; font-size: 16px; cursor: pointer; margin-left: 10px;">Close</button>
            </div>
        </body>
        </html>
    `);
    printWindow.document.close();
}

function loadPatients() {
    const patients = getLocalData('patients') || [];
    const patientSelect = document.getElementById('patientId');
    
    // Clear existing options except the first placeholder
    while (patientSelect.options.length > 1) {
        patientSelect.remove(1);
    }
    
    patients.forEach(patient => {
        const option = document.createElement('option');
        option.value = patient.patientId;
        option.textContent = `${patient.firstName} ${patient.lastName} (#${patient.patientId})`;
        patientSelect.appendChild(option);
    });
}

function loadAppointments() {
    const appointments = getLocalData('appointments') || [];
    const appointmentSelect = document.getElementById('appointmentId');
    
    // Clear existing options except the first placeholder
    while (appointmentSelect.options.length > 1) {
        appointmentSelect.remove(1);
    }
    
    appointments.forEach(apt => {
        const option = document.createElement('option');
        option.value = apt.appointmentId;
        option.textContent = `Appointment #${apt.appointmentId} - ${formatDate(apt.appointmentDate)}`;
        appointmentSelect.appendChild(option);
    });
}

function closeModals() {
    invoiceModal.classList.remove('active');
    paymentModal.classList.remove('active');
    editingInvoiceId = null;
    currentInvoiceForPayment = null;
}
