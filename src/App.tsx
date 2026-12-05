import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Layout } from "./components/layout/Layout";
import { LanguageProvider } from "./i18n/LanguageProvider";
import { Home } from "./pages/Home";
import { DoctorsPage } from "./pages/DoctorsPage";
import { ServicesPage } from "./pages/ServicesPage";
import { AppointmentsPage } from "./pages/AppointmentsPage";
import { ConfirmationPage } from "./pages/ConfirmationPage";
import { ContactPage } from "./pages/ContactPage";
import { NotFound } from "./pages/NotFound";
import { AdminDashboard } from "./pages/admin/Dashboard";
import { AdminAppointments } from "./pages/admin/Appointments";
import { AdminDoctors } from "./pages/admin/Doctors";
import { AdminServices } from "./pages/admin/Services";
import { AdminSettings } from "./pages/admin/Settings";
import { AdminFAQs } from "./pages/admin/FAQs";
import { AdminNotifications } from "./pages/admin/Notifications";
import { AdminOverview } from "./pages/admin/Overview";

export default function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="doctors" element={<DoctorsPage />} />
            <Route path="services" element={<ServicesPage />} />
            <Route path="appointments" element={<AppointmentsPage />} />
            <Route
              path="appointments/confirmed/:reference"
              element={<ConfirmationPage />}
            />
            <Route path="contact" element={<ContactPage />} />
            <Route path="*" element={<NotFound />} />
          </Route>

          {/* Admin routes - protected, loopback-only at server level */}
          <Route path="/admin">
            <Route index element={<AdminDashboard />} />
            <Route path="overview" element={<AdminOverview />} />
            <Route path="appointments" element={<AdminAppointments />} />
            <Route path="doctors" element={<AdminDoctors />} />
            <Route path="services" element={<AdminServices />} />
            <Route path="settings" element={<AdminSettings />} />
            <Route path="faqs" element={<AdminFAQs />} />
            <Route path="notifications" element={<AdminNotifications />} />
            <Route path="*" element={<NotFound />} />
          </Route>

          {/* Public fallback */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </LanguageProvider>
    </BrowserRouter>
  );
}
