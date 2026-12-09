import {
  faBook,
  faGear,
  faHome,
  faUser,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import axiosInstance from "../../api/axiosInstance";
import "../admin.css";

const NAV_ITEMS = [
  { to: "/admin-dashboard", label: "Home", icon: faHome },
  { to: "/admin-resource", label: "All Books", icon: faBook },
  { to: "/admin-settings", label: "Settings", icon: faGear },
];

function Sidebar() {
  const location = useLocation();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const syncUser = () => {
      try {
        setUser(JSON.parse(sessionStorage.getItem("user") || "null"));
      } catch {
        setUser(null);
      }
    };
    syncUser();
    window.addEventListener("auth-change", syncUser);
    return () => window.removeEventListener("auth-change", syncUser);
  }, []);

  // Absolute URLs stay untouched. Relative filenames resolve against the API
  // base URL + /uploads/. The trailing slash of the base URL and any leading
  // slashes or "uploads/" prefix in the filename are normalized so the segment
  // is never doubled.
  const resolveProfileImage = (picture) => {
    if (!picture) return "";
    if (picture.startsWith("http")) return picture;

    const baseUrl = (axiosInstance.defaults.baseURL || "").replace(/\/+$/, "");
    const filename = picture
      .replace(/^\/+/, "")
      .replace(/^uploads\//i, "");
    if (!baseUrl || !filename) return "";
    return `${baseUrl}/uploads/${filename}`;
  };

  const profileImage = resolveProfileImage(user?.picture);

  return (
    <aside className="admin-sidebar" aria-label="Admin navigation">
      <div className="admin-sidebar__identity">
        <div className="admin-sidebar__avatar">
          {profileImage ? (
            <img
              src={profileImage}
              alt={user?.username || "Admin"}
              className="admin-sidebar__avatar-img"
            />
          ) : (
            <FontAwesomeIcon icon={faUser} aria-hidden="true" />
          )}
        </div>
        <h3 className="admin-sidebar__name">
          {user?.username || "FOLIO Admin"}
        </h3>
      </div>

      <nav className="admin-sidebar__nav" aria-label="Admin sections">
        {NAV_ITEMS.map((item) => {
          const isActive = location.pathname === item.to;
          return (
            <Link
              key={item.to}
              to={item.to}
              aria-current={isActive ? "page" : undefined}
              className={`admin-sidebar__link${isActive ? " is-active" : ""}`}
            >
              <FontAwesomeIcon icon={item.icon} aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

export default Sidebar;