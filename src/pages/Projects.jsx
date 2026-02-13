import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../context/DataContext';
import './Projects.css';

export default function Projects() {
    const { projects, addProject, updateProject, deleteProject, prospects } = useData();
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [salesperson, setSalesperson] = useState('');
    const [contact, setContact] = useState('');
    // New AR Fields
    const [clientId, setClientId] = useState('');
    const [totalValue, setTotalValue] = useState('');
    // Enhanced Fields
    const [location, setLocation] = useState('');
    const [city, setCity] = useState('');
    const [state, setState] = useState('');
    const [residentName, setResidentName] = useState('');
    const [safetyOfficer, setSafetyOfficer] = useState('');
    const [coordinatorName, setCoordinatorName] = useState('');
    const [invoiceIssueDate, setInvoiceIssueDate] = useState(new Date().toISOString().split('T')[0]);
    const [invoiceDueDate, setInvoiceDueDate] = useState('');

    // Set default due date (30 days) when issue date changes, if not set
    const handleIssueDateChange = (e) => {
        const date = e.target.value;
        setInvoiceIssueDate(date);
        if (!invoiceDueDate && date) {
            const d = new Date(date);
            d.setDate(d.getDate() + 30);
            setInvoiceDueDate(d.toISOString().split('T')[0]);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!name.trim()) return;

        const projectData = {
            name: name.trim(),
            description: description.trim(),
            salesperson: salesperson.trim(),
            contact: contact.trim(),
            location: location.trim(),
            city: city.trim(),
            state: state.trim(),
            resident_name: residentName.trim(),
            safety_officer: safetyOfficer.trim(),
            coordinator_name: coordinatorName.trim(),
            coordinator_name: coordinatorName.trim(),
            // AR integration
            client_id: clientId || null,
            total_value: parseFloat(totalValue) || 0,
            invoice_issue_date: invoiceIssueDate,
            invoice_due_date: invoiceDueDate
        };

        try {
            if (editingId) {
                await updateProject(editingId, projectData);
            } else {
                await addProject(projectData);
            }

            resetForm();
            setShowForm(false);
        } catch (error) {
            console.error('Error saving project:', error);
            alert('Error al guardar el proyecto: ' + (error.message || 'Error desconocido'));
        }
    };

    const resetForm = () => {
        setName('');
        setDescription('');
        setSalesperson('');
        setContact('');
        setLocation('');
        setCity('');
        setState('');
        setResidentName('');
        setSafetyOfficer('');
        setCoordinatorName('');
        setClientId('');
        setTotalValue('');
        setInvoiceIssueDate(new Date().toISOString().split('T')[0]);
        setInvoiceDueDate('');
        setEditingId(null);
    };

    const handleEdit = (project) => {
        setEditingId(project.id);
        setName(project.name || '');
        setDescription(project.description || '');
        setSalesperson(project.salesperson || '');
        setContact(project.contact || '');
        setLocation(project.location || '');
        setCity(project.city || '');
        setState(project.state || '');
        setResidentName(project.resident_name || '');
        setSafetyOfficer(project.safety_officer || '');
        setCoordinatorName(project.coordinator_name || '');
        setClientId(project.client_id || '');
        setTotalValue(project.total_value || '');
        // We don't necessarily edit invoice dates for existing projects unless we store them on project, 
        // but for now let's leave them as defaults or empty for updates as invoice likely already created.
        setInvoiceIssueDate(new Date().toISOString().split('T')[0]);
        setInvoiceDueDate('');

        setShowForm(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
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
                    onClick={() => {
                        if (showForm) {
                            setShowForm(false);
                            resetForm();
                        } else {
                            setShowForm(true);
                            resetForm();
                        }
                    }}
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
                    <h2>{editingId ? 'Editar Proyecto' : 'Nuevo Proyecto'}</h2>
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
                                <label className="input-label">Cliente</label>
                                <select
                                    className="input"
                                    value={clientId}
                                    onChange={(e) => setClientId(e.target.value)}
                                >
                                    <option value="">Seleccionar Cliente (Opcional)</option>
                                    {prospects.map(p => (
                                        <option key={p.id} value={p.id}>{p.companyName}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="input-group">
                                <label className="input-label">Monto del Proyecto</label>
                                <input
                                    type="number"
                                    className="input"
                                    placeholder="Total (para facturación)"
                                    value={totalValue}
                                    onChange={(e) => setTotalValue(e.target.value)}
                                />
                            </div>
                            {(clientId && totalValue > 0 && !editingId) && (
                                <>
                                    <div className="input-group">
                                        <label className="input-label">Emisión Factura</label>
                                        <input
                                            type="date"
                                            className="input"
                                            value={invoiceIssueDate}
                                            onChange={handleIssueDateChange}
                                        />
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label">Vencimiento Factura</label>
                                        <input
                                            type="date"
                                            className="input"
                                            value={invoiceDueDate}
                                            onChange={(e) => setInvoiceDueDate(e.target.value)}
                                        />
                                    </div>
                                </>
                            )}
                            <div className="input-group">
                                <label className="input-label">Dirección / Ubicación</label>
                                <input
                                    type="text"
                                    className="input"
                                    placeholder="Ubicación de la obra"
                                    value={location}
                                    onChange={(e) => setLocation(e.target.value)}
                                />
                            </div>
                            <div className="input-group">
                                <label className="input-label">Ciudad</label>
                                <input
                                    type="text"
                                    className="input"
                                    placeholder="Ciudad"
                                    value={city}
                                    onChange={(e) => setCity(e.target.value)}
                                />
                            </div>
                            <div className="input-group">
                                <label className="input-label">Estado</label>
                                <input
                                    type="text"
                                    className="input"
                                    placeholder="Estado"
                                    value={state}
                                    onChange={(e) => setState(e.target.value)}
                                />
                            </div>
                            <div className="input-group">
                                <label className="input-label">Residente de Obra</label>
                                <input
                                    type="text"
                                    className="input"
                                    placeholder="Nombre del residente"
                                    value={residentName}
                                    onChange={(e) => setResidentName(e.target.value)}
                                />
                            </div>
                            <div className="input-group">
                                <label className="input-label">Segurista</label>
                                <input
                                    type="text"
                                    className="input"
                                    placeholder="Encargado de seguridad"
                                    value={safetyOfficer}
                                    onChange={(e) => setSafetyOfficer(e.target.value)}
                                />
                            </div>
                            <div className="input-group">
                                <label className="input-label">Coordinador de Proyecto</label>
                                <input
                                    type="text"
                                    className="input"
                                    placeholder="Nombre del coordinador"
                                    value={coordinatorName}
                                    onChange={(e) => setCoordinatorName(e.target.value)}
                                />
                            </div>
                            <div className="input-group" style={{ gridColumn: 'span 2' }}>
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
                                {editingId ? 'Guardar Cambios' : 'Crear Proyecto'}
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
                                <div className="flex gap-2">
                                    <button
                                        className="btn btn-ghost btn-icon btn-sm"
                                        onClick={() => handleEdit(project)}
                                        title="Editar proyecto"
                                    >
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                                        </svg>
                                    </button>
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
                            </div>

                            <h3>{project.name}</h3>
                            {project.description && (
                                <p className="project-description">{project.description}</p>
                            )}

                            <div className="project-details-grid">
                                {(project.salesperson || project.contact || project.location || project.city || project.state || project.resident_name || project.safety_officer || project.coordinator_name) && (
                                    <div className="project-contact-info">
                                        {(project.location || project.city || project.state) && (
                                            <div className="contact-item">
                                                <span className="contact-label">Ubicación:</span>
                                                <span className="contact-value">
                                                    {[project.location, project.city, project.state].filter(Boolean).join(', ')}
                                                </span>
                                            </div>
                                        )}
                                        {project.resident_name && (
                                            <div className="contact-item">
                                                <span className="contact-label">Residente:</span>
                                                <span className="contact-value">{project.resident_name}</span>
                                            </div>
                                        )}
                                        {project.safety_officer && (
                                            <div className="contact-item">
                                                <span className="contact-label">Seguridad:</span>
                                                <span className="contact-value">{project.safety_officer}</span>
                                            </div>
                                        )}
                                        {project.coordinator_name && (
                                            <div className="contact-item">
                                                <span className="contact-label">Coordinador:</span>
                                                <span className="contact-value">{project.coordinator_name}</span>
                                            </div>
                                        )}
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
                    ))
                    }
                </div >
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
        </div >
    );
}
