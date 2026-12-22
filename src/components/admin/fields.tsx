"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { ArrowDown, ArrowUp, Bold, Heading2, Heading3, Italic, Link2, List, ListOrdered, Quote, Redo2, Trash2, Undo2, Upload } from "lucide-react";
import { Button } from "../ui/button";
import { Sheet } from "../ui/dialog";
import { Field } from "../ui/field";
import { useToast } from "./kit";
import { sendImage } from "./upload";
import { findMedia, type Asset } from "@/lib/admin/library";
import { cn } from "@/lib/cn";
import type { FieldDef } from "@/lib/content-schema";
import { mediaUrl } from "@/lib/env";
import type { Img, Json } from "@/lib/types";

const tool = "grid size-9 place-items-center rounded-md hover:bg-pale aria-pressed:bg-primary aria-pressed:text-white disabled:opacity-35 max-md:size-11";
export function RichText({ value, onChange, label }: { value: string; onChange: (html: string) => void; label: string }) {
  const editor = useEditor({
    immediatelyRender: false, content: value,
    extensions: [StarterKit.configure({ heading: { levels: [2, 3] }, codeBlock: false, code: false, strike: false, underline: false, link: { openOnClick: false, defaultProtocol: "https" } })],
    editorProps: { attributes: { class: "prose-site min-h-44 px-4 py-3 outline-none", role: "textbox", "aria-multiline": "true", "aria-label": label } },
    onUpdate: ({ editor: e }) => onChange(e.isEmpty ? "" : e.getHTML()),
  });
  return editor ? <RichBox editor={editor} label={label} /> : <div className="min-h-56 rounded-brand border border-muted/50 bg-white" />;
}
function RichBox({ editor, label }: { editor: Editor; label: string }) {
  const [link, setLink] = useState<string | null>(null);
  const on = useEditorState({ editor, selector: ({ editor: e }) => ({ b: e.isActive("bold"), i: e.isActive("italic"), h2: e.isActive("heading", { level: 2 }), h3: e.isActive("heading", { level: 3 }), ul: e.isActive("bulletList"), ol: e.isActive("orderedList"), q: e.isActive("blockquote"), a: e.isActive("link"), undo: e.can().undo(), redo: e.can().redo() }) });
  const c = () => editor.chain().focus(), B = (name: string, active: boolean | undefined, run: () => void, icon: React.ReactNode, disabled = false) => <button type="button" className={tool} aria-label={name} title={name} aria-pressed={active} disabled={disabled} onClick={run}>{icon}</button>;
  return (
    <div className="overflow-clip rounded-brand border border-muted/50 bg-white focus-within:border-primary">
      <div className="flex flex-wrap gap-0.5 border-b border-line p-1.5" role="toolbar" aria-label={`Formatting for ${label}`}>
        {B("Heading", on.h2, () => c().toggleHeading({ level: 2 }).run(), <Heading2 size={18} />)}{B("Small heading", on.h3, () => c().toggleHeading({ level: 3 }).run(), <Heading3 size={18} />)}{B("Bold", on.b, () => c().toggleBold().run(), <Bold size={17} />)}{B("Italic", on.i, () => c().toggleItalic().run(), <Italic size={17} />)}
        {B("List", on.ul, () => c().toggleBulletList().run(), <List size={18} />)}{B("Numbered list", on.ol, () => c().toggleOrderedList().run(), <ListOrdered size={18} />)}{B("Quote", on.q, () => c().toggleBlockquote().run(), <Quote size={16} />)}{B("Link", on.a, () => setLink(editor.getAttributes("link").href ?? ""), <Link2 size={18} />)}
        {B("Undo", undefined, () => c().undo().run(), <Undo2 size={17} />, !on.undo)}{B("Redo", undefined, () => c().redo().run(), <Redo2 size={17} />, !on.redo)}
      </div>
      <EditorContent editor={editor} />
      <Sheet open={link !== null} onOpenChange={(o) => !o && setLink(null)} title="Link" footer={<div className="flex justify-end gap-2">{on.a && <Button size="sm" variant="danger" onClick={() => { c().extendMarkRange("link").unsetLink().run(); setLink(null); }}>Remove link</Button>}<Button size="sm" onClick={() => { const v = (link ?? "").trim(); if (v) c().extendMarkRange("link").setLink({ href: /^(https?:|mailto:|tel:|\/)/.test(v) ? v : `https://${v}` }).run(); setLink(null); }}>Save link</Button></div>}><Field label="Web address" hint="For a page on this website, start with /en/"><input className="field" value={link ?? ""} onChange={(e) => setLink(e.target.value)} /></Field></Sheet>
    </div>
  );
}
/** Choose from the library or upload. Alternative text is asked for where the picture is chosen. */
export function ImageField({ value, onChange, site, label, hint }: { value: Img | null | undefined; onChange: (v: Img | null) => void; site: string; label: string; hint?: string }) {
  const [open, setOpen] = useState(false), [q, setQ] = useState(""), [list, setList] = useState<Asset[] | null>(null), [progress, setProgress] = useState<number | null>(null), file = useRef<HTMLInputElement>(null), toast = useToast();
  useEffect(() => { if (!open) return; const t = setTimeout(() => void findMedia(site, q).then((r) => setList(r.items)), q ? 300 : 0); return () => clearTimeout(t); }, [open, q, site]);
  const choose = (i: Img) => { onChange({ path: i.path, alt: i.alt, width: i.width, height: i.height, credit: i.credit ?? null }); setOpen(false); };
  const upload = async (f?: File) => { if (!f) return; setProgress(0); try { const r = await sendImage(f, { site }, setProgress); if (r.image) choose(r.image); } catch (e) { toast((e as Error).message, true); } setProgress(null); };
  return (
    <div role="group" aria-label={label}><p className="mb-1.5 text-[15px] font-semibold">{label}</p>
      <div className="flex flex-wrap items-start gap-4">
        {value?.path && <div className="relative h-28 w-40 overflow-hidden rounded-brand bg-pale"><Image src={mediaUrl(value.path)} alt="" fill sizes="160px" className="object-cover" /></div>}
        <div className="min-w-52 flex-1 space-y-2">{value?.path && <Field label="Describe the photograph" hint="Read aloud to people who can't see it"><input className="field" value={value.alt} maxLength={300} onChange={(e) => onChange({ ...value, alt: e.target.value })} /></Field>}
          <div className="flex flex-wrap gap-2"><Button size="sm" variant="subtle" onClick={() => setOpen(true)}>{value?.path ? "Change" : "Choose photograph"}</Button>{value?.path && <Button size="sm" variant="ghost" onClick={() => onChange(null)}>Remove</Button>}</div>{hint && <p className="text-sm text-muted">{hint}</p>}</div>
      </div>
      <Sheet open={open} onOpenChange={setOpen} title="Choose photograph" side="right">
        <input ref={file} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" tabIndex={-1} aria-label="Upload a photograph" onChange={(e) => { void upload(e.target.files?.[0]); e.target.value = ""; }} />
        <div className="mb-4 flex gap-2"><input className="field" type="search" placeholder="Search descriptions" aria-label="Search the library" value={q} onChange={(e) => setQ(e.target.value)} /><Button size="sm" className="min-h-[2.625rem]" disabled={progress !== null} onClick={() => file.current?.click()}><Upload size={17} aria-hidden />{progress === null ? "Upload" : `${progress}%`}</Button></div>
        {list?.length === 0 && <p className="text-muted">{q ? "Nothing matches. Try another word." : "The library is empty. Upload the first photograph."}</p>}
        <ul className="grid grid-cols-2 gap-2">{list?.map((i) => <li key={i.path}><button type="button" onClick={() => choose(i)} className="relative block aspect-[4/3] w-full overflow-hidden rounded-lg bg-pale outline-offset-2 hover:opacity-85"><Image src={mediaUrl(i.path)} alt={i.alt || "Photograph without a description"} fill sizes="200px" className="object-cover" /></button></li>)}</ul>
      </Sheet>
    </div>
  );
}
/** Builds a form from a content description, so every page is edited the same way. */
export function SchemaFields({ fields, value, onChange, site }: { fields: FieldDef[]; value: Json; onChange: (v: Json) => void; site: string }) {
  const set = (k: string, v: unknown) => onChange({ ...value, [k]: v });
  return <div className="space-y-4">{fields.map((f) => {
    const v = value?.[f.key];
    if (f.kind === "image") return <ImageField key={f.key} label={f.label} hint={f.hint} site={site} value={v} onChange={(x) => set(f.key, x)} />;
    if (f.kind === "richtext") return <div key={f.key}><p className="mb-1.5 text-[15px] font-semibold">{f.label}</p><RichText label={f.label} value={v ?? ""} onChange={(x) => set(f.key, x)} /></div>;
    if (f.kind === "list") return <ListField key={f.key} def={f} value={v ?? []} onChange={(x) => set(f.key, x)} site={site} />;
    return <Field key={f.key} label={f.label} hint={f.hint}>{f.kind === "textarea" ? <textarea className="field" rows={3} value={v ?? ""} onChange={(e) => set(f.key, e.target.value)} /> : <input className="field" value={v ?? ""} onChange={(e) => set(f.key, e.target.value)} />}</Field>;
  })}</div>;
}
function ListField({ def, value, onChange, site }: { def: Extract<FieldDef, { kind: "list" }>; value: Json[]; onChange: (v: Json[]) => void; site: string }) {
  const [keys, setKeys] = useState(() => value.map((_, i) => i)), next = useRef(value.length);
  const move = (i: number, d: number) => { const a = [...value], k = [...keys]; [a[i], a[i + d]] = [a[i + d], a[i]]; [k[i], k[i + d]] = [k[i + d], k[i]]; onChange(a); setKeys(k); };
  return <fieldset><legend className="mb-1.5 text-[15px] font-semibold">{def.label}</legend><ol className="space-y-3">{value.map((x, i) => (
    <li key={keys[i] ?? i} className="rounded-brand border border-line p-3"><div className="mb-2 flex items-center justify-between"><p className="text-sm font-semibold text-muted">{def.item} {i + 1}</p><div className="flex"><button type="button" className={tool} aria-label={`Move ${def.item} ${i + 1} up`} disabled={!i} onClick={() => move(i, -1)}><ArrowUp size={16} /></button><button type="button" className={tool} aria-label={`Move ${def.item} ${i + 1} down`} disabled={i === value.length - 1} onClick={() => move(i, 1)}><ArrowDown size={16} /></button><button type="button" className={cn(tool, "text-danger")} aria-label={`Remove ${def.item} ${i + 1}`} onClick={() => { onChange(value.filter((_, j) => j !== i)); setKeys(keys.filter((_, j) => j !== i)); }}><Trash2 size={16} /></button></div></div>
      <SchemaFields fields={def.fields} value={x} site={site} onChange={(n) => onChange(value.map((y, j) => (j === i ? n : y)))} /></li>))}</ol>
    {value.length < (def.max ?? 20) && <Button className="mt-3" size="sm" variant="subtle" onClick={() => { onChange([...value, {}]); setKeys([...keys, next.current++]); }}>Add {def.item.toLowerCase()}</Button>}</fieldset>;
}
