import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Check, ChevronDown } from "lucide-react";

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

  return (
    <main className="min-h-screen bg-black px-4 pb-14 pt-8 text-white sm:px-6">
      <div className="mx-auto w-full max-w-3xl">
        <header className="border-b border-white/10 pb-7">
          <div className="flex items-center gap-5 sm:gap-8">
            <div className="shrink-0 rounded-full bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 p-[3px]">
              <div className="rounded-full bg-black p-[3px]">
                <img
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=240&h=240&fit=crop&crop=faces&auto=format&q=85"
                  alt="Foto de perfil provisória"
                  className="h-24 w-24 rounded-full object-cover sm:h-32 sm:w-32"
                />
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-normal tracking-tight sm:text-2xl">giovanaliiz</h1>
                <span className="rounded-md border border-white/20 px-2 py-1 text-xs text-white/75">Perfil</span>
              </div>
              <p className="mt-1 text-sm text-white/65">Giovana Liiz</p>
              <div className="mt-4 hidden items-center gap-7 text-sm sm:flex">
                <p><strong className="font-semibold text-white">4</strong> opções</p>
                <p><strong className="font-semibold text-white">B · BCT</strong></p>
                <p><strong className="font-semibold text-white">PTIN · Tudo</strong></p>
              </div>
            </div>
          </div>
          <div className="mt-5 grid grid-cols-3 border-y border-white/10 py-3 text-center text-xs sm:hidden">
            <p><strong className="block text-sm text-white">4</strong><span className="text-white/55">opções</span></p>
            <p><strong className="block text-sm text-white">B · BCT</strong><span className="text-white/55">categorias</span></p>
            <p><strong className="block text-sm text-white">PTIN · Tudo</strong><span className="text-white/55">categorias</span></p>
          </div>
          <div className="mt-5">
            <h2 className="text-sm font-semibold">Escolha sua opção</h2>
            <p className="mt-1 text-sm text-white/55">Toque em uma foto para selecionar.</p>
          </div>
        </header>

        <section aria-label="Opções disponíveis" className="mt-5 grid grid-cols-2 gap-2 sm:gap-3">
          {choices.map((choice) => {
            const active = selected === choice.id;
            return (
              <button
                key={choice.id}
                type="button"
                onClick={() => setSelected(active ? null : choice.id)}
                aria-pressed={active}
                className={`group relative aspect-[4/5] overflow-hidden bg-zinc-900 text-left outline-none ring-offset-2 ring-offset-black transition focus-visible:ring-2 focus-visible:ring-pink-500 ${active ? "ring-2 ring-pink-500" : ""}`}
              >
                <img
                  src={choice.image}
                  alt={choice.alt}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                <span className="absolute bottom-3 left-3 text-lg font-semibold tracking-wide text-white sm:bottom-4 sm:left-4 sm:text-xl">
                  {choice.id}
                </span>
                {active && (
                  <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-pink-600 text-white shadow-lg">
                    <Check className="h-5 w-5" />
                  </span>
                )}
              </button>
            );
          })}
        </section>

        {selected && (
          <div className="mt-5 flex items-center justify-between gap-3 border border-white/15 bg-zinc-950 px-4 py-3">
            <p className="text-sm text-white/80">Selecionado: <strong className="text-white">{selected}</strong></p>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="text-xs font-medium text-white/60 underline underline-offset-4 transition hover:text-white"
            >
              Limpar
            </button>
          </div>
        )}

        <footer className="mt-8 flex items-center justify-center gap-1 text-xs text-white/35">
          <ChevronDown className="h-3.5 w-3.5" />
          <span>Escolha uma foto para continuar</span>
        </footer>
      </div>
    </main>
  );
}
