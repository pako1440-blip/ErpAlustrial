import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import Attendance from '../src/pages/Attendance.jsx';
import { DataContext } from '../src/context/DataContext.jsx';
import { BrowserRouter } from 'react-router-dom';

// Mock Data
const mockUsers = [
    { id: 'u1', name: 'User 1', role: 'admin' },
    { id: 'u2', name: 'User 2', role: 'user' }
];

const mockProjects = [
    { id: 'p1', name: 'Project Alpha' },
    { id: 'p2', name: 'Project Beta' }
];

const mockAttendance = [
    {
        id: 'a1',
        user_id: 'u1',
        date: new Date().toISOString().split('T')[0],
        check_in: new Date().toISOString(),
        status: 'present',
        project_id: 'p1'
    }
];

const mockContextValue = {
    users: mockUsers,
    attendance: mockAttendance,
    projects: mockProjects,
    getUserName: (id) => mockUsers.find(u => u.id === id)?.name
};

// Mock jsPDF
vi.mock('jspdf', () => {
    return {
        default: class {
            setFontSize() { }
            text() { }
            setTextColor() { }
            save() { }
        }
    };
});

vi.mock('jspdf-autotable', () => ({ default: () => { } }));

describe('Attendance Page', () => {
    it('renders correctly', () => {
        render(
            <BrowserRouter>
                <DataContext.Provider value={mockContextValue}>
                    <Attendance />
                </DataContext.Provider>
            </BrowserRouter>
        );

        expect(screen.getByText('Control de Asistencia')).toBeInTheDocument();
        expect(screen.getByText('User 1')).toBeInTheDocument();
    });

    it('displays project filter', () => {
        render(
            <BrowserRouter>
                <DataContext.Provider value={mockContextValue}>
                    <Attendance />
                </DataContext.Provider>
            </BrowserRouter>
        );

        const projectSelect = screen.getByDisplayValue('Todos los Proyectos');
        expect(projectSelect).toBeInTheDocument();

        // Check options
        expect(screen.getByText('Project Alpha')).toBeInTheDocument();
        expect(screen.getByText('Project Beta')).toBeInTheDocument();
    });

    it('filters attendance by project', async () => {
        render(
            <BrowserRouter>
                <DataContext.Provider value={mockContextValue}>
                    <Attendance />
                </DataContext.Provider>
            </BrowserRouter>
        );

        // Find the project select dropdown. 
        // We know it defaults to empty string ("Todos los Proyectos")
        const projectSelect = screen.getAllByRole('combobox')[1]; // Second select (Report Type is first)

        // Select 'Project Beta' (id: 'p2')
        fireEvent.change(projectSelect, { target: { value: 'p2' } });

        // User 1 attended Project Alpha ('p1'), so if we select Project Beta ('p2'), User 1 should show as 'Ausente' or not show if logic hides them?
        // Logic says: "const usersToShow = selectedProject ? users.filter(...) : users;"
        // If User 1 didn't attend p2, they are filtered out from usersToShow if they have no record?
        // Wait, logic: users.filter(u => filteredAttendance.some(a => a.user_id === u.id))
        // Filtered attendance for p2 is empty (since a1 is p1).
        // So usersToShow is empty.

        // However, the test likely fails because it can't find 'User 1' if it was removed, or maybe it expects 'User 1' to still be there?
        // The previous test expected 'User 1' to be IN document, but if we filter them out, they should be GONE.

        expect(screen.queryByText('User 1')).not.toBeInTheDocument();

        // Verify button text changed
        expect(screen.getByText('Descargar PDF (Proyecto)')).toBeInTheDocument();
    });
});
