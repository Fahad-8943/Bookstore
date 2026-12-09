import AdminHeader from "../components/AdminHeader";
import Sidebar from "../components/Sidebar";
import "./Settings.css";

function Settings() {
  return (
    <div className="admin-settings">
      <div className="admin-settings__header">
        <AdminHeader />
      </div>

      <div className="admin-settings__body">
        <aside className="admin-settings__aside">
          <Sidebar />
        </aside>

        <main className="admin-settings__main">
          <div className="admin-settings__inner">
            <header className="settings-head">
              <p className="eyebrow">Admin workspace</p>
              <h1 className="folio-h2 settings-head__title">Settings</h1>
            </header>

            <section
              className="settings-empty"
              aria-label="Settings availability"
            >
              <span className="settings-empty__mark" aria-hidden="true" />
              <p className="settings-empty__message">
                Administrative settings aren't available yet.
              </p>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}

export default Settings;
