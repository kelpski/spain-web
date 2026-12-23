import { Client } from "pg";
import { afterAll, beforeAll, beforeEach, afterEach, describe, expect, it } from "vitest";
process.env.DEV_DATABASE_URL = "postgres://postgres@localhost:55432/bp_test";
const c = new Client({ connectionString: process.env.DEV_DATABASE_URL });
type Who = "anon" | "owner" | "owner-aal1" | "editor" | "closed" | "stranger" | "root";
const U = { owner: "00000000-0000-4000-8000-000000000001", editor: "00000000-0000-4000-8000-000000000002", closed: "00000000-0000-4000-8000-000000000003", stranger: "00000000-0000-4000-8000-000000000004" };
let region = "", area = "", agency = "", life = "", home = "", italian = "";
const q = async (s: string, a: unknown[] = []) => (await c.query(s, a)).rows;
async function as(w: Who) {
  if (w === "root") return void (await c.query("reset role"));
  const id = w === "owner-aal1" ? U.owner : U[w as keyof typeof U], claims = w === "anon" ? { role: "anon" } : { sub: id, role: "authenticated", aal: w === "owner" ? "aal2" : "aal1" };
  await c.query("reset role"); await c.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(claims)]); await c.query(`set local role ${w === "anon" ? "anon" : "authenticated"}`);
}
/** What the database answers, without ending the surrounding transaction. */
async function attempt(s: string, a: unknown[] = []): Promise<{ n: number } | { error: string }> { await c.query("savepoint t"); try { const r = await c.query(s, a); await c.query("release t"); return { n: r.rowCount ?? 0 }; } catch (e) { await c.query("rollback to t"); return { error: (e as Error).message }; } }
const blocked = async (s: string, a: unknown[] = []) => { const r = await attempt(s, a); expect("error" in r || r.n === 0, `${s} should be blocked`).toBe(true); };
const complete = async (site: string) => {
  const r = site === "spain" ? [region, area, agency] : [(await q("insert into regions(site_id,name,slug,status) values('italy','Test region','test-region','published') returning id"))[0].id, null, null];
  if (site === "italy") { r[1] = (await q("insert into areas(site_id,region_id,name,slug,status) values('italy',$1,'Test area','test-area','published') returning id", [r[0]]))[0].id; r[2] = (await q("insert into agencies(site_id,name,status) values('italy','IT Agency','active') returning id"))[0].id; }
  const p = (await q("insert into properties(site_id,title,type,region_id,area_id,description,price,energy_rating) values($1,'Home','villa',$2,$3,'<p>Text</p>',100,'C') returning id", [site, r[0], r[1]]))[0].id;
  await q("insert into property_photos(property_id,path,alt,width,height,is_cover) values($1,'x/a.webp','a',10,10,true)", [p]);
  await q("update property_private set agency_id=$2, publication_permission=true, exact_address='Secret street 1' where property_id=$1", [p, r[2]]); return p as string;
};
beforeAll(async () => {
  const { reset } = await import("../../scripts/dev-reset"); await reset(); await c.connect();
  for (const [k, id] of Object.entries(U)) { await q("insert into auth.users(id,email) values($1,$2)", [id, `${k}@example.test`]); if (k !== "stranger") await q("insert into profiles(id,email,full_name,role,is_active) values($1,$2,$3,$4,$5)", [id, `${k}@example.test`, k, k === "owner" ? "owner" : "editor", k !== "closed"]); }
  await q("insert into user_site_access(user_id,site_id) values($1,'spain'),($2,'spain')", [U.editor, U.closed]);
  region = (await q("insert into regions(site_id,name,slug,status) values('spain','R','r','published') returning id"))[0].id; area = (await q("insert into areas(site_id,region_id,name,slug,status) values('spain',$1,'A','a','published') returning id", [region]))[0].id;
  agency = (await q("insert into agencies(site_id,name,status) values('spain','Agency','active') returning id"))[0].id; life = (await q("insert into lifestyles(site_id,name,slug,status) values('spain','Sea','sea','published') returning id"))[0].id;
  home = await complete("spain"); italian = await complete("italy"); await q("update properties set status='available' where id = any($1)", [[home, italian]]);
});
afterAll(() => c.end()); beforeEach(async () => { await c.query("begin"); }); afterEach(async () => { await c.query("rollback"); });
const enquiry = (o: object = {}) => q("select submit_enquiry($1) r", [{ site_id: "spain", type: "property", property_id: home, name: "Ann", email: "Ann@Example.test", message: "Hi", idempotency_key: crypto.randomUUID(), ...o }]).then((r) => r[0].r as { id: string; duplicate: boolean });

