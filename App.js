import { useState, useEffect, useRef } from "react";

// ============================================================
// CONSTANTS & CONFIG
// ============================================================
const PLATFORMS = [
  { id: "instagram", label: "Instagram", icon: "📸", color: "#E1306C", desc: "Visual & hashtag-rich" },
  { id: "facebook", label: "Facebook", icon: "👥", color: "#1877F2", desc: "Short & engaging" },
  { id: "linkedin", label: "LinkedIn", icon: "💼", color: "#0A66C2", desc: "Professional & authoritative" },
  { id: "twitter", label: "Twitter/X", icon: "✦", color: "#1DA1F2", desc: "Punchy & viral" },
];

const TONES = ["Professional", "Casual", "Witty", "Inspirational", "Urgent", "Storytelling"];

const TABS = [
  { id: "canvas", label: "Magic Canvas", icon: "✦" },
  { id: "image", label: "Image Studio", icon: "◈" },
  { id: "history", label: "Smart History", icon: "◷" },
  { id: "pricing", label: "Pricing", icon: "◆" },
];

const MOCK_HISTORY = [
  { id: 1, platform: "instagram", product: "EcoBottle Pro", copy: "🌿 Hydration meets sustainability! Our EcoBottle Pro keeps your drinks cold for 24hrs while saving the planet. Every sip counts. 💧 #EcoLife #Sustainability #HydrationGoals #GreenLiving", createdAt: "2025-03-26", imageUrl: null },
  { id: 2, platform: "linkedin", product: "TaskFlow SaaS", copy: "In 2025, the teams that win aren't the ones working harder — they're working smarter. TaskFlow helped 500+ companies reduce project delays by 67%. Here's how we did it...", createdAt: "2025-03-25", imageUrl: null },
  { id: 3, platform: "facebook", product: "Glow Serum", copy: "Your skin deserves the best. Glow Serum's triple-peptide formula visibly reduces fine lines in just 14 days. Don't just glow — RADIATE. Try it risk-free today!", createdAt: "2025-03-24", imageUrl: null },
];

// ============================================================
// API CALL
// ============================================================
async function generateCopy({ product, audience, tone, platform, keywords }) {
  const platformInstructions = {
    instagram: "Write for Instagram: visual, emotional, use 8-12 strategic hashtags, include 2-3 emojis, max 220 chars body, then hashtags.",
    facebook: "Write for Facebook: conversational, 150-200 words, include a clear CTA at the end, 1-2 emojis max.",
    linkedin: "Write for LinkedIn: authoritative, insight-driven, 200-300 words, professional tone, data/stats optional, no hashtag spam (max 3).",
    twitter: "Write for Twitter/X: punchy hook under 280 chars total, wit welcome, 2-3 hashtags, one strong CTA.",
  };

  const systemPrompt = `You are a world-class social media copywriter and growth marketer. Generate marketing-grade content with: a scroll-stopping Hook, compelling Body, clear CTA, and platform-appropriate formatting. Output ONLY the finished post copy — no labels, no preamble, just the post itself.`;

  const userPrompt = `Product/Service: ${product}
Target Audience: ${audience}
Tone: ${tone}
Keywords: ${keywords || "none"}
Platform Instructions: ${platformInstructions[platform]}

Generate a high-converting ${platform} post for this product. Make it feel authentic, not corporate.`;

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system: systemPrompt,
      messages: [{ role: "user", content: userPrompt }],
    }),
  });

  const data = await response.json();
  if (data.error) throw new Error(data.error.message);
  return data.content.map(b => b.text || "").join("");
}

async function generateImagePrompt({ product, platform, tone }) {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 300,
      messages: [{
        role: "user",
        content: `Create a DALL-E 3 image generation prompt for a ${platform} promotional image for: "${product}". Tone: ${tone}. Make it photorealistic, vibrant, and marketing-ready. Output ONLY the prompt, nothing else.`
      }],
    }),
  });
  const data = await response.json();
  return data.content.map(b => b.text || "").join("");
}

