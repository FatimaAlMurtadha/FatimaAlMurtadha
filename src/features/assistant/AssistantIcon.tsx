/**
 * The assistant's mark: a speech bubble with a spark. Drawn in currentColor so
 * it follows the surrounding token colours (launcher, panel avatar, themes).
 * Decorative: always paired with a text label.
 */
export function AssistantIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      width="24"
      height="24"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M7 3h10a4 4 0 0 1 4 4v5a4 4 0 0 1-4 4h-5.5L7 20.5V16a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        className="assistant-icon__spark"
        d="M12 5.6l1.15 2.75 2.75 1.15-2.75 1.15L12 13.4l-1.15-2.75L8.1 9.5l2.75-1.15Z"
        fill="currentColor"
      />
      <circle cx="17" cy="6.4" r="1" fill="currentColor" />
    </svg>
  );
}
