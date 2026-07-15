import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import { AuthProvider } from "./context/AuthContext";
import { ToastProvider } from "./components/ui/Toast";
import ErrorBoundary from "./components/ErrorBoundary";
import Layout from "./components/layout/Layout";
import LoadingPage from "./components/LoadingPage";
import Login from "./pages/auth/Login";
import Dashboard from "./pages/dashboard/Dashboard";
import Rooms from "./pages/rooms/Rooms";
import Guests from "./pages/guests/Guests";
import Bookings from "./pages/bookings/Bookings";
import NotFound from "./pages/NotFound";
import { lazy, Suspense } from "react";

const ForgotPassword = lazy(() => import("./pages/auth/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/auth/ResetPassword"));
const RoomDetail = lazy(() => import("./pages/rooms/RoomDetail"));
const RoomTypes = lazy(() => import("./pages/rooms/RoomTypes"));
const BookingDetail = lazy(() => import("./pages/bookings/BookingDetail"));
const GuestDetail = lazy(() => import("./pages/guests/GuestDetail"));
const Payments = lazy(() => import("./pages/billing/Payments"));
const Invoices = lazy(() => import("./pages/billing/Invoices"));
const InvoiceDetail = lazy(() => import("./pages/billing/InvoiceDetail"));
const Housekeeping = lazy(() => import("./pages/housekeeping/Housekeeping"));
const Staff = lazy(() => import("./pages/staff/Staff"));
const Departments = lazy(() => import("./pages/staff/Departments"));
const Restaurant = lazy(() => import("./pages/restaurant/Restaurant"));
const Inventory = lazy(() => import("./pages/inventory/Inventory"));
const Suppliers = lazy(() => import("./pages/services/Suppliers"));
const Expenses = lazy(() => import("./pages/finance/Expenses"));
const Revenue = lazy(() => import("./pages/finance/Revenue"));
const Reports = lazy(() => import("./pages/reports/Reports"));
const Settings = lazy(() => import("./pages/settings/Settings"));
const AuditLogs = lazy(() => import("./pages/settings/AuditLogs"));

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
                  <Route index element={<Navigate to="/dashboard" replace />} />
                  <Route path="/dashboard" element={<Dashboard />} />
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
