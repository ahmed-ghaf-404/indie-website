import { NavLink } from "react-router-dom";
import "../../styles/navbar.css";

const links = [
  { to: "/", label: "Home", end: true },
  { to: "/journal", label: "Journal" },
  { to: "/album", label: "Album" },
  { to: "/about", label: "About" },
];

export default function Navbar() {
  return (
    <nav className="nav" aria-label="Primary navigation">
      <ul>
        {links.map(({ to, label, end }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) => (isActive ? "active" : undefined)}
            >
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
