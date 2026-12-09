import {
  faFacebook,
  faInstagram,
  faLinkedinIn,
  faTwitter,
} from "@fortawesome/free-brands-svg-icons";
import { faArrowRightLong } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="folio-footer">
      <div className="folio-container folio-footer__grid">
        <div>
          <p className="folio-wordmark folio-wordmark--light">FOLIO</p>
          <p className="mt-5 max-w-sm font-display text-lg leading-snug text-ivory">
            Discover stories. Find your next chapter.
          </p>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-ivory/70">
            A marketplace for pre-loved books, listed by readers and reviewed
            before they reach the shelf.
          </p>

          <div className="mt-6 flex gap-5 text-ivory/60" aria-hidden="true">
            <FontAwesomeIcon icon={faInstagram} className="text-lg" />
            <FontAwesomeIcon icon={faTwitter} className="text-lg" />
            <FontAwesomeIcon icon={faFacebook} className="text-lg" />
            <FontAwesomeIcon icon={faLinkedinIn} className="text-lg" />
          </div>
        </div>

        <nav aria-labelledby="footer-browse">
          <h2 id="footer-browse" className="folio-footer__heading">
            Browse
          </h2>
          <ul className="mt-4 space-y-3">
            <li>
              <Link to="/" className="folio-footer__link">
                Home
              </Link>
            </li>
            <li>
              <Link to="/all-books" className="folio-footer__link">
                All books
              </Link>
            </li>
            <li>
              <Link to="/contact" className="folio-footer__link">
                Contact
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-labelledby="footer-account">
          <h2 id="footer-account" className="folio-footer__heading">
            Account
          </h2>
          <ul className="mt-4 space-y-3">
            <li>
              <Link to="/login" className="folio-footer__link">
                Log in
              </Link>
            </li>
            <li>
              <Link to="/signup" className="folio-footer__link">
                Create an account
              </Link>
            </li>
          </ul>
        </nav>

        <div>
          <h2 className="folio-footer__heading">Newsletter</h2>
          <p className="mt-4 text-sm leading-relaxed text-ivory/70">
            Occasional notes from the shelf.
          </p>
          <div className="mt-4 flex">
            <label htmlFor="footer-email" className="sr-only">
              Email address
            </label>
            <input
              id="footer-email"
              type="email"
              placeholder="Your email address"
              className="folio-footer__input"
            />
            <button
              type="button"
              aria-label="Subscribe to the newsletter"
              className="folio-footer__submit"
            >
              <FontAwesomeIcon icon={faArrowRightLong} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <div className="folio-container">
        <div className="folio-footer__colophon flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 FOLIO. All rights reserved.</p>
          <p>Site by Fahad</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
