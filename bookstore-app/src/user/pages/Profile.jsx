import { useEffect, useRef, useState } from "react";
import UserHeader from "../components/UserHeader";
import {
  faBookOpen,
  faUser,
  faPenToSquare,
  faTrashCan,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlus, faXmark } from "@fortawesome/free-solid-svg-icons";
import axiosInstance from "../../api/axiosInstance";
import {
  addBookAPI,
  bookAbstractAPI,
  getBoughtBooksAPI,
  getUserBooksAPI,
  removeBookAPI,
} from "../../services/allApi";
import { toast } from "react-toastify";
import EditProfile from "../components/EditProfile";
import useDebounce from "../../hooks/useDebounce";
import "./Profile.css";

// Listing states are exactly the values the book model stores. The chip tones
// match the shared `.folio-chip` vocabulary used on the book detail page, and
// `pending` deliberately stays neutral there too.
const listingChips = {
  approved: { label: "Approved", tone: "available" },
  pending: { label: "Pending", tone: "" },
  sold: { label: "Sold", tone: "sold" },
  rejected: { label: "Rejected", tone: "sold" },
};

const chipForStatus = (status) => listingChips[status] || listingChips.pending;

const formatPrice = (value) => {
  const amount = Number(value);
  return amount.toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  });
};

function Profile() {
  const [sellBookStatus, setSellBookStatus] = useState(true);
  const [bookStatus, setBookStatus] = useState(false);
  const [purchaseStatus, setPurchaseStatus] = useState(false);
  const [user, setUser] = useState(null);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [isAddingBook, setIsAddingBook] = useState(false);
  const [bookAbstract, setBookAbstract] = useState("");
  // Title whose abstract request has already settled; "generating" is derived
  // from it so the effect never writes state synchronously.
  const [resolvedAbstractTitle, setResolvedAbstractTitle] = useState("");
  const [bookTitle, setBookTitle] = useState("");
  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [uploadedImagePreviews, setUploadedImagePreviews] = useState([]);
  const [uploadedImages, setUploadedImages] = useState([]);
  const uploadInputRef = useRef(null);
  const [uploadedBooks, setUploadedBooks] = useState([]);
  const [deletingBookId, setDeletingBookId] = useState(null);
  const [isLoadingUploadedBooks, setIsLoadingUploadedBooks] = useState(true);
  const [uploadedBooksLoadFailed, setUploadedBooksLoadFailed] = useState(false);
  const [boughtBooks, setBoughtBooks] = useState([]);
  const [isLoadingBoughtBooks, setIsLoadingBoughtBooks] = useState(true);
  const [boughtBooksLoadFailed, setBoughtBooksLoadFailed] = useState(false);

  const debouncedTitleSearch = useDebounce(bookTitle, 500);
  const isGeneratingAbstract =
    bookTitle.trim() !== "" && resolvedAbstractTitle !== bookTitle.trim();
  const hasDuplicateTitle =
    debouncedTitleSearch.trim() !== "" &&
    uploadedBooks.some(
      (book) => book.title.trim() === debouncedTitleSearch.trim(),
    );

  const clearBookForm = (form) => {
    form.reset();
    setBookTitle("");
    setBookAbstract("");
    setResolvedAbstractTitle("");
    setCoverImageUrl("");
    uploadedImages.forEach(({ url }) => URL.revokeObjectURL(url));
    setUploadedImages([]);
    setUploadedImagePreviews([]);
    if (uploadInputRef.current) uploadInputRef.current.value = "";
  };

  const handleTitleChange = (value) => {
    setBookTitle(value);
    if (!value.trim()) {
      setBookAbstract("");
      setResolvedAbstractTitle("");
    }
  };

  useEffect(() => {
    const title = debouncedTitleSearch.trim();
    if (!title) return;

    let isCurrentRequest = true;

    const generateBookAbstract = async () => {
      try {
        const response = await bookAbstractAPI(title);
        if (isCurrentRequest) {
          setBookAbstract(response.data.content);
          setResolvedAbstractTitle(title);
        }
      } catch (error) {
        if (isCurrentRequest) {
          setResolvedAbstractTitle(title);
          toast.error(
            error?.response?.data?.message ||
              "Could not generate the book abstract.",
          );
        }
      }
    };

    generateBookAbstract();
    return () => {
      isCurrentRequest = false;
    };
  }, [debouncedTitleSearch]);

  useEffect(() => {
    const syncUser = () => {
      try {
        const savedUser = JSON.parse(sessionStorage.getItem("user") || "null");
        setUser(savedUser);
      } catch {
        sessionStorage.removeItem("user");
        setUser(null);
      }
    };
    syncUser();
    getUserBooksAPI()
      .then((res) => {
        if (res.status === 200) {
          setUploadedBooks(res.data);
        } else {
          setUploadedBooksLoadFailed(true);
          toast.error("Could not load your uploaded books.");
        }
      })
      .catch(() => {
        setUploadedBooksLoadFailed(true);
        toast.error("Could not load your uploaded books.");
      })
      .finally(() => setIsLoadingUploadedBooks(false));
    getBoughtBooksAPI()
      .then((res) => {
        if (res.status === 200) {
          setBoughtBooks(res.data);
        } else {
          setBoughtBooksLoadFailed(true);
          toast.error("Could not load your purchased books.");
        }
      })
      .catch(() => {
        setBoughtBooksLoadFailed(true);
        toast.error("Could not load your purchased books.");
      })
      .finally(() => setIsLoadingBoughtBooks(false));
    window.addEventListener("auth-change", syncUser);
    return () => window.removeEventListener("auth-change", syncUser);
  }, []);

  const profileImage = user?.picture
    ? user.picture.startsWith("http")
      ? user.picture
      : `${axiosInstance.defaults.baseURL}/uploads/${user.picture.replace(/^\/+/, "").replace(/^uploads\//, "")}`
    : "";

  const handleProfileSaved = (updatedUser) => {
    sessionStorage.setItem("user", JSON.stringify(updatedUser));
    setUser(updatedUser);
    setShowEditProfile(false);
    window.dispatchEvent(new Event("auth-change"));
  };

  const handleAddBook = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;

    const requiredFields = Array.from(form.querySelectorAll("[required]"));
    if (requiredFields.some((field) => !field.value.trim())) {
      toast.error("Please fill in every book detail before submitting.");
      return;
    }
    if (uploadedImages.length === 0) {
      toast.error("Please upload at least one book image before submitting.");
      return;
    }

    setIsAddingBook(true);
    const formData = new FormData(form);
    uploadedImages.forEach(({ file }) => formData.append("uploadImages", file));
    try {
      const response = await addBookAPI(formData);
      if (response?.status >= 200 && response?.status < 300) {
        toast.success("Book added successfully.");
        setUploadedBooks((currentBooks) => [response.data, ...currentBooks]);
        clearBookForm(form);
      } else {
        toast.error(
          response?.response?.data?.message ||
            (typeof response?.response?.data === "string"
              ? response.response.data
              : "") ||
            "Could not add the book. Please try again.",
        );
      }
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
          (typeof error?.response?.data === "string"
            ? error.response.data
            : "") ||
          "Could not add the book. Please try again.",
      );
    } finally {
      setIsAddingBook(false);
    }
  };

  const handleImageSelection = (event) => {
    const selectedFiles = Array.from(event.target.files || []);
    const availableSlots = 3 - uploadedImages.length;
    if (selectedFiles.length > availableSlots) {
      toast.warning(
        availableSlots === 0
          ? "You can upload a maximum of 3 images. Remove an image before adding another."
          : `You can add ${availableSlots} more image${availableSlots === 1 ? "" : "s"}. Select 3 images or fewer in total.`,
      );
      event.target.value = "";
      return;
    }
    const nextFiles = selectedFiles.map((file) => ({
      file,
      name: file.name,
      url: URL.createObjectURL(file),
    }));
    setUploadedImages((current) => [...current, ...nextFiles]);
    setUploadedImagePreviews((current) => [...current, ...nextFiles]);
    event.target.value = "";
  };

  const handleRemoveImage = (imageUrl) => {
    const image = uploadedImages.find((item) => item.url === imageUrl);
    if (image) URL.revokeObjectURL(image.url);
    setUploadedImages((current) =>
      current.filter((item) => item.url !== imageUrl),
    );
    setUploadedImagePreviews((current) =>
      current.filter((item) => item.url !== imageUrl),
    );
  };

  const removeBook = async (id, title) => {
    if (!window.confirm(`Delete "${title}"? This action cannot be undone.`)) {
      return;
    }

    setDeletingBookId(id);
    try {
      const response = await removeBookAPI(id);
      if (response?.status >= 200 && response?.status < 300) {
        setUploadedBooks((currentBooks) =>
          currentBooks.filter((book) => book._id !== id),
        );
        toast.success("Book removed successfully.");
      } else {
        const errorData = response?.response?.data;
        toast.error(
          errorData?.message ||
            (typeof errorData === "string" ? errorData : "") ||
            "Could not remove the book. Please try again.",
        );
      }
    } catch (error) {
      const errorData = error?.response?.data;
      toast.error(
        errorData?.message ||
          (typeof errorData === "string" ? errorData : "") ||
          "Could not remove the book. Please try again.",
      );
    } finally {
      setDeletingBookId(null);
    }
  };

  const activeTab = sellBookStatus ? "sell" : bookStatus ? "books" : "purchases";
  const profileTabs = [
    { key: "sell", label: "Sell Book" },
    { key: "books", label: "Book Status" },
    { key: "purchases", label: "Purchase Status" },
  ];

  const selectTab = (tab) => {
    setSellBookStatus(tab === "sell");
    setBookStatus(tab === "books");
    setPurchaseStatus(tab === "purchases");
  };

  const handleTabKeyDown = (event) => {
    const currentIndex = profileTabs.findIndex((tab) => tab.key === activeTab);
    let nextIndex = null;
    if (event.key === "ArrowRight") {
      nextIndex = (currentIndex + 1) % profileTabs.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (currentIndex - 1 + profileTabs.length) % profileTabs.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = profileTabs.length - 1;
    }
    if (nextIndex === null) return;
    event.preventDefault();
    const nextTab = profileTabs[nextIndex];
    selectTab(nextTab.key);
    document.getElementById(`profile-tab-${nextTab.key}`)?.focus();
  };

  return (
    <div className="profile-page">
      <UserHeader />

      <div className="profile-band" aria-hidden="true" />

      <div className="folio-container">
        <section className="profile-identity">
          <div className="profile-avatar">
            {profileImage ? (
              <img src={profileImage} alt="Profile" />
            ) : (
              <FontAwesomeIcon
                icon={faUser}
                aria-hidden="true"
                className="profile-avatar__icon"
              />
            )}
          </div>

          <div className="profile-identity__body">
            <h1 className="profile-name">{user?.username}</h1>
            {user?.email && <p className="profile-email">{user.email}</p>}
            {user?.bio && <p className="profile-bio">{user.bio}</p>}
          </div>

          <button
            type="button"
            onClick={() => setShowEditProfile(true)}
            className="btn btn-outline profile-edit"
          >
            <FontAwesomeIcon icon={faPenToSquare} aria-hidden="true" />
            Edit Profile
          </button>
        </section>

        <div
          className="profile-tabs"
          role="tablist"
          aria-label="Profile sections"
          onKeyDown={handleTabKeyDown}
        >
          {profileTabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              id={`profile-tab-${tab.key}`}
              aria-selected={activeTab === tab.key}
              aria-controls={`profile-panel-${tab.key}`}
              tabIndex={activeTab === tab.key ? 0 : -1}
              onClick={() => selectTab(tab.key)}
              className="profile-tab"
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="profile-panels">
          {sellBookStatus && (
            <div
              className="profile-sell"
              role="tabpanel"
              id="profile-panel-sell"
              aria-labelledby="profile-tab-sell"
            >
              <div className="profile-panel__head">
                <div>
                  <h2 className="folio-h2 profile-panel__title">
                    Book Details
                  </h2>
                  <p className="profile-panel__dek">
                    Add the details of the book you want to sell.
                  </p>
                </div>
              </div>

              <form className="profile-form" onSubmit={handleAddBook}>
                <div className="profile-form__grid">
                  {[
                    ["Title", "Book title", "text"],
                    ["Author", "Author name", "text"],
                    ["Publisher", "Publisher", "text"],
                    ["Language", "e.g. English", "text"],
                    ["ISBN", "ISBN number", "text"],
                    ["Category", "e.g. Fiction", "text"],
                    ["Pages", "Number of pages", "number"],
                    ["Price", "Price", "number"],
                    ["Discount price", "Optional discounted price", "number"],
                    ["Cover image URL", "https://...", "url"],
                  ].map(([label, placeholder, type]) => (
                    <label key={label} className="profile-field">
                      <span className="profile-field__label">{label}</span>
                      <input
                        type={type}
                        name={
                          label === "Discount price"
                            ? "discountPrice"
                            : label === "Cover image URL"
                              ? "CoverImageUrl"
                              : label.toLowerCase()
                        }
                        placeholder={placeholder}
                        value={
                          label === "Cover image URL"
                            ? coverImageUrl
                            : label === "Title"
                              ? bookTitle
                              : undefined
                        }
                        onChange={(event) => {
                          if (label === "Cover image URL") {
                            setCoverImageUrl(event.target.value);
                          } else if (label === "Title") {
                            handleTitleChange(event.target.value);
                          }
                        }}
                        min={type === "number" ? "0" : undefined}
                        required
                        className="field"
                      />
                    </label>
                  ))}

                  {hasDuplicateTitle && (
                    <p
                      className="profile-warning profile-field--wide"
                      role="status"
                    >
                      You have already listed a book with this title.
                    </p>
                  )}

                  <label className="profile-field profile-field--wide">
                    <span className="profile-field__label">Abstract</span>
                    <textarea
                      name="abstract"
                      placeholder={
                        isGeneratingAbstract
                          ? "Generating abstract..."
                          : "What should readers know about this book?"
                      }
                      rows="4"
                      required
                      value={bookAbstract}
                      onChange={(event) => setBookAbstract(event.target.value)}
                      className="field profile-textarea"
                    />
                  </label>

                  <div className="profile-field profile-field--wide">
                    <div className="profile-uploader">
                      {uploadedImagePreviews.map((image) => (
                        <div key={image.url} className="profile-thumb">
                          <img src={image.url} alt={image.name} />
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(image.url)}
                            aria-label={`Remove ${image.name}`}
                            className="profile-thumb__remove"
                          >
                            <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
                          </button>
                        </div>
                      ))}
                      {uploadedImages.length < 3 && (
                        <label
                          htmlFor="book-cover"
                          className="profile-thumb profile-thumb--add"
                          title="Add images"
                        >
                          <FontAwesomeIcon icon={faPlus} aria-hidden="true" />
                          <span className="sr-only">Add images</span>
                        </label>
                      )}
                    </div>
                    <p className="profile-uploader__count">
                      {uploadedImages.length} of 3 images selected
                    </p>
                    <input
                      type="file"
                      id="book-cover"
                      ref={uploadInputRef}
                      multiple
                      max="3"
                      onChange={handleImageSelection}
                      accept="image/*"
                      className="sr-only"
                    />
                  </div>

                  {coverImageUrl && (
                    <div className="profile-field profile-field--wide">
                      <p className="profile-field__label">Cover URL preview</p>
                      <div className="profile-cover-preview">
                        <img
                          src={coverImageUrl}
                          alt="Book cover from URL"
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                          }}
                          onLoad={(event) => {
                            event.currentTarget.style.display = "block";
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="profile-form__actions">
                  <button
                    type="button"
                    onClick={(event) => clearBookForm(event.currentTarget.form)}
                    className="btn btn-outline"
                  >
                    Clear form
                  </button>
                  <button
                    type="submit"
                    disabled={isAddingBook}
                    className="btn btn-primary"
                  >
                    {isAddingBook ? "Adding..." : "Add Book"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {bookStatus && (
            <div
              className="profile-panel"
              role="tabpanel"
              id="profile-panel-books"
              aria-labelledby="profile-tab-books"
            >
              <div className="profile-panel__head">
                <div>
                  <h2 className="folio-h2 profile-panel__title">
                    Your listed books
                  </h2>
                  <p className="profile-panel__dek">
                    Review the books you have put up for sale and their approval
                    status.
                  </p>
                </div>
                {!isLoadingUploadedBooks && uploadedBooks.length > 0 && (
                  <span className="profile-count">
                    {uploadedBooks.length}{" "}
                    {uploadedBooks.length === 1 ? "book" : "books"}
                  </span>
                )}
              </div>

              {isLoadingUploadedBooks ? (
                <div className="profile-state" role="status">
                  Loading your books...
                </div>
              ) : uploadedBooksLoadFailed ? (
                <div className="profile-state profile-state--error">
                  <h3>Your books couldn&apos;t be loaded</h3>
                  <p>
                    Please check your connection and refresh the page to try
                    again.
                  </p>
                </div>
              ) : uploadedBooks.length === 0 ? (
                <div className="profile-empty">
                  <span className="profile-empty__icon">
                    <FontAwesomeIcon icon={faBookOpen} aria-hidden="true" />
                  </span>
                  <h3>You haven&apos;t listed any books yet</h3>
                  <p>
                    Books you add for sale will appear here, along with their
                    review status.
                  </p>
                  <button
                    type="button"
                    onClick={() => selectTab("sell")}
                    className="btn btn-primary"
                  >
                    List your first book
                  </button>
                </div>
              ) : (
                <div className="profile-books">
                  {uploadedBooks.map((book) => {
                    const chip = chipForStatus(
                      (book.status || "pending").toLowerCase(),
                    );
                    const imageUrl =
                      book.CoverImageUrl ||
                      (book.uploadImages?.[0]
                        ? `${axiosInstance.defaults.baseURL}/uploads/${book.uploadImages[0]}`
                        : "");

                    return (
                      <article key={book._id} className="profile-book">
                        <div className="profile-book__media">
                          <div className="book-cover">
                            {imageUrl ? (
                              <>
                                <img
                                  src={imageUrl}
                                  alt={`${book.title} cover`}
                                />
                                <span className="book-cover__edge" />
                              </>
                            ) : (
                              <div className="book-cover__placeholder">
                                <FontAwesomeIcon
                                  icon={faBookOpen}
                                  aria-hidden="true"
                                />
                                <span>No cover image</span>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="profile-book__body">
                          <div className="profile-book__top">
                            <div>
                              <h3 className="profile-book__title">
                                {book.title}
                              </h3>
                              <p className="profile-book__author">
                                by {book.author}
                              </p>
                            </div>
                            <div className="profile-book__tools">
                              <span
                                className={`folio-chip${chip.tone ? ` folio-chip--${chip.tone}` : ""}`}
                              >
                                {chip.label}
                              </span>
                              <button
                                type="button"
                                onClick={() => removeBook(book._id, book.title)}
                                disabled={deletingBookId !== null}
                                aria-label={`Delete ${book.title}`}
                                className="btn profile-delete"
                              >
                                <FontAwesomeIcon
                                  icon={faTrashCan}
                                  aria-hidden="true"
                                />
                                {deletingBookId === book._id
                                  ? "Deleting..."
                                  : "Delete"}
                              </button>
                            </div>
                          </div>

                          <div className="profile-book__meta">
                            <span className="profile-book__price">
                              {formatPrice(book.price)}
                            </span>
                            {book.discountPrice != null && (
                              <span>
                                Discount price: {formatPrice(book.discountPrice)}
                              </span>
                            )}
                            {book.category && (
                              <span className="profile-book__tag">
                                {book.category}
                              </span>
                            )}
                          </div>

                          {book.abstract && (
                            <p className="profile-book__abstract line-clamp-3">
                              {book.abstract}
                            </p>
                          )}

                          {(book.publisher || book.pages || book.language) && (
                            <div className="profile-book__specs">
                              {book.publisher && (
                                <span>Publisher: {book.publisher}</span>
                              )}
                              {book.pages && <span>{book.pages} pages</span>}
                              {book.language && <span>{book.language}</span>}
                            </div>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {purchaseStatus && (
            <div
              className="profile-panel"
              role="tabpanel"
              id="profile-panel-purchases"
              aria-labelledby="profile-tab-purchases"
            >
              <div className="profile-panel__head">
                <div>
                  <h2 className="folio-h2 profile-panel__title">
                    Your purchased books
                  </h2>
                  <p className="profile-panel__dek">
                    Books you have purchased from other sellers.
                  </p>
                </div>
                {!isLoadingBoughtBooks &&
                  !boughtBooksLoadFailed &&
                  boughtBooks.length > 0 && (
                    <span className="profile-count">
                      {boughtBooks.length}{" "}
                      {boughtBooks.length === 1 ? "book" : "books"}
                    </span>
                  )}
              </div>

              {isLoadingBoughtBooks ? (
                <div className="profile-state" role="status">
                  Loading your purchases...
                </div>
              ) : boughtBooksLoadFailed ? (
                <div className="profile-state profile-state--error">
                  <h3>Your purchases couldn&apos;t be loaded</h3>
                  <p>
                    Please check your connection and refresh the page to try
                    again.
                  </p>
                </div>
              ) : boughtBooks.length === 0 ? (
                <div className="profile-empty">
                  <span className="profile-empty__icon">
                    <FontAwesomeIcon icon={faBookOpen} aria-hidden="true" />
                  </span>
                  <h3>No purchases yet</h3>
                  <p>Books you purchase will appear here.</p>
                </div>
              ) : (
                <div className="profile-books">
                  {boughtBooks.map((book) => {
                    const imageUrl = book.CoverImageUrl
                      ? book.CoverImageUrl
                      : book.uploadImages?.[0]
                        ? `${axiosInstance.defaults.baseURL}/uploads/${book.uploadImages[0]}`
                        : "";

                    return (
                      <article key={book._id} className="profile-book">
                        <div className="profile-book__media">
                          <div className="book-cover">
                            {imageUrl ? (
                              <>
                                <img
                                  src={imageUrl}
                                  alt={`${book.title} cover`}
                                />
                                <span className="book-cover__edge" />
                              </>
                            ) : (
                              <div className="book-cover__placeholder">
                                <FontAwesomeIcon
                                  icon={faBookOpen}
                                  aria-hidden="true"
                                />
                                <span>No cover image</span>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="profile-book__body">
                          <div className="profile-book__top">
                            <div>
                              <h3 className="profile-book__title">
                                {book.title}
                              </h3>
                              <p className="profile-book__author">
                                by {book.author}
                              </p>
                            </div>
                            <div className="profile-book__tools">
                              <span className="folio-chip folio-chip--available">
                                Purchased
                              </span>
                            </div>
                          </div>

                          <div className="profile-book__meta">
                            <span className="profile-book__price">
                              {formatPrice(book.price)}
                            </span>
                            {book.category && (
                              <span className="profile-book__tag">
                                {book.category}
                              </span>
                            )}
                          </div>

                          {book.abstract && (
                            <p className="profile-book__abstract line-clamp-3">
                              {book.abstract}
                            </p>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {showEditProfile && (
        <EditProfile
          user={user}
          onClose={() => setShowEditProfile(false)}
          onSaved={handleProfileSaved}
        />
      )}
    </div>
  );
}

export default Profile;
