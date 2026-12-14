import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ADMIN_EMAIL, MEDIA_BUCKET, SUPABASE_URL, supabaseHeaders } from "../lib/supabase";

export const Route = createFileRoute("/admin")({ component: AdminPage });

type Card = { id: string; title: string; image_path: string | null; image_url: string | null; alt_text: string; sort_order: number; is_active: boolean; checkout_url: string };
type VisitorChoice = { id:number; first_name:string; last_name:string; card_id:string; created_at:string; status:"pending"|"approved"; request_key:string; approved_at:string|null };
type Settings = { display_name: string; handle: string; following_count: string; followers_count: string; likes_count: string; profile_image_path: string | null; tiktok_profile_url: string; checkout_url: string; blur_percentage: number };
type CardImage = { id:number; card_id:string; image_path:string; alt_text:string; sort_order:number; is_active:boolean };

function AdminPage() {
  const [token, setToken] = useState("");
  const [status, setStatus] = useState("Digite a senha para acessar o painel administrativo.");
  const [password, setPassword] = useState("");
  const [logged, setLogged] = useState(false);
  const [cards, setCards] = useState<Card[]>([]);
  const [extraImages, setExtraImages] = useState<CardImage[]>([]);
  const [visitors, setVisitors] = useState<VisitorChoice[]>([]);
  const [settings, setSettings] = useState<Settings>({ display_name:"Giovana Liiz", handle:"@giovanaliiz", following_count:"246", followers_count:"208 mil", likes_count:"1,6 mi", profile_image_path:null, tiktok_profile_url:"", checkout_url:"", blur_percentage:80 });
  const [busy, setBusy] = useState(false);

  async function api(path: string, init: RequestInit = {}) {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, { ...init, headers: { ...supabaseHeaders(token), ...(init.headers || {}) } });
    if (!response.ok) throw new Error((await response.text()) || "Falha ao acessar o banco.");
    return response.status === 204 ? null : response.json();
  }

  async function loadAdmin(accessToken: string) {
    const previous = token;
    setToken(accessToken);
    const response = await fetch(`${SUPABASE_URL}/rest/v1/site_settings?select=*`, { headers: supabaseHeaders(accessToken) });
    if (!response.ok) { setToken(previous); throw new Error("Este e-mail não está autorizado como administrador ou a sessão expirou."); }
    const rows = await response.json();
    if (rows[0]) setSettings(rows[0]);
    const cardRows = await fetch(`${SUPABASE_URL}/rest/v1/site_cards?select=*&order=sort_order.asc`, { headers: supabaseHeaders(accessToken) });
    if (!cardRows.ok) throw new Error("Não foi possível carregar os cards.");
    setCards(await cardRows.json());
    const imageRows = await fetch(`${SUPABASE_URL}/rest/v1/site_card_images?select=*&order=sort_order.asc`, { headers: supabaseHeaders(accessToken) });
    if (!imageRows.ok) throw new Error("Não foi possível carregar as fotos adicionais.");
    setExtraImages(await imageRows.json());
    const visitorRows = await fetch(`${SUPABASE_URL}/rest/v1/visitor_choices?select=id,first_name,last_name,card_id,created_at,status,request_key,approved_at&order=created_at.desc`, { headers: supabaseHeaders(accessToken) });
    if (!visitorRows.ok) throw new Error("Não foi possível carregar as escolhas recebidas.");
    setVisitors(await visitorRows.json());
    localStorage.setItem("site_admin_access_token", accessToken);
    setLogged(true);
    setStatus("Acesso administrativo confirmado.");
  }

  useEffect(() => {
    const saved = localStorage.getItem("site_admin_access_token");
    let active = true;
    async function init() {
      try {
        if (saved) {
          const response = await fetch(`${SUPABASE_URL}/auth/v1/user`, { headers: supabaseHeaders(saved) });
          if (!response.ok) throw new Error("Sua sessão expirou. Entre novamente.");
          const user = await response.json();
          if (user.email?.toLowerCase() !== ADMIN_EMAIL) throw new Error("Conta não autorizada.");
          if (active) await loadAdmin(saved);
        }
      } catch (error) {
        localStorage.removeItem("site_admin_access_token");
        if (active) { setLogged(false); setStatus(error instanceof Error ? error.message : "Não foi possível validar o acesso."); }
      }
    }
    void init();
    return () => { active = false; };
  }, []);

  async function signInWithPassword(event: React.FormEvent) {
    event.preventDefault();
    if (!password) { setStatus("Digite sua senha."); return; }
    setBusy(true);
    try {
      const response = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
        method:"POST", headers:supabaseHeaders(),
        body:JSON.stringify({ email:ADMIN_EMAIL, password })
      });
      const data = await response.json();
      if (!response.ok || !data.access_token) throw new Error(data.msg || data.message || "Senha incorreta ou senha ainda não configurada nesta conta.");
      if (data.user?.email?.toLowerCase() !== ADMIN_EMAIL) throw new Error("Conta não autorizada.");
      setPassword("");
      await loadAdmin(data.access_token);
    } catch(error) { setStatus(error instanceof Error ? error.message : "Falha ao entrar."); }
    finally { setBusy(false); }
  }

  async function approveVisitor(item: VisitorChoice) {
    setBusy(true);
    try {
      await api(`visitor_choices?id=eq.${item.id}`, {
        method: "PATCH",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify({ status: "approved", approved_at: new Date().toISOString() }),
      });
      setVisitors(rows => rows.map(row => row.id === item.id ? { ...row, status: "approved", approved_at: new Date().toISOString() } : row));
      setStatus(`Foto liberada para ${item.first_name} ${item.last_name}.`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Não foi possível liberar a foto.");
    } finally {
      setBusy(false);
    }
  }

  async function saveSettings(event: React.FormEvent) {
    event.preventDefault(); setBusy(true);
    try {
      await api("site_settings?id=eq.1", { method:"PATCH", headers:{Prefer:"return=minimal"}, body:JSON.stringify(settings) });
      setStatus("Dados do perfil salvos.");
    } catch(error) { setStatus(error instanceof Error ? error.message : "Erro ao salvar."); }
    finally { setBusy(false); }
  }

  async function saveCard(card: Card) {
    setBusy(true);
    try {
      await api(`site_cards?id=eq.${encodeURIComponent(card.id)}`, { method:"PATCH", headers:{Prefer:"return=minimal"}, body:JSON.stringify({title:card.title,alt_text:card.alt_text,is_active:card.is_active,sort_order:card.sort_order,image_path:card.image_path,image_url:card.image_url,checkout_url:card.checkout_url || ""}) });
      setStatus(`Card ${card.id} atualizado.`);
    } catch(error) { setStatus(error instanceof Error ? error.message : "Erro ao salvar card."); }
    finally { setBusy(false); }
  }

  async function upload(file: File, key: string) {
    if (!file.type.startsWith("image/") && !file.type.startsWith("video/")) throw new Error("Envie uma imagem ou vídeo.");
    if (file.size > 15 * 1024 * 1024) throw new Error("O arquivo deve ter no máximo 15 MB.");
    const safeName = file.name.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-zA-Z0-9._-]/g,"-");
    const path = `${key}/${Date.now()}-${safeName}`;
    const response = await fetch(`${SUPABASE_URL}/storage/v1/object/${MEDIA_BUCKET}/${path}`, {
      method:"POST", headers:{ apikey: (supabaseHeaders(token).apikey), Authorization:`Bearer ${token}`, "Content-Type":file.type, "x-upsert":"true" }, body:file
    });
    if (!response.ok) throw new Error(await response.text());
    return path;
  }

  async function uploadProfile(file?: File) {
    if (!file) return; setBusy(true);
    try { const path=await upload(file,"profile"); setSettings(s=>({...s,profile_image_path:path})); await api("site_settings?id=eq.1",{method:"PATCH",headers:{Prefer:"return=minimal"},body:JSON.stringify({profile_image_path:path})}); setStatus("Foto de perfil atualizada."); }
    catch(error){setStatus(error instanceof Error?error.message:"Falha no upload.");} finally{setBusy(false);}
  }

  async function uploadCardImage(cardId:string,file?:File) {
    if(!file)return; setBusy(true);
    try { const path=await upload(file,`cards/${cardId}`); const card=cards.find(c=>c.id===cardId); if(!card)return; const next={...card,image_path:path,image_url:null}; setCards(rows=>rows.map(c=>c.id===cardId?next:c)); await saveCard(next); }
    catch(error){setStatus(error instanceof Error?error.message:"Falha no upload.");} finally{setBusy(false);}
  }

  async function uploadExtraImages(cardId:string,files?:FileList|null) {
    if(!files?.length)return;
    setBusy(true);
    try {
      for (const file of Array.from(files)) {
        const path = await upload(file, `cards/${cardId}/gallery`);
        const inserted = await api("site_card_images", { method:"POST", headers:{Prefer:"return=representation"}, body:JSON.stringify({card_id:cardId,image_path:path,alt_text:file.name,sort_order:extraImages.filter(item=>item.card_id===cardId).length}) });
        if (inserted?.[0]) setExtraImages(rows=>[...rows,inserted[0]]);
      }
      setStatus("Fotos adicionais da opção Tudo cadastradas. Uma única liberação dará acesso a todas elas.");
    } catch(error) { setStatus(error instanceof Error?error.message:"Não foi possível cadastrar as fotos adicionais."); }
    finally { setBusy(false); }
  }

  function publicUrl(path:string|null) { return path ? `${SUPABASE_URL}/storage/v1/object/public/${MEDIA_BUCKET}/${path}` : ""; }

  function signOut() { localStorage.removeItem("site_admin_access_token"); setToken(""); setLogged(false); setCards([]); setStatus("Você saiu do painel."); }

  return (
    <main className="min-h-screen bg-[#080808] px-4 py-8 text-white sm:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex items-center justify-between gap-4">
          <div><p className="text-xs font-semibold tracking-[.25em] text-cyan-300">ÁREA RESTRITA</p><h1 className="mt-2 text-3xl font-bold">Painel administrativo</h1><p className="mt-1 text-sm text-white/50">Gerencie o conteúdo exibido no site.</p></div>
          <Link to="/" className="rounded-full border border-white/15 px-4 py-2 text-sm text-white/70">Voltar ao site</Link>
        </div>
        {!logged ? (
          <form onSubmit={signInWithPassword} className="mx-auto mt-16 max-w-md rounded-3xl border border-white/10 bg-white/[.04] p-6">
            <h2 className="text-xl font-semibold">Entrar como administrador</h2>
            <p className="mt-2 text-sm text-white/55">Digite sua senha para abrir a área administrativa.</p>
            <label className="mt-6 block text-sm text-white/70">Senha de acesso</label>
            <input type="password" value={password} onChange={e=>setPassword(e.target.value)} autoComplete="current-password" required className="mt-2 w-full rounded-xl border border-white/15 bg-black px-4 py-3 text-white outline-none focus:border-cyan-400" placeholder="Digite sua senha" />
            <button disabled={busy || !password} className="mt-4 w-full rounded-xl bg-cyan-400 px-4 py-3 font-bold text-black disabled:opacity-50">{busy?"Verificando...":"Entrar no painel"}</button>
            <p className="mt-4 text-sm text-white/60">{status}</p>
          </form>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-400/20 bg-emerald-400/5 p-4"><div><p className="font-semibold">Acesso autorizado</p><p className="text-sm text-white/55">{ADMIN_EMAIL}</p></div><button onClick={signOut} className="rounded-full border border-white/15 px-4 py-2 text-sm">Sair</button></div>
            <form onSubmit={saveSettings} className="rounded-2xl border border-white/10 bg-white/[.035] p-5">
              <h2 className="text-xl font-semibold">Perfil e informações</h2>
              <label className="mt-4 block text-sm text-white/65">Link do perfil do TikTok (botão Mensagem)<input type="url" value={settings.tiktok_profile_url || ""} onChange={e=>setSettings(s=>({...s,tiktok_profile_url:e.target.value}))} placeholder="https://www.tiktok.com/@seuperfil" className="mt-2 w-full rounded-xl border border-white/15 bg-black px-3 py-3 text-white outline-none focus:border-cyan-400"/></label>
              <p className="mt-2 text-xs text-white/40">Ao tocar em Mensagem, a pessoa será direcionada para esse perfil no TikTok.</p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {([["display_name","Nome do perfil"],["handle","Usuário"],["following_count","Seguindo"],["followers_count","Seguidores"],["likes_count","Curtidas"]] as const).map(([key,label])=><label key={key} className="text-sm text-white/65">{label}<input value={settings[key]} onChange={e=>setSettings(s=>({...s,[key]:e.target.value}))} className="mt-2 w-full rounded-xl border border-white/15 bg-black px-3 py-3 text-white outline-none focus:border-cyan-400"/></label>)}
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-4"><label className="cursor-pointer rounded-xl border border-white/15 px-4 py-3 text-sm">Trocar foto de perfil<input type="file" accept="image/*" className="hidden" onChange={e=>void uploadProfile(e.target.files?.[0])}/></label>{settings.profile_image_path&&<img src={publicUrl(settings.profile_image_path)} alt="Foto de perfil" className="h-16 w-16 rounded-full object-cover"/>}</div>
              <button disabled={busy} className="mt-5 rounded-xl bg-cyan-400 px-5 py-3 font-bold text-black disabled:opacity-50">Salvar perfil</button>
            </form>
            <form onSubmit={saveSettings} className="rounded-2xl border border-cyan-400/20 bg-cyan-400/[.04] p-5">
              <h2 className="text-xl font-semibold">Desfoque geral das fotos</h2>
              <p className="mt-1 text-sm text-white/50">Ajuste uma única porcentagem para todas as prévias do site. O padrão é 80%; fotos já liberadas aparecem sem desfoque.</p>
              <div className="mt-5 flex items-center gap-4">
                <input type="range" min="0" max="100" step="1" value={Math.max(0, Math.min(100, Number(settings.blur_percentage ?? 80)))} onChange={e=>setSettings(s=>({...s,blur_percentage:Number(e.target.value)}))} className="w-full accent-cyan-400"/>
                <span className="min-w-14 text-right text-xl font-bold text-cyan-200">{settings.blur_percentage ?? 80}%</span>
              </div>
              <button disabled={busy} className="mt-4 rounded-xl bg-cyan-400 px-5 py-3 font-bold text-black disabled:opacity-50">Salvar desfoque geral</button>
            </form>
            <section className="rounded-2xl border border-white/10 bg-white/[.035] p-5">
              <h2 className="text-xl font-semibold">Fotos e nomes dos cards</h2>
              <p className="mt-1 text-sm text-white/50">Troque a imagem, edite o nome ou oculte uma opção. A opção Tudo aceita várias fotos e uma liberação concede acesso ao conjunto completo.</p>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {cards.map(card=><article key={card.id} className="rounded-xl border border-white/10 bg-black/40 p-4">
                  {(card.image_path||card.image_url)&&<img src={card.image_path?publicUrl(card.image_path):card.image_url||""} alt={card.alt_text} className="mb-3 aspect-[4/3] w-full rounded-lg object-cover"/>}
                  <label className="block text-sm text-white/65">Nome do card<input value={card.title} onChange={e=>setCards(rows=>rows.map(c=>c.id===card.id?{...c,title:e.target.value}:c))} className="mt-2 w-full rounded-lg border border-white/15 bg-black px-3 py-2 text-white"/></label>
                  <label className="mt-3 block cursor-pointer rounded-lg border border-white/15 px-3 py-2 text-center text-sm">Enviar nova foto ou vídeo<input type="file" accept="image/*,video/mp4,video/webm" className="hidden" onChange={e=>void uploadCardImage(card.id,e.target.files?.[0])}/></label>
                  <label className="mt-3 block text-sm text-white/65">Link de checkout desta opção
                    <input type="url" value={card.checkout_url || ""} onChange={e=>setCards(rows=>rows.map(c=>c.id===card.id?{...c,checkout_url:e.target.value}:c))} placeholder="https://link-de-pagamento..." className="mt-2 w-full rounded-lg border border-white/15 bg-black px-3 py-3 text-white outline-none focus:border-cyan-400"/>
                  </label>
                  <p className="mt-1 text-xs text-white/40">Este link será usado somente para a opção {card.title || card.id}.</p>
                  {card.id === "Tudo" && <div className="mt-4 rounded-lg border border-emerald-400/20 bg-emerald-400/5 p-3"><p className="text-sm font-semibold text-emerald-200">Galeria da opção Tudo</p><p className="mt-1 text-xs text-white/50">{extraImages.filter(item=>item.card_id==="Tudo").length} fotos adicionais cadastradas.</p><label className="mt-3 block cursor-pointer rounded-lg border border-emerald-300/30 px-3 py-2 text-center text-sm text-emerald-100">Adicionar várias fotos<input type="file" accept="image/*" multiple className="hidden" onChange={e=>void uploadExtraImages(card.id,e.target.files)}/></label>{extraImages.filter(item=>item.card_id==="Tudo").map(item=><div key={item.id} className="mt-2 flex items-center gap-2"><img src={publicUrl(item.image_path)} alt={item.alt_text} className="h-12 w-12 rounded-md object-cover"/><span className="min-w-0 truncate text-xs text-white/60">{item.alt_text || "Foto adicional"}</span></div>)}</div>}
                  <label className="mt-3 flex items-center gap-2 text-sm text-white/65"><input type="checkbox" checked={card.is_active} onChange={e=>setCards(rows=>rows.map(c=>c.id===card.id?{...c,is_active:e.target.checked}:c))}/> Exibir no site</label>
                  <button disabled={busy} onClick={()=>void saveCard(card)} className="mt-3 w-full rounded-lg bg-white px-3 py-2 text-sm font-bold text-black">Salvar card</button>
                </article>)}
              </div>
            </section>
            <section className="rounded-2xl border border-white/10 bg-white/[.035] p-5">
              <h2 className="text-xl font-semibold">Escolhas recebidas</h2>
              <p className="mt-1 text-sm text-white/50">Últimas 100 solicitações. Confira nome e sobrenome e libere manualmente após confirmar o pagamento.</p>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[520px] text-left text-sm">
                  <thead className="text-white/45"><tr><th className="pb-3">Nome completo</th><th className="pb-3">Foto</th><th className="pb-3">Data</th><th className="pb-3">Status / ação</th></tr></thead>
                  <tbody>{visitors.map(item=><tr key={item.id} className="border-t border-white/10"><td className="py-3 font-medium">{item.first_name} {item.last_name}</td><td className="py-3">{item.card_id}</td><td className="py-3 text-white/55">{new Date(item.created_at).toLocaleString("pt-BR")}</td><td className="py-3">{item.status === "approved" ? <span className="font-semibold text-emerald-300">Liberada</span> : <button type="button" disabled={busy} onClick={()=>void approveVisitor(item)} className="rounded-full bg-emerald-400 px-3 py-2 text-xs font-bold text-black disabled:opacity-50">Liberar foto</button>}</td></tr>)}</tbody>
                </table>
                {visitors.length===0&&<p className="py-5 text-sm text-white/45">Ainda não há escolhas registradas.</p>}
              </div>
            </section>
            <p className="text-sm text-white/55">{status}</p>
          </div>
        )}
      </div>
    </main>
  );
}
