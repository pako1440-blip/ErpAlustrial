import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';

export default function AttendanceAction() {
    const { users, projects, attendance, registerCheckIn, registerCheckOut } = useData();
    const navigate = useNavigate();

    // State
    const [selectedUser, setSelectedUser] = useState('');
    const [selectedProject, setSelectedProject] = useState('');
    const [actionType, setActionType] = useState('check-in'); // check-in, check-out
    const [notes, setNotes] = useState('');
    const [currentTime, setCurrentTime] = useState(new Date());

    // Update clock every second
    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const handleSave = () => {
        if (!selectedUser) {
            alert('Selecciona un usuario');
            return;
        }

        if (actionType === 'check-in' && !selectedProject) {
            alert('Selecciona un proyecto');
            return;
        }

        const timeISO = currentTime.toISOString();

        if (actionType === 'check-in') {
            registerCheckIn(selectedUser, timeISO, notes, selectedProject);
        } else {
            registerCheckOut(selectedUser, timeISO);
        }

        navigate('/attendance');
    };

    // Determine available actions based on user selection
    const getAvailableAction = (userId) => {
        if (!userId) return 'check-in'; // default

        const today = new Date().toISOString().split('T')[0];
        const record = attendance.find(a => a.user_id === userId && a.date === today);

        if (!record) return 'check-in';
        if (!record.check_out) return 'check-out';
        return 'completed';
    };

    useEffect(() => {
        if (selectedUser) {
            const nextAction = getAvailableAction(selectedUser);
            if (nextAction !== 'completed') {
                setActionType(nextAction);
            }
        }
    }, [selectedUser, attendance]);

    return (
        <div className="page-enter" style={{ maxWidth: 500, margin: '0 auto' }}>
            <header style={{ textAlign: 'center', marginBottom: 32 }}>
                <h1>Registro de Asistencia</h1>
                <div style={{ fontSize: 32, fontWeight: 700, margin: '16px 0', color: 'var(--primary-600)' }}>
                    {currentTime.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </div>
                <p>{currentTime.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
            </header>

            <div className="card" style={{ padding: 24 }}>
                <div className="input-group">
                    <label className="input-label">Colaborador</label>
                    <select
                        className="input"
                        value={selectedUser}
                        onChange={e => setSelectedUser(e.target.value)}
                    >
                        <option value="">Selecciona un usuario...</option>
                        {users.map(u => (
                            <option key={u.id} value={u.id}>{u.name}</option>
                        ))}
                    </select>
                </div>

                {selectedUser && getAvailableAction(selectedUser) === 'completed' && (
                    <div className="alert alert-success" style={{ margin: '16px 0', padding: 12, background: '#ecfdf5', color: '#047857', borderRadius: 8 }}>
                        Este usuario ya completó su registro de hoy.
                    </div>
                )}

                <div className="input-group" style={{ margin: '24px 0' }}>
                    <label className="input-label">Tipo de Registro</label>
                    <div className="tabs" style={{ display: 'flex', gap: 8, background: '#f1f5f9', padding: 4, borderRadius: 8 }}>
                        <button
                            className={`tab-btn ${actionType === 'check-in' ? 'active' : ''}`}
                            onClick={() => setActionType('check-in')}
                            disabled={getAvailableAction(selectedUser) === 'check-out'}
                            style={{ flex: 1, padding: '8px', border: 'none', background: actionType === 'check-in' ? 'white' : 'transparent', borderRadius: 6, fontWeight: 600 }}
                        >
                            Entrada
                        </button>
                        <button
                            className={`tab-btn ${actionType === 'check-out' ? 'active' : ''}`}
                            onClick={() => setActionType('check-out')}
                            disabled={getAvailableAction(selectedUser) === 'check-in'}
                            style={{ flex: 1, padding: '8px', border: 'none', background: actionType === 'check-out' ? 'white' : 'transparent', borderRadius: 6, fontWeight: 600 }}
                        >
                            Salida
                        </button>
                    </div>
                </div>

                {actionType === 'check-in' && (
                    <>
                        <div className="input-group" style={{ marginBottom: 24 }}>
                            <label className="input-label">Proyecto Asignado</label>
                            <select
                                className="input"
                                value={selectedProject}
                                onChange={e => setSelectedProject(e.target.value)}
                            >
                                <option value="">Selecciona un proyecto...</option>
                                {projects.map(p => (
                                    <option key={p.id} value={p.id}>{p.name}</option>
                                ))}
                            </select>
                        </div>

                        <div className="input-group">
                            <label className="input-label">Notas / Observaciones</label>
                            <textarea
                                className="input"
                                rows={2}
                                value={notes}
                                onChange={e => setNotes(e.target.value)}
                                placeholder="Ej: Retardo por tráfico..."
                            />
                        </div>
                    </>
                )}

                <div className="form-actions" style={{ marginTop: 32, display: 'flex', gap: 12 }}>
                    <button className="btn btn-ghost" onClick={() => navigate('/attendance')} style={{ flex: 1 }}>
                        Cancelar
                    </button>
                    <button
                        className="btn btn-primary"
                        onClick={handleSave}
                        style={{ flex: 2 }}
                        disabled={!selectedUser || getAvailableAction(selectedUser) === 'completed'}
                    >
                        Registrar {actionType === 'check-in' ? 'Entrada' : 'Salida'}
                    </button>
                </div>
            </div>
        </div>
    );
}
