import { useState } from 'react';
import { useData } from '../context/DataContext';
import './Prospects.css';

export default function Prospects() {
    const { prospects, addProspect, updateProspect, deleteProspect, scheduleSurvey, uploadSurveyReport } = useData();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSurveyModalOpen, setIsSurveyModalOpen] = useState(false);
    const [currentProspect, setCurrentProspect] = useState(null);
    const [surveyDate, setSurveyDate] = useState('');
    const [editingId, setEditingId] = useState(null);

    // Form Status
    const [formData, setFormData] = useState({
        companyName: '',
        address: '',
        phone: '',
        contactName: '',
        contactEmail: '',
        contactCell: '',
        status: 'New'
    });

    const resetForm = () => {
        setFormData({
            companyName: '',
            address: '',
            phone: '',
            contactName: '',
            contactEmail: '',
            contactCell: '',
            status: 'New'
        });
        setEditingId(null);
    };

    const handleOpenModal = (prospect = null) => {
        if (prospect) {
            setFormData(prospect);
            setEditingId(prospect.id);
        } else {
            resetForm();
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        resetForm();
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (editingId) {
            updateProspect(editingId, formData);
        } else {
            addProspect(formData);
        }

        handleCloseModal();
    };

    const handleDelete = (id, name) => {
        if (confirm(`¿Estás seguro de eliminar el prospecto "${name}"?`)) {
            deleteProspect(id);
        }
    };

    const getStatusLabel = (status) => {
        switch (status) {
            case 'New': return 'Nuevo';
            case 'Contacted': return 'Contactado';
            case 'Meeting Scheduled': return 'Cita Agendada';
            case 'Proposal Sent': return 'Propuesta Enviada';
            case 'Closed': return 'Cerrado';
            default: return status;
        }
    };

    const getStatusClass = (status) => {
        if (status === 'New') return 'status-new';
        if (status === 'Contacted') return 'status-contacted';
        if (status === 'Meeting Scheduled') return 'status-meeting';
        return '';
    };

    const handleScheduleClick = (prospect) => {
        setCurrentProspect(prospect);
        setSurveyDate('');
        setIsSurveyModalOpen(true);
    };

    const handleSurveySubmit = (e) => {
        e.preventDefault();
        if (currentProspect && surveyDate) {
            scheduleSurvey(currentProspect.id, surveyDate);
            setIsSurveyModalOpen(false);
            setSurveyDate('');
            setCurrentProspect(null);
        }
    };

    const handleFileUpload = (e, prospectId) => {
        const file = e.target.files[0];
        if (file) {
            uploadSurveyReport(prospectId, file);
        }
    };

    return (
        <div className="prospects-page page-enter">
            <header className="page-header">
                <div>
                    <h1>Prospectos</h1>
                    <p>Gestión de clientes potenciales y seguimiento</p>
                </div>
                <button
                    className="btn btn-primary"
                    onClick={() => handleOpenModal()}
                >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="12" y1="5" x2="12" y2="19" />
                        <line x1="5" y1="12" x2="19" y2="12" />
                    </svg>
                    Nuevo Prospecto
                </button>
            </header>

            {/* Prospects Grid */}
            <div className="prospects-grid">
                {prospects.map((prospect, index) => (
                    <div
                        key={prospect.id}
                        className="prospect-card"
                        style={{ animationDelay: `${index * 0.05}s` }}
                    >
                        <div className="prospect-header">
                            <div className="prospect-icon">
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M3 21h18" />
                                    <path d="M5 21V7l8-4 8 4v14" />
                                    <path d="M17 21v-8.5a1.5 1.5 0 0 0-1.5-1.5h-7a1.5 1.5 0 0 0-1.5 1.5V21" />
                                </svg>
                            </div>
                            <div className="prospect-actions">
                                <button
                                    className="btn btn-ghost btn-icon btn-sm"
                                    onClick={() => handleDelete(prospect.id, prospect.companyName)}
                                    title="Eliminar"
                                >
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <polyline points="3 6 5 6 21 6" />
                                        <path d="M19 6l-2 14H7L5 6" />
                                        <path d="M10 11v6" />
                                        <path d="M14 11v6" />
                                    </svg>
                                </button>
                            </div>
                        </div>

                        <h3 className="prospect-company">{prospect.companyName}</h3>

                        <div className="prospect-address">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                                <circle cx="12" cy="10" r="3" />
                            </svg>
                            {prospect.address}
                        </div>

                        <div className="status-badge-container" style={{ marginBottom: '1rem' }}>
                            <span className={`status-badge ${getStatusClass(prospect.status)}`}>
                                {getStatusLabel(prospect.status)}
                            </span>
                        </div>

                        <div className="prospect-details">
                            <div className="detail-item">
                                <svg className="detail-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                    <circle cx="12" cy="7" r="4" />
                                </svg>
                                <span>{prospect.contactName}</span>
                            </div>

                            {prospect.contactEmail && (
                                <div className="detail-item">
                                    <svg className="detail-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                                        <polyline points="22,6 12,13 2,6" />
                                    </svg>
                                    <a href={`mailto:${prospect.contactEmail}`} className="link-subtle">
                                        {prospect.contactEmail}
                                    </a>
                                </div>
                            )}

                            <div className="detail-item">
                                <svg className="detail-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                                </svg>
                                <span>{prospect.contactCell || prospect.phone}</span>
                            </div>
                        </div>

                        <div className="prospect-footer">
                            <div className="prospect-dates">
                                <span className="date-item">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                                        <line x1="16" y1="2" x2="16" y2="6" />
                                        <line x1="8" y1="2" x2="8" y2="6" />
                                        <line x1="3" y1="10" x2="21" y2="10" />
                                    </svg>
                                    Registro: {new Date(prospect.created_at).toLocaleDateString()}
                                </span>
                                {prospect.survey_date && (
                                    <span className="date-item survey-date">
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <circle cx="12" cy="12" r="10" />
                                            <polyline points="12 6 12 12 16 14" />
                                        </svg>
                                        Cita: {new Date(prospect.survey_date).toLocaleString()}
                                    </span>
                                )}
                            </div>

                            <div className="prospect-actions">
                                {!prospect.survey_date && (
                                    <button
                                        className="btn btn-sm btn-outline"
                                        onClick={() => handleScheduleClick(prospect)}
                                    >
                                        Agendar Levantamiento
                                    </button>
                                )}

                                {prospect.survey_date && !prospect.survey_report_url && (
                                    <label className="btn btn-sm btn-outline btn-upload">
                                        Subir Reporte
                                        <input
                                            type="file"
                                            accept=".pdf"
                                            style={{ display: 'none' }}
                                            onChange={(e) => handleFileUpload(e, prospect.id)}
                                        />
                                    </label>
                                )}

                                {prospect.survey_report_url && (
                                    <a
                                        href={prospect.survey_report_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="btn btn-sm btn-success"
                                    >
                                        Ver Reporte PDF
                                    </a>
                                )}

                                <button
                                    className="btn btn-ghost btn-icon btn-sm"
                                    onClick={() => handleOpenModal(prospect)}
                                    title="Editar"
                                >
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                                    </svg>
                                </button>
                                <button
                                    className="btn btn-ghost btn-icon btn-sm"
                                    onClick={() => handleDelete(prospect.id, prospect.companyName)}
                                    title="Eliminar"
                                >
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <polyline points="3 6 5 6 21 6" />
                                        <path d="M19 6l-2 14H7L5 6" />
                                        <path d="M10 11v6" />
                                        <path d="M14 11v6" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className="modal-overlay" onClick={handleCloseModal}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2 className="modal-title">{editingId ? 'Editar Prospecto' : 'Nuevo Prospecto'}</h2>
                            <button className="btn btn-icon btn-ghost" onClick={handleCloseModal}>
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <line x1="18" y1="6" x2="6" y2="18" />
                                    <line x1="6" y1="6" x2="18" y2="18" />
                                </svg>
                            </button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="modal-body">
                                <div className="form-grid">
                                    <div className="input-group">
                                        <label className="input-label">Nombre de la Empresa *</label>
                                        <input
                                            type="text"
                                            className="input"
                                            value={formData.companyName}
                                            onChange={e => setFormData({ ...formData, companyName: e.target.value })}
                                            required
                                            autoFocus
                                        />
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label">Dirección</label>
                                        <input
                                            type="text"
                                            className="input"
                                            value={formData.address}
                                            onChange={e => setFormData({ ...formData, address: e.target.value })}
                                        />
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label">Teléfono Oficina</label>
                                        <input
                                            type="tel"
                                            className="input"
                                            value={formData.phone}
                                            onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                        />
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label">Nombre de Contacto</label>
                                        <input
                                            type="text"
                                            className="input"
                                            value={formData.contactName}
                                            onChange={e => setFormData({ ...formData, contactName: e.target.value })}
                                        />
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label">Email</label>
                                        <input
                                            type="email"
                                            className="input"
                                            value={formData.contactEmail}
                                            onChange={e => setFormData({ ...formData, contactEmail: e.target.value })}
                                        />
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label">Celular</label>
                                        <input
                                            type="tel"
                                            className="input"
                                            value={formData.contactCell}
                                            onChange={e => setFormData({ ...formData, contactCell: e.target.value })}
                                        />
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label">Estatus</label>
                                        <select
                                            className="input"
                                            value={formData.status}
                                            onChange={e => setFormData({ ...formData, status: e.target.value })}
                                        >
                                            <option value="New">Nuevo</option>
                                            <option value="Contacted">Contactado</option>
                                            <option value="Meeting Scheduled">Cita Agendada</option>
                                            <option value="Proposal Sent">Propuesta Enviada</option>
                                            <option value="Closed">Cerrado</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-ghost" onClick={handleCloseModal}>Cancelar</button>
                                <button type="submit" className="btn btn-primary">{editingId ? 'Guardar Cambios' : 'Crear Prospecto'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal para Agendar Levantamiento */}
            {isSurveyModalOpen && (
                <div className="modal-overlay">
                    <div className="modal">
                        <div className="modal-header">
                            <h2>Agendar Levantamiento</h2>
                            <button className="close-btn" onClick={() => setIsSurveyModalOpen(false)}>×</button>
                        </div>
                        <form onSubmit={handleSurveySubmit}>
                            <div className="form-group">
                                <label htmlFor="survey-date">Fecha y Hora</label>
                                <input
                                    id="survey-date"
                                    type="datetime-local"
                                    className="input"
                                    value={surveyDate}
                                    onChange={(e) => setSurveyDate(e.target.value)}
                                    required
                                />
                                <small style={{ display: 'block', marginTop: '5px', color: '#666' }}>
                                    Se enviará una notificación automática al correo del contacto.
                                </small>
                            </div>
                            <div className="modal-actions">
                                <button type="button" className="btn btn-ghost" onClick={() => setIsSurveyModalOpen(false)}>
                                    Cancelar
                                </button>
                                <button type="submit" className="btn btn-primary">
                                    Confirmar Cita
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
