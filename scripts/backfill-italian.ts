import "./env";
import { readFileSync } from "node:fs";
import { sql } from "../src/lib/db";

const names: Record<string, string> = {
  "Brake pad set": "Kit pastiglie freno",
  "Ceramic brake pad set": "Kit pastiglie freno ceramiche",
  "Ceramic heavy duty pad set": "Kit pastiglie freno ceramiche per impieghi gravosi",
  "Sport brake pad set": "Kit pastiglie freno Sport",
  "Heavy duty brake pad set": "Kit pastiglie freno per impieghi gravosi",
  "Vented brake disc": "Disco freno ventilato",
  "Heavy duty vented disc": "Disco freno ventilato per impieghi gravosi",
  "Coated vented disc": "Disco freno ventilato rivestito",
  "Coated solid disc": "Disco freno pieno rivestito",
  "Drilled & slotted disc": "Disco freno forato e scanalato",
  "Slotted heavy duty disc": "Disco freno scanalato per impieghi gravosi",
  "Solid brake disc": "Disco freno pieno",
};

(async () => {
  let products = 0;
  for (const [english, italian] of Object.entries(names)) {
    const rows = await sql`update products set name_it = ${italian} where name_en = ${english} and nullif(trim(name_it), '') is null returning id`;
    products += rows.length;
  }
  const news = JSON.parse(readFileSync(new URL("../data/news.json", import.meta.url), "utf8")) as { id: string; title: Record<string, string>; body: Record<string, string> }[];
  const article = news.find((item) => item.id === "pad-wear-signs")!;
  await sql`update news set
    title = title || jsonb_build_object('it', coalesce(nullif(title->>'it', ''), ${article.title.it})),
    body = body || jsonb_build_object('it', coalesce(nullif(body->>'it', ''), ${article.body.it}))
    where slug = 'pad-wear-signs'`;
  const missingProducts = await sql`select part_number from products where active and nullif(trim(name_it), '') is null order by part_number`;
  const missingNews = await sql`select slug from news where published and (nullif(title->>'it', '') is null or nullif(body->>'it', '') is null) order by slug`;
  console.log(JSON.stringify({ productsBackfilled: products, productNamesNeedingItalian: missingProducts.map((row) => row.part_number), newsNeedingItalian: missingNews.map((row) => row.slug) }));
  await sql.end();
})().catch((error) => { console.error(error); process.exit(1); });
