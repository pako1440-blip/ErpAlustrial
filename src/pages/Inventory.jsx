import { useState } from 'react';
import { useData } from '../context/DataContext';
import './Inventory.css';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function Inventory() {
    const { products, projects, addProduct, updateProduct, deleteProduct } = useData();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [viewMode, setViewMode] = useState('master'); // 'master' or 'project'
    const [selectedProject, setSelectedProject] = useState('');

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
        const productData = {
            ...formData,
            project_id: viewMode === 'project' ? selectedProject : null
        };

        if (editingId) {
            updateProduct(editingId, productData);
        } else {
            if (viewMode === 'project' && !selectedProject) {
                alert('Selecciona un proyecto para agregar productos al inventario.');
                return;
            }
            addProduct(productData);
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

    const filteredProducts = products.filter(p => {
        if (viewMode === 'master') {
            return !p.project_id;
        } else {
            return p.project_id === selectedProject;
        }
    });

    const generatePDF = () => {
        try {
            const doc = new jsPDF();

            let title = "Inventario General";
            if (viewMode === 'project') {
                const project = projects.find(p => p.id === selectedProject);
                title = project ? `Inventario: ${project.name}` : "Inventario de Proyecto";
            }

            doc.setFontSize(18);
            doc.text(title, 14, 22);

            doc.setFontSize(11);
            doc.text(`Fecha: ${new Date().toLocaleDateString()}`, 14, 30);

            const tableColumn = ["Producto", "SKU", "Categoría", "Existencia", "Unidad", "Precio Est.", "Total", "Estado"];
            const tableRows = [];

            let totalInventoryValue = 0;

            filteredProducts.forEach(product => {
                const status = product.quantity <= product.minStock ? "Bajo Stock" : "Disponible";
                const totalValue = product.quantity * (product.price || 0);
                totalInventoryValue += totalValue;

                const productData = [
                    product.name,
                    product.sku || '-',
                    product.category || '-',
                    product.quantity,
                    product.unit || '-',
                    `$${(product.price || 0).toLocaleString()}`,
                    `$${totalValue.toLocaleString()}`,
                    status
                ];
                tableRows.push(productData);
            });

            autoTable(doc, {
                head: [tableColumn],
                body: tableRows,
                startY: 40,
                styles: { fontSize: 9 },
                headStyles: { fillColor: [79, 70, 229] }
            });

            // Add Total Value Summary
            const finalY = doc.lastAutoTable.finalY + 10;
            doc.setFontSize(12);
            doc.text(`Valor Total del Inventario: $${totalInventoryValue.toLocaleString()}`, 14, finalY);

            doc.save(`Inventario_${viewMode === 'master' ? 'General' : 'Proyecto'}_${new Date().toISOString().split('T')[0]}.pdf`);
        } catch (error) {
            console.error("Error generating PDF:", error);
            alert("Error al generar el reporte PDF. Por favor verifica los datos e intenta de nuevo.");
        }
    };

    return (
        <div className="inventory-page page-enter">
            <div className="inventory-header">
                <div>
                    <h1>Inventario</h1>
                    <p>Gestión de productos y control de stock</p>
                </div>
                <div className="inventory-controls">
                    <select
                        className="input"
                        value={viewMode}
                        onChange={(e) => {
                            setViewMode(e.target.value);
                            if (e.target.value === 'master') setSelectedProject('');
                        }}
                        style={{ width: 'auto' }}
                    >
                        <option value="master">Inventario Maestro (General)</option>
                        <option value="project">Inventario por Proyecto</option>
                    </select>

                    {viewMode === 'project' && (
                        <select
                            className="input"
                            value={selectedProject}
                            onChange={(e) => setSelectedProject(e.target.value)}
                            style={{ width: 'auto' }}
                        >
                            <option value="">-- Seleccionar Proyecto --</option>
                            {projects.map(p => (
                                <option key={p.id} value={p.id}>{p.name}</option>
                            ))}
                        </select>
                    )}

                    <button
                        className="btn btn-secondary"
                        onClick={generatePDF}
                        disabled={viewMode === 'project' && !selectedProject}
                        title="Descargar Reporte PDF"
                    >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ marginRight: '0.5rem' }}>
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                            <polyline points="7 10 12 15 17 10" />
                            <line x1="12" y1="15" x2="12" y2="3" />
                        </svg>
                        Descargar
                    </button>

                    <button
                        className="btn btn-primary"
                        onClick={() => handleOpenModal()}
                        disabled={viewMode === 'project' && !selectedProject}
                    >
                        + Nuevo Producto
                    </button>
                </div>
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
                        {filteredProducts.map(product => (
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
