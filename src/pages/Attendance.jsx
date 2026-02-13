import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import './Attendance.css';

export default function Attendance() {
    const { users, attendance, projects } = useData();
    const navigate = useNavigate();

    // Stats Logic
    const today = new Date().toISOString().split('T')[0];
    const todaysAttendance = attendance.filter(a => a.date === today);
    const stats = {
        present: todaysAttendance.filter(a => a.status === 'present').length,
        late: todaysAttendance.filter(a => a.status === 'late').length,
        absent: users.length - todaysAttendance.length
    };

    // Report State
    const [reportType, setReportType] = useState('daily'); // 'daily' | 'weekly'
    const [reportDate, setReportDate] = useState(today);
    const [selectedProject, setSelectedProject] = useState('');


    // Helpers
    const getStatusBadge = (record) => {
        if (!record) return <span className="badge badge-absent">Ausente</span>;
        if (record.status === 'late') return <span className="badge badge-late">Retardo</span>;
        if (record.check_out) return <span className="badge badge-complete">Completo</span>;
        return <span className="badge badge-present">Presente</span>;
    };

    const formatTime = (isoString) => {
        if (!isoString) return '--:--';
        return new Date(isoString).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
    };

    const getWeekRange = (dateString) => {
        const date = new Date(dateString);
        const day = date.getDay(); // 0 is Sunday
        const diff = date.getDate() - day + (day === 0 ? -6 : 1); // Adjust to Monday
        const monday = new Date(date.setDate(diff));
        const sunday = new Date(date.setDate(monday.getDate() + 6));
        return { start: monday, end: sunday };
    };

    const generateReport = () => {
        const doc = new jsPDF();

        // Title
        doc.setFontSize(18);
        doc.text('Reporte de Asistencia', 14, 20);

        if (selectedProject) {
            const project = projects.find(p => p.id === selectedProject);
            doc.setFontSize(14);
            doc.text(`Proyecto: ${project ? project.name : 'Desconocido'}`, 14, 28);
        }

        doc.setFontSize(11);
        doc.setTextColor(100);

        let titleDate = '';
        let filteredAttendance = [];
        let tableData = [];

        if (reportType === 'daily') {
            titleDate = `Fecha: ${reportDate}`;
            filteredAttendance = attendance.filter(a => a.date === reportDate);

            if (selectedProject) {
                filteredAttendance = filteredAttendance.filter(a => a.project_id === selectedProject);
            }

            // Build Table Data for Daily (Include all users even if absent, unless project filter is on)
            // If project filter is on, only show users who attended that project? Or show all users and mark absent/other project?
            // User requested "report per project", so likely only those present in that project or assigned (but we don't have assignment yet).
            // Let's filter to show only those who have a record in this project, OR if no project filter, show all.

            const usersToShow = selectedProject
                ? users.filter(u => filteredAttendance.some(a => a.user_id === u.id))
                : users;

            if (selectedProject && usersToShow.length === 0) {
                alert("No hay registros para este proyecto en la fecha seleccionada.");
                return;
            }

            tableData = usersToShow.map(user => {
                const record = filteredAttendance.find(a => a.user_id === user.id);
                // If filtering by project, we only care about records matching that project (already filtered above)
                // So if no record found in filteredAttendance, they were not here for this project

                const status = record ? (record.status === 'late' ? 'Retardo' : 'Presente') : 'Ausente';
                const checkIn = record ? formatTime(record.check_in) : '--';
                const checkOut = record?.check_out ? formatTime(record.check_out) : '--';
                const projectName = record?.project_id ? (projects.find(p => p.id === record.project_id)?.name || 'Sin Asignar') : '--';

                return [user.name, user.role, projectName, checkIn, checkOut, status];
            });

        } else {
            const { start, end } = getWeekRange(reportDate);
            titleDate = `Semana: ${start.toLocaleDateString()} - ${end.toLocaleDateString()}`;

            // For weekly, we might list every record found in that range
            const startStr = start.toISOString().split('T')[0];
            const endStr = end.toISOString().split('T')[0];

            // Simple filter: get all records within range
            // Note: Comparing strings YYYY-MM-DD works for range
            let weekRecords = attendance.filter(a => a.date >= startStr && a.date <= endStr);

            if (selectedProject) {
                weekRecords = weekRecords.filter(a => a.project_id === selectedProject);
            }

            // Sort by Date then Name
            weekRecords.sort((a, b) => a.date.localeCompare(b.date));

            tableData = weekRecords.map(record => {
                const user = users.find(u => u.id === record.user_id) || { name: 'Desconocido', role: '?' };
                const status = record.status === 'late' ? 'Retardo' : 'Presente';
                const projectName = record.project_id ? (projects.find(p => p.id === record.project_id)?.name || 'Sin Asignar') : '--';

                return [
                    record.date,
                    user.name,
                    user.role,
                    projectName,
                    formatTime(record.check_in),
                    formatTime(record.check_out),
                    status
                ];
            });
        }

        doc.text(titleDate, 14, selectedProject ? 36 : 28);

        const headers = reportType === 'daily'
            ? [['Empleado', 'Puesto', 'Proyecto', 'Entrada', 'Salida', 'Estatus']]
            : [['Fecha', 'Empleado', 'Puesto', 'Proyecto', 'Entrada', 'Salida', 'Estatus']];

        autoTable(doc, {
            startY: selectedProject ? 42 : 35,
            head: headers,
            body: tableData,
            theme: 'grid',
            headStyles: { fillColor: [15, 23, 42] }, // Navy Blue
            styles: { fontSize: 8 },
            didParseCell: (data) => {
                // Highlight 'Retardo' / 'late' in Red
                if (data.section === 'body') {
                    const statusIndex = reportType === 'daily' ? 5 : 6;
                    if (data.column.index === statusIndex) {
                        if (data.cell.raw === 'Retardo') {
                            data.cell.styles.textColor = [220, 38, 38]; // Red
                            data.cell.styles.fontStyle = 'bold';
                        } else if (data.cell.raw === 'Ausente') {
                            data.cell.styles.textColor = [150, 150, 150];
                        } else {
                            data.cell.styles.textColor = [22, 163, 74]; // Green
                        }
                    }
                }
            }
        });

        doc.save(`Asistencia-${reportType}-${reportDate}-${selectedProject ? 'Proyecto' : 'General'}.pdf`);
    };

    return (
        <div className="attendance-page page-enter">
            <header className="attendance-header">
                <div>
                    <h1>Control de Asistencia</h1>
                    <p>{new Date().toLocaleDateString('es-MX', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                </div>

                {/* Report Controls */}
                <div className="report-controls fade-in-up">
                    <div className="control-group">
                        <select
                            value={reportType}
                            onChange={(e) => setReportType(e.target.value)}
                            className="select-input"
                        >
                            <option value="daily">Reporte Diario</option>
                            <option value="weekly">Reporte Semanal</option>
                        </select>

                        <select
                            value={selectedProject}
                            onChange={(e) => setSelectedProject(e.target.value)}
                            className="select-input"
                            style={{ maxWidth: '200px' }}
                        >
                            <option value="">Todos los Proyectos</option>
                            {projects.map(p => (
                                <option key={p.id} value={p.id}>{p.name}</option>
                            ))}
                        </select>

                        <input
                            type="date"
                            value={reportDate}
                            onChange={(e) => setReportDate(e.target.value)}
                            className="date-input"
                        />
                        <button className="btn btn-primary" onClick={generateReport}>
                            {selectedProject ? 'Descargar PDF (Proyecto)' : 'Descargar PDF (General)'}
                        </button>
                    </div>
                </div>
            </header>

            <div className="stats-grid">
                <div className="stat-card">
                    <span className="stat-value text-success">{stats.present}</span>
                    <span className="stat-label">Presentes</span>
                </div>
                <div className="stat-card">
                    <span className="stat-value text-warning">{stats.late}</span>
                    <span className="stat-label">Retardos</span>
                </div>
                <div className="stat-card">
                    <span className="stat-value text-danger">{stats.absent}</span>
                    <span className="stat-label">Ausentes</span>
                </div>
            </div>

            <div className="attendance-list-container">
                <h3>Registro del Día</h3>
                <div className="attendance-list">
                    {users.filter(user => {
                        if (!selectedProject) return true;
                        const record = todaysAttendance.find(a => a.user_id === user.id);
                        return record && record.project_id === selectedProject;
                    }).map(user => {
                        const record = todaysAttendance.find(a => a.user_id === user.id);
                        return (
                            <div key={user.id} className="attendance-card">
                                <div className="user-info">
                                    <div className="user-avatar-small">
                                        {user.name.charAt(0)}
                                    </div>
                                    <div className="user-details">
                                        <span className="user-name">{user.name}</span>
                                        <span className="user-role">{user.role}</span>
                                    </div>
                                </div>
                                <div className="attendance-times">
                                    <div className="time-block">
                                        <span className="time-label">Entrada</span>
                                        <span className={`time-value ${record ? '' : 'text-muted'}`}>
                                            {record ? formatTime(record.check_in) : '--:--'}
                                        </span>
                                    </div>
                                    <div className="time-block">
                                        <span className="time-label">Salida</span>
                                        <span className={`time-value ${record?.check_out ? '' : 'text-muted'}`}>
                                            {record?.check_out ? formatTime(record.check_out) : '--:--'}
                                        </span>
                                    </div>
                                </div>
                                <div className="attendance-status">
                                    {getStatusBadge(record)}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            <Link to="/attendance/action" className="fab-add-task" title="Registrar Entrada/Salida">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 4v16m8-8H4" />
                </svg>
            </Link>
        </div>
    );
}