describe("visitors", () => {
  const secret = ["property_private", "agencies", "agency_contacts", "agency_documents", "contacts", "enquiries", "activities", "reminders", "introductions", "deals", "deal_financials", "email_jobs", "consent_records", "audit_logs", "profiles", "user_site_access", "content_revisions", "media_assets", "property_submissions", "newsletter_subscribers"];
  it.each(secret)("can't read %s", async (t) => { await enquiry(); await as("anon"); await blocked(`select * from ${t}`); });
  it("see published homes only", async () => {
    await q("insert into properties(site_id,title) values('spain','Draft')"); await as("anon"); expect(await q("select title from properties where site_id='spain'")).toEqual([{ title: "Home" }]);
    await as("root"); await q("update properties set status='hidden' where id=$1", [home]); await as("anon"); expect(await q("select id from properties where id=$1", [home])).toEqual([]); expect(await q("select id from property_photos where property_id=$1", [home])).toEqual([]);
  });
  it("can't write anything", async () => { await as("anon"); for (const s of ["insert into properties(site_id,title) values('spain','x')", "update properties set price=1", "delete from properties", "insert into redirects(site_id,source,target,status_code) values('spain','/x/','/y/',301)"]) await blocked(s); });
  it("can't read page drafts or private settings", async () => { await as("anon"); await blocked("select draft_content from pages"); expect(await q("select key from site_settings where key in ('notifications','retention','analytics')")).toEqual([]); });
  it("can't call internal functions", async () => { await as("anon"); for (const s of ["select submit_enquiry('{}')", "select * from claim_email_jobs(5)", "select run_retention()", `select erase_contact('${U.owner}')`]) expect(await attempt(s)).toHaveProperty("error"); });
});

describe("editors", () => {
  const closed = ["agencies", "agency_contacts", "agency_documents", "contacts", "enquiries", "activities", "reminders", "introductions", "deals", "deal_financials", "email_jobs", "consent_records", "audit_logs"];
  it.each(closed)("can't read or change %s", async (t) => { await enquiry(); await as("editor"); await blocked(`select * from ${t}`); await blocked(`delete from ${t}`); });
  it("work only on their own website", async () => { await as("editor"); expect((await attempt("update properties set title='New' where id=$1", [home]))).toEqual({ n: 1 }); await blocked("update properties set title='New' where id=$1", [italian]); await blocked("insert into properties(site_id,title) values('italy','x')"); expect(await q("select property_id from property_private where property_id=$1", [italian])).toEqual([]); });
  it("can't move a home to another website", async () => { await as("editor"); await attempt("update properties set site_id='italy' where id=$1", [home]); await as("root"); expect((await q("select site_id from properties where id=$1", [home]))[0].site_id).toBe("spain"); });
  it("can't promote themselves, invite people or change settings", async () => { await as("editor"); await attempt("update profiles set role='owner' where id=$1", [U.editor]); await blocked("insert into user_site_access(user_id,site_id) values($1,'italy')", [U.editor]); await blocked("update site_settings set value='{}'"); await blocked("update sites set is_live=true"); await as("root"); expect((await q("select role from profiles where id=$1", [U.editor]))[0].role).toBe("editor"); });
  it("see agency names for their website only", async () => { await as("editor"); expect(await q("select name from agency_options()")).toEqual([{ name: "Agency" }]); });
  it("get no business figures", async () => { await enquiry(); await as("editor"); expect((await q("select dashboard_stats() s"))[0].s).toMatchObject({ enquiries: 0, new_enquiries: 0, active: 1 }); expect((await q("select business_report(now()-interval '1 day', now()+interval '1 day') s"))[0].s.total).toBe(0); });
  it("lose everything when the account is closed, and strangers never had it", async () => { for (const w of ["closed", "stranger"] as const) { await as(w); expect(await q("select id from properties")).toEqual([]); await blocked("update properties set title='x'"); } });
});

