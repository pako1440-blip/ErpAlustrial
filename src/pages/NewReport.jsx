import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import CameraCapture from '../components/CameraCapture';
import PhotoCard from '../components/PhotoCard';
import PdfGenerator from '../components/PdfGenerator';
import './NewReport.css';

export default function NewReport() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const { projects, addReport, addPhoto } = useData();

    const [title, setTitle] = useState('');
    const [selectedProject, setSelectedProject] = useState('');
    const [reporterName, setReporterName] = useState(user?.name || '');
    const [quoteNumber, setQuoteNumber] = useState('');
    const [progress, setProgress] = useState('');
    const [discipline, setDiscipline] = useState('');

    const [photos, setPhotos] = useState([]);
    const [showCamera, setShowCamera] = useState(false);
    const [saving, setSaving] = useState(false);

    const handleCapture = (photoData) => {
        const newPhoto = {
            ...photoData,
            id: 'temp-' + Date.now(),
            comment: ''
        };
        setPhotos(prev => [...prev, newPhoto]);
        setShowCamera(false);
    };

    const handleUpdateComment = (photoId, comment) => {
        setPhotos(prev => prev.map(p =>
            p.id === photoId ? { ...p, comment } : p
        ));
    };

    const handleDeletePhoto = (photoId) => {
        setPhotos(prev => prev.filter(p => p.id !== photoId));
    };

    const handleSaveReport = async () => {
        if (!title.trim() || !selectedProject || !reporterName.trim() || !progress || photos.length === 0) {
            alert('Por favor completa todos los campos requeridos (marcados con *) y agrega al menos una foto');
            return;
        }

        setSaving(true);

        try {
            // Crear reporte
            const newReport = await addReport({
                title: title.trim(),
                project_id: selectedProject,
                reporter_name: reporterName.trim(),
                quote_number: quoteNumber.trim(),
                progress: parseFloat(progress) || 0,
                discipline: discipline.trim()
            });

            // Agregar fotos al reporte
            const photoPromises = photos.map(photo =>
                addPhoto({
                    report_id: newReport.id,
                    image_url: photo.image_url,
                    comment: photo.comment,
                    captured_at: photo.captured_at
                })
            );

            await Promise.all(photoPromises);

            navigate(`/reports/${newReport.id}`);
        } catch (error) {
            console.error('Error al guardar:', error);
            alert('Error al guardar el reporte: ' + (error.message || JSON.stringify(error)));
        } finally {
            setSaving(false);
        }
    };

    const getProjectName = () => {
        const project = projects.find(p => p.id === selectedProject);
        return project?.name || '';
    };

    const reportData = {
        title,
        projectName: getProjectName(),
        reporterName,
        quoteNumber,
        progress,
        discipline,
        photos,
        createdAt: new Date().toISOString()
    };

    return (
        <div className="new-report page-enter">
            <header className="page-header">
                <div>
                    <h1>Nuevo Reporte</h1>
                    <p>Crea un reporte fotográfico de avance de obra</p>
                </div>
            </header>

            {/* Formulario de información */}
            <section className="report-form card">
                <h2>Información del Reporte</h2>

                <div className="form-grid">
                    <div className="input-group">
                        <label className="input-label">Título del Reporte *</label>
                        <input
                            type="text"
                            className="input"
                            placeholder="Ej: Avance de obra - Semana 5"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                        />
                    </div>

                    <div className="input-group">
                        <label className="input-label">Proyecto *</label>
                        <select
                            className="input"
                            value={selectedProject}
                            onChange={(e) => setSelectedProject(e.target.value)}
                        >
                            <option value="">Selecciona un proyecto</option>
                            {projects.map(project => (
                                <option key={project.id} value={project.id}>
                                    {project.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="input-group">
                        <label className="input-label">Realizado por *</label>
                        <input
                            type="text"
                            className="input"
                            placeholder="Nombre del responsable"
                            value={reporterName}
                            onChange={(e) => setReporterName(e.target.value)}
                        />
                    </div>

                    <div className="input-group">
                        <label className="input-label">Número de Cotización</label>
                        <input
                            type="text"
                            className="input"
                            placeholder="Ej: COT-2024-001"
                            value={quoteNumber}
                            onChange={(e) => setQuoteNumber(e.target.value)}
                        />
                    </div>

                    <div className="input-group">
                        <label className="input-label">Disciplina</label>
                        <select
                            className="input"
                            value={discipline}
                            onChange={(e) => setDiscipline(e.target.value)}
                        >
                            <option value="">Selecciona una disciplina</option>
                            <option value="Civil">Obra Civil</option>
                            <option value="Estructura">Estructura Metálica</option>
                            <option value="Instalaciones">Instalaciones</option>
                            <option value="Acabados">Acabados</option>
                            <option value="Otros">Otros</option>
                        </select>
                    </div>

                    <div className="input-group">
                        <label className="input-label">Avance Real (%) *</label>
                        <div className="progress-input-wrapper">
                            <input
                                type="number"
                                className="input"
                                placeholder="0"
                                min="0"
                                max="100"
                                step="0.1"
                                value={progress}
                                onChange={(e) => setProgress(e.target.value)}
                            />
                            <span className="input-suffix">%</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Sección de fotos */}
            <section className="photos-section">
                <div className="section-header">
                    <h2>Fotografías ({photos.length})</h2>
                    <button
                        className="btn btn-primary"
                        onClick={() => setShowCamera(true)}
                    >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                            <circle cx="12" cy="13" r="4" />
                        </svg>
                        Agregar Foto
                    </button>
                </div>

                {showCamera && (
                    <CameraCapture
                        onCapture={handleCapture}
                        onClose={() => setShowCamera(false)}
                    />
                )}

                {photos.length > 0 ? (
                    <div className="photo-grid">
                        {photos.map((photo, index) => (
                            <PhotoCard
                                key={photo.id}
                                photo={photo}
                                index={index}
                                onUpdateComment={handleUpdateComment}
                                onDelete={handleDeletePhoto}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="empty-photos card">
                        <div className="empty-state-icon">
                            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                                <circle cx="12" cy="13" r="4" />
                            </svg>
                        </div>
                        <h3 className="empty-state-title">Sin fotografías</h3>
                        <p className="empty-state-description">
                            Agrega fotos para documentar el avance del proyecto
                        </p>
                        <button
                            className="btn btn-primary"
                            onClick={() => setShowCamera(true)}
                        >
                            Capturar Primera Foto
                        </button>
                    </div>
                )}
            </section>

            {/* Acciones */}
            <section className="report-actions">
                <div className="actions-left">
                    <button
                        className="btn btn-secondary"
                        onClick={() => navigate(-1)}
                    >
                        Cancelar
                    </button>
                </div>
                <div className="actions-right">
                    <PdfGenerator
                        reportData={reportData}
                        disabled={photos.length === 0}
                    />
                    <button
                        className="btn btn-primary btn-lg"
                        onClick={handleSaveReport}
                        disabled={saving || !title.trim() || !selectedProject || photos.length === 0}
                    >
                        {saving ? (
                            <>
                                <div className="loader loader-sm" />
                                Guardando...
                            </>
                        ) : (
                            <>
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                                    <polyline points="17 21 17 13 7 13 7 21" />
                                    <polyline points="7 3 7 8 15 8" />
                                </svg>
                                Guardar Reporte
                            </>
                        )}
                    </button>
                </div>
            </section>
        </div>
    );
}
