import React, { useEffect, useState } from "react";

// KnowledgeHub - single-file React component
// - TailwindCSS assumed present
// - Features: browse topics, search, add/edit/delete entries, Markdown preview, import/export JSON
// - Persistence: localStorage
// - Shareable JSON export for collaborative workflows (copy-paste or host elsewhere)

export default function KnowledgeHub() {
  const STORAGE_KEY = "knowledge_hub_v1";

  const sampleData = [
    {
      id: "textiles-traditional",
      title: "Traditional Indian Textiles",
      tags: ["textiles", "traditional", "crafts"],
      content: `**Overview**\n\nHandwoven textiles using natural fibers (cotton, silk, wool), region-specific techniques (Banarasi, Kanchipuram, Pashmina), natural dyes, and slow artisan production.\n\n**Key facts**:\n- Natural dyes: indigo, turmeric, madder root.\n- Important centers: Varanasi, Kanchipuram, Kashmir, Pochampally.\n\n**Viva Q&A (short)**:\n1. Q: What are the main characteristics of traditional Indian textiles?\n   A: Handwoven, natural fibers, regional styles, natural dyes, sustainable craft.\n2. Q: Why is Khadi culturally important?\n   A: Symbol of self-reliance and the Swadeshi movement.\n`,
    },
    {
      id: "textiles-modern",
      title: "Modern / Western Textile Industry",
      tags: ["textiles", "modern", "industry"],
      content: `**Overview**\n\nMachine-driven production, synthetic fibers (polyester, nylon), automation, and mass-market fashion.\n\n**Key facts**:\n- Fast fashion and environmental impact\n- Recycling (rPET) is common\n\n**Viva Q&A (short)**:\n1. Q: What is fast fashion?\n   A: Rapid production of trend-driven clothing with short lifecycles.\n`,
    },
    {
      id: "env-traditional",
      title: "Traditional Indian Environmental Practices",
      tags: ["environment", "traditional"],
      content: `**Overview**\n\nCommunity-driven conservation: sacred groves, rainwater harvesting (Johads, Baolis), organic farming, and seasonal practices linked to rituals.\n\n**Key facts**:\n- Sacred groves protect biodiversity.\n- Johads are small earthen check dams used in Rajasthan and central India.\n`,
    },
    {
      id: "env-modern",
      title: "Modern Environmental Science & Management",
      tags: ["environment", "modern", "policy"],
      content: `**Overview**\n\nUse of engineered solutions: wastewater treatment, renewable energy, pollution control, urban planning, global policy frameworks such as the Paris Agreement.\n\n**Viva Q&A (short)**:\n1. Q: What is sustainable development?\n   A: Meeting present needs without compromising future generations.\n`,
    },
    {
      id: "metallurgy-traditional",
      title: "Traditional Indian Metallurgy & Weapon Crafting",
      tags: ["metallurgy", "traditional"],
      content: `**Overview**\n\nWootz steel, the Iron Pillar of Delhi, and artisanal forging methods illustrate sophisticated ancient metallurgy using charcoal furnaces and careful forging/quenching.\n\n**Key facts**:\n- Wootz -> source for Damascus blades.\n- Iron Pillar corrosion resistance due to composition and microstructure.\n`,
    },
    {
      id: "metallurgy-modern",
      title: "Modern Material Science & Metallurgy",
      tags: ["metallurgy", "modern", "materials"],
      content: `**Overview**\n\nScientific alloy design, superalloys for aerospace, 3D printing of metals, composites, nanomaterials, and characterization tools (SEM, XRD).\n\n**Viva Q&A (short)**:\n1. Q: What are superalloys?\n   A: High-performance alloys used at high temperatures in jet engines, typically nickel- or cobalt-based.\n`,
    },
  ];

  const [data, setData] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : sampleData;
    } catch (e) {
      return sampleData;
    }
  });

  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(data[0]?.id || null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editorMode, setEditorMode] = useState("add"); // 'add' or 'edit'
  const [form, setForm] = useState({ id: "", title: "", tags: "", content: "" });
  const [username, setUsername] = useState(() => localStorage.getItem("kh_username") || "Guest");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  useEffect(() => {
    localStorage.setItem("kh_username", username);
  }, [username]);

  const filtered = data.filter(
    (t) =>
      t.title.toLowerCase().includes(query.toLowerCase()) ||
      t.tags.join(" ").toLowerCase().includes(query.toLowerCase()) ||
      t.content.toLowerCase().includes(query.toLowerCase())
  );

  const selected = data.find((d) => d.id === selectedId) || filtered[0] || data[0];

  function openAdd() {
    setForm({ id: `topic-${Date.now()}`, title: "", tags: "", content: "" });
    setEditorMode("add");
    setIsEditorOpen(true);
  }

  function openEdit(item) {
    setForm({ id: item.id, title: item.title, tags: item.tags.join(", "), content: item.content });
    setEditorMode("edit");
    setIsEditorOpen(true);
  }

  function saveForm() {
    const newItem = { ...form, tags: form.tags.split(",").map((s) => s.trim()).filter(Boolean) };
    if (editorMode === "add") {
      setData((d) => [newItem, ...d]);
      setSelectedId(newItem.id);
    } else {
      setData((d) => d.map((x) => (x.id === newItem.id ? newItem : x)));
    }
    setIsEditorOpen(false);
  }

  function removeItem(id) {
    if (!confirm("Delete this entry? This cannot be undone locally.")) return;
    setData((d) => d.filter((x) => x.id !== id));
    setSelectedId(data[0]?.id || null);
  }

  function exportJSON() {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "knowledge_hub_export.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  function importJSON(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const imported = JSON.parse(e.target.result);
        if (!Array.isArray(imported)) throw new Error("Invalid format");
        // Merge without duplicating IDs
        const existingIds = new Set(data.map((x) => x.id));
        const merged = [...data];
        imported.forEach((it) => {
          if (!existingIds.has(it.id)) merged.push(it);
        });
        setData(merged);
        alert("Imported successfully. New entries merged.");
      } catch (err) {
        alert("Failed to import: " + err.message);
      }
    };
    reader.readAsText(file);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 to-rose-50 p-6">
      <header className="max-w-6xl mx-auto mb-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-extrabold">Knowledge Hub — Textiles to Metallurgy</h1>
          <div className="flex items-center gap-3">
            <input
              className="px-3 py-1 rounded-lg border"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Your name"
              title="This name will appear as contributor"
            />
            <button onClick={() => { setData(sampleData); alert('Reset to sample data'); }} className="px-3 py-1 rounded bg-sky-600 text-white">Reset</button>
          </div>
        </div>
        <p className="text-sm text-slate-600 mt-2">Browse topics, add Q&A, import/export JSON to share, or paste into a team repo for collaboration.</p>
      </header>

      <main className="max-w-6xl mx-auto grid grid-cols-12 gap-6">
        <aside className="col-span-4 bg-white rounded-2xl p-4 shadow">
          <div className="flex gap-2">
            <input
              className="flex-1 border rounded px-3 py-2"
              placeholder="Search topics, tags, content..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button onClick={openAdd} className="px-3 py-2 bg-green-600 text-white rounded">+ Add</button>
          </div>

          <div className="mt-4 overflow-auto" style={{ maxHeight: "60vh" }}>
            {filtered.map((t) => (
              <article
                key={t.id}
                onClick={() => setSelectedId(t.id)}
                className={`p-3 rounded-lg mb-2 cursor-pointer ${t.id === selectedId ? 'bg-sky-100 ring-2 ring-sky-200' : 'hover:bg-slate-50'}`}>
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold">{t.title}</h3>
                    <p className="text-xs text-slate-500 truncate max-w-[260px]">{t.tags.join(', ')}</p>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={(e) => { e.stopPropagation(); openEdit(t); }} title="Edit" className="text-sm px-2 py-1 rounded bg-yellow-100">Edit</button>
                    <button onClick={(e) => { e.stopPropagation(); removeItem(t.id); }} title="Delete" className="text-sm px-2 py-1 rounded bg-red-100">Del</button>
                  </div>
                </div>
              </article>
            ))}

            {filtered.length === 0 && <p className="text-sm text-slate-500 mt-4">No matching topics. Try a different search or add a new topic.</p>}
          </div>

          <div className="mt-4 flex gap-2">
            <button onClick={exportJSON} className="flex-1 px-3 py-2 rounded bg-indigo-600 text-white">Export JSON</button>
            <label className="flex-1 px-3 py-2 rounded bg-gray-100 text-center cursor-pointer border">
              Import
              <input type="file" accept="application/json" onChange={(e) => importJSON(e.target.files?.[0])} className="hidden" />
            </label>
          </div>

        </aside>

        <section className="col-span-8 bg-white rounded-2xl p-6 shadow">
          {!selected && <p>Select or add a topic to begin.</p>}
          {selected && (
            <div>
              <header className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold">{selected.title}</h2>
                  <p className="text-sm text-slate-600">Tags: {selected.tags.join(', ')}</p>
                </div>
                <div className="text-right">
                  <small className="text-xs text-slate-500">Contributor: {username}</small>
                </div>
              </header>

              <article className="prose mt-4 max-w-none" dangerouslySetInnerHTML={{ __html: renderMarkdown(selected.content) }} />

              <div className="mt-6 flex gap-2">
                <button onClick={() => openEdit(selected)} className="px-3 py-2 rounded bg-amber-500 text-white">Edit This</button>
                <button onClick={() => { navigator.clipboard.writeText(selected.content); alert('Content copied to clipboard'); }} className="px-3 py-2 rounded bg-sky-200">Copy</button>
                <button onClick={() => { const t = prompt('Add a short note that will be appended to content (markdown allowed)'); if (t) { setData(d => d.map(x => x.id===selected.id?{...x,content: x.content + '\n\n' + `**Note by ${username}:**\n${t}`} : x)); } }} className="px-3 py-2 rounded bg-green-200">Add Note</button>
              </div>

            </div>
          )}
        </section>
      </main>

      {/* Editor Modal */}
      {isEditorOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-4xl bg-white rounded-2xl p-6 shadow-lg">
            <h3 className="text-xl font-bold mb-2">{editorMode === 'add' ? 'Add New Topic' : 'Edit Topic'}</h3>
            <div className="grid grid-cols-2 gap-4">
              <input className="col-span-2 border rounded px-3 py-2" placeholder="Title" value={form.title} onChange={(e)=>setForm(f=>({...f,title:e.target.value}))} />
              <input className="col-span-2 border rounded px-3 py-2" placeholder="Tags (comma separated)" value={form.tags} onChange={(e)=>setForm(f=>({...f,tags:e.target.value}))} />
              <textarea rows={10} className="col-span-2 border rounded px-3 py-2 font-mono" placeholder="Markdown content" value={form.content} onChange={(e)=>setForm(f=>({...f,content:e.target.value}))} />
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <button onClick={()=>setIsEditorOpen(false)} className="px-4 py-2 rounded border">Cancel</button>
              <button onClick={saveForm} className="px-4 py-2 rounded bg-sky-600 text-white">Save</button>
            </div>
          </div>
        </div>
      )}

      <footer className="max-w-6xl mx-auto mt-8 text-xs text-slate-600">
        Tip: Use <strong>Export JSON</strong> to share your dataset with teammates — they can import it locally. For a live collaborative site, integrate a backend (Firebase / Supabase) and replace localStorage persistence with a real database.
      </footer>
    </div>
  );
}

// ---------- small markdown renderer (safe, minimal) ----------
function renderMarkdown(md) {
  // Very small renderer: headings, bold, lists, line breaks, paragraphs
  if (!md) return "";
  let out = md
    .replace(/\n\n/g, "<br/><br/>")
    .replace(/^### (.*$)/gim, "<h3>$1</h3>")
    .replace(/^## (.*$)/gim, "<h2>$1</h2>")
    .replace(/^# (.*$)/gim, "<h1>$1</h1>")
    .replace(/\*\*(.*?)\*\*/gim, "<strong>$1</strong>")
    .replace(/\*(.*?)\*/gim, "<em>$1</em>")
    .replace(/^- (.*$)/gim, "<li>$1</li>")
    .replace(/<li>(.*?)<br\/>/gim, "<li>$1</li>")
    .replace(/\n/g, "<br/>");

  // wrap orphan list items
  if (out.includes("<li>")) {
    out = out.replace(/(<li>[\s\S]*?<\/li>)/gim, function (m) { return `<ul>${m}</ul>`; });
  }

  return out;
}
