import { ContentContext } from "../../lib/posts.js";
import { useEffect, useState } from "react";
import JournalArchive from "../../pages/journal/JournalArchive.jsx";
import { Outlet, useLocation } from "react-router-dom";
import CalendarWidget from "../widgets/CalendarWidget.jsx";
import JournalCard from "../widgets/JournalCard.jsx";
import TodoCard from "../widgets/TodoCard.jsx";
import Navbar from "./Navbar.jsx";
import Panel from "./Panel.jsx";
import "../../styles/layout.css";

export default function SiteLayout() {
  const location = useLocation();
  const [state, setState] = useState({
    posts: [],
    content: null,
    loading: true,
    error: "",
  });
  useEffect(() => {
    const controller = new AbortController();
    fetch(
      `${(import.meta.env.VITE_API_URL || "").replace(/\/$/, "")}/api/v1/content`,
      { signal: controller.signal, cache: "no-store" },
    )
      .then((response) => {
        if (!response.ok) throw new Error();
        return response.json();
      })
      .then((content) =>
        setState({
          content,
          posts: content.journal,
          loading: false,
          error: "",
        }),
      )
      .catch((error) => {
        if (error.name !== "AbortError")
          setState({
            content: null,
            posts: [],
            loading: false,
            error:
              "The site content is temporarily unavailable. Please refresh to try again.",
          });
      });
    return () => controller.abort();
  }, [location.pathname]);
  const { hash, pathname } = useLocation();
  useEffect(() => {
    if (hash === "#journal-archive-title") {
      document.getElementById("journal-archive-title")?.scrollIntoView();
    }
  }, [hash, pathname]);

  return (
    <ContentContext.Provider value={state}>
      <div className="background">
        <div className="site-shell">
          <header className="site-header">
            <div className="site-masthead">
              <span className="site-description">
                a personal journal, words, pictures & random things
              </span>
            </div>
            <Navbar />
          </header>

          <Panel landmark="aside" variant="left">
            <CalendarWidget />
            <JournalArchive />
          </Panel>

          <Panel landmark="main" variant="main">
            <Outlet />
          </Panel>

          <Panel landmark="aside" variant="right">
            {state.content && (
              <>
                <JournalCard {...state.content.note} />
                <TodoCard items={state.content.todos} />
              </>
            )}
            {state.error && <p role="status">Sidebar unavailable.</p>}
          </Panel>
        </div>
      </div>
    </ContentContext.Provider>
  );
}
