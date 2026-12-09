import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons";
import UserHeader from "../components/UserHeader";
import BookCard from "../../components/BookCard";
import { getAllBooksAPI } from "../../services/allApi";
import { searchContext } from "../../context/SearchContext";
import "./AllBooks.css";

// A listing reaches the shelf only after an admin approves it and nobody buys
// it. The grid and the category rail share this one test.
const isAvailable = (book) =>
  book.status !== "sold" && book.status !== "pending";

function AllBooks() {
  // Read the token on the first render so signed-in readers never see the gate
  // flash before the request below resolves. The gate condition is unchanged.
  const [token] = useState(() => sessionStorage.getItem("token") || "");
  const [allBooks, setAllBooks] = useState([]);
  const [dummyBooks, setDummyBooks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasFailed, setHasFailed] = useState(false);
  const { searchKey, setSearchKey } = useContext(searchContext);

  const getbooks = async () => {
    const res = await getAllBooksAPI(searchKey);
    if (res.status == 200) {
      setAllBooks(res.data);
      setDummyBooks(res.data);
      setHasFailed(false);
    } else {
      setHasFailed(true);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    // The collection refetches on every keystroke (the existing debounce-free
    // contract). Every state update in getbooks happens after the request
    // resolves, so nothing is set synchronously inside this effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    getbooks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchKey]);

  const filterBooks = (category) => {
    if (category != "all") {
      setAllBooks(dummyBooks.filter((book) => book.category == category));
    } else {
      getbooks();
    }
  };

  const visibleBooks = (allBooks ?? []).filter(isAvailable);

  // Rail options come from the last fetched set — `dummyBooks` is never narrowed
  // by the selected category — and only from listings that are still available.
  const categoryList = [
    ...new Set(
      (dummyBooks ?? []).filter(isAvailable).map((book) => book.category),
    ),
  ];

  const submitSearch = (event) => {
    event.preventDefault();
    getbooks();
  };

  return (
    <div>
      <UserHeader />

      {token ? (
        <main>
          {/* ------------------------------------------------------------ head */}
          <section
            className="collection-head"
            aria-labelledby="collection-title"
          >
            <div className="folio-container">
              <p className="eyebrow">The collection</p>
              <h1
                id="collection-title"
                className="folio-h1 collection-head__title"
              >
                Books looking for their next reader.
              </h1>
              <p className="folio-dek">
                Every listing on this shelf is one physical copy, added by a
                reader who has finished it. An admin reviews each book before it
                appears here.
              </p>

              <div className="collection-toolbar">
                <form
                  role="search"
                  className="folio-search collection-search"
                  onSubmit={submitSearch}
                >
                  <label
                    htmlFor="collection-book-search"
                    className="sr-only"
                  >
                    Search books by title
                  </label>
                  <div className="folio-search__field">
                    <input
                      id="collection-book-search"
                      type="search"
                      value={searchKey}
                      onChange={(event) => setSearchKey(event.target.value)}
                      placeholder="Search by title"
                      className="field field-pill folio-search__input"
                    />
                    <button
                      type="submit"
                      aria-label="Search books"
                      className="folio-search__button"
                    >
                      <FontAwesomeIcon
                        icon={faMagnifyingGlass}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </form>

                <p className="collection-toolbar__count">
                  {!isLoading && !hasFailed
                    ? `${visibleBooks.length} ${
                        visibleBooks.length === 1 ? "book" : "books"
                      } available`
                    : ""}
                </p>
              </div>
            </div>
          </section>

          {/* ------------------------------------------------- filters + grid */}
          <div className="folio-container collection-layout">
            <fieldset className="collection-filters">
              <legend className="collection-filters__legend">Category</legend>

              <div className="collection-filters__list">
                <label className="collection-filter">
                  <input
                    type="radio"
                    name="category"
                    className="collection-filter__input"
                    defaultChecked
                    onClick={() => filterBooks("all")}
                  />
                  <span className="collection-filter__pill">
                    All categories
                  </span>
                </label>

                {categoryList.map((category, index) => (
                  <label
                    className="collection-filter"
                    key={`${category}-${index}`}
                  >
                    <input
                      type="radio"
                      name="category"
                      className="collection-filter__input"
                      onClick={() => filterBooks(category)}
                    />
                    <span className="collection-filter__pill">{category}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <section
              className="collection-results"
              aria-label="Available books"
            >
              {isLoading ? (
                <>
                  <div className="folio-book-grid" aria-hidden="true">
                    {Array.from({ length: 8 }).map((_, index) => (
                      <div className="collection-skeleton" key={index}>
                        <div className="collection-skeleton__cover" />
                        <div className="collection-skeleton__line" />
                        <div className="collection-skeleton__line collection-skeleton__line--short" />
                      </div>
                    ))}
                  </div>
                  <p className="sr-only" role="status">
                    Loading the collection…
                  </p>
                </>
              ) : hasFailed ? (
                <div className="folio-empty">
                  <p className="font-display text-2xl text-ink">
                    The shelf could not be loaded
                  </p>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-70">
                    Something went wrong while fetching the collection. Use the
                    search field or a category to try again.
                  </p>
                </div>
              ) : visibleBooks.length > 0 ? (
                <div className="folio-book-grid">
                  {visibleBooks.map((book) => (
                    <BookCard
                      key={book._id}
                      book={book}
                      href={`/view/${book._id}/book`}
                    />
                  ))}
                </div>
              ) : (
                <div className="folio-empty">
                  <p className="font-display text-2xl text-ink">
                    Nothing on this shelf
                  </p>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-70">
                    {searchKey
                      ? `Nothing matches “${searchKey}”. Try another title, or choose a different category.`
                      : "No listings are available just now. Try another category, or check back soon."}
                  </p>
                </div>
              )}
            </section>
          </div>
        </main>
      ) : (
        /* -------------------------------------------------------- login gate */
        <main className="collection-gate-wrap">
          <div className="folio-container">
            <section
              className="collection-gate"
              aria-labelledby="collection-gate-title"
            >
              <div>
                <p className="eyebrow">Members only</p>
                <h1
                  id="collection-gate-title"
                  className="collection-gate__title"
                >
                  The collection is open to signed-in readers.
                </h1>
                <p className="collection-gate__copy">
                  FOLIO is a peer-to-peer shelf. Sign in to see the books other
                  readers have finished and listed, with the details of the
                  person selling each one.
                </p>
                <div className="collection-gate__actions">
                  <Link to="/login" className="btn btn-primary">
                    Log in
                  </Link>
                  <Link to="/signup" className="btn btn-outline">
                    Create an account
                  </Link>
                </div>
              </div>

              <div className="collection-gate__art" aria-hidden="true">
                <span className="collection-gate__sheet collection-gate__sheet--back" />
                <span className="collection-gate__sheet collection-gate__sheet--mid" />
                <span className="collection-gate__sheet collection-gate__sheet--front">
                  <span className="collection-gate__art-mark">FOLIO</span>
                </span>
              </div>
            </section>
          </div>
        </main>
      )}
    </div>
  );
}

export default AllBooks;