describe("owner", () => {
  it("needs the second step", async () => { await enquiry(); await as("owner-aal1"); await blocked("select * from enquiries"); await blocked("select * from properties"); await as("owner"); expect((await q("select * from enquiries")).length).toBe(1); });
  it("erases a person completely", async () => { const { id } = await enquiry(); await as("owner"); const who = (await q("select contact_id from enquiries where id=$1", [id]))[0].contact_id; await q("select erase_contact($1)", [who]); await as("root"); for (const t of ["contacts", "enquiries", "activities", "email_jobs"]) expect(await q(`select * from ${t}`), t).toEqual([]); });
});

describe("publishing", () => {
  it("lists what is missing", async () => { const p = (await q("insert into properties(site_id,title,status) values('spain','x','available') returning id,status"))[0]; expect(p.status).toBe("draft"); const r = await attempt("update properties set status='available' where id=$1", [p.id]); expect(r).toMatchObject({ error: expect.stringMatching(/PROPERTY_INCOMPLETE:.*region.*description.*cover.*agency.*energy.*permission.*price/) }); });
  it("can't withdraw permission from a public home", async () => { expect(await attempt("update property_private set publication_permission=false where property_id=$1", [home])).toHaveProperty("error"); });
  it("gives each home its own reference that can't change", async () => { await q("update properties set reference='ES-9999' where id=$1", [home]); expect((await q("select reference from properties where id=$1", [home]))[0].reference).toBe("ES-0001"); expect((await q("select reference from properties where id=$1", [italian]))[0].reference).toBe("IT-0001"); });
  it("never links records of two websites", async () => { expect(await attempt("insert into property_lifestyles(property_id,lifestyle_id) values($1,$2)", [italian, life])).toHaveProperty("error"); expect(await attempt("update properties set area_id=$2, region_id=$3 where id=$1", [italian, area, region])).toHaveProperty("error"); });
  it("keeps legal guides back until they are reviewed", async () => { expect(await attempt("insert into guides(site_id,title,slug,status,requires_review) values('spain','Tax','tax','published',true)")).toHaveProperty("error"); });
});

