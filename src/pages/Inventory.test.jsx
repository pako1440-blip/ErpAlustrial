import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Inventory from './Inventory';
import { useData } from '../context/DataContext';

// Mock del contexto
vi.mock('../context/DataContext', () => ({
    useData: vi.fn(),
}));

// Mock window.confirm
global.confirm = vi.fn(() => true);

describe('Inventory Component', () => {
    const mockAddProduct = vi.fn();
    const mockUpdateProduct = vi.fn();
    const mockDeleteProduct = vi.fn();

    const mockProductsList = [
        {
            id: '1',
            name: 'Test Product',
            sku: 'TEST-001',
            category: 'Testing',
            quantity: 10,
            unit: 'Box',
            price: 100,
            minStock: 5
        }
    ];

    beforeEach(() => {
        vi.clearAllMocks();
        useData.mockReturnValue({
            products: mockProductsList,
            addProduct: mockAddProduct,
            updateProduct: mockUpdateProduct,
            deleteProduct: mockDeleteProduct,
        });
    });

    it('renders inventory list', () => {
        render(<Inventory />);
        expect(screen.getByText('Inventario')).toBeInTheDocument();
        expect(screen.getByText('Test Product')).toBeInTheDocument();
        expect(screen.getByText('TEST-001')).toBeInTheDocument();
    });

    it('opens modal to add new product', () => {
        render(<Inventory />);
        const addButton = screen.getByText('+ Nuevo Producto');
        fireEvent.click(addButton);
        expect(screen.getByText('Nuevo Producto', { selector: '.modal-title' })).toBeInTheDocument();
    });

    it('submits new product form', async () => {
        render(<Inventory />);

        // Open modal
        fireEvent.click(screen.getByText('+ Nuevo Producto'));

        // Fill form
        fireEvent.change(screen.getByLabelText('Nombre'), { target: { value: 'New Item' } });
        fireEvent.change(screen.getByLabelText('SKU'), { target: { value: 'NEW-001' } });

        // Submit
        fireEvent.click(screen.getByText('Guardar'));

        await waitFor(() => {
            expect(mockAddProduct).toHaveBeenCalled();
            const callArg = mockAddProduct.mock.calls[0][0];
            expect(callArg).toMatchObject({
                name: 'New Item',
                sku: 'NEW-001'
            });
        });
    });
});
