import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import './QuoteBuilder.css';
import { generateQuotePDF } from '../utils/pdfGenerator';
import { supabase } from '../supabase/client';

export default function QuoteBuilder() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const {
        quotes,
        addQuote,
        updateQuote,
        prospects,
        products,
        projects
    } = useData();

    // Form State
    const [formData, setFormData] = useState({
        client_id: '',
        project_id: '',
        valid_until: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 15 days default
        currency: 'MXN',
        notes: '',
        pdf_url: ''
    });

    const [quotePdf, setQuotePdf] = useState(null);

    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(false);

    // Load existing data if editing
    useEffect(() => {
        if (id && quotes.length > 0) {
            const quote = quotes.find(q => q.id === id);
            if (quote) {
                setFormData({
                    client_id: quote.client_id,
                    project_id: quote.project_id || '',
                    valid_until: quote.valid_until || '',
                    currency: quote.currency || 'MXN',
                    notes: quote.notes || '',
                    pdf_url: quote.pdf_url || ''
                });
                setItems(quote.items?.map(i => ({ ...i })) || []);
            }
        }
    }, [id, quotes]);

    // Calculation Logic
    const totals = items.reduce((acc, item) => {
        const cost = (parseFloat(item.quantity) || 0) * (parseFloat(item.unit_cost) || 0);
        const price = (parseFloat(item.quantity) || 0) * (parseFloat(item.unit_price) || 0);
        return {
            total_cost: acc.total_cost + cost,
            total_price: acc.total_price + price
        };
    }, { total_cost: 0, total_price: 0 });

    const marginAmount = totals.total_price - totals.total_cost;
    const marginPercent = totals.total_price > 0
        ? (marginAmount / totals.total_price) * 100
        : 0;

    // Handlers
    const handleHeaderChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const addItem = (e, type = 'Material') => {
        if (e) e.preventDefault();
        console.log('Adding item:', type);

        const newItem = {
            id: `temp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            type,
            product_id: '',
            description: '',
            quantity: 1,
            unit_cost: 0,
            unit_price: 0
        };

        setItems(prev => {
            const newItems = [...prev, newItem];
            console.log('New items state:', newItems);
            return newItems;
        });
    };

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (evt) => {
            const text = evt.target.result;
            const rows = text.split('\n').filter(row => row.trim() !== '');
            // Assume format: Description, Quantity, Cost, Price, Type (Optional)
            // Skip header if present (heuristic: check if first col is 'Description')

            const newItems = rows.slice(1).map(row => {
                const cols = row.split(',');
                if (cols.length < 2) return null;
                return {
                    id: `import-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                    description: cols[0]?.trim() || 'Imported Item',
                    quantity: parseFloat(cols[1]) || 1,
                    unit_cost: parseFloat(cols[2]) || 0,
                    unit_price: parseFloat(cols[3]) || 0,
                    type: cols[4]?.trim() || 'Material',
                    product_id: ''
                };
            }).filter(item => item !== null);

            setItems(prev => [...prev, ...newItems]);
        };
        reader.readAsText(file);
    };

    const updateItem = (index, field, value) => {
        const newItems = [...items];
        newItems[index] = { ...newItems[index], [field]: value };

        // Auto-fill from product if product selected
        if (field === 'product_id') {
            const product = (products || []).find(p => p.id === value);
            if (product) {
                newItems[index].description = product.name;
                newItems[index].unit_cost = 0; // In a real app, cost comes from inventory average cost
                newItems[index].unit_price = product.price;
            }
        }
        setItems(newItems);
    };

    const removeItem = (index) => {
        setItems(items.filter((_, i) => i !== index));
    };

    const generatePDF = (quoteData = null) => {
        // Use passed quoteData (for just-saved quotes) or find in state
        const safeQuote = quoteData || quotes.find(q => q.id === id);

        // Assemble full quote object with items and client data for the generator
        const client = prospects.find(p => p.id === formData.client_id);

        // Ensure items are included if not present in safeQuote (e.g. valid when editing)
        const quoteForPdf = {
            ...safeQuote,
            items: items, // Always use current form items
            folio: safeQuote?.folio || 'Borrador',
            valid_until: formData.valid_until,
            total_price: totals.total_price,
            notes: formData.notes
        };

        generateQuotePDF(quoteForPdf, client);
    };

    const handleConvertToOrder = async () => {
        if (!id) return;
        if (!window.confirm('¿Estás seguro de convertir esta cotización en una Orden de Venta? Esto la marcará como Aprobada.')) return;

        setLoading(true);
        try {
            // Update status to Approved (Simulating conversion)
            await updateQuote(id, { status: 'Approved' });
            alert('¡Cotización convertida a Orden de Venta exitosamente!');
            navigate('/quotes');
        } catch (error) {
            console.error(error);
            alert('Error al convertir: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    const handlePdfSelect = (e) => {
        const file = e.target.files[0];
        if (file) {
            setQuotePdf(file);
        }
    };

    const handleSave = async (forceDraft = false) => {
        if (!formData.client_id) {
            alert('Por favor selecciona un cliente');
            return;
        }

        setLoading(true);
        try {
            let uploadedPdfUrl = formData.pdf_url;

            // Upload PDF if new file selected
            if (quotePdf) {
                const fileName = `${Date.now()}_${quotePdf.name.replace(/\s+/g, '_')}`;
                const { data, error } = await supabase.storage
                    .from('quotes')
                    .upload(`${user.id}/${fileName}`, quotePdf);

                if (error) throw error;

                const { data: publicUrlData } = supabase.storage
                    .from('quotes')
                    .getPublicUrl(data.path);

                uploadedPdfUrl = publicUrlData.publicUrl;
            }

            const quoteData = {
                client_id: formData.client_id,
                project_id: formData.project_id || null,
                valid_until: formData.valid_until,
                currency: formData.currency,
                notes: formData.notes,
                pdf_url: uploadedPdfUrl,
                items: items,
                total_cost: totals.total_cost,
                total_price: totals.total_price,
                margin_percent: marginPercent,
                // Status logic: if forceDraft is true, keep/set as Draft.
                // Otherwise, check rules.
                status: forceDraft ? 'Draft' : (marginPercent < 15 || totals.total_price > 50000 ? 'Pending Approval' : 'Approved')
            };

            if (id) {
                await updateQuote(id, quoteData);
                alert('Cotización actualizada');
            } else {
                const newQuote = await addQuote(quoteData);
                alert('Cotización creada');
                if (!id) navigate(`/quotes`);
            }
        } catch (error) {
            console.error('Error saving quote:', error);
            alert('Error al guardar: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="quote-builder page-enter">
            <header className="builder-header">
                <button onClick={() => navigate('/quotes')} className="btn btn-ghost btn-sm">
                    ← Volver
                </button>
                <div className="header-title">
                    <h1>{id ? 'Editar Cotización' : 'Nueva Cotización'}</h1>
                    <span className="status-label">{id ? (quotes.find(q => q.id === id)?.status || 'Borrador') : 'Borrador'}</span>
                    <span className="badge badge-secondary ml-2">Items: {items.length}</span>
                </div>
                <div className="header-actions">
                    <button onClick={generatePDF} className="btn btn-outline" disabled={items.length === 0}>
                        📄 Descargar PDF
                    </button>
                    {id && quotes.find(q => q.id === id)?.status !== 'Approved' && (
                        <button onClick={handleConvertToOrder} className="btn btn-success text-white" disabled={loading}>
                            ✨ Convertir a Orden
                        </button>
                    )}
                    <button onClick={() => handleSave(true)} className="btn btn-secondary" disabled={loading}>
                        Guardar Cotización
                    </button>
                    <button onClick={() => handleSave(false)} className="btn btn-primary" disabled={loading}>
                        {marginPercent < 15 || totals.total_price > 50000 ? 'Solicitar Aprobación' : 'Finalizar Cotización'}
                    </button>
                </div>
            </header>

            <div className="builder-grid">
                {/* General Info */}
                <section className="card form-section">
                    <h3>Datos Generales</h3>
                    <div className="form-row">
                        <div className="input-group">
                            <label className="input-label">Cliente</label>
                            <select
                                name="client_id"
                                value={formData.client_id}
                                onChange={handleHeaderChange}
                                className="input"
                            >
                                <option value="">Seleccionar Cliente...</option>
                                {(prospects || []).map(p => (
                                    <option key={p.id} value={p.id}>{p.companyName}</option>
                                ))}
                            </select>
                        </div>
                        <div className="input-group">
                            <label className="input-label">Oportunidad</label>
                            <select
                                name="project_id"
                                value={formData.project_id}
                                onChange={handleHeaderChange}
                                className="input"
                            >
                                <option value="">Sin proyecto</option>
                                {(projects || []).map(p => (
                                    <option key={p.id} value={p.id}>{p.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div className="form-row">
                        <div className="input-group">
                            <label className="input-label">Válida Hasta</label>
                            <input
                                type="date"
                                name="valid_until"
                                value={formData.valid_until}
                                onChange={handleHeaderChange}
                                className="input"
                            />
                        </div>
                        <div className="input-group">
                            <label className="input-label">Moneda</label>
                            <select
                                name="currency"
                                value={formData.currency}
                                onChange={handleHeaderChange}
                                className="input"
                            >
                                <option value="MXN">Pesos Mexicanos (MXN)</option>
                                <option value="USD">Dólares Americanos (USD)</option>
                            </select>
                        </div>
                    </div>


                    {/* File Attachment */}
                    <div className="form-row" style={{ marginTop: '1rem', borderTop: '1px solid #eee', paddingTop: '1rem' }}>
                        <div className="input-group" style={{ width: '100%' }}>
                            <label className="input-label">Cotización PDF (Opcional)</label>
                            <div className="flex items-center gap-2">
                                <label className="btn btn-outline btn-sm cursor-pointer">
                                    📎 Adjuntar PDF
                                    <input
                                        type="file"
                                        accept="application/pdf"
                                        onChange={handlePdfSelect}
                                        style={{ display: 'none' }}
                                    />
                                </label>
                                {quotePdf && <span className="text-sm text-success">{quotePdf.name} (Listo para subir)</span>}
                                {!quotePdf && formData.pdf_url && (
                                    <a href={formData.pdf_url} target="_blank" rel="noopener noreferrer" className="text-primary text-sm underline">
                                        Ver PDF Actual
                                    </a>
                                )}
                            </div>
                        </div>
                    </div>
                </section >

                {/* Items Table */}
                < section className="card items-section" >
                    <div className="items-header">
                        <h3>Partidas ({items.length})</h3>
                        <div className="items-tools">
                            <label className="btn btn-sm btn-outline cursor-pointer">
                                📂 Importar CSV
                                <input
                                    type="file"
                                    accept=".csv"
                                    onChange={handleFileUpload}
                                    style={{ display: 'none' }}
                                />
                            </label>
                            <button type="button" onClick={(e) => addItem(e, 'Material')} className="btn btn-sm btn-outline">+ Material</button>
                            <button type="button" onClick={(e) => addItem(e, 'Mano de Obra')} className="btn btn-sm btn-outline">+ Mano de Obra</button>
                            <button type="button" onClick={(e) => addItem(e, 'Indirecto')} className="btn btn-sm btn-outline">+ Indirecto</button>
                        </div>
                    </div>

                    <div className="table-wrapper">
                        <table className="items-table">
                            <thead>
                                <tr>
                                    <th style={{ width: '30%' }}>Descripción / Producto</th>
                                    <th>Tipo</th>
                                    <th>Cant.</th>
                                    <th>Costo</th>
                                    <th>Precio</th>
                                    <th>Total</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody>
                                {items.length > 0 ? (
                                    items.map((item, index) => (
                                        <tr key={item.id || index}>
                                            <td>
                                                <div className="flex-col gap-sm">
                                                    {item.type === 'Material' && (
                                                        <select
                                                            className="input-sm"
                                                            value={item.product_id || ''}
                                                            onChange={(e) => updateItem(index, 'product_id', e.target.value)}
                                                        >
                                                            <option value="">-- Catálogo --</option>
                                                            {(products || []).map(p => (
                                                                <option key={p.id} value={p.id}>{p.name}</option>
                                                            ))}
                                                        </select>
                                                    )}
                                                    <input
                                                        type="text"
                                                        className="input-sm"
                                                        placeholder="Descripción..."
                                                        value={item.description}
                                                        onChange={(e) => updateItem(index, 'description', e.target.value)}
                                                    />
                                                </div>
                                            </td>
                                            <td><span className="badge badge-sm">{item.type}</span></td>
                                            <td>
                                                <input
                                                    type="number"
                                                    className="input-sm text-right"
                                                    value={item.quantity}
                                                    onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                                                />
                                            </td>
                                            <td>
                                                <input
                                                    type="number"
                                                    className="input-sm text-right bg-cost"
                                                    value={item.unit_cost}
                                                    onChange={(e) => updateItem(index, 'unit_cost', e.target.value)}
                                                />
                                            </td>
                                            <td>
                                                <input
                                                    type="number"
                                                    className="input-sm text-right"
                                                    value={item.unit_price}
                                                    onChange={(e) => updateItem(index, 'unit_price', e.target.value)}
                                                />
                                            </td>
                                            <td className="text-right font-medium">
                                                $ {((parseFloat(item.quantity) || 0) * (parseFloat(item.unit_price) || 0)).toFixed(2)}
                                            </td>
                                            <td>
                                                <button onClick={() => removeItem(index)} className="btn-icon-danger">×</button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="7" className="text-center text-muted p-4">
                                            No hay partidas. Agrega una manual o importa un CSV.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section >

                {/* Summary */}
                < section className="card summary-section" >
                    <div className="summary-grid">
                        <div className="summary-notes">
                            <label className="input-label">Notas Adicionales / Condiciones</label>
                            <textarea
                                name="notes"
                                className="textarea input"
                                rows="3"
                                value={formData.notes}
                                onChange={handleHeaderChange}
                            ></textarea>
                        </div>
                        <div className="summary-totals">
                            <div className="total-row">
                                <span>Costo Total (Interno):</span>
                                <span>${totals.total_cost.toFixed(2)}</span>
                            </div>
                            <div className="total-row">
                                <span>Precio Venta:</span>
                                <span className="font-bold text-lg">${totals.total_price.toFixed(2)}</span>
                            </div>
                            <div className={`total-row margin-row ${marginPercent < 15 ? 'margin-warning' : 'margin-ok'}`}>
                                <span>Margen de Utilidad Global (%):</span>
                                <div className="flex items-center gap-2">
                                    <input
                                        type="number"
                                        className="input-sm text-right w-20 font-bold"
                                        value={marginPercent.toFixed(1)}
                                        onBlur={(e) => {
                                            const targetMargin = parseFloat(e.target.value);
                                            if (isNaN(targetMargin) || targetMargin >= 100) return;

                                            // Recalculate all item prices to match target margin
                                            const newItems = items.map(item => {
                                                const cost = parseFloat(item.unit_cost) || 0;
                                                const newPrice = cost > 0 ? cost / (1 - (targetMargin / 100)) : item.unit_price;
                                                return { ...item, unit_price: newPrice.toFixed(2) };
                                            });
                                            setItems(newItems);
                                        }}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                e.target.blur();
                                            }
                                        }}
                                    />
                                    <span>%</span>
                                </div>
                            </div>
                            {marginPercent < 15 && (
                                <div className="alert-warning text-xs mt-2">
                                    Margen bajo ({marginPercent.toFixed(1)}%). Requerirá aprobación.
                                </div>
                            )}
                        </div>
                    </div>
                </section >
            </div >
        </div >
    );
}
