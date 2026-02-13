import { useParams, useNavigate, Link } from 'react-router-dom';
import { useData } from '../context/DataContext';
import PdfGenerator from '../components/PdfGenerator';
import './ReportDetail.css';

export default function ReportDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { getReportById, getProjectById, getPhotosByReportId, deleteReport } = useData();

    const report = getReportById(id);
    const photos = getPhotosByReportId(id);
    const project = report ? getProjectById(report.project_id) : null;

    if (!report) {
        return (
            <div className="report-detail page-enter">
                <div className="empty-state card">
                    <div className="empty-state-icon">
                        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                            <circle cx="12" cy="12" r="10" />
                            <line x1="12" y1="8" x2="12" y2="12" />
                            <line x1="12" y1="16" x2="12.01" y2="16" />
                        </svg>
                    </div>
                    <h3 className="empty-state-title">Reporte no encontrado</h3>
                    <p className="empty-state-description">
                        El reporte que buscas no existe o fue eliminado
                    </p>
                    <Link to="/reports" className="btn btn-primary">
                        Ver Reportes
                    </Link>
                </div>
            </div>
        );
    }

    const handleDelete = () => {
        if (confirm(`¿Eliminar el reporte "${report.title}"?`)) {
            deleteReport(id);
            navigate('/reports');
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('es-MX', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const formatPhotoTime = (dateString) => {
        return new Date(dateString).toLocaleString('es-MX', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });
    };

    const reportData = {
        title: report.title,
        projectName: project?.name || 'Proyecto',
        photos,
        createdAt: report.created_at
    };

    return (
        <div className="report-detail page-enter">
            {/* Header */}
            <header className="detail-header">
                <button
                    className="btn btn-ghost back-button"
                    onClick={() => navigate(-1)}
                >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="15 18 9 12 15 6" />
                    </svg>
                    Volver
                </button>

                <div className="header-info">
                    <span className="header-project">{project?.name}</span>
                    <h1>{report.title}</h1>
                    <p className="header-date">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                            <line x1="16" y1="2" x2="16" y2="6" />
                            <line x1="8" y1="2" x2="8" y2="6" />
                            <line x1="3" y1="10" x2="21" y2="10" />
                        </svg>
                        {formatDate(report.created_at)}
                    </p>
                </div>

                <div className="header-actions">
                    <PdfGenerator reportData={reportData} />
                    <button
                        className="btn btn-danger"
                        onClick={handleDelete}
                    >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="3 6 5 6 21 6" />
                            <path d="M19 6l-2 14H7L5 6" />
                        </svg>
                        Eliminar
                    </button>
                </div>
            </header>

            {/* Estadísticas */}
            <div className="detail-stats">
                <div className="stat-item">
                    <span className="stat-value">{photos.length}</span>
                    <span className="stat-label">Fotografías</span>
                </div>
                <div className="stat-item">
                    <span className="stat-value">{photos.filter(p => p.comment).length}</span>
                    <span className="stat-label">Con comentario</span>
                </div>
            </div>

            {/* Galería de fotos */}
            <section className="photos-gallery">
                <h2>Fotografías del Reporte</h2>

                {photos.length > 0 ? (
                    <div className="gallery-grid">
                        {photos.map((photo, index) => (
                            <div
                                key={photo.id}
                                className="gallery-item"
                                style={{ animationDelay: `${index * 0.1}s` }}
                            >
                                <div className="gallery-image">
                                    <img src={photo.image_url} alt={`Foto ${index + 1}`} />
                                    <span className="photo-number">{index + 1}</span>
                                </div>
                                <div className="gallery-content">
                                    <div className="photo-time">
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <circle cx="12" cy="12" r="10" />
                                            <polyline points="12 6 12 12 16 14" />
                                        </svg>
                                        {formatPhotoTime(photo.captured_at)}
                                    </div>
                                    {photo.comment ? (
                                        <p className="photo-comment">{photo.comment}</p>
                                    ) : (
                                        <p className="photo-no-comment">Sin comentario</p>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="empty-state">
                        <p>Este reporte no tiene fotografías</p>
                    </div>
                )}
            </section>
        </div>
    );
}
