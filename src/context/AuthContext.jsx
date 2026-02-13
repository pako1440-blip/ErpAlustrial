import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

// 10 Usuarios de ejemplo con roles y UUIDs válidos para Supabase
const MOCK_USERS = [
    { id: '11111111-1111-1111-1111-111111111111', email: 'admin@alustrial.com', name: 'Admin General', role: 'admin', password: '123' },
    { id: '22222222-2222-2222-2222-222222222222', email: 'supervisor.civil@alustrial.com', name: 'Juan Supervisor (Civil)', role: 'supervisor', password: '123' },
    { id: '33333333-3333-3333-3333-333333333333', email: 'supervisor.estructura@alustrial.com', name: 'Pedro Estructura', role: 'supervisor', password: '123' },
    { id: '44444444-4444-4444-4444-444444444444', email: 'supervisor.acabados@alustrial.com', name: 'Maria Acabados', role: 'supervisor', password: '123' },
    { id: '55555555-5555-5555-5555-555555555555', email: 'ventas1@alustrial.com', name: 'Carlos Vendedor', role: 'vendedor', password: '123' },
    { id: '66666666-6666-6666-6666-666666666666', email: 'ventas2@alustrial.com', name: 'Ana Ventas', role: 'vendedor', password: '123' },
    { id: '77777777-7777-7777-7777-777777777777', email: 'compras@alustrial.com', name: 'Roberto Compras', role: 'compras', password: '123' },
    { id: '88888888-8888-8888-8888-888888888888', email: 'almacen@alustrial.com', name: 'Luis Almacén', role: 'almacen', password: '123' },
    { id: '99999999-9999-9999-9999-999999999999', email: 'arquitecto@alustrial.com', name: 'Arq. Diseño', role: 'arquitecto', password: '123' },
    { id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', email: 'cliente@demo.com', name: 'Cliente Visita', role: 'cliente', password: '123' }
];

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Simular verificación de sesión
        const savedUser = localStorage.getItem('mockUser');
        if (savedUser) {
            setUser(JSON.parse(savedUser));
        }
        setLoading(false);
    }, []);

    const login = async (email, password) => {
        setLoading(true);
        await new Promise(resolve => setTimeout(resolve, 800));

        // Buscar usuario en la lista predefinida
        const foundUser = MOCK_USERS.find(u => u.email === email && u.password === password);

        if (foundUser) {
            const { password, ...userWithoutPassword } = foundUser;
            localStorage.setItem('mockUser', JSON.stringify(userWithoutPassword));
            setUser(userWithoutPassword);
            setLoading(false);
            return { success: true };
        } else {
            // Permitir cualquier otro login como "Demo Generico" si no coincide, para no romper compatibilidad anterior
            // O podemos ser estrictos:
            // setLoading(false);
            // throw new Error("Credenciales inválidas");

            // Mantener comportamiento anterior para emails de prueba rápida
            const newUser = {
                id: crypto.randomUUID(),
                email,
                name: email.split('@')[0],
                role: 'user'
            };
            localStorage.setItem('mockUser', JSON.stringify(newUser));
            setUser(newUser);
            setLoading(false);
            return { success: true };
        }
    };

    const register = async (email, password, name) => {
        // Simular registro
        setLoading(true);
        await new Promise(resolve => setTimeout(resolve, 800));

        const newUser = { id: crypto.randomUUID(), email, name, role: 'user' };
        localStorage.setItem('mockUser', JSON.stringify(newUser));
        setUser(newUser);
        setLoading(false);
        return { success: true };
    };

    const logout = async () => {
        localStorage.removeItem('mockUser');
        setUser(null);
    };

    const value = {
        user,
        loading,
        login,
        register,
        logout,
        isAuthenticated: !!user,
        usersList: MOCK_USERS.map(({ password, ...u }) => u) // Exponer usuarios sin contraseña
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth debe usarse dentro de AuthProvider');
    }
    return context;
}
