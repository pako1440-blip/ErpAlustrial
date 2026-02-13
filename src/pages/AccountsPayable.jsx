import { useState, useRef } from 'react';
import { useData } from '../context/DataContext';

export default function AccountsPayable() {
    const {
        suppliers,
        vendorBills,
        purchaseOrders,
        paymentGroups,
        addSupplier,
        addVendorBill,
        validateVendorBill,
        payVendorBills
    } = useData();

    const [activeTab, setActiveTab] = useState('dashboard');
    const [showModal, setShowModal] = useState(false);
    const [modalType, setModalType] = useState(''); // 'upload', 'supplier', 'pay_batch', 'validate'
    const [formData, setFormData] = useState({});
    const [selectedBills, setSelectedBills] = useState([]);

    // KPIs
    const totalDue = vendorBills.filter(b => b.status !== 'paid').reduce((sum, b) => sum + (parseFloat(b.total_amount) || 0), 0);
    const totalOverdue = vendorBills
        .filter(b => b.status !== 'paid' && new Date(b.due_date) < new Date())
        .reduce((sum, b) => sum + (parseFloat(b.total_amount) || 0), 0);
    const exceptions = vendorBills.filter(b => b.status === 'exception').length;

    // XML Parsing Simulation
    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // In a real app, use 'xml-js' or DOMParser to extract UUID, Total, Tax, Date
        // For now, we simulate extraction by pre-filling or just showing file name

        const mockExtracted = {
            uuid: 'ABC-' + Math.floor(Math.random() * 10000),
            invoice_folio: 'F-' + Math.floor(Math.random() * 1000),
            issue_date: new Date().toISOString().split('T')[0],
            subtotal: 1000,
            tax_amount: 160,
            total_amount: 1160,
            xml_content: 'Mock XML Content'
        };

        setFormData({ ...formData, ...mockExtracted, xml_file_name: file.name });
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        try {
            if (modalType === 'supplier') {
                await addSupplier(formData);
            } else if (modalType === 'upload') {
                // Logic to match PO
                const po = purchaseOrders.find(p => p.id === formData.purchase_order_id);
                let status = 'draft';
                let errors = '';

                if (po) {
                    // Simple match logic
                    const poTotal = po.items?.reduce((s, i) => s + (i.quantity * i.price), 0) || 0;
                    if (Math.abs(poTotal - formData.subtotal) < 1) { // Allow small difference
                        status = 'posted';
                    } else {
                        status = 'exception';
                        errors = `Total Mismatch: PO $${poTotal} vs Bill $${formData.subtotal}`;
                    }
                }

                // Calculate Due Date based on Supplier Credit Days
                const supplier = suppliers.find(s => s.id === formData.supplier_id);
                const issue = new Date(formData.issue_date);
                const due = new Date(issue);
                due.setDate(due.getDate() + (supplier?.credit_days || 30));

                await addVendorBill({
                    ...formData,
                    due_date: due.toISOString().split('T')[0],
                    status,
                    validation_errors: errors
                });
            } else if (modalType === 'pay_batch') {
                const totalPayment = selectedBills.reduce((s, b) => s + b.amount_to_pay, 0);
                // Group by supplier? For now assume all selected are same supplier or handle multiple transfers
                // The constraint requested "Group multiple invoices of SAME supplier".
                // So we should enforce only one supplier selected.

                const supplierId = selectedBills[0].supplier_id;

                await payVendorBills({
                    supplier_id: supplierId,
                    total_paid: totalPayment,
                    reference: formData.reference,
                    payment_method: formData.payment_method
                }, selectedBills);

                setSelectedBills([]);
            }
            setShowModal(false);
            setFormData({});
        } catch (err) {
            alert('Error: ' + err.message);
        }
    };

    return (
        <div className="page-enter">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1>Cuentas por Pagar (CxP)</h1>
                    <p className="text-secondary">Gestión de Facturas, Proveedores y Pagos Batch</p>
                </div>
                <div className="flex gap-md bg-white p-2 rounded-lg shadow-sm">
                    <button className={`btn ${activeTab === 'dashboard' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setActiveTab('dashboard')}>Dashboard</button>
                    <button className={`btn ${activeTab === 'bills' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setActiveTab('bills')}>Facturas (Bills)</button>
                    <button className={`btn ${activeTab === 'payments' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setActiveTab('payments')}>Pagos</button>
                    <button className={`btn ${activeTab === 'suppliers' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setActiveTab('suppliers')}>Proveedores</button>
                </div>
            </div>

            {activeTab === 'dashboard' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-lg">
                    <div className="card text-center">
                        <h3>Total por Pagar</h3>
                        <div className="text-4xl font-bold text-error-600 mt-2">${totalDue.toLocaleString()}</div>
                    </div>
                    <div className="card text-center">
                        <h3>Vencido</h3>
                        <div className="text-4xl font-bold text-error-800 mt-2">${totalOverdue.toLocaleString()}</div>
                    </div>
                    <div className="card text-center">
                        <h3>Excepciones</h3>
                        <div className="text-4xl font-bold text-warning-500 mt-2">{exceptions}</div>
                    </div>
                </div>
            )}

            {activeTab === 'bills' && (
                <div className="space-y-4">
                    <div className="flex justify-between">
                        <div className="flex gap-2">
                            {selectedBills.length > 0 && (
                                <button className="btn btn-success animate-fade-in" onClick={() => {
                                    // Verify all bills have same supplier
                                    const supplierId = selectedBills[0].supplier_id;
                                    if (selectedBills.some(b => b.supplier_id !== supplierId)) {
                                        alert("Para pago batch, selecciona facturas de un solo proveedor.");
                                        return;
                                    }
                                    setModalType('pay_batch');
                                    setFormData({ total_display: selectedBills.reduce((s, b) => s + b.amount_to_pay, 0) });
                                    setShowModal(true);
                                }}>
                                    Pagar Seleccionados ({selectedBills.length})
                                </button>
                            )}
                        </div>
                        <button className="btn btn-primary" onClick={() => { setModalType('upload'); setFormData({}); setShowModal(true); }}>
                            + Subir Factura (XML)
                        </button>
                    </div>
                    <div className="card overflow-hidden">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="p-4 w-10">
                                        {/* Checkbox for selection */}
                                    </th>
                                    <th className="p-4">Proveedor</th>
                                    <th className="p-4">Folio / UUID</th>
                                    <th className="p-4">Emisión</th>
                                    <th className="p-4">Vencimiento</th>
                                    <th className="p-4">Monto</th>
                                    <th className="p-4">OC Ref</th>
                                    <th className="p-4">Estado</th>
                                </tr>
                            </thead>
                            <tbody>
                                {vendorBills.map(bill => (
                                    <tr key={bill.id} className="border-t hover:bg-gray-50">
                                        <td className="p-4">
                                            {bill.status === 'posted' && (
                                                <input
                                                    type="checkbox"
                                                    className="w-4 h-4"
                                                    onChange={(e) => {
                                                        if (e.target.checked) {
                                                            setSelectedBills([...selectedBills, { ...bill, amount_to_pay: bill.total_amount }]);
                                                        } else {
                                                            setSelectedBills(selectedBills.filter(b => b.id !== bill.id));
                                                        }
                                                    }}
                                                    checked={selectedBills.some(b => b.id === bill.id)}
                                                />
                                            )}
                                        </td>
                                        <td className="p-4 font-medium">{bill.supplier?.name}</td>
                                        <td className="p-4">
                                            <div className="text-sm font-bold">{bill.invoice_folio}</div>
                                            <div className="text-xs text-secondary truncate w-24" title={bill.uuid}>{bill.uuid}</div>
                                        </td>
                                        <td className="p-4">{new Date(bill.issue_date).toLocaleDateString()}</td>
                                        <td className="p-4 text-error-600 font-medium">{new Date(bill.due_date).toLocaleDateString()}</td>
                                        <td className="p-4 font-mono font-bold">${parseFloat(bill.total_amount).toLocaleString()}</td>
                                        <td className="p-4 text-sm">
                                            {purchaseOrders.find(p => p.id === bill.purchase_order_id)?.id.split('-')[0] || '-'}
                                        </td>
                                        <td className="p-4">
                                            <span className={`badge 
                                                ${bill.status === 'paid' ? 'badge-success' :
                                                    bill.status === 'posted' ? 'badge-primary' :
                                                        bill.status === 'exception' ? 'badge-error' : 'badge-warning'}`}>
                                                {bill.status.toUpperCase()}
                                            </span>
                                            {bill.validation_errors && (
                                                <div className="text-xs text-error-500 mt-1">{bill.validation_errors}</div>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {activeTab === 'suppliers' && (
                <div className="space-y-4">
                    <div className="flex justify-between items-center bg-blue-50 p-4 rounded-lg border border-blue-100">
                        <p className="text-blue-800 text-sm">
                            <span className="font-bold">Nota:</span> La administración de proveedores (Alta/Edición) se realiza en el módulo de Compras.
                        </p>
                        <a href="/purchases" className="btn btn-sm btn-secondary">Ir a Compras</a>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-md">
                        {suppliers.map(s => (
                            <div key={s.id} className="card">
                                <div className="flex justify-between">
                                    <h3 className="font-bold">{s.name}</h3>
                                    <span className="badge badge-secondary">{s.credit_days} días crédito</span>
                                </div>
                                <div className="text-secondary text-sm mt-2 space-y-1">
                                    <p><strong>RFC:</strong> {s.rfc || 'N/A'}</p>
                                    <p><strong>Tel:</strong> {s.phone || 'N/A'}</p>
                                    <p><strong>Email:</strong> {s.contact_email || 'N/A'}</p>
                                    <p><strong>Dirección:</strong> {s.address || ''} {s.city ? `, ${s.city}` : ''} {s.state ? `, ${s.state}` : ''}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {showModal && (
                <div className="modal-overlay">
                    <div className="modal">
                        <div className="modal-header">
                            <h2>
                                {modalType === 'upload' && 'Subir Factura Proveedor'}
                                {modalType === 'supplier' && 'Nuevo Proveedor'}
                                {modalType === 'pay_batch' && 'Pago Batch'}
                            </h2>
                            <button className="btn btn-icon btn-ghost" onClick={() => setShowModal(false)}>×</button>
                        </div>
                        <form onSubmit={handleFormSubmit}>
                            <div className="modal-body flex flex-col gap-md">
                                {modalType === 'upload' && (
                                    <>
                                        <div className="p-4 border border-dashed rounded-lg bg-gray-50 text-center">
                                            <label className="btn btn-secondary cursor-pointer">
                                                Seleccionar XML
                                                <input type="file" accept=".xml" hidden onChange={handleFileUpload} />
                                            </label>
                                            {formData.xml_file_name && <p className="mt-2 text-sm text-success-600">{formData.xml_file_name}</p>}
                                        </div>

                                        <div className="grid grid-cols-2 gap-md">
                                            <div className="input-group">
                                                <label className="input-label">Proveedor</label>
                                                <select className="input" required value={formData.supplier_id || ''} onChange={e => setFormData({ ...formData, supplier_id: e.target.value })}>
                                                    <option value="">Seleccionar Proveedor</option>
                                                    {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                                </select>
                                            </div>
                                            <div className="input-group">
                                                <label className="input-label">Orden de Compra (Match)</label>
                                                <select className="input" value={formData.purchase_order_id || ''} onChange={e => setFormData({ ...formData, purchase_order_id: e.target.value })}>
                                                    <option value="">Sin OC / Gasto Directo</option>
                                                    {purchaseOrders.map(p => (
                                                        <option key={p.id} value={p.id}>OC-{p.id.split('-')[0]} (${p.items?.reduce((s, i) => s + (i.quantity * i.price), 0)})</option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>

                                        {/* Auto-filled from parsing */}
                                        <div className="input-group">
                                            <label className="input-label">UUID Fiscal</label>
                                            <input className="input" value={formData.uuid || ''} onChange={e => setFormData({ ...formData, uuid: e.target.value })} />
                                        </div>
                                        <div className="grid grid-cols-3 gap-md">
                                            <div className="input-group">
                                                <label className="input-label">Fecha Emisión</label>
                                                <input type="date" className="input" value={formData.issue_date || ''} onChange={e => setFormData({ ...formData, issue_date: e.target.value })} />
                                            </div>
                                            <div className="input-group">
                                                <label className="input-label">Subtotal</label>
                                                <input type="number" className="input" value={formData.subtotal || ''} onChange={e => setFormData({ ...formData, subtotal: parseFloat(e.target.value) })} />
                                            </div>
                                            <div className="input-group">
                                                <label className="input-label">Total</label>
                                                <input type="number" className="input" value={formData.total_amount || ''} onChange={e => setFormData({ ...formData, total_amount: parseFloat(e.target.value) })} />
                                            </div>
                                        </div>
                                    </>
                                )}



                                {modalType === 'pay_batch' && (
                                    <div className="space-y-4">
                                        <div className="alert alert-info">
                                            Pagando {selectedBills.length} facturas.
                                            <br />
                                            <strong>Total: ${formData.total_display?.toLocaleString()}</strong>
                                        </div>
                                        <div className="input-group">
                                            <label className="input-label">Referencia Bancaria</label>
                                            <input className="input" required onChange={e => setFormData({ ...formData, reference: e.target.value })} />
                                        </div>
                                        <div className="input-group">
                                            <label className="input-label">Método Pago</label>
                                            <select className="input" required onChange={e => setFormData({ ...formData, payment_method: e.target.value })}>
                                                <option value="Transferencia">Transferencia</option>
                                                <option value="Cheque">Cheque</option>
                                            </select>
                                        </div>
                                    </div>
                                )}
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancelar</button>
                                <button type="submit" className="btn btn-primary">Guardar</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
