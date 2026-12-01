import { Navigate, Route, Routes, useParams } from "react-router-dom";
import SiteLayout from "./components/layout/SiteLayout.jsx";
import About from "./pages/About.jsx";
import Journal from "./pages/journal/Journal.jsx";
import JournalPost from "./pages/journal/JournalPost.jsx";
import Album from "./pages/album/Album.jsx";
import Home from "./pages/Home.jsx";

function LegacyJournalRedirect() {
  const { slug } = useParams();
  return <Navigate to={slug ? `/journal/${slug}` : "/journal"} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route index element={<Home />} />
        <Route path="/journal" element={<Journal />} />
        <Route path="/journal/:slug" element={<JournalPost />} />
        <Route path="/blog" element={<LegacyJournalRedirect />} />
        <Route path="/blog/:slug" element={<LegacyJournalRedirect />} />
        <Route path="/album" element={<Album />} />
        <Route path="/about" element={<About />} />
        <Route path="/*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
