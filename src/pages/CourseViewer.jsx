import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import './CourseViewer.css';

export default function CourseViewer() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { courses, userProgress, markLessonComplete } = useData();

    // State
    const [course, setCourse] = useState(null);
    const [activeLesson, setActiveLesson] = useState(null);

    // Quiz State
    const [quizAnswers, setQuizAnswers] = useState({});
    const [quizSubmitted, setQuizSubmitted] = useState(false);
    const [quizScore, setQuizScore] = useState(null);

    useEffect(() => {
        if (courses.length > 0 && id) {
            const foundCourse = courses.find(c => c.id === id);
            if (foundCourse) {
                setCourse(foundCourse);
                // Default to first lesson if not set
                if (!activeLesson && foundCourse.modules?.[0]?.lessons?.[0]) {
                    setActiveLesson(foundCourse.modules[0].lessons[0]);
                }
            }
        }
    }, [id, courses]);

    // Reset quiz state when lesson changes
    useEffect(() => {
        setQuizAnswers({});
        setQuizSubmitted(false);
        setQuizScore(null);
    }, [activeLesson]);

    const isLessonCompleted = (lessonId) => {
        return userProgress.some(p => p.lesson_id === lessonId && p.completed);
    };

    const handleLessonSelect = (lesson) => {
        setActiveLesson(lesson);
    };

    const handleMarkComplete = async () => {
        if (activeLesson) {
            await markLessonComplete(activeLesson.id);
        }
    };

    const handleQuizSubmit = async () => {
        if (!activeLesson.questions) return;

        let correctCount = 0;
        activeLesson.questions.forEach(q => {
            if (quizAnswers[q.id] === q.correct_answer) {
                correctCount++;
            }
        });

        const score = Math.round((correctCount / activeLesson.questions.length) * 100);
        setQuizScore(score);
        setQuizSubmitted(true);

        // Mark complete if score > 70 (arbitrary threshold) or just complete
        await markLessonComplete(activeLesson.id, score);
    };

    if (!course) return <div className="p-4">Cargando curso...</div>;

    return (
        <div className="course-viewer">
            {/* Sidebar */}
            <div className="course-sidebar">
                <div className="sidebar-header-course">
                    <button className="btn-back" onClick={() => navigate('/elearning')}>← Volver</button>
                    <h3>{course.title}</h3>
                </div>
                <div className="modules-list">
                    {course.modules?.sort((a, b) => a.order_index - b.order_index).map(module => (
                        <div key={module.id} className="module-item">
                            <div className="module-title">{module.title}</div>
                            <div className="lessons-list">
                                {module.lessons?.sort((a, b) => a.order_index - b.order_index).map(lesson => (
                                    <div
                                        key={lesson.id}
                                        className={`lesson-item ${activeLesson?.id === lesson.id ? 'active' : ''} ${isLessonCompleted(lesson.id) ? 'completed' : ''}`}
                                        onClick={() => handleLessonSelect(lesson)}
                                    >
                                        <span className="lesson-icon">
                                            {lesson.type === 'video' ? '🎥' : lesson.type === 'quiz' ? '📝' : '📄'}
                                        </span>
                                        <span className="lesson-title">{lesson.title}</span>
                                        {isLessonCompleted(lesson.id) && <span className="check-icon">✓</span>}
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Main Content */}
            <div className="course-content">
                {activeLesson ? (
                    <div className="content-wrapper">
                        <header className="lesson-header">
                            <h2>{activeLesson.title}</h2>
                            {activeLesson.type !== 'quiz' && (
                                <button
                                    className={`btn ${isLessonCompleted(activeLesson.id) ? 'btn-success' : 'btn-primary'}`}
                                    onClick={handleMarkComplete}
                                    disabled={isLessonCompleted(activeLesson.id)}
                                >
                                    {isLessonCompleted(activeLesson.id) ? 'Completado' : 'Marcar como visto'}
                                </button>
                            )}
                        </header>

                        <div className="lesson-body">
                            {activeLesson.type === 'video' && (
                                <div className="video-container">
                                    <iframe
                                        src={activeLesson.content_url}
                                        title={activeLesson.title}
                                        frameBorder="0"
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                        allowFullScreen
                                    ></iframe>
                                    <p className="description-text">{activeLesson.content_text}</p>
                                </div>
                            )}

                            {activeLesson.type === 'document' && (
                                <div className="document-container">
                                    <div className="pdf-actions">
                                        <a href={activeLesson.content_url} target="_blank" rel="noreferrer" className="btn btn-outline">
                                            Abrir PDF en nueva pestaña
                                        </a>
                                    </div>
                                    <iframe src={activeLesson.content_url} title="PDF Viewer"></iframe>
                                    <p className="description-text">{activeLesson.content_text}</p>
                                </div>
                            )}

                            {activeLesson.type === 'quiz' && (
                                <div className="quiz-container">
                                    {quizSubmitted ? (
                                        <div className="quiz-result">
                                            <h3>Resultados</h3>
                                            <div className="score-circle">
                                                <span>{quizScore}%</span>
                                            </div>
                                            <p>{quizScore >= 70 ? '¡Aprobado! Felicidades.' : 'Inténtalo de nuevo.'}</p>
                                            <button className="btn btn-primary" onClick={() => {
                                                setQuizSubmitted(false);
                                                setQuizAnswers({});
                                            }}>Reintentar</button>
                                        </div>
                                    ) : (
                                        <div className="quiz-form">
                                            {activeLesson.questions?.map((q, idx) => (
                                                <div key={q.id} className="question-block">
                                                    <h4>{idx + 1}. {q.question_text}</h4>
                                                    <div className="options-list">
                                                        {q.options?.map(opt => (
                                                            <label key={opt.id} className="option-label">
                                                                <input
                                                                    type="radio"
                                                                    name={q.id}
                                                                    value={opt.id}
                                                                    checked={quizAnswers[q.id] === opt.id}
                                                                    onChange={() => setQuizAnswers({ ...quizAnswers, [q.id]: opt.id })}
                                                                />
                                                                <span>{opt.text}</span>
                                                            </label>
                                                        ))}
                                                    </div>
                                                </div>
                                            ))}
                                            <button
                                                className="btn btn-primary btn-lg"
                                                onClick={handleQuizSubmit}
                                                style={{ marginTop: '2rem' }}
                                            >
                                                Enviar Respuestas
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="empty-selection">Selecciona una lección para comenzar</div>
                )}
            </div>
        </div>
    );
}
