import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import './Attendance.css';

export default function Attendance() {
    const { users, attendance, getUserName } = useData();
    const navigate = useNavigate();

    // Get today's date string YYYY-MM-DD
    const today = new Date().toISOString().split('T')[0];

    // Filter attendance for today
    const todaysAttendance = attendance.filter(a => a.date === today);

    // Calculate stats
    const stats = {
        present: todaysAttendance.filter(a => a.status === 'present').length,
        late: todaysAttendance.filter(a => a.status === 'late').length,
        absent: users.length - todaysAttendance.length // Simplified assumption
    };

    const getStatusBadge = (record) => {
        if (!record) return <span className="badge badge-absent">Ausente</span>;
        if (record.status === 'late') return <span className="badge badge-late">Retardo</span>;
        if (record.check_out) return <span className="badge badge-complete">Completo</span>;
        return <span className="badge badge-present">Presente</span>;
    };

    const formatTime = (isoString) => {
        if (!isoString) return '--:--';
        return new Date(isoString).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
    };

    return (
        <div className="attendance-page page-enter">
            <header className="attendance-header">
                <h1>Control de Asistencia</h1>
                <p>{new Date().toLocaleDateString('es-MX', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
            </header>

            <div className="stats-grid">
                <div className="stat-card">
                    <span className="stat-value text-success">{stats.present}</span>
                    <span className="stat-label">Presentes</span>
                </div>
                <div className="stat-card">
                    <span className="stat-value text-warning">{stats.late}</span>
                    <span className="stat-label">Retardos</span>
                </div>
                <div className="stat-card">
                    <span className="stat-value text-danger">{stats.absent}</span>
                    <span className="stat-label">Ausentes</span>
                </div>
            </div>

            <div className="attendance-list-container">
                <h3>Registro del Día</h3>
                <div className="attendance-list">
                    {users.map(user => {
                        const record = todaysAttendance.find(a => a.user_id === user.id);
                        return (
                            <div key={user.id} className="attendance-card">
                                <div className="user-info">
                                    <div className="user-avatar-small">
                                        {user.name.charAt(0)}
                                    </div>
                                    <div className="user-details">
                                        <span className="user-name">{user.name}</span>
                                        <span className="user-role">{user.role}</span>
                                    </div>
                                </div>
                                <div className="attendance-times">
                                    <div className="time-block">
                                        <span className="time-label">Entrada</span>
                                        <span className={`time-value ${record ? '' : 'text-muted'}`}>
                                            {record ? formatTime(record.check_in) : '--:--'}
                                        </span>
                                    </div>
                                    <div className="time-block">
                                        <span className="time-label">Salida</span>
                                        <span className={`time-value ${record?.check_out ? '' : 'text-muted'}`}>
                                            {record?.check_out ? formatTime(record.check_out) : '--:--'}
                                        </span>
                                    </div>
                                </div>
                                <div className="attendance-status">
                                    {getStatusBadge(record)}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            <Link to="/attendance/action" className="fab-add-task" title="Registrar Entrada/Salida">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 4v16m8-8H4" />
                </svg>
            </Link>
        </div>
    );
}
