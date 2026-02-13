import { useState } from 'react';
import { useData } from '../context/DataContext';

export default function ATS() {
    const {
        jobRequisitions, candidates, applications, psychTests, employees,
        addJobRequisition, addCandidate, submitPsychTest, hireCandidate
    } = useData();

    const [activeTab, setActiveTab] = useState('requisitions'); // requisitions, pipeline, employees
    const [isReqModalOpen, setIsReqModalOpen] = useState(false);
    const [isCandModalOpen, setIsCandModalOpen] = useState(false);

    // Forms
    const [reqForm, setReqForm] = useState({ position_title: '', department: '', description: '' });
    const [candForm, setCandForm] = useState({ name: '', email: '', phone: '', job_id: '' });

    // Psych Testing
    const [selectedAppClass, setSelectedAppClass] = useState(null); // application to test
    const [testAnswers, setTestAnswers] = useState({});

    // Stages
    const stages = ['New', 'Screening', 'Interview', 'Psych_Testing', 'Offer', 'Hired', 'Archived'];

    // Handlers
    const handleAddReq = async (e) => {
        e.preventDefault();
        await addJobRequisition(reqForm);
        setIsReqModalOpen(false);
        setReqForm({ position_title: '', department: '', description: '' });
    };

    const handleAddCand = async (e) => {
        e.preventDefault();
        await addCandidate({ name: candForm.name, email: candForm.email, phone: candForm.phone }, candForm.job_id);
        setIsCandModalOpen(false);
        setCandForm({ name: '', email: '', phone: '', job_id: '' });
    };

    const runPsychTest = (app) => {
        setSelectedAppClass(app);
        setTestAnswers({});
    };

    const submitTest = async () => {
        if (!selectedAppClass) return;
        // Assume test ID 1 (Logic) for demo, or pick from available
        const testId = psychTests[0]?.id;
        if (!testId) return alert("No hay pruebas configuradas.");

        const result = await submitPsychTest(selectedAppClass.id, testId, testAnswers);
        alert(`Test Finalizado. Score: ${result.finalScore.toFixed(0)}. Tag: ${result.statusTag}`);
        setSelectedAppClass(null);
    };

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-800">Talent Acquisition (ATS)</h1>
                <div className="flex gap-2">
                    <button className={`btn ${activeTab === 'requisitions' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setActiveTab('requisitions')}>Vacantes</button>
                    <button className={`btn ${activeTab === 'pipeline' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setActiveTab('pipeline')}>Pipeline</button>
                    <button className={`btn ${activeTab === 'employees' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setActiveTab('employees')}>Empleados</button>
                </div>
            </div>

            {/* Requisitions View */}
            {activeTab === 'requisitions' && (
                <div className="space-y-4">
                    <div className="flex justify-end">
                        <button className="btn btn-primary" onClick={() => setIsReqModalOpen(true)}>+ Nueva Vacante</button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {jobRequisitions.map(req => (
                            <div key={req.id} className="bg-white p-4 rounded-lg shadow border border-gray-100 hover:shadow-md transition">
                                <div className="flex justify-between items-start">
                                    <h3 className="font-bold text-lg text-blue-700">{req.position_title}</h3>
                                    <span className={`badge ${req.status === 'Open' ? 'badge-success' : 'badge-ghost'}`}>{req.status}</span>
                                </div>
                                <p className="text-sm text-gray-500">{req.department}</p>
                                <div className="mt-2 text-xs text-gray-400">Status: {req.budget_status}</div>
                                <div className="mt-4 pt-4 border-t flex justify-between items-center">
                                    <span className="text-xs text-gray-400">Aplicantes: {applications.filter(a => a.job_id === req.id).length}</span>
                                    <button className="btn btn-xs btn-outline" onClick={() => {
                                        setCandForm(prev => ({ ...prev, job_id: req.id }));
                                        setIsCandModalOpen(true);
                                    }}>+ Candidato</button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Pipeline View (Kanban) */}
            {activeTab === 'pipeline' && (
                <div className="flex gap-4 overflow-x-auto pb-4 h-[calc(100vh-12rem)]">
                    {stages.map(stage => (
                        <div key={stage} className="min-w-[280px] bg-gray-50 rounded-lg p-2 flex flex-col h-full border">
                            <h3 className="font-bold text-center text-gray-700 py-2 border-b mb-2">{stage.replace('_', ' ')}</h3>
                            <div className="flex-1 overflow-y-auto space-y-2">
                                {applications.filter(app => app.stage === stage).map(app => (
                                    <div key={app.id} className="bg-white p-3 rounded shadow-sm border flex flex-col gap-2">
                                        <div className="flex justify-between">
                                            <span className="font-semibold text-sm">{app.candidate?.name}</span>
                                            {app.psych_score > 0 && (
                                                <span className={`text-xs font-bold ${app.status_tag === 'Viable' ? 'text-green-600' : 'text-red-500'}`}>
                                                    {app.psych_score.toFixed(0)}%
                                                </span>
                                            )}
                                        </div>
                                        <div className="text-xs text-gray-500">{app.job?.position_title}</div>

                                        {/* Actions */}
                                        <div className="flex gap-1 mt-1 justify-end">
                                            {stage === 'Psych_Testing' && app.status_tag === 'Pending' && (
                                                <button className="btn btn-xs btn-warning w-full" onClick={() => runPsychTest(app)}>Realizar Test</button>
                                            )}
                                            {stage === 'Offer' && (
                                                <button className="btn btn-xs btn-success w-full" onClick={() => hireCandidate(app)}>Contratar</button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Employees View */}
            {activeTab === 'employees' && (
                <div className="bg-white rounded-lg shadow overflow-hidden">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-gray-100 text-gray-700 font-bold uppercase">
                            <tr>
                                <th className="p-4">Nombre</th>
                                <th className="p-4">Posición</th>
                                <th className="p-4">Departamento</th>
                                <th className="p-4">Fecha Ingreso</th>
                            </tr>
                        </thead>
                        <tbody>
                            {employees.map(emp => (
                                <tr key={emp.id} className="border-t hover:bg-gray-50">
                                    <td className="p-4 font-semibold">{emp.name}</td>
                                    <td className="p-4">{emp.position}</td>
                                    <td className="p-4">{emp.department}</td>
                                    <td className="p-4">{new Date(emp.hired_at).toLocaleDateString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* New Requisition Modal */}
            {isReqModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <form onSubmit={handleAddReq} className="bg-white p-6 rounded-lg w-full max-w-md shadow-xl">
                        <h2 className="text-xl font-bold mb-4">Nueva Vacante</h2>
                        <div className="space-y-4">
                            <input className="input w-full" placeholder="Título del Puesto" value={reqForm.position_title} onChange={e => setReqForm({ ...reqForm, position_title: e.target.value })} required />
                            <input className="input w-full" placeholder="Departamento" value={reqForm.department} onChange={e => setReqForm({ ...reqForm, department: e.target.value })} required />
                            <textarea className="textarea w-full" placeholder="Descripción" value={reqForm.description} onChange={e => setReqForm({ ...reqForm, description: e.target.value })} />
                        </div>
                        <div className="flex justify-end gap-2 mt-6">
                            <button type="button" className="btn btn-ghost" onClick={() => setIsReqModalOpen(false)}>Cancelar</button>
                            <button type="submit" className="btn btn-primary">Crear</button>
                        </div>
                    </form>
                </div>
            )}

            {/* New Candidate Modal */}
            {isCandModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <form onSubmit={handleAddCand} className="bg-white p-6 rounded-lg w-full max-w-md shadow-xl">
                        <h2 className="text-xl font-bold mb-4">Nuevo Candidato</h2>
                        <div className="space-y-4">
                            <input className="input w-full" placeholder="Nombre Completo" value={candForm.name} onChange={e => setCandForm({ ...candForm, name: e.target.value })} required />
                            <input className="input w-full" type="email" placeholder="Email" value={candForm.email} onChange={e => setCandForm({ ...candForm, email: e.target.value })} required />
                            <input className="input w-full" placeholder="Teléfono" value={candForm.phone} onChange={e => setCandForm({ ...candForm, phone: e.target.value })} />
                        </div>
                        <div className="flex justify-end gap-2 mt-6">
                            <button type="button" className="btn btn-ghost" onClick={() => setIsCandModalOpen(false)}>Cancelar</button>
                            <button type="submit" className="btn btn-primary">Guardar</button>
                        </div>
                    </form>
                </div>
            )}

            {/* Psych Test Runner Modal */}
            {selectedAppClass && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded-lg w-full max-w-2xl shadow-xl max-h-[90vh] overflow-y-auto">
                        <h2 className="text-xl font-bold mb-4">Evaluación Psicométrica: {psychTests[0]?.title}</h2>
                        <p className="text-sm text-gray-500 mb-4">{psychTests[0]?.description}</p>

                        <div className="space-y-6">
                            {psychTests[0]?.questions?.map((q, idx) => (
                                <div key={q.id} className="border p-4 rounded bg-gray-50">
                                    <p className="font-medium mb-2">{idx + 1}. {q.question_text}</p>
                                    <div className="space-y-1">
                                        {q.options?.map(opt => (
                                            <label key={opt.id} className="flex items-center gap-2 cursor-pointer p-2 hover:bg-white rounded">
                                                <input
                                                    type="radio"
                                                    name={q.id}
                                                    value={opt.id}
                                                    checked={testAnswers[q.id] === opt.id}
                                                    onChange={() => setTestAnswers({ ...testAnswers, [q.id]: opt.id })}
                                                    className="radio radio-primary radio-sm"
                                                />
                                                <span>{opt.option_text}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="flex justify-end gap-2 mt-6">
                            <button className="btn btn-ghost" onClick={() => setSelectedAppClass(null)}>Cancelar</button>
                            <button className="btn btn-primary" onClick={submitTest}>Finalizar Evaluación</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
