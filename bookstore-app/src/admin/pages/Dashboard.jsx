import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRightLong } from "@fortawesome/free-solid-svg-icons";
import AdminHeader from "../components/AdminHeader";
import Sidebar from "../components/Sidebar";
import "./Dashboard.css";

function Dashboard() {
  return (
    <div className="admin-dashboard">
      <div className="admin-dashboard__header">
        <AdminHeader />
      </div>

      <div className="admin-dashboard__body">
        <aside className="admin-dashboard__aside">
          <Sidebar />
        </aside>

        <main className="admin-dashboard__main">
          <div className="admin-dashboard__inner">
            <header className="dashboard-head">
              <p className="eyebrow">Admin workspace</p>
              <h1 className="folio-h2 dashboard-head__title">Dashboard</h1>
              <p className="dashboard-head__dek">
                Manage your bookstore resources and administrative workspace.
              </p>
            </header>

            <section
              className="dashboard-destinations"
              aria-label="Admin destinations"
            >
              <Link
                to="/admin-resource"
                className="dashboard-card dashboard-card--primary"
              >
                <span className="dashboard-card__top">
                  <span className="dashboard-card__index" aria-hidden="true">
                    01
                  </span>
                  <span className="dashboard-card__eyebrow">Resources</span>
                </span>

                <span className="dashboard-card__body">
                  <span className="dashboard-card__title">
                    Manage resources
                  </span>
                  <span className="dashboard-card__text">
                    Review book listings, approve submissions, and view
                    registered users.
                  </span>
                </span>

                <span className="dashboard-card__action">
                  Open resources
                  <FontAwesomeIcon icon={faArrowRightLong} aria-hidden="true" />
                </span>
              </Link>

              <Link
                to="/admin-settings"
                className="dashboard-card dashboard-card--secondary"
              >
                <span className="dashboard-card__top">
                  <span className="dashboard-card__index" aria-hidden="true">
                    02
                  </span>
                  <span className="dashboard-card__eyebrow">Workspace</span>
                </span>

                <span className="dashboard-card__body">
                  <span className="dashboard-card__title">Settings</span>
                  <span className="dashboard-card__text">
                    Administrative settings are not available yet.
                  </span>
                </span>

                <span className="dashboard-card__action">
                  Open settings
                  <FontAwesomeIcon icon={faArrowRightLong} aria-hidden="true" />
                </span>
              </Link>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}

export default Dashboard;