// ============================================================
// TOAST NOTIFICATION
// ============================================================
function Toast({ toasts }) {
  return (
    <div style={{ position: "fixed", bottom: "24px", right: "24px", zIndex: 9999, display: "flex", flexDirection: "column", gap: "8px" }}>
      {toasts.map(t => (
        <div key={t.id} style={{
          padding: "12px 18px", borderRadius: "10px", fontSize: "13px", fontWeight: 500,
          background: t.type === "success" ? "#1a2e1a" : t.type === "error" ? "#2e1a1a" : "#1a1a2e",
          border: `1px solid ${t.type === "success" ? "#22c55e40" : t.type === "error" ? "#ef444440" : "#8b5cf640"}`,
          color: t.type === "success" ? "#86efac" : t.type === "error" ? "#fca5a5" : "#c4b5fd",
          backdropFilter: "blur(12px)", animation: "slideIn 0.3s ease",
          maxWidth: "320px", display: "flex", alignItems: "center", gap: "8px"
        }}>
          <span>{t.type === "success" ? "✓" : t.type === "error" ? "✕" : "ℹ"}</span>
          {t.message}
        </div>
      ))}
    </div>
  );
}

// ============================================================
// SKELETON LOADER
// ============================================================
function Skeleton({ height = 20, width = "100%", style = {} }) {
  return (
    <div style={{
      height, width, borderRadius: "6px",
      background: "linear-gradient(90deg, #1e1e2e 25%, #252535 50%, #1e1e2e 75%)",
      backgroundSize: "200% 100%",
      animation: "shimmer 1.5s infinite",
      ...style
    }} />
  );
}

