import { Routes, Route } from "react-router-dom";
import EventListPage from "./pages/EventListPage";
import EventDetailsPage from "./pages/EventDetailsPage";
import TicketPage from "./pages/TicketPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<EventListPage />} />
      <Route path="/events/:id" element={<EventDetailsPage />} />
      <Route path="/ticket/:code" element={<TicketPage />} />
      <Route path="*" element={<p>Page not found</p>} />
    </Routes>
  );
}