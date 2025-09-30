type ArticleIdPillProps = {
  /** Full hex ID (without leading ‘#’) */
  id: string;
  /** Total visible chars (including ellipsis) */
  maxVisibleChars?: number;
};

export const ArticleIdPill = ({ id, maxVisibleChars = 24 }: ArticleIdPillProps) => {
  const display =
    id.length > maxVisibleChars
      ? `${id.slice(0, Math.floor(maxVisibleChars / 2))}…${id.slice(-Math.floor(maxVisibleChars / 2))}`
      : id;

  return (
    <span
      title={id}
      className="
        inline-block
        font-mono
        text-lg
        text-secondary-foreground
        select-none
      "
    >
      #{display}
    </span>
  );
};
