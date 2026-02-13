import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../context/DataContext';
import './Projects.css';

export default function Projects() {
    const { projects, addProject, deleteProject } = useData();
    const [showForm, setShowForm] = useState(false);
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [salesperson, setSalesperson] = useState('');
    const [contact, setContact] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!name.trim()) return;

        try {
            await addProject({
                name: name.trim(),
                description: description.trim(),
                salesperson: salesperson.trim(),
                contact: contact.trim()
            });

            setName('');
            setDescription('');
            setSalesperson('');
            setContact('');
            setShowForm(false);
        } catch (error) {
            console.error('Error creating project:', error);
            alert('Error al crear el proyecto: ' + (error.message || 'Error desconocido'));
        }
    };

    const handleDelete = (id, projectName) => {
        if (confirm(`¿Estás seguro de eliminar "${projectName}"? Se eliminarán todos sus reportes.`)) {
            deleteProject(id);
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('es-MX', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    };

    return (
        <div className="projects-page page-enter">
            <header className="page-header">
                <div>
                    <h1>Proyectos</h1>
                    <p>Gestiona tus proyectos de obra</p>
                </div>
                <button
                    className="btn btn-primary"
                    onClick={() => setShowForm(!showForm)}
                >
                    {showForm ? (
                        <>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <line x1="18" y1="6" x2="6" y2="18" />
                                <line x1="6" y1="6" x2="18" y2="18" />
                            </svg>
                            Cancelar
                        </>
                    ) : (
                        <>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <line x1="12" y1="5" x2="12" y2="19" />
                                <line x1="5" y1="12" x2="19" y2="12" />
                            </svg>
                            Nuevo Proyecto
                        </>
                    )}
                </button>
            </header>

            {/* Formulario de nuevo proyecto */}
            {showForm && (
                <div className="project-form card animate-slide-up">
                    <h2>Nuevo Proyecto</h2>
                    <form onSubmit={handleSubmit}>
                        <div className="form-grid">
                            <div className="input-group">
                                <label className="input-label">Nombre del Proyecto *</label>
                                <input
                                    type="text"
                                    className="input"
                                    placeholder="Ej: Edificio Residencial Torres"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    autoFocus
                                />
                            </div>
                            <div className="input-group">
                                <label className="input-label">Vendedor</label>
                                <input
                                    type="text"
                                    className="input"
                                    placeholder="Nombre del vendedor"
                                    value={salesperson}
                                    onChange={(e) => setSalesperson(e.target.value)}
                                />
                            </div>
                            <div className="input-group">
                                <label className="input-label">Contacto</label>
                                <input
                                    type="text"
                                    className="input"
                                    placeholder="Teléfono o email de contacto"
                                    value={contact}
                                    onChange={(e) => setContact(e.target.value)}
                                />
                            </div>
                            <div className="input-group">
                                <label className="input-label">Descripción</label>
                                <input
                                    type="text"
                                    className="input"
                                    placeholder="Breve descripción del proyecto"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="form-actions">
                            <button type="submit" className="btn btn-primary" disabled={!name.trim()}>
                                Crear Proyecto
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Lista de proyectos */}
            {projects.length > 0 ? (
                <div className="projects-grid">
                    {projects.map((project, index) => (
                        <div
                            key={project.id}
                            className="project-card card"
                            style={{ animationDelay: `${index * 0.05}s` }}
                        >
                            <div className="project-header">
                                <div className="project-icon">
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                                    </svg>
                                </div>
                                <button
                                    className="btn btn-ghost btn-icon btn-sm"
                                    onClick={() => handleDelete(project.id, project.name)}
                                    title="Eliminar proyecto"
                                >
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <polyline points="3 6 5 6 21 6" />
                                        <path d="M19 6l-2 14H7L5 6" />
                                        <path d="M10 11v6" />
                                        <path d="M14 11v6" />
                                        <path d="M9 6V4h6v2" />
                                    </svg>
                                </button>
                            </div>

                            <h3>{project.name}</h3>
                            {project.description && (
                                <p className="project-description">{project.description}</p>
                            )}

                            <div className="project-details-grid">
                                {(project.salesperson || project.contact) && (
                                    <div className="project-contact-info">
                                        {project.salesperson && (
                                            <div className="contact-item">
                                                <span className="contact-label">Vendedor:</span>
                                                <span className="contact-value">{project.salesperson}</span>
                                            </div>
                                        )}
                                        {project.contact && (
                                            <div className="contact-item">
                                                <span className="contact-label">Contacto:</span>
                                                <span className="contact-value">{project.contact}</span>
                                            </div>
                                        )}
                                    </div>
                                )}

                                <div className="project-meta">
                                    <span className="project-date">
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                                            <line x1="16" y1="2" x2="16" y2="6" />
                                            <line x1="8" y1="2" x2="8" y2="6" />
                                            <line x1="3" y1="10" x2="21" y2="10" />
                                        </svg>
                                        {formatDate(project.created_at)}
                                    </span>
                                    {project.progress !== undefined && (
                                        <span className="badge badge-primary">{project.progress}% avance</span>
                                    )}
                                </div>
                            </div>

                            <div className="project-actions">
                                <Link to={`/new-report?project=${project.id}`} className="btn btn-primary btn-sm">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                                        <circle cx="12" cy="13" r="4" />
                                    </svg>
                                    Nuevo Reporte
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="empty-state card">
                    <div className="empty-state-icon">
                        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                            <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                        </svg>
                    </div>
                    <h3 className="empty-state-title">Sin proyectos</h3>
                    <p className="empty-state-description">
                        Crea tu primer proyecto para comenzar a documentar avances
                    </p>
                    <button
                        className="btn btn-primary"
                        onClick={() => setShowForm(true)}
                    >
                        Crear Primer Proyecto
                    </button>
                </div>
            )}
        </div>
    );
}
