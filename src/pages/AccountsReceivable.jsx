import { useState, useEffect, useMemo } from 'react';
import { useData } from '../context/DataContext';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer,
    PieChart, Pie, Cell, LineChart, Line
} from 'recharts';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

export default function AccountsReceivable() {
    const {
        clientInvoices = [],
        receivedPayments = [],
        prospects = [], // Clients 
        projects = [], // Projects
        createInvoice,
        registerPayment,
        reconcilePayment,
        runCollectionCheck,
        updateProspect, // to update credit limit
        paymentReconciliations = []
    } = useData();

    const [activeTab, setActiveTab] = useState('dashboard');
    const [showModal, setShowModal] = useState(false);
    const [modalType, setModalType] = useState(''); // 'invoice', 'payment', 'reconcile', 'credit_limit'
    const [formData, setFormData] = useState({});
    const [selectedPayment, setSelectedPayment] = useState(null);
    const [reconcileAllocations, setReconcileAllocations] = useState({}); // { invoiceId: amount }

    // --- Chart Data Preparation ---
    const dashboardData = useMemo(() => {
        // 1. Aging Report (Antigüedad de Saldos)
        const aging = { current: 0, days30: 0, days60: 0, days90: 0, over90: 0 };
        const today = new Date();

        // Safe access to arrays
        const invoices = Array.isArray(clientInvoices) ? clientInvoices : [];
        const payments = Array.isArray(receivedPayments) ? receivedPayments : [];
        const clients = Array.isArray(prospects) ? prospects : [];

        // 1. Aging Report (Antigüedad de Saldos)


        invoices.forEach(inv => {
            if (inv.status === 'pagada') return;
            const dueDate = new Date(inv.due_date);
            const diffTime = today - dueDate;
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            const balance = parseFloat(inv.pending_balance) || 0;

            if (diffDays <= 0) aging.current += balance;
            else if (diffDays <= 30) aging.days30 += balance;
            else if (diffDays <= 60) aging.days60 += balance;
            else if (diffDays <= 90) aging.days90 += balance;
            else aging.over90 += balance;
        });

        const agingChartData = [
            { name: 'Por Vencer', amount: aging.current },
            { name: '1-30 Días', amount: aging.days30 },
            { name: '31-60 Días', amount: aging.days60 },
            { name: '61-90 Días', amount: aging.days90 },
            { name: '+90 Días', amount: aging.over90 },
        ];

        // 2. Top Debtors
        const clientDebt = {};
        invoices.forEach(inv => {
            if (inv.status === 'pagada') return;
            if (!clientDebt[inv.client_id]) clientDebt[inv.client_id] = 0;
            clientDebt[inv.client_id] += parseFloat(inv.pending_balance) || 0;
        });

        const topDebtors = Object.entries(clientDebt)
            .map(([clientId, amount]) => {
                const client = clients.find(c => c.id === clientId);
                return { name: client ? client.companyName : 'Desconocido', amount };
            })
            .sort((a, b) => b.amount - a.amount)
            .slice(0, 5);

        // 3. Monthly Income (Last 6 Months)
        const months = {};
        for (let i = 5; i >= 0; i--) {
            const d = new Date();
            d.setMonth(d.getMonth() - i);
            const key = `${d.getMonth() + 1}/${d.getFullYear()}`;
            months[key] = 0;
        }

        payments.forEach(pay => {
            const d = new Date(pay.payment_date);
            const key = `${d.getMonth() + 1}/${d.getFullYear()}`;
            if (months[key] !== undefined) {
                months[key] += parseFloat(pay.amount);
            }
        });

        const monthlyIncomeData = Object.entries(months).map(([name, amount]) => ({ name, amount }));

        return { agingChartData, topDebtors, monthlyIncomeData };
    }, [clientInvoices, receivedPayments, prospects]);

    // KPI Helpers
    const totalReceivable = clientInvoices.filter(i => i.status !== 'pagada').reduce((sum, i) => sum + (parseFloat(i.pending_balance) || 0), 0);
    const totalOverdue = clientInvoices.filter(i => i.status === 'vencida').reduce((sum, i) => sum + (parseFloat(i.pending_balance) || 0), 0);
    const blockedClients = prospects.filter(c => c.sales_blocked).length;


    const handleModalOpen = (type, data = null) => {
        setModalType(type);
        setFormData(data || {});
        if (type === 'reconcile' && data) {
            setSelectedPayment(data);
            setReconcileAllocations({});
        }
        setShowModal(true);
    };

    const handleClose = () => {
        setShowModal(false);
        setFormData({});
        setSelectedPayment(null);
        setReconcileAllocations({});
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        try {
            if (modalType === 'invoice') {
                await createInvoice(formData);
            } else if (modalType === 'payment') {
                await registerPayment(formData);
            } else if (modalType === 'reconcile') {
                // Transform allocations to array
                const reconciliations = Object.entries(reconcileAllocations)
                    .filter(([_, amount]) => parseFloat(amount) > 0)
                    .map(([invoice_id, amount_applied]) => ({
                        invoice_id,
                        amount_applied: parseFloat(amount_applied)
                    }));

                await reconcilePayment(selectedPayment.id, reconciliations);
            } else if (modalType === 'credit_limit') {
                await updateProspect(formData.id, {
                    credit_limit: parseFloat(formData.credit_limit),
                    sales_blocked: formData.sales_blocked
                });
            }
            handleClose();
        } catch (error) {
            console.error(error);
            alert('Error: ' + error.message);
        }
    };

    const runAutomation = async () => {
        const count = await runCollectionCheck();
        alert(`Cobranza Automática ejecutada. ${count} facturas pasaron a estado 'Vencida' y se enviaron correos.`);
    };

    return (
        <div className="page-enter">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1>Cuentas por Cobrar</h1>
                    <p className="text-secondary">Gestión de Cobranza, Facturas y Pagos</p>
                </div>
                <div className="flex gap-md bg-white p-2 rounded-lg shadow-sm">
                    <button className={`btn ${activeTab === 'dashboard' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setActiveTab('dashboard')}>Dashboard</button>
                    <button className={`btn ${activeTab === 'invoices' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setActiveTab('invoices')}>Facturas</button>
                    <button className={`btn ${activeTab === 'payments' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setActiveTab('payments')}>Pagos</button>
                    <button className={`btn ${activeTab === 'clients' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setActiveTab('clients')}>Clientes</button>
                </div>
            </div>

            {activeTab === 'dashboard' && (
                <div className="flex flex-col gap-lg">
                    {/* Top KPI Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-lg">
                        <div className="card text-center p-6 border-l-4 border-primary-500">
                            <h3 className="text-secondary text-sm uppercase tracking-wider">Total por Cobrar</h3>
                            <div className="text-3xl font-bold text-primary-600 mt-2">${totalReceivable.toLocaleString()}</div>
                        </div>
                        <div className="card text-center p-6 border-l-4 border-error-500">
                            <h3 className="text-secondary text-sm uppercase tracking-wider">Vencido</h3>
                            <div className="text-3xl font-bold text-error-500 mt-2">${totalOverdue.toLocaleString()}</div>
                        </div>
                        <div className="card text-center p-6 border-l-4 border-gray-500">
                            <h3 className="text-secondary text-sm uppercase tracking-wider">Clientes Bloqueados</h3>
                            <div className="text-3xl font-bold text-gray-700 mt-2">{blockedClients}</div>
                        </div>
                    </div>

                    {/* Charts Row 1 */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-lg">
                        {/* Monthly Income */}
                        <div className="card p-6">
                            <h3 className="font-bold text-lg mb-4 text-gray-700">Ingresos Mensuales (6 meses)</h3>
                            <div className="h-64">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={dashboardData.monthlyIncomeData}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                        <XAxis dataKey="name" axisLine={false} tickLine={false} />
                                        <YAxis axisLine={false} tickLine={false} tickFormatter={val => `$${val / 1000}k`} />
                                        <RechartsTooltip formatter={(value) => `$${value.toLocaleString()}`} />
                                        <Bar dataKey="amount" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Aging Report */}
                        <div className="card p-6">
                            <h3 className="font-bold text-lg mb-4 text-gray-700">Antigüedad de Saldos</h3>
                            <div className="h-64">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={dashboardData.agingChartData} layout="vertical">
                                        <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                                        <XAxis type="number" hide />
                                        <YAxis dataKey="name" type="category" width={100} axisLine={false} tickLine={false} />
                                        <RechartsTooltip formatter={(value) => `$${value.toLocaleString()}`} />
                                        <Bar dataKey="amount" radius={[0, 4, 4, 0]}>
                                            {dashboardData.agingChartData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={index === 0 ? '#10b981' : index === 1 ? '#f59e0b' : '#ef4444'} />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>

                    {/* Charts Row 2 */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-lg">
                        {/* Top Debtors */}
                        <div className="card p-6 lg:col-span-2">
                            <h3 className="font-bold text-lg mb-4 text-gray-700">Top 5 Deudores</h3>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left bg-white">
                                    <thead className="text-secondary text-sm border-b">
                                        <tr>
                                            <th className="py-2">Cliente</th>
                                            <th className="py-2 text-right">Deuda Total</th>
                                            <th className="py-2 text-right">% del Total</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {dashboardData.topDebtors.map((d, i) => (
                                            <tr key={i} className="border-b last:border-0 hover:bg-gray-50">
                                                <td className="py-3 font-medium text-gray-700">{d.name}</td>
                                                <td className="py-3 text-right font-bold text-primary-600">${d.amount.toLocaleString()}</td>
                                                <td className="py-3 text-right text-secondary text-sm">
                                                    {((d.amount / (totalReceivable || 1)) * 100).toFixed(1)}%
                                                </td>
                                            </tr>
                                        ))}
                                        {dashboardData.topDebtors.length === 0 && (
                                            <tr><td colSpan="3" className="py-4 text-center text-gray-400">Sin datos</td></tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Automation Card & Actions */}
                        <div className="flex flex-col gap-4">
                            <div className="card p-6 bg-blue-50 border-blue-100 h-full flex flex-col justify-between">
                                <div>
                                    <h3 className="font-bold text-blue-900 mb-2">Automatización</h3>
                                    <p className="text-sm text-blue-700 mb-4">
                                        El sistema verifica automáticamente las facturas vencidas y envía correos recordatorios.
                                    </p>
                                </div>
                                <button className="btn btn-primary w-full" onClick={runAutomation}>
                                    Ejecutar Ahora
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'invoices' && (
                <div className="space-y-4">
                    <div className="flex justify-end">
                        <button className="btn btn-primary" onClick={() => handleModalOpen('invoice')}>+ Nueva Factura</button>
                    </div>
                    <div className="card overflow-hidden">
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="p-4 border-b">Cliente</th>
                                    <th className="p-4 border-b">Folio / Ref</th>
                                    <th className="p-4 border-b">Emisión</th>
                                    <th className="p-4 border-b">Vencimiento</th>
                                    <th className="p-4 border-b">Monto Total</th>
                                    <th className="p-4 border-b">Saldo Pendiente</th>
                                    <th className="p-4 border-b">Estatus</th>
                                </tr>
                            </thead>
                            <tbody>
                                {clientInvoices.map(inv => (
                                    <tr key={inv.id} className="hover:bg-gray-50">
                                        <td className="p-4 border-b font-medium">{inv.client?.company_name}</td>
                                        <td className="p-4 border-b text-sm text-secondary">{inv.invoice_number || '-'}</td>
                                        <td className="p-4 border-b">{new Date(inv.issue_date).toLocaleDateString()}</td>
                                        <td className="p-4 border-b">{new Date(inv.due_date).toLocaleDateString()}</td>
                                        <td className="p-4 border-b font-medium">${inv.total_amount?.toLocaleString()}</td>
                                        <td className="p-4 border-b font-bold">${inv.pending_balance?.toLocaleString()}</td>
                                        <td className="p-4 border-b">
                                            <span className={`badge ${inv.status === 'pagada' ? 'badge-success' : inv.status === 'vencida' ? 'badge-error' : 'badge-primary'}`}>
                                                {inv.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {activeTab === 'payments' && (
                <div className="space-y-4">
                    <div className="flex justify-end">
                        <button className="btn btn-primary" onClick={() => handleModalOpen('payment')}>+ Registrar Pago</button>
                    </div>
                    <div className="card overflow-hidden">
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="p-4 border-b">Cliente</th>
                                    <th className="p-4 border-b">Proyecto</th>
                                    <th className="p-4 border-b">Fecha Pago</th>
                                    <th className="p-4 border-b">Vencimiento (Factura)</th>
                                    <th className="p-4 border-b">Referencia</th>
                                    <th className="p-4 border-b">Monto</th>
                                    <th className="p-4 border-b text-center">Comprobante</th>
                                    <th className="p-4 border-b text-right">Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {receivedPayments.map(pay => {
                                    const details = getDetailsForPayment(pay.id);
                                    return (
                                        <tr key={pay.id} className="hover:bg-gray-50">
                                            <td className="p-4 border-b font-medium">{pay.client?.company_name}</td>
                                            <td className="p-4 border-b text-sm text-gray-600">{pay.project?.name || '-'}</td>
                                            <td className="p-4 border-b">{new Date(pay.payment_date).toLocaleDateString()}</td>
                                            <td className="p-4 border-b" title={details.invoices}>{details.dueDate}</td>
                                            <td className="p-4 border-b text-sm">{pay.reference_number}</td>
                                            <td className="p-4 border-b font-bold text-success-600">${pay.amount.toLocaleString()}</td>
                                            <td className="p-4 border-b text-center">
                                                {pay.proof_pdf_url ? (
                                                    <a href={pay.proof_pdf_url} target="_blank" className="text-primary-500 hover:text-primary-700" title="Ver Comprobante">
                                                        <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                                                    </a>
                                                ) : <span className="text-gray-300">-</span>}
                                            </td>
                                            <td className="p-4 border-b text-right">
                                                <button className="btn btn-sm btn-secondary" onClick={() => handleModalOpen('reconcile', pay)}>Conciliar</button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {activeTab === 'clients' && (
                <div className="card overflow-hidden">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="p-4">Cliente</th>
                                <th className="p-4">Límite de Crédito</th>
                                <th className="p-4">Deuda Actual</th>
                                <th className="p-4">Bloqueo Ventas</th>
                                <th className="p-4">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {prospects.map(client => {
                                const debt = clientInvoices
                                    .filter(i => i.client_id === client.id && i.status !== 'pagada')
                                    .reduce((sum, i) => sum + parseFloat(i.pending_balance), 0);
                                return (
                                    <tr key={client.id} className="border-t">
                                        <td className="p-4 font-medium">{client.companyName}</td>
                                        <td className="p-4 font-mono">${client.credit_limit?.toLocaleString() || '0'}</td>
                                        <td className="p-4 font-mono text-error-600">${debt.toLocaleString()}</td>
                                        <td className="p-4">
                                            {client.sales_blocked ?
                                                <span className="badge badge-error">BLOQUEADO</span> :
                                                <span className="badge badge-success">ACTIVO</span>
                                            }
                                        </td>
                                        <td className="p-4">
                                            <button className="btn btn-sm btn-ghost" onClick={() => handleModalOpen('credit_limit', client)}>Editar Límite</button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            {showModal && (
                <div className="modal-overlay">
                    <div className="modal">
                        <div className="modal-header">
                            <h2>
                                {modalType === 'invoice' && 'Nueva Factura'}
                                {modalType === 'payment' && 'Registrar Pago'}
                                {modalType === 'reconcile' && 'Conciliar Pago'}
                                {modalType === 'credit_limit' && 'Editar Límite de Crédito'}
                            </h2>
                            <button className="btn btn-icon btn-ghost" onClick={handleClose}>×</button>
                        </div>
                        <form onSubmit={handleFormSubmit}>
                            <div className="modal-body flex flex-col gap-md">
                                {modalType === 'invoice' && (
                                    <>
                                        <div className="input-group">
                                            <label className="input-label">Proyecto (Opcional)</label>
                                            <select
                                                className="input"
                                                value={formData.project_id || ''}
                                                onChange={e => {
                                                    const projId = e.target.value;
                                                    const project = projects.find(p => p.id === projId);
                                                    setFormData({
                                                        ...formData,
                                                        project_id: projId,
                                                        client_id: project ? project.client_id : formData.client_id
                                                    });
                                                }}
                                            >
                                                <option value="">Seleccionar Proyecto</option>
                                                {projects.map(p => (
                                                    <option key={p.id} value={p.id}>{p.name}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="input-group">
                                            <label className="input-label">Cliente</label>
                                            <select
                                                className="input"
                                                required
                                                value={formData.client_id || ''}
                                                onChange={e => setFormData({ ...formData, client_id: e.target.value })}
                                            >
                                                <option value="">Seleccionar Cliente</option>
                                                {prospects.map(p => <option key={p.id} value={p.id}>{p.companyName}</option>)}
                                            </select>
                                        </div>
                                        <div className="input-group">
                                            <label className="input-label">Número de Factura</label>
                                            <input
                                                className="input"
                                                type="text"
                                                placeholder="Ej: A-001"
                                                value={formData.invoice_number || ''}
                                                onChange={e => setFormData({ ...formData, invoice_number: e.target.value })}
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-md">
                                            <div className="input-group">
                                                <label className="input-label">Emisión</label>
                                                <input className="input" type="date" required onChange={e => setFormData({ ...formData, issue_date: e.target.value })} />
                                            </div>
                                            <div className="input-group">
                                                <label className="input-label">Vencimiento</label>
                                                <input className="input" type="date" required onChange={e => setFormData({ ...formData, due_date: e.target.value })} />
                                            </div>
                                        </div>
                                        <div className="input-group">
                                            <label className="input-label">Monto Total</label>
                                            <input className="input" type="number" step="0.01" required onChange={e => setFormData({ ...formData, total_amount: parseFloat(e.target.value) })} />
                                        </div>
                                    </>
                                )}

                                {modalType === 'payment' && (
                                    <>
                                        <div className="input-group">
                                            <label className="input-label">Proyecto (Opcional - Vincula Cliente)</label>
                                            <select
                                                className="input"
                                                value={formData.project_id || ''}
                                                onChange={e => {
                                                    const projId = e.target.value;
                                                    const project = projects.find(p => p.id === projId);
                                                    setFormData({
                                                        ...formData,
                                                        project_id: projId,
                                                        client_id: project ? project.client_id : formData.client_id // Auto-select client if project selected
                                                    });
                                                }}
                                            >
                                                <option value="">Seleccionar Proyecto (Opcional)</option>
                                                {projects.map(p => (
                                                    <option key={p.id} value={p.id}>{p.name}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="input-group">
                                            <label className="input-label">Cliente</label>
                                            <select className="input" required value={formData.client_id || ''} onChange={e => setFormData({ ...formData, client_id: e.target.value })}>
                                                <option value="">Seleccionar Cliente</option>
                                                {prospects.map(p => <option key={p.id} value={p.id}>{p.companyName}</option>)}
                                            </select>
                                        </div>
                                        <div className="input-group">
                                            <label className="input-label">Fecha Pago</label>
                                            <input className="input" type="date" required onChange={e => setFormData({ ...formData, payment_date: e.target.value })} />
                                        </div>
                                        <div className="input-group">
                                            <label className="input-label">Monto</label>
                                            <input className="input" type="number" step="0.01" required onChange={e => setFormData({ ...formData, amount: parseFloat(e.target.value) })} />
                                        </div>
                                        <div className="input-group">
                                            <label className="input-label">Referencia Bancaria</label>
                                            <input className="input" required onChange={e => setFormData({ ...formData, reference_number: e.target.value })} />
                                        </div>
                                        <div className="input-group">
                                            <label className="input-label">Comprobante (PDF/Imagen)</label>
                                            <div className="flex gap-2 items-center">
                                                <input
                                                    type="file"
                                                    accept="application/pdf,image/*"
                                                    className="hidden"
                                                    id="file-upload"
                                                    onChange={e => {
                                                        const file = e.target.files[0];
                                                        if (file) {
                                                            const fakeUrl = URL.createObjectURL(file);
                                                            setFormData({ ...formData, proof_pdf_url: fakeUrl, proof_file: file });
                                                        }
                                                    }}
                                                />
                                                <label htmlFor="file-upload" className="btn btn-secondary cursor-pointer flex items-center gap-2">
                                                    <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"></path></svg>
                                                    Adjuntar Comprobante
                                                </label>
                                                {formData.proof_pdf_url && (
                                                    <span className="text-sm text-success truncate max-w-xs">
                                                        {formData.proof_file ? formData.proof_file.name : 'Archivo cargado'}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </>
                                )}

                                {modalType === 'reconcile' && selectedPayment && (
                                    <div className="space-y-4">
                                        <div className="p-4 bg-blue-50 rounded-lg">
                                            <p className="text-sm font-bold">Pago de: {selectedPayment.client?.company_name}</p>
                                            <p className="text-xl font-bold text-primary-600">${selectedPayment.amount.toLocaleString()}</p>
                                            <p className="text-xs text-secondary">Resta por aplicar: ${(selectedPayment.amount - Object.values(reconcileAllocations).reduce((a, b) => a + parseFloat(b || 0), 0)).toLocaleString()}</p>
                                        </div>

                                        <h4 className="font-bold text-sm text-secondary uppercase">Facturas Pendientes</h4>
                                        <div className="max-h-60 overflow-y-auto space-y-2">
                                            {clientInvoices.filter(i => i.client_id === selectedPayment.client_id && i.status !== 'pagada').map(inv => (
                                                <div key={inv.id} className="flex justify-between items-center p-2 border rounded hover:bg-gray-50">
                                                    <div>
                                                        <div className="text-sm font-bold">Factura {new Date(inv.issue_date).toLocaleDateString()}</div>
                                                        <div className="text-xs text-secondary">Saldo: ${inv.pending_balance.toLocaleString()}</div>
                                                    </div>
                                                    <div className="w-32">
                                                        <input
                                                            className="input py-1 px-2 text-right"
                                                            type="number"
                                                            placeholder="Aplicar..."
                                                            max={inv.pending_balance}
                                                            onChange={e => setReconcileAllocations({ ...reconcileAllocations, [inv.id]: e.target.value })}
                                                        />
                                                    </div>
                                                </div>
                                            ))}
                                            {clientInvoices.filter(i => i.client_id === selectedPayment.client_id && i.status !== 'pagada').length === 0 && (
                                                <p className="text-center text-secondary py-4">No hay facturas pendientes para este cliente.</p>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {modalType === 'credit_limit' && (
                                    <>
                                        <div className="input-group">
                                            <label className="input-label">Cliente</label>
                                            <input className="input" disabled value={formData.company_name} />
                                        </div>
                                        <div className="input-group">
                                            <label className="input-label">Límite de Crédito</label>
                                            <input className="input" type="number" required value={formData.credit_limit} onChange={e => setFormData({ ...formData, credit_limit: e.target.value })} />
                                        </div>
                                        <div className="flex items-center gap-2 mt-2">
                                            <input type="checkbox" className="w-4 h-4" checked={formData.sales_blocked} onChange={e => setFormData({ ...formData, sales_blocked: e.target.checked })} />
                                            <label>Bloqueo Manual de Ventas</label>
                                        </div>
                                    </>
                                )}
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={handleClose}>Cancelar</button>
                                <button type="submit" className="btn btn-primary">Guardar</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
