import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './components/ui/Toast';
import ErrorBoundary from './components/ErrorBoundary';
import Layout from './components/layout/Layout';
import LoadingPage from './components/LoadingPage';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Rooms from './pages/Rooms';
import Guests from './pages/Guests';
import Bookings from './pages/Bookings';
import NotFound from './pages/NotFound';
import { lazy, Suspense } from 'react';

const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const RoomDetail = lazy(() => import('./pages/RoomDetail'));
const RoomTypes = lazy(() => import('./pages/RoomTypes'));
const BookingDetail = lazy(() => import('./pages/BookingDetail'));
const GuestDetail = lazy(() => import('./pages/GuestDetail'));
const Payments = lazy(() => import('./pages/Payments'));
const Invoices = lazy(() => import('./pages/Invoices'));
const InvoiceDetail = lazy(() => import('./pages/InvoiceDetail'));
const Housekeeping = lazy(() => import('./pages/Housekeeping'));
const Staff = lazy(() => import('./pages/Staff'));
const Departments = lazy(() => import('./pages/Departments'));
const Restaurant = lazy(() => import('./pages/Restaurant'));
const Inventory = lazy(() => import('./pages/Inventory'));
const Suppliers = lazy(() => import('./pages/Suppliers'));
const Expenses = lazy(() => import('./pages/Expenses'));
const Revenue = lazy(() => import('./pages/Revenue'));
const Reports = lazy(() => import('./pages/Reports'));
const Settings = lazy(() => import('./pages/Settings'));
const AuditLogs = lazy(() => import('./pages/AuditLogs'));

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <ToastProvider>
            <BrowserRouter>
              <Routes>
                <Route
                  path="/login"
                  element={
                    <Suspense fallback={<LoadingPage />}>
                      <Login />
                    </Suspense>
                  }
                />
                <Route
                  path="/forgot-password"
                  element={
                    <Suspense fallback={<LoadingPage />}>
                      <ForgotPassword />
                    </Suspense>
                  }
                />
                <Route
                  path="/reset-password"
                  element={
                    <Suspense fallback={<LoadingPage />}>
                      <ResetPassword />
                    </Suspense>
                  }
                />

                <Route element={<Layout />}>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/rooms" element={<Rooms />} />
                  <Route
                    path="/rooms/:id"
                    element={
                      <Suspense fallback={<LoadingPage />}>
                        <RoomDetail />
                      </Suspense>
                    }
                  />
                  <Route
                    path="/room-types"
                    element={
                      <Suspense fallback={<LoadingPage />}>
                        <RoomTypes />
                      </Suspense>
                    }
                  />
                  <Route path="/bookings" element={<Bookings />} />
                  <Route
                    path="/bookings/:id"
                    element={
                      <Suspense fallback={<LoadingPage />}>
                        <BookingDetail />
                      </Suspense>
                    }
                  />
                  <Route path="/guests" element={<Guests />} />
                  <Route
                    path="/guests/:id"
                    element={
                      <Suspense fallback={<LoadingPage />}>
                        <GuestDetail />
                      </Suspense>
                    }
                  />
                  <Route
                    path="/payments"
                    element={
                      <Suspense fallback={<LoadingPage />}>
                        <Payments />
                      </Suspense>
                    }
                  />
                  <Route
                    path="/invoices"
                    element={
                      <Suspense fallback={<LoadingPage />}>
                        <Invoices />
                      </Suspense>
                    }
                  />
                  <Route
                    path="/invoices/:id"
                    element={
                      <Suspense fallback={<LoadingPage />}>
                        <InvoiceDetail />
                      </Suspense>
                    }
                  />
                  <Route
                    path="/housekeeping"
                    element={
                      <Suspense fallback={<LoadingPage />}>
                        <Housekeeping />
                      </Suspense>
                    }
                  />
                  <Route
                    path="/staff"
                    element={
                      <Suspense fallback={<LoadingPage />}>
                        <Staff />
                      </Suspense>
                    }
                  />
                  <Route
                    path="/departments"
                    element={
                      <Suspense fallback={<LoadingPage />}>
                        <Departments />
                      </Suspense>
                    }
                  />
                  <Route
                    path="/restaurant"
                    element={
                      <Suspense fallback={<LoadingPage />}>
                        <Restaurant />
                      </Suspense>
                    }
                  />
                  <Route
                    path="/inventory"
                    element={
                      <Suspense fallback={<LoadingPage />}>
                        <Inventory />
                      </Suspense>
                    }
                  />
                  <Route
                    path="/suppliers"
                    element={
                      <Suspense fallback={<LoadingPage />}>
                        <Suppliers />
                      </Suspense>
                    }
                  />
                  <Route
                    path="/expenses"
                    element={
                      <Suspense fallback={<LoadingPage />}>
                        <Expenses />
                      </Suspense>
                    }
                  />
                  <Route
                    path="/revenue"
                    element={
                      <Suspense fallback={<LoadingPage />}>
                        <Revenue />
                      </Suspense>
                    }
                  />
                  <Route
                    path="/reports"
                    element={
                      <Suspense fallback={<LoadingPage />}>
                        <Reports />
                      </Suspense>
                    }
                  />
                  <Route
                    path="/settings"
                    element={
                      <Suspense fallback={<LoadingPage />}>
                        <Settings />
                      </Suspense>
                    }
                  />
                  <Route
                    path="/audit-logs"
                    element={
                      <Suspense fallback={<LoadingPage />}>
                        <AuditLogs />
                      </Suspense>
                    }
                  />
                </Route>

                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
          </ToastProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
