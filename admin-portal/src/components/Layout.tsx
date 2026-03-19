import React from "react";
import { Link } from "react-router-dom";

type Props = {
  children: React.ReactNode;
};

export const Layout: React.FC<Props> = ({ children }) => {
  return (
    <div style={{ fontFamily: "Courier New, monospace", padding: 20 }}>
      <header style={{ marginBottom: 20 }}>
        <nav>
          <Link to="/events">Events</Link> |{" "}
          <Link to="/todos">Todo List</Link> |{" "}
          <Link to="/famous-words">Famous Last Words</Link>
        </nav>
      </header>
      <main>{children}</main>
    </div>
  );
};

export default Layout;
