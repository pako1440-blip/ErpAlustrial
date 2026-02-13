import { useState, useEffect } from 'react';
import { useData } from '../context/DataContext';
import './Fleet.css';

export default function Fleet() {
    const {
        vehicles,
        vehicleLogs,
        vehicleMaintenances,
        addVehicle,
        updateVehicle,
        startTrip,
        endTrip,
        addMaintenance
    } = useData();

    const [activeTab, setActiveTab] = useState('dashboard');
    const [showModal, setShowModal] = useState(false);
    const [modalType, setModalType] = useState(''); // 'vehicle', 'trip_start', 'trip_end', 'maintenance'

    // Form States
    const [selectedId, setSelectedId] = useState(null);
    const [formData, setFormData] = useState({});

    // -- Dashboard KPIs --
    const availableVehicles = vehicles.filter(v => v.status === 'available').length;
    const inTransitVehicles = vehicles.filter(v => v.status === 'in_transit').length;
    const maintenanceVehicles = vehicles.filter(v => v.status === 'maintenance').length;
    const activeAlerts = vehicles.filter(v => {
        const warningThreshold = (v.service_frequency_km || 10000) - 500;
        const kmSinceService = (v.current_odometer || 0) - (v.last_service_odometer || 0);
        return kmSinceService >= warningThreshold;
    });

    const handleModalOpen = (type, data = null) => {
        setModalType(type);
        setFormData(data || {});
        setSelectedId(data ? data.id : null);
        setShowModal(true);
    };

    const handleClose = () => {
        setShowModal(false);
        setFormData({});
        setSelectedId(null);
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        try {
            if (modalType === 'vehicle') {
                await addVehicle(formData);
            } else if (modalType === 'trip_start') {
                const vehicle = vehicles.find(v => v.id === formData.vehicle_id);
                await startTrip({
                    ...formData,
                    departure_km: vehicle.current_odometer
                });
            } else if (modalType === 'trip_end') {
                await endTrip(selectedId, formData);
            } else if (modalType === 'maintenance') {
                await addMaintenance(formData);
            }
            handleClose();
        } catch (error) {
            console.error(error);
            alert('Error al guardar: ' + error.message);
        }
    };

    return (
        <div className="fleet-page page-enter">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1>Control de Flotilla</h1>
                    <p className="text-secondary">Gestión de vehículos, viajes y mantenimientos</p>
                </div>
                <div className="flex gap-md bg-white p-2 rounded-lg shadow-sm">
                    <button className={`btn ${activeTab === 'dashboard' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setActiveTab('dashboard')}>Dashboard</button>
                    <button className={`btn ${activeTab === 'vehicles' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setActiveTab('vehicles')}>Vehículos</button>
                    <button className={`btn ${activeTab === 'operations' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setActiveTab('operations')}>Operaciones</button>
                    <button className={`btn ${activeTab === 'maintenance' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setActiveTab('maintenance')}>Mantenimiento</button>
                </div>
            </div>

            <div className="fleet-content">
                {activeTab === 'dashboard' && (
                    <div className="dashboard-grid">
                        <div className="card text-center">
                            <h3>Disponibles</h3>
                            <div className="kpi-value text-success-600">{availableVehicles}</div>
                        </div>
                        <div className="card text-center">
                            <h3>En Ruta</h3>
                            <div className="kpi-value text-primary-600">{inTransitVehicles}</div>
                        </div>
                        <div className="card text-center">
                            <h3>Mantenimiento</h3>
                            <div className="kpi-value text-error-600">{maintenanceVehicles}</div>
                        </div>

                        <div className="card col-span-full">
                            <h3 className="mb-4">Alertas de Servicio</h3>
                            {activeAlerts.length === 0 ? <p className="text-muted">Sin alertas pendientes.</p> : (
                                <ul className="flex flex-col gap-sm">
                                    {activeAlerts.map(v => (
                                        <li key={v.id} className="alert-item">
                                            <strong>{v.plate}</strong>: Requiere servicio pronto ({v.current_odometer - v.last_service_odometer} km recorridos)
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'vehicles' && (
                    <div className="vehicles-view">
                        <div className="flex justify-end mb-4">
                            <button className="btn btn-primary" onClick={() => handleModalOpen('vehicle')}>+ Nuevo Vehículo</button>
                        </div>
                        <div className="card overflow-hidden">
                            <table className="w-full">
                                <thead className="bg-gray-50 text-left">
                                    <tr>
                                        <th className="p-4 rounded-tl-lg">Placa</th>
                                        <th className="p-4">Modelo</th>
                                        <th className="p-4">Estatus</th>
                                        <th className="p-4">Odómetro</th>
                                        <th className="p-4 rounded-tr-lg">Próximo Servicio</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {vehicles.map(v => (
                                        <tr key={v.id} className="border-t border-gray-100 hover:bg-gray-50 transition-colors">
                                            <td className="p-4 font-medium">{v.plate}</td>
                                            <td className="p-4 text-secondary">{v.brand_model}</td>
                                            <td className="p-4">
                                                <span className={`badge ${v.status === 'available' ? 'badge-success' : v.status === 'in_transit' ? 'badge-primary' : 'badge-error'}`}>
                                                    {v.status === 'available' ? 'Disponible' : v.status === 'in_transit' ? 'En Ruta' : 'Mantenimiento'}
                                                </span>
                                            </td>
                                            <td className="p-4 font-mono text-secondary">{v.current_odometer} km</td>
                                            <td className="p-4 font-mono text-secondary">{(v.last_service_odometer || 0) + (v.service_frequency_km || 10000)} km</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {activeTab === 'operations' && (
                    <div>
                        <div className="flex justify-between items-center mb-6">
                            <h3>Bitácora de Viajes</h3>
                            <button className="btn btn-primary" onClick={() => handleModalOpen('trip_start')}>Registrar Salida</button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-lg">
                            {vehicleLogs.filter(l => l.status === 'active').length === 0 && (
                                <div className="col-span-full empty-state">
                                    <p className="text-muted">No hay viajes activos en este momento.</p>
                                </div>
                            )}
                            {vehicleLogs.filter(l => l.status === 'active').map(log => (
                                <div key={log.id} className="card border-l-4 border-l-primary-500">
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h4 className="text-lg font-bold text-gray-900">{log.vehicle?.plate}</h4>
                                            <p className="text-sm text-secondary">{log.vehicle?.brand_model}</p>
                                        </div>
                                        <div className="badge badge-primary">En Ruta</div>
                                    </div>

                                    <div className="space-y-2 mb-6">
                                        <div className="flex items-center gap-2 text-sm text-secondary">
                                            <span>Conductor:</span>
                                            <span className="font-medium text-gray-900">{log.driver_name}</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-sm text-secondary">
                                            <span>Salida:</span>
                                            <span className="font-source-code">{new Date(log.departure_time).toLocaleString()}</span>
                                        </div>
                                    </div>

                                    <button className="btn btn-success w-full justify-center" onClick={() => handleModalOpen('trip_end', log)}>
                                        Registrar Llegada
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {activeTab === 'maintenance' && (
                    <div>
                        <div className="flex justify-end mb-4">
                            <button className="btn btn-warning" onClick={() => handleModalOpen('maintenance')}>Registrar Mantenimiento</button>
                        </div>
                        <div className="card overflow-hidden">
                            <table className="w-full">
                                <thead className="bg-gray-50 text-left">
                                    <tr>
                                        <th className="p-4 rounded-tl-lg">Fecha</th>
                                        <th className="p-4">Vehículo</th>
                                        <th className="p-4">Tipo</th>
                                        <th className="p-4">Costo</th>
                                        <th className="p-4 rounded-tr-lg">Factura</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {vehicleMaintenances.map(m => (
                                        <tr key={m.id} className="border-t border-gray-100 hover:bg-gray-50 transition-colors">
                                            <td className="p-4 text-secondary">{new Date(m.service_date).toLocaleDateString()}</td>
                                            <td className="p-4 font-medium">{m.vehicle?.plate}</td>
                                            <td className="p-4 capitalize">{m.type === 'preventive' ? 'Preventivo' : 'Correctivo'}</td>
                                            <td className="p-4 font-mono text-gray-900">${m.cost}</td>
                                            <td className="p-4">{m.invoice_url ? 'Sí' : '-'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>

            {showModal && (
                <div className="modal-overlay">
                    <div className="modal">
                        <div className="modal-header">
                            <h2>
                                {modalType === 'vehicle' && 'Nuevo Vehículo'}
                                {modalType === 'trip_start' && 'Registrar Salida'}
                                {modalType === 'trip_end' && 'Registrar Llegada'}
                                {modalType === 'maintenance' && 'Registrar Mantenimiento'}
                            </h2>
                            <button className="btn btn-icon btn-ghost" onClick={handleClose}>×</button>
                        </div>

                        <form onSubmit={handleFormSubmit}>
                            <div className="modal-body flex flex-col gap-md">
                                {modalType === 'vehicle' && (
                                    <>
                                        <>
                                            <div className="grid grid-cols-2 gap-md">
                                                <div className="input-group">
                                                    <label className="input-label">Placa</label>
                                                    <input className="input" placeholder="Ej. ABC-123" required value={formData.plate || ''} onChange={e => setFormData({ ...formData, plate: e.target.value })} />
                                                </div>
                                                <div className="input-group">
                                                    <label className="input-label">Odómetro Inicial</label>
                                                    <input className="input" placeholder="0" type="number" required value={formData.current_odometer || ''} onChange={e => setFormData({ ...formData, current_odometer: parseInt(e.target.value), last_service_odometer: parseInt(e.target.value) })} />
                                                </div>
                                            </div>
                                            <div className="input-group">
                                                <label className="input-label">Marca y Modelo</label>
                                                <input className="input" placeholder="Ej. Nissan Versa 2023" required value={formData.brand_model || ''} onChange={e => setFormData({ ...formData, brand_model: e.target.value })} />
                                            </div>

                                            <div className="border-t pt-4 mt-2">
                                                <h4 className="text-sm font-bold text-gray-700 mb-3">Documentación y Contacto</h4>
                                                <div className="input-group mb-3">
                                                    <label className="input-label">Póliza de Seguro</label>
                                                    <input className="input" placeholder="Aseguradora - No. Póliza" value={formData.insurance_policy || ''} onChange={e => setFormData({ ...formData, insurance_policy: e.target.value })} />
                                                </div>

                                                <div className="input-group mb-3">
                                                    <label className="input-label">Fecha de Compra</label>
                                                    <input className="input" type="date" value={formData.purchase_date || ''} onChange={e => setFormData({ ...formData, purchase_date: e.target.value })} />
                                                </div>

                                                <div className="grid grid-cols-2 gap-md mb-3">
                                                    <div className="input-group">
                                                        <label className="input-label">Mecánico Asignado</label>
                                                        <input className="input" placeholder="Nombre" value={formData.mechanic_name || ''} onChange={e => setFormData({ ...formData, mechanic_name: e.target.value })} />
                                                    </div>
                                                    <div className="input-group">
                                                        <label className="input-label">Teléfono Mecánico</label>
                                                        <input className="input" placeholder="55-1234-5678" value={formData.mechanic_phone || ''} onChange={e => setFormData({ ...formData, mechanic_phone: e.target.value })} />
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-2 gap-md">
                                                    <div className="input-group">
                                                        <label className="input-label">Tipo Verificación</label>
                                                        <select className="input" value={formData.verification_type || ''} onChange={e => setFormData({ ...formData, verification_type: e.target.value })}>
                                                            <option value="">Seleccionar...</option>
                                                            <option value="0">0</option>
                                                            <option value="00">00</option>
                                                            <option value="1">1</option>
                                                            <option value="2">2</option>
                                                            <option value="exento">Exento</option>
                                                        </select>
                                                    </div>
                                                    <div className="input-group">
                                                        <label className="input-label">Última Verificación</label>
                                                        <input className="input" type="date" value={formData.last_verification_date || ''} onChange={e => setFormData({ ...formData, last_verification_date: e.target.value })} />
                                                    </div>
                                                </div>
                                            </div>
                                        </>
                                    </>
                                )}

                                {modalType === 'trip_start' && (
                                    <>
                                        <div className="input-group">
                                            <label className="input-label">Vehículo</label>
                                            <select className="input" required value={formData.vehicle_id || ''} onChange={e => setFormData({ ...formData, vehicle_id: e.target.value })}>
                                                <option value="">Seleccionar Vehículo</option>
                                                {vehicles.filter(v => v.status === 'available').map(v => (
                                                    <option key={v.id} value={v.id}>{v.plate} - {v.brand_model}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="input-group">
                                            <label className="input-label">Conductor</label>
                                            <input className="input" placeholder="Nombre completo" required value={formData.driver_name || ''} onChange={e => setFormData({ ...formData, driver_name: e.target.value })} />
                                        </div>
                                        <div className="space-y-3 mt-2 border p-3 rounded-md bg-gray-50">
                                            <label className="text-sm font-bold text-gray-800 block mb-2">Checklist de Salida</label>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                                <div className="flex items-center gap-2">
                                                    <input type="checkbox" id="check_tires" className="w-4 h-4" checked={formData.checklist_data?.tires || false} onChange={e => setFormData({ ...formData, checklist_data: { ...(formData.checklist_data || {}), tires: e.target.checked } })} />
                                                    <label htmlFor="check_tires" className="text-sm">Llantas (Presión/Estado)</label>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <input type="checkbox" id="check_oil" className="w-4 h-4" checked={formData.checklist_data?.oil || false} onChange={e => setFormData({ ...formData, checklist_data: { ...(formData.checklist_data || {}), oil: e.target.checked } })} />
                                                    <label htmlFor="check_oil" className="text-sm">Nivel Aceite Motor</label>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <input type="checkbox" id="check_brakes" className="w-4 h-4" checked={formData.checklist_data?.brakes || false} onChange={e => setFormData({ ...formData, checklist_data: { ...(formData.checklist_data || {}), brakes: e.target.checked } })} />
                                                    <label htmlFor="check_brakes" className="text-sm">Líquido de Frenos</label>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <input type="checkbox" id="check_coolant" className="w-4 h-4" checked={formData.checklist_data?.coolant || false} onChange={e => setFormData({ ...formData, checklist_data: { ...(formData.checklist_data || {}), coolant: e.target.checked } })} />
                                                    <label htmlFor="check_coolant" className="text-sm">Nivel Anticongelante</label>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <input type="checkbox" id="check_license" className="w-4 h-4" checked={formData.checklist_data?.license || false} onChange={e => setFormData({ ...formData, checklist_data: { ...(formData.checklist_data || {}), license: e.target.checked } })} />
                                                    <label htmlFor="check_license" className="text-sm">Licencia Conducir</label>
                                                </div>
                                            </div>

                                            <div className="input-group mt-3">
                                                <label className="input-label">Comentarios / Observaciones</label>
                                                <textarea className="input" rows="2" placeholder="Detalles sobre el estado del vehículo..." value={formData.checklist_comments || ''} onChange={e => setFormData({ ...formData, checklist_comments: e.target.value })} />
                                            </div>
                                        </div>
                                    </>
                                )}

                                {modalType === 'trip_end' && (
                                    <>
                                        <div className="bg-gray-50 p-4 rounded-lg mb-2">
                                            <p className="text-sm text-secondary">Vehículo</p>
                                            <p className="font-bold text-lg">{selectedId && vehicleLogs.find(l => l.id === selectedId)?.vehicle?.plate}</p>
                                        </div>
                                        <div className="input-group">
                                            <label className="input-label">Km Llegada</label>
                                            <input className="input" placeholder="0" type="number" required value={formData.arrival_km || ''} onChange={e => setFormData({ ...formData, arrival_km: parseInt(e.target.value) })} />
                                        </div>
                                        <div className="input-group">
                                            <label className="input-label">Reporte de Incidencias</label>
                                            <textarea className="input textarea" placeholder="Describir fallas o daños (Si los hay)..." value={formData.incidence_report || ''} onChange={e => setFormData({ ...formData, incidence_report: e.target.value })} />
                                        </div>
                                    </>
                                )}

                                {modalType === 'maintenance' && (
                                    <>
                                        <div className="input-group">
                                            <label className="input-label">Vehículo</label>
                                            <select className="input" required value={formData.vehicle_id || ''} onChange={e => setFormData({ ...formData, vehicle_id: e.target.value })}>
                                                <option value="">Seleccionar Vehículo</option>
                                                {vehicles.map(v => (
                                                    <option key={v.id} value={v.id}>{v.plate}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="grid grid-cols-2 gap-md">
                                            <div className="input-group">
                                                <label className="input-label">Fecha</label>
                                                <input className="input" type="date" required value={formData.service_date || ''} onChange={e => setFormData({ ...formData, service_date: e.target.value })} />
                                            </div>
                                            <div className="input-group">
                                                <label className="input-label">Tipo</label>
                                                <select className="input" value={formData.type || 'preventive'} onChange={e => setFormData({ ...formData, type: e.target.value })}>
                                                    <option value="preventive">Preventivo</option>
                                                    <option value="corrective">Correctivo</option>
                                                </select>
                                            </div>
                                        </div>
                                        <div className="input-group">
                                            <label className="input-label">Costo</label>
                                            <input className="input" placeholder="0.00" type="number" value={formData.cost || ''} onChange={e => setFormData({ ...formData, cost: parseFloat(e.target.value) })} />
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
