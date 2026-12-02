import { Routes, Route, Link } from "react-router-dom";
import EventListPage from "./pages/EventListPage";
import EventDetailsPage from "./pages/EventDetailsPage";
import TicketPage from "./pages/TicketPage";
import FindTicketPage from "./pages/FindTicketPage";
import SplitLayout from "./components/SplitLayout";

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
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}