describe("enquiries", () => {
  it("are saved with contact, history and both emails", async () => {
    await q("insert into site_settings(site_id,key,value) values('spain','notifications','{\"notify_email\":\"owner@example.test\"}') on conflict (site_id,key) do update set value=excluded.value");
    const { id } = await enquiry(); expect((await q("select email, agency_id, region_id from enquiries where id=$1", [id]))[0]).toEqual({ email: "ann@example.test", agency_id: agency, region_id: region }); expect((await q("select template from email_jobs where enquiry_id=$1 order by 1", [id])).map((r) => r.template)).toEqual(["confirmation_property", "notification"]); expect((await q("select kind from activities where enquiry_id=$1", [id])).length).toBe(1);
  });
  it("count once however often they are sent", async () => { const k = crypto.randomUUID(), a = await enquiry({ idempotency_key: k }), b = await enquiry({ idempotency_key: k }), d = await enquiry(); expect([b, d]).toEqual([{ id: a.id, duplicate: true }, { id: a.id, duplicate: true }]); });
  it("are limited per connection", async () => { for (let i = 0; i < 5; i++) await enquiry({ message: `m${i}`, ip_hash: "h" }); expect(await attempt("select submit_enquiry($1)", [{ site_id: "spain", type: "contact", name: "A", email: "a@example.test", message: "6", ip_hash: "h", idempotency_key: crypto.randomUUID() }])).toMatchObject({ error: "RATE_LIMITED" }); });
  it("can't be sent about a home of another website or a sold one", async () => { await c.query("savepoint s"); await expect(enquiry({ property_id: italian })).rejects.toThrow("PROPERTY_UNAVAILABLE"); await c.query("rollback to s"); await q("update properties set status='sold' where id=$1", [home]); await expect(enquiry()).rejects.toThrow("PROPERTY_UNAVAILABLE"); });
  it("keep the exact time of an introduction", async () => { const { id } = await enquiry(); await as("owner"); await q("insert into introductions(site_id,enquiry_id,agency_id,introduced_at) values('spain',$1,$2,'2026-05-04T10:15:30Z')", [id, agency]); expect((await q("select stage from enquiries where id=$1", [id]))[0].stage).toBe("sent_to_agency"); expect((await q("select introduced_at from introductions"))[0].introduced_at.toISOString()).toBe("2026-05-04T10:15:30.000Z"); });
  it("each email is claimed by one worker", async () => { await enquiry(); const a = await q("select id from claim_email_jobs(10)"); expect(a.length).toBeGreaterThan(0); expect(await q("select id from claim_email_jobs(10)")).toEqual([]); });
});

it("the recycle bin empties after 30 days, not before", async () => { await q("update properties set deleted_at=now()-interval '29 days' where id=$1", [home]); await q("update properties set deleted_at=now()-interval '31 days' where id=$1", [italian]); await q("select run_retention()"); expect((await q("select id from properties")).map((r) => r.id)).toEqual([home]); });
it("every table has row level security", async () => expect(await q("select relname from pg_class where relnamespace='public'::regnamespace and relkind='r' and not relrowsecurity")).toEqual([]));

describe("two countries", () => {
  it("keep Italian details off Spanish homes", async () => {
    for (const s of ["olive_grove_area=100", "olive_trees=4", "water_source='{well}'", "heating='{wood}'", "access_road='gravel'", "listed_status='listed'", "energy_index=90", `outbuildings='[{"name":"Barn"}]'`]) expect(await attempt(`update properties set ${s} where id=$1`, [home]), s).toHaveProperty("error");
    expect(await attempt(`update properties set olive_grove_area=12000, olive_trees=140, water_source='{well,mains}', heating='{wood}', access_road='gravel', unpaved_metres=600, listed_status='checking', energy_index=90, outbuildings='[{"name":"Barn"}]' where id=$1`, [italian])).toEqual({ n: 1 });
  });
  it("have their own types, conditions and energy classes", async () => {
    for (const [s, id, ok] of [["type='farmhouse'", italian, 1], ["type='farmhouse'", home, 0], ["type='country-house'", home, 1], ["type='country-house'", italian, 0], ["condition='to-restore'", italian, 1], ["condition='to-restore'", home, 0], ["energy_rating='A4'", italian, 1], ["energy_rating='A4'", home, 0], ["energy_rating='A'", home, 1], ["energy_rating='A'", italian, 0]] as const)
      expect("n" in (await attempt(`update properties set ${s} where id=$1`, [id])), s).toBe(!!ok);
  });
  it("don't share features unless both use them", async () => {
    const add = "insert into property_features(property_id,feature_slug) values($1,$2)";
    expect(await attempt(add, [italian, "wine-cellar"])).toEqual({ n: 1 }); expect(await attempt(add, [home, "wine-cellar"])).toHaveProperty("error"); expect(await attempt(add, [italian, "gated"])).toHaveProperty("error");
    await as("editor"); const seen = (await q("select slug from features")).map((f) => f.slug); expect(seen).toContain("gated"); expect(seen).not.toContain("wine-cellar");
    await blocked("insert into features(slug,name,site_ids) values('x','X','{spain}')"); await blocked("select add_feature('italy','x','X')"); expect(await q("select add_feature('spain','roof-pool','Roof pool') f")).toEqual([{ f: { slug: "roof-pool", name: "Roof pool" } }]);
    await blocked("select add_feature('spain','roof-pool','Roof pool')"); await as("anon"); await blocked("select add_feature('spain','y','Y')");
  });
  it("show visitors the licence of photographs in use, and nothing else from the library", async () => {
    await q("insert into media_assets(path,site_id,width,height,author,licence) values('italy/used.webp','italy',10,10,'Ann','CC BY 4.0'),('italy/unused.webp','italy',10,10,'Bob','CC BY 4.0')");
    await q("update regions set status='published', hero='{\"path\":\"italy/used.webp\"}' where site_id='italy' and slug='umbria'");
    await as("anon"); expect(await q("select author from photo_credits('italy')")).toEqual([{ author: "Ann" }]); expect(await q("select author from photo_credits('spain')")).toEqual([]); await blocked("select * from media_assets");
  });
  it("offer every Italian region, all switched off until staff choose", async () => {
    const r = await q("select istat_code, status from regions where site_id='italy' and istat_code is not null"); expect(new Set(r.map((x) => x.istat_code)).size).toBe(20); expect(r.every((x) => x.status === "draft")).toBe(true);
    expect((await q("select count(*)::int n, count(distinct c)::int d from areas, unnest(municipality_codes) c where site_id='italy'"))[0]).toEqual({ n: 230, d: 230 });
  });
});

