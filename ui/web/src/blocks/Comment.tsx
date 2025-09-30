type CommentItemProps = {
  text: string | null;
  username: string | null;
  createdAt: string;
};

export const CommentItem = ({ text, username, createdAt }: CommentItemProps) => {
  return (
    <div className="flex items-start gap-3 py-3">
      <div className="flex-1 antialiased">
        <p className="font-bold text-xs text-foreground">{username}</p>
        <p className="text-foreground text-sm mt-1 wrap-normal">{text}</p>
        <span className="text-xs text-muted-foreground mt-2">{createdAt || ''}</span>
      </div>
    </div>
  );
};
