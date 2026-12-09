import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import UserHeader from "../components/UserHeader";
import { verifyPaymentAPI } from "../../services/allApi";
import "./PaymentResult.css";

function PaymentSuccess() {
  const [verificationStatus, setVerificationStatus] = useState("verifying");
  const [userId] = useState(() => {
    try {
      const user = JSON.parse(sessionStorage.getItem("user") || "null");
      return user?._id || "";
    } catch {
      return "";
    }
  });

  useEffect(() => {
    const verifyPayment = async () => {
      const sessionId = new URLSearchParams(window.location.search).get(
        "session_id",
      );
      if (!sessionId) {
        setVerificationStatus("failed");
        return;
      }

      try {
        const res = await verifyPaymentAPI({ sessionId });
        setVerificationStatus(res?.status === 200 ? "verified" : "failed");
      } catch (error) {
        console.error("Unable to verify payment", error);
        setVerificationStatus("failed");
      }
    };

    verifyPayment();
  }, []);

  const tone =
    verificationStatus === "verified"
      ? "success"
      : verificationStatus === "verifying"
        ? "pending"
        : "failure";

  return (
    <>
      <UserHeader />
      <main className="result-page">
        <div className="folio-container result-stage">
          <section className="result-panel payment-result-card">
            <p className="eyebrow result-eyebrow">Order confirmation</p>

            <div
              className={`payment-result-icon result-mark result-mark--${tone}`}
              aria-hidden="true"
            >
              {verificationStatus === "verified" ? (
                <svg
                  className="result-mark__svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    className="payment-result-mark"
                    d="M5 12.5 9.5 17"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    className="payment-result-mark payment-result-mark-second"
                    d="M9.5 17 19 7"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : (
                <span className="result-mark__glyph">
                  {verificationStatus === "failed" ? "!" : "..."}
                </span>
              )}
            </div>

            <p
              role="status"
              aria-live="polite"
              className={`result-status result-status--${tone}`}
            >
              {verificationStatus === "verified"
                ? "Payment successful"
                : verificationStatus === "verifying"
                  ? "Verifying payment"
                  : "Payment verification failed"}
            </p>

            <h1 className="result-title">
              {verificationStatus === "verified"
                ? "Thank you for your purchase"
                : verificationStatus === "verifying"
                  ? "Please wait a moment"
                  : "We couldn't confirm your payment"}
            </h1>

            <p className="result-body">
              {verificationStatus === "verified"
                ? "Your payment was successful. Thanks for shopping with us."
                : verificationStatus === "verifying"
                  ? "We're confirming your payment with the payment provider."
                  : "Your payment may have gone through, but we couldn't verify it. Please contact support before trying again."}
            </p>

            <div className="result-actions">
              <Link
                to={userId ? `/profile/${userId}` : "/all-books"}
                className="btn btn-accent"
              >
                {userId ? "View my library" : "Browse books"}
              </Link>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}

export default PaymentSuccess;
