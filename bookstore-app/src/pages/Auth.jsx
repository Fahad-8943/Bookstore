import { useContext, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import * as Yup from "yup";
import { useFormik } from "formik";
import { googleLoginAPI, loginAPI, registerAPI } from "../services/allApi";
import { faEye, faEyeSlash } from "@fortawesome/free-regular-svg-icons";
import { Link, useNavigate } from "react-router";
import { toast } from "react-toastify";
import { GoogleLogin } from "@react-oauth/google";
import { jwtDecode } from "jwt-decode";
import { routerContext } from "../context/RouterGuardContext";
import "./Auth.css";

const getApiErrorMessage = (result, fallback) => {
  const data = result.response?.data;
  if (typeof data === "string") return data;
  if (typeof data?.message === "string") return data.message;
  return result.message || fallback;
};

function Auth({ register }) {
  const { setAuthorizedUser, setRole } = useContext(routerContext);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();

  const formik = useFormik({
    initialValues: {
      username: "demo",
      email: "",
      password: "",
    },

    validationSchema: Yup.object({
      username: Yup.string()
        .min(3, "Must be at least 3 characters")
        .required("Required"),

      email: Yup.string().email("Invalid email address").required("Required"),

      password: Yup.string()
        .min(3, "Must be at least 3 characters")
        .required("Required"),
    }),

    onSubmit: (values, { resetForm }) => {
      if (register) {
        handleRegister(values);
      } else {
        handleLogin(values);
      }
      resetForm();
    },
  });

  const handleRegister = async (userData) => {
    const result = await registerAPI(userData);
    if (result.status === 200) {
      toast.success("Registration successful. Please log in.");
      navigate("/login");
    } else {
      toast.error(
        getApiErrorMessage(result, "Registration failed. Please try again."),
      );
    }
  };
  const handleLogin = async (userData) => {
    const result = await loginAPI(userData);
    if (result.status === 200) {
      toast.success("Login successful.");
      sessionStorage.setItem("user", JSON.stringify(result.data.user));
      sessionStorage.setItem("token", result.data.token);
      setAuthorizedUser(true);

      window.dispatchEvent(new Event("auth-change"));
      if (result.data.user.role === "admin") {
        navigate("/admin-dashboard");
        setRole("admin");
      } else {
        navigate("/");
        setRole("user");
      }
    } else {
      toast.error(
        getApiErrorMessage(result, "Login failed. Please try again."),
      );
    }
  };
  const handleGoogleLogin = async (credentialResponse) => {
    try {
      const { name, email, picture } = jwtDecode(credentialResponse.credential);
      const result = await googleLoginAPI({
        username: name,
        email,
        password: "googlepassword",
        picture,
      });

      if (result.status !== 200 || !result.data?.user || !result.data?.token) {
        toast.error(
          getApiErrorMessage(result, "Google login failed. Please try again."),
        );
        return;
      }

      toast.success("Login successful.");
      sessionStorage.setItem("user", JSON.stringify(result.data.user));
      sessionStorage.setItem("token", result.data.token);
      setAuthorizedUser(true);
      setRole(result.data.user.role);

      window.dispatchEvent(new Event("auth-change"));
      navigate(result.data.user.role === "admin" ? "/admin-dashboard" : "/");
    } catch {
      toast.error("Google login failed. Please try again.");
    }
  };

  return (
    <div className="auth-page">
      <aside className="auth-panel" aria-hidden="true">
        <div className="auth-panel__media" />
        <div className="auth-panel__wash" />
        <div className="auth-panel__inner">
          <span className="auth-panel__mark">FOLIO</span>
          <div className="auth-panel__caption">
            <p className="auth-panel__eyebrow">Second-hand books</p>
            <p className="auth-panel__line">
              Discover stories.
              <br />
              Find your next chapter.
            </p>
          </div>
        </div>
      </aside>

      <div className="auth-form-col">
        <div className="auth-card">
          <p className="eyebrow">{register ? "New reader" : "Members"}</p>
          <h1 className="folio-h2 auth-card__title">
            {register ? "Begin your collection." : "Welcome back."}
          </h1>
          <p className="auth-card__dek">
            {register
              ? "Create an account to list the books on your shelf and collect others."
              : "Sign in to list a book or pick up where you left off."}
          </p>

          <form className="auth-form" onSubmit={formik.handleSubmit}>
            {register && (
              <div className="auth-field">
                <label className="auth-field__label" htmlFor="auth-username">
                  User Name
                </label>
                <input
                  id="auth-username"
                  type="text"
                  placeholder="Enter your name"
                  className="field"
                  onChange={formik.handleChange}
                  value={formik.values.username}
                  name="username"
                  aria-invalid={Boolean(formik.errors.username)}
                  aria-describedby={
                    formik.errors.username ? "auth-username-error" : undefined
                  }
                />
                {formik.errors.username && (
                  <p className="auth-field__error" id="auth-username-error">
                    {formik.errors.username}
                  </p>
                )}
              </div>
            )}

            <div className="auth-field">
              <label className="auth-field__label" htmlFor="auth-email">
                Email
              </label>
              <input
                id="auth-email"
                type="email"
                placeholder="Enter your email"
                className="field"
                onChange={formik.handleChange}
                value={formik.values.email}
                name="email"
                aria-invalid={Boolean(formik.errors.email)}
                aria-describedby={
                  formik.errors.email ? "auth-email-error" : undefined
                }
              />
              {formik.errors.email && (
                <p className="auth-field__error" id="auth-email-error">
                  {formik.errors.email}
                </p>
              )}
            </div>

            <div className="auth-field">
              <label className="auth-field__label" htmlFor="auth-password">
                Password
              </label>
              <span className="auth-field__control">
                <input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  className="field"
                  onChange={formik.handleChange}
                  value={formik.values.password}
                  name="password"
                  aria-invalid={Boolean(formik.errors.password)}
                  aria-describedby={
                    formik.errors.password ? "auth-password-error" : undefined
                  }
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="auth-field__toggle"
                >
                  <FontAwesomeIcon
                    icon={showPassword ? faEyeSlash : faEye}
                    aria-hidden="true"
                  />
                </button>
              </span>
              {formik.errors.password && (
                <p className="auth-field__error" id="auth-password-error">
                  {formik.errors.password}
                </p>
              )}
            </div>

            {register && (
              <div className="auth-field">
                <label
                  className="auth-field__label"
                  htmlFor="auth-confirm-password"
                >
                  Confirm Password
                </label>
                <span className="auth-field__control">
                  <input
                    id="auth-confirm-password"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm your password"
                    className="field"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirmation password"
                        : "Show confirmation password"
                    }
                    className="auth-field__toggle"
                  >
                    <FontAwesomeIcon
                      icon={showConfirmPassword ? faEyeSlash : faEye}
                      aria-hidden="true"
                    />
                  </button>
                </span>
              </div>
            )}

            {register && (
              <p className="auth-note">* Never share your password with others</p>
            )}

            {!register && (
              <p className="auth-forgot">
                {/* Non-functional today: no reset endpoint exists. */}
                <a href="#" className="auth-link auth-link--quiet">
                  Forgot Password?
                </a>
              </p>
            )}

            <button type="submit" className="btn btn-primary auth-submit">
              {register ? "Register" : "Login"}
            </button>
          </form>

          <div className="auth-divider">
            <span>or</span>
          </div>

          <div className="auth-google">
            <GoogleLogin
              onSuccess={(credentialResponse) => {
                handleGoogleLogin(credentialResponse);
              }}
              onError={() => {}}
              useOneTap
              theme="outline"
              shape="rectangular"
              size="large"
              text="continue_with"
              width="320"
            />
          </div>

          <p className="auth-switch">
            {register ? (
              <>
                Already have an account?{" "}
                <Link to="/login" className="auth-link">
                  Login
                </Link>
              </>
            ) : (
              <>
                Don&apos;t have an account?{" "}
                <Link to="/signup" className="auth-link">
                  Register
                </Link>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}

export default Auth;
