import { useState } from 'react';
import './PhotoCard.css';

export default function PhotoCard({ photo, onUpdateComment, onDelete, index }) {
    const [isEditing, setIsEditing] = useState(!photo.comment);
    const [comment, setComment] = useState(photo.comment || '');

    const formatDateTime = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleString('es-MX', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });
    };

    const handleSaveComment = () => {
        onUpdateComment(photo.id, comment);
        setIsEditing(false);
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSaveComment();
        }
    };

    return (
        <div className="photo-card" style={{ animationDelay: `${index * 0.1}s` }}>
            <div className="photo-card-image">
                <img src={photo.image_url} alt={`Foto ${index + 1}`} />
                <div className="photo-card-overlay">
                    <button
                        className="btn btn-danger btn-sm"
                        onClick={() => onDelete(photo.id)}
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="3 6 5 6 21 6" />
                            <path d="M19 6l-2 14H7L5 6" />
                            <path d="M10 11v6" />
                            <path d="M14 11v6" />
                            <path d="M9 6V4h6v2" />
                        </svg>
                        Eliminar
                    </button>
                </div>
                <span className="photo-number">{index + 1}</span>
            </div>

            <div className="photo-card-content">
                <div className="photo-timestamp">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10" />
                        <polyline points="12 6 12 12 16 14" />
                    </svg>
                    <span>{formatDateTime(photo.captured_at)}</span>
                </div>

                <div className="photo-comment-section">
                    {isEditing ? (
                        <div className="comment-editor">
                            <textarea
                                className="input textarea"
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                                onKeyPress={handleKeyPress}
                                placeholder="Escribe un comentario para esta foto..."
                                rows={3}
                                autoFocus
                            />
                            <div className="comment-actions">
                                <button
                                    className="btn btn-ghost btn-sm"
                                    onClick={() => {
                                        setComment(photo.comment || '');
                                        setIsEditing(false);
                                    }}
                                >
                                    Cancelar
                                </button>
                                <button
                                    className="btn btn-primary btn-sm"
                                    onClick={handleSaveComment}
                                >
                                    Guardar
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div
                            className="comment-display"
                            onClick={() => setIsEditing(true)}
                        >
                            {comment ? (
                                <p>{comment}</p>
                            ) : (
                                <p className="no-comment">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M12 20h9" />
                                        <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                                    </svg>
                                    Agregar comentario...
                                </p>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
