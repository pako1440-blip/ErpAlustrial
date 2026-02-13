import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import logoImage from '../assets/logo.jpg';

// Helper function to load image for PDF
const loadImage = (url) => {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = "Anonymous";
        img.onload = () => resolve(img);
        img.onerror = (e) => reject(e);
        img.src = url;
    });
};

export async function generatePDF(reportData) {
    const { title, projectName, photos, createdAt } = reportData;

    // Initialize PDF
    const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'letter'
    });

    // Font setup
    doc.setFont("helvetica");

    // === LOAD ASSETS ===
    let logo = null;
    try {
        logo = await loadImage(logoImage);
    } catch (error) {
        console.warn('Error loading logo for PDF:', error);
    }

    // === CONSTANTS ===
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 15; // Increased margin slightly for cleaner look
    const contentWidth = pageWidth - (margin * 2);

    // === HEADER SECTION ===
    let currentY = 20;

    // Logo (Top Left)
    if (logo) {
        doc.addImage(logo, 'JPEG', margin, 10, 30, 30);
    }

    // Main Title "REPORTE FOTOGRÁFICO"
    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(33, 37, 41); // Dark grey/black
    // Align title to right or center? Let's center it relative to page, or right aligned next to logo.
    // Let's do a clean header block.
    doc.text("REPORTE FOTOGRÁFICO", pageWidth / 2, 25, { align: 'center' });

    // Project & Report Info
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(100, 100, 100); // Grey

    const reportDate = new Date(createdAt || Date.now()).toLocaleDateString('es-MX', {
        year: 'numeric', month: 'long', day: 'numeric'
    });

    doc.text(projectName || 'Sin Proyecto', pageWidth / 2, 32, { align: 'center' });
    doc.setFontSize(10);
    doc.text(`${title}  |  ${reportDate}`, pageWidth / 2, 38, { align: 'center' });

    // Divider Line
    doc.setDrawColor(200, 200, 200);
    doc.setLineWidth(0.5);
    doc.line(margin, 45, pageWidth - margin, 45);

    // === PHOTOS SECTION ===
    currentY = 55;

    // Grid config
    const photosPerRow = 2;
    const gap = 10;
    const photoWidth = (contentWidth - ((photosPerRow - 1) * gap)) / photosPerRow;
    // 4:3 aspect ratio looks standard and professional
    const photoHeight = photoWidth * 0.75;
    const rowHeight = photoHeight + 30; // Space for info

    if (photos.length === 0) {
        doc.setFontSize(12);
        doc.setTextColor(150, 150, 150);
        doc.text("No hay fotografías en este reporte.", pageWidth / 2, currentY + 20, { align: 'center' });
    }

    for (let i = 0; i < photos.length; i++) {
        const photo = photos[i];

        // Check Page break
        if (currentY + rowHeight > pageHeight - margin) {
            doc.addPage();
            currentY = margin + 10;
        }

        const colIndex = i % photosPerRow;
        const xPos = margin + (colIndex * (photoWidth + gap));
        const yPos = currentY;

        // Draw Photo Box Border (Optional, maybe clean without or subtle)
        // doc.setDrawColor(230, 230, 230);
        // doc.rect(xPos, yPos, photoWidth, rowHeight);

        // Image
        try {
            const imgElem = await loadImage(photo.image_url);
            // Draw image with a slight border or shadow effect simulation (rect behind)
            // doc.setFillColor(245, 245, 245);
            // doc.rect(xPos, yPos, photoWidth, photoHeight, 'F');

            doc.addImage(imgElem, 'JPEG', xPos, yPos, photoWidth, photoHeight);
        } catch (e) {
            console.error('Error adding photo to PDF:', e);
            doc.setDrawColor(200, 0, 0);
            doc.rect(xPos, yPos, photoWidth, photoHeight);
            doc.setFontSize(8);
            doc.setTextColor(255, 0, 0);
            doc.text("Error al cargar imagen", xPos + 5, yPos + 20);
            doc.setTextColor(0, 0, 0);
        }

        // Info below photo
        const infoY = yPos + photoHeight + 5;

        // Photo Index/Number
        doc.setFontSize(9);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(50, 50, 50);
        doc.text(`Foto #${i + 1}`, xPos, infoY);

        // Date
        const pDate = new Date(photo.captured_at).toLocaleString('es-MX', {
            day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit'
        });
        doc.setFont("helvetica", "normal");
        doc.setTextColor(100, 100, 100);
        doc.text(pDate, xPos + photoWidth, infoY, { align: 'right' });

        // Comment
        if (photo.comment) {
            doc.setFontSize(10);
            doc.setTextColor(0, 0, 0);
            const splitComment = doc.splitTextToSize(photo.comment, photoWidth);
            doc.text(splitComment, xPos, infoY + 6);
        }

        // Increment Y only after completing a row
        if (colIndex === photosPerRow - 1 || i === photos.length - 1) {
            currentY += rowHeight + gap;
        }
    }

    // === FOOTER (Signatures) ===
    // Check if we need a new page for signatures
    if (doc.internal.pageSize.getHeight() - currentY < 40) {
        doc.addPage();
        currentY = 40;
    } else {
        currentY += 10;
    }

    // Signature lines
    const sigWidth = 60;
    const sigGap = (contentWidth - (sigWidth * 2)) / 3;

    doc.setLineWidth(0.5);
    doc.setDrawColor(0, 0, 0);

    // Centered signatures
    const startX = margin + (contentWidth - (sigWidth * 2 + sigGap)) / 2;

    doc.line(startX, currentY + 20, startX + sigWidth, currentY + 20);
    doc.setFontSize(8);
    doc.setFont("helvetica", "bold");
    doc.text("ELABORÓ", startX + (sigWidth / 2), currentY + 25, { align: 'center' });

    doc.line(startX + sigWidth + sigGap, currentY + 20, startX + sigWidth * 2 + sigGap, currentY + 20);
    doc.text("SUPERVISÓ", startX + sigWidth + sigGap + (sigWidth / 2), currentY + 25, { align: 'center' });

    // Save
    const safeProjectName = (projectName || 'Proyecto').replace(/[^a-z0-9]/gi, '_').toLowerCase();
    const fileName = `Reporte_${safeProjectName}_${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(fileName);
}

// Component Wrapper
export default function PdfGenerator({ reportData, disabled }) {
    const handleGenerate = async () => {
        try {
            await generatePDF(reportData);
        } catch (error) {
            console.error('Error al generar PDF:', error);
            alert('Error al generar el reporte. Revisa la consola para más detalles.');
        }
    };

    return (
        <button
            className="btn btn-primary btn-lg"
            onClick={handleGenerate}
            disabled={disabled || !reportData?.photos?.length}
            style={{ width: '100%' }}
        >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="12" y1="18" x2="12" y2="12" />
                <line x1="9" y1="15" x2="15" y2="15" />
            </svg>
            Descargar Reporte PDF
        </button>
    );
}
