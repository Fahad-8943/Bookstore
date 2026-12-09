import { Link } from "react-router-dom";
import UserHeader from "../components/UserHeader";
import "./PaymentResult.css";

function PaymentFail() {
  return (
    <>
      <UserHeader />
      <main className="result-page">
        <div className="folio-container result-stage">
          <section className="result-panel payment-result-card">
            <p className="eyebrow result-eyebrow">Checkout cancelled</p>

            <div
              className="payment-result-icon result-mark result-mark--failure"
              aria-hidden="true"
            >
              <svg
                className="result-mark__svg"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  className="payment-result-mark"
                  d="M7 7 17 17"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <path
                  className="payment-result-mark payment-result-mark-second"
                  d="M17 7 7 17"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            <h1 className="result-title">Your checkout was cancelled</h1>

            <p className="result-body">
              You left checkout before it was completed. You can return to the
              collection and try again whenever you&apos;re ready.
            </p>

            <div className="result-actions">
              <Link to="/all-books" className="btn btn-accent">
                Back to books
              </Link>
              <Link to="/contact" className="btn btn-outline">
                Contact support
              </Link>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}

export default PaymentFail;
