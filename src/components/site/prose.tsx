import ReactMarkdown, { type Components } from "react-markdown";

// Proje açıklamalarındaki markdown için ortak stil. Sunucuda render edilir.
const components: Components = {
  h2: ({ children }) => (
    <h2 className="mb-4 mt-10 font-heading text-2xl font-medium tracking-tight text-text-primary first:mt-0">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="mb-3 mt-8 font-heading text-lg font-medium text-text-primary first:mt-0">
      {children}
    </h3>
  ),
  p: ({ children }) => (
    <p className="mb-4 leading-relaxed last:mb-0">{children}</p>
  ),
  ul: ({ children }) => (
    <ul className="mb-4 border-t border-border-token last:mb-0">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="mb-4 list-decimal space-y-2 pl-5 last:mb-0">{children}</ol>
  ),
  li: ({ children }) => (
    <li className="relative border-b border-border-token py-3 pl-6 leading-relaxed before:absolute before:left-0 before:text-text-tertiary before:content-['—']">
      {children}
    </li>
  ),
  code: ({ children }) => (
    <code className="rounded-sm bg-surface-2 px-1.5 py-0.5 font-mono text-[0.875em] text-text-primary">
      {children}
    </code>
  ),
  strong: ({ children }) => (
    <strong className="font-semibold text-text-primary">{children}</strong>
  ),
  a: ({ children, href }) => (
    <a
      href={href}
      className="text-text-primary underline decoration-border-strong underline-offset-4 transition-colors duration-200 hover:decoration-text-primary"
    >
      {children}
    </a>
  ),
};

export function Prose({
  children,
  className = "",
}: {
  children: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <ReactMarkdown components={components}>{children}</ReactMarkdown>
    </div>
  );
}
