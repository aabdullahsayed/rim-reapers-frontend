
import '@/styles/loader.css'

export default function Loader() {
  return (
    <div className="loader-container" role="status" aria-label="Loading">
      <div className="loader-spinner" aria-hidden="true">
        <span />
      </div>

      <p className="loader-text">
        LOADING<span className="loader-dots">...</span>
      </p>

      <div className="loader-track" aria-hidden="true">
        <span />
      </div>

      <span className="loader-caption">
        RIM REAPERS
      </span>
    </div>
  );
}