// ============================================================
// SIDEBAR
// ============================================================
function Sidebar({ activeTab, setActiveTab, credits }) {
  return (
    <aside style={{
      width: "220px", flexShrink: 0,
      background: "rgba(13, 13, 23, 0.95)",
      borderRight: "1px solid rgba(139, 92, 246, 0.15)",
      display: "flex", flexDirection: "column",
      padding: "0", height: "100vh", position: "sticky", top: 0
    }}>
      {/* Logo */}
      <div style={{ padding: "24px 20px 20px", borderBottom: "1px solid rgba(139,92,246,0.1)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{
            width: "34px", height: "34px", borderRadius: "10px",
            background: "linear-gradient(135deg, #8b5cf6, #3b82f6)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "16px", fontWeight: 700, color: "#fff", fontFamily: "monospace"
          }}>P</div>
          <div>
            <div style={{ fontSize: "15px", fontWeight: 700, color: "#e2e8f0", letterSpacing: "-0.3px" }}>PostGenie</div>
            <div style={{ fontSize: "10px", color: "#8b5cf6", letterSpacing: "1.5px", textTransform: "uppercase" }}>AI</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: "16px 12px" }}>
        {TABS.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
            width: "100%", padding: "10px 12px", borderRadius: "9px",
            border: "none", cursor: "pointer", textAlign: "left",
            display: "flex", alignItems: "center", gap: "10px",
            marginBottom: "4px", transition: "all 0.2s ease",
            background: activeTab === tab.id ? "rgba(139,92,246,0.15)" : "transparent",
            color: activeTab === tab.id ? "#c4b5fd" : "#64748b",
            fontSize: "13px", fontWeight: activeTab === tab.id ? 600 : 400,
            fontFamily: "inherit",
            borderLeft: activeTab === tab.id ? "2px solid #8b5cf6" : "2px solid transparent",
          }}>
            <span style={{ fontSize: "14px" }}>{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </nav>

      {/* Credits Widget */}
      <div style={{ padding: "16px", borderTop: "1px solid rgba(139,92,246,0.1)" }}>
        <div style={{
          background: "rgba(139,92,246,0.08)", borderRadius: "10px",
          border: "1px solid rgba(139,92,246,0.2)", padding: "12px"
        }}>
          <div style={{ fontSize: "11px", color: "#6b7280", marginBottom: "6px", textTransform: "uppercase", letterSpacing: "0.8px" }}>Credits</div>
          <div style={{ fontSize: "20px", fontWeight: 700, color: "#c4b5fd", marginBottom: "4px" }}>{credits}<span style={{ fontSize: "12px", color: "#6b7280", fontWeight: 400 }}>/50</span></div>
          <div style={{ height: "4px", background: "rgba(255,255,255,0.08)", borderRadius: "99px", overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${(credits / 50) * 100}%`, background: "linear-gradient(90deg, #8b5cf6, #3b82f6)", borderRadius: "99px" }} />
          </div>
          <div style={{ fontSize: "11px", color: "#6b7280", marginTop: "6px" }}>Free Plan</div>
        </div>
      </div>
    </aside>
  );
}

// ============================================================
// MAGIC CANVAS TAB
// ============================================================
function MagicCanvas({ addToHistory, addToast, setCredits }) {
  const [form, setForm] = useState({ product: "", audience: "", tone: "Professional", platform: "instagram", keywords: "" });
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const platform = PLATFORMS.find(p => p.id === form.platform);

  const handleGenerate = async () => {
    if (!form.product.trim() || !form.audience.trim()) {
      addToast("Please fill in Product and Audience fields.", "error");
      return;
    }
    setLoading(true);
    setOutput("");
    try {
      const copy = await generateCopy(form);
      setOutput(copy);
      setCredits(c => Math.max(0, c - 1));
      addToHistory({ platform: form.platform, product: form.product, copy, createdAt: new Date().toISOString().split("T")[0] });
      addToast("Copy generated successfully!", "success");
    } catch (e) {
      addToast(e.message || "Generation failed.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    addToast("Copied to clipboard!", "success");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", height: "100%", minHeight: 0 }}>
      {/* LEFT: INPUT FORM */}
      <div style={{
        background: "rgba(255,255,255,0.02)", borderRadius: "16px",
        border: "1px solid rgba(255,255,255,0.06)", padding: "28px", overflow: "auto"
      }}>
        <h2 style={{ fontSize: "18px", fontWeight: 700, color: "#e2e8f0", marginBottom: "4px" }}>Content Generator</h2>
        <p style={{ fontSize: "13px", color: "#6b7280", marginBottom: "24px" }}>Describe your product and let AI do the rest.</p>

        {/* Platform Selector */}
        <div style={{ marginBottom: "20px" }}>
          <label style={{ fontSize: "12px", color: "#9ca3af", letterSpacing: "0.5px", textTransform: "uppercase", display: "block", marginBottom: "8px" }}>Platform</label>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
            {PLATFORMS.map(p => (
              <button key={p.id} onClick={() => setForm(f => ({ ...f, platform: p.id }))} style={{
                padding: "10px 12px", borderRadius: "10px", cursor: "pointer", textAlign: "left",
                border: form.platform === p.id ? `1px solid ${p.color}40` : "1px solid rgba(255,255,255,0.06)",
                background: form.platform === p.id ? `${p.color}12` : "rgba(255,255,255,0.02)",
                transition: "all 0.2s", fontFamily: "inherit"
              }}>
                <div style={{ fontSize: "14px" }}>{p.icon}</div>
                <div style={{ fontSize: "12px", fontWeight: 600, color: form.platform === p.id ? "#e2e8f0" : "#6b7280", marginTop: "2px" }}>{p.label}</div>
                <div style={{ fontSize: "10px", color: form.platform === p.id ? "#9ca3af" : "#374151" }}>{p.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Fields */}
        {[
          { key: "product", label: "Product / Service", placeholder: "e.g. Organic Matcha Latte Mix", type: "text" },
          { key: "audience", label: "Target Audience", placeholder: "e.g. Health-conscious millennials", type: "text" },
          { key: "keywords", label: "Keywords (optional)", placeholder: "e.g. natural, premium, artisan", type: "text" },
        ].map(field => (
          <div key={field.key} style={{ marginBottom: "16px" }}>
            <label style={{ fontSize: "12px", color: "#9ca3af", letterSpacing: "0.5px", textTransform: "uppercase", display: "block", marginBottom: "6px" }}>{field.label}</label>
            <input
              type={field.type} placeholder={field.placeholder}
              value={form[field.key]}
              onChange={e => setForm(f => ({ ...f, [field.key]: e.target.value }))}
              style={{
                width: "100%", padding: "10px 14px", borderRadius: "10px",
                background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
                color: "#e2e8f0", fontSize: "13px", outline: "none", boxSizing: "border-box",
                fontFamily: "inherit", transition: "border 0.2s"
              }}
              onFocus={e => e.target.style.borderColor = "rgba(139,92,246,0.4)"}
              onBlur={e => e.target.style.borderColor = "rgba(255,255,255,0.08)"}
            />
          </div>
        ))}

        {/* Tone */}
        <div style={{ marginBottom: "24px" }}>
          <label style={{ fontSize: "12px", color: "#9ca3af", letterSpacing: "0.5px", textTransform: "uppercase", display: "block", marginBottom: "8px" }}>Tone of Voice</label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
            {TONES.map(t => (
              <button key={t} onClick={() => setForm(f => ({ ...f, tone: t }))} style={{
                padding: "6px 12px", borderRadius: "99px", cursor: "pointer",
                border: form.tone === t ? "1px solid rgba(139,92,246,0.5)" : "1px solid rgba(255,255,255,0.08)",
                background: form.tone === t ? "rgba(139,92,246,0.2)" : "rgba(255,255,255,0.02)",
                color: form.tone === t ? "#c4b5fd" : "#6b7280",
                fontSize: "12px", fontWeight: form.tone === t ? 600 : 400, fontFamily: "inherit", transition: "all 0.2s"
              }}>{t}</button>
            ))}
          </div>
        </div>

        {/* Generate Button */}
        <button onClick={handleGenerate} disabled={loading} style={{
          width: "100%", padding: "13px", borderRadius: "12px", cursor: loading ? "not-allowed" : "pointer",
          border: "none", fontSize: "14px", fontWeight: 700, fontFamily: "inherit",
          background: loading ? "rgba(139,92,246,0.3)" : "linear-gradient(135deg, #8b5cf6, #3b82f6)",
          color: "#fff", transition: "all 0.2s", opacity: loading ? 0.7 : 1,
          boxShadow: loading ? "none" : "0 4px 20px rgba(139,92,246,0.3)"
        }}>
          {loading ? "✦ Generating..." : "✦ Generate Copy"}
        </button>
      </div>

      {/* RIGHT: OUTPUT */}
      <div style={{
        borderRadius: "16px", border: "1px solid rgba(139,92,246,0.2)", padding: "28px",
        background: "rgba(139,92,246,0.04)", backdropFilter: "blur(20px)",
        position: "relative", overflow: "auto",
        boxShadow: "0 0 40px rgba(139,92,246,0.06)"
      }}>
        {/* Glassy header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
          <div>
            <h2 style={{ fontSize: "18px", fontWeight: 700, color: "#e2e8f0", marginBottom: "2px" }}>AI Output</h2>
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <span style={{ fontSize: "12px" }}>{platform.icon}</span>
              <span style={{ fontSize: "12px", color: "#6b7280" }}>{platform.label} · {form.tone}</span>
            </div>
          </div>
          {output && (
            <button onClick={handleCopy} style={{
              padding: "7px 14px", borderRadius: "8px", cursor: "pointer",
              border: "1px solid rgba(139,92,246,0.3)", background: "rgba(139,92,246,0.1)",
              color: "#c4b5fd", fontSize: "12px", fontWeight: 600, fontFamily: "inherit", transition: "all 0.2s"
            }}>
              {copied ? "✓ Copied!" : "⎘ Copy"}
            </button>
          )}
        </div>

        {/* Output body */}
        {loading ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <Skeleton height={16} width="90%" />
            <Skeleton height={16} width="75%" />
            <Skeleton height={16} width="85%" />
            <Skeleton height={16} width="60%" />
            <Skeleton height={16} width="80%" style={{ marginTop: "10px" }} />
            <Skeleton height={16} width="70%" />
            <Skeleton height={16} width="40%" />
          </div>
        ) : output ? (
          <>
            <div style={{
              padding: "20px", borderRadius: "12px",
              background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)",
              color: "#d1d5db", fontSize: "14px", lineHeight: "1.8",
              whiteSpace: "pre-wrap", marginBottom: "16px"
            }}>
              {output}
            </div>
            {/* Metadata chips */}
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              {[`${output.length} chars`, `~${Math.ceil(output.split(" ").length / 4)} sec read`, platform.label, form.tone].map(tag => (
                <span key={tag} style={{
                  padding: "4px 10px", borderRadius: "99px", fontSize: "11px",
                  background: "rgba(139,92,246,0.08)", color: "#8b5cf6",
                  border: "1px solid rgba(139,92,246,0.15)"
                }}>{tag}</span>
              ))}
            </div>
          </>
        ) : (
          <div style={{
            display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
            height: "300px", gap: "12px"
          }}>
            <div style={{ fontSize: "40px", opacity: 0.15 }}>✦</div>
            <p style={{ color: "#374151", fontSize: "14px", textAlign: "center" }}>
              Fill in the form and click<br /><strong style={{ color: "#6b7280" }}>Generate Copy</strong> to see magic here.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================
// IMAGE STUDIO TAB
// ============================================================
function ImageStudio({ addToast, setCredits }) {
  const [form, setForm] = useState({ product: "", platform: "instagram", tone: "Professional", style: "photorealistic" });
  const [prompt, setPrompt] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState("");

  const STYLES = ["Photorealistic", "Minimalist", "Vibrant", "Dark & Moody", "Pastel", "3D Render"];

  const handleGenerate = async () => {
    if (!form.product.trim()) { addToast("Enter a product name.", "error"); return; }
    setLoading(true);
    setImageUrl("");
    setLoadingMsg("Crafting your visual prompt...");
    try {
      const p = await generateImagePrompt(form);
      setPrompt(p);
      setLoadingMsg("Note: DALL-E image generation requires a live OpenAI API key. Showing your optimized prompt below.");
      setCredits(c => Math.max(0, c - 2));
      addToast("Image prompt generated! Connect OpenAI to generate images.", "info");
    } catch (e) {
      addToast(e.message || "Failed.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "360px 1fr", gap: "24px" }}>
      {/* Form */}
      <div style={{ background: "rgba(255,255,255,0.02)", borderRadius: "16px", border: "1px solid rgba(255,255,255,0.06)", padding: "28px" }}>
        <h2 style={{ fontSize: "18px", fontWeight: 700, color: "#e2e8f0", marginBottom: "4px" }}>Image Studio</h2>
        <p style={{ fontSize: "13px", color: "#6b7280", marginBottom: "24px" }}>Generate promotional assets for your brand.</p>

        <div style={{ marginBottom: "16px" }}>
          <label style={{ fontSize: "12px", color: "#9ca3af", letterSpacing: "0.5px", textTransform: "uppercase", display: "block", marginBottom: "6px" }}>Product / Brand</label>
          <input value={form.product} onChange={e => setForm(f => ({ ...f, product: e.target.value }))} placeholder="e.g. Luna Skincare Serum"
            style={{ width: "100%", padding: "10px 14px", borderRadius: "10px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "#e2e8f0", fontSize: "13px", outline: "none", boxSizing: "border-box", fontFamily: "inherit" }} />
        </div>

        <div style={{ marginBottom: "16px" }}>
          <label style={{ fontSize: "12px", color: "#9ca3af", letterSpacing: "0.5px", textTransform: "uppercase", display: "block", marginBottom: "8px" }}>Visual Style</label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
            {STYLES.map(s => (
              <button key={s} onClick={() => setForm(f => ({ ...f, style: s.toLowerCase() }))} style={{
                padding: "6px 12px", borderRadius: "99px", cursor: "pointer", fontFamily: "inherit",
                border: form.style === s.toLowerCase() ? "1px solid rgba(59,130,246,0.5)" : "1px solid rgba(255,255,255,0.08)",
                background: form.style === s.toLowerCase() ? "rgba(59,130,246,0.15)" : "rgba(255,255,255,0.02)",
                color: form.style === s.toLowerCase() ? "#93c5fd" : "#6b7280", fontSize: "12px", transition: "all 0.2s"
              }}>{s}</button>
            ))}
          </div>
        </div>

        <button onClick={handleGenerate} disabled={loading} style={{
          width: "100%", padding: "13px", borderRadius: "12px", cursor: loading ? "not-allowed" : "pointer",
          border: "none", fontSize: "14px", fontWeight: 700, fontFamily: "inherit",
          background: loading ? "rgba(59,130,246,0.3)" : "linear-gradient(135deg, #3b82f6, #06b6d4)",
          color: "#fff", transition: "all 0.2s", opacity: loading ? 0.7 : 1,
          boxShadow: "0 4px 20px rgba(59,130,246,0.25)"
        }}>
          {loading ? "◈ Generating..." : "◈ Generate Prompt"}
        </button>
        <p style={{ fontSize: "11px", color: "#4b5563", textAlign: "center", marginTop: "10px" }}>2 credits per image generation</p>
      </div>

      {/* Output */}
      <div style={{ borderRadius: "16px", border: "1px solid rgba(59,130,246,0.15)", padding: "28px", background: "rgba(59,130,246,0.03)" }}>
        {loading ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px", alignItems: "center", justifyContent: "center", height: "300px" }}>
            <div style={{ width: "48px", height: "48px", border: "3px solid rgba(59,130,246,0.3)", borderTopColor: "#3b82f6", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
            <p style={{ color: "#6b7280", fontSize: "13px" }}>{loadingMsg}</p>
          </div>
        ) : prompt ? (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h3 style={{ fontSize: "15px", fontWeight: 600, color: "#e2e8f0" }}>Optimized DALL-E Prompt</h3>
              <span style={{ fontSize: "11px", padding: "3px 10px", borderRadius: "99px", background: "rgba(59,130,246,0.1)", color: "#93c5fd", border: "1px solid rgba(59,130,246,0.2)" }}>1024×1024</span>
            </div>

            {/* Placeholder canvas with prompt overlay */}
            <div style={{
              width: "100%", aspectRatio: "1/1", maxHeight: "360px", borderRadius: "12px",
              background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)",
              border: "1px solid rgba(59,130,246,0.2)", display: "flex", flexDirection: "column",
              alignItems: "center", justifyContent: "center", gap: "12px", padding: "24px", boxSizing: "border-box",
              position: "relative", overflow: "hidden"
            }}>
              <div style={{ position: "absolute", inset: 0, opacity: 0.05, backgroundImage: "radial-gradient(circle at 30% 30%, #3b82f6 0%, transparent 60%), radial-gradient(circle at 70% 70%, #8b5cf6 0%, transparent 60%)" }} />
              <div style={{ fontSize: "32px", opacity: 0.3 }}>◈</div>
              <p style={{ color: "#6b7280", fontSize: "12px", textAlign: "center", fontStyle: "italic", maxWidth: "280px", lineHeight: 1.6 }}>
                "{prompt.slice(0, 200)}{prompt.length > 200 ? "..." : ""}"
              </p>
              <p style={{ fontSize: "11px", color: "#374151" }}>Connect OpenAI DALL-E 3 API to render</p>
            </div>

            <div style={{ marginTop: "16px", display: "flex", gap: "8px" }}>
              <button onClick={() => { navigator.clipboard.writeText(prompt); addToast("Prompt copied!", "success"); }} style={{
                flex: 1, padding: "10px", borderRadius: "9px", cursor: "pointer", fontFamily: "inherit",
                border: "1px solid rgba(59,130,246,0.2)", background: "rgba(59,130,246,0.05)", color: "#93c5fd", fontSize: "13px"
              }}>⎘ Copy Prompt</button>
              <button style={{
                flex: 1, padding: "10px", borderRadius: "9px", cursor: "pointer", fontFamily: "inherit",
                border: "1px solid rgba(139,92,246,0.2)", background: "rgba(139,92,246,0.05)", color: "#c4b5fd", fontSize: "13px"
              }}>⊕ Save to Library</button>
            </div>
          </>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "300px", gap: "12px" }}>
            <div style={{ fontSize: "40px", opacity: 0.1 }}>◈</div>
            <p style={{ color: "#374151", fontSize: "14px", textAlign: "center" }}>Your 1024×1024 promotional<br />asset will appear here.</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================
// HISTORY TAB
// ============================================================
function SmartHistory({ history, addToast }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const filtered = history
    .filter(h => filter === "all" || h.platform === filter)
    .filter(h => h.product.toLowerCase().includes(search.toLowerCase()) || h.copy.toLowerCase().includes(search.toLowerCase()));

  const platform = id => PLATFORMS.find(p => p.id === id) || PLATFORMS[0];

  return (
    <div>
      <div style={{ display: "flex", gap: "12px", marginBottom: "24px", flexWrap: "wrap" }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search your content..."
          style={{
            flex: 1, minWidth: "200px", padding: "10px 14px", borderRadius: "10px",
            background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
            color: "#e2e8f0", fontSize: "13px", outline: "none", fontFamily: "inherit"
          }} />
        <div style={{ display: "flex", gap: "6px" }}>
          {["all", ...PLATFORMS.map(p => p.id)].map(id => (
            <button key={id} onClick={() => setFilter(id)} style={{
              padding: "8px 14px", borderRadius: "8px", cursor: "pointer", fontFamily: "inherit",
              border: filter === id ? "1px solid rgba(139,92,246,0.4)" : "1px solid rgba(255,255,255,0.08)",
              background: filter === id ? "rgba(139,92,246,0.12)" : "rgba(255,255,255,0.02)",
              color: filter === id ? "#c4b5fd" : "#6b7280", fontSize: "12px", fontWeight: filter === id ? 600 : 400
            }}>{id === "all" ? "All" : PLATFORMS.find(p => p.id === id)?.icon + " " + PLATFORMS.find(p => p.id === id)?.label}</button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px", color: "#374151" }}>
          <div style={{ fontSize: "36px", marginBottom: "12px", opacity: 0.2 }}>◷</div>
          No content found. Generate some posts first!
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "16px" }}>
          {filtered.map(item => {
            const p = platform(item.platform);
            return (
              <div key={item.id} style={{
                background: "rgba(255,255,255,0.02)", borderRadius: "14px",
                border: "1px solid rgba(255,255,255,0.06)", padding: "20px",
                transition: "border-color 0.2s"
              }}
                onMouseEnter={e => e.currentTarget.style.borderColor = "rgba(139,92,246,0.2)"}
                onMouseLeave={e => e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)"}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span style={{ fontSize: "16px" }}>{p.icon}</span>
                    <div>
                      <div style={{ fontSize: "13px", fontWeight: 600, color: "#e2e8f0" }}>{item.product}</div>
                      <div style={{ fontSize: "11px", color: "#6b7280" }}>{p.label} · {item.createdAt}</div>
                    </div>
                  </div>
                  <button onClick={() => { navigator.clipboard.writeText(item.copy); addToast("Copied!", "success"); }} style={{
                    padding: "4px 10px", borderRadius: "6px", cursor: "pointer", fontFamily: "inherit",
                    border: "1px solid rgba(255,255,255,0.08)", background: "transparent", color: "#6b7280", fontSize: "11px"
                  }}>Copy</button>
                </div>
                <p style={{ fontSize: "13px", color: "#9ca3af", lineHeight: 1.7, margin: 0,
                  display: "-webkit-box", WebkitLineClamp: 4, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                  {item.copy}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ============================================================
// PRICING TAB
// ============================================================
function Pricing({ addToast }) {
  const plans = [
    {
      name: "Free", price: "$0", period: "/forever", accent: "#6b7280",
      features: ["50 AI Copy Generations/mo", "10 Image Prompts/mo", "3 Platform Types", "Smart History (30 days)", "Community Support"],
      cta: "Current Plan", disabled: true
    },
    {
      name: "Pro", price: "$19", period: "/month", accent: "#8b5cf6", popular: true,
      features: ["Unlimited AI Copy", "100 DALL-E 3 Images/mo", "All Platforms + Custom", "Lifetime History + Export", "Priority Support", "Team Workspace (3 seats)", "White-label Export"],
      cta: "Upgrade to Pro →", stripe: true
    },
    {
      name: "Agency", price: "$79", period: "/month", accent: "#3b82f6",
      features: ["Everything in Pro", "Unlimited DALL-E 3 Images", "20 Team Seats", "Custom AI Personas", "API Access", "Dedicated Account Manager", "Custom Integrations"],
      cta: "Contact Sales →"
    }
  ];

  return (
    <div>
      <div style={{ textAlign: "center", marginBottom: "40px" }}>
        <h2 style={{ fontSize: "28px", fontWeight: 800, color: "#e2e8f0", marginBottom: "8px", letterSpacing: "-0.5px" }}>Simple, Transparent Pricing</h2>
        <p style={{ color: "#6b7280", fontSize: "14px" }}>Start free, scale as you grow. No hidden fees.</p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "20px" }}>
        {plans.map(plan => (
          <div key={plan.name} style={{
            background: plan.popular ? "rgba(139,92,246,0.06)" : "rgba(255,255,255,0.02)",
            borderRadius: "16px", padding: "28px",
            border: plan.popular ? "1px solid rgba(139,92,246,0.3)" : "1px solid rgba(255,255,255,0.06)",
            position: "relative", transition: "transform 0.2s"
          }}>
            {plan.popular && (
              <div style={{
                position: "absolute", top: "-12px", left: "50%", transform: "translateX(-50%)",
                padding: "4px 14px", borderRadius: "99px", fontSize: "11px", fontWeight: 700, letterSpacing: "0.5px",
                background: "linear-gradient(90deg, #8b5cf6, #3b82f6)", color: "#fff"
              }}>MOST POPULAR</div>
            )}
            <div style={{ marginBottom: "20px" }}>
              <div style={{ fontSize: "13px", color: plan.accent, fontWeight: 600, textTransform: "uppercase", letterSpacing: "1px", marginBottom: "4px" }}>{plan.name}</div>
              <div style={{ display: "flex", alignItems: "baseline", gap: "4px" }}>
                <span style={{ fontSize: "36px", fontWeight: 800, color: "#e2e8f0" }}>{plan.price}</span>
                <span style={{ fontSize: "13px", color: "#6b7280" }}>{plan.period}</span>
              </div>
            </div>
            <div style={{ marginBottom: "24px" }}>
              {plan.features.map(f => (
                <div key={f} style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
                  <span style={{ color: plan.accent, fontSize: "13px" }}>✓</span>
                  <span style={{ fontSize: "13px", color: "#9ca3af" }}>{f}</span>
                </div>
              ))}
            </div>
            <button onClick={() => { if (plan.stripe) addToast("Stripe checkout coming soon! Contact sales@postgenie.ai", "info"); }} disabled={plan.disabled} style={{
              width: "100%", padding: "12px", borderRadius: "10px",
              cursor: plan.disabled ? "not-allowed" : "pointer", fontFamily: "inherit",
              border: plan.popular ? "none" : `1px solid ${plan.accent}40`,
              background: plan.popular ? `linear-gradient(135deg, #8b5cf6, #3b82f6)` : plan.disabled ? "rgba(255,255,255,0.03)" : `${plan.accent}12`,
              color: plan.disabled ? "#374151" : plan.popular ? "#fff" : plan.accent,
              fontSize: "13px", fontWeight: 600,
              boxShadow: plan.popular ? "0 4px 20px rgba(139,92,246,0.3)" : "none"
            }}>
              {plan.cta}
            </button>
          </div>
        ))}
      </div>
      <p style={{ textAlign: "center", fontSize: "12px", color: "#374151", marginTop: "24px" }}>
        All plans include SSL, 99.9% uptime SLA, and GDPR compliance. Cancel anytime.
      </p>
    </div>
  );
}

