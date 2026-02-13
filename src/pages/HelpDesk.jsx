import { useState } from 'react';
import { useData } from '../context/DataContext';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function HelpDesk() {
    const { tickets, knowledgeBase, addTicket, updateTicketStatus, searchKB, addKnowledgeBaseArticle } = useData();
    const [viewMode, setViewMode] = useState('tickets'); // tickets, kb
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [kbSearch, setKbSearch] = useState('');
    const [ticketForm, setTicketForm] = useState({ priority: 'Medium', category: 'Hardware' });
    const [suggestedArticles, setSuggestedArticles] = useState([]);

    // Stats
    const openTickets = tickets.filter(t => t.status !== 'resolved' && t.status !== 'closed');
    const criticalTickets = openTickets.filter(t => t.priority === 'Critical');
    const overdueTickets = openTickets.filter(t => new Date() > new Date(t.sla_deadline));

    const generateReport = () => {
        const doc = new jsPDF();
        const date = new Date().toLocaleDateString();

        // Header
        doc.setFontSize(20);
        doc.text("Reporte de Mesa de Ayuda", 14, 22);
        doc.setFontSize(11);
        doc.text(`Fecha: ${date}`, 14, 30);
        doc.text(`Generado por: Sistema ERP`, 14, 35);

        // Stats Summary
        doc.setFillColor(240, 240, 240);
        doc.rect(14, 40, 180, 25, 'F');
        doc.setFontSize(12);
        doc.text("Resumen Ejecutivo:", 18, 50);
        doc.setFontSize(10);
        doc.text(`• Tickets Abiertos: ${openTickets.length}`, 18, 60);
        doc.text(`• Críticos: ${criticalTickets.length}`, 80, 60);
        doc.text(`• Vencidos: ${overdueTickets.length}`, 140, 60);

        // Tickets Table
        const tableColumn = ["ID", "Prioridad", "Categoría", "Solicitante", "Estado", "Deadline"];
        const tableRows = tickets.map(ticket => [
            ticket.id.split('-')[0],
            ticket.priority,
            ticket.category,
            ticket.requestor_name || 'Usuario',
            ticket.status.toUpperCase(),
            new Date(ticket.sla_deadline).toLocaleDateString()
        ]);

        autoTable(doc, {
            startY: 70,
            head: [tableColumn],
            body: tableRows,
            theme: 'grid',
            headStyles: { fillColor: [41, 128, 185], textColor: 255 },
            styles: { fontSize: 8 },
            alternateRowStyles: { fillColor: [245, 245, 245] }
        });

        doc.save(`Reporte_HelpDesk_${date.replace(/\//g, '-')}.pdf`);
    };

    const handleSearchChange = (e) => {
        const val = e.target.value;
        setKbSearch(val);
        // Only suggest if in Modal
        if (isModalOpen) {
            setSuggestedArticles(searchKB(val));
        }
    };

    const handleTicketSubmit = async (e) => {
        e.preventDefault();
        try {
            await addTicket(ticketForm);
            setIsModalOpen(false);
            setTicketForm({ priority: 'Medium', category: 'Hardware' });
            setSuggestedArticles([]);
            alert("Ticket creado exitosamente");
        } catch (error) {
            console.error(error);
            alert("Error al crear ticket");
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'new': return 'badge-info';
            case 'in_process': return 'badge-warning';
            case 'resolved': return 'badge-success';
            case 'closed': return 'badge-ghost';
            default: return 'badge-ghost';
        }
    };

    const isOverdue = (deadline) => new Date() > new Date(deadline);

    return (
        <div className="page-enter">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1>Mesa de Ayuda (Help Desk)</h1>
                    <p className="text-secondary">Soporte Técnico y Base de Conocimiento</p>
                </div>
                <div className="flex gap-2">
                    <button className={`btn ${viewMode === 'tickets' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setViewMode('tickets')}>Tickets</button>
                    <button className={`btn ${viewMode === 'kb' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setViewMode('kb')}>Base de Conocimiento</button>
                    <button className="btn btn-secondary" onClick={generateReport}>📄 Generar Reporte</button>
                    <button className="btn btn-primary" onClick={() => { setIsModalOpen(true); setTicketForm({ priority: 'Medium', category: 'Hardware' }); }}>+ Nuevo Ticket</button>
                </div>
            </div>

            {/* Dashboard */}
            {viewMode === 'tickets' && (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-md mb-6">
                        <div className="card text-center border-l-4 border-error-500">
                            <h3>Críticos</h3>
                            <div className="text-3xl font-bold text-error-600">{criticalTickets.length}</div>
                        </div>
                        <div className="card text-center border-l-4 border-warning-500">
                            <h3>Abiertos</h3>
                            <div className="text-3xl font-bold text-warning-600">{openTickets.length}</div>
                        </div>
                        <div className="card text-center border-l-4 border-error-800">
                            <h3>Vencidos (SLA)</h3>
                            <div className="text-3xl font-bold text-error-800">{overdueTickets.length}</div>
                        </div>
                        <div className="card text-center border-l-4 border-success-500">
                            <h3>Resueltos hoy</h3>
                            <div className="text-3xl font-bold text-success-600">
                                {tickets.filter(t => t.status === 'resolved' && new Date(t.updated_at).toDateString() === new Date().toDateString()).length}
                            </div>
                        </div>
                    </div>

                    <div className="card overflow-hidden">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="p-4">Ticket</th>
                                    <th className="p-4">Prioridad</th>
                                    <th className="p-4">Categoría</th>
                                    <th className="p-4">Solicitante</th>
                                    <th className="p-4">Estado</th>
                                    <th className="p-4">Deadline (SLA)</th>
                                    <th className="p-4">Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {tickets.map(ticket => {
                                    const overdue = isOverdue(ticket.sla_deadline) && ticket.status !== 'resolved' && ticket.status !== 'closed';
                                    return (
                                        <tr key={ticket.id} className={`border-t hover:bg-gray-50 ${overdue ? 'bg-red-50' : ''}`}>
                                            <td className="p-4">
                                                <div className="font-bold text-sm">#{ticket.id.split('-')[0]}</div>
                                                <div className="text-xs text-secondary truncate w-64" title={ticket.description}>{ticket.description}</div>
                                            </td>
                                            <td className="p-4">
                                                <span className={`badge ${ticket.priority === 'Critical' ? 'badge-error' : ticket.priority === 'High' ? 'badge-warning' : 'badge-ghost'}`}>
                                                    {ticket.priority}
                                                </span>
                                            </td>
                                            <td className="p-4">{ticket.category}</td>
                                            <td className="p-4">{ticket.requestor_name || ticket.requestor?.name || 'Usuario'}</td>
                                            <td className="p-4">
                                                <span className={`badge ${getStatusColor(ticket.status)}`}>
                                                    {ticket.status.toUpperCase()}
                                                </span>
                                                {ticket.approval_status === 'pending' && <div className="text-xs text-warning-600 font-bold mt-1">Aprobación Pendiente</div>}
                                            </td>
                                            <td className="p-4">
                                                <div className={`text-sm ${overdue ? 'text-error-600 font-bold' : ''}`}>
                                                    {new Date(ticket.sla_deadline).toLocaleString()}
                                                </div>
                                                {overdue && <div className="text-xs text-error-600">¡SLA VENCIDO!</div>}
                                            </td>
                                            <td className="p-4">
                                                {ticket.status !== 'resolved' && ticket.status !== 'closed' && (
                                                    <button className="btn btn-xs btn-success" onClick={() => updateTicketStatus(ticket.id, 'resolved')}>Resolver</button>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </>
            )}

            {/* Knowledge Base */}
            {viewMode === 'kb' && (
                <div className="space-y-4">
                    <div className="flex gap-2 mb-4">
                        <input
                            className="input flex-1"
                            placeholder="Buscar en base de conocimiento..."
                            value={kbSearch}
                            onChange={(e) => setKbSearch(e.target.value)}
                        />
                    </div>
                    {/* Add Article logic could go here if user has permission */}

                    <div className="grid grid-cols-1 gap-4">
                        {searchKB(kbSearch).map(kb => (
                            <div key={kb.id} className="card hover:shadow-md transition-shadow cursor-pointer">
                                <h3 className="font-bold text-primary-700">{kb.title}</h3>
                                <div className="text-sm text-gray-600 mt-2 whitespace-pre-line">{kb.content}</div>
                                <div className="mt-2 text-xs text-secondary">Tags: {kb.keywords}</div>
                            </div>
                        ))}
                        {searchKB(kbSearch).length === 0 && <p className="text-center text-gray-500 py-8">No se encontraron artículos.</p>}
                    </div>
                </div>
            )}

            {/* New Ticket Modal */}
            {isModalOpen && (
                <div className="modal-overlay">
                    <div className="modal">
                        <div className="modal-header">
                            <h2>Nuevo Ticket de Soporte</h2>
                            <button className="btn btn-icon" onClick={() => setIsModalOpen(false)}>×</button>
                        </div>
                        <form onSubmit={handleTicketSubmit}>
                            <div className="modal-body flex flex-col gap-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="input-group">
                                        <label className="input-label">Categoría</label>
                                        <select
                                            className="input"
                                            value={ticketForm.category}
                                            onChange={e => setTicketForm({ ...ticketForm, category: e.target.value })}
                                        >
                                            <option value="Hardware">Hardware</option>
                                            <option value="Software">Software</option>
                                            <option value="Network">Redes / Internet</option>
                                            <option value="Access">Accesos / Contraseñas</option>
                                            <option value="Other">Otro</option>
                                        </select>
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label">Prioridad</label>
                                        <select
                                            className="input"
                                            value={ticketForm.priority}
                                            onChange={e => setTicketForm({ ...ticketForm, priority: e.target.value })}
                                        >
                                            <option value="Low">Baja (48h)</option>
                                            <option value="Medium">Media (24h)</option>
                                            <option value="High">Alta (8h)</option>
                                            <option value="Critical">Crítica (4h)</option>
                                        </select>
                                    </div>
                                </div>

                                {ticketForm.category === 'Software' && (
                                    <div className="input-group">
                                        <label className="input-label">Costo Estimado (MXN)</label>
                                        <input
                                            type="number"
                                            className="input"
                                            placeholder="0.00"
                                            onChange={e => setTicketForm({ ...ticketForm, cost: parseFloat(e.target.value) || 0 })}
                                        />
                                        <p className="text-xs text-secondary mt-1">Costos mayores a $0 requieren aprobación.</p>
                                    </div>
                                )}

                                <div className="input-group">
                                    <label className="input-label">Descripción del Problema</label>
                                    <textarea
                                        className="input h-32"
                                        required
                                        placeholder="Describa su problema..."
                                        onChange={(e) => {
                                            setTicketForm({ ...ticketForm, description: e.target.value });
                                            // Handle live suggestion
                                            setSuggestedArticles(searchKB(e.target.value));
                                        }}
                                    ></textarea>
                                </div>

                                {/* KB Suggestions */}
                                {suggestedArticles.length > 0 && (
                                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 animate-fade-in">
                                        <h4 className="text-sm font-bold text-blue-800 mb-2">💡 Sugerencias de la Base de Conocimiento:</h4>
                                        <ul className="space-y-2">
                                            {suggestedArticles.slice(0, 3).map(kb => (
                                                <li key={kb.id} className="text-xs text-blue-700">
                                                    <span className="font-bold">• {kb.title}:</span> {kb.content.substring(0, 60)}...
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>Cancelar</button>
                                <button type="submit" className="btn btn-primary">Crear Ticket</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
