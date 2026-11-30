"use client";
import { useState } from "react";
import { track } from "@/lib/track";

export default function ListaEspera({ origem = "landing" }: { origem?: string }) {
  const [email, setEmail] = useState("");
  const [estado, setEstado] = useState<"livre" | "enviando" | "ok" | "erro">("livre");
  const [msg, setMsg] = useState("");

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const empresa = String(new FormData(e.currentTarget).get("empresa") || "");
    setEstado("enviando");
    try {
      const r = await fetch("/api/waitlist", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, origem, empresa }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.erro || "erro");
      setEstado("ok");
      track("waitlist_joined", { origem });
    } catch (err) {
      setEstado("erro");
      setMsg((err as Error).message === "email" ? "Confira o e-mail digitado." : "Não deu para salvar agora. Tente de novo em instantes.");
    }
  }

  if (estado === "ok")
    return (
      <p className="lp-ok" role="status">
        Pronto. Você está na lista e recebe o convite assim que abrirmos as vagas.
      </p>
    );

  return (
    <form className="lp-form" onSubmit={enviar} noValidate>
      <label className="lp-sr" htmlFor={"email-" + origem}>Seu e-mail</label>
      <input id={"email-" + origem} type="email" autoComplete="email" inputMode="email" required placeholder="seu@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input className="lp-hp" type="text" name="empresa" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <button type="submit" className="lp-btn" disabled={estado === "enviando"}>
        {estado === "enviando" ? "Enviando…" : "Quero entrar"}
      </button>
      {estado === "erro" && <p className="lp-erro" role="alert">{msg}</p>}
    </form>
  );
}
