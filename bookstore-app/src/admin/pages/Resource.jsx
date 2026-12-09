import { useEffect, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUser } from "@fortawesome/free-regular-svg-icons";
import { faBookOpen } from "@fortawesome/free-solid-svg-icons";
import AdminHeader from "../components/AdminHeader";
import Sidebar from "../components/Sidebar";
import axiosInstance from "../../api/axiosInstance";
import {
  adminBooksAPI,
  editBookStatusAPI,
  getAllUserAPI,
} from "../../services/allApi";
import "./Resource.css";

const TABS = [
  { id: "books", label: "Books" },
  { id: "users", label: "Users" },
];

// Absolute URLs stay untouched. Relative filenames resolve against the API base
// URL + /uploads/, with any leading slashes or "uploads/" prefix stripped so the
// segment is never doubled. Empty or non-string values return "".
const resolveCoverUrl = (value) => {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  if (!trimmed) return "";

  if (/^(https?:)?\/\//i.test(trimmed) || /^(data|blob):/i.test(trimmed)) {
    return trimmed;
  }

  const baseUrl = (axiosInstance.defaults.baseURL || "").replace(/\/+$/, "");
  const filename = trimmed.replace(/^\/+/, "").replace(/^uploads\//i, "");
  if (!baseUrl || !filename) return "";
  return `${baseUrl}/uploads/${filename}`;
};

// Absolute URLs pass through, filenames are served from the uploads path.
// The API base URL may end with "/", so it is trimmed before the uploads
// segment is added to avoid a doubled slash in the image URL.
const resolveAvatarUrl = (user) => {
  if (!user?.picture) return "";
  if (user.picture.startsWith("http")) return user.picture;

  const baseUrl = (axiosInstance.defaults.baseURL || "").replace(/\/+$/, "");
  const filename = user.picture
    .replace(/^\/+/, "")
    .replace(/^uploads\//i, "");
  if (!baseUrl || !filename) return "";
  return `${baseUrl}/uploads/${filename}`;
};

const formatPrice = (value) => {
  if (value === null || value === undefined || value === "") return "—";
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "—";
  return amount.toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
};

function BookCover({ book }) {
  const [failed, setFailed] = useState(false);
  const coverUrl = resolveCoverUrl(book?.CoverImageUrl);
  const showImage = Boolean(coverUrl) && !failed;

  return (
    <div className="book-cover resource-book__cover">
      {showImage ? (
        <>
          <img
            src={coverUrl}
            alt={`${book?.title || "Book"} cover`}
            loading="lazy"
            onError={() => setFailed(true)}
          />
          <span className="book-cover__edge" aria-hidden="true" />
        </>
      ) : (
        <div className="book-cover__placeholder">
          <FontAwesomeIcon icon={faBookOpen} aria-hidden="true" />
          <span>No cover image</span>
        </div>
      )}
    </div>
  );
}

function Resource() {
  const [bookList, setBookList] = useState(true);
  const [userList, setUserList] = useState(false);

  const [allBooks, setAllBooks] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [booksError, setBooksError] = useState("");
  const [usersError, setUsersError] = useState("");
  const [booksLoading, setBooksLoading] = useState(true);
  // The user request only starts when the Users tab opens, so it counts as
  // pending until then (the panel is hidden, and the tab shows no count).
  const [usersLoading, setUsersLoading] = useState(true);

  const [approvingId, setApprovingId] = useState(null);
  const [approvalNotice, setApprovalNotice] = useState(null);

  const tabRefs = useRef([]);

  const getBooks = async () => {
    const result = await adminBooksAPI();
    if (result.status === 200) {
      setAllBooks(result.data);
      setBooksError("");
      setBooksLoading(false);
      return true;
    }

    const errorMessage =
      result.response?.data?.message ?? result.response?.data;
    setBooksError(
      typeof errorMessage === "string"
        ? errorMessage
        : result.message || "Unable to load books.",
    );
    setBooksLoading(false);
    return false;
  };

  const getUsers = async () => {
    const res = await getAllUserAPI();
    if (res.status === 200) {
      setAllUsers(res.data);
      setUsersError("");
    } else {
      const errorMessage = res.response?.data?.message ?? res.response?.data;
      setUsersError(
        typeof errorMessage === "string"
          ? errorMessage
          : res.message || "Unable to load users.",
      );
    }
    setUsersLoading(false);
  };

  useEffect(() => {
    // The two booleans are the existing fetch triggers. Every state update in
    // the helpers happens after the request resolves, so nothing is set
    // synchronously; the calls are flagged by the rule regardless (same
    // pattern as AllBooks).
    if (bookList) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      getBooks();
    }
    if (userList) {
      getUsers();
    }
  }, [bookList, userList]);

  const activeTab = userList && !bookList ? "users" : "books";

  const activateTab = (tabId) => {
    if (tabId === activeTab) return;

    if (tabId === "users") {
      setUsersLoading(true);
      setUserList(true);
      setBookList(false);
    } else {
      setBooksLoading(true);
      setUserList(false);
      setBookList(true);
    }
  };

  const handleTabKeyDown = (event, index) => {
    const lastIndex = TABS.length - 1;
    let nextIndex;

    switch (event.key) {
      case "ArrowRight":
        nextIndex = index === lastIndex ? 0 : index + 1;
        break;
      case "ArrowLeft":
        nextIndex = index === 0 ? lastIndex : index - 1;
        break;
      case "Home":
        nextIndex = 0;
        break;
      case "End":
        nextIndex = lastIndex;
        break;
      default:
        return;
    }

    event.preventDefault();
    activateTab(TABS[nextIndex].id);
    tabRefs.current[nextIndex]?.focus();
  };

  const updateBookStatus = async (id) => {
    setApprovalNotice(null);
    setApprovingId(id);

    const res = await editBookStatusAPI(id);
    if (res.status === 200) {
      const refreshed = await getBooks();
      setApprovalNotice({
        tone: "success",
        text: refreshed
          ? "Book approved. The list has been refreshed."
          : "Book approved, but the list could not be refreshed. Reload the page to see the change.",
      });
    } else {
      setApprovalNotice({
        tone: "error",
        text: "The book could not be approved. Nothing changed — please try again.",
      });
    }

    setApprovingId(null);
  };

  const books = Array.isArray(allBooks) ? allBooks : [];
  const users = Array.isArray(allUsers) ? allUsers : [];
  const bookCount = booksLoading || booksError ? null : books.length;
  const userCount = usersLoading || usersError ? null : users.length;

  return (
    <div className="admin-resource">
      <div className="admin-resource__header">
        <AdminHeader />
      </div>

      <div className="admin-resource__body">
        <aside className="admin-resource__aside">
          <Sidebar />
        </aside>

        <main className="admin-resource__main">
          <div className="admin-resource__inner">
            <header className="resource-head">
              <p className="eyebrow">Moderation</p>
              <h1 className="folio-h2 resource-head__title">
                Books and members
              </h1>
              <p className="resource-head__dek">
                Approve new listings and see every reader who has joined FOLIO.
              </p>
            </header>

            <div
              className="resource-tabs"
              role="tablist"
              aria-label="Resource sections"
            >
              {TABS.map((tab, index) => {
                const isActive = activeTab === tab.id;
                const count = tab.id === "books" ? bookCount : userCount;
                return (
                  <button
                    key={tab.id}
                    ref={(node) => {
                      tabRefs.current[index] = node;
                    }}
                    type="button"
                    role="tab"
                    id={`resource-tab-${tab.id}`}
                    aria-selected={isActive}
                    aria-controls={`resource-panel-${tab.id}`}
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => activateTab(tab.id)}
                    onKeyDown={(event) => handleTabKeyDown(event, index)}
                    className="resource-tab"
                  >
                    {tab.label}
                    {count !== null ? (
                      <span className="resource-tab__count" aria-hidden="true">
                        {count}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>

            <section
              id="resource-panel-books"
              role="tabpanel"
              aria-labelledby="resource-tab-books"
              hidden={activeTab !== "books"}
              className="resource-panel"
            >
              <h2 className="sr-only">Books</h2>

              {approvalNotice ? (
                <p
                  role="status"
                  aria-live="polite"
                  aria-atomic="true"
                  className={`resource-notice resource-notice--${approvalNotice.tone}`}
                >
                  {approvalNotice.text}
                </p>
              ) : null}

              {booksLoading ? (
                <p className="resource-state" role="status">
                  <span className="resource-state__title">Loading books…</span>
                </p>
              ) : booksError ? (
                <div className="resource-state resource-state--error" role="alert">
                  <p className="resource-state__title">
                    Books could not be loaded
                  </p>
                  <p className="resource-state__text">{booksError}</p>
                </div>
              ) : books.length === 0 ? (
                <div className="resource-state">
                  <p className="resource-state__title">
                    No books awaiting approval.
                  </p>
                  <p className="resource-state__text">
                    New listings will appear here as soon as a reader adds one.
                  </p>
                </div>
              ) : (
                <>
                  <p className="resource-panel__count">
                    {books.length} {books.length === 1 ? "listing" : "listings"}
                  </p>

                  <div className="resource-books">
                    {books.map((book) => (
                      <article key={book._id} className="resource-book">
                        <BookCover book={book} />

                        <div className="resource-book__body">
                          <p className="resource-book__author">
                            {book.author || "Unknown author"}
                          </p>
                          <h3 className="resource-book__title">
                            {book.title || "Untitled book"}
                          </h3>
                          <p className="resource-book__price">
                            {formatPrice(book.price)}
                          </p>

                          <div className="resource-book__footer">
                            {book.status === "sold" ? (
                              <span className="folio-chip folio-chip--sold">
                                Sold
                              </span>
                            ) : book.status === "approved" ? (
                              <span className="folio-chip folio-chip--approved">
                                Approved
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => updateBookStatus(book._id)}
                                disabled={approvingId === book._id}
                                aria-label={`Approve ${book.title || "this book"}`}
                                className="btn btn-primary btn-sm resource-book__action"
                              >
                                {approvingId === book._id
                                  ? "Approving…"
                                  : "Approve"}
                              </button>
                            )}
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </>
              )}
            </section>

            <section
              id="resource-panel-users"
              role="tabpanel"
              aria-labelledby="resource-tab-users"
              hidden={activeTab !== "users"}
              className="resource-panel"
            >
              <h2 className="sr-only">Users</h2>

              {usersLoading ? (
                <p className="resource-state" role="status">
                  <span className="resource-state__title">Loading users…</span>
                </p>
              ) : usersError ? (
                <div className="resource-state resource-state--error" role="alert">
                  <p className="resource-state__title">
                    Users could not be loaded
                  </p>
                  <p className="resource-state__text">{usersError}</p>
                </div>
              ) : users.length === 0 ? (
                <div className="resource-state">
                  <p className="resource-state__title">No users found.</p>
                  <p className="resource-state__text">
                    Readers appear here once they create an account.
                  </p>
                </div>
              ) : (
                <>
                  <p className="resource-panel__count">
                    {users.length} {users.length === 1 ? "user" : "users"}
                  </p>

                  <div className="resource-users">
                    {users.map((user) => {
                      const avatarUrl = resolveAvatarUrl(user);
                      return (
                        <article key={user._id} className="resource-user">
                          <div className="resource-user__avatar">
                            {avatarUrl ? (
                              <img
                                src={avatarUrl}
                                alt={user.username || "User"}
                                loading="lazy"
                              />
                            ) : (
                              <FontAwesomeIcon icon={faUser} aria-hidden="true" />
                            )}
                          </div>

                          <div className="resource-user__body">
                            <h3 className="resource-user__name">
                              {user.username || "Unnamed reader"}
                            </h3>
                            {user.email ? (
                              <p className="resource-user__email">
                                {user.email}
                              </p>
                            ) : null}
                            {user.bio ? (
                              <p className="resource-user__bio">{user.bio}</p>
                            ) : null}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </>
              )}
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}

export default Resource;
