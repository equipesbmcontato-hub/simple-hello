import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Check, ChevronDown, Hand, LoaderCircle, ArrowLeft, Camera } from "lucide-react";

export const Route = createFileRoute("/")({
  component: Index,
});

// Cadastre aqui o endereço externo do checkout quando estiver pronto.
const CHECKOUT_URL = "";

const choices = [
  { id: "B", image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=900&auto=format&fit=crop&q=85", alt: "Foto ilustrativa da opção B" },
  { id: "BCT", image: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=900&auto=format&fit=crop&q=85", alt: "Foto ilustrativa da opção BCT" },
  { id: "PTIN", image: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=900&auto=format&fit=crop&q=85", alt: "Foto ilustrativa da opção PTIN" },
  { id: "Tudo", image: "https://images.unsplash.com/photo-1526510747491-58f928ec870f?w=900&auto=format&fit=crop&q=85", alt: "Foto ilustrativa da opção Tudo" },
];

type Step = "gallery" | "loading" | "name" | "ready";

function Index() {
  const [selected, setSelected] = useState<string | null>(null);
  const [step, setStep] = useState<Step>("gallery");
  const [progress, setProgress] = useState(0);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");

  useEffect(() => {
    if (step !== "loading") return;
    const timer = window.setInterval(() => {
      setProgress((current) => {
        if (current >= 90) {
          window.clearInterval(timer);
          setStep("name");
          return 95;
        }
        return Math.min(current + 5, 95);
      });
    }, 45);
    return () => window.clearInterval(timer);
  }, [step]);

  function choose(id: string) {
    setSelected(id);
  }

  function confirmChoice() {
    if (!selected) return;
    setProgress(0);
    setFirstName("");
    setLastName("");
    setStep("loading");
  }

  function submitName(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!firstName.trim() || !lastName.trim()) return;
    setStep("ready");
  }

  function openCheckout() {
    if (CHECKOUT_URL) {
      window.location.assign(CHECKOUT_URL);
    } else {
      window.alert("O link externo do checkout ainda será configurado.");
    }
  }

  const chosen = choices.find((choice) => choice.id === selected);

  return (
    <main className="min-h-screen bg-black px-4 pb-14 pt-7 text-white sm:px-6 sm:pt-10">
      <div className="mx-auto w-full max-w-4xl">
        <header className="border-b border-white/10 pb-7">
          <div className="flex items-center justify-between gap-4 sm:gap-8">
            <div className="min-w-0 flex-1">
              <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-5xl">Giovana Liiz</h1>
              <p className="mt-1 text-base font-semibold text-white/55 sm:text-2xl">@giovanaliiz</p>
              <div className="mt-5 grid max-w-[490px] grid-cols-3 gap-3 sm:mt-8 sm:gap-7">
                <div><p className="text-xl font-semibold sm:text-3xl">246</p><p className="text-xs text-white/55 sm:text-lg">Seguindo</p></div>
                <div><p className="text-xl font-semibold sm:text-3xl">208 mil</p><p className="text-xs text-white/55 sm:text-lg">Seguidores</p></div>
                <div><p className="text-xl font-semibold sm:text-3xl">1,6 mi</p><p className="text-xs text-white/55 sm:text-lg">Curtidas</p></div>
              </div>
            </div>
            <div className="relative mr-1 shrink-0 rounded-full bg-gradient-to-br from-sky-400 via-cyan-400 to-teal-300 p-[3px] sm:mr-2 sm:p-[4px]">
              <div className="rounded-full bg-black p-[3px] sm:p-[4px]">
                <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&h=300&fit=crop&crop=faces&auto=format&q=85" alt="Foto de perfil provisória de Giovana Liiz" className="h-[88px] w-[88px] rounded-full object-cover sm:h-44 sm:w-44" />
              </div>
              <span className="absolute bottom-0 right-0 h-6 w-6 rounded-full border-[3px] border-black bg-green-500 sm:h-10 sm:w-10 sm:border-4" />
            </div>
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
            return (
              <article key={choice.id} className={`relative aspect-[4/5] overflow-hidden rounded-xl bg-zinc-900 transition ${active ? "ring-2 ring-cyan-400 ring-offset-2 ring-offset-black" : ""}`}>
                <button type="button" onClick={() => choose(choice.id)} aria-pressed={active} aria-label={`Selecionar opção ${choice.id}`} className="group absolute inset-0 h-full w-full text-left outline-none focus-visible:ring-2 focus-visible:ring-cyan-300">
                  <img src={choice.image} alt={choice.alt} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                  <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/5 to-black/10" />
                  <span className="absolute bottom-3 left-3 text-lg font-bold tracking-wide text-white sm:bottom-4 sm:left-4 sm:text-2xl">{choice.id}</span>
                  {!active && <span className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/45 text-white shadow-lg backdrop-blur-sm"><Hand className="h-5 w-5 animate-bounce" /></span>}
                  {active && <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-cyan-500 text-black shadow-lg"><Check className="h-5 w-5" /></span>}
                </button>
                {active && <button type="button" onClick={confirmChoice} className="absolute bottom-3 left-3 right-3 z-10 rounded-full bg-cyan-400 px-3 py-3 text-sm font-bold text-black shadow-lg transition hover:bg-cyan-300 sm:bottom-4 sm:left-4 sm:right-4 sm:text-base">Confirmar escolha</button>}
              </article>
            );
          })}
        </section>
      </div>

      {step !== "gallery" && chosen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/95 p-4 backdrop-blur-md">
          <section key={step} className="relative my-auto w-full max-w-md animate-[fadeIn_.35s_ease-out] overflow-hidden rounded-3xl border border-white/10 bg-zinc-950 p-5 shadow-2xl sm:p-7">
            <button type="button" onClick={() => setStep("gallery")} aria-label="Voltar às opções" className="absolute left-4 top-4 rounded-full bg-white/10 p-2 text-white/80 transition hover:bg-white/20"><ArrowLeft className="h-4 w-4" /></button>
            <div className="mx-auto mt-8 w-36 overflow-hidden rounded-2xl border border-white/10 sm:w-44">
              <img src={chosen.image} alt={chosen.alt} className="aspect-[4/5] w-full scale-105 object-cover blur-[7px] opacity-20" />
            </div>
            <p className="mt-3 text-center text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">Opção {chosen.id}</p>

            {step === "loading" && (
              <div className="mt-7 text-center">
                <LoaderCircle className="mx-auto h-8 w-8 animate-spin text-cyan-300" />
                <h2 className="mt-4 text-xl font-bold">Carregando escolha...</h2>
                <p className="mt-2 text-sm text-white/55">Estamos preparando sua seleção.</p>
                <div className="mt-6 h-3 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-300 transition-all duration-150" style={{ width: `${progress}%` }} />
                </div>
                <p className="mt-2 text-right text-sm font-semibold tabular-nums text-cyan-300">{progress}%</p>
              </div>
            )}

            {step === "name" && (
              <form onSubmit={submitName} className="mt-6 animate-[fadeIn_.35s_ease-out]">
                <h2 className="text-center text-xl font-bold">Só mais uma coisinha!</h2>
                <p className="mt-2 text-center text-sm text-white/55">Informe seu nome e sobrenome para continuar.</p>
                <label className="mt-6 block text-sm font-medium text-white/80">Nome</label>
                <input required autoComplete="given-name" value={firstName} onChange={(event) => setFirstName(event.target.value)} placeholder="Seu nome" className="mt-2 w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-white/30 focus:border-cyan-400" />
                <label className="mt-4 block text-sm font-medium text-white/80">Sobrenome</label>
                <input required autoComplete="family-name" value={lastName} onChange={(event) => setLastName(event.target.value)} placeholder="Seu sobrenome" className="mt-2 w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-white/30 focus:border-cyan-400" />
                <button type="submit" className="mt-6 w-full rounded-full bg-cyan-400 px-5 py-3.5 font-bold text-black transition hover:bg-cyan-300">Continuar</button>
              </form>
            )}

            {step === "ready" && (
              <div className="mt-6 animate-[fadeIn_.35s_ease-out] text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-300"><Check className="h-6 w-6" /></div>
                <h2 className="mt-4 text-xl font-bold">Tudo pronto, {firstName.trim()}!</h2>
                <p className="mt-2 text-sm text-white/55">Sua opção está preparada. Continue para pegar sua fotinha.</p>
                <button type="button" onClick={openCheckout} className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-cyan-400 px-5 py-4 font-bold text-black transition hover:bg-cyan-300"><Camera className="h-5 w-5" /> Pegar fotinha</button>
                {!CHECKOUT_URL && <p className="mt-3 text-xs text-white/35">O destino externo será ativado quando o link de checkout for cadastrado.</p>}
              </div>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
