import Link from "next/link";
export default function NotFound() {
  return <section className="section light"><div className="wrap"><h1>404</h1><p>This page could not be found.</p><Link className="btn btn-red" href="/en">Home</Link></div></section>;
}
