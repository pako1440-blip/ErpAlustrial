import { useState } from 'react';
import { useData } from '../context/DataContext';
import './Inventory.css';

export default function Inventory() {
    const { products, addProduct, updateProduct, deleteProduct } = useData();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        sku: '',
        category: '',
        quantity: 0,
        unit: '',
        price: 0,
        minStock: 0
    });

    const resetForm = () => {
        setFormData({
            name: '',
            sku: '',
            category: '',
            quantity: 0,
            unit: '',
            price: 0,
            minStock: 0
        });
        setEditingId(null);
    };

    const handleOpenModal = (product = null) => {
        if (product) {
            setFormData(product);
            setEditingId(product.id);
        } else {
            resetForm();
        }
        setIsModalOpen(true);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editingId) {
            updateProduct(editingId, formData);
        } else {
            addProduct(formData);
        }
        setIsModalOpen(false);
        resetForm();
    };

    const handleDelete = (id) => {
        if (confirm('¿Eliminar este producto?')) {
            deleteProduct(id);
        }
    };

    const getStockStatus = (quantity, minStock) => {
        if (quantity <= minStock) return 'stock-low';
        if (quantity <= minStock * 1.5) return 'stock-warning';
        return 'stock-ok';
    };

    return (
        <div className="inventory-page page-enter">
            <div className="inventory-header">
                <div>
                    <h1>Inventario</h1>
                    <p>Gestión de productos y control de stock</p>
                </div>
                <button className="btn btn-primary" onClick={() => handleOpenModal()}>
                    + Nuevo Producto
                </button>
            </div>

            <div className="inventory-table-container">
                <table className="inventory-table">
                    <thead>
                        <tr>
                            <th>Producto</th>
                            <th>SKU</th>
                            <th>Categoría</th>
                            <th>Existencia</th>
                            <th>Unidad</th>
                            <th>Estado</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {products.map(product => (
                            <tr key={product.id}>
                                <td style={{ fontWeight: 500 }}>{product.name}</td>
                                <td style={{ fontFamily: 'monospace', color: '#6b7280' }}>{product.sku}</td>
                                <td>{product.category}</td>
                                <td>{product.quantity}</td>
                                <td>{product.unit}</td>
                                <td>
                                    <span className={`stock-badge ${getStockStatus(product.quantity, product.minStock)}`}>
                                        {product.quantity <= product.minStock ? 'Bajo Stock' : 'Disponible'}
                                    </span>
                                </td>
                                <td>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <button className="btn btn-sm btn-ghost" onClick={() => handleOpenModal(product)}>
                                            Editar
                                        </button>
                                        <button className="btn btn-sm btn-ghost" style={{ color: '#ef4444' }} onClick={() => handleDelete(product.id)}>
                                            Eliminar
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {isModalOpen && (
                <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2 className="modal-title">{editingId ? 'Editar Producto' : 'Nuevo Producto'}</h2>
                            <button className="close-btn" onClick={() => setIsModalOpen(false)}>×</button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="modal-body">
                                <div className="form-grid">
                                    <div className="input-group">
                                        <label className="input-label" htmlFor="name">Nombre</label>
                                        <input id="name" type="text" className="input" required
                                            value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label" htmlFor="sku">SKU</label>
                                        <input id="sku" type="text" className="input" required
                                            value={formData.sku} onChange={e => setFormData({ ...formData, sku: e.target.value })} />
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label" htmlFor="category">Categoría</label>
                                        <input id="category" type="text" className="input"
                                            value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} />
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label" htmlFor="unit">Unidad</label>
                                        <input id="unit" type="text" className="input" placeholder="pza, kg, m3"
                                            value={formData.unit} onChange={e => setFormData({ ...formData, unit: e.target.value })} />
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label" htmlFor="quantity">Cantidad Inicial</label>
                                        <input id="quantity" type="number" className="input" min="0"
                                            value={formData.quantity} onChange={e => setFormData({ ...formData, quantity: Number(e.target.value) })} />
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label" htmlFor="minStock">Stock Mínimo</label>
                                        <input id="minStock" type="number" className="input" min="0"
                                            value={formData.minStock} onChange={e => setFormData({ ...formData, minStock: Number(e.target.value) })} />
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label" htmlFor="price">Precio Unitario Est.</label>
                                        <input id="price" type="number" className="input" min="0" step="0.01"
                                            value={formData.price} onChange={e => setFormData({ ...formData, price: Number(e.target.value) })} />
                                    </div>
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-ghost" onClick={() => setIsModalOpen(false)}>Cancelar</button>
                                <button type="submit" className="btn btn-primary">Guardar</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
