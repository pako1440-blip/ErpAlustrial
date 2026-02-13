import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Prospects from './Prospects';
import { useData } from '../context/DataContext';

// Mock del contexto
vi.mock('../context/DataContext', () => ({
    useData: vi.fn(),
}));

// Mock window.confirm
const mockConfirm = vi.fn();
global.confirm = mockConfirm;

describe('Prospects Component', () => {
    const mockAddProspect = vi.fn();
    const mockUpdateProspect = vi.fn();
    const mockDeleteProspect = vi.fn();
    const mockScheduleSurvey = vi.fn();
    const mockUploadSurveyReport = vi.fn();

    const mockProspectsList = [
        {
            id: '1',
            companyName: 'Test Company',
            address: '123 Test St',
            phone: '555-0000',
            contactName: 'John Doe',
            contactEmail: 'john@example.com',
            contactCell: '555-1111',
            status: 'New',
            created_at: '2024-01-01T10:00:00.000Z',
            survey_date: null,
            survey_report_url: null,
        },
    ];

    beforeEach(() => {
        vi.clearAllMocks();
        useData.mockReturnValue({
            prospects: mockProspectsList,
            addProspect: mockAddProspect,
            updateProspect: mockUpdateProspect,
            deleteProspect: mockDeleteProspect,
            scheduleSurvey: mockScheduleSurvey,
            uploadSurveyReport: mockUploadSurveyReport,
        });
        mockConfirm.mockReturnValue(true);
    });

    it('renders prospects list', () => {
        render(<Prospects />);
        expect(screen.getByText('Prospectos')).toBeInTheDocument();
        expect(screen.getByText('Test Company')).toBeInTheDocument();
        expect(screen.getByText('John Doe')).toBeInTheDocument();
    });

    it('opens modal to add new prospect', () => {
        render(<Prospects />);
        const addButton = screen.getByText('Nuevo Prospecto');
        fireEvent.click(addButton);
        expect(screen.getByText('Nuevo Prospecto', { selector: '.modal-title' })).toBeInTheDocument();
    });

    it('opens scheduling modal when "Agendar Levantamiento" is clicked', () => {
        render(<Prospects />);
        const scheduleButton = screen.getByText('Agendar Levantamiento');
        fireEvent.click(scheduleButton);
        expect(screen.getByText('Agendar Levantamiento', { selector: '.modal-header h2' })).toBeInTheDocument();
    });

    it('submits scheduling form with date', () => {
        render(<Prospects />);

        // Open modal
        const scheduleButton = screen.getByText('Agendar Levantamiento');
        fireEvent.click(scheduleButton);

        // Fill date
        const dateInput = screen.getByLabelText('Fecha y Hora');
        const testDate = '2024-02-01T10:00';
        fireEvent.change(dateInput, { target: { value: testDate } });

        // Submit
        const confirmButton = screen.getByText('Confirmar Cita');
        fireEvent.click(confirmButton);

        expect(mockScheduleSurvey).toHaveBeenCalledWith('1', testDate);
    });

    it('shows upload button if survey is scheduled (mocked state)', () => {
        const scheduledProspect = { ...mockProspectsList[0], survey_date: '2024-02-01T10:00' };
        useData.mockReturnValue({
            prospects: [scheduledProspect],
            addProspect: mockAddProspect,
            updateProspect: mockUpdateProspect,
            deleteProspect: mockDeleteProspect,
            scheduleSurvey: mockScheduleSurvey,
            uploadSurveyReport: mockUploadSurveyReport,
        });

        render(<Prospects />);
        expect(screen.getByText('Subir Reporte')).toBeInTheDocument();
        expect(screen.queryByText('Agendar Levantamiento')).not.toBeInTheDocument();
    });
});
