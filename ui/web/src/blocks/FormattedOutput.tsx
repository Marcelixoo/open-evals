export const FormattedOutput = ({ children }: { children?: React.ReactNode }) => (
  <pre className="text-xs antialiased text-foreground font-mono whitespace-pre-wrap break-words p-4">
    {children}
  </pre>
);
