import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider } from './context/DataContext';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Projects from './pages/Projects';
import ReportsList from './pages/ReportsList';

import ReportDetail from './pages/ReportDetail';
import NewReport from './pages/NewReport';
import TasksList from './pages/TasksList';
import TaskAction from './pages/TaskAction';
import Attendance from './pages/Attendance';
import AttendanceAction from './pages/AttendanceAction';
import Prospects from './pages/Prospects';
import Inventory from './pages/Inventory';
import Purchases from './pages/Purchases';
import Quotes from './pages/Quotes';
import QuoteBuilder from './pages/QuoteBuilder';
import Requisitions from './pages/Requisitions';
import RequisitionForm from './pages/RequisitionForm';
import Elearning from './pages/Elearning';
import CourseViewer from './pages/CourseViewer';
import Fleet from './pages/Fleet';
import AccountsReceivable from './pages/AccountsReceivable';

import AccountsPayable from './pages/AccountsPayable';
import HelpDesk from './pages/HelpDesk';
import Chat from './pages/Chat';
import ATS from './pages/ATS';
import HR from './pages/HR';
import ExecutiveReports from './pages/ExecutiveReports';

// Components
import Layout from './components/Layout';

// Protected Route wrapper
function ProtectedRoute({ children }) {
    const { isAuthenticated, loading } = useAuth();

    if (loading) {
        return (
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100vh',
                background: '#0f0f1a'
            }}>
                <div className="loader" />
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    return <Layout>{children}</Layout>;
}

// Public Route wrapper (redirects to dashboard if authenticated)
function PublicRoute({ children }) {
    const { isAuthenticated, loading } = useAuth();

    if (loading) {
        return (
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100vh',
                background: '#0f0f1a'
            }}>
                <div className="loader" />
            </div>
        );
    }

    if (isAuthenticated) {
        return <Navigate to="/" replace />;
    }

    return children;
}

function AppRoutes() {
    return (
        <Routes>
            {/* Public routes */}
            <Route
                path="/login"
                element={
                    <PublicRoute>
                        <Login />
                    </PublicRoute>
                }
            />

            {/* Protected routes */}
            <Route
                path="/"
                element={
                    <ProtectedRoute>
                        <Dashboard />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/executive-reports"
                element={
                    <ProtectedRoute>
                        <ExecutiveReports />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/help-desk"
                element={
                    <ProtectedRoute>
                        <HelpDesk />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/chat"
                element={
                    <ProtectedRoute>
                        <Chat />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/ats"
                element={
                    <ProtectedRoute>
                        <ATS />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/hr"
                element={
                    <ProtectedRoute>
                        <HR />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/projects"
                element={
                    <ProtectedRoute>
                        <Projects />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/reports"
                element={
                    <ProtectedRoute>
                        <ReportsList />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/reports/:id"
                element={
                    <ProtectedRoute>
                        <ReportDetail />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/new-report"
                element={
                    <ProtectedRoute>
                        <NewReport />
                    </ProtectedRoute>
                }
            />

            {/* Tasks Routes */}
            <Route
                path="/tasks"
                element={
                    <ProtectedRoute>
                        <TasksList />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/tasks/new"
                element={
                    <ProtectedRoute>
                        <TaskAction />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/tasks/:id/complete"
                element={
                    <ProtectedRoute>
                        <TaskAction />
                    </ProtectedRoute>
                }
            />

            {/* Attendance Routes */}
            <Route
                path="/attendance"
                element={
                    <ProtectedRoute>
                        <Attendance />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/attendance/action"
                element={
                    <ProtectedRoute>
                        <AttendanceAction />
                    </ProtectedRoute>
                }
            />

            {/* CRM Routes */}
            <Route
                path="/prospects"
                element={
                    <ProtectedRoute>
                        <Prospects />
                    </ProtectedRoute>
                }
            />

            {/* Inventory & Purchases Routes */}
            <Route
                path="/inventory"
                element={
                    <ProtectedRoute>
                        <Inventory />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/purchases"
                element={
                    <ProtectedRoute>
                        <Purchases />
                    </ProtectedRoute>
                }
            />

            {/* Quotes Routes */}
            <Route
                path="/quotes"
                element={
                    <ProtectedRoute>
                        <Quotes />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/quotes/new"
                element={
                    <ProtectedRoute>
                        <QuoteBuilder />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/quotes/:id"
                element={
                    <ProtectedRoute>
                        <QuoteBuilder />
                    </ProtectedRoute>
                }
            />

            {/* Requisitions Routes */}
            <Route
                path="/requisitions"
                element={
                    <ProtectedRoute>
                        <Requisitions />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/requisitions/new"
                element={
                    <ProtectedRoute>
                        <RequisitionForm />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/requisitions/:id"
                element={
                    <ProtectedRoute>
                        <RequisitionForm />
                    </ProtectedRoute>
                }
            />

            {/* E-learning Routes */}
            <Route
                path="/elearning"
                element={
                    <ProtectedRoute>
                        <Elearning />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/elearning/course/:id"
                element={
                    <ProtectedRoute>
                        <CourseViewer />
                    </ProtectedRoute>
                }
            />

            {/* Fleet Routes */}
            <Route
                path="/fleet"
                element={
                    <ProtectedRoute>
                        <Fleet />
                    </ProtectedRoute>
                }
            />
            <Route path="/accounts-receivable" element={<ProtectedRoute><AccountsReceivable /></ProtectedRoute>} />
            <Route path="/accounts-payable" element={<ProtectedRoute><AccountsPayable /></ProtectedRoute>} />

            {/* Catch all - redirect to dashboard */}
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}

function App() {
    console.log('App mounting...');
    window.onerror = (msg, url, lineNo, columnNo, error) => {
        console.error('Window Error:', msg, error);
        return false;
    };
    window.onunhandledrejection = (event) => {
        console.error('Unhandled Rejection:', event.reason);
    };

    return (
        <ErrorBoundary>
            <BrowserRouter>
                <AuthProvider>
                    <DataProvider>
                        <AppRoutes />
                    </DataProvider>
                </AuthProvider>
            </BrowserRouter>
        </ErrorBoundary>
    );
}

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null, errorInfo: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true };
    }

    componentDidCatch(error, errorInfo) {
        console.error("Uncaught error:", error, errorInfo);
        this.setState({ error, errorInfo });
    }

    render() {
        if (this.state.hasError) {
            return (
                <div style={{ padding: 40, color: 'white', background: '#991b1b', height: '100vh' }}>
                    <h1>ERROR CRITICO DETECTADO</h1>
                    <p>Por favor envía una captura de esta pantalla al desarrollador.</p>
                    <details style={{ whiteSpace: 'pre-wrap', marginTop: 20, background: 'black', padding: 10 }}>
                        {this.state.error && this.state.error.toString()}
                        <br />
                        {this.state.errorInfo && this.state.errorInfo.componentStack}
                    </details>
                </div>
            );
        }

        return this.props.children;
    }
}

export default App;
