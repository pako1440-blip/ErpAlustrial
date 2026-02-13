import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import './TasksList.css';

export default function TasksList() {
    const { tasks, deleteTask, getProjectName, getUserName } = useData();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('pending'); // 'pending' | 'completed'

    const filteredTasks = tasks.filter(task => task.status === activeTab);

    const handleDelete = (id, e) => {
        e.stopPropagation(); // Prevent card click
        if (confirm('¿Eliminar esta tarea?')) {
            deleteTask(id);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return '';
        return new Date(dateString).toLocaleDateString('es-MX', {
            day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
        });
    };

    return (
        <div className="tasks-page page-enter">
            <header className="tasks-header">
                <h1>Mis Tareas</h1>
                <p>Gestiona y documenta actividades en obra</p>
            </header>

            <div className="tasks-tabs">
                <button
                    className={`tab-btn ${activeTab === 'pending' ? 'active' : ''}`}
                    onClick={() => setActiveTab('pending')}
                >
                    Pendientes ({tasks.filter(t => t.status === 'pending').length})
                </button>
                <button
                    className={`tab-btn ${activeTab === 'completed' ? 'active' : ''}`}
                    onClick={() => setActiveTab('completed')}
                >
                    Completadas ({tasks.filter(t => t.status === 'completed').length})
                </button>
            </div>

            <div className="tasks-list">
                {filteredTasks.length > 0 ? (
                    filteredTasks.map(task => (
                        <div key={task.id} className="task-card" onClick={() => {
                            if (task.status === 'pending') {
                                navigate(`/tasks/${task.id}/complete`);
                            }
                        }}>
                            <div className="task-images">
                                <div className="task-image">
                                    <img src={task.before_photo} alt="Antes" />
                                    <span className="image-label">Antes</span>
                                </div>
                                {task.after_photo && (
                                    <div className="task-image">
                                        <img src={task.after_photo} alt="Después" />
                                        <span className="image-label">Después</span>
                                    </div>
                                )}
                            </div>
                            <div className="task-content">
                                <div className="task-status-row">
                                    <span className="task-project-badge">
                                        {getProjectName(task.project_id)}
                                    </span>
                                    {task.assigned_to && (
                                        <span className="task-user-badge">
                                            👤 {getUserName(task.assigned_to)}
                                        </span>
                                    )}
                                </div>
                                <div className="task-status-row" style={{ marginTop: 4 }}>
                                    <span className={`badge badge-${task.status === 'completed' ? 'success' : 'warning'}`}>
                                        {task.status === 'completed' ? 'Completada' : 'Pendiente'}
                                    </span>
                                    <span className="task-date">
                                        {formatDate(task.created_at)}
                                    </span>
                                </div>

                                {(task.start_date || task.end_date) && (
                                    <div className="task-period" style={{ fontSize: 12, color: '#64748b', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                                            <line x1="16" y1="2" x2="16" y2="6" />
                                            <line x1="8" y1="2" x2="8" y2="6" />
                                            <line x1="3" y1="10" x2="21" y2="10" />
                                        </svg>
                                        <span>
                                            {task.start_date ? new Date(task.start_date).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' }) : '...'}
                                            {' - '}
                                            {task.end_date ? new Date(task.end_date).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' }) : '...'}
                                        </span>
                                    </div>
                                )}

                                <h3>{task.title}</h3>
                                <p className="task-description">{task.description}</p>

                                {/* Overdue Warning */}
                                {task.status === 'pending' && task.end_date && new Date(task.end_date) < new Date() && (
                                    <div style={{
                                        color: '#ef4444',
                                        background: '#fef2f2',
                                        padding: '8px 12px',
                                        borderRadius: '8px',
                                        marginTop: '12px',
                                        fontSize: '13px',
                                        fontWeight: 600,
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        border: '1px solid #fee2e2'
                                    }}>
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <circle cx="12" cy="12" r="10" />
                                            <line x1="12" y1="8" x2="12" y2="12" />
                                            <line x1="12" y1="16" x2="12.01" y2="16" />
                                        </svg>
                                        Tarea incompleta, tienes que completar la tarea
                                    </div>
                                )}

                                {task.status === 'completed' && (
                                    <div className="task-progress-section">
                                        <div className="progress-bar-container">
                                            <div className="progress-bar-fill" style={{ width: `${task.progress}%` }}></div>
                                        </div>
                                        <span className="progress-text">{task.progress}% Completado</span>
                                        {task.comments && (
                                            <p className="description-text" style={{ marginTop: 8, fontSize: 13, fontStyle: 'italic' }}>
                                                "{task.comments}"
                                            </p>
                                        )}
                                    </div>
                                )}

                                {task.status === 'pending' && (
                                    <div className="task-card-footer">
                                        <button className="btn btn-primary btn-sm">
                                            Completar Tarea →
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="empty-tasks">
                        <p>No hay tareas {activeTab === 'pending' ? ' pendientes' : ' completadas'}.</p>
                    </div>
                )}
            </div>

            <Link to="/tasks/new" className="fab-add-task" title="Nueva Tarea">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
            </Link>
        </div>
    );
}
