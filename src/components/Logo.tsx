/* Wordmark logo. Uses the logo uploaded under Admin › Appearance; falls back to /images/logo-bravero.(webp|png). */
export function LogoMark({ className = "", src }: { className?: string; src?: string | null }) {
  if (src) return <img className={"logo-mark " + className} src={src} alt="" aria-hidden="true" />;
  return (
    <picture>
      <source srcSet="/images/logo-bravero.webp" type="image/webp" />
      <img
        className={"logo-mark " + className}
        src="/images/logo-bravero.png"
        alt=""
        aria-hidden="true"
      />
    </picture>
  );
}

export function Logo({ brand = "Bravero Brakes", src }: { brand?: string; src?: string | null }) {
  return (
    <span className="logo-lockup">
      <LogoMark src={src} />
      <span className="sr-only">{brand}</span>
    </span>
  );
}
