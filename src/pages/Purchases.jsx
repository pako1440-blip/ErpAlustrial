import { useState } from 'react';
import { useData } from '../context/DataContext';
import './Purchases.css';

export default function Purchases() {
    const { purchaseOrders, products, addPurchaseOrder, receiveOrder, requisitions, updateRequisition, suppliers, addSupplier } = useData();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [viewMode, setViewMode] = useState('orders'); // 'orders', 'requisitions', 'suppliers'

    // Form state
    const [supplier, setSupplier] = useState('');
    const [supplierId, setSupplierId] = useState(''); // Link to supplier ID if selected
    const [supplierForm, setSupplierForm] = useState({}); // For new supplier creation
    const [showSupplierModal, setShowSupplierModal] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState('');
    const [quantity, setQuantity] = useState(1);
    const [orderItems, setOrderItems] = useState([]);

    const handleAddItem = () => {
        if (!selectedProduct) return;
        const product = products.find(p => p.id === selectedProduct);
        if (product) {
            setOrderItems([...orderItems, {
                productId: product.id,
                name: product.name,
                quantity: Number(quantity),
                price: product.price
            }]);
            setSelectedProduct('');
            setQuantity(1);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (orderItems.length === 0) return;

        const newOrder = {
            supplier: supplier,
            supplier_id: supplierId || null,
            items: orderItems,
            date: new Date().toISOString().split('T')[0]
        };
        addPurchaseOrder(newOrder);
        setIsModalOpen(false);
        setSupplier('');
        setSupplierId('');
        setOrderItems([]);
    };

    const handleConvertRequisition = (req) => {
        setSupplier(''); // User must fill
        // Map req items to order items
        const mappedItems = req.items ? req.items.map(item => {
            // Try to find matching product by name
            const product = products.find(p => p.name.toLowerCase() === item.description.toLowerCase());
            return {
                productId: product ? product.id : null,
                name: item.description,
                quantity: Number(item.quantity) || 1,
                price: Number(item.estimated_cost) || 0
            };
        }) : [{
            productId: null,
            name: req.description,
            quantity: 1,
            price: 0
        }];

        setOrderItems(mappedItems);
        setIsModalOpen(true);

        if (window.confirm('¿Marcar requisición como "Ordenada" en proceso?')) {
            updateRequisition(req.id, { status: 'Ordered' });
        }
    };

    const getStatusLabel = (status) => {
        switch (status) {
            case 'Draft': return 'Borrador';
            case 'Ordered': return 'Ordenado';
            case 'Received': return 'Recibido';
            default: return status;
        }
    };

    const getStatusClass = (status) => {
        if (status === 'Draft') return 'status-draft';
        if (status === 'Ordered') return 'status-ordered';
        if (status === 'Received') return 'status-received';
        return '';
    };

    const handleSupplierSubmit = async (e) => {
        e.preventDefault();
        try {
            await addSupplier(supplierForm);
            setShowSupplierModal(false);
            setSupplierForm({});
        } catch (error) {
            console.error(error);
            alert("Error al guardar proveedor");
        }
    };

    const handleFileUpload = (e, docType) => {
        const file = e.target.files[0];
        if (!file) return;
        // In real app, upload to storage and get URL.
        // For now, simulate by storing filename.
        const currentDocs = supplierForm.documents || [];
        // Remove existing of same type if any
        const filtered = currentDocs.filter(d => d.type !== docType);

        setSupplierForm({
            ...supplierForm,
            documents: [...filtered, { type: docType, name: file.name, date: new Date().toISOString() }]
        });
    };

    return (
        <div className="purchases-container page-enter">
            <div className="header-actions">
                <h1>Módulo de Compras</h1>
                <div className="flex gap-2">
                    <button className={`btn ${viewMode === 'orders' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setViewMode('orders')}>Órdenes</button>
                    <button className={`btn ${viewMode === 'requisitions' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setViewMode('requisitions')}>Requisiciones</button>
                    <button className={`btn ${viewMode === 'suppliers' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setViewMode('suppliers')}>Proveedores</button>
                    {viewMode === 'orders' && <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>+ Nueva Orden</button>}
                    {(viewMode === 'suppliers' || viewMode === 'orders') && <button className="btn btn-secondary" onClick={() => { setSupplierForm({}); setShowSupplierModal(true); }}>+ Nuevo Proveedor</button>}
                </div>
            </div>

            {viewMode === 'requisitions' ? (
                <div className="orders-grid">
                    {requisitions.filter(r => r.status === 'Approved').length === 0 && <p className="text-gray-500">No hay requisiciones aprobadas pendientes de ordenar.</p>}

                    {requisitions.filter(r => r.status === 'Approved').map(req => (
                        <div key={req.id} className="order-card" style={{ borderLeft: '4px solid #f59e0b' }}>
                            <div className="order-header">
                                <div>
                                    <div className="order-id">{req.folio}</div>
                                    <div className="order-supplier">{req.type}</div>
                                    <div className="order-date">{new Date(req.created_at).toLocaleDateString()}</div>
                                </div>
                                <span className="status-badge status-ongoing">Aprobada</span>
                            </div>
                            <div style={{ margin: '10px 0', fontSize: '0.9em' }}>
                                <strong>{req.description}</strong>
                                {req.items && req.items.length > 0 && (
                                    <ul style={{ paddingLeft: '20px', marginTop: '5px' }}>
                                        {req.items.map((item, idx) => (
                                            <li key={idx}>{item.quantity} {item.unit} - {item.description}</li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
                                <button className="btn btn-sm btn-primary" onClick={() => handleConvertRequisition(req)}>
                                    Generar Orden de Compra
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            ) : viewMode === 'orders' ? (
                <div className="orders-grid">
                    {purchaseOrders.map(order => (
                        <div key={order.id} className="order-card">
                            <div className="order-header">
                                <div>
                                    <div className="order-id">#{order.id.slice(-6)}</div>
                                    <div className="order-supplier">{order.supplier}</div>
                                    <div className="order-date">{order.date}</div>
                                </div>
                                <span className={`order-status ${getStatusClass(order.status)}`}>
                                    {getStatusLabel(order.status)}
                                </span>
                            </div>

                            <div className="order-items">
                                {order.items.map((item, idx) => (
                                    <div key={idx} className="order-item">
                                        <span>{item.quantity}x {item.name}</span>
                                        <span>${(item.quantity * item.price).toLocaleString()}</span>
                                    </div>
                                ))}
                            </div>

                            <div className="order-total">
                                Total: ${order.total.toLocaleString()}
                            </div>

                            <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'flex-end' }}>
                                {order.status !== 'Received' && (
                                    <button
                                        className="btn btn-sm btn-success"
                                        onClick={() => receiveOrder(order.id)}
                                    >
                                        Confirmar Recepción
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                    {purchaseOrders.length === 0 && <p className="text-gray-500">No hay órdenes de compra.</p>}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-md">
                    {suppliers.map(s => (
                        <div key={s.id} className="card">
                            <h3 className="font-bold text-lg">{s.name}</h3>
                            <div className="text-secondary text-sm mt-2 space-y-1">
                                <p><strong>RFC:</strong> {s.rfc || 'N/A'}</p>
                                <p><strong>Tel:</strong> {s.phone || 'N/A'}</p>
                                <p><strong>Email:</strong> {s.contact_email || 'N/A'}</p>
                                <p><strong>Dirección:</strong> {s.address || ''} {s.city ? `, ${s.city}` : ''} {s.state ? `, ${s.state}` : ''}</p>
                                <p><strong>Crédito:</strong> {s.credit_days} días</p>
                            </div>
                            {s.documents && s.documents.length > 0 && (
                                <div className="mt-3 pt-3 border-t">
                                    <p className="text-xs font-bold mb-1">Documentación:</p>
                                    <ul className="text-xs text-primary-600">
                                        {s.documents.map((d, i) => (
                                            <li key={i}>• {d.type} ({d.name})</li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {isModalOpen && (
                <div className="modal-overlay">
                    <div className="modal">
                        <div className="modal-header">
                            <h2>Nueva Orden de Compra</h2>
                            <button className="btn btn-icon" onClick={() => setIsModalOpen(false)}>×</button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="modal-body">
                                <label className="input-label">Proveedor</label>
                                {/* Use Select if suppliers exist, otherwise allow typing or hybrid */}
                                {suppliers.length > 0 ? (
                                    <>
                                        <select
                                            className="input mb-4"
                                            required
                                            value={supplierId}
                                            onChange={e => {
                                                const id = e.target.value;
                                                setSupplierId(id);
                                                const s = suppliers.find(sup => sup.id === id);
                                                setSupplier(s ? s.name : '');
                                            }}
                                        >
                                            <option value="">Seleccionar Proveedor</option>
                                            {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                        </select>
                                        <div className="text-right text-xs -mt-3 mb-4">
                                            <button type="button" className="text-primary-600 hover:underline" onClick={() => { setIsModalOpen(false); setSupplierForm({}); setShowSupplierModal(true); }}>
                                                + Registrar Nuevo Proveedor
                                            </button>
                                        </div>
                                    </>
                                ) : (
                                    <input
                                        className="input mb-4"
                                        placeholder="Nombre del Proveedor"
                                        value={supplier}
                                        onChange={(e) => setSupplier(e.target.value)}
                                        required
                                    />
                                )}

                                <div className="p-4 bg-gray-50 rounded mb-4">
                                    <h4>Agregar Productos</h4>
                                    <div className="flex gap-2 mt-2">
                                        <select
                                            className="input"
                                            value={selectedProduct}
                                            onChange={(e) => setSelectedProduct(e.target.value)}
                                        >
                                            <option value="">Seleccionar Producto</option>
                                            {products.map(p => (
                                                <option key={p.id} value={p.id}>{p.name} - ${p.price}</option>
                                            ))}
                                        </select>
                                        <input
                                            type="number"
                                            className="input w-24"
                                            value={quantity}
                                            onChange={(e) => setQuantity(e.target.value)}
                                            min="1"
                                        />
                                        <button type="button" className="btn btn-secondary" onClick={handleAddItem}>Agregar</button>
                                    </div>
                                </div>

                                <div className="max-h-60 overflow-y-auto mb-4">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="text-left border-b">
                                                <th className="py-2">Producto</th>
                                                <th className="py-2">Cant</th>
                                                <th className="py-2">Precio</th>
                                                <th className="py-2">Total</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {orderItems.map((item, idx) => (
                                                <tr key={idx} className="border-b">
                                                    <td className="py-2">{item.name}</td>
                                                    <td className="py-2">{item.quantity}</td>
                                                    <td className="py-2">${item.price}</td>
                                                    <td className="py-2">${item.quantity * item.price}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>Cancelar</button>
                                <button type="submit" className="btn btn-primary" disabled={orderItems.length === 0}>Generar Orden</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {showSupplierModal && (
                <div className="modal-overlay">
                    <div className="modal">
                        <div className="modal-header">
                            <h2>Nuevo Proveedor</h2>
                            <button className="btn btn-icon" onClick={() => setShowSupplierModal(false)}>×</button>
                        </div>
                        <form onSubmit={handleSupplierSubmit}>
                            <div className="modal-body grid grid-cols-2 gap-4">
                                <div className="col-span-2">
                                    <label className="input-label">Razón Social / Nombre</label>
                                    <input className="input" required onChange={e => setSupplierForm({ ...supplierForm, name: e.target.value })} />
                                </div>
                                <div>
                                    <label className="input-label">RFC</label>
                                    <input className="input" onChange={e => setSupplierForm({ ...supplierForm, rfc: e.target.value })} />
                                </div>
                                <div>
                                    <label className="input-label">Días de Crédito</label>
                                    <input type="number" className="input" defaultValue={30} onChange={e => setSupplierForm({ ...supplierForm, credit_days: e.target.value })} />
                                </div>
                                <div>
                                    <label className="input-label">Teléfono</label>
                                    <input className="input" onChange={e => setSupplierForm({ ...supplierForm, phone: e.target.value })} />
                                </div>
                                <div>
                                    <label className="input-label">Email</label>
                                    <input type="email" className="input" onChange={e => setSupplierForm({ ...supplierForm, contact_email: e.target.value })} />
                                </div>
                                <div className="col-span-2">
                                    <label className="input-label">Dirección</label>
                                    <input className="input" placeholder="Calle, Número, Colonia" onChange={e => setSupplierForm({ ...supplierForm, address: e.target.value })} />
                                </div>
                                <div>
                                    <label className="input-label">Ciudad</label>
                                    <input className="input" onChange={e => setSupplierForm({ ...supplierForm, city: e.target.value })} />
                                </div>
                                <div>
                                    <label className="input-label">Estado</label>
                                    <input className="input" onChange={e => setSupplierForm({ ...supplierForm, state: e.target.value })} />
                                </div>

                                <div className="col-span-2 border-t pt-4 mt-2">
                                    <h4 className="mb-2 font-bold">Documentación</h4>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="p-3 border border-dashed rounded bg-gray-50">
                                            <p className="text-xs mb-1 font-bold">Constancia Fiscal</p>
                                            <input type="file" className="text-xs" onChange={(e) => handleFileUpload(e, 'Constancia Fiscal')} />
                                        </div>
                                        <div className="p-3 border border-dashed rounded bg-gray-50">
                                            <p className="text-xs mb-1 font-bold">Comprobante Domicilio</p>
                                            <input type="file" className="text-xs" onChange={(e) => handleFileUpload(e, 'Comprobante Domicilio')} />
                                        </div>
                                        <div className="p-3 border border-dashed rounded bg-gray-50">
                                            <p className="text-xs mb-1 font-bold">Opinión Cumplimiento</p>
                                            <input type="file" className="text-xs" onChange={(e) => handleFileUpload(e, 'Opinion Cumplimiento')} />
                                        </div>
                                        <div className="p-3 border border-dashed rounded bg-gray-50">
                                            <p className="text-xs mb-1 font-bold">Carátula Bancaria</p>
                                            <input type="file" className="text-xs" onChange={(e) => handleFileUpload(e, 'Caratula Bancaria')} />
                                        </div>
                                    </div>
                                    {supplierForm.documents?.length > 0 && (
                                        <div className="mt-2 text-xs text-success-600">
                                            {supplierForm.documents.length} archivos seleccionados
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowSupplierModal(false)}>Cancelar</button>
                                <button type="submit" className="btn btn-primary">Guardar Proveedor</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
