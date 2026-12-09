function Preloader() {
  return (
    <div className="folio-preloader" role="status" aria-live="polite">
      <span className="folio-preloader__mark" aria-hidden="true">
        FOLIO
      </span>
      <span className="folio-preloader__line" aria-hidden="true">
        <span />
      </span>
      <span className="sr-only">Loading FOLIO</span>
    </div>
  );
}

export default Preloader;
