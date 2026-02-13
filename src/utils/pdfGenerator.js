import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import logoImg from '../assets/logo.jpg';

export const generateQuotePDF = (quote, client) => {
    if (!quote || !client) {
        console.error('Missing quote or client data for PDF');
        return;
    }

    const doc = new jsPDF();

    // Add Logo
    try {
        doc.addImage(logoImg, 'JPEG', 15, 15, 40, 20);
    } catch (e) {
        console.error('Error adding logo', e);
    }

    // Header Info
    doc.setFontSize(18);
    doc.text('COTIZACIÓN', 150, 20);

    doc.setFontSize(10);
    doc.text(`Folio: ${quote.folio || 'Borrador'}`, 150, 28);
    doc.text(`Fecha: ${new Date().toLocaleDateString()}`, 150, 34);

    if (quote.valid_until) {
        doc.text(`Válida hasta: ${quote.valid_until}`, 150, 40);
    }

    // Client Info
    doc.setFontSize(12);
    doc.text('Cliente:', 15, 50);
    doc.setFontSize(10);
    doc.text(client.companyName || 'N/A', 15, 56);
    if (client.address) doc.text(client.address, 15, 62);
    if (client.contactName) doc.text(`Atn: ${client.contactName}`, 15, 68);

    // Items Table
    const tableColumn = ["Descripción", "Cant.", "Precio Unit.", "Total"];
    const items = quote.items || [];
    const tableRows = items.map(item => [
        item.description,
        item.quantity,
        `$${parseFloat(item.unit_price).toFixed(2)}`,
        `$${(item.quantity * item.unit_price).toFixed(2)}`
    ]);

    autoTable(doc, {
        head: [tableColumn],
        body: tableRows,
        startY: 80,
        theme: 'striped',
        headStyles: { fillColor: [41, 128, 185] }, // Blue header
        styles: { fontSize: 9 },
    });

    const finalY = doc.lastAutoTable.finalY || 80;

    // Totals
    const total = parseFloat(quote.total_price) || 0;

    doc.setFontSize(10);
    doc.text(`Subtotal: $${total.toFixed(2)}`, 140, finalY + 10);
    // Assuming VAT included or simple total for now as per logic
    doc.text(`Total: $${total.toFixed(2)}`, 140, finalY + 16);

    // Notes
    if (quote.notes) {
        doc.text('Notas / Condiciones:', 15, finalY + 25);
        doc.setFontSize(9);
        doc.text(quote.notes, 15, finalY + 30, { maxWidth: 170 });
    }

    doc.save(`Cotizacion_${client.companyName || 'Cliente'}_${new Date().toISOString().slice(0, 10)}.pdf`);
};
