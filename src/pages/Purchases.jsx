import { useState } from 'react';
import { useData } from '../context/DataContext';
import './Purchases.css';

export default function Purchases() {
    const { purchaseOrders, products, addPurchaseOrder, receiveOrder } = useData();
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Form state
    const [supplier, setSupplier] = useState('');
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
            supplier,
            items: orderItems,
            date: new Date().toISOString().split('T')[0]
        };
        addPurchaseOrder(newOrder);
        setIsModalOpen(false);
        setSupplier('');
        setOrderItems([]);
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

    return (
        <div className="purchases-page page-enter">
            <div className="inventory-header">
                <div>
                    <h1>Compras</h1>
                    <p>Órdenes de compra y recepción de materiales</p>
                </div>
                <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
                    + Nueva Orden
                </button>
            </div>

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
            </div>

            {isModalOpen && (
                <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2 className="modal-title">Nueva Orden de Compra</h2>
                            <button className="close-btn" onClick={() => setIsModalOpen(false)}>×</button>
                        </div>
                        <div className="modal-body">
                            <div className="form-group" style={{ marginBottom: '1rem' }}>
                                <label className="input-label">Proveedor</label>
                                <input
                                    type="text"
                                    className="input"
                                    value={supplier}
                                    onChange={e => setSupplier(e.target.value)}
                                    placeholder="Nombre del proveedor"
                                />
                            </div>

                            <div style={{ background: '#f9fafb', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>
                                <h4 style={{ marginBottom: '0.5rem' }}>Agregar Productos</h4>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <select
                                        className="input"
                                        value={selectedProduct}
                                        onChange={e => setSelectedProduct(e.target.value)}
                                        style={{ flex: 2 }}
                                    >
                                        <option value="">Seleccionar producto...</option>
                                        {products.map(p => (
                                            <option key={p.id} value={p.id}>{p.name}</option>
                                        ))}
                                    </select>
                                    <input
                                        type="number"
                                        className="input"
                                        value={quantity}
                                        onChange={e => setQuantity(e.target.value)}
                                        min="1"
                                        style={{ flex: 1 }}
                                    />
                                    <button className="btn btn-outline" onClick={handleAddItem}>Agregar</button>
                                </div>
                            </div>

                            <div style={{ marginBottom: '1rem' }}>
                                <h4>Items:</h4>
                                <ul style={{ listStyle: 'none', padding: 0 }}>
                                    {orderItems.map((item, idx) => (
                                        <li key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid #eee' }}>
                                            <span>{item.quantity}x {item.name}</span>
                                            <span>${(item.quantity * item.price).toLocaleString()}</span>
                                        </li>
                                    ))}
                                </ul>
                                <div style={{ textAlign: 'right', fontWeight: 'bold' }}>
                                    Total Estimado: ${orderItems.reduce((sum, item) => sum + (item.quantity * item.price), 0).toLocaleString()}
                                </div>
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-ghost" onClick={() => setIsModalOpen(false)}>Cancelar</button>
                            <button className="btn btn-primary" onClick={handleSubmit} disabled={!supplier || orderItems.length === 0}>Generar Orden</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
