import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, BookOpen, BriefcaseBusiness, GraduationCap, Layers, RotateCcw } from "lucide-react";

export const Route = createFileRoute("/")({
  component: Index,
});

const choices = [
  { id: "B", title: "B", subtitle: "Escolha B", description: "Acesse a opção B.", icon: BookOpen, color: "#2563eb", tint: "#eff6ff" },
  { id: "BCT", title: "BCT", subtitle: "Escolha BCT", description: "Acesse a opção BCT.", icon: BriefcaseBusiness, color: "#7c3aed", tint: "#f5f3ff" },
  { id: "PTIN", title: "PTIN", subtitle: "Escolha PTIN", description: "Acesse a opção PTIN.", icon: GraduationCap, color: "#0f766e", tint: "#f0fdfa" },
  { id: "Tudo", title: "Tudo", subtitle: "Ver tudo", description: "Acesse todas as opções em um só lugar.", icon: Layers, color: "#c2410c", tint: "#fff7ed" },
];

function Index() {
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-12 text-white sm:px-8">
      <div className="mx-auto flex min-h-[calc(100vh-6rem)] w-full max-w-5xl flex-col justify-center">
        <header className="mb-10 text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10">
            <Layers className="h-7 w-7 text-white" />
          </div>
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-sky-300">Bem-vindo</p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">O que você deseja acessar?</h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-slate-400 sm:text-lg">
            Selecione uma das opções abaixo para continuar.
          </p>
        </header>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {choices.map((choice) => {
            const Icon = choice.icon;
            const active = selected === choice.id;
            return (
              <button
                key={choice.id}
                type="button"
                onClick={() => setSelected(choice.id)}
                aria-pressed={active}
                className={`group flex min-h-40 items-center gap-5 rounded-2xl border p-6 text-left transition duration-200 hover:-translate-y-1 hover:border-white/30 hover:bg-white/[0.07] focus:outline-none focus:ring-2 focus:ring-sky-400 ${active ? "border-sky-400 bg-white/[0.09] ring-2 ring-sky-400" : "border-white/10 bg-white/[0.04]"}`}
              >
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl" style={{ backgroundColor: choice.tint, color: choice.color }}>
                  <Icon className="h-7 w-7" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xl font-bold">{choice.title}</span>
                  <span className="mt-1 block text-sm font-medium text-slate-300">{choice.subtitle}</span>
                  <span className="mt-2 block text-sm text-slate-400">{choice.description}</span>
                </span>
                <ArrowRight className={`h-5 w-5 shrink-0 transition group-hover:translate-x-1 ${active ? "text-sky-300" : "text-slate-500"}`} />
              </button>
            );
          })}
        </section>

        {selected && (
          <div className="mt-6 flex flex-col items-center justify-between gap-4 rounded-2xl border border-sky-400/30 bg-sky-400/10 p-5 sm:flex-row">
            <p className="text-center text-sm text-slate-200 sm:text-left">
              Opção selecionada: <strong className="text-white">{selected}</strong>
            </p>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              <RotateCcw className="h-4 w-4" /> Escolher novamente
            </button>
          </div>
        )}

        <footer className="mt-12 text-center text-xs text-slate-500">
          Selecione um cartão para destacar sua escolha.
        </footer>
      </div>
    </main>
  );
}
