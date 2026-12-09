import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeft,
  faCamera,
  faEye,
} from "@fortawesome/free-solid-svg-icons";
import UserHeader from "../components/UserHeader";
import { getSingleBooksAPI, makePaymentAPI } from "../../services/allApi";
import axiosInstance from "../../api/axiosInstance";
import "./ViewBook.css";

// Listing states come straight from the API; they only change wording here.
const statusLabels = {
  approved: "Available",
  pending: "Pending",
  sold: "Sold",
  rejected: "Rejected",
};

const statusTones = {
  approved: "available",
  pending: "pending",
  sold: "sold",
  rejected: "sold",
};

// Refusals the payment endpoint can already return, in readable words.
const checkoutNotices = {
  400: "Checkout could not be started: this listing has no usable price.",
  403: "You cannot buy your own listing.",
  404: "This listing is no longer available.",
  409: "This copy has already been sold.",
};

function ViewBook() {
  const [showImages, setShowImages] = useState(false);
  const [bookDetails, setBookDetails] = useState(null);
  const [viewState, setViewState] = useState("loading");
  const [checkoutNotice, setCheckoutNotice] = useState("");
  const [isStartingCheckout, setIsStartingCheckout] = useState(false);
  const dialogRef = useRef(null);
  const { id } = useParams();

  useEffect(() => {
    const getBookDetails = async () => {
      try {
        const res = await getSingleBooksAPI(id);
        if (res?.status === 200 && res.data) {
          setBookDetails(res.data);
          setViewState("ready");
        } else if (res?.status === 200) {
          // The backend answers 200 with a null body for an unknown id.
          setViewState("missing");
        } else {
          setViewState("failed");
        }
      } catch (error) {
        console.error("Unable to load book details", error);
        setViewState("failed");
      }
    };
    getBookDetails();
  }, [id]);

  // Modal behaviour: focus moves in, Tab stays inside, Escape closes, the page
  // behind cannot scroll, and focus returns to the button that opened it.
  useEffect(() => {
    if (!showImages) return undefined;

    const previouslyFocused = document.activeElement;
    const dialog = dialogRef.current;
    const getFocusable = () =>
      dialog
        ? Array.from(
            dialog.querySelectorAll(
              'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
            ),
          ).filter((element) => !element.hasAttribute("disabled"))
        : [];

    getFocusable()[0]?.focus();

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setShowImages(false);
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = getFocusable();
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
    };
  }, [showImages]);

  const uploadedImages = (bookDetails?.uploadImages || [])
    .map((image) =>
      typeof image === "string"
        ? `${axiosInstance.defaults.baseURL}/uploads/${image}`
        : image?.url,
    )
    .filter(Boolean);
  const coverImage = bookDetails?.CoverImageUrl || uploadedImages[0];
  const formatPrice = (price) =>
    price == null || price === ""
      ? "—"
      : Number(price).toLocaleString("en-IN", {
          style: "currency",
          currency: "INR",
          minimumFractionDigits: 0,
          maximumFractionDigits: 2,
        });

  const effectivePrice = formatPrice(
    bookDetails?.discountPrice ?? bookDetails?.price,
  );
  const listPrice = formatPrice(bookDetails?.price);
  const hasDiscount =
    bookDetails?.discountPrice != null &&
    bookDetails?.price != null &&
    Number(bookDetails.discountPrice) !== Number(bookDetails.price);
  const isSold = bookDetails?.status === "sold";
  const statusLabel = statusLabels[bookDetails?.status] || "";
  const statusTone = statusTones[bookDetails?.status] || "pending";

  const makePayment = async () => {
    setCheckoutNotice("");
    setIsStartingCheckout(true);
    try {
      const res = await makePaymentAPI(id);
      const statusCode = res?.response?.status ?? res?.status;
      if (statusCode === 200) {
        const { checkoutURL } = res.data;
        window.location.href = checkoutURL;
        return;
      }
      setIsStartingCheckout(false);
      setCheckoutNotice(
        checkoutNotices[statusCode] ||
          "Checkout could not be started. Please try again.",
      );
    } catch (error) {
      console.error("Unable to start checkout", error);
      setIsStartingCheckout(false);
      setCheckoutNotice("Checkout could not be started. Please try again.");
    }
  };

  return (
    <>
      <UserHeader />

      <main className="detail-main">
        <div className="folio-container">
          <div className="detail-back">
            <Link to="/all-books" className="detail-back__link">
              <FontAwesomeIcon icon={faArrowLeft} aria-hidden="true" />
              All books
            </Link>
          </div>

          {viewState === "loading" && (
            <>
              <div className="detail-skeleton" aria-hidden="true">
                <div className="detail-skeleton__mount" />
                <div className="detail-skeleton__copy">
                  <span className="detail-skeleton__line detail-skeleton__line--eyebrow" />
                  <span className="detail-skeleton__line detail-skeleton__line--title" />
                  <span className="detail-skeleton__line detail-skeleton__line--title detail-skeleton__line--short" />
                  <span className="detail-skeleton__line detail-skeleton__line--gap" />
                  <span className="detail-skeleton__line detail-skeleton__line--short" />
                </div>
              </div>
              <p className="sr-only" role="status">
                Loading book details…
              </p>
            </>
          )}

          {viewState === "missing" && (
            <div className="folio-empty detail-state">
              <p className="font-display text-2xl text-ink">
                This book is not on the shelf
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-70">
                The listing may have been removed, or this link may be older than
                the collection. The rest of the shelf is still here.
              </p>
              <Link
                to="/all-books"
                className="btn btn-outline detail-state__action"
              >
                Back to the collection
              </Link>
            </div>
          )}

          {viewState === "failed" && (
            <div className="folio-empty detail-state">
              <p className="font-display text-2xl text-ink">
                This book could not be loaded
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-70">
                Something went wrong while fetching this listing. Try again from
                the collection, or reload the page.
              </p>
              <Link
                to="/all-books"
                className="btn btn-outline detail-state__action"
              >
                Back to the collection
              </Link>
            </div>
          )}

          {viewState === "ready" && bookDetails && (
            <>
              <article className="detail-hero" aria-labelledby="detail-title">
                <div className="detail-cover-col">
                  <div className="detail-mount">
                    <div className="detail-mount__frame">
                      {coverImage ? (
                        <img
                          src={coverImage}
                          alt={`${bookDetails.title || "Book"} cover`}
                        />
                      ) : (
                        <div className="detail-mount__placeholder">
                          <span>{bookDetails.title || "Untitled book"}</span>
                          <small>No cover image</small>
                        </div>
                      )}
                      <span className="detail-mount__edge" aria-hidden="true" />
                    </div>
                  </div>

                  {uploadedImages.length > 0 && (
                    <button
                      type="button"
                      className="btn btn-outline detail-photos"
                      aria-haspopup="dialog"
                      onClick={() => setShowImages(true)}
                    >
                      <FontAwesomeIcon icon={faEye} aria-hidden="true" />
                      View photos ({uploadedImages.length})
                    </button>
                  )}
                </div>

                <div className="detail-body">
                  <p className="eyebrow">
                    {bookDetails.category || "From the collection"}
                  </p>

                  <h1 id="detail-title" className="detail-title">
                    {bookDetails.title || "Untitled book"}
                  </h1>
                  <p className="detail-author">
                    {bookDetails.author || "Author not provided"}
                  </p>

                  <div className="detail-price-row">
                    <span className="detail-price">{effectivePrice}</span>
                    {hasDiscount && (
                      <span className="detail-price__was">
                        <span className="sr-only">Original price </span>
                        {listPrice}
                      </span>
                    )}
                    {statusLabel && (
                      <span className={`folio-chip folio-chip--${statusTone}`}>
                        {statusLabel}
                      </span>
                    )}
                  </div>

                  <div className="detail-actions">
                    <button
                      type="button"
                      className="btn btn-accent detail-buy"
                      onClick={() => makePayment()}
                      disabled={isSold || isStartingCheckout}
                    >
                      {isSold
                        ? "Sold"
                        : isStartingCheckout
                          ? "Starting checkout…"
                          : `Buy for ${effectivePrice}`}
                    </button>
                  </div>

                  {!isSold && (
                    <p className="detail-checkout-note">
                      You will continue to Stripe to pay for this copy.
                    </p>
                  )}

                  {checkoutNotice && (
                    <p className="detail-notice" role="alert">
                      {checkoutNotice}
                    </p>
                  )}

                  <dl className="detail-meta">
                    <div className="detail-meta__item">
                      <dt>Publisher</dt>
                      <dd>{bookDetails.publisher || "—"}</dd>
                    </div>
                    <div className="detail-meta__item">
                      <dt>Language</dt>
                      <dd>{bookDetails.language || "—"}</dd>
                    </div>
                    <div className="detail-meta__item">
                      <dt>Pages</dt>
                      <dd>{bookDetails.pages || "—"}</dd>
                    </div>
                    <div className="detail-meta__item">
                      <dt>ISBN</dt>
                      <dd>{bookDetails.isbn || "—"}</dd>
                    </div>
                  </dl>

                  <section
                    className="detail-seller"
                    aria-labelledby="detail-seller-label"
                  >
                    <p
                      id="detail-seller-label"
                      className="detail-seller__label"
                    >
                      Listed by
                    </p>
                    <p className="detail-seller__email">
                      {bookDetails.sellerEmail || "—"}
                    </p>
                    <p className="detail-seller__note">
                      One physical copy, listed by a reader and reviewed by an
                      admin before it reaches the collection.
                    </p>
                  </section>
                </div>
              </article>

              <section
                className="detail-about"
                aria-labelledby="detail-about-title"
              >
                <h2 id="detail-about-title" className="folio-h2">
                  About this book
                </h2>
                <p
                  className={
                    bookDetails.abstract
                      ? "detail-about__body"
                      : "detail-about__body detail-about__body--plain"
                  }
                >
                  {bookDetails.abstract || "No description provided."}
                </p>
              </section>
            </>
          )}
        </div>
      </main>

      {showImages && bookDetails && (
        <div className="detail-dialog" onClick={() => setShowImages(false)}>
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="book-photos-title"
            tabIndex={-1}
            className="detail-dialog__panel"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="detail-dialog__head">
              <div>
                <h2 id="book-photos-title" className="detail-dialog__title">
                  Book photos
                </h2>
                <p className="detail-dialog__meta">
                  <FontAwesomeIcon icon={faCamera} aria-hidden="true" />
                  Photos of {bookDetails.title || "this book"}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close book photos"
                className="detail-dialog__close"
                onClick={() => setShowImages(false)}
              >
                ×
              </button>
            </div>

            <div className="detail-dialog__grid">
              {uploadedImages.map((image, index) => (
                <figure
                  className="detail-dialog__figure"
                  key={`${image}-${index}`}
                >
                  <img
                    src={image}
                    alt={`${bookDetails.title || "Book"} photo ${index + 1}`}
                  />
                </figure>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default ViewBook;
