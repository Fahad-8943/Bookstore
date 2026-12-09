import {
  faFacebook,
  faInstagram,
  faTwitter,
} from "@fortawesome/free-brands-svg-icons";
import { faRightFromBracket } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Link, useNavigate } from "react-router-dom";
import "../admin.css";

function AdminHeader() {
  const navigate = useNavigate();

  const logout = () => {
    sessionStorage.removeItem("user");
    sessionStorage.removeItem("token");
    window.dispatchEvent(new Event("auth-change"));
    navigate("/login");
  };

  return (
    <header className="admin-header">
      <div className="folio-container admin-header__bar">
        <Link to="/admin-dashboard" className="folio-wordmark" aria-label="FOLIO admin — home">
          FOLIO
          <span className="admin-header__eyebrow">Admin</span>
        </Link>

        <div className="admin-header__actions">
          <div className="admin-header__socials" aria-hidden="true">
            <FontAwesomeIcon icon={faInstagram} />
            <FontAwesomeIcon icon={faTwitter} />
            <FontAwesomeIcon icon={faFacebook} />
          </div>

          <button
            type="button"
            onClick={logout}
            aria-label="Log out of the admin account"
            className="admin-header__logout"
          >
            <FontAwesomeIcon icon={faRightFromBracket} aria-hidden="true" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}

export default AdminHeader;