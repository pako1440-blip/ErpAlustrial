import { supabase } from './src/supabase/client.js';
import { mockProjects, mockReports, mockPhotos, mockTasks, mockAttendance, mockProspects, mockProducts, mockPurchaseOrders, mockClientInvoices, mockReceivedPayments } from './src/data/mockData.js';

async function seedData() {
    console.log('Starting seed...');

    // 1. Projects
    console.log('Seeding Projects...');
    for (const p of mockProjects) {
        await supabase.from('projects').insert([{
            id: p.id, // Keep ID if UUID, else let DB gen or cast if compatible. Mock IDs are '1', '2'. DB expects UUID.
            // Problem: Mock IDs are simple strings, DB needs UUIDs.
            // Solution: Let DB generate UUIDs, but we need to map old IDs to new UUIDs for relations.
            name: p.name,
            description: p.description,
            created_at: p.created_at,
            progress: p.progress,
            salesperson: p.salesperson,
            contact: p.contact
        }]);
    }

    // Actually, to keep relations simpler for this quick migration without a complex mapping script in browser,
    // we should have probably used text IDs or handled mapping.
    // For this environment, I will just insert them and let them get new IDs, 
    // BUT this breaks relationships (Reports -> Projects).

    // BETTER APPROACH:
    // Create a mapping object.

    const projectMapping = {}; // oldId -> newUUID

    console.log('Re-seeding Projects with ID mapping...');
    // Clear tables first to avoid dupes if re-run (optional, but good for dev)
    // await supabase.from('projects').delete().neq('id', '00000000-0000-0000-0000-000000000000'); 

    for (const p of mockProjects) {
        const { data, error } = await supabase.from('projects').insert([{
            name: p.name,
            description: p.description,
            created_at: p.created_at,
            progress: p.progress,
            salesperson: p.salesperson,
            contact: p.contact
        }]).select().single();

        if (data) projectMapping[p.id] = data.id;
        if (error) console.error('Error project:', error);
    }

    // 2. Reports
    console.log('Seeding Reports...');
    const reportMapping = {};
    for (const r of mockReports) {
        if (!projectMapping[r.project_id]) continue;

        const { data, error } = await supabase.from('reports').insert([{
            project_id: projectMapping[r.project_id],
            title: r.title,
            created_at: r.created_at,
            photos_count: r.photos_count
        }]).select().single();

        if (data) reportMapping[r.id] = data.id;
        if (error) console.error('Error report:', error);
    }

    // 3. Photos
    console.log('Seeding Photos...');
    for (const ph of mockPhotos) {
        if (!reportMapping[ph.report_id]) continue;

        await supabase.from('photos').insert([{
            report_id: reportMapping[ph.report_id],
            image_url: ph.image_url,
            comment: ph.comment,
            captured_at: ph.captured_at
        }]);
    }

    // 4. Tasks
    console.log('Seeding Tasks...');
    for (const t of mockTasks) {
        if (!projectMapping[t.project_id]) continue;

        await supabase.from('tasks').insert([{
            project_id: projectMapping[t.project_id],
            title: t.title,
            description: t.description,
            status: t.status,
            created_at: t.created_at,
            completed_at: t.completed_at,
            progress: t.progress,
            comments: t.comments,
            assigned_to: t.assigned_to,
            start_date: t.start_date,
            end_date: t.end_date,
            before_photo: t.before_photo,
            after_photo: t.after_photo
        }]);
    }

    // 5. Clients (Prospects)
    console.log('Seeding Clients...');
    for (const c of mockProspects) {
        await supabase.from('clients').insert([{
            company_name: c.companyName,
            address: c.address,
            phone: c.phone,
            contact_name: c.contactName,
            contact_email: c.contactEmail,
            contact_cell: c.contactCell,
            status: c.status,
            created_at: c.created_at,
            survey_date: c.survey_date,
            survey_report_url: c.survey_report_url
        }]);

        // Update new columns for AR
        if (c.id === '1') {
            await supabase.from('clients').update({ credit_limit: 1000000, sales_blocked: false }).eq('company_name', c.companyName);
        }
    }

    // Refresh clients to get IDs mapping if needed, or just query by company name for relations
    const { data: clientsData } = await supabase.from('clients').select('id, company_name');
    const clientMapping = {}; // companyName -> UUID
    clientsData?.forEach(c => clientMapping[c.company_name] = c.id);

    // 8. Client Invoices (AR)
    console.log('Seeding Client Invoices...');
    const invoiceMapping = {}; // oldID -> newUUID
    for (const inv of mockClientInvoices) {
        // Find client UUID
        const mockClient = mockProspects.find(p => p.id === inv.client_id);
        const clientUUID = mockClient ? clientMapping[mockClient.companyName] : null;

        if (clientUUID) {
            const { data, error } = await supabase.from('client_invoices').insert([{
                client_id: clientUUID,
                project_id: projectMapping[inv.project_id], // Map project ID
                issue_date: inv.issue_date,
                due_date: inv.due_date,
                total_amount: inv.total_amount,
                pending_balance: inv.pending_balance,
                status: inv.status
            }]).select().single();

            if (data) invoiceMapping[inv.id] = data.id;
            if (error) console.error('Error seeding invoice:', error.message);
        }
    }

    // 9. Received Payments (AR)
    console.log('Seeding Received Payments...');
    for (const pay of mockReceivedPayments) {
        const mockClient = mockProspects.find(p => p.id === pay.client_id);
        const clientUUID = mockClient ? clientMapping[mockClient.companyName] : null;

        if (clientUUID) {
            const { data: payData, error } = await supabase.from('received_payments').insert([{
                client_id: clientUUID,
                project_id: projectMapping[pay.project_id],
                amount: pay.amount,
                payment_date: pay.payment_date,
                reference_number: pay.reference_number
            }]).select().single();

            if (error) console.error('Error seeding payment:', error.message);

            // Reconciliations
            if (payData && pay.reconciliations) {
                for (const rec of pay.reconciliations) {
                    const invoiceUUID = invoiceMapping[rec.invoice_id];
                    if (invoiceUUID) {
                        await supabase.from('payment_reconciliations').insert([{
                            payment_id: payData.id,
                            invoice_id: invoiceUUID,
                            amount_applied: rec.amount_applied
                        }]);
                    }
                }
            }
        }
    }

    // 6. Products
    console.log('Seeding Products...');
    const productMapping = {};
    for (const prod of mockProducts) {
        const { data, error } = await supabase.from('products').insert([{
            name: prod.name,
            sku: prod.sku,
            category: prod.category,
            quantity: prod.quantity,
            unit: prod.unit,
            price: prod.price,
            min_stock: prod.minStock
        }]).select().single();

        if (data) productMapping[prod.id] = data.id;
    }

    // 7. Purchase Orders
    console.log('Seeding Purchase Orders...');
    for (const po of mockPurchaseOrders) {
        const { data: orderData, error } = await supabase.from('purchase_orders').insert([{
            supplier: po.supplier,
            date: po.date,
            status: po.status,
            total: po.total
        }]).select().single();

        if (orderData && po.items) {
            const items = po.items.map(item => ({
                purchase_order_id: orderData.id,
                product_id: productMapping[item.productId], // Map string ID to UUID
                quantity: item.quantity,
                price: item.price,
                name: item.name
            })).filter(i => i.product_id); // Only insert if product exists

            if (items.length > 0) {
                await supabase.from('purchase_order_items').insert(items);
            }
        }
    }

    console.log('Seeding Attendance...');
    // Attendance
    for (const att of mockAttendance) {
        await supabase.from('attendance').insert([{
            user_id: att.user_id,
            date: att.date,
            check_in: att.check_in,
            check_out: att.check_out,
            status: att.status,
            notes: att.notes
        }]);
    }

    console.log('Seed completed!');
}

seedData();
