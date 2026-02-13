import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../context/DataContext';
import './ReportsList.css';

export default function ReportsList() {
    const { reports, projects, deleteReport } = useData();
    const [filter, setFilter] = useState('all');
    const [search, setSearch] = useState('');

    const filteredReports = reports.filter(report => {
        // Filtro por proyecto
        if (filter !== 'all' && report.project_id !== filter) return false;

        // Filtro por búsqueda
        if (search) {
            const searchLower = search.toLowerCase();
            const projectName = projects.find(p => p.id === report.project_id)?.name || '';
            return report.title.toLowerCase().includes(searchLower) ||
                projectName.toLowerCase().includes(searchLower);
        }
        return true;
    });

    const handleDelete = (id, title) => {
        if (confirm(`¿Eliminar el reporte "${title}"?`)) {
            deleteReport(id);
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('es-MX', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getProjectName = (projectId) => {
        return projects.find(p => p.id === projectId)?.name || 'Proyecto';
    };

    return (
        <div className="reports-page page-enter">
            <header className="page-header">
                <div>
                    <h1>Reportes</h1>
                    <p>Consulta y gestiona tus reportes fotográficos</p>
                </div>
                <Link to="/new-report" className="btn btn-primary">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="12" y1="5" x2="12" y2="19" />
                        <line x1="5" y1="12" x2="19" y2="12" />
                    </svg>
                    Nuevo Reporte
                </Link>
            </header>

            {/* Filtros */}
            <div className="filters-bar card">
                <div className="search-box">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="11" cy="11" r="8" />
                        <line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                    <input
                        type="text"
                        className="input"
                        placeholder="Buscar reportes..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <select
                    className="input filter-select"
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                >
                    <option value="all">Todos los proyectos</option>
                    {projects.map(project => (
                        <option key={project.id} value={project.id}>
                            {project.name}
                        </option>
                    ))}
                </select>
            </div>

            {/* Lista de reportes */}
            {filteredReports.length > 0 ? (
                <div className="reports-grid">
                    {filteredReports.map((report, index) => (
                        <div
                            key={report.id}
                            className="report-card card"
                            style={{ animationDelay: `${index * 0.05}s` }}
                        >
                            <div className="report-card-header">
                                <div className="report-icon">
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                                        <circle cx="8.5" cy="8.5" r="1.5" />
                                        <polyline points="21 15 16 10 5 21" />
                                    </svg>
                                </div>
                                <button
                                    className="btn btn-ghost btn-icon btn-sm"
                                    onClick={() => handleDelete(report.id, report.title)}
                                    title="Eliminar reporte"
                                >
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <polyline points="3 6 5 6 21 6" />
                                        <path d="M19 6l-2 14H7L5 6" />
                                    </svg>
                                </button>
                            </div>

                            <h3>{report.title}</h3>
                            <p className="report-project">{getProjectName(report.project_id)}</p>

                            <div className="report-meta">
                                <span className="badge badge-primary">
                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                                        <circle cx="8.5" cy="8.5" r="1.5" />
                                        <polyline points="21 15 16 10 5 21" />
                                    </svg>
                                    {report.photos_count} fotos
                                </span>
                                <span className="report-date">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <circle cx="12" cy="12" r="10" />
                                        <polyline points="12 6 12 12 16 14" />
                                    </svg>
                                    {formatDate(report.created_at)}
                                </span>
                            </div>

                            <div className="report-actions">
                                <Link to={`/reports/${report.id}`} className="btn btn-secondary btn-sm">
                                    Ver Detalle
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="empty-state card">
                    <div className="empty-state-icon">
                        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                            <polyline points="14 2 14 8 20 8" />
                        </svg>
                    </div>
                    <h3 className="empty-state-title">
                        {search || filter !== 'all' ? 'Sin resultados' : 'Sin reportes'}
                    </h3>
                    <p className="empty-state-description">
                        {search || filter !== 'all'
                            ? 'Intenta con otros filtros de búsqueda'
                            : 'Crea tu primer reporte fotográfico'}
                    </p>
                    {!search && filter === 'all' && (
                        <Link to="/new-report" className="btn btn-primary">
                            Crear Reporte
                        </Link>
                    )}
                </div>
            )}
        </div>
    );
}
