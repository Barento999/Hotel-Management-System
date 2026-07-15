import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import LoadingPage from '../components/LoadingPage';
import Login from '../pages/Login';
import Dashboard from '../pages/Dashboard';
import Rooms from '../pages/Rooms';
import Guests from '../pages/Guests';
import Bookings from '../pages/Bookings';
import NotFound from '../pages/NotFound';

const ForgotPassword = lazy(() => import('../pages/ForgotPassword'));
const ResetPassword = lazy(() => import('../pages/ResetPassword'));
const RoomDetail = lazy(() => import('../pages/RoomDetail'));
const RoomTypes = lazy(() => import('../pages/RoomTypes'));
const BookingDetail = lazy(() => import('../pages/BookingDetail'));
const GuestDetail = lazy(() => import('../pages/GuestDetail'));
const Payments = lazy(() => import('../pages/Payments'));
const Invoices = lazy(() => import('../pages/Invoices'));
const InvoiceDetail = lazy(() => import('../pages/InvoiceDetail'));
const Housekeeping = lazy(() => import('../pages/Housekeeping'));
const Staff = lazy(() => import('../pages/Staff'));
const Departments = lazy(() => import('../pages/Departments'));
const Restaurant = lazy(() => import('../pages/Restaurant'));
const Inventory = lazy(() => import('../pages/Inventory'));
const Suppliers = lazy(() => import('../pages/Suppliers'));
const Expenses = lazy(() => import('../pages/Expenses'));
const Revenue = lazy(() => import('../pages/Revenue'));
const Reports = lazy(() => import('../pages/Reports'));
const Settings = lazy(() => import('../pages/Settings'));
const AuditLogs = lazy(() => import('../pages/AuditLogs'));

function SuspenseWrapper({ children }) {
  return (
    <Suspense fallback={<LoadingPage />}>
      {children}
    </Suspense>
  );
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <SuspenseWrapper>
            <Login />
          </SuspenseWrapper>
        }
      />
      <Route
        path="/forgot-password"
        element={
          <SuspenseWrapper>
            <ForgotPassword />
          </SuspenseWrapper>
        }
      />
      <Route
        path="/reset-password"
        element={
          <SuspenseWrapper>
            <ResetPassword />
          </SuspenseWrapper>
        }
      />

      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/rooms" element={<Rooms />} />
        <Route
          path="/rooms/:id"
          element={
            <SuspenseWrapper>
              <RoomDetail />
            </SuspenseWrapper>
          }
        />
        <Route
          path="/room-types"
          element={
            <SuspenseWrapper>
              <RoomTypes />
            </SuspenseWrapper>
          }
        />
        <Route path="/bookings" element={<Bookings />} />
        <Route
          path="/bookings/:id"
          element={
            <SuspenseWrapper>
              <BookingDetail />
            </SuspenseWrapper>
          }
        />
        <Route path="/guests" element={<Guests />} />
        <Route
          path="/guests/:id"
          element={
            <SuspenseWrapper>
              <GuestDetail />
            </SuspenseWrapper>
          }
        />
        <Route
          path="/payments"
          element={
            <SuspenseWrapper>
              <Payments />
            </SuspenseWrapper>
          }
        />
        <Route
          path="/invoices"
          element={
            <SuspenseWrapper>
              <Invoices />
            </SuspenseWrapper>
          }
        />
        <Route
          path="/invoices/:id"
          element={
            <SuspenseWrapper>
              <InvoiceDetail />
            </SuspenseWrapper>
          }
        />
        <Route
          path="/housekeeping"
          element={
            <SuspenseWrapper>
              <Housekeeping />
            </SuspenseWrapper>
          }
        />
        <Route
          path="/staff"
          element={
            <SuspenseWrapper>
              <Staff />
            </SuspenseWrapper>
          }
        />
        <Route
          path="/departments"
          element={
            <SuspenseWrapper>
              <Departments />
            </SuspenseWrapper>
          }
        />
        <Route
          path="/restaurant"
          element={
            <SuspenseWrapper>
              <Restaurant />
            </SuspenseWrapper>
          }
        />
        <Route
          path="/inventory"
          element={
            <SuspenseWrapper>
              <Inventory />
            </SuspenseWrapper>
          }
        />
        <Route
          path="/suppliers"
          element={
            <SuspenseWrapper>
              <Suppliers />
            </SuspenseWrapper>
          }
        />
        <Route
          path="/expenses"
          element={
            <SuspenseWrapper>
              <Expenses />
            </SuspenseWrapper>
          }
        />
        <Route
          path="/revenue"
          element={
            <SuspenseWrapper>
              <Revenue />
            </SuspenseWrapper>
          }
        />
        <Route
          path="/reports"
          element={
            <SuspenseWrapper>
              <Reports />
            </SuspenseWrapper>
          }
        />
        <Route
          path="/settings"
          element={
            <SuspenseWrapper>
              <Settings />
            </SuspenseWrapper>
          }
        />
        <Route
          path="/audit-logs"
          element={
            <SuspenseWrapper>
              <AuditLogs />
            </SuspenseWrapper>
          }
        />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
