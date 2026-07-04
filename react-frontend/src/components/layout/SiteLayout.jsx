import { Outlet } from "react-router-dom";
import CalendarWidget from "../widgets/CalendarWidget.jsx";
import JournalCard from "../widgets/JournalCard.jsx";
import TodoCard from "../widgets/TodoCard.jsx";
import Navbar from "./Navbar.jsx";
import Panel from "./Panel.jsx";
import "../../styles/layout.css";

export default function SiteLayout() {
  return (
    <div className="background">
      <div className="site-shell">
        <header className="site-header">
          <Navbar />
        </header>

        <Panel landmark="aside" variant="left">
          <CalendarWidget />
        </Panel>

        <Panel landmark="main" variant="main">
          <Outlet />
        </Panel>

        <Panel landmark="aside" variant="right">
          <JournalCard author="Choco" time="999 years ago" text="Ai wa ne" />
          <TodoCard
            items={[
              "Build cool site",
              "Play tasty lick",
              "Sacrifice my Queen",
            ]}
          />
        </Panel>
      </div>
    </div>
  );
}
