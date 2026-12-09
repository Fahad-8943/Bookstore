import { Link } from "react-router-dom";
import axiosInstance from "../api/axiosInstance";

const formatPrice = (value) => {
  if (value === null || value === undefined || value === "") return null;
  const amount = Number(value);
  if (!Number.isFinite(amount)) return null;
  return amount.toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
};

const resolveCover = (book) => {
  if (book?.CoverImageUrl) return book.CoverImageUrl;
  const uploaded = book?.uploadImages?.[0];
  if (!uploaded) return "";
  return typeof uploaded === "string"
    ? `${axiosInstance.defaults.baseURL}/uploads/${uploaded}`
    : uploaded?.url || "";
};

function BookCard({ book, href }) {
  if (!book) return null;

  const cover = resolveCover(book);
  const price = formatPrice(book.price);
  const discountedPrice = formatPrice(book.discountPrice);
  const effectivePrice = discountedPrice ?? price;
  const showOriginalPrice =
    discountedPrice !== null && price !== null && discountedPrice !== price;

  return (
    <Link to={href} className="book-card">
      <div className="book-cover">
        {cover ? (
          <img
            src={cover}
            alt={`${book.title || "Book"} by ${book.author || "unknown author"}`}
            loading="lazy"
          />
        ) : (
          <div className="book-cover__placeholder">
            <span>{book.title || "Untitled book"}</span>
          </div>
        )}
        <span className="book-cover__edge" aria-hidden="true" />
      </div>

      <div className="mt-4">
        {book.category ? (
          <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-ink-50">
            {book.category}
          </p>
        ) : null}

        <h3 className="mt-1.5 font-display text-xl leading-snug text-ink">
          {book.title}
        </h3>

        {book.author ? (
          <p className="mt-1 text-sm text-ink-70">{book.author}</p>
        ) : null}

        {effectivePrice ? (
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-[0.9375rem] font-semibold tabular-nums text-terracotta-ink">
              {effectivePrice}
            </span>
            {showOriginalPrice ? (
              <span className="text-xs text-ink-50 line-through tabular-nums">
                {price}
              </span>
            ) : null}
          </div>
        ) : null}
      </div>
    </Link>
  );
}

export default BookCard;
