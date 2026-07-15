import Link from "next/link";

const FOOTER_LINKS = {
  Product: [
    { href: "/explore", label: "Explore Talent" },
    { href: "/register", label: "Post a Project" },
    { href: "/register", label: "Join as a Professional" },
  ],
  Company: [
    { href: "/about", label: "About" },
    { href: "/blog", label: "Blog" },
    { href: "/contact", label: "Contact" },
  ],
  Legal: [
    { href: "/privacy", label: "Privacy Policy" },
    { href: "/terms", label: "Terms of Service" },
  ],
};

export function Footer() {
  return (
    <footer className="border-t border-border bg-paper">
      <div className="mx-auto max-w-7xl px-6 py-14">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-4">
          <div className="col-span-2 md:col-span-1">
            <p className="font-display text-lg font-semibold text-text-primary">
              SkillBridge <span className="text-brand">AI</span>
            </p>
            <p className="mt-3 max-w-xs text-sm text-text-muted">
              Connecting SMEs with verified digital talent — powered by AI matching.
            </p>
          </div>
          {Object.entries(FOOTER_LINKS).map(([heading, links]) => (
            <div key={heading}>
              <p className="text-sm font-semibold text-text-primary">{heading}</p>
              <ul className="mt-3 space-y-2.5">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-text-muted transition-colors hover:text-text-primary"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border pt-8 text-xs text-text-muted md:flex-row">
          <p>&copy; {new Date().getFullYear()} SkillBridge AI. All rights reserved.</p>
          <p>Based in Helsinki, Finland 🇫🇮</p>
        </div>
      </div>
    </footer>
  );
}
