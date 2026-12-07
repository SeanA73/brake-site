import Link from "next/link";
import { listNews } from "@/lib/catalogue";
import { Shell, type AdminSP } from "../shell";

export default async function News({ searchParams }: { searchParams: AdminSP }) {
  const list = await listNews(500, true);
  return (
    <Shell title="News" sp={await searchParams} actions={<Link className="btn btn-red btn-sm" href="/admin/news/new">+ New article</Link>}>
      <div className="tbl-wrap"><table className="atable">
        <thead><tr><th>Date</th><th>Title</th><th>Tag</th><th>Languages</th><th>Status</th></tr></thead>
        <tbody>{list.map((n) => (
          <tr key={n.id}><td>{n.published_at}</td><td><Link href={`/admin/news/${n.id}`}>{n.title.en}</Link></td><td>{n.tag}</td>
            <td>{["en", "fr", "ar", "it"].filter((l) => n.title[l]).join(", ").toUpperCase()}</td><td>{n.published ? <span className="pill-s">Published</span> : <span className="pill-s off">Draft</span>}</td></tr>
        ))}</tbody>
      </table></div>
    </Shell>
  );
}
