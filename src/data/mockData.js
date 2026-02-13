// Datos de ejemplo para desarrollo
// Este archivo será reemplazado por datos reales de Supabase

export const mockProjects = [
    {
        id: '1',
        name: 'Edificio Residencial Torres del Valle',
        description: 'Construcción de edificio de 12 pisos con 48 departamentos',
        created_at: '2026-01-15T10:00:00Z',
        progress: 65,
        salesperson: 'Juan Pérez',
        contact: '55-1234-5678'
    },
    {
        id: '2',
        name: 'Centro Comercial Plaza Norte',
        description: 'Remodelación de área comercial con 25 locales',
        created_at: '2026-01-10T14:30:00Z',
        progress: 40,
        salesperson: 'Ana García',
        contact: 'ana.garcia@email.com'
    },
    {
        id: '3',
        name: 'Puente Vehicular Av. Principal',
        description: 'Construcción de puente vehicular de 120 metros',
        created_at: '2026-01-05T09:00:00Z',
        progress: 85,
        salesperson: 'Carlos Ruiz',
        contact: '55-8765-4321'
    }
];

export const mockReports = [
    {
        id: '1',
        project_id: '1',
        title: 'Avance de obra - Semana 4',
        created_at: '2026-01-28T15:30:00Z',
        photos_count: 5
    },
    {
        id: '2',
        project_id: '1',
        title: 'Instalación eléctrica piso 8',
        created_at: '2026-01-25T11:00:00Z',
        photos_count: 8
    },
    {
        id: '3',
        project_id: '2',
        title: 'Demolición área sur',
        created_at: '2026-01-22T16:45:00Z',
        photos_count: 12
    },
    {
        id: '4',
        project_id: '3',
        title: 'Colocación de vigas principales',
        created_at: '2026-01-20T10:15:00Z',
        photos_count: 6
    }
];

// ... (previous code)

export const mockPhotos = [
    {
        id: '1',
        report_id: '1',
        image_url: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800',
        comment: 'Vista general del avance en fachada principal',
        captured_at: '2026-01-28T14:30:00Z'
    },
    {
        id: '2',
        report_id: '1',
        image_url: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=800',
        comment: 'Instalación de ventanería en piso 10',
        captured_at: '2026-01-28T14:45:00Z'
    },
    {
        id: '3',
        report_id: '1',
        image_url: 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=800',
        comment: 'Trabajos de acabados en lobby principal',
        captured_at: '2026-01-28T15:00:00Z'
    }
];

export const mockUsers = [
    { id: 'u1', name: 'Ing. Carlos Ruiz', role: 'Residente' },
    { id: 'u2', name: 'Arq. Maria Lopez', role: 'Supervisor' },
    { id: 'u3', name: 'Juan Perez', role: 'Capataz' },
    { id: 'u4', name: 'Pedro Sanchez', role: 'Oficial' }
];

export const mockTasks = [
    {
        id: '1',
        project_id: '1',
        title: 'Reparación de banqueta',
        description: 'Reparar grieta en banqueta norte',
        status: 'pending', // pending, completed
        created_at: '2026-01-29T09:00:00Z',
        before_photo: 'https://images.unsplash.com/photo-1584463633850-93de19fe3dd8?w=800',
        after_photo: null,
        completed_at: null,
        progress: 0,
        comments: '',
        progress: 0,
        comments: '',
        assigned_to: 'u3',
        start_date: '2026-02-01',
        end_date: '2026-02-05'
    },
    {
        id: '2',
        project_id: '1',
        title: 'Pintura de fachada',
        description: 'Aplicar segunda mano de pintura',
        status: 'completed',
        created_at: '2026-01-28T10:00:00Z',
        before_photo: 'https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=800',
        after_photo: 'https://images.unsplash.com/photo-1562259929-b4e1fd3aef53?w=800',
        completed_at: '2026-01-29T14:00:00Z',
        progress: 100,
        comments: 'Trabajo terminado satisfactoriamente',
        comments: 'Trabajo terminado satisfactoriamente',
        assigned_to: 'u4',
        start_date: '2026-01-20',
        end_date: '2026-01-28'
    }
];

// Helper para obtener el nombre del proyecto
export function getProjectName(projectId) {
    const project = mockProjects.find(p => p.id === projectId);
    return project ? project.name : 'Proyecto desconocido';
}

// Helper para obtener las fotos de un reporte
export function getReportPhotos(reportId) {
    return mockPhotos.filter(p => p.report_id === reportId);
}

// Helper para obtener los reportes de un proyecto
export function getProjectReports(projectId) {
    return mockReports.filter(r => r.project_id === projectId);
}

// Helper para obtener el nombre de un usuario
export function getUserName(userId) {
    const user = mockUsers.find(u => u.id === userId);
    return user ? user.name : 'Sin asignar';
}

export const mockAttendance = [
    {
        id: '1',
        user_id: 'u3', // Juan Perez
        date: '2026-01-29',
        check_in: '2026-01-29T08:00:00Z',
        check_out: '2026-01-29T17:00:00Z',
        status: 'present', // present, late, absent
        notes: ''
    },
    {
        id: '2',
        user_id: 'u4', // Pedro Sanchez
        date: '2026-01-29',
        check_in: '2026-01-29T08:15:00Z', // Late (assuming 8:00 start)
        check_out: null,
        status: 'late',
        notes: 'Retraso por transporte'
    }
];

