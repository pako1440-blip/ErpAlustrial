import { useState, useMemo } from 'react';
import { useData } from '../context/DataContext';
import {
    ComposedChart, BarChart, Bar, LineChart, Line, AreaChart, Area, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658'];

// --- REUSABLE UI COMPONENTS ---

const Sparkline = ({ data, color, dataKey = 'value' }) => (
    <ResponsiveContainer width="100%" height={50}>
        <AreaChart data={data}>
            <Area type="monotone" dataKey={dataKey} stroke={color} fill={color} fillOpacity={0.3} />
        </AreaChart>
    </ResponsiveContainer>
);

const MiniTrend = ({ data, color, dataKey = 'value' }) => (
    <div style={{ width: 80, height: 30 }}>
        <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
                <Line type="monotone" dataKey={dataKey} stroke={color} strokeWidth={2} dot={false} />
            </LineChart>
        </ResponsiveContainer>
    </div>
);

const KPICard = ({ title, value, subtext, data, color }) => (
    <div className="bg-white p-4 shadow-sm relative overflow-hidden border-l-4" style={{ borderColor: color }}>
        <h3 className="text-gray-500 text-sm font-bold uppercase">{title}</h3>
        <div className="flex justify-between items-end mt-2 relative z-10">
            <span className="text-2xl font-bold text-gray-800">{value}</span>
        </div>
        {subtext && <div className="text-xs font-bold mt-1 text-gray-500">{subtext}</div>}
        <div className="absolute bottom-0 left-0 right-0 h-16 opacity-50 z-0">
            <Sparkline data={data} color={color} />
        </div>
    </div>
);

// --- MAIN TEMPLATE ---
const DashboardTemplate = ({ title, activeTab, onTabChange, kpis, gridData, charts, table }) => {
    return (
        <div className="p-4 bg-gray-100 min-h-screen font-sans space-y-4">
            {/* HEADER & TABS */}
            <div className="flex flex-col md:flex-row justify-between items-center bg-white p-4 shadow-sm">
                <div>
                    <span className="font-bold text-xl text-blue-600 italic">ERP<span className="text-gray-600">Corp</span></span>
                    <span className="mx-2 text-gray-300">|</span>
                    <span className="font-bold text-gray-700">{title}</span>
                </div>
                <div className="flex gap-1 overflow-x-auto">
                    {['General', 'RRHH', 'Comercial', 'Compras', 'Proyectos'].map(tab => (
                        <button
                            key={tab}
                            onClick={() => onTabChange(tab)}
                            className={`px-4 py-2 text-sm font-bold uppercase transition-colors ${activeTab === tab ? 'bg-black text-white' : 'bg-gray-200 text-gray-600 hover:bg-gray-300'}`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>
            </div>

            {/* TOP ROW: KPIs + Grid */}
            <div className="grid grid-cols-12 gap-4">
                {/* KPI CARDS (Col 1-4) */}
                <div className="col-span-12 md:col-span-4 space-y-4">
                    {kpis.map((kpi, i) => (
                        <KPICard key={i} {...kpi} />
                    ))}
                </div>

                {/* MATRIX GRID (Col 5-8) */}
                <div className="col-span-12 md:col-span-5 bg-white shadow-sm p-0 overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-black text-white">
                            <tr>
                                <th className="p-2 text-left">Indicador</th>
                                <th className="p-2 text-right">Valor Actual</th>
                                <th className="p-2 text-center">Tendencia (6m)</th>
                            </tr>
                        </thead>
                        <tbody>
                            {gridData.map((row, i) => (
                                <tr key={i} className="border-b">
                                    <td className="p-2 font-bold">{row.label}</td>
                                    <td className="p-2 text-right font-mono">{row.value}</td>
                                    <td className="p-2 flex justify-center">
                                        <MiniTrend data={row.trend} color={row.color} />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* LOGO/FILTERS (Col 9-12) - Keeping simplified for layout reuse */}
                <div className="col-span-12 md:col-span-3 flex flex-col gap-2">
                    <div className="bg-blue-600 p-4 text-white text-center font-bold shadow-sm h-full flex items-center justify-center flex-col">
                        <div className="text-4xl mb-2">2026</div>
                        <div className="text-xl opacity-75">REPORTE EJECUTIVO</div>
                        <div className="mt-4 text-xs bg-blue-800 p-1 rounded">Actualizado: {new Date().toLocaleDateString()}</div>
                    </div>
                </div>
            </div>

            {/* CHARTS ROW */}
            <div className="grid grid-cols-12 gap-4">
                {/* Main Trend Chart */}
                <div className="col-span-12 md:col-span-4 bg-white p-3 shadow-sm">
                    <h4 className="text-center text-sm font-semibold mb-2">{charts.main.title}</h4>
                    <div className="h-60">
                        <ResponsiveContainer>
                            <ComposedChart data={charts.main.data}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                                <YAxis yAxisId="left" orientation="left" tick={{ fontSize: 10 }} />
                                {charts.main.lineKey && <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10 }} />}
                                <Tooltip />
                                <Bar yAxisId="left" dataKey={charts.main.barKey} fill="#0088FE" barSize={20} />
                                {charts.main.lineKey && <Line yAxisId="right" type="monotone" dataKey={charts.main.lineKey} stroke="#000000" strokeWidth={2} dot={false} />}
                            </ComposedChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Secondary Multi-Line Chart */}
                <div className="col-span-12 md:col-span-4 bg-white p-3 shadow-sm">
                    <h4 className="text-center text-sm font-semibold mb-2">{charts.secondary.title}</h4>
                    <div className="h-60">
                        <ResponsiveContainer>
                            <LineChart data={charts.secondary.data}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                                <YAxis tick={{ fontSize: 10 }} />
                                <Tooltip />
                                {charts.secondary.keys.map((k, i) => (
                                    <Line key={k} type="monotone" dataKey={k} stroke={COLORS[i % COLORS.length]} dot={false} strokeWidth={2} />
                                ))}
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Horizontal Bar */}
                <div className="col-span-12 md:col-span-4 bg-white p-3 shadow-sm">
                    <h4 className="text-center text-sm font-semibold mb-2">{charts.tertiary.title}</h4>
                    <div className="h-60 overflow-y-auto">
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart layout="vertical" data={charts.tertiary.data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                                <XAxis type="number" hide />
                                <YAxis dataKey="name" type="category" width={90} tick={{ fontSize: 10 }} />
                                <Tooltip />
                                <Bar dataKey="value" fill="#82ca9d" radius={[0, 4, 4, 0]} label={{ position: 'right', fill: '#000', fontSize: 10 }} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* BOTTOM ROW */}
            <div className="grid grid-cols-12 gap-4">
                {/* TABLE */}
                <div className="col-span-12 md:col-span-8 bg-white shadow-sm">
                    <div className="bg-black text-white p-2 text-sm font-bold">{table.title}</div>
                    <div className="overflow-x-auto">
                        <table className="table w-full table-compact text-xs">
                            <thead>
                                <tr>{table.headers.map((h, i) => <th key={i}>{h}</th>)}</tr>
                            </thead>
                            <tbody>
                                {table.rows.map((row, i) => (
                                    <tr key={i} className={i % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                                        {Object.values(row).map((val, j) => <td key={j}>{val}</td>)}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* DONUT */}
                <div className="col-span-12 md:col-span-4 bg-white p-3 shadow-sm">
                    <h4 className="text-center text-sm font-semibold mb-2">{charts.pie.title}</h4>
                    <div className="h-64 flex justify-center">
                        <ResponsiveContainer>
                            <PieChart>
                                <Pie data={charts.pie.data} innerRadius={60} outerRadius={80} dataKey="value">
                                    {charts.pie.data.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                                </Pie>
                                <Tooltip />
                                <Legend layout="vertical" verticalAlign="middle" align="right" />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default function ExecutiveReports() {
    const { clientInvoices, vendorBills, projects, employees, incidents, products, attendance, prospects } = useData();
    const [activeTab, setActiveTab] = useState('General');

    const formatCurrency = (val) => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(val);

    // --- DATA PREPARATION per TAB ---
    // (In a real app, this would be much more complex aggregation logic)

    // 1. MOCK HISTORY GENERATOR (Reusable)
    const generateHistory = (base, volatility) => {
        return Array.from({ length: 12 }, (_, i) => ({
            name: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'][i],
            value: Math.max(0, base + (Math.random() - 0.5) * volatility)
        }));
    };

    const getViewData = () => {
        const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

        switch (activeTab) {
            case 'RRHH':
                return {
                    title: 'Recursos Humanos y Asistencia',
                    kpis: [
                        { title: 'Plantilla Activa', value: employees.filter(e => e.status === 'Active').length, color: '#0088FE', data: generateHistory(employees.length, 5) },
                        { title: 'Tasa Asistencia Hoy', value: '94%', color: '#00C49F', data: generateHistory(95, 10) }
                    ],
                    gridData: [
                        { label: 'Incidencias (Mes)', value: incidents.length, trend: generateHistory(5, 5), color: '#FF8042' },
                        { label: 'Retardos Promedio', value: '3.2', trend: generateHistory(3, 1), color: '#8884d8' }
                    ],
                    charts: {
                        main: { title: 'Asistencia vs Faltas', data: months.map(m => ({ name: m, Asistencia: 90 + Math.random() * 10, Faltas: Math.random() * 5 })), barKey: 'Asistencia', lineKey: 'Faltas' },
                        secondary: { title: 'Tipos de Incidencia', data: months.map(m => ({ name: m, Retardo: Math.random() * 10, Falta: Math.random() * 2, Incapacidad: Math.random() * 1 })), keys: ['Retardo', 'Falta', 'Incapacidad'] },
                        tertiary: { title: 'Ausentismo por Depto', data: [{ name: 'Ventas', value: 12 }, { name: 'Ops', value: 8 }, { name: 'Admin', value: 2 }] },
                        pie: { title: 'Distribución Faltas', data: [{ name: 'Justificada', value: 30 }, { name: 'Injustificada', value: 10 }, { name: 'Enfermedad', value: 50 }] }
                    },
                    table: {
                        title: 'Últimas Incidencias',
                        headers: ['Fecha', 'Empleado', 'Tipo', 'Estado'],
                        rows: incidents.slice(0, 5).map(i => ({ date: i.date, emp: i.employee?.name || 'N/A', type: i.type, status: 'Revisado' }))
                    }
                };

            case 'Comercial':
                return {
                    title: 'Ventas y Cobranza',
                    kpis: [
                        { title: 'Ingresos Mensuales', value: formatCurrency(Math.random() * 500000), color: '#0088FE', data: generateHistory(500000, 100000) },
                        { title: 'Cuentas por Cobrar', value: formatCurrency(Math.random() * 200000), color: '#FF8042', data: generateHistory(200000, 50000) }
                    ],
                    gridData: [
                        { label: 'Prospectos Nuevos', value: prospects.length, trend: generateHistory(20, 10), color: '#00C49F' },
                        { label: 'Tasa Conversión', value: '18%', trend: generateHistory(15, 5), color: '#8884d8' }
                    ],
                    charts: {
                        main: { title: 'Facturación vs Cobrado', data: months.map(m => ({ name: m, Facturado: Math.random() * 500000, Cobrado: Math.random() * 450000 })), barKey: 'Facturado', lineKey: 'Cobrado' },
                        secondary: { title: 'Pipeline por Etapa', data: months.map(m => ({ name: m, New: Math.random() * 20, Won: Math.random() * 10 })), keys: ['New', 'Won'] },
                        tertiary: { title: 'Clientes Top', data: [{ name: 'Cliente A', value: 50000 }, { name: 'Cliente B', value: 40000 }, { name: 'Cliente C', value: 30000 }] },
                        pie: { title: 'Estatus Cartera', data: [{ name: 'Al Corriente', value: 70 }, { name: 'Vencido <30', value: 20 }, { name: 'Vencido >90', value: 10 }] }
                    },
                    table: {
                        title: 'Facturas Vencidas',
                        headers: ['Cliente', 'Fecha', 'Monto', 'Días'],
                        rows: [{ c: 'Cliente X', d: '2025-01-01', m: '$15,000', days: 30 }, { c: 'Cliente Y', d: '2025-01-05', m: '$8,000', days: 25 }]
                    }
                };

            case 'Compras':
                return {
                    title: 'Compras e Inventario',
                    kpis: [
                        { title: 'Gasto Mensual', value: formatCurrency(Math.random() * 300000), color: '#FF8042', data: generateHistory(300000, 50000) },
                        { title: 'Valor Inventario', value: formatCurrency(products.reduce((s, p) => s + (p.price * p.stock), 0)), color: '#FFBB28', data: generateHistory(products.length * 1000, 5000) }
                    ],
                    gridData: [
                        { label: 'Ordenes Abiertas', value: '12', trend: generateHistory(10, 5), color: '#8884d8' },
                        { label: 'Productos Bajos', value: products.filter(p => p.stock < p.min_stock).length, trend: generateHistory(5, 5), color: '#FF0000' }
                    ],
                    charts: {
                        main: { title: 'Compras vs Pagos', data: months.map(m => ({ name: m, Compras: Math.random() * 300000, Pagos: Math.random() * 280000 })), barKey: 'Compras', lineKey: 'Pagos' },
                        secondary: { title: 'Inflación Precios', data: months.map(m => ({ name: m, Acero: 100 + Math.random() * 10, Cemento: 200 + Math.random() * 15 })), keys: ['Acero', 'Cemento'] },
                        tertiary: { title: 'Proveedores Top', data: [{ name: 'Prov A', value: 100000 }, { name: 'Prov B', value: 80000 }, { name: 'Prov C', value: 60000 }] },
                        pie: { title: 'Gasto por Categoría', data: [{ name: 'Materia Prima', value: 60 }, { name: 'Servicios', value: 30 }, { name: 'Activos', value: 10 }] }
                    },
                    table: {
                        title: 'Ordenes Recientes',
                        headers: ['Proveedor', 'Fecha', 'Total', 'Estatus'],
                        rows: vendorBills.slice(0, 5).map(b => ({ p: b.vendor_name || 'Prov', d: b.date || '2025-01-01', t: formatCurrency(b.total_amount || 0), s: b.status || 'Pending' }))
                    }
                };

            case 'Proyectos':
                return {
                    title: 'Avance de Proyectos',
                    kpis: [
                        { title: 'Proyectos Activos', value: projects.filter(p => p.status === 'In Progress').length, color: '#00C49F', data: generateHistory(5, 2) },
                        { title: 'Tareas Completadas', value: '85%', color: '#0088FE', data: generateHistory(80, 10) }
                    ],
                    gridData: [
                        { label: 'Presupuesto Ejercido', value: '65%', trend: generateHistory(60, 5), color: '#FFBB28' },
                        { label: 'Retrasos Críticos', value: '2', trend: generateHistory(1, 1), color: '#FF0000' }
                    ],
                    charts: {
                        main: { title: 'Avance Real vs Plan', data: months.map(m => ({ name: m, Real: Math.random() * 100, Plan: Math.random() * 100 })), barKey: 'Real', lineKey: 'Plan' },
                        secondary: { title: 'Horas Hombre', data: months.map(m => ({ name: m, Site: Math.random() * 500, Office: Math.random() * 200 })), keys: ['Site', 'Office'] },
                        tertiary: { title: 'Avance por Proyecto', data: projects.slice(0, 5).map(p => ({ name: p.name?.substring(0, 10), value: Math.random() * 100 })) },
                        pie: { title: 'Estatus Global', data: [{ name: 'A tiempo', value: 70 }, { name: 'Retraso', value: 20 }, { name: 'Riesgo', value: 10 }] }
                    },
                    table: {
                        title: 'Proyectos Recientes',
                        headers: ['Proyecto', 'Cliente', 'Inicio', 'Estatus'],
                        rows: projects.slice(0, 5).map(p => ({ n: p.name, c: 'Cliente', s: p.start_date, st: p.status }))
                    }
                };

            default: // General
                return {
                    title: 'Visión Corporativa General',
                    kpis: [
                        { title: 'Ingresos Totales', value: formatCurrency(1245000), color: '#0088FE', data: generateHistory(1000000, 200000) },
                        { title: 'Gastos Operativos', value: formatCurrency(850000), color: '#FF8042', data: generateHistory(800000, 100000) }
                    ],
                    gridData: [
                        { label: 'Net Profit', value: formatCurrency(395000), trend: generateHistory(200000, 50000), color: '#00C49F' },
                        { label: 'Cash Flow', value: formatCurrency(150000), trend: generateHistory(100000, 30000), color: '#8884d8' }
                    ],
                    charts: {
                        main: { title: 'Evolución Corporativa', data: months.map(m => ({ name: m, Ingresos: Math.random() * 20000, Gastos: Math.random() * 15000 })), barKey: 'Ingresos', lineKey: 'Gastos' },
                        secondary: { title: 'Tendencias Clave', data: months.map(m => ({ name: m, Ventas: Math.random() * 100, Costos: Math.random() * 80 })), keys: ['Ventas', 'Costos'] },
                        tertiary: { title: 'Top Clientes', data: [{ name: 'A', value: 100 }, { name: 'B', value: 80 }, { name: 'C', value: 60 }] },
                        pie: { title: 'Distribución de Costos', data: [{ name: 'Ops', value: 60 }, { name: 'Admin', value: 30 }, { name: 'Fin', value: 10 }] }
                    },
                    table: {
                        title: 'Resumen Mensual',
                        headers: ['Mes', 'Ingreso', 'Gasto', 'Neto'],
                        rows: months.slice(0, 5).map(m => ({ m: m, i: '$100k', g: '$80k', n: '$20k' }))
                    }
                };
        }
    };

    const data = getViewData();

    return (
        <DashboardTemplate
            title={data.title}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            kpis={data.kpis}
            gridData={data.gridData}
            charts={data.charts}
            table={data.table}
        />
    );
}
