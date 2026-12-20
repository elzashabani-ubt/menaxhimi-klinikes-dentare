import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import Layout from './components/Layout.jsx';
import PublicLayout from './components/PublicLayout.jsx';

import Home from './pages/public/Home.jsx';
import PublicServices from './pages/public/Services.jsx';
import About from './pages/public/About.jsx';
import Contact from './pages/public/Contact.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import PatientHome from './pages/PatientHome.jsx';

import Dashboard from './pages/Dashboard.jsx';
import Patients from './pages/Patients.jsx';
import Appointments from './pages/Appointments.jsx';
import AppointmentDetail from './pages/AppointmentDetail.jsx';
import Users from './pages/Users.jsx';
import ServicesAdmin from './pages/admin/ServicesAdmin.jsx';
import InventoryAdmin from './pages/admin/InventoryAdmin.jsx';
import ReviewsAdmin from './pages/admin/ReviewsAdmin.jsx';
import MessagesAdmin from './pages/admin/MessagesAdmin.jsx';
import SettingsAdmin from './pages/admin/SettingsAdmin.jsx';
import EquipmentAdmin from './pages/admin/EquipmentAdmin.jsx';
import FaqAdmin from './pages/admin/FaqAdmin.jsx';
import Reports from './pages/admin/Reports.jsx';
import Invoices from './pages/Invoices.jsx';
import Profile from './pages/Profile.jsx';
import Prescriptions from './pages/Prescriptions.jsx';
import ReceptionHome from './pages/ReceptionHome.jsx';
import DentistHome from './pages/DentistHome.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import ScrollMemory from './components/ScrollMemory.jsx';

const STAFF = ['admin', 'dentist', 'receptionist'];

function Protected({ children }) {
  const { user } = useAuth();
  const location = useLocation();
  return user ? children : <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
}

function Roles({ allow, children }) {
  const { user } = useAuth();
  return allow.includes(user.role) ? children : <Navigate to="/app" replace />;
}

function AppHome() {
  const { user } = useAuth();
  if (user.role === 'patient') return <PatientHome />;
  if (user.role === 'receptionist') return <ReceptionHome />;
  if (user.role === 'dentist') return <DentistHome />;
  return <Dashboard />;
}

export default function App() {
  return (
    <>
      <ScrollMemory />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/services" element={<PublicServices />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
        </Route>

        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        <Route path="/app" element={<Protected><Layout /></Protected>}>
          <Route index element={<AppHome />} />
          <Route path="appointments" element={<Appointments />} />
          <Route path="appointments/:id" element={<AppointmentDetail />} />
          <Route path="invoices" element={<Roles allow={['admin', 'receptionist', 'patient']}><Invoices /></Roles>} />
          <Route path="reports" element={<Roles allow={['admin']}><Reports /></Roles>} />
          <Route path="profile" element={<Profile />} />
          <Route path="patients" element={<Roles allow={STAFF}><Patients /></Roles>} />
          <Route path="users" element={<Roles allow={['admin']}><Users /></Roles>} />
          <Route path="services" element={<Roles allow={['admin', 'receptionist']}><ServicesAdmin /></Roles>} />
          <Route path="inventory" element={<Roles allow={['admin', 'receptionist']}><InventoryAdmin /></Roles>} />
          <Route path="reviews" element={<Roles allow={['admin']}><ReviewsAdmin /></Roles>} />
          <Route path="messages" element={<Roles allow={['admin']}><MessagesAdmin /></Roles>} />
          <Route path="settings" element={<Roles allow={['admin']}><SettingsAdmin /></Roles>} />
          <Route path="equipment" element={<Roles allow={['admin']}><EquipmentAdmin /></Roles>} />
          <Route path="faq" element={<Roles allow={['admin']}><FaqAdmin /></Roles>} />
          <Route path="prescriptions" element={<Roles allow={['admin', 'dentist', 'patient']}><Prescriptions /></Roles>} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}