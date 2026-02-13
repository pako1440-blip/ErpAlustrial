import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import './Requisitions.css';

export default function Requisitions() {
    const { requisitions, loading, updateRequisition } = useData();
    const navigate = useNavigate();
    const [filterStatus, setFilterStatus] = useState('All');

    const filteredReqs = requisitions.filter(r => {
        if (filterStatus === 'All') return true;
        return r.status === filterStatus;
    });

    const getStatusBadge = (status) => {
        let className = 'status-badge ';
        switch (status) {
            case 'Pending': className += 'status-draft'; break;
            case 'Approved': className += 'status-completed'; break; // Reusing css class
            case 'Rejected': className += 'status-late'; break;
            case 'Ordered': className += 'status-ongoing'; break;
            default: break;
        }
        return <span className={className}>{status === 'Pending' ? 'Pendiente' : status}</span>;
    };

    const handleApprove = async (e, id) => {
        e.stopPropagation();
        if (window.confirm('¿Aprobar esta requisición?')) {
            await updateRequisition(id, { status: 'Approved' });
        }
    };

    if (loading) return <div className="p-4">Cargando...</div>;

    return (
        <div className="page-enter" style={{ padding: '20px' }}>
            <div className="inventory-header">
                <div>
                    <h1>Requisiciones</h1>
                    <p>Solicitudes de materiales, servicios y viáticos</p>
                </div>
                <Link to="/requisitions/new" className="btn btn-primary">+ Nueva Requisición</Link>
            </div>

            <div className="card" style={{ marginTop: '20px' }}>
                <div style={{ display: 'flex', gap: '1rem', padding: '1rem', borderBottom: '1px solid #eee' }}>
                    <button className={`btn ${filterStatus === 'All' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setFilterStatus('All')}>Todas</button>
                    <button className={`btn ${filterStatus === 'Pending' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setFilterStatus('Pending')}>Pendientes</button>
                    <button className={`btn ${filterStatus === 'Approved' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setFilterStatus('Approved')}>Aprobadas</button>
                </div>

                <table className="data-table">
                    <thead>
                        <tr>
                            <th>Folio</th>
                            <th>Fecha</th>
                            <th>Tipo</th>
                            <th>Descripción</th>
                            <th>Prioridad</th>
                            <th>Estado</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredReqs.map(req => (
                            <tr key={req.id} onClick={() => navigate(`/requisitions/${req.id}`)} className="clickable-row">
                                <td style={{ fontWeight: 'bold' }}>{req.folio}</td>
                                <td>{new Date(req.created_at).toLocaleDateString()}</td>
                                <td>{req.type}</td>
                                <td>{req.description?.substring(0, 50)}...</td>
                                <td>
                                    <span style={{ color: req.priority === 'Urgent' ? 'red' : 'inherit', fontWeight: req.priority === 'Urgent' ? 'bold' : 'normal' }}>
                                        {req.priority === 'Urgent' ? '🔥 Urgente' : 'Normal'}
                                    </span>
                                </td>
                                <td>{getStatusBadge(req.status)}</td>
                                <td>
                                    <div className="table-actions">
                                        {req.status === 'Pending' && (
                                            <button
                                                className="btn-icon btn-ghost"
                                                title="Aprobar"
                                                onClick={(e) => handleApprove(e, req.id)}
                                                style={{ color: 'green' }}
                                            >
                                                ✓
                                            </button>
                                        )}
                                        <button className="btn-icon btn-ghost" title="Editar">✏️</button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {filteredReqs.length === 0 && (
                            <tr>
                                <td colSpan="7" style={{ textAlign: 'center', padding: '2rem' }}>No hay requisiciones encontradas</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
