/* QuickBooks emblem mark */
const QuickBooksLogo = ({ className = "" }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-label="QuickBooks"
    role="img"
  >
    <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm-1.15 16.95H9.18a4.95 4.95 0 0 1 0-9.9h.72v1.83h-.72a3.12 3.12 0 0 0 0 6.24h.84V9.02h1.83v9.78c0 .58-.47 1.05-1.05 1.05h-.78v-1.83h.83v-1.07zm3.97-.05h-.72v-1.83h.72a3.12 3.12 0 0 0 0-6.24h-.84v6.1h-1.83V5.15c0-.58.47-1.05 1.05-1.05h.78v1.83h-.83v1.07h1.67a4.95 4.95 0 0 1 0 9.9z" />
  </svg>
);

export default QuickBooksLogo;