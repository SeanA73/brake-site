import Link from "next/link";
import { notFound } from "next/navigation";
import { getNews, type News } from "@/lib/catalogue";
import ConfirmButton from "@/components/ConfirmButton";
import ActionForm from "@/components/ActionForm";
import { Shell, type AdminSP } from "../../shell";
import { saveNews, deleteNews } from "../../actions";

export default async function EditNews({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: AdminSP }) {
  const { id } = await params;
  const n: Partial<News> | null = id === "new" ? { tag: "new", published: true, title: {}, body: {}, published_at: new Date().toISOString().slice(0, 10) } : await getNews({ id: Number(id) });
  if (!n) notFound();
  const langs: [string, string, "ltr" | "rtl"][] = [["en", "English", "ltr"], ["fr", "French", "ltr"], ["ar", "Arabic", "rtl"], ["it", "Italian", "ltr"]];
  return (
    <Shell title={id === "new" ? "New article" : n.title!.en} sp={await searchParams}>
      <ActionForm action={saveNews}>
        <input type="hidden" name="id" value={id === "new" ? "" : id} />
        <div className="afs"><div className="ag">
          <div className="field"><label htmlFor="tag">Tag</label><select className="input" id="tag" name="tag" defaultValue={n.tag}><option value="new">New parts</option><option value="events">Events</option><option value="tips">Tips</option></select></div>
          <div className="field"><label htmlFor="published_at">Date</label><input className="input" type="date" id="published_at" name="published_at" defaultValue={n.published_at} /></div>
          <div className="field"><label htmlFor="slug">Web address (optional)</label><input className="input" id="slug" name="slug" defaultValue={n.slug} placeholder="made from the English title" /></div>
          <label className="check"><input type="checkbox" name="published" defaultChecked={n.published} /> Published</label>
          <div className="field wide"><label htmlFor="image">Image (JPG, PNG or WebP)</label>
            {n.image && <span className="note"><a href={n.image} target="_blank" rel="noopener">Current image</a> · <label><input type="checkbox" name="remove_image" /> remove</label></span>}
            <input type="hidden" name="cur_image" value={n.image || ""} /><input className="input" id="image" name="image" type="file" accept="image/jpeg,image/png,image/webp" />
          </div>
        </div></div>
        {langs.map(([l, label, dir]) => (
          <div key={l} className="afs"><h2>{label}{l === "en" ? " (required)" : l === "it" ? " (required to show on Italian pages)" : " (optional: falls back to English)"}</h2>
            <div className="field"><label htmlFor={"title_" + l}>Title</label><input className="input" dir={dir} id={"title_" + l} name={"title_" + l} defaultValue={n.title?.[l] || ""} required={l === "en"} /></div>
            <div className="field"><label htmlFor={"body_" + l}>Text (leave an empty line between paragraphs)</label><textarea className="input" dir={dir} id={"body_" + l} name={"body_" + l} rows={10} defaultValue={n.body?.[l] || ""} required={l === "en"} /></div>
          </div>
        ))}
        <div className="row-acts"><button className="btn btn-red" type="submit">Save article</button><Link className="btn btn-ghost" href="/admin/news">Cancel</Link></div>
      </ActionForm>
      {id !== "new" && <form action={deleteNews} style={{ marginTop: 24 }}><input type="hidden" name="id" value={id} /><ConfirmButton message="Delete this article?">Delete article</ConfirmButton></form>}
    </Shell>
  );
}
