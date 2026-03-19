import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import EventsPage from "./pages/EventsPage";
import TodoPage from "./pages/TodoPage";
import FamousWordsPage from "./pages/FamousWordsPage";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/events" element={<EventsPage />} />
        <Route path="/todos" element={<TodoPage />} />
        <Route path="/famous-words" element={<FamousWordsPage />} />
        <Route path="*" element={<EventsPage />} />
      </Routes>
    </Router>
  );
};

