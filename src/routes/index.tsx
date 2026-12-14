import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Check, ChevronDown, Hand } from "lucide-react";

export const Route = createFileRoute("/")({
  component: Index,
});

const choices = [
  {
    id: "B",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=900&auto=format&fit=crop&q=85",
    alt: "Foto ilustrativa da opção B",
  },
  {
    id: "BCT",
    image: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=900&auto=format&fit=crop&q=85",
    alt: "Foto ilustrativa da opção BCT",
  },
  {
    id: "PTIN",
    image: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=900&auto=format&fit=crop&q=85",
    alt: "Foto ilustrativa da opção PTIN",
  },
  {
    id: "Tudo",
    image: "https://images.unsplash.com/photo-1526510747491-58f928ec870f?w=900&auto=format&fit=crop&q=85",
    alt: "Foto ilustrativa da opção Tudo",
  },
];

function Index() {
  const [selected, setSelected] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<string | null>(null);

  function choose(id: string) {
    setSelected(id);
    setConfirmed(null);
  }

  return (
    <main className="min-h-screen bg-black px-4 pb-14 pt-7 text-white sm:px-6 sm:pt-10">
      <div className="mx-auto w-full max-w-4xl">
        <header className="border-b border-white/10 pb-7">
          <div className="flex items-center justify-between gap-4 sm:gap-8">
            <div className="min-w-0 flex-1">
              <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-5xl">Giovana Liiz</h1>
              <p className="mt-1 text-base font-semibold text-white/55 sm:text-2xl">@giovanaliiz</p>
              <div className="mt-5 grid max-w-[490px] grid-cols-3 gap-3 sm:mt-8 sm:gap-7">
                <div>
                  <p className="text-xl font-semibold sm:text-3xl">246</p>
                  <p className="text-xs text-white/55 sm:text-lg">Seguindo</p>
                </div>
                <div>
                  <p className="text-xl font-semibold sm:text-3xl">208 mil</p>
                  <p className="text-xs text-white/55 sm:text-lg">Seguidores</p>
                </div>
                <div>
                  <p className="text-xl font-semibold sm:text-3xl">1,6 mi</p>
                  <p className="text-xs text-white/55 sm:text-lg">Curtidas</p>
                </div>
              </div>
            </div>

            <div className="relative mr-1 shrink-0 rounded-full bg-gradient-to-br from-sky-400 via-cyan-400 to-teal-300 p-[3px] sm:mr-2 sm:p-[4px]">
              <div className="rounded-full bg-black p-[3px] sm:p-[4px]">
                <img
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&h=300&fit=crop&crop=faces&auto=format&q=85"
                  alt="Foto de perfil provisória de Giovana Liiz"
                  className="h-[88px] w-[88px] rounded-full object-cover sm:h-44 sm:w-44"
                />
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
              <article
                key={choice.id}
                className={`relative aspect-[4/5] overflow-hidden rounded-xl bg-zinc-900 transition ${active ? "ring-2 ring-cyan-400 ring-offset-2 ring-offset-black" : ""}`}
              >
                <button
                  type="button"
                  onClick={() => choose(choice.id)}
                  aria-pressed={active}
                  aria-label={`Selecionar opção ${choice.id}`}
                  className="group absolute inset-0 h-full w-full text-left outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                >
                  <img
                    src={choice.image}
                    alt={choice.alt}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/5 to-black/10" />
                  <span className="absolute bottom-3 left-3 text-lg font-bold tracking-wide text-white sm:bottom-4 sm:left-4 sm:text-2xl">
                    {choice.id}
                  </span>
                  {!active && (
                    <span className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/45 text-white shadow-lg backdrop-blur-sm">
                      <Hand className="h-5 w-5 animate-bounce" />
                    </span>
                  )}
                  {active && (
                    <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-cyan-500 text-black shadow-lg">
                      <Check className="h-5 w-5" />
                    </span>
                  )}
                </button>

                {active && (
                  <button
                    type="button"
                    onClick={() => setConfirmed(choice.id)}
                    className="absolute bottom-3 left-3 right-3 z-10 rounded-full bg-cyan-400 px-3 py-3 text-sm font-bold text-black shadow-lg transition hover:bg-cyan-300 sm:bottom-4 sm:left-4 sm:right-4 sm:text-base"
                  >
                    {confirmed === choice.id ? "Escolha confirmada ✓" : "Confirmar escolha"}
                  </button>
                )}
              </article>
            );
          })}
        </section>

        {confirmed && (
          <p role="status" className="mt-5 text-center text-sm font-medium text-cyan-300">
            Você confirmou a opção {confirmed}.
          </p>
        )}
      </div>
    </main>
  );
}
