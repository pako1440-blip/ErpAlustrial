import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { generateQuotePDF } from '../utils/pdfGenerator';
import './Quotes.css';

export default function Quotes() {
    const { quotes, prospects, users, loading } = useData();
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');

    const getClientName = (id) => {
        const client = prospects.find(p => p.id === id);
        return client ? client.companyName : 'Cliente Desconocido';
    };

    const getCreatedBy = (id) => {
        // Simple mock or find from users list if available
        const u = users.find(user => user.id === id);
        return u ? u.name : 'Sistema';
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('es-MX', {
            style: 'currency',
            currency: 'MXN'
        }).format(amount || 0);
    };

    const filteredQuotes = quotes.filter(quote => {
        const matchesSearch =
            (quote.folio && quote.folio.toLowerCase().includes(searchTerm.toLowerCase())) ||
            getClientName(quote.client_id).toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus = statusFilter === 'All' || quote.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    const getStatusBadgeClass = (status) => {
        switch (status) {
            case 'Draft': return 'badge-secondary';
            case 'Pending Approval': return 'badge-warning';
            case 'Approved': return 'badge-success';
            case 'Sent': return 'badge-primary';
            case 'Rejected': return 'badge-error';
            default: return 'badge-secondary';
        }
    };

    if (loading) return <div className="loading-container"><div className="loader"></div></div>;

    return (
        <div className="quotes-page page-enter">
            <header className="page-header">
                <div>
                    <h1>Cotizaciones y Costos</h1>
                    <p>Gestión de presupuestos, márgenes y aprobaciones</p>
                </div>
                <Link to="/quotes/new" className="btn btn-primary">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="12" y1="5" x2="12" y2="19"></line>
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                    </svg>
                    Nueva Cotización
                </Link>
            </header>

            <div className="filters-bar card">
                <div className="search-box">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="search-icon">
                        <circle cx="11" cy="11" r="8"></circle>
                        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                    </svg>
                    <input
                        type="text"
                        placeholder="Buscar por folio o cliente..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="search-input"
                    />
                </div>
                <div className="filter-group">
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="filter-select"
                    >
                        <option value="All">Todos los Estatus</option>
                        <option value="Draft">Borrador</option>
                        <option value="Pending Approval">Por Aprobar</option>
                        <option value="Approved">Aprobada</option>
                        <option value="Sent">Enviada</option>
                        <option value="Rejected">Rechazada</option>
                    </select>
                </div>
            </div>

            <div className="quotes-table-container card">
                {filteredQuotes.length > 0 ? (
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Folio</th>
                                <th>Cliente</th>
                                <th>Fecha</th>
                                <th>Total</th>
                                <th>Margen</th>
                                <th>Estatus</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredQuotes.map(quote => (
                                <tr key={quote.id} onClick={() => navigate(`/quotes/${quote.id}`)} className="clickable-row">
                                    <td className="font-semibold">{quote.folio}</td>
                                    <td>{getClientName(quote.client_id)}</td>
                                    <td>{new Date(quote.created_at).toLocaleDateString('es-MX')}</td>
                                    <td className="font-medium text-right">{formatCurrency(quote.total_price)}</td>
                                    <td className={`text-right ${quote.margin_percent < 15 ? 'text-error' : 'text-success'}`}>
                                        {Number(quote.margin_percent).toFixed(1)}%
                                    </td>
                                    <td>
                                        <span className={`badge ${getStatusBadgeClass(quote.status)}`}>
                                            {quote.status === 'Pending Approval' ? 'Por Aprobar' :
                                                quote.status === 'Draft' ? 'Borrador' :
                                                    quote.status === 'Sent' ? 'Enviada' : quote.status}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="table-actions">
                                            <button
                                                className="btn-icon btn-ghost"
                                                title="Descargar PDF"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    console.log('Click PDF Download');
                                                    const client = prospects.find(p => p.id === quote.client_id);

                                                    if (!client) {
                                                        alert('Error: No se encontró la información del cliente para esta cotización.');
                                                        console.error('Client not found for quote:', quote);
                                                        return;
                                                    }

                                                    try {
                                                        generateQuotePDF(quote, client);
                                                        // Optional: success feedback if needed, but download usually starts immediately
                                                    } catch (error) {
                                                        console.error('PDF Generation Error:', error);
                                                        alert('Error al generar PDF: ' + error.message);
                                                    }
                                                }}
                                            >
                                                📄
                                            </button>
                                            <button className="btn-icon btn-ghost" title="Editar">
                                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                                                </svg>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : (
                    <div className="empty-state">
                        <div className="empty-state-icon">
                            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                                <polyline points="14 2 14 8 20 8"></polyline>
                                <line x1="16" y1="13" x2="8" y2="13"></line>
                                <line x1="16" y1="17" x2="8" y2="17"></line>
                                <polyline points="10 9 9 9 8 9"></polyline>
                            </svg>
                        </div>
                        <h3>No hay cotizaciones encontradas</h3>
                        <p>Crea una nueva cotización para comenzar</p>
                        <Link to="/quotes/new" className="btn btn-primary mt-4">
                            Crear Cotización
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
}
