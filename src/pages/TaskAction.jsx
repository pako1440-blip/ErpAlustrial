import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useData } from '../context/DataContext';
import CameraCapture from '../components/CameraCapture';
import './TaskAction.css';

export default function TaskAction() {
    const { id } = useParams(); // If ID exists, we are COMPLETING a task. If not, creating NEW.
    const isCompleting = !!id;
    const navigate = useNavigate();
    const { tasks, projects, users, addTask, completeTask } = useData();

    // State
    const [task, setTask] = useState(null);
    const [projectId, setProjectId] = useState('');
    const [assignedTo, setAssignedTo] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [photo, setPhoto] = useState(null); // The new photo being taken (Before or After)
    const [progress, setProgress] = useState(100);
    const [comments, setComments] = useState('');
    const [showCamera, setShowCamera] = useState(false);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (isCompleting) {
            const foundTask = tasks.find(t => t.id === id);
            if (foundTask) {
                setTask(foundTask);
                setTitle(foundTask.title); // Read-only in complete mode usually
                setProjectId(foundTask.project_id || '');
                setAssignedTo(foundTask.assigned_to || '');
                setStartDate(foundTask.start_date || '');
                setEndDate(foundTask.end_date || '');
            } else {
                navigate('/tasks');
            }
        }
    }, [id, tasks, navigate, isCompleting]);


    const handleCapture = (photoData) => {
        setPhoto(photoData.image_url);
        setShowCamera(false);
    };

    const handleSave = async () => {
        if (!photo) {
            alert('Por favor toma una fotografía para documentar.');
            return;
        }

        setSaving(true);
        try {
            if (isCompleting) {
                // Complete existing task
                completeTask(id, {
                    after_photo: photo,
                    progress: parseInt(progress),
                    comments: comments
                });
            } else {
                // Create new task
                if (!projectId) {
                    alert('Debes seleccionar un proyecto');
                    setSaving(false);
                    return;
                }
                if (!title.trim()) {
                    alert('El título es obligatorio');
                    setSaving(false);
                    return;
                }
                addTask({
                    project_id: projectId,
                    assigned_to: assignedTo || null,
                    start_date: startDate || null,
                    end_date: endDate || null,
                    title: title.trim(),
                    description: description.trim(),
                    before_photo: photo
                });
            }
            navigate('/tasks');
        } catch (error) {
            console.error(error);
            alert('Error al guardar');
        } finally {
            setSaving(false);
        }
    };

    if (isCompleting && !task) return <div>Cargando...</div>;

    return (
        <div className="task-action-page page-enter">
            <header className="action-header">
                <h1>{isCompleting ? 'Completar Tarea' : 'Nueva Tarea'}</h1>
                <p>{isCompleting ? `Finalizando: ${task.title}` : 'Registra una actividad pendiente'}</p>
            </header>

            {/* Camera Section */}
            <div className="photo-capture-area">
                {showCamera ? (
                    <div className="camera-wrapper">
                        <CameraCapture onCapture={handleCapture} onClose={() => setShowCamera(false)} />
                    </div>
                ) : (
                    <div className="photo-preview-container">
                        {photo ? (
                            <div className="photo-preview">
                                <img src={photo} alt="Captura" />
                                <button className="retake-btn" onClick={() => setShowCamera(true)}>
                                    Retomar Foto {isCompleting ? 'Final' : 'Inicial'}
                                </button>
                            </div>
                        ) : (
                            <div className="photo-preview" onClick={() => setShowCamera(true)}>
                                <div className="placeholder-camera">
                                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                                        <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                                        <circle cx="12" cy="13" r="4" />
                                    </svg>
                                    <span style={{ marginTop: 8 }}>Tomar Foto {isCompleting ? 'del Trabajo Terminado' : 'Inicial (Antes)'}</span>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Form Section */}
            {!showCamera && (
                <div className="form-section animate-slide-up">
                    <div className="form-grid" style={{ gridTemplateColumns: '1fr' }}>
                        {!isCompleting ? (
                            <>
                                <div className="input-group">
                                    <label className="input-label">Proyecto *</label>
                                    <select
                                        className="input"
                                        value={projectId}
                                        onChange={e => setProjectId(e.target.value)}
                                        autoFocus
                                    >
                                        <option value="">Selecciona un proyecto...</option>
                                        {projects.map(p => (
                                            <option key={p.id} value={p.id}>
                                                {p.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Asignar a</label>
                                    <select
                                        className="input"
                                        value={assignedTo}
                                        onChange={e => setAssignedTo(e.target.value)}
                                    >
                                        <option value="">Sin asignar</option>
                                        {users.map(u => (
                                            <option key={u.id} value={u.id}>
                                                {u.name} ({u.role})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="input-group-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                                    <div className="input-group">
                                        <label className="input-label">Fecha Inicio</label>
                                        <input
                                            type="date"
                                            className="input"
                                            value={startDate}
                                            onChange={e => setStartDate(e.target.value)}
                                        />
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label">Fecha Fin</label>
                                        <input
                                            type="date"
                                            className="input"
                                            value={endDate}
                                            onChange={e => setEndDate(e.target.value)}
                                        />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Actividad *</label>
                                    <input
                                        type="text"
                                        className="input"
                                        placeholder="Ej: Reparar contacto eléctrico"
                                        value={title}
                                        onChange={e => setTitle(e.target.value)}
                                    />
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Descripción</label>
                                    <textarea
                                        className="input textarea"
                                        placeholder="Detalles adicionales..."
                                        value={description}
                                        onChange={e => setDescription(e.target.value)}
                                        rows={3}
                                    />
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="input-group">
                                    <label className="input-label">Comentarios Finales</label>
                                    <textarea
                                        className="input textarea"
                                        placeholder="¿Hubo algún problema? ¿Todo quedó bien?"
                                        value={comments}
                                        onChange={e => setComments(e.target.value)}
                                        rows={3}
                                        autoFocus
                                    />
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Porcentaje de Avance ({progress}%)</label>
                                    <input
                                        type="range"
                                        min="0"
                                        max="100"
                                        step="5"
                                        value={progress}
                                        onChange={e => setProgress(e.target.value)}
                                        className="range-input"
                                        style={{ width: '100%', marginTop: 8 }}
                                    />
                                </div>
                            </>
                        )}
                    </div>

                    <div className="form-actions">
                        <button className="btn btn-ghost" onClick={() => navigate('/tasks')}>
                            Cancelar
                        </button>
                        <button
                            className="btn btn-primary button-full"
                            onClick={handleSave}
                            disabled={saving}
                        >
                            {saving ? 'Guardando...' : (isCompleting ? 'Terminar Tarea' : 'Crear Tarea')}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
