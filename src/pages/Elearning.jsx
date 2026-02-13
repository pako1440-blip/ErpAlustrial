import { useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';

export default function Elearning() {
    const { courses, userProgress, loading } = useData();
    const navigate = useNavigate();

    const calculateProgress = (course) => {
        if (!course.modules) return 0;
        let totalLessons = 0;
        let completedLessons = 0;

        course.modules.forEach(module => {
            if (module.lessons) {
                totalLessons += module.lessons.length;
                module.lessons.forEach(lesson => {
                    if (userProgress.some(p => p.lesson_id === lesson.id && p.completed)) {
                        completedLessons++;
                    }
                });
            }
        });

        if (totalLessons === 0) return 0;
        return Math.round((completedLessons / totalLessons) * 100);
    };

    if (loading) return <div className="p-4">Cargando cursos...</div>;

    return (
        <div className="page-enter" style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
            <div style={{ marginBottom: '2rem' }}>
                <h1>Centro de Capacitación</h1>
                <p>Cursos, evaluaciones y material didáctico</p>
            </div>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                gap: '2rem'
            }}>
                {courses.map(course => {
                    const progress = calculateProgress(course);
                    return (
                        <div key={course.id} className="card" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                            <div style={{ height: '160px', overflow: 'hidden', position: 'relative' }}>
                                <img
                                    src={course.cover_image || 'https://via.placeholder.com/400x200?text=Curso'}
                                    alt={course.title}
                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                />
                                {progress === 100 && (
                                    <div style={{
                                        position: 'absolute', top: 10, right: 10,
                                        background: '#10b981', color: 'white',
                                        padding: '4px 8px', borderRadius: '4px', fontWeight: 'bold', fontSize: '0.8rem'
                                    }}>
                                        ¡Completado!
                                    </div>
                                )}
                            </div>
                            <div style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                                <h3 style={{ marginBottom: '0.5rem' }}>{course.title}</h3>
                                <p style={{ fontSize: '0.9rem', color: '#666', marginBottom: '1rem', flex: 1 }}>
                                    {course.description}
                                </p>

                                <div style={{ marginBottom: '1rem' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '4px' }}>
                                        <span>Progreso</span>
                                        <span>{progress}%</span>
                                    </div>
                                    <div style={{ height: '8px', background: '#eee', borderRadius: '4px', overflow: 'hidden' }}>
                                        <div style={{
                                            width: `${progress}%`,
                                            background: 'var(--primary-500)',
                                            height: '100%',
                                            transition: 'width 0.3s ease'
                                        }} />
                                    </div>
                                </div>

                                <button
                                    className="btn btn-primary w-full"
                                    onClick={() => navigate(`/elearning/course/${course.id}`)}
                                >
                                    {progress > 0 ? 'Continuar' : 'Iniciar Curso'}
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>

            {courses.length === 0 && (
                <div className="empty-state">
                    <h3>No hay cursos asignados</h3>
                    <p>Contacta a tu administrador para más información.</p>
                </div>
            )}
        </div>
    );
}
