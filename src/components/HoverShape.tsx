import Link from "next/link";

type Category = { name: string; description: string; href: string };

// Same silhouette as the supplied reference: broad rounded top corners and a stepped lower edge.
const frame = "M230 24H690C748 24 785 65 770 124L676 426C659 479 625 492 575 492H368C341 492 334 461 298 450C284 446 271 446 250 446H105C63 446 43 415 54 375L142 86C158 45 190 24 230 24Z";

export default function HoverShape({ categories }: { categories: Category[] }) {
  return <div className="hover-shape-grid">
    {categories.map((category) => <Link className="hover-shape-card" href={category.href} key={category.href}>
      <span className="hover-shape-copy">
        <strong>{category.name}</strong>
        <span>{category.description}</span>
        <span className="hover-shape-arrow" aria-hidden="true">→</span>
      </span>
      <svg viewBox="0 0 800 500" aria-hidden="true" focusable="false">
        <path className="hover-shape-frame" d={frame} />
        <path className="hover-shape-yellow" pathLength="1" d="M54 375C43 415 63 446 105 446H250C271 446 284 446 298 450C323 458 337 490 368 492" />
      </svg>
    </Link>)}
  </div>;
}