// ... (existing code)

export const mockProspects = [
    {
        id: '1',
        companyName: 'Constructora del Norte SA de CV',
        address: 'Av. Industrial 1234, Monterrey, NL',
        phone: '81-8345-6789',
        contactName: 'Ing. Roberto Garza',
        contactEmail: 'rgarza@constructoranorte.com',
        contactCell: '81-1234-5678',
        status: 'New',
        created_at: '2026-01-28T09:00:00Z',
        survey_date: null,
        survey_report_url: null
    },
    {
        id: '2',
        companyName: 'Grupo Inmobiliario Vertical',
        address: 'Calle Reforma 500, CDMX',
        phone: '55-5555-4321',
        contactName: 'Lic. Ana Sofía Méndez',
        contactEmail: 'amendez@grupovertical.mx',
        contactCell: '55-8765-4321',
        status: 'Contacted',
        created_at: '2026-01-29T11:30:00Z',
        survey_date: null,
        survey_report_url: null
    },
    {
        id: '3',
        companyName: 'Desarrollos Sustentables Bajío',
        address: 'Blvd. Campestre 404, León, Gto',
        phone: '477-712-3456',
        contactName: 'Arq. Luis Hernández',
        contactEmail: 'lhernandez@dsbajio.com',
        contactCell: '477-987-6543',
        status: 'Meeting Scheduled',
        created_at: '2026-01-30T10:15:00Z',
        survey_date: '2026-02-05T10:00:00',
        survey_report_url: null
    }
];

export function getAttendanceByDate(dateString) {
    // dateString format YYYY-MM-DD
    return mockAttendance.filter(a => a.date === dateString);
}


export const mockProducts = [
    {
        id: '1',
        name: 'Cemento Gris',
        sku: 'CEM-001',
        category: 'Material Básico',
        quantity: 150,
        unit: 'Saco 50kg',
        price: 250.00,
        minStock: 50
    },
    {
        id: '2',
        name: 'Varilla Corrugada 3/8"',
        sku: 'VAR-038',
        category: 'Acero',
        quantity: 80,
        unit: 'Pieza',
        price: 180.50,
        minStock: 100
    },
    {
        id: '3',
        name: 'Arena de Río',
        sku: 'ARE-001',
        category: 'Áridos',
        quantity: 12,
        unit: 'm3',
        price: 450.00,
        minStock: 5
    },
    {
        id: '4',
        name: 'Ladrillo Rojo Recocido',
        sku: 'LAD-001',
        category: 'Muros',
        quantity: 3500,
        unit: 'Millar',
        price: 3200.00,
        minStock: 1000
    },
    {
        id: '5',
        name: 'Impermeabilizante Acrílico',
        sku: 'IMP-005',
        category: 'Acabados',
        quantity: 8,
        unit: 'Cubeta 19L',
        price: 1250.00,
        minStock: 10
    }
];

export const mockPurchaseOrders = [
    {
        id: '1',
        supplier: 'Materiales Construrama',
        date: '2026-01-25',
        status: 'Received', // Draft, Ordered, Received
        total: 12500.00,
        items: [
            { productId: '1', name: 'Cemento Gris', quantity: 50, price: 250.00 }
        ]
    },
    {
        id: '2',
        supplier: 'Acero y Estructuras SA',
        date: '2026-01-28',
        status: 'Ordered',
        total: 18050.00,
        items: [
            { productId: '2', name: 'Varilla Corrugada 3/8"', quantity: 100, price: 180.50 }
        ]
    },
    {
        id: '3',
        supplier: 'Materiales del Valle',
        date: '2026-01-30',
        status: 'Draft',
        total: 0,
        items: []
    }
];

export const mockClientInvoices = [
    {
        id: '1',
        client_id: '1', // Constructora del Norte
        project_id: '1',
        issue_date: '2026-01-15',
        due_date: '2026-02-15',
        total_amount: 150000.00,
        pending_balance: 100000.00,
        status: 'vigente'
    },
    {
        id: '2',
        client_id: '2', // Grupo Inmobiliario Vertical
        project_id: '2', // Plaza Norte (if exists in projects mock)
        issue_date: '2026-01-20',
        due_date: '2026-02-20',
        total_amount: 500000.00,
        pending_balance: 500000.00,
        status: 'vigente'
    },
    {
        id: '3',
        client_id: '1',
        project_id: '1',
        issue_date: '2025-12-01',
        due_date: '2025-12-31',
        total_amount: 75000.00,
        pending_balance: 75000.00,
        status: 'vencida'
    }
];

export const mockReceivedPayments = [
    {
        id: '1',
        client_id: '1',
        project_id: '1',
        amount: 50000.00,
        payment_date: '2026-01-25',
        reference_number: 'SPEI-987654321',
        proof_pdf_url: null,
        reconciliations: [
            { invoice_id: '1', amount_applied: 50000.00 }
        ]
    }
];

