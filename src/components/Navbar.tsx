import { NavLink, Outlet } from "react-router-dom";

function Navbar() {
  return (
    <>
      <div className="nav-bar">
        <h3>ANEO CRUD</h3> |
        <ul className="nav-bar-links">
          <li>
            <NavLink
              to="/dashboard"
              style={({ isActive }) =>
                isActive ? { color: "orange" } : { color: "aqua" }
              }
            >
              Dashboard
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/todo"
              style={({ isActive }) =>
                isActive ? { color: "orange" } : { color: "aqua" }
              }
            >
              Todo App
            </NavLink>
          </li>
        </ul>
      </div>

      <Outlet />
    </>
  );
}

export default Navbar;
