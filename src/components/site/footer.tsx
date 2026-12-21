import { Mail } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "./brand-icons";
import { BrandMark } from "./brand-mark";

const iconLink =
  "flex size-11 items-center justify-center rounded-md text-text-secondary transition-colors duration-200 hover:bg-surface-3 hover:text-text-primary";

export function Footer({
  rights,
  emailLabel,
  email,
  githubUrl,
  linkedinUrl,
}: {
  rights: string;
  emailLabel: string;
  email?: string | null;
  githubUrl?: string | null;
  linkedinUrl?: string | null;
}) {
  return (
    <footer className="border-t border-border-token py-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-6 md:flex-row md:justify-between md:px-8">
        <p className="flex items-center gap-2.5 text-sm text-text-secondary">
          <BrandMark className="size-4" />
          <span>
            © {new Date().getFullYear()} Yavuz Çelik. {rights}
          </span>
        </p>
        <div className="flex items-center gap-1">
          {githubUrl ? (
            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className={iconLink}
            >
              <GithubIcon className="size-5" />
            </a>
          ) : null}
          {linkedinUrl ? (
            <a
              href={linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className={iconLink}
            >
              <LinkedinIcon className="size-5" />
            </a>
          ) : null}
          {email ? (
            <a href={`mailto:${email}`} aria-label={emailLabel} className={iconLink}>
              <Mail className="size-5" strokeWidth={1.75} aria-hidden="true" />
            </a>
          ) : null}
        </div>
      </div>
    </footer>
  );
}
