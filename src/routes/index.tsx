import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Check, ChevronDown, LoaderCircle, ArrowLeft, Camera, LockKeyhole, Bell, Forward, UserPlus } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { SUPABASE_URL, supabaseHeaders } from "../lib/supabase";

export const Route = createFileRoute("/")({ component: Index });

// Cadastre aqui o endereço externo do checkout.


type Step = "gallery" | "loading" | "name" | "preview" | "unlock";

function Index() {
  const [choices, setChoices] = useState<Array<{ id: string; title: string; image: string; alt: string; images: string[]; checkout_url: string }>>([]);
  const [profile, setProfile] = useState({ display_name: "Giovana Liiz", handle: "@giovanaliiz", following_count: "246", followers_count: "208 mil", likes_count: "1,6 mi", profile_image_path: null as string | null, tiktok_profile_url: "", checkout_url: "", blur_percentage: 80 });
  const [selected, setSelected] = useState<string | null>(null);
  const [step, setStep] = useState<Step>("gallery");
  const [progress, setProgress] = useState(0);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [splashVisible, setSplashVisible] = useState(true);
  const [requestKey, setRequestKey] = useState<string | null>(null);
  const [requestStatus, setRequestStatus] = useState<"pending" | "approved" | null>(null);
  const [deviceKey, setDeviceKey] = useState<string | null>(null);
  const [deviceRequests, setDeviceRequests] = useState<Array<{ id:number; card_id:string; status:"pending"|"approved"; request_key:string }>>([]);
  const [fullscreenImageIndex, setFullscreenImageIndex] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    const splashStartedAt = Date.now();
    async function loadPublicContent() {
      try {
        const headers = supabaseHeaders();
        const [settingsResponse, cardsResponse, imagesResponse] = await Promise.all([
          fetch(SUPABASE_URL + "/rest/v1/site_settings?select=*&id=eq.1", { headers }),
          fetch(SUPABASE_URL + "/rest/v1/site_cards?select=*&is_active=eq.true&order=sort_order.asc", { headers }),
          fetch(SUPABASE_URL + "/rest/v1/site_card_images?select=*&is_active=eq.true&order=sort_order.asc", { headers }),
        ]);
        if (settingsResponse.ok) {
          const rows = await settingsResponse.json();
          if (active && rows[0]) setProfile(rows[0]);
        }
        if (cardsResponse.ok) {
          const rows = await cardsResponse.json();
          const imageRows = imagesResponse.ok ? await imagesResponse.json() : [];
          if (active) setChoices(rows.map((card: any) => {
            const extras = imageRows.filter((item: any) => item.card_id === card.id).map((item: any) => SUPABASE_URL + "/storage/v1/object/public/site-media/" + item.image_path);
            const cover = card.image_path ? SUPABASE_URL + "/storage/v1/object/public/site-media/" + card.image_path : (card.image_url || "");
            return { id: card.id, title: card.title, image: cover, alt: card.alt_text || card.title, images: card.id === "Tudo" ? [...(cover ? [cover] : []), ...extras] : (cover ? [cover] : []), checkout_url: card.checkout_url || "" };
          }));
        }
      } catch (error) { console.error("Não foi possível carregar conteúdo atualizado.", error); }
      finally {
        const remaining = Math.max(0, 1800 - (Date.now() - splashStartedAt));
        window.setTimeout(() => { if (active) setSplashVisible(false); }, remaining);
      }
    }
    void loadPublicContent();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    let savedDeviceKey = localStorage.getItem("visitor_photo_device_key");
    if (!savedDeviceKey) { savedDeviceKey = crypto.randomUUID(); localStorage.setItem("visitor_photo_device_key", savedDeviceKey); }
    setDeviceKey(savedDeviceKey);
    const savedFirst = localStorage.getItem("visitor_first_name") || "";
    const savedLast = localStorage.getItem("visitor_last_name") || "";
    if (savedFirst) setFirstName(savedFirst);
    if (savedLast) setLastName(savedLast);
    async function restoreRequests() {
      try {
        const response = await fetch(SUPABASE_URL + "/rest/v1/visitor_choices?select=id,first_name,last_name,card_id,status,request_key,device_key&device_key=eq." + encodeURIComponent(savedDeviceKey!) + "&order=created_at.desc", { headers: { ...supabaseHeaders(), "x-device-key": savedDeviceKey! } });
        if (!response.ok) throw new Error("Não foi possível recuperar suas solicitações.");
        let rows = await response.json();
        if (!rows.length) {
          const legacyKey = localStorage.getItem("visitor_photo_request_key");
          if (legacyKey) {
            const legacyResponse = await fetch(SUPABASE_URL + "/rest/v1/visitor_choices?select=id,first_name,last_name,card_id,status,request_key,device_key&request_key=eq." + encodeURIComponent(legacyKey), { headers: { ...supabaseHeaders(), "x-request-key": legacyKey } });
            if (legacyResponse.ok) rows = await legacyResponse.json();
            if (rows[0]?.device_key) { savedDeviceKey = rows[0].device_key; localStorage.setItem("visitor_photo_device_key", savedDeviceKey!); setDeviceKey(savedDeviceKey); }
          }
        }
        if (!active || !rows.length) return;
        const latest = rows[0];
        if (!savedFirst) { setFirstName(latest.first_name); localStorage.setItem("visitor_first_name", latest.first_name); }
        if (!savedLast) { setLastName(latest.last_name); localStorage.setItem("visitor_last_name", latest.last_name); }
        setDeviceRequests(rows.map((row: any) => ({ id:row.id, card_id:row.card_id, status:row.status, request_key:row.request_key })));
      } catch (error) { console.error("Não foi possível recuperar suas solicitações.", error); }
    }
    void restoreRequests();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!deviceKey) return;
    let active = true;
    async function refreshRequests() {
      try {
        const response = await fetch(SUPABASE_URL + "/rest/v1/visitor_choices?select=id,card_id,status,request_key&device_key=eq." + encodeURIComponent(deviceKey) + "&order=created_at.desc", { headers: { ...supabaseHeaders(), "x-device-key": deviceKey } });
        if (!response.ok) return;
        const rows = await response.json();
        if (!active) return;
        setDeviceRequests(rows);
        if (requestKey) { const current = rows.find((row:any) => row.request_key === requestKey); if (current) setRequestStatus(current.status); }
      } catch (error) { console.error("Não foi possível atualizar as solicitações.", error); }
    }
    void refreshRequests();
    const timer = window.setInterval(refreshRequests, 5000);
    return () => { active = false; window.clearInterval(timer); };
  }, [deviceKey, requestKey]);

  useEffect(() => {
    if (step !== "loading") return;
    const timer = window.setInterval(() => {
      setProgress((value) => {
        const next = Math.min(value + 1, 95);
        if (next >= 95) {
          window.clearInterval(timer);
          window.setTimeout(() => { if (firstName.trim() && lastName.trim()) void createPhotoRequest(); else setStep("name"); }, 180);
        }
        return next;
      });
    }, 25);
    return () => window.clearInterval(timer);
  }, [step]);

  function confirmChoice() {
    if (!selected) return;
    const existing = deviceRequests.find((request) => request.card_id === selected);
    if (existing) { setRequestKey(existing.request_key); setRequestStatus(existing.status); setStep("unlock"); return; }
    setRequestKey(null);
    setRequestStatus(null);
    setProgress(0);
    setStep("loading");
  }

  async function createPhotoRequest() {
    if (!selected || !firstName.trim() || !lastName.trim() || !deviceKey) return;
    try {
      const key = crypto.randomUUID();
      const response = await fetch(SUPABASE_URL + "/rest/v1/visitor_choices", {
        method:"POST", headers:{ ...supabaseHeaders(), Prefer:"return=representation", "x-device-key":deviceKey },
        body:JSON.stringify({ first_name:firstName.trim(), last_name:lastName.trim(), card_id:selected, request_key:key, device_key:deviceKey, status:"pending" }),
      });
      if (!response.ok) throw new Error("Não foi possível registrar sua solicitação. Tente novamente.");
      const rows = await response.json();
      localStorage.setItem("visitor_first_name", firstName.trim());
      localStorage.setItem("visitor_last_name", lastName.trim());
      localStorage.setItem("visitor_photo_request_key", key);
      setRequestKey(key); setRequestStatus("pending");
      if (rows[0]) setDeviceRequests(current => [{ id:rows[0].id, card_id:selected, status:"pending", request_key:key }, ...current]);
      setStep("preview");
    } catch (error) { console.error("Não foi possível registrar a escolha.", error); window.alert(error instanceof Error ? error.message : "Não foi possível registrar sua solicitação."); setStep("gallery"); }
  }

  async function submitName(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!firstName.trim() || !lastName.trim()) return;
    localStorage.setItem("visitor_first_name", firstName.trim());
    localStorage.setItem("visitor_last_name", lastName.trim());
    await createPhotoRequest();
  }

  function openCheckout() {
    setStep("unlock");
    const checkoutUrl = chosen?.checkout_url?.trim() || "";
    if (checkoutUrl && /^https:\/\//i.test(checkoutUrl)) {
      window.location.assign(checkoutUrl);
    } else {
      window.alert("O link de pagamento ainda não foi configurado na área administrativa. Sua solicitação ficou salva como aguardando liberação.");
    }
  }

  const chosen = choices.find((choice) => choice.id === selected);

  return (
    <main
      onContextMenu={(event) => event.preventDefault()}
      onDragStart={(event) => event.preventDefault()}
      className="min-h-screen bg-black px-4 pb-14 pt-7 text-white sm:px-6 sm:pt-10"
      style={{ WebkitTouchCallout: "none", WebkitUserSelect: "none", userSelect: "none" }}
    >
      {splashVisible && (
        <div className="fixed inset-0 z-[200] flex min-h-[100dvh] items-center justify-center bg-black text-white animate-[splashFadeIn_.35s_ease-out]" role="status" aria-label="Carregando site">
          <div className="flex flex-col items-center">
            <div className="splash-tiktok-mark mb-5" aria-hidden="true">
              <svg viewBox="0 0 64 64" className="h-16 w-16" fill="none">
                <path d="M39 8v31.2a13.2 13.2 0 1 1-11.2-13.05v8.9a4.6 4.6 0 1 0 2.3 4V8h8.9Z" fill="#25F4EE" transform="translate(-2 1)" />
                <path d="M39 8v31.2a13.2 13.2 0 1 1-11.2-13.05v8.9a4.6 4.6 0 1 0 2.3 4V8h8.9Z" fill="#FE2C55" transform="translate(2 -1)" />
                <path d="M39 8v31.2a13.2 13.2 0 1 1-11.2-13.05v8.9a4.6 4.6 0 1 0 2.3 4V8h8.9Z" fill="white" />
                <path d="M39 8c.8 6.1 4.3 9.8 10 11v8.7c-4.1-.2-7.4-1.5-10-3.7V8Z" fill="white" />
              </svg>
            </div>
            <p className="text-[26px] font-bold tracking-tight text-white">TikTok</p>
            <div className="mt-8 h-[2px] w-24 overflow-hidden rounded-full bg-white/15">
              <span className="splash-loading-line block h-full w-1/2 rounded-full bg-white/90" />
            </div>
          </div>
        </div>
      )}
      <div className="mx-auto w-full max-w-6xl">
        <header className="border-b border-white/10 pb-7">
          <div className="mb-4 flex h-9 items-center justify-end gap-5 sm:mb-5 sm:h-10 sm:gap-6"><span aria-label="Notificações" className="flex h-8 w-8 items-center justify-center text-white sm:h-9 sm:w-9"><Bell className="h-6 w-6 stroke-[2.1] sm:h-7 sm:w-7" /></span><Link to="/admin" aria-label="Abrir área administrativa" title="Área administrativa" className="flex h-8 w-8 items-center justify-center text-white transition hover:opacity-75 sm:h-9 sm:w-9"><Forward className="h-7 w-7 stroke-[2.1] sm:h-8 sm:w-8" /></Link></div>
          <div className="flex items-center justify-between gap-4 sm:gap-8">
            <div className="min-w-0 flex-1">
              <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-7xl">{profile.display_name}</h1>
              <p className="mt-1 text-base font-semibold text-white/55 sm:text-3xl">{profile.handle}</p>
              <div className="mt-5 grid max-w-[490px] grid-cols-3 gap-3 sm:mt-8 sm:gap-7">
                <div><p className="text-xl font-semibold sm:text-4xl">{profile.following_count}</p><p className="text-xs text-white/55 sm:text-lg">Seguindo</p></div>
                <div><p className="text-xl font-semibold sm:text-3xl">{profile.followers_count}</p><p className="text-xs text-white/55 sm:text-lg">Seguidores</p></div>
                <div><p className="text-xl font-semibold sm:text-3xl">{profile.likes_count}</p><p className="text-xs text-white/55 sm:text-lg">Curtidas</p></div>
              </div>
            </div>
            <div className="relative mr-1 shrink-0 rounded-full bg-gradient-to-br from-sky-400 via-cyan-400 to-teal-300 p-[3px] sm:mr-2 sm:p-[4px]">
              <div className="rounded-full bg-black p-[3px] sm:p-[4px]">
                {profile.profile_image_path ? <img src={SUPABASE_URL + "/storage/v1/object/public/site-media/" + profile.profile_image_path} alt="Foto de perfil" draggable={false} onContextMenu={(event) => event.preventDefault()} className="pointer-events-none h-[104px] w-[104px] select-none rounded-full object-cover [-webkit-touch-callout:none] sm:h-72 sm:w-72" /> : <div className="flex h-[104px] w-[104px] items-center justify-center rounded-full bg-zinc-900 text-xs text-white/35 sm:h-72 sm:w-72">Sem foto</div>}
              </div>
              <span className="absolute bottom-0 right-0 h-6 w-6 rounded-full border-[3px] border-black bg-green-500 sm:h-10 sm:w-10 sm:border-4" />
            </div>
          </div>
          <div className="mt-6 grid w-full grid-cols-[minmax(0,1fr)_112px_48px] items-center gap-2 sm:mt-6 sm:grid-cols-[minmax(0,1fr)_220px_64px] sm:gap-3">
            <button type="button" onClick={() => {
              const url = profile.tiktok_profile_url?.trim();
              if (url && (url.startsWith("https://www.tiktok.com/") || url.startsWith("https://tiktok.com/"))) window.location.assign(url);
              else window.alert("O link do perfil do TikTok ainda não foi configurado.");
            }} className="flex h-12 w-full items-center justify-center rounded-full bg-[#202020] px-4 text-base font-bold text-white transition hover:bg-[#292929] sm:h-16 sm:px-8 sm:text-2xl">Mensagem</button>
            <div aria-hidden="true" className="flex h-12 items-center justify-center gap-1 rounded-full bg-[#202020] px-2 text-sm font-bold text-white sm:h-16 sm:px-5 sm:text-xl">Amigos <ChevronDown className="h-4 w-4 fill-white sm:h-5 sm:w-5" /></div>
            <div aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-full bg-[#202020] text-white sm:h-16 sm:w-16"><UserPlus className="h-5 w-5 sm:h-7 sm:w-7" /></div>
          </div>
          <div className="mt-7 text-center">
            <h2 className="text-lg font-semibold sm:text-2xl">Escolha sua opção</h2>
            <p className="mt-1 text-sm text-white/60 sm:text-base">Toque em uma foto para escolher</p>
            <ChevronDown className="mx-auto mt-2 h-6 w-6 animate-bounce text-cyan-300" />
          </div>
        </header>

        <section aria-label="Opções disponíveis" className="mt-5 grid grid-cols-2 gap-2 sm:mt-7 sm:gap-4">
          {choices.map((choice) => {
            const active = selected === choice.id;
            const approved = deviceRequests.some((request) => request.card_id === choice.id && request.status === "approved");
            return (
              <article key={choice.id} className={`relative aspect-[4/5] overflow-hidden rounded-xl bg-zinc-900 transition ${approved ? "ring-2 ring-emerald-400/80" : active ? "ring-2 ring-cyan-400 ring-offset-2 ring-offset-black" : ""}`}>
                <button type="button" onClick={() => { if (approved) { setSelected(choice.id); setRequestStatus("approved"); setStep("unlock"); } else setSelected(choice.id); }} aria-pressed={active} aria-label={`Selecionar opção ${choice.id}`} className="group absolute inset-0 h-full w-full text-left outline-none focus-visible:ring-2 focus-visible:ring-cyan-300">
                  {choice.id === "Tudo" && choice.images.length > 1 ? <div aria-hidden="true" className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-4 gap-[2px] overflow-hidden">{choice.images.slice(0, 12).map((src, index) => <img key={src + "-" + index} src={src} alt="" draggable={false} className="h-full w-full select-none object-cover" style={!approved ? { filter: "blur(" + (Math.max(0, Math.min(100, Number(profile.blur_percentage ?? 80))) * 0.2) + "px)", transform: "scale(1.12)" } : undefined} />)}</div> : choice.image ? <img src={choice.image} alt={choice.alt} draggable={false} onContextMenu={(event) => event.preventDefault()} className="pointer-events-none h-full w-full select-none object-cover [-webkit-touch-callout:none] transition duration-500 group-hover:scale-105" style={!approved ? { filter: "blur(" + (Math.max(0, Math.min(100, Number(profile.blur_percentage ?? 80))) * 0.2) + "px)", transform: "scale(1.12)" } : undefined} /> : <span className="absolute inset-0 flex items-center justify-center text-sm font-medium text-white/35">Foto ainda não cadastrada</span>}
                  <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/5 to-black/10" />
                  <span className="absolute bottom-3 left-3 text-lg font-bold tracking-wide text-white sm:bottom-4 sm:left-4 sm:text-2xl">{choice.title || choice.id}</span>
                  {!active && !approved && <svg viewBox="0 0 48 48" aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 h-12 w-12 -translate-x-1/2 -translate-y-1/2 animate-pulse text-white drop-shadow-[0_2px_8px_rgba(0,0,0,.75)]"><path d="M18.5 22.5V10.8a3.5 3.5 0 0 1 7 0v10.1-4.2a3.2 3.2 0 0 1 6.4 0v5.1-2.2a3 3 0 0 1 6 0v9.1c0 8-5.2 13.3-13.1 13.3h-2.1c-4.3 0-7.2-2-9.4-5.5l-5.1-8.1a3.4 3.4 0 0 1 5.7-3.7l4.6 5.2Z" fill="currentColor" fillOpacity=".88" stroke="rgba(0,0,0,.5)" strokeWidth="1.2" strokeLinejoin="round" /></svg>}
                  {approved && <span className="absolute inset-x-2 bottom-2 flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-2 py-3 text-xs font-extrabold text-black shadow-lg sm:inset-x-3 sm:bottom-3 sm:text-sm"><Check className="h-4 w-4" /> FOTO LIBERADA</span>}
                  {active && !approved && <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-cyan-500 text-black shadow-lg"><Check className="h-5 w-5" /></span>}
                </button>
                {active && <button type="button" onClick={confirmChoice} className="absolute bottom-3 left-3 right-3 z-10 rounded-full bg-cyan-400 px-3 py-3 text-sm font-bold text-black shadow-lg transition hover:bg-cyan-300 sm:bottom-4 sm:left-4 sm:right-4 sm:text-base">Confirmar escolha</button>}
              </article>
            );
          })}
        </section>
      </div>

      {fullscreenImageIndex !== null && chosen && requestStatus === "approved" && (
        <div className="fixed inset-0 z-[300] flex h-[100dvh] w-screen items-center justify-center bg-black" onContextMenu={(event) => event.preventDefault()} onDragStart={(event) => event.preventDefault()} style={{ WebkitTouchCallout:"none", WebkitUserSelect:"none", userSelect:"none" }}>
          <button type="button" onClick={() => setFullscreenImageIndex(null)} aria-label="Fechar visualização ampliada" className="absolute right-4 top-[max(18px,env(safe-area-inset-top))] z-20 rounded-full border border-white/20 bg-black/60 px-4 py-3 text-sm font-semibold text-white backdrop-blur">Fechar ✕</button>
          <img src={chosen.images[fullscreenImageIndex] || chosen.image} alt="Foto liberada em tela cheia" draggable={false} onContextMenu={(event) => event.preventDefault()} className="max-h-[100dvh] max-w-full select-none object-contain [-webkit-touch-callout:none]" />
          {chosen.id === "Tudo" && chosen.images.length > 1 && <div className="absolute bottom-[max(20px,env(safe-area-inset-bottom))] left-1/2 z-20 -translate-x-1/2 rounded-full bg-black/65 px-4 py-2 text-xs font-semibold text-white/80 backdrop-blur">{fullscreenImageIndex + 1} / {chosen.images.length}</div>}
        </div>
      )}

      {step !== "gallery" && chosen && (
        <div className="fixed inset-0 z-[100] h-[100dvh] w-screen overflow-hidden bg-[#050505] text-white animate-[fadeIn_.35s_ease-out]">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,#242424_0%,#090909_55%,#000_100%)]" />
          <div className="absolute inset-0 bg-black/25" />

          <div className="absolute left-0 right-0 top-0 z-30 flex items-center justify-between px-5 pt-[max(18px,env(safe-area-inset-top))]">
            <button type="button" onClick={() => setStep("gallery")} aria-label="Voltar às opções" className="rounded-full border border-white/10 bg-black/45 p-3 text-white/80 backdrop-blur-xl transition hover:bg-white/15"><ArrowLeft className="h-5 w-5" /></button>
            <span className="rounded-full border border-white/10 bg-black/45 px-4 py-2 text-[11px] font-semibold tracking-[0.18em] text-white/65 backdrop-blur-xl">OPÇÃO {chosen.id.toUpperCase()}</span>
            <span className="w-11" />
          </div>

          <div className="absolute inset-0 flex items-center justify-center px-3 pb-8 pt-16">
            <div className="relative h-[min(72dvh,780px)] w-[min(88vw,520px)] overflow-visible sm:h-[78dvh] sm:w-[min(72vw,560px)]">
              <div className="absolute -inset-[5px] rounded-[2.15rem] bg-white/[0.035] blur-md" />
              <div className="absolute inset-0 overflow-hidden rounded-[2rem] border border-white/15 bg-zinc-900 shadow-[0_25px_100px_rgba(0,0,0,0.8)]">
                {step === "loading" && chosen.id === "Tudo" && chosen.images.length > 1 ? <div aria-hidden="true" className="absolute inset-0 grid grid-cols-3 grid-rows-4 gap-[2px] overflow-hidden bg-black">{chosen.images.slice(0, 12).map((src, index) => <img key={`${src}-${index}`} src={src} alt="" draggable={false} className="h-full w-full select-none object-cover" style={{ filter: "blur(" + (Math.max(0, Math.min(100, Number(profile.blur_percentage ?? 80))) * 0.2) + "px)", transform: "scale(1.12)" }} />)}</div> : requestStatus === "approved" && chosen.id === "Tudo" ? <div className="absolute inset-0 grid grid-cols-2 content-start gap-3 overflow-y-auto bg-black/80 p-3">{chosen.images.map((src, index) => <button key={`${src}-${index}`} type="button" onClick={() => setFullscreenImageIndex(index)} onContextMenu={(event) => event.preventDefault()} className="group relative overflow-hidden rounded-xl bg-zinc-900 outline-none focus-visible:ring-2 focus-visible:ring-emerald-300" aria-label={`Ampliar foto ${index + 1}`}><img src={src} alt={`Foto liberada ${index + 1}`} draggable={false} className="pointer-events-none h-48 w-full select-none object-cover [-webkit-touch-callout:none]" /><span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/10"><svg viewBox="0 0 48 48" aria-hidden="true" className="h-10 w-10 animate-pulse text-white drop-shadow-[0_2px_8px_rgba(0,0,0,.8)]"><path d="M18.5 22.5V10.8a3.5 3.5 0 0 1 7 0v10.1-4.2a3.2 3.2 0 0 1 6.4 0v5.1-2.2a3 3 0 0 1 6 0v9.1c0 8-5.2 13.3-13.1 13.3h-2.1c-4.3 0-7.2-2-9.4-5.5l-5.1-8.1a3.4 3.4 0 0 1 5.7-3.7l4.6 5.2Z" fill="currentColor" fillOpacity=".9" /></svg></span><span className="absolute bottom-2 right-2 rounded-full bg-black/65 px-2 py-1 text-[10px] font-semibold text-white">TOCAR PARA AMPLIAR</span></button>)}</div> : requestStatus === "approved" && chosen.image ? <button type="button" onClick={() => setFullscreenImageIndex(0)} onContextMenu={(event) => event.preventDefault()} className="group absolute inset-0 h-full w-full" aria-label="Ampliar foto liberada"><img src={chosen.image} alt="Foto liberada" draggable={false} className="pointer-events-none h-full w-full select-none object-contain [-webkit-touch-callout:none]" /><span className="pointer-events-none absolute inset-0 flex items-center justify-center"><svg viewBox="0 0 48 48" aria-hidden="true" className="h-12 w-12 animate-pulse text-white drop-shadow-[0_2px_8px_rgba(0,0,0,.8)]"><path d="M18.5 22.5V10.8a3.5 3.5 0 0 1 7 0v10.1-4.2a3.2 3.2 0 0 1 6.4 0v5.1-2.2a3 3 0 0 1 6 0v9.1c0 8-5.2 13.3-13.1 13.3h-2.1c-4.3 0-7.2-2-9.4-5.5l-5.1-8.1a3.4 3.4 0 0 1 5.7-3.7l4.6 5.2Z" fill="currentColor" fillOpacity=".9" /></svg></span></button> : chosen.image && <img src={chosen.image} alt="Prévia protegida da foto selecionada" draggable={false} onContextMenu={(event) => event.preventDefault()} className="pointer-events-none h-full w-full scale-105 select-none object-cover blur-[10px] opacity-[0.22] [-webkit-touch-callout:none]" />}
                <div className={`absolute inset-0 ${requestStatus === "approved" && chosen.id === "Tudo" ? "pointer-events-none bg-transparent" : "bg-black/25"}`} />
                {step === "loading" ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/15 text-center">
                    <p className="text-5xl font-semibold tracking-tight text-white drop-shadow-[0_3px_18px_rgba(0,0,0,0.8)] sm:text-6xl">{progress}%</p>
                    <p className="mt-3 text-xs font-semibold uppercase tracking-[0.22em] text-white/75 sm:text-sm">Carregando escolha</p>
                  </div>
                ) : requestStatus === "approved" ? null : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="rounded-full border border-white/20 bg-black/40 p-5 shadow-2xl backdrop-blur-2xl">
                      <LockKeyhole className="h-9 w-9 text-white/75" />
                    </div>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-black/80 to-transparent" />
              </div>
              {step === "loading" && (
                <svg className="pointer-events-none absolute -inset-[5px] h-[calc(100%+10px)] w-[calc(100%+10px)] overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                  <rect x="1.5" y="1.5" width="97" height="97" rx="8" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
                  <path d="M 50 1.5 H 91.5 Q 98.5 1.5 98.5 8.5 V 91.5 Q 98.5 98.5 91.5 98.5 H 8.5 Q 1.5 98.5 1.5 91.5 V 8.5 Q 1.5 1.5 8.5 1.5 H 50" fill="none" stroke="url(#photoProgressGradient)" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" pathLength="100" strokeDasharray={`${progress} ${100 - progress}`} strokeDashoffset="0" vectorEffect="non-scaling-stroke" style={{ transition: "stroke-dasharray 35ms linear" }} />
                  <defs>
                    <linearGradient id="photoProgressGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#38bdf8" />
                      <stop offset="55%" stopColor="#22d3ee" />
                      <stop offset="100%" stopColor="#6ee7b7" />
                    </linearGradient>
                  </defs>
                </svg>
              )}
            </div>
          </div>

          {step === "loading" && (
            <div className="absolute bottom-[max(5vh,28px)] left-1/2 z-40 -translate-x-1/2 text-center">
              <LoaderCircle className="mx-auto h-5 w-5 animate-spin text-cyan-300/80" />
              <p className="mt-2 text-[10px] font-medium tracking-[0.18em] text-white/40">PREPARANDO SUA PRÉVIA</p>
            </div>
          )}

          {step === "name" && (
            <form onSubmit={submitName} className="absolute bottom-[max(4vh,24px)] left-1/2 z-40 w-[min(88vw,390px)] -translate-x-1/2 rounded-[1.75rem] border border-white/15 bg-[#101010]/85 p-5 shadow-[0_20px_80px_rgba(0,0,0,0.85)] backdrop-blur-2xl sm:bottom-1/2 sm:translate-y-1/2 sm:p-7">
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/25 sm:hidden" />
              <h2 className="text-center text-xl font-bold">Só mais uma coisinha!</h2>
              <p className="mt-2 text-center text-sm text-white/60">Informe seu nome e sobrenome apenas uma vez. Eles ficarão salvos neste navegador para suas próximas escolhas.</p>
              <label className="mt-5 block text-left text-sm font-medium text-white/80">Nome</label>
              <input required autoComplete="given-name" value={firstName} onChange={(event) => setFirstName(event.target.value)} placeholder="Seu nome" className="mt-2 w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3.5 text-white outline-none transition placeholder:text-white/30 focus:border-cyan-400" />
              <label className="mt-4 block text-left text-sm font-medium text-white/80">Sobrenome</label>
              <input required autoComplete="family-name" value={lastName} onChange={(event) => setLastName(event.target.value)} placeholder="Seu sobrenome" className="mt-2 w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3.5 text-white outline-none transition placeholder:text-white/30 focus:border-cyan-400" />
              <button type="submit" className="mt-6 w-full rounded-full bg-cyan-400 px-5 py-4 font-bold text-black transition hover:bg-cyan-300">Continuar</button>
            </form>
          )}

          {step === "preview" && (
            <div className="absolute bottom-[max(7vh,42px)] left-1/2 z-40 w-[min(88vw,390px)] -translate-x-1/2 rounded-[1.75rem] border border-white/15 bg-[#101010]/85 p-6 text-center shadow-[0_20px_80px_rgba(0,0,0,0.85)] backdrop-blur-2xl animate-[fadeIn_.35s_ease-out]">
              <h2 className="text-2xl font-bold">Está quase, {firstName.trim()}!</h2>
              <p className="mt-2 text-sm text-white/60">Sua prévia está pronta. Toque abaixo para continuar.</p>
              <button type="button" onClick={openCheckout} className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-cyan-400 px-5 py-4 font-bold text-black shadow-[0_8px_30px_rgba(34,211,238,0.2)] transition hover:scale-[1.02] hover:bg-cyan-300"><Camera className="h-5 w-5" /> Pegar fotinha</button>
            </div>
          )}

          {step === "unlock" && (
            <div className="absolute bottom-[max(7vh,42px)] left-1/2 z-40 w-[min(88vw,390px)] -translate-x-1/2 rounded-[1.75rem] border border-white/15 bg-[#101010]/90 p-6 text-center shadow-[0_20px_80px_rgba(0,0,0,0.85)] backdrop-blur-2xl animate-[fadeIn_.35s_ease-out]">
              {requestStatus === "approved" ? (
                <>
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-300"><Check className="h-6 w-6" /></div>
                  <h2 className="mt-4 text-2xl font-bold">Foto liberada!</h2>
                  <p className="mt-2 text-sm text-white/65">{chosen.id === "Tudo" ? `Todas as ${chosen.images.length} fotos liberadas já estão disponíveis acima.` : "Sua foto já está disponível acima. Aproveite!"}</p>
                </>
              ) : (
                <>
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-400/15 text-amber-300"><LockKeyhole className="h-6 w-6" /></div>
                  <h2 className="mt-4 text-2xl font-bold">Aguardando liberação</h2>
                  <p className="mt-2 text-sm text-white/65">Olá, {firstName.trim()}! Sua solicitação está registrada. Assim que a liberação for confirmada, a foto aparecerá aqui automaticamente.</p>
                  <p className="mt-3 text-xs font-semibold text-amber-200/80">Não feche esta aba. Se sair, sua solicitação ficará salva neste dispositivo.</p>
                  <button type="button" onClick={openCheckout} className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-cyan-400 px-5 py-4 font-bold text-black transition hover:bg-cyan-300"><LockKeyhole className="h-5 w-5" /> Continuar para pagamento</button>
                </>
              )}
            </div>
          )}
          <p className="absolute bottom-2 left-0 right-0 z-30 text-center text-[9px] tracking-[0.2em] text-white/25">PRÉVIA PROTEGIDA</p>
        </div>
      )}
    </main>
  );
}
