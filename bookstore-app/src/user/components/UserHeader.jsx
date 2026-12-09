import {
  faFacebook,
  faInstagram,
  faTwitter,
} from "@fortawesome/free-brands-svg-icons";
import { faUser } from "@fortawesome/free-regular-svg-icons";
import {
  faBars,
  faChevronDown,
  faRightFromBracket,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axiosInstance from "../../api/axiosInstance";

function UserHeader() {
  const navigate = useNavigate();
  const [listStatus, setListStatus] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [token, setToken] = useState("");
  const [userDp, setUserDp] = useState("");
  const [userId, setUserId] = useState("");

  useEffect(() => {
    const syncAuthState = () => {
      const userToken = sessionStorage.getItem("token") || "";
      const storedUser = sessionStorage.getItem("user");
      let user = null;

      if (storedUser) {
        try {
          user = JSON.parse(storedUser);
        } catch {
          sessionStorage.removeItem("user");
        }
      }

      setToken(userToken);
      setUserDp(user?.picture || "");
      setUserId(user?._id);
    };

    syncAuthState();
    window.addEventListener("auth-change", syncAuthState);
    window.addEventListener("storage", syncAuthState);

    return () => {
      window.removeEventListener("auth-change", syncAuthState);
      window.removeEventListener("storage", syncAuthState);
    };
  }, []);

  const URL = axiosInstance.defaults.baseURL;
  const profileImage = userDp
    ? userDp.startsWith("http")
      ? userDp
      : `${URL}/uploads/${userDp.replace(/^\/+/, "").replace(/^uploads\//, "")}`
    : "";

  const loginLink = (
    <Link to="/login" className="btn btn-outline btn-sm">
      <FontAwesomeIcon icon={faUser} aria-hidden="true" />
      Login
    </Link>
  );

  const handleLogout = () => {
    sessionStorage.removeItem("user");
    sessionStorage.removeItem("token");
    setProfileMenuOpen(false);
    window.dispatchEvent(new Event("auth-change"));
    navigate("/");
  };

  const accountControl = token ? (
    <div className="relative">
      <button
        type="button"
        onClick={() => setProfileMenuOpen((open) => !open)}
        aria-expanded={profileMenuOpen}
        aria-haspopup="menu"
        aria-label="Open profile menu"
        className="flex items-center gap-2 rounded-full p-1 pr-2 transition-colors hover:bg-ink-06"
      >
        {profileImage ? (
          <img
            src={profileImage}
            alt="Your profile"
            className="h-9 w-9 rounded-full border border-ink-15 object-cover"
          />
        ) : (
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-ink-15 bg-ink-06 text-ink-70">
            <FontAwesomeIcon icon={faUser} aria-hidden="true" />
          </span>
        )}
        <FontAwesomeIcon
          icon={faChevronDown}
          aria-hidden="true"
          className="text-[0.625rem] text-ink-50"
        />
      </button>

      {profileMenuOpen && (
        <div
          role="menu"
          className="folio-popover absolute right-0 top-full z-30 mt-3 w-52 overflow-hidden p-2 text-ink"
        >
          <Link
            to={`/profile/${userId}`}
            role="menuitem"
            onClick={() => setProfileMenuOpen(false)}
            className="flex items-center rounded-xs px-3 py-2.5 text-sm font-medium transition-colors hover:bg-ink-06 focus:bg-ink-06 focus:outline-none"
          >
            <FontAwesomeIcon
              icon={faUser}
              aria-hidden="true"
              className="mr-3 w-4 text-ink-50"
            />
            Profile
          </Link>
          <div className="my-1 h-px bg-ink-06" />
          <button
            type="button"
            role="menuitem"
            onClick={handleLogout}
            className="flex w-full items-center rounded-xs px-3 py-2.5 text-left text-sm font-medium text-brick transition-colors hover:bg-brick/10 focus:bg-brick/10 focus:outline-none"
          >
            <FontAwesomeIcon
              icon={faRightFromBracket}
              aria-hidden="true"
              className="mr-3 w-4"
            />
            Logout
          </button>
        </div>
      )}
    </div>
  ) : (
    loginLink
  );

  return (
    <header className="folio-header">
      <div className="folio-container folio-header__bar">
        <Link to="/" className="folio-wordmark" aria-label="FOLIO — home">
          FOLIO
        </Link>

        <nav className="folio-nav" aria-label="Primary">
          <Link to="/" className="folio-nav__link">
            Home
          </Link>
          <Link to="/all-books" className="folio-nav__link">
            Books
          </Link>
          <Link to="/contact" className="folio-nav__link">
            Contact
          </Link>
        </nav>

        <div className="folio-header__actions">
          <div className="folio-socials" aria-hidden="true">
            <FontAwesomeIcon icon={faInstagram} />
            <FontAwesomeIcon icon={faTwitter} />
            <FontAwesomeIcon icon={faFacebook} />
          </div>

          {accountControl}

          <button
            type="button"
            onClick={() => setListStatus((open) => !open)}
            aria-expanded={listStatus}
            aria-controls="folio-mobile-nav"
            aria-label={
              listStatus ? "Close navigation menu" : "Open navigation menu"
            }
            className="folio-menu-toggle"
          >
            <FontAwesomeIcon
              icon={listStatus ? faXmark : faBars}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {listStatus && (
        <nav
          id="folio-mobile-nav"
          className="folio-mobile-nav"
          aria-label="Mobile navigation"
        >
          <Link
            to="/"
            className="folio-mobile-nav__link"
            onClick={() => setListStatus(false)}
          >
            Home
          </Link>
          <Link
            to="/all-books"
            className="folio-mobile-nav__link"
            onClick={() => setListStatus(false)}
          >
            Books
          </Link>
          <Link
            to="/contact"
            className="folio-mobile-nav__link"
            onClick={() => setListStatus(false)}
          >
            Contact
          </Link>
        </nav>
      )}
    </header>
  );
}

export default UserHeader;
