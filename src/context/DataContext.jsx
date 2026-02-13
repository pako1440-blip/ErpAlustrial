import { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../supabase/client';
import { useAuth } from './AuthContext';
export const DataContext = createContext(null);

export function DataProvider({ children }) {
    const { user, usersList } = useAuth();
    const [loading, setLoading] = useState(true);

    // State for all data
    const [projects, setProjects] = useState([]);
    const [reports, setReports] = useState([]);
    const [photos, setPhotos] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [users, setUsers] = useState([]); // Auth users or profiles
    const [attendance, setAttendance] = useState([]);
    const [prospects, setProspects] = useState([]);
    const [products, setProducts] = useState([]);
    const [purchaseOrders, setPurchaseOrders] = useState([]);

    // Fetch initial data
    useEffect(() => {
        if (user) {
            fetchAllData();
        } else {
            // Reset data if no user
            setProjects([]);
            setReports([]);
            setPhotos([]);
            setTasks([]);
            setAttendance([]);
            setProspects([]);
            setProducts([]);
            setPurchaseOrders([]);
        }
    }, [user]);

    const fetchAllData = async () => {
        setLoading(true);
        try {
            const [
                { data: projectsData },
                { data: reportsData },
                { data: photosData },
                { data: tasksData },
                { data: attendanceData },
                { data: prospectsData },
                { data: productsData },
                { data: ordersData }
            ] = await Promise.all([
                supabase.from('projects').select('*').order('created_at', { ascending: false }),
                supabase.from('reports').select('*').order('created_at', { ascending: false }),
                supabase.from('photos').select('*').order('captured_at', { ascending: false }),
                supabase.from('tasks').select('*').order('created_at', { ascending: false }),
                supabase.from('attendance').select('*').order('created_at', { ascending: false }),
                supabase.from('clients').select('*').order('created_at', { ascending: false }),
                supabase.from('products').select('*').order('name', { ascending: true }),
                supabase.from('purchase_orders').select('*, items:purchase_order_items(*)').order('created_at', { ascending: false })
            ]);

            setProjects(projectsData || []);
            setReports(reportsData || []);
            setPhotos(photosData || []);
            setTasks(tasksData || []);
            setAttendance(attendanceData || []);
            setProspects(prospectsData || []);
            setProducts(productsData || []);
            setPurchaseOrders(ordersData || []);

            setPurchaseOrders(ordersData || []);

            // Use the predefined mock users list
            if (usersList && usersList.length > 0) {
                setUsers(usersList);
            } else {
                setUsers([
                    { id: user.id, name: user.user_metadata?.name || 'Usuario', role: 'Admin' }
                ]);
            }

        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    // --- Projects ---
    const addProject = async (project) => {
        const { data, error } = await supabase
            .from('projects')
            .insert([{ ...project, user_id: user.id }])
            .select()
            .single();

        if (error) throw error;
        setProjects(prev => [data, ...prev]);
        return data;
    };

    const updateProject = async (id, updates) => {
        const { error } = await supabase
            .from('projects')
            .update(updates)
            .eq('id', id);

        if (error) throw error;
        setProjects(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
    };

    const deleteProject = async (id) => {
        const { error } = await supabase.from('projects').delete().eq('id', id);
        if (error) throw error;
        setProjects(prev => prev.filter(p => p.id !== id));
        // Cascade delete is handled by DB, but update local state for related items
        setReports(prev => prev.filter(r => r.project_id !== id));
        // Trigger generic refresh to be safe or optimize local state updates
    };

    // --- Reports ---
    const addReport = async (report) => {
        const { data, error } = await supabase
            .from('reports')
            .insert([{ ...report, user_id: user.id }])
            .select()
            .single();

        if (error) throw error;
        setReports(prev => [data, ...prev]);
        return data;
    };

    const updateReport = async (id, updates) => {
        const { error } = await supabase.from('reports').update(updates).eq('id', id);
        if (error) throw error;
        setReports(prev => prev.map(r => r.id === id ? { ...r, ...updates } : r));
    };

    const deleteReport = async (id) => {
        const { error } = await supabase.from('reports').delete().eq('id', id);
        if (error) throw error;
        setReports(prev => prev.filter(r => r.id !== id));
        setPhotos(prev => prev.filter(p => p.report_id !== id));
    };

    // --- Photos ---
    const addPhoto = async (photo) => {
        const { data, error } = await supabase
            .from('photos')
            .insert([{ ...photo, user_id: user.id }])
            .select()
            .single();

        if (error) throw error;
        setPhotos(prev => [data, ...prev]);

        // Increment photo count in related report locally
        setReports(prev => prev.map(r =>
            r.id === photo.report_id
                ? { ...r, photos_count: (r.photos_count || 0) + 1 }
                : r
        ));

        // Also update backend count if needed, or rely on a DB trigger
        await supabase.rpc('increment_photos_count', { report_id: photo.report_id });

        return data;
    };

    const updatePhoto = async (id, updates) => {
        const { error } = await supabase.from('photos').update(updates).eq('id', id);
        if (error) throw error;
        setPhotos(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
    };

    const deletePhoto = async (id, reportId) => {
        const { error } = await supabase.from('photos').delete().eq('id', id);
        if (error) throw error;
        setPhotos(prev => prev.filter(p => p.id !== id));

        setReports(prev => prev.map(r =>
            r.id === reportId
                ? { ...r, photos_count: Math.max(0, (r.photos_count || 1) - 1) }
                : r
        ));
        await supabase.rpc('decrement_photos_count', { report_id: reportId });
    };

    // --- Tasks ---
    const addTask = async (taskData) => {
        const { data, error } = await supabase
            .from('tasks')
            .insert([{ ...taskData, user_id: user.id }])
            .select()
            .single();

        if (error) throw error;
        setTasks(prev => [data, ...prev]);
        return data;
    };

    const completeTask = async (id, completionData) => {
        const updates = {
            ...completionData,
            status: 'completed',
            completed_at: new Date().toISOString()
        };
        const { error } = await supabase.from('tasks').update(updates).eq('id', id);
        if (error) throw error;
        setTasks(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
    };

    const deleteTask = async (id) => {
        const { error } = await supabase.from('tasks').delete().eq('id', id);
        if (error) throw error;
        setTasks(prev => prev.filter(t => t.id !== id));
    };

    // --- Attendance ---
    const registerCheckIn = async (userId, time, notes = '') => {
        const date = new Date(time);
        const hour = date.getHours();
        const minute = date.getMinutes();
        let status = 'present';

        if (hour > 8 || (hour === 8 && minute > 15)) {
            status = 'late';
        }

        const dateString = time.split('T')[0];

        const { data, error } = await supabase
            .from('attendance')
            .insert([{
                user_id: userId,
                date: dateString,
                check_in: time,
                status,
                notes
            }])
            .select()
            .single();

        if (error) throw error;
        setAttendance(prev => [data, ...prev]);
    };

    const registerCheckOut = async (userId, time) => {
        const dateString = time.split('T')[0];
        // Find today's record
        const record = attendance.find(a => a.user_id === userId && a.date === dateString);

        if (record) {
            const { error } = await supabase
                .from('attendance')
                .update({ check_out: time })
                .eq('id', record.id);

            if (error) throw error;
            setAttendance(prev => prev.map(r => r.id === record.id ? { ...r, check_out: time } : r));
        }
    };

    // --- Prospects (Clients) ---
    const addProspect = async (prospectData) => {
        const { data, error } = await supabase
            .from('clients')
            .insert([{
                company_name: prospectData.companyName,
                address: prospectData.address,
                phone: prospectData.phone,
                contact_name: prospectData.contactName,
                contact_email: prospectData.contactEmail,
                contact_cell: prospectData.contactCell,
                status: 'New',
                user_id: user.id
            }])
            .select()
            .single();

        if (error) throw error;

        // Map DB fields to frontend expected fields if necessary (or update frontend to match DB)
        // For simplicity, we'll try to keep them aligned or transform here.
        // Frontend expects camelCase often, DB is snake_case. 
        // Ideally we refactor frontend to snake_case or use a transformer.
        // Using "clients" table but mapped to prospects state.
        const transformed = transformClient(data);
        setProspects(prev => [transformed, ...prev]);
        return transformed;
    };

    const updateProspect = async (id, updates) => {
        // Transform camelCase updates to snake_case for DB
        const dbUpdates = {};
        if (updates.companyName) dbUpdates.company_name = updates.companyName;
        if (updates.contactName) dbUpdates.contact_name = updates.contactName;
        if (updates.contactEmail) dbUpdates.contact_email = updates.contactEmail;
        if (updates.contactCell) dbUpdates.contact_cell = updates.contactCell;
        if (updates.survey_date) dbUpdates.survey_date = updates.survey_date;
        if (updates.survey_report_url) dbUpdates.survey_report_url = updates.survey_report_url;
        if (updates.status) dbUpdates.status = updates.status;
        if (updates.address) dbUpdates.address = updates.address;
        if (updates.phone) dbUpdates.phone = updates.phone;

        const { data, error } = await supabase
            .from('clients')
            .update(dbUpdates)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        const transformed = transformClient(data);
        setProspects(prev => prev.map(p => p.id === id ? transformed : p));
    };

    const deleteProspect = async (id) => {
        const { error } = await supabase.from('clients').delete().eq('id', id);
        if (error) throw error;
        setProspects(prev => prev.filter(p => p.id !== id));
    };

    const scheduleSurvey = async (prospectId, date) => {
        await updateProspect(prospectId, { survey_date: date, status: 'Meeting Scheduled' });
    };

    // --- Inventory (Products) ---
    const addProduct = async (product) => {
        const { data, error } = await supabase
            .from('products')
            .insert([{ ...product, user_id: user.id }])
            .select()
            .single();

        if (error) throw error;
        setProducts(prev => [data, ...prev]);
        return data;
    };

    const updateProduct = async (id, updates) => {
        const { error } = await supabase.from('products').update(updates).eq('id', id);
        if (error) throw error;
        setProducts(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
    };

    const deleteProduct = async (id) => {
        const { error } = await supabase.from('products').delete().eq('id', id);
        if (error) throw error;
        setProducts(prev => prev.filter(p => p.id !== id));
    };

    // --- Purchase Orders ---
    const addPurchaseOrder = async (order) => {
        const { items, ...orderData } = order;

        // 1. Create Order
        const { data: orderResult, error: orderError } = await supabase
            .from('purchase_orders')
            .insert([{
                ...orderData,
                user_id: user.id,
                status: 'Draft',
                total: items.reduce((sum, item) => sum + (item.quantity * item.price), 0)
            }])
            .select()
            .single();

        if (orderError) throw orderError;

        // 2. Create Items
        const itemsToInsert = items.map(item => ({
            purchase_order_id: orderResult.id,
            product_id: item.productId,
            quantity: item.quantity,
            price: item.price,
            name: item.name
        }));

        const { data: itemsResult, error: itemsError } = await supabase
            .from('purchase_order_items')
            .insert(itemsToInsert)
            .select();

        if (itemsError) throw itemsError;

        const completeOrder = { ...orderResult, items: itemsResult };
        setPurchaseOrders(prev => [completeOrder, ...prev]);
        return completeOrder;
    };

    const updatePurchaseOrder = async (id, updates) => {
        const { error } = await supabase.from('purchase_orders').update(updates).eq('id', id);
        if (error) throw error;
        setPurchaseOrders(prev => prev.map(o => o.id === id ? { ...o, ...updates } : o));
    };

    const receiveOrder = async (orderId) => {
        const order = purchaseOrders.find(o => o.id === orderId);
        if (!order || order.status === 'Received') return;

        // Update inventory quantities
        for (const item of order.items) {
            // Fetch current product to be safe or use state
            const product = products.find(p => p.id === item.product_id || p.id === item.productId);
            if (product) {
                await updateProduct(product.id, { quantity: product.quantity + item.quantity });
            }
        }

        await updatePurchaseOrder(orderId, { status: 'Received' });
    };


    // Helpers & Transformers
    const transformClient = (client) => ({
        id: client.id,
        companyName: client.company_name,
        address: client.address,
        phone: client.phone,
        contactName: client.contact_name,
        contactEmail: client.contact_email,
        contactCell: client.contact_cell,
        status: client.status,
        created_at: client.created_at,
        survey_date: client.survey_date,
        survey_report_url: client.survey_report_url
    });

    const getProjectName = (projectId) => {
        const p = projects.find(p => p.id === projectId);
        return p ? p.name : 'Unknown Project';
    };

    const getUserName = (userId) => 'Usuario'; // Simplify for now

    const getReportById = (id) => reports.find(r => r.id === id);
    const getReportsByProjectId = (projectId) => reports.filter(r => r.project_id === projectId);
    const getPhotosByReportId = (reportId) => photos.filter(p => p.report_id === reportId);


    const value = {
        projects,
        reports,
        photos,
        tasks,
        users,
        attendance,
        prospects,
        products,
        purchaseOrders,
        loading,

        addProject,
        updateProject,
        deleteProject,

        addReport,
        updateReport,
        deleteReport,

        addPhoto,
        updatePhoto,
        deletePhoto,

        addTask,
        completeTask,
        deleteTask,

        registerCheckIn,
        registerCheckOut,

        addProspect,
        updateProspect,
        deleteProspect,
        scheduleSurvey,

        addProduct,
        updateProduct,
        deleteProduct,

        addPurchaseOrder,
        updatePurchaseOrder,
        receiveOrder,

        getProjectName,
        getUserName,
        getReportById,
        getReportsByProjectId,
        getPhotosByReportId
    };

    return (
        <DataContext.Provider value={value}>
            {children}
        </DataContext.Provider>
    );
}
export function useData() {
    return useContext(DataContext);
}
