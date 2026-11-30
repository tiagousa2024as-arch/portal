import Script from "next/script";
import DomainBridge from "./domain-bridge";

// O portal é um app em JavaScript puro (public/portal.js) que desenha tudo dentro destes elementos.
export default function Home() {
  return (
    <>
      <nav className="nav" aria-label="Seções">
        <div className="nav-in" id="nav" />
      </nav>
      <main className="wrap" id="root" />
      <div className="status" id="status" role="status" aria-live="polite" />
      <DomainBridge />
      <Script src="/portal.js?v=43" strategy="afterInteractive" />
    </>
  );
}
