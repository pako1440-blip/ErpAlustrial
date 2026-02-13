import { useState } from 'react';
import { useData } from '../context/DataContext';
import './HR.css';

export default function HR() {
    const {
        employees, updateEmployee, addEmployee,
        vacationPolicy, leaves, requestLeave,
        incidents, addIncident,
        loans, addLoan, registerLoanPayment
    } = useData();

    const [activeTab, setActiveTab] = useState('directory');
    const [selectedEmployee, setSelectedEmployee] = useState(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [showForm, setShowForm] = useState(false); // For new employee form toggle (Project style)

    // Forms
    const [editForm, setEditForm] = useState({});
    const [newEmp, setNewEmp] = useState({
        name: '', email: '', position: '', department: '',
        address: '', phone: '', emergency_contact: '',
        curp: '', nss: '', rfc: '', ine: '', // basic fields
        curp_url: '', nss_url: '', rfc_url: '', ine_url: '' // doc urls
    });
    const [leaveForm, setLeaveForm] = useState({ employee_id: '', start_date: '', end_date: '', type: 'Vacation', description: '' });
    const [incidentForm, setIncidentForm] = useState({ employee_id: '', date: '', type: 'Lateness', description: '' });
    const [loanForm, setLoanForm] = useState({ employee_id: '', type: 'Internal_Loan', total_amount: 0, period_deduction_amount: 0 });
    const [payForm, setPayForm] = useState({ loan_id: '', amount: 0, payroll_period: '' });

    // Helpers
    const getVacationBalance = (empId) => {
        const emp = employees.find(e => e.id === empId);
        if (!emp || !emp.hired_at) return 0;
        const years = new Date().getFullYear() - new Date(emp.hired_at).getFullYear();
        const policy = vacationPolicy.find(p => p.years_of_service === years) || vacationPolicy[vacationPolicy.length - 1];
        const daysEntitled = policy ? policy.days_entitled : 0;
        const taken = leaves.filter(l => l.employee_id === empId && l.type === 'Vacation' && l.status === 'Approved').reduce((sum, l) => sum + l.total_days, 0);
        return daysEntitled - taken;
    };

    const handleEditClick = (emp) => {
        setSelectedEmployee(emp);
        setEditForm(emp);
        setIsEditModalOpen(true);
    };

    const handleUpdateEmployee = async (e) => {
        e.preventDefault();
        await updateEmployee(selectedEmployee.id, editForm);
        setIsEditModalOpen(false);
    };

    const handleRequestLeave = async (e) => {
        e.preventDefault();
        const diff = Math.ceil((new Date(leaveForm.end_date) - new Date(leaveForm.start_date)) / (1000 * 60 * 60 * 24)) + 1;
        await requestLeave({ ...leaveForm, total_days: diff, status: 'Approved' });
        setLeaveForm({ employee_id: '', start_date: '', end_date: '', type: 'Vacation', description: '' });
        alert('Solicitud registrada');
    };

    // New Employee Logic
    const handleSaveEmployee = async () => {
        try {
            await addEmployee({
                ...newEmp,
                status: 'Active',
                hired_at: new Date().toISOString()
            });
            setShowForm(false);
            setNewEmp({
                name: '', email: '', position: '', department: '',
                address: '', phone: '', emergency_contact: '',
                curp: '', nss: '', rfc: '', ine: '',
                curp_url: '', nss_url: '', rfc_url: '', ine_url: ''
            });
            alert('Empleado registrado exitosamente');
        } catch (error) {
            console.error(error);
            alert('Error al registrar empleado: ' + error.message);
        }
    };

    const handleFileUpload = (field) => {
        // Mock upload - in real app, open file picker and upload to bucket
        const url = prompt("Simulación: Ingrese URL del documento o 'upl' para simular carga", "https://example.com/doc.pdf");
        if (url) {
            setNewEmp(prev => ({ ...prev, [field]: url }));
            alert(`Documento vinculado a ${field}`);
        }
    };

    return (
        <div className="hr-page page-enter p-6">
            {/* MATCHING PROJECTS HEADER STYLE */}
            <header className="page-header">
                <div>
                    <h1>Recursos Humanos</h1>
                    <p>Gestiona el capital humano y expedientes</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
                    {showForm ? 'Cancelar' : 'Nuevo Empleado'}
                </button>
            </header>

            {/* NEW EMPLOYEE FORM (Toggleable) */}
            {showForm && (
                <div className="card employee-form p-6 bg-base-100 shadow mb-8">
                    <h2>Registrar Nuevo Colaborador</h2>
                    <p className="text-gray-500 mb-4">Formulario de alta rápida (Simulación)</p>
                    <div className="form-grid">
                        <input className="input input-bordered" placeholder="Nombre Completo" value={newEmp.name} onChange={e => setNewEmp({ ...newEmp, name: e.target.value })} />
                        <input className="input input-bordered" placeholder="Email Corporativo" value={newEmp.email} onChange={e => setNewEmp({ ...newEmp, email: e.target.value })} />
                        <input className="input input-bordered" placeholder="Puesto" value={newEmp.position} onChange={e => setNewEmp({ ...newEmp, position: e.target.value })} />
                        <input className="input input-bordered" placeholder="Departamento" value={newEmp.department} onChange={e => setNewEmp({ ...newEmp, department: e.target.value })} />

                        {/* New Personal Fields */}
                        <div className="col-span-1 md:col-span-2">
                            <input className="input input-bordered w-full" placeholder="Dirección Completa" value={newEmp.address} onChange={e => setNewEmp({ ...newEmp, address: e.target.value })} />
                        </div>
                        <input className="input input-bordered" placeholder="Teléfono de Contacto" value={newEmp.phone} onChange={e => setNewEmp({ ...newEmp, phone: e.target.value })} />
                        <input className="input input-bordered" placeholder="Contacto de Emergencia" value={newEmp.emergency_contact} onChange={e => setNewEmp({ ...newEmp, emergency_contact: e.target.value })} />

                        {/* Document Fields with Upload */}
                        <div className="col-span-full border-t pt-4 mt-2">
                            <h3 className="font-bold text-sm text-gray-500 mb-3 uppercase">Documentación Obligatoria</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="form-control">
                                    <label className="label">
                                        <span className="label-text">CURP</span>
                                    </label>
                                    <div className="flex gap-2">
                                        <input className="input input-bordered flex-1" placeholder="Clave CURP" value={newEmp.curp} onChange={e => setNewEmp({ ...newEmp, curp: e.target.value })} />
                                        <button className={`btn btn-square ${newEmp.curp_url ? 'btn-success' : 'btn-outline'}`} title="Subir PDF" onClick={() => handleFileUpload('curp_url')}>
                                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
                                        </button>
                                    </div>
                                </div>
                                <div className="form-control">
                                    <label className="label">
                                        <span className="label-text">NSS</span>
                                    </label>
                                    <div className="flex gap-2">
                                        <input className="input input-bordered flex-1" placeholder="Número de Seguridad Social" value={newEmp.nss} onChange={e => setNewEmp({ ...newEmp, nss: e.target.value })} />
                                        <button className={`btn btn-square ${newEmp.nss_url ? 'btn-success' : 'btn-outline'}`} title="Subir PDF" onClick={() => handleFileUpload('nss_url')}>
                                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
                                        </button>
                                    </div>
                                </div>
                                <div className="form-control">
                                    <label className="label">
                                        <span className="label-text">RFC</span>
                                    </label>
                                    <div className="flex gap-2">
                                        <input className="input input-bordered flex-1" placeholder="RFC con Homoclave" value={newEmp.rfc} onChange={e => setNewEmp({ ...newEmp, rfc: e.target.value })} />
                                        <button className={`btn btn-square ${newEmp.rfc_url ? 'btn-success' : 'btn-outline'}`} title="Subir PDF" onClick={() => handleFileUpload('rfc_url')}>
                                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
                                        </button>
                                    </div>
                                </div>
                                <div className="form-control">
                                    <label className="label">
                                        <span className="label-text">INE (Identificación)</span>
                                    </label>
                                    <div className="flex gap-2">
                                        <input className="input input-bordered flex-1" placeholder="Clave de Elector" value={newEmp.ine} onChange={e => setNewEmp({ ...newEmp, ine: e.target.value })} />
                                        <button className={`btn btn-square ${newEmp.ine_url ? 'btn-success' : 'btn-outline'}`} title="Subir PDF" onClick={() => handleFileUpload('ine_url')}>
                                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="form-actions gap-2">
                        <button className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancelar</button>
                        <button className="btn btn-primary" onClick={handleSaveEmployee}>Guardar</button>
                    </div>
                </div>
            )}

            {/* PILL TABS MATCHING USER REQUEST */}
            <div className="pill-tabs">
                <button className={`pill-tab ${activeTab === 'directory' ? 'active' : ''}`} onClick={() => setActiveTab('directory')}>Expediente</button>
                <button className={`pill-tab ${activeTab === 'timeoff' ? 'active' : ''}`} onClick={() => setActiveTab('timeoff')}>Vacaciones</button>
                <button className={`pill-tab ${activeTab === 'incidents' ? 'active' : ''}`} onClick={() => setActiveTab('incidents')}>Incidencias</button>
                <button className={`pill-tab ${activeTab === 'loans' ? 'active' : ''}`} onClick={() => setActiveTab('loans')}>Préstamos</button>
            </div>

            {/* DIRECTORY TAB - CARD GRID (PROJECTS STYLE) */}
            {activeTab === 'directory' && (
                <div className="employees-grid">
                    {employees.map((emp, index) => (
                        <div key={emp.id} className="employee-card" style={{ animationDelay: `${index * 0.05}s` }}>
                            <div className="employee-header">
                                <div className="employee-icon text-xl font-bold">
                                    {emp.name.charAt(0)}
                                </div>
                                <div className={`badge ${emp.status === 'Active' ? 'badge-success' : 'badge-warning'}`}>
                                    {emp.status}
                                </div>
                            </div>

                            <h3>{emp.name}</h3>
                            <p className="employee-position">{emp.position}</p>

                            <div className="employee-details-grid">
                                <div className="contact-item">
                                    <span className="contact-label">Depto:</span>
                                    <span className="contact-value">{emp.department}</span>
                                </div>
                                <div className="contact-item">
                                    <span className="contact-label">Email:</span>
                                    <span className="contact-value truncate">{emp.email}</span>
                                </div>
                                <div className="contact-item">
                                    <span className="contact-label">Contrato:</span>
                                    <span className="contact-value text-xs">{emp.contract_type}</span>
                                </div>
                            </div>

                            <div className="employee-meta">
                                <span>Ingreso: {emp.hired_at ? new Date(emp.hired_at).toLocaleDateString() : 'N/A'}</span>
                            </div>

                            <div className="employee-actions flex gap-2">
                                <button className="btn btn-primary btn-sm w-full" onClick={() => handleEditClick(emp)}>
                                    Editar Expediente
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* OTHER TABS (Keeping functional but wrapped in container) */}
            {activeTab === 'timeoff' && (
                <div className="space-y-6">
                    <div className="bg-base-100 p-4 rounded-lg shadow border">
                        <h3 className="font-bold mb-2">Solicitar Ausencia</h3>
                        <form onSubmit={handleRequestLeave} className="flex flex-wrap gap-4 items-end">
                            <select className="select select-bordered" value={leaveForm.employee_id} onChange={e => setLeaveForm({ ...leaveForm, employee_id: e.target.value })} required>
                                <option value="">Selecciona Empleado</option>
                                {employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                            </select>
                            <input type="date" className="input input-bordered" value={leaveForm.start_date} onChange={e => setLeaveForm({ ...leaveForm, start_date: e.target.value })} required />
                            <input type="date" className="input input-bordered" value={leaveForm.end_date} onChange={e => setLeaveForm({ ...leaveForm, end_date: e.target.value })} required />
                            <select className="select select-bordered" value={leaveForm.type} onChange={e => setLeaveForm({ ...leaveForm, type: e.target.value })}>
                                <option value="Vacation">Vacaciones</option>
                                <option value="Personal">Personal</option>
                                <option value="Sick">Enfermedad</option>
                            </select>
                            <button className="btn btn-primary">Registrar</button>
                        </form>
                    </div>
                    <div className="bg-white rounded-lg shadow p-4">
                        <table className="table w-full">
                            <thead><tr><th>Empleado</th><th>Días Totales</th><th>Tomados</th><th>Disponibles</th></tr></thead>
                            <tbody>
                                {employees.map(emp => {
                                    const balance = getVacationBalance(emp.id);
                                    const taken = leaves.filter(l => l.employee_id === emp.id && l.type === 'Vacation' && l.status === 'Approved').reduce((s, l) => s + l.total_days, 0);
                                    return (
                                        <tr key={emp.id}>
                                            <td>{emp.name}</td>
                                            <td>{balance + taken}</td>
                                            <td>{taken}</td>
                                            <td className={`font-bold ${balance > 0 ? 'text-green-600' : 'text-red-500'}`}>{balance}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {activeTab === 'incidents' && (
                <div className="space-y-6">
                    <div className="bg-base-100 p-4 rounded-lg shadow border">
                        <h3 className="font-bold mb-2">Registrar Incidencia</h3>
                        <div className="flex flex-wrap gap-4 items-end">
                            <select className="select select-bordered" value={incidentForm.employee_id} onChange={e => setIncidentForm({ ...incidentForm, employee_id: e.target.value })}>
                                <option value="">Empleado</option>
                                {employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                            </select>
                            <input type="date" className="input input-bordered" value={incidentForm.date} onChange={e => setIncidentForm({ ...incidentForm, date: e.target.value })} />
                            <select className="select select-bordered" value={incidentForm.type} onChange={e => setIncidentForm({ ...incidentForm, type: e.target.value })}>
                                <option value="Lateness">Retardo</option>
                                <option value="Unjustified_Absence">Falta Injustificada</option>
                                <option value="Disability">Incapacidad</option>
                            </select>
                            <input className="input input-bordered" placeholder="Descripción" value={incidentForm.description} onChange={e => setIncidentForm({ ...incidentForm, description: e.target.value })} />
                            <button className="btn btn-warning" onClick={async () => {
                                await addIncident(incidentForm);
                                setIncidentForm({ ...incidentForm, description: '' });
                            }}>Guardar</button>
                        </div>
                    </div>
                    <div className="overflow-x-auto bg-white rounded shadow">
                        <table className="table w-full">
                            <thead><tr><th>Fecha</th><th>Empleado</th><th>Tipo</th><th>Descripción</th></tr></thead>
                            <tbody>
                                {incidents.map(inc => (
                                    <tr key={inc.id}>
                                        <td>{inc.date}</td>
                                        <td>{inc.employee?.name}</td>
                                        <td>{inc.type}</td>
                                        <td>{inc.description}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {activeTab === 'loans' && (
                <div className="space-y-6">
                    <div className="bg-base-100 p-4 rounded-lg shadow border flex gap-4 items-end">
                        <select className="select select-bordered" value={loanForm.employee_id} onChange={e => setLoanForm({ ...loanForm, employee_id: e.target.value })}>
                            <option value="">Empleado</option>
                            {employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                        </select>
                        <select className="select select-bordered" value={loanForm.type} onChange={e => setLoanForm({ ...loanForm, type: e.target.value })}>
                            <option value="Infonavit">Infonavit</option>
                            <option value="Fonacot">Fonacot</option>
                            <option value="Internal_Loan">Préstamo Interno</option>
                        </select>
                        <input type="number" className="input input-bordered w-32" placeholder="Monto" value={loanForm.total_amount} onChange={e => setLoanForm({ ...loanForm, total_amount: e.target.value, remaining_balance: e.target.value })} />
                        <button className="btn btn-success" onClick={async () => {
                            await addLoan({ ...loanForm, remaining_balance: loanForm.total_amount });
                            alert('Crédito Creado');
                        }}>Crear Crédito</button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {loans.map(loan => (
                            <div key={loan.id} className="bg-white p-4 rounded shadow border">
                                <div className="flex justify-between">
                                    <h3 className="font-bold">{loan.employee?.name}</h3>
                                    <span className={`badge ${loan.status === 'Paid' ? 'badge-success' : 'badge-primary'}`}>{loan.status}</span>
                                </div>
                                <div className="text-sm text-gray-500">{loan.type}</div>
                                <div className="my-2 flex justify-between font-mono text-lg">
                                    <span>Saldo: ${loan.remaining_balance}</span>
                                    <span className="text-gray-400">Total: ${loan.total_amount}</span>
                                </div>
                                {loan.status === 'Active' && (
                                    <div className="mt-4 pt-4 border-t flex gap-2">
                                        <input className="input input-sm input-bordered w-24" placeholder="Abono" type="number"
                                            onChange={e => setPayForm({ ...payForm, loan_id: loan.id, amount: e.target.value })}
                                        />
                                        <button className="btn btn-sm btn-outline" onClick={async () => {
                                            if (payForm.loan_id !== loan.id) return;
                                            await registerLoanPayment({ ...payForm, date: new Date().toISOString() });
                                            alert('Abono registrado');
                                        }}>Abonar</button>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* EDIT MODAL REMAINS THE SAME */}
            {isEditModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded-lg w-full max-w-4xl shadow-xl max-h-[90vh] overflow-y-auto">
                        <h2 className="text-xl font-bold mb-4">Editar Expediente: {selectedEmployee?.name}</h2>
                        <form onSubmit={handleUpdateEmployee} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="space-y-2">
                                <h3 className="font-semibold border-b">Personal</h3>
                                <input className="input input-sm input-bordered w-full" placeholder="CURP" value={editForm.curp || ''} onChange={e => setEditForm({ ...editForm, curp: e.target.value })} />
                                <input className="input input-sm input-bordered w-full" placeholder="RFC" value={editForm.rfc || ''} onChange={e => setEditForm({ ...editForm, rfc: e.target.value })} />
                                <input className="input input-sm input-bordered w-full" placeholder="NSS" value={editForm.nss || ''} onChange={e => setEditForm({ ...editForm, nss: e.target.value })} />
                                <input className="input input-sm input-bordered w-full" type="date" placeholder="Fecha Nacimiento" value={editForm.birth_date || ''} onChange={e => setEditForm({ ...editForm, birth_date: e.target.value })} />
                            </div>
                            <div className="space-y-2">
                                <h3 className="font-semibold border-b">Laboral</h3>
                                <input className="input input-sm input-bordered w-full" placeholder="Puesto" value={editForm.position || ''} onChange={e => setEditForm({ ...editForm, position: e.target.value })} />
                                <input className="input input-sm input-bordered w-full" placeholder="Departamento" value={editForm.department || ''} onChange={e => setEditForm({ ...editForm, department: e.target.value })} />
                                <select className="select select-sm select-bordered w-full" value={editForm.contract_type || 'Indeterminate'} onChange={e => setEditForm({ ...editForm, contract_type: e.target.value })}>
                                    <option value="Indeterminate">Indeterminado</option>
                                    <option value="Determinate">Determinado</option>
                                </select>
                                <input className="input input-sm input-bordered w-full" type="number" placeholder="Salario Diario" value={editForm.daily_salary || 0} onChange={e => setEditForm({ ...editForm, daily_salary: e.target.value })} />
                            </div>
                            <div className="space-y-2">
                                <h3 className="font-semibold border-b">Estatus y Documentos</h3>
                                <select className="select select-sm select-bordered w-full" value={editForm.status || 'Active'} onChange={e => setEditForm({ ...editForm, status: e.target.value })}>
                                    <option value="Active">Activo</option>
                                    <option value="Temporary_Leave">Baja Temporal</option>
                                    <option value="Terminated">Baja Definitiva</option>
                                </select>
                                <input className="input input-sm input-bordered w-full" placeholder="URL Contrato" value={editForm.contract_url || ''} onChange={e => setEditForm({ ...editForm, contract_url: e.target.value })} />
                            </div>
                            <div className="col-span-3 flex justify-end gap-2 mt-4">
                                <button type="button" className="btn btn-ghost" onClick={() => setIsEditModalOpen(false)}>Cancelar</button>
                                <button type="submit" className="btn btn-primary">Guardar Cambios</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
