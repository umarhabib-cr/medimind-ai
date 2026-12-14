import { useEffect, useRef, useState } from "react";
import {
  Activity, ArrowDown, ArrowUpRight, Bot, Check, ChevronDown, CircleHelp,
  FileText, HeartPulse, Menu, MessageCircle, Paperclip, Plus, Search,
  ShieldCheck, Sparkles, Stethoscope, Trash2, UploadCloud, UserRound, X
} from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:8000";
const newSession = () => {
  const existing = localStorage.getItem("medimind-session");
  if (existing) return existing;
  const id = crypto.randomUUID();
  localStorage.setItem("medimind-session", id);
  return id;
};

const suggestions = [
  { icon: Activity, title: "Understand a symptom", prompt: "What are common causes of a persistent headache, and when should someone seek medical care?" },
  { icon: HeartPulse, title: "Heart health basics", prompt: "What are evidence-based everyday habits that support heart health?" },
  { icon: FileText, title: "Explain a health report", prompt: "Can you explain how to read common sections of a routine blood test report?" },
  { icon: ShieldCheck, title: "Medication safety", prompt: "What questions should I ask a pharmacist before starting a new medicine?" },
];

function App() {
  const [sessionId, setSessionId] = useState(newSession);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [health, setHealth] = useState({ status: "checking", ai_configured: false });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const endRef = useRef(null);
  const fileRef = useRef(null);

  useEffect(() => {
    fetch(API + "/api/health").then(r => r.json()).then(setHealth)
      .catch(() => setHealth({ status: "offline", ai_configured: false }));
    loadHistory();
  }, []);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, loading]);

  async function loadHistory() {
    try {
      const res = await fetch(API + "/api/sessions/" + sessionId + "/messages");
      if (!res.ok) return;
      const data = await res.json();
      setMessages(data.messages.map((m, i) => ({ id: i, role: m.role, content: m.content })));
    } catch { /* backend may still be starting */ }
  }

  async function sendMessage(text = input) {
    const message = text.trim();
    if (!message || loading) return;
    setInput("");
    setNotice("");
    setMessages(prev => [...prev, { id: Date.now(), role: "user", content: message }]);
    setLoading(true);
    try {
      const response = await fetch(API + "/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session_id: sessionId, message }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Something went wrong.");
      setMessages(prev => [...prev, { id: Date.now() + 1, role: "assistant", content: data.reply, sources: data.sources || [] }]);
    } catch (error) {
      setMessages(prev => [...prev, { id: Date.now() + 2, role: "assistant", content: "I couldn't complete that request. " + error.message + " Please check the API connection and try again." }]);
    } finally { setLoading(false); }
  }

  async function uploadPdf(file) {
    if (!file) return;
    setUploading(true); setNotice("");
    const body = new FormData(); body.append("file", file);
    try {
      const res = await fetch(API + "/api/sessions/" + sessionId + "/documents", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Upload failed.");
      setNotice(file.name + " uploaded. " + data.characters_extracted.toLocaleString() + " characters extracted. You can now ask questions about it.");
    } catch (error) { setNotice(error.message); }
    finally { setUploading(false); if (fileRef.current) fileRef.current.value = ""; }
  }

  async function clearChat() {
    await fetch(API + "/api/sessions/" + sessionId + "/history", { method: "DELETE" }).catch(() => {});
    const id = crypto.randomUUID(); localStorage.setItem("medimind-session", id); setSessionId(id);
    setMessages([]); setNotice("Your conversation and uploaded documents were cleared.");
  }

  return (
    <div className="app-shell">
      <aside className={"sidebar " + (sidebarOpen ? "sidebar-open" : "")}>
        <div className="brand"><div className="brand-mark"><HeartPulse size={21}/></div><div><strong>MediMind</strong><span>HEALTH INTELLIGENCE</span></div><button className="icon-btn mobile-close" onClick={() => setSidebarOpen(false)}><X size={18}/></button></div>
        <button className="new-chat" onClick={clearChat}><Plus size={17}/> New conversation</button>
        <div className="side-label">WORKSPACE</div>
        <button className="side-link active"><MessageCircle size={17}/> AI Assistant <span className="live-dot"/></button>
        <button className="side-link" onClick={() => fileRef.current?.click()}><FileText size={17}/> My documents</button>
        <div className="side-label tools-label">YOUR HEALTH, MADE CLEARER</div>
        <div className="side-info"><div className="info-icon"><ShieldCheck size={17}/></div><div><strong>Privacy-conscious</strong><p>Use sample or de-identified documents only. Avoid sharing personal health identifiers.</p></div></div>
        <div className="sidebar-bottom"><div className="status-row"><span className={"status-dot " + (health.status === "ok" ? "online" : "")}/><span>API {health.status === "ok" ? "connected" : health.status === "offline" ? "offline" : "checking"}</span></div><div className="profile-mini"><div className="avatar"><UserRound size={17}/></div><div><strong>Guest workspace</strong><span>Local session</span></div><ChevronDown size={15}/></div></div>
      </aside>

      <main className="main-panel">
        <header className="topbar"><button className="icon-btn menu-btn" onClick={() => setSidebarOpen(true)}><Menu size={19}/></button><div className="breadcrumb">Workspace <span>/</span> <strong>AI Assistant</strong></div><div className="top-actions"><div className="secure-pill"><span/> Secure session</div><button className="icon-btn" title="Clear conversation" onClick={clearChat}><Trash2 size={17}/></button></div></header>
        <div className="content-wrap">
          <div className="welcome-strip"><div className="welcome-icon"><Stethoscope size={18}/></div><div><strong>Healthcare information, made clearer.</strong><span>Ask general health questions or explore your own educational documents.</span></div><div className="model-chip"><span/> GEMINI AI</div></div>

          {messages.length === 0 ? (
            <section className="welcome">
              <div className="eyebrow"><Sparkles size={14}/> YOUR AI HEALTH COMPANION</div>
              <h1>Clarity starts with<br/><em>the right questions.</em></h1>
              <p className="welcome-copy">Explore health topics, understand medical terminology, and make sense of health information — one conversation at a time.</p>
              <div className="suggestion-grid">{suggestions.map((item, i) => <button className="suggestion-card" key={item.title} onClick={() => sendMessage(item.prompt)}><div className="suggestion-icon"><item.icon size={18}/></div><strong>{item.title}</strong><span>{item.prompt}</span><ArrowUpRight className="suggestion-arrow" size={16}/></button>)}</div>
            </section>
          ) : (
            <section className="conversation">
              <div className="conversation-heading"><div><span className="eyebrow">YOUR CONVERSATION</span><h2>Let's explore this together.</h2></div><span className="message-count">{messages.length} messages</span></div>
              {messages.map(msg => <article className={"message " + msg.role} key={msg.id}><div className="message-avatar">{msg.role === "assistant" ? <HeartPulse size={17}/> : <UserRound size={17}/>}</div><div className="message-body"><div className="message-author">{msg.role === "assistant" ? "MediMind AI" : "You"} <span>{msg.role === "assistant" ? "HEALTH ASSISTANT" : "MESSAGE"}</span></div><p>{msg.content}</p>{msg.sources?.length > 0 && <div className="source-list">Sources: {msg.sources.join(", ")}</div>}</div></article>)}
              {loading && <article className="message assistant"><div className="message-avatar"><HeartPulse size={17}/></div><div className="message-body"><div className="message-author">MediMind AI <span>THINKING</span></div><div className="typing"><i/><i/><i/></div></div></article>}
              <div ref={endRef}/>
            </section>
          )}

          {notice && <div className="notice"><Check size={15}/>{notice}<button onClick={() => setNotice("")}><X size={14}/></button></div>}
          <div className="composer-wrap"><div className="composer"><textarea value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }} placeholder="Ask a health question..." rows={2}/><div className="composer-bottom"><div className="composer-tools"><button className="tool-btn" onClick={() => fileRef.current?.click()} disabled={uploading}><Paperclip size={16}/>{uploading ? "Uploading..." : "Attach PDF"}</button><span className="composer-hint">AI can make mistakes. Verify important information.</span></div><button className="send-btn" onClick={() => sendMessage()} disabled={!input.trim() || loading}><ArrowUp size={17}/></button></div></div><div className="composer-foot"><span>Press <kbd>Enter</kbd> to send · <kbd>Shift + Enter</kbd> for a new line</span><span><ShieldCheck size={13}/> Your session is stored locally</span></div></div>
          <input ref={fileRef} type="file" accept="application/pdf,.pdf" hidden onChange={e => uploadPdf(e.target.files?.[0])}/>
          <footer className="disclaimer"><ShieldCheck size={15}/><span><strong>Important:</strong> MediMind AI provides educational information only — not medical diagnosis, treatment, or emergency care. Always consult a qualified healthcare professional. In an emergency, contact local emergency services.</span></footer>
        </div>
      </main>
    </div>
  );
}

export default App;
