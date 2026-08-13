import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ToastProvider } from "./components/ui/Toast";
import ErrorBoundary from "./components/ErrorBoundary";
import Layout from "./components/layout/Layout";
import LoadingPage from "./components/LoadingPage";
import ProtectedRoute from "./components/ProtectedRoute";
import { ROLE_HOME } from "./constants";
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
const Maintenance = lazy(() => import("./pages/services/Maintenance"));
const Staff = lazy(() => import("./pages/staff/Staff"));
const Departments = lazy(() => import("./pages/staff/Departments"));
const Attendance = lazy(() => import("./pages/staff/Attendance"));
const Payroll = lazy(() => import("./pages/staff/Payroll"));
const Restaurant = lazy(() => import("./pages/restaurant/Restaurant"));
const Inventory = lazy(() => import("./pages/inventory/Inventory"));
const Suppliers = lazy(() => import("./pages/services/Suppliers"));
const Purchases = lazy(() => import("./pages/services/Purchases"));
const Expenses = lazy(() => import("./pages/finance/Expenses"));
const Revenue = lazy(() => import("./pages/finance/Revenue"));
const Reports = lazy(() => import("./pages/reports/Reports"));
const Settings = lazy(() => import("./pages/settings/Settings"));
const AuditLogs = lazy(() => import("./pages/settings/AuditLogs"));
const CustomerPortal = lazy(() => import("./pages/portal/CustomerPortal"));

const SUSPENSE = (element) => <Suspense fallback={<LoadingPage />}>{element}</Suspense>;

const GUARD = (roles, element) => <ProtectedRoute allowedRoles={roles}>{element}</ProtectedRoute>;

function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) {
    return null;
  }
  const target = user ? ROLE_HOME[user.role] || "/dashboard" : "/login";
  return <Navigate to={target} replace />;
}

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
                  element={SUSPENSE(<Login />)}
                />
                <Route
                  path="/forgot-password"
                  element={SUSPENSE(<ForgotPassword />)}
                />
                <Route
                  path="/reset-password"
                  element={SUSPENSE(<ResetPassword />)}
                />

                <Route element={<Layout />}>
                  <Route index element={<HomeRedirect />} />
                  <Route path="/dashboard" element={GUARD(["SUPER_ADMIN", "HOTEL_MANAGER", "RECEPTIONIST", "ACCOUNTANT"], <Dashboard />)} />
                  <Route path="/rooms" element={GUARD(["SUPER_ADMIN", "HOTEL_MANAGER", "RECEPTIONIST"], <Rooms />)} />
                  <Route path="/rooms/:id" element={GUARD(["SUPER_ADMIN", "HOTEL_MANAGER", "RECEPTIONIST"], SUSPENSE(<RoomDetail />))} />
                  <Route path="/room-types" element={GUARD(["SUPER_ADMIN", "HOTEL_MANAGER"], SUSPENSE(<RoomTypes />))} />
                  <Route path="/bookings" element={GUARD(["SUPER_ADMIN", "HOTEL_MANAGER", "RECEPTIONIST"], <Bookings />)} />
                  <Route path="/bookings/:id" element={GUARD(["SUPER_ADMIN", "HOTEL_MANAGER", "RECEPTIONIST"], SUSPENSE(<BookingDetail />))} />
                  <Route path="/guests" element={GUARD(["SUPER_ADMIN", "HOTEL_MANAGER", "RECEPTIONIST"], <Guests />)} />
                  <Route path="/guests/:id" element={GUARD(["SUPER_ADMIN", "HOTEL_MANAGER", "RECEPTIONIST"], SUSPENSE(<GuestDetail />))} />
                  <Route path="/payments" element={GUARD(["SUPER_ADMIN", "HOTEL_MANAGER", "ACCOUNTANT", "RECEPTIONIST", "CASHIER"], SUSPENSE(<Payments />))} />
                  <Route path="/invoices" element={GUARD(["SUPER_ADMIN", "HOTEL_MANAGER", "RECEPTIONIST", "CASHIER", "ACCOUNTANT"], SUSPENSE(<Invoices />))} />
                  <Route path="/invoices/:id" element={GUARD(["SUPER_ADMIN", "HOTEL_MANAGER", "RECEPTIONIST", "CASHIER", "ACCOUNTANT"], SUSPENSE(<InvoiceDetail />))} />
                  <Route path="/housekeeping" element={GUARD(["SUPER_ADMIN", "HOTEL_MANAGER", "HOUSEKEEPING"], SUSPENSE(<Housekeeping />))} />
                  <Route path="/maintenance" element={GUARD(["SUPER_ADMIN", "HOTEL_MANAGER", "HOUSEKEEPING"], SUSPENSE(<Maintenance />))} />
                  <Route path="/staff" element={GUARD(["SUPER_ADMIN", "HOTEL_MANAGER"], SUSPENSE(<Staff />))} />
                  <Route path="/departments" element={GUARD(["SUPER_ADMIN", "HOTEL_MANAGER"], SUSPENSE(<Departments />))} />
                  <Route path="/attendance" element={GUARD(["SUPER_ADMIN", "HOTEL_MANAGER"], SUSPENSE(<Attendance />))} />
                  <Route path="/payroll" element={GUARD(["SUPER_ADMIN", "HOTEL_MANAGER", "ACCOUNTANT"], SUSPENSE(<Payroll />))} />
                  <Route path="/restaurant" element={GUARD(["SUPER_ADMIN", "HOTEL_MANAGER", "RESTAURANT_MANAGER", "CHEF", "WAITER"], SUSPENSE(<Restaurant />))} />
                  <Route path="/inventory" element={GUARD(["SUPER_ADMIN", "HOTEL_MANAGER", "RESTAURANT_MANAGER"], SUSPENSE(<Inventory />))} />
                  <Route path="/suppliers" element={GUARD(["SUPER_ADMIN", "HOTEL_MANAGER", "ACCOUNTANT"], SUSPENSE(<Suppliers />))} />
                  <Route path="/purchases" element={GUARD(["SUPER_ADMIN", "HOTEL_MANAGER", "ACCOUNTANT"], SUSPENSE(<Purchases />))} />
                  <Route path="/expenses" element={GUARD(["SUPER_ADMIN", "HOTEL_MANAGER", "ACCOUNTANT"], SUSPENSE(<Expenses />))} />
                  <Route path="/revenue" element={GUARD(["SUPER_ADMIN", "HOTEL_MANAGER", "ACCOUNTANT"], SUSPENSE(<Revenue />))} />
                  <Route path="/reports" element={GUARD(["SUPER_ADMIN", "HOTEL_MANAGER", "ACCOUNTANT"], SUSPENSE(<Reports />))} />
                  <Route path="/settings" element={GUARD(["SUPER_ADMIN", "HOTEL_MANAGER"], SUSPENSE(<Settings />))} />
                  <Route path="/audit-logs" element={GUARD(["SUPER_ADMIN"], SUSPENSE(<AuditLogs />))} />
                  <Route path="/my-account" element={GUARD(["CUSTOMER"], SUSPENSE(<CustomerPortal />))} />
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
