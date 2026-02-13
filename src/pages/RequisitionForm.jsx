import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import './RequisitionForm.css';

export default function RequisitionForm() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useData(); // Or AuthContext
    const { addRequisition, updateRequisition, requisitions, projects } = useData();

    const [formData, setFormData] = useState({
        type: 'Material', // Material, Viatico, Service
        project_id: '',
        priority: 'Normal',
        description: '',
        department: '',
        required_date: '',
        // Viatico specific
        destination: '',
        start_date: '',
        end_date: '',
    });

    const [items, setItems] = useState([]);
    const [currentItem, setCurrentItem] = useState({
        description: '',
        quantity: 1,
        unit: 'pza',
        estimated_cost: 0,
        notes: ''
    });

    useEffect(() => {
        if (id) {
            const req = requisitions.find(r => r.id === id);
            if (req) {
                setFormData({
                    type: req.type,
                    project_id: req.project_id || '',
                    priority: req.priority,
                    description: req.description,
                    department: req.department || '',
                    required_date: req.required_date || '',
                    destination: req.destination || '', // If we stored these in description or separate fields
                });
                if (req.items) {
                    setItems(req.items.map(i => ({ ...i, estimated_cost: parseFloat(i.estimated_cost) })));
                }
            }
        }
    }, [id, requisitions]);

    const handleAddItem = () => {
        if (!currentItem.description) return;
        setItems([...items, { ...currentItem, id: Date.now() }]); // Temp ID
        setCurrentItem({
            description: '',
            quantity: 1,
            unit: 'pza',
            estimated_cost: 0,
            notes: ''
        });
    };

    const handleRemoveItem = (index) => {
        setItems(items.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const dataToSave = {
            ...formData,
            items
        };

        // Append specific logic for types if needed (e.g., merging destination into description)
        if (formData.type === 'Viatico') {
            // For simplicity, just ensure description contains the context
            if (!dataToSave.description.includes(formData.destination)) {
                dataToSave.description = `Viaje a ${formData.destination} (${formData.start_date} - ${formData.end_date}). ${dataToSave.description}`;
            }
        }

        try {
            if (id) {
                await updateRequisition(id, dataToSave);
            } else {
                await addRequisition({ ...dataToSave, requester_id: user?.id });
            }
            navigate('/requisitions');
        } catch (error) {
            console.error(error);
            alert('Error al guardar requisición: ' + error.message);
        }
    };

    return (
        <div className="page-enter" style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
            <div className="card">
                <h2>{id ? 'Editar' : 'Nueva'} Requisición</h2>

                <div className="form-grid">
                    <div className="form-group">
                        <label>Tipo</label>
                        <select
                            className="input"
                            value={formData.type}
                            onChange={e => setFormData({ ...formData, type: e.target.value })}
                        >
                            <option value="Material">Material</option>
                            <option value="Viatico">Viáticos / Viaje</option>
                            <option value="Service">Servicio</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Proyecto (Opcional)</label>
                        <select
                            className="input"
                            value={formData.project_id}
                            onChange={e => setFormData({ ...formData, project_id: e.target.value })}
                        >
                            <option value="">-- General / Interno --</option>
                            {projects.map(p => (
                                <option key={p.id} value={p.id}>{p.name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Prioridad</label>
                        <select
                            className="input"
                            value={formData.priority}
                            onChange={e => setFormData({ ...formData, priority: e.target.value })}
                        >
                            <option value="Normal">Normal</option>
                            <option value="Urgent">Urgente</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Fecha Requerida</label>
                        <input
                            type="date"
                            className="input"
                            value={formData.required_date}
                            onChange={e => setFormData({ ...formData, required_date: e.target.value })}
                        />
                    </div>
                </div>

                {/* Conditional Fields for Viaticos */}
                {formData.type === 'Viatico' && (
                    <div className="form-grid" style={{ marginTop: '1rem', background: '#f8f9fa', padding: '1rem', borderRadius: '8px' }}>
                        <div className="form-group">
                            <label>Destino</label>
                            <input
                                type="text" className="input" placeholder="Ciudad / Cliente"
                                value={formData.destination}
                                onChange={e => setFormData({ ...formData, destination: e.target.value })}
                            />
                        </div>
                        <div className="form-group">
                            <label>Desde</label>
                            <input
                                type="date" className="input"
                                value={formData.start_date}
                                onChange={e => setFormData({ ...formData, start_date: e.target.value })}
                            />
                        </div>
                        <div className="form-group">
                            <label>Hasta</label>
                            <input
                                type="date" className="input"
                                value={formData.end_date}
                                onChange={e => setFormData({ ...formData, end_date: e.target.value })}
                            />
                        </div>
                    </div>
                )}

                <div className="form-group" style={{ marginTop: '1rem' }}>
                    <label>Descripción General / Justificación</label>
                    <textarea
                        className="input"
                        rows="3"
                        value={formData.description}
                        onChange={e => setFormData({ ...formData, description: e.target.value })}
                    ></textarea>
                </div>

                {/* Items Section */}
                <div style={{ marginTop: '2rem' }}>
                    <h3>Conceptos / Items</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr auto', gap: '10px', alignItems: 'end' }}>
                        <div className="form-group">
                            <label>Descripción</label>
                            <input
                                type="text" className="input"
                                value={currentItem.description}
                                onChange={e => setCurrentItem({ ...currentItem, description: e.target.value })}
                            />
                        </div>
                        <div className="form-group">
                            <label>Cant.</label>
                            <input
                                type="number" className="input"
                                value={currentItem.quantity}
                                onChange={e => setCurrentItem({ ...currentItem, quantity: e.target.value })}
                            />
                        </div>
                        <div className="form-group">
                            <label>Unidad</label>
                            <input
                                type="text" className="input" placeholder="pza, kg..."
                                value={currentItem.unit}
                                onChange={e => setCurrentItem({ ...currentItem, unit: e.target.value })}
                            />
                        </div>
                        <div className="form-group">
                            <label>Costo Est.</label>
                            <input
                                type="number" className="input"
                                value={currentItem.estimated_cost}
                                onChange={e => setCurrentItem({ ...currentItem, estimated_cost: e.target.value })}
                            />
                        </div>
                        <button className="btn btn-secondary" type="button" onClick={handleAddItem}>+</button>
                    </div>

                    <table className="data-table" style={{ marginTop: '1rem' }}>
                        <thead>
                            <tr>
                                <th>Descripción</th>
                                <th>Cant.</th>
                                <th>Unidad</th>
                                <th>Costo Est.</th>
                                <th>Total</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.map((item, idx) => (
                                <tr key={idx}>
                                    <td>{item.description}</td>
                                    <td>{item.quantity}</td>
                                    <td>{item.unit}</td>
                                    <td>${parseFloat(item.estimated_cost).toFixed(2)}</td>
                                    <td>${(item.quantity * item.estimated_cost).toFixed(2)}</td>
                                    <td>
                                        <button className="btn-icon" type="button" onClick={() => handleRemoveItem(idx)}>🗑️</button>
                                    </td>
                                </tr>
                            ))}
                            {items.length > 0 && (
                                <tr style={{ fontWeight: 'bold' }}>
                                    <td colSpan="4" style={{ textAlign: 'right' }}>Total Estimado:</td>
                                    <td>${items.reduce((sum, i) => sum + (i.quantity * i.estimated_cost), 0).toFixed(2)}</td>
                                    <td></td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="form-footer" style={{ marginTop: '2rem', display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                    <button className="btn btn-ghost" type="button" onClick={() => navigate('/requisitions')}>Cancelar</button>
                    <button className="btn btn-primary" onClick={handleSubmit}>Guardar Requisición</button>
                </div>
            </div>
        </div>
    );
}
