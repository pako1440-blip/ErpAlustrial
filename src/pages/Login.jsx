import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import './Login.css';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth(); // Removed register from UI as per design, but kept in logic if needed later

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await login(email, password);
        } catch (err) {
            setError(err.message || 'Error al iniciar sesión');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-content">
                <div className="login-brand">
                    <div className="brand-icon">
                        <div className="icon-diamond">
                            <span className="icon-letter">A</span>
                        </div>
                    </div>
                    <div className="brand-text">
                        <span className="text-primary">ALUSTRIAL</span>
                        <span className="text-secondary">MÉXICO</span>
                    </div>
                </div>

                <div className="login-card">
                    <h2 className="login-title">Iniciar sesión</h2>

                    <form onSubmit={handleSubmit} className="login-form">
                        <div className="input-group">
                            <input
                                type="email"
                                className="input"
                                placeholder="sistemas@alustrialmexico.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <div className="input-group">
                            <input
                                type="password"
                                className="input"
                                placeholder="•••••••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>

                        {error && <div className="login-error">{error}</div>}

                        <button
                            type="submit"
                            className="btn-login"
                            disabled={loading}
                        >
                            {loading ? 'Cargando...' : 'Entrar'}
                        </button>
                    </form>

                    <div className="login-footer">
                        <a href="#" className="footer-link">Olvidé mi contraseña</a>
                        <a href="#" className="footer-link">Crear usuario</a>
                    </div>
                </div>

                {/* Demo Accounts Selector */}
                <div style={{ marginTop: 20, padding: 15, background: 'rgba(255,255,255,0.1)', borderRadius: 8 }}>
                    <p style={{ color: '#ccc', fontSize: 12, marginBottom: 8, textAlign: 'center' }}>
                        Cuentas Demo (Contraseña: 123)
                    </p>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                        <button
                            type="button"
                            className="btn btn-sm btn-ghost"
                            style={{ color: 'white', border: '1px solid rgba(255,255,255,0.2)', fontSize: 11 }}
                            onClick={() => { setEmail('admin@alustrial.com'); setPassword('123'); }}
                        >
                            Admin
                        </button>
                        <button
                            type="button"
                            className="btn btn-sm btn-ghost"
                            style={{ color: 'white', border: '1px solid rgba(255,255,255,0.2)', fontSize: 11 }}
                            onClick={() => { setEmail('supervisor.civil@alustrial.com'); setPassword('123'); }}
                        >
                            Sup. Civil
                        </button>
                        <button
                            type="button"
                            className="btn btn-sm btn-ghost"
                            style={{ color: 'white', border: '1px solid rgba(255,255,255,0.2)', fontSize: 11 }}
                            onClick={() => { setEmail('supervisor.estructura@alustrial.com'); setPassword('123'); }}
                        >
                            Sup. Estructura
                        </button>
                        <button
                            type="button"
                            className="btn btn-sm btn-ghost"
                            style={{ color: 'white', border: '1px solid rgba(255,255,255,0.2)', fontSize: 11 }}
                            onClick={() => { setEmail('ventas1@alustrial.com'); setPassword('123'); }}
                        >
                            Vendedor
                        </button>
                        <button
                            type="button"
                            className="btn btn-sm btn-ghost"
                            style={{ color: 'white', border: '1px solid rgba(255,255,255,0.2)', fontSize: 11 }}
                            onClick={() => { setEmail('compras@alustrial.com'); setPassword('123'); }}
                        >
                            Compras
                        </button>
                        <button
                            type="button"
                            className="btn btn-sm btn-ghost"
                            style={{ color: 'white', border: '1px solid rgba(255,255,255,0.2)', fontSize: 11 }}
                            onClick={() => { setEmail('almacen@alustrial.com'); setPassword('123'); }}
                        >
                            Almacén
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
