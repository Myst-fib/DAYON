import { Routes, Route, Link } from "react-router-dom";
import EventListPage from "./pages/EventListPage";
import EventDetailsPage from "./pages/EventDetailsPage";
import TicketPage from "./pages/TicketPage";
import FindTicketPage from "./pages/FindTicketPage";
import StaffLoginPage from "./pages/StaffLoginPage";
import StaffEventsPage from "./pages/StaffEventsPage";
import CheckInPage from "./pages/CheckInPage";
import AttendeesPage from "./pages/AttendeesPage";
import RequireStaff from "./components/RequireStaff";
import StaffLayout from "./components/StaffLayout";
import SplitLayout from "./components/SplitLayout";
import EventFormPage from "./pages/EventFormPage";
import StaffDashboardPage from "./pages/StaffDashboardPage";
import AuditLogPage from "./pages/AuditLogPage";

function NotFound() {
  return (
    <SplitLayout panel={null} centered>
      <p className="notice">Page not found. <Link to="/" className="text-link">See upcoming events</Link></p>
    </SplitLayout>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<EventListPage />} />
      <Route path="/events/:id" element={<EventDetailsPage />} />
      <Route path="/ticket/:code" element={<TicketPage />} />
      <Route path="/find-ticket" element={<FindTicketPage />} />

      <Route path="/staff/login" element={<StaffLoginPage />} />
      <Route path="/staff" element={<RequireStaff />}>
        <Route element={<StaffLayout />}>
          <Route index element={<StaffEventsPage />} />
          <Route path="events/:eventId/check-in" element={<CheckInPage />} />
          <Route path="events/:eventId/attendees" element={<AttendeesPage />} />
          <Route path="events/new" element={<EventFormPage />} />
          <Route path="events/:eventId/edit" element={<EventFormPage />} />
          <Route path="dashboard" element={<StaffDashboardPage />} />
          <Route path="audit" element={<AuditLogPage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}