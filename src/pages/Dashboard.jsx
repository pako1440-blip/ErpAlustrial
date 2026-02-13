import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { Icons } from '../components/Layout';
import './Dashboard.css';

export default function Dashboard() {
    const { user } = useAuth();
    const {
        projects,
        reports,
        tasks,
        attendance,
        prospects,
        products,
        purchaseOrders,
        vendorBills,
        clientInvoices,
        vehicles
    } = useData();

    // Calculations
    const pendingTasks = tasks.filter(t => t.status === 'pending').length;
    const todayAttendance = attendance.filter(a => a.date === new Date().toISOString().split('T')[0]).length;
    const lowStockItems = products.filter(p => p.quantity <= p.minStock).length;
    const activePurchases = purchaseOrders.filter(o => o.status !== 'Received').length;

    const activeVehicles = vehicles?.filter(v => v.status === 'active').length || 0;
    const cxpTotal = vendorBills?.filter(b => b.status !== 'paid').reduce((s, b) => s + (parseFloat(b.total_amount) || 0), 0) || 0;
    const cxcTotal = clientInvoices?.filter(i => i.status !== 'paid').reduce((s, i) => s + (parseFloat(i.total_amount) || 0), 0) || 0;

    // Estadísticas Agrupadas
    const operationalStats = [
        { label: 'Proyectos Activos', value: projects.length, icon: <Icons.Projects />, color: 'primary' },
        { label: 'Tareas Pendientes', value: pendingTasks, icon: <Icons.Tasks />, color: 'warning' },
        { label: 'Reportes Totales', value: reports.length, icon: <Icons.Reports />, color: 'success' },
        { label: 'Asistencia Hoy', value: todayAttendance, icon: <Icons.Attendance />, color: 'primary' },
    ];

    const financialStats = [
        { label: 'Compras Activas', value: activePurchases, icon: <Icons.Purchases />, color: 'primary' },
        { label: 'Cuentas por Pagar', value: `$${cxpTotal.toLocaleString()}`, icon: <Icons.AccountsPayable />, color: 'error' },
        { label: 'Cuentas por Cobrar', value: `$${cxcTotal.toLocaleString()}`, icon: <Icons.AccountsReceivable />, color: 'success' },
        { label: 'Prospectos', value: prospects.length, icon: <Icons.Prospects />, color: 'success' },
    ];

    const resourceStats = [
        { label: 'Stock Bajo', value: lowStockItems, icon: <Icons.Inventory />, color: lowStockItems > 0 ? 'warning' : 'success' },
        { label: 'Flotilla Activa', value: activeVehicles, icon: <Icons.Fleet />, color: 'primary' },
    ];

    // Reportes recientes
    const recentReports = reports.slice(0, 5);

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('es-MX', {
            day: '2-digit',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getProjectName = (projectId) => {
        const project = projects.find(p => p.id === projectId);
        return project?.name || 'Proyecto';
    };

    return (
        <div className="dashboard page-enter">
            {/* Header */}
            <header className="dashboard-header">
                <div>
                    <h1>¡Hola, {user?.name || 'Usuario'}! 👋</h1>
                    <p>Resumen general de operaciones</p>
                </div>

            </header>

            {/* Stats */}
            <section className="stats-grid">
                {/* Operaciones */}
                <h2 className="text-lg font-bold mb-4 mt-2 text-gray-700">Operaciones</h2>
                <div className="stats-grid mb-8">
                    {operationalStats.map((stat, index) => (
                        <div key={index} className={`stat-card border-l-4 border-${stat.color}-500`}>
                            <div className={`stat-icon text-${stat.color}-600 bg-${stat.color}-50`}>
                                {stat.icon}
                            </div>
                            <div className="stat-info">
                                <h3>{stat.value}</h3>
                                <p>{stat.label}</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Finanzas */}
                <h2 className="text-lg font-bold mb-4 text-gray-700">Finanzas y Comercial</h2>
                <div className="stats-grid mb-8">
                    {financialStats.map((stat, index) => (
                        <div key={index} className={`stat-card border-l-4 border-${stat.color}-500`}>
                            <div className={`stat-icon text-${stat.color}-600 bg-${stat.color}-50`}>
                                {stat.icon}
                            </div>
                            <div className="stat-info">
                                <h3>{stat.value}</h3>
                                <p>{stat.label}</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Recursos */}
                <h2 className="text-lg font-bold mb-4 text-gray-700">Recursos e Inventario</h2>
                <div className="stats-grid mb-8">
                    {resourceStats.map((stat, index) => (
                        <div key={index} className={`stat-card border-l-4 border-${stat.color}-500`}>
                            <div className={`stat-icon text-${stat.color}-600 bg-${stat.color}-50`}>
                                {stat.icon}
                            </div>
                            <div className="stat-info">
                                <h3>{stat.value}</h3>
                                <p>{stat.label}</p>
                            </div>
                        </div>
                    ))}
                </div></section>

            {/* Quick Actions */}
            <section className="quick-actions">
                <h2>Acciones Rápidas</h2>
                <div className="actions-grid">
                    <Link to="/new-report" className="action-card">
                        <div className="action-icon">
                            <Icons.Camera />
                        </div>
                        <h3>Capturar Fotos</h3>
                        <p>Crea un nuevo reporte fotográfico</p>
                    </Link>

                    <Link to="/projects" className="action-card">
                        <div className="action-icon">
                            <Icons.Projects />
                        </div>
                        <h3>Nuevo Proyecto</h3>
                        <p>Crea un nuevo proyecto de obra</p>
                    </Link>

                    <Link to="/inventory" className="action-card">
                        <div className="action-icon">
                            <Icons.Inventory />
                        </div>
                        <h3>Nuevo Producto</h3>
                        <p>Registrar item en el inventario</p>
                    </Link>

                    <Link to="/purchases" className="action-card">
                        <div className="action-icon">
                            <Icons.Purchases />
                        </div>
                        <h3>Orden de Compra</h3>
                        <p>Crear nueva requisición</p>
                    </Link>
                </div>
            </section>

            {/* Recent Reports */}
            <section className="recent-reports">
                <div className="section-header">
                    <h2>Reportes Recientes</h2>
                    <Link to="/reports" className="btn btn-ghost">
                        Ver todos
                        <Icons.Plus />
                    </Link>
                </div>

                {recentReports.length > 0 ? (
                    <div className="reports-list">
                        {recentReports.map((report, index) => (
                            <Link
                                key={report.id}
                                to={`/reports/${report.id}`}
                                className="report-item"
                                style={{ animationDelay: `${index * 0.05}s` }}
                            >
                                <div className="report-icon">
                                    <Icons.Reports />
                                </div>
                                <div className="report-info">
                                    <h4>{report.title}</h4>
                                    <p>{getProjectName(report.project_id)}</p>
                                </div>
                                <div className="report-meta">
                                    <span className="badge badge-primary">{report.photos_count} fotos</span>
                                    <span className="report-date">{formatDate(report.created_at)}</span>
                                </div>
                            </Link>
                        ))}
                    </div>
                ) : (
                    <div className="empty-state">
                        <div className="empty-state-icon">
                            <Icons.Dashboard />
                        </div>
                        <h3 className="empty-state-title">Sin reportes aún</h3>
                        <p className="empty-state-description">
                            Crea tu primer reporte fotográfico para comenzar
                        </p>
                        <Link to="/new-report" className="btn btn-primary">
                            <Icons.Plus />
                            Crear Reporte
                        </Link>
                    </div>
                )}
            </section>
        </div>
    );
}