describe("homes sent in, the newsletter and translations", () => {
  const send = async (o: object = {}) => (await q("select submit_property($1) r", [{ site_id: "italy", name: "Ann", email: "Ann@Example.test", phone: "+39 000000", photos: 2, details: { property_type: "villa", location: "Lucca" }, idempotency_key: crypto.randomUUID(), ...o }]))[0].r as { id: string; duplicate: boolean };
  const join = async (email = "ann@example.test", o: object = {}) => (await q("select newsletter_subscribe($1) id", [{ site_id: "italy", email, locale: "fr", ...o }]))[0].id as string | null;
  const token = async (id: string) => (await q("select token from newsletter_subscribers where id=$1", [id]))[0].token as string;
  it("are for the Owner only: visitors, editors and an Owner without the second step see nothing", async () => {
    await send(); await join(); for (const w of ["anon", "editor", "closed", "stranger", "owner-aal1"] as Who[]) { await as(w); for (const t of ["property_submissions", "newsletter_subscribers"]) { await blocked(`select * from ${t}`); await blocked(`delete from ${t}`); } await blocked("insert into property_submissions(site_id,name,email,phone,idempotency_key) values('italy','x','x','x',gen_random_uuid())"); }
    await as("owner"); expect(await q("select email from property_submissions")).toEqual([{ email: "ann@example.test" }]); expect((await q("select 1 from newsletter_subscribers")).length).toBe(1);
  });
  it("visitors can't call the functions behind the forms", async () => { for (const w of ["anon", "editor", "owner"] as Who[]) { await as(w); for (const f of ["submit_property('{}')", "newsletter_subscribe('{}')", "newsletter_answer('italy',gen_random_uuid(),true)", "queue_newsletters(true)", "tidy_forms()", "claim_email_jobs(1,null,null,null)"]) expect(await attempt(`select ${f}`), f).toHaveProperty("error"); } });
  it("a home sent twice is kept once, writes to both sides, and has an hourly limit", async () => {
    await q("update site_settings set value = value || '{\"notify_email\":\"o@example.test\"}' where site_id='italy' and key='notifications'");
    const k = crypto.randomUUID(), a = await send({ idempotency_key: k }), b = await send({ idempotency_key: k }); expect([b.id, b.duplicate]).toEqual([a.id, true]); expect((await q("select template from email_jobs where submission_id=$1 order by 1", [a.id])).map((x) => x.template)).toEqual(["submission_notification", "submission_received"]);
    for (let i = 0; i < 3; i++) await send({ ip_hash: "z" }); expect(await attempt("select submit_property($1)", [{ site_id: "italy", name: "Ann", email: "a@b.cc", phone: "1", ip_hash: "z", idempotency_key: crypto.randomUUID() }])).toEqual({ error: "RATE_LIMITED" });
  });
  it("decided homes are deleted after 60 days, new ones are kept", async () => { const [a, b, d] = [await send(), await send(), await send()]; await q("update property_submissions set status='declined', reviewed_at=now()-interval '61 days' where id=$1", [a.id]); await q("update property_submissions set status='declined', reviewed_at=now()-interval '59 days' where id=$1", [b.id]); expect((await q("select tidy_forms() r"))[0].r).toEqual([a.id]); expect((await q("select id from property_submissions")).map((x) => x.id).sort()).toEqual([b.id, d.id].sort()); });
  it("nobody gets the newsletter before confirming, then at most once a week, only about new homes, and never after stopping", async () => {
    const id = (await join())!, t = await token(id), run = async () => (await q("select queue_newsletters(true) n"))[0].n as number, publish = () => q("update properties set published_at=now()+interval '1 second' where id=$1", [italian]);
    expect(await join()).toBeNull(); await publish(); expect(await run()).toBe(0); expect((await q("select newsletter_answer('spain',$1,true) r", [t]))[0].r).toBe(false); expect((await q("select newsletter_answer('italy',$1,true) r", [t]))[0].r).toBe(true);
    await q("update properties set published_at=now()-interval '1 day' where site_id='italy'"); expect(await run()).toBe(0); await publish(); expect(await run()).toBe(1); await publish(); expect(await run()).toBe(0);
    await q("update email_jobs set created_at=now()-interval '7 days' where subscriber_id=$1", [id]); expect(await run()).toBe(1); await q("update email_jobs set created_at=now()-interval '7 days' where subscriber_id=$1", [id]); expect((await q("select newsletter_answer('italy',$1,false) r", [t]))[0].r).toBe(true); expect(await run()).toBe(0);
    expect((await q("select newsletter_answer('italy',$1,true) r", [t]))[0].r).toBe(false); expect(await join()).toBe(id); expect(await token(id)).not.toBe(t);
  });
  it("sample homes are never written about on a live website", async () => { const id = (await join())!; await q("select newsletter_answer('italy',$1,true)", [await token(id)]); await q("update properties set is_test=true, published_at=now()+interval '1 second' where id=$1", [italian]); expect((await q("select queue_newsletters(false) n"))[0].n).toBe(0); });
  it("an email can be sent for one form alone", async () => { const a = await send(); await send(); const id = await join(); expect((await q("select * from claim_email_jobs(9, null, $1)", [a.id])).every((x) => x.submission_id === a.id)).toBe(true); expect((await q("select template from claim_email_jobs(9, null, null, $1)", [id]))).toEqual([{ template: "newsletter_confirm" }]); });
  it("a translation is as private as what it translates", async () => {
    const draft = (await q("insert into properties(site_id,title) values('italy','Draft') returning id"))[0].id; for (const x of [italian, draft]) await q("insert into translations(site_id,entity,entity_id,locale,fields,status) values('italy','properties',$1,'ru','{\"a\":\"b\"}','published')", [x]);
    await as("anon"); expect(await q("select entity_id from translations")).toEqual([{ entity_id: italian }]); await blocked("update translations set fields='{}'");
    await as("editor"); await blocked("update translations set fields='{}' where site_id='italy'"); // this editor works for Spain
  });
});
