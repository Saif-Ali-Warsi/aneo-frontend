import { NavLink, Outlet } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
  return (
    <div className="app-shell">
      <header className="nav-bar">
        <div className="nav-greeting">
          <span className="nav-title">Hi Saif..</span>
          <span className="nav-wave" aria-hidden="true">
            👋
          </span>
        </div>

        <nav aria-label="Primary">
          <ul className="nav-bar-links">
            <li>
              <NavLink
                to="/dashboard"
                className={({ isActive }) =>
                  isActive ? "nav-link is-active" : "nav-link"
                }
              >
                Dashboard
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/todo"
                className={({ isActive }) =>
                  isActive ? "nav-link is-active" : "nav-link"
                }
              >
                My Todos
              </NavLink>
            </li>
          </ul>
        </nav>
      </header>

      <div className="app-content">
        <Outlet />
      </div>
    </div>
  );
}

export default Navbar;
