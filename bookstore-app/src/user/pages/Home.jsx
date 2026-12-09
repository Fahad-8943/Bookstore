import { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRightLong,
  faMagnifyingGlass,
} from "@fortawesome/free-solid-svg-icons";
import { ToastContainer, toast } from "react-toastify";
import UserHeader from "../components/UserHeader";
import BookCard from "../../components/BookCard";
import about from "../../assets/about.jpg";
import { getHomePageBooksAPI } from "../../services/allApi";
import { searchContext } from "../../context/SearchContext";
import "./Home.css";

const steps = [
  {
    title: "List what you have finished",
    body: "Add a book from your profile with its details, a cover, and up to three photos of the copy you are selling.",
  },
  {
    title: "Every listing is reviewed",
    body: "An admin checks each book before it reaches the shelf, so everything you browse here has been looked at by a person.",
  },
  {
    title: "Buy one book at a time",
    body: "Each listing is a single copy. Checkout takes you to Stripe, and the book is marked as sold once payment is confirmed.",
  },
];

function Home() {
  const [homeBooks, setHomeBooks] = useState([]);
  const [isLoadingBooks, setIsLoadingBooks] = useState(true);
  const { searchKey, setSearchKey } = useContext(searchContext);
  const navigate = useNavigate();

  useEffect(() => {
    let isCurrentRequest = true;

    const loadHomeBooks = async () => {
      const res = await getHomePageBooksAPI();
      if (!isCurrentRequest) return;
      if (res?.status == 200) {
        setHomeBooks(res.data);
      }
      setIsLoadingBooks(false);
    };

    loadHomeBooks();

    return () => {
      isCurrentRequest = false;
    };
  }, []);

  const handleSearch = () => {
    if (!searchKey) {
      toast.warning("Please enter a search term");
    } else if (!sessionStorage.getItem("token")) {
      toast.warning("Please login!!");
      setTimeout(() => {
        navigate("/login");
      }, 2000);
    } else if (searchKey && sessionStorage.getItem("token")) {
      navigate("/all-books");
    } else {
      toast.error("Something went wrong");
    }
  };

  const submitSearch = (event) => {
    event.preventDefault();
    handleSearch();
  };

  return (
    <>
      <ToastContainer position="top-center" />
      <UserHeader />

      {/* ---------------------------------------------------------------- hero */}
      <section className="folio-hero" aria-labelledby="folio-hero-title">
        <div className="folio-container folio-hero__inner">
          <div>
            <p className="eyebrow">Pre-loved books, from reader to reader</p>

            <h1 id="folio-hero-title" className="folio-h1 folio-hero__title">
              Discover stories.
              <br />
              <em>Find your next chapter.</em>
            </h1>

            <p className="folio-hero__dek">
              FOLIO is a marketplace for second-hand books. Every listing comes
              from a reader who has finished it, and each one is reviewed before
              it reaches the shelf.
            </p>

            <form className="folio-search" role="search" onSubmit={submitSearch}>
              <label htmlFor="home-book-search" className="sr-only">
                Search books by title
              </label>
              <div className="folio-search__field">
                <input
                  id="home-book-search"
                  type="text"
                  value={searchKey}
                  onChange={(event) => {
                    setSearchKey(event.target.value);
                  }}
                  placeholder="Search by title"
                  className="field field-pill folio-search__input"
                />
                <button
                  type="submit"
                  aria-label="Search books"
                  className="folio-search__button"
                >
                  <FontAwesomeIcon icon={faMagnifyingGlass} aria-hidden="true" />
                </button>
              </div>
            </form>

            <p className="folio-hero__meta">
              Every listing is reviewed by an admin before it appears.
            </p>

            <div className="folio-hero__actions">
              <Link to="/all-books" className="btn btn-primary">
                Browse the collection
                <FontAwesomeIcon icon={faArrowRightLong} aria-hidden="true" />
              </Link>
              <Link to="/contact" className="btn btn-ghost">
                Contact us
              </Link>
            </div>
          </div>

          <div className="hero-stage" aria-hidden="true">
            <span className="hero-glow" />
            <span className="hero-sheet hero-sheet--back" />
            <span className="hero-sheet hero-sheet--mid" />
            <span className="hero-sheet hero-sheet--front" />
            <span className="hero-books">
              <span className="hero-book hero-book--one" />
              <span className="hero-book hero-book--two" />
              <span className="hero-book hero-book--three" />
            </span>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------- new arrivals */}
      <section
        className="folio-container folio-section"
        aria-labelledby="folio-new-arrivals"
      >
        <div className="folio-section__head">
          <div>
            <p className="eyebrow">From our shelves</p>
            <h2 id="folio-new-arrivals" className="folio-h2 mt-3">
              New arrivals
            </h2>
            <p className="folio-dek">
              The most recent books readers have listed. Each one is a single
              copy, waiting for its next reader.
            </p>
          </div>

          <Link to="/all-books" className="folio-link">
            Explore more
            <FontAwesomeIcon icon={faArrowRightLong} aria-hidden="true" />
          </Link>
        </div>

        {isLoadingBooks ? (
          <p className="folio-status-note" role="status">
            Loading new arrivals…
          </p>
        ) : homeBooks.length > 0 ? (
          <div className="folio-book-grid">
            {homeBooks.map((book) => (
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
              Nothing on the shelf just yet
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-70">
              New listings appear here as soon as readers add them. You can also{" "}
              <Link to="/all-books" className="folio-link text-sm">
                browse the collection
              </Link>{" "}
              to see everything that is available.
            </p>
          </div>
        )}
      </section>

      {/* ---------------------------------------------------------- editorial */}
      <section className="folio-editorial" aria-labelledby="folio-marketplace">
        <div className="folio-container folio-editorial__inner">
          <div className="folio-editorial__media">
            <span className="folio-frame--plate" aria-hidden="true" />
            <figure className="folio-frame--main">
              <img
                src={about}
                alt="A bookseller standing in front of shelves of books in a shop"
                loading="lazy"
              />
            </figure>
          </div>

          <div className="folio-editorial__copy">
            <p className="eyebrow">The marketplace</p>
            <h2 id="folio-marketplace" className="folio-h2 mt-3">
              Every book has a previous reader.
            </h2>
            <p className="folio-dek">
              FOLIO is not a warehouse. The books on this shelf are listed by the
              people who have read them — sometimes with a cracked spine, often
              with a note in the margin.
            </p>
            <p className="text-base leading-relaxed text-ink-70">
              Because each listing is one physical copy, availability is honest:
              when a book is sold, it is gone. Browse what is here, and list what
              you have finished.
            </p>
            <Link to="/all-books" className="folio-link mt-6">
              See what is on the shelf
              <FontAwesomeIcon icon={faArrowRightLong} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------- how it works */}
      <section
        className="folio-container folio-section"
        aria-labelledby="folio-how-it-works"
      >
        <p className="eyebrow">How it works</p>
        <h2 id="folio-how-it-works" className="folio-h2 mt-3">
          Three steps, one book at a time.
        </h2>

        <ol className="folio-steps">
          {steps.map((step, index) => (
            <li className="folio-step" key={step.title}>
              <p className="folio-step__index" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </p>
              <h3 className="mt-3 font-display text-xl leading-snug text-ink">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-70">
                {step.body}
              </p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}

export default Home;
