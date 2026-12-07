"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getT, type Lang } from "@/lib/i18n";
import type { VehicleTree } from "@/lib/catalogue";
import { rangeCopy } from "@/lib/range";

export default function RangeFinder({ lang, tree, category }: { lang: Lang; tree: VehicleTree; category: "pads" | "discs" }) {
  const copy = rangeCopy(lang);
  const t = getT(lang, {});
  const router = useRouter();
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [position, setPosition] = useState("");
  const models = make ? Object.keys(tree[make] || {}) : [];
  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!make) return;
    const params = new URLSearchParams({ make, cat: category });
    if (model) params.set("model", model);
    if (position) params.set("pos", position);
    router.push(`/${lang}/part-finder?${params}#results`);
  }
  return <form className="brv-detail-finder" onSubmit={submit}>
    <h2>{copy.find}</h2>
    <div className="brv-detail-finder-row">
      <label>{copy.make}<select required value={make} onChange={(event) => { setMake(event.target.value); setModel(""); }}><option value="">{copy.chooseMake}</option>{Object.keys(tree).map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
      <label>{copy.model}<select value={model} onChange={(event) => setModel(event.target.value)} disabled={!make}><option value="">{copy.chooseModel}</option>{models.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
      <label>{copy.axle}<select value={position} onChange={(event) => setPosition(event.target.value)}><option value="">{copy.any}</option><option value="Front">{t("res.front")}</option><option value="Rear">{t("res.rear")}</option></select></label>
      <button type="submit" disabled={!make}>{copy.search} <span aria-hidden="true">→</span></button>
    </div>
  </form>;
}
