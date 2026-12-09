import { useEffect, useRef, useState } from "react";
import { faPenToSquare, faUser, faXmark } from "@fortawesome/free-solid-svg-icons";
import { faEye, faEyeSlash } from "@fortawesome/free-regular-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { updateUserProfileAPI } from "../../services/allApi";
import axiosInstance from "../../api/axiosInstance";
import { toast } from "react-toastify";
import "./EditProfile.css";

function EditProfile({ user, onClose, onSaved }) {
  const [username, setUsername] = useState(user?.username || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [previewUrl, setPreviewUrl] = useState("");
  const dialogRef = useRef(null);
  const usernameRef = useRef(null);
  const onCloseRef = useRef(onClose);

  const currentPicture = user?.picture
    ? user.picture.startsWith("http")
      ? user.picture
      : `${axiosInstance.defaults.baseURL}/uploads/${user.picture.replace(/^\/+/, "").replace(/^uploads\//, "")}`
    : "";
  const profilePreview = previewUrl || currentPicture;

  const handlePictureChange = (event) => {
    const file = event.target.files?.[0] || null;
    setPicture(file);
    setPreviewUrl((previousUrl) => {
      if (previousUrl) URL.revokeObjectURL(previousUrl);
      return file ? URL.createObjectURL(file) : "";
    });
  };
  const [picture, setPicture] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const saveProfile = async (event) => {
    event.preventDefault();
    if (!user?._id || !sessionStorage.getItem("token")) {
      setSaveError("Please log in again before editing your profile.");
      return;
    }
    if (!username.trim()) {
      setSaveError("Username is required.");
      return;
    }
    if (password !== confirmPassword) {
      setSaveError("Passwords do not match.");
      return;
    }

    setSaving(true);
    setSaveError("");
    const formData = new FormData();
    formData.append("username", username.trim());
    formData.append("bio", bio.trim());
    if (password) formData.append("password", password);
    if (picture) formData.append("picture", picture);

    try {
      const result = await updateUserProfileAPI(user._id, formData);
      if (!result.status || result.status < 200 || result.status >= 300) {
        const error = result.response?.data?.message || result.response?.data;
        setSaveError(typeof error === "string" ? error : "Could not save your profile. Please try again.");
        return;
      }
      onSaved(result.data);
      toast.success("Profile updated successfully.");
    } catch (error) {
      setSaveError(error.response?.data?.message || "Could not save your profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // Modal behavior: scroll lock, initial focus, Escape close, Tab trap and
  // focus restoration. Field names, validation order and payload are unchanged.
  useEffect(() => {
    const previouslyFocused = document.activeElement;
    const { body } = document;
    const previousOverflow = body.style.overflow;
    body.style.overflow = "hidden";

    const dialog = dialogRef.current;
    const getFocusable = () =>
      dialog
        ? Array.from(
            dialog.querySelectorAll(
              'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
            ),
          )
        : [];

    const initialTarget = usernameRef.current || dialog;
    initialTarget?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab") return;

      const items = getFocusable();
      if (items.length === 0) {
        event.preventDefault();
        return;
      }

      const firstItem = items[0];
      const lastItem = items[items.length - 1];
      const activeElement = document.activeElement;

      if (!dialog?.contains(activeElement)) {
        event.preventDefault();
        firstItem.focus();
        return;
      }
      if (event.shiftKey && activeElement === firstItem) {
        event.preventDefault();
        lastItem.focus();
      } else if (!event.shiftKey && activeElement === lastItem) {
        event.preventDefault();
        firstItem.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      body.style.overflow = previousOverflow;
      if (previouslyFocused instanceof HTMLElement) {
        previouslyFocused.focus();
      }
    };
  }, []);

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  return (
    <div
      className="edit-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-profile-title"
        tabIndex={-1}
        className="edit-dialog"
      >
        <header className="edit-header">
          <div>
            <p className="eyebrow">Account</p>
            <h2 id="edit-profile-title" className="edit-title">
              Edit profile
            </h2>
            <p className="edit-dek">
              Update your name, password, bio, or profile picture.
            </p>
          </div>
          <button
            type="button"
            aria-label="Close edit profile"
            onClick={onClose}
            className="edit-close"
          >
            <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
          </button>
        </header>

        <form onSubmit={saveProfile} className="edit-form">
          <div className="edit-avatar">
            <div className="edit-avatar__wrap">
              <div className="edit-avatar__frame">
                {profilePreview ? (
                  <img src={profilePreview} alt="Profile preview" />
                ) : (
                  <FontAwesomeIcon icon={faUser} aria-hidden="true" />
                )}
              </div>
              <label
                htmlFor="edit-profile-picture"
                aria-label="Change profile picture"
                className="edit-avatar__button"
              >
                <FontAwesomeIcon icon={faPenToSquare} aria-hidden="true" />
              </label>
              <input
                id="edit-profile-picture"
                type="file"
                accept="image/*"
                onChange={handlePictureChange}
                className="sr-only"
              />
            </div>
          </div>

          <label className="edit-field">
            <span className="edit-field__label">Username</span>
            <input
              ref={usernameRef}
              type="text"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              required
              maxLength="50"
              className="field"
            />
          </label>

          <label className="edit-field">
            <span className="edit-field__label">
              New password{" "}
              <span className="edit-field__hint">
                (leave blank to keep current)
              </span>
            </span>
            <span className="edit-field__control">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="new-password"
                className="field"
              />
              <button
                type="button"
                onClick={() => setShowPassword((shown) => !shown)}
                aria-label={showPassword ? "Hide new password" : "Show new password"}
                className="edit-field__toggle"
              >
                <FontAwesomeIcon
                  icon={showPassword ? faEyeSlash : faEye}
                  aria-hidden="true"
                />
              </button>
            </span>
          </label>

          <label className="edit-field">
            <span className="edit-field__label">Confirm new password</span>
            <span className="edit-field__control">
              <input
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                autoComplete="new-password"
                className="field"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((shown) => !shown)}
                aria-label={
                  showConfirmPassword
                    ? "Hide confirmation password"
                    : "Show confirmation password"
                }
                className="edit-field__toggle"
              >
                <FontAwesomeIcon
                  icon={showConfirmPassword ? faEyeSlash : faEye}
                  aria-hidden="true"
                />
              </button>
            </span>
          </label>

          <label className="edit-field">
            <span className="edit-field__label">Bio</span>
            <textarea
              value={bio}
              onChange={(event) => setBio(event.target.value)}
              rows="4"
              maxLength="500"
              placeholder="Tell readers a little about yourself"
              className="field edit-textarea"
            />
          </label>

          {saveError && (
            <p role="alert" className="edit-error">
              {saveError}
            </p>
          )}

          <div className="edit-actions">
            <button type="button" onClick={onClose} className="btn btn-outline">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn btn-primary">
              {saving ? "Saving…" : "Save"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default EditProfile;