// ============================================================
// MAIN APP
// ============================================================
export default function PostGenieAI() {
  const [activeTab, setActiveTab] = useState("canvas");
  const [credits, setCredits] = useState(47);
  const [toasts, setToasts] = useState([]);
  const [history, setHistory] = useState(MOCK_HISTORY);

  const addToast = (message, type = "info") => {
    const id = Date.now();
    setToasts(t => [...t, { id, message, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3500);
  };

  const addToHistory = (item) => {
    setHistory(h => [{ id: Date.now(), ...item }, ...h]);
  };

  return (
    <div style={{ display: "flex", height: "100vh", background: "#0a0a14", fontFamily: "'Inter', -apple-system, sans-serif", overflow: "hidden" }}>
      <style>{`
        @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
        @keyframes spin { to{transform:rotate(360deg)} }
        @keyframes slideIn { from{opacity:0;transform:translateX(20px)} to{opacity:1;transform:translateX(0)} }
        * { box-sizing: border-box; }
        input::placeholder { color: #374151; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(139,92,246,0.3); border-radius: 99px; }
      `}</style>

      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} credits={credits} />

      {/* Main content */}
      <main style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        {/* Header */}
        <header style={{
          padding: "16px 32px", borderBottom: "1px solid rgba(255,255,255,0.05)",
          display: "flex", justifyContent: "space-between", alignItems: "center",
          background: "rgba(10,10,20,0.8)", backdropFilter: "blur(12px)"
        }}>
          <div>
            <h1 style={{ fontSize: "20px", fontWeight: 700, color: "#e2e8f0", margin: 0 }}>
              {TABS.find(t => t.id === activeTab)?.label}
            </h1>
            <p style={{ fontSize: "12px", color: "#6b7280", margin: 0 }}>PostGenie AI — Content Automation Platform</p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{
              width: "32px", height: "32px", borderRadius: "50%",
              background: "linear-gradient(135deg, #8b5cf6, #3b82f6)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "12px", fontWeight: 700, color: "#fff"
            }}>U</div>
          </div>
        </header>

        {/* Tab content */}
        <div style={{ flex: 1, overflow: "auto", padding: "28px 32px" }}>
          {activeTab === "canvas" && <MagicCanvas addToHistory={addToHistory} addToast={addToast} setCredits={setCredits} />}
          {activeTab === "image" && <ImageStudio addToast={addToast} setCredits={setCredits} />}
          {activeTab === "history" && <SmartHistory history={history} addToast={addToast} />}
          {activeTab === "pricing" && <Pricing addToast={addToast} />}
        </div>
      </main>

      <Toast toasts={toasts} />
    </div>
  );
}
