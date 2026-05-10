import Scanner from "@/components/Scanner.jsx";
import { Shield, Database, Code2, Lock } from "lucide-react";

const Index = () => {
  return (
    <main className="min-h-screen relative">
      <div className="absolute inset-0 grid-bg opacity-[0.15] pointer-events-none" />

      <header className="relative z-10 container mx-auto flex items-center justify-between py-6">
        <div className="flex items-center gap-2">
          <div className="grid place-items-center h-9 w-9 rounded-md bg-gradient-to-br from-primary to-accent text-primary-foreground glow">
            <Shield className="h-5 w-5" />
          </div>
          <span className="font-semibold tracking-tight">ThreatCyber</span>
        </div>
        
      </header>

      <section className="relative z-10 container mx-auto pt-12 pb-10 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-secondary/40 px-3 py-1 text-xs text-muted-foreground">
          <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
          Web Vulnerability Scanner
        </div>
        <h1 className="mt-5 text-4xl md:text-6xl font-bold tracking-tight">
          Find <span className="text-gradient">SQLi, XSS & CSRF</span>
          <br /> before attackers do
        </h1>
        <p className="mt-5 max-w-2xl mx-auto text-muted-foreground">
          Enter any URL and ThreatCyber will probe for the most common web
          application vulnerabilities — fast, simple, and clear.
        </p>
      </section>

      <section id="scan" className="relative z-10 container mx-auto pb-16 max-w-4xl">
        <Scanner />
      </section>

      <section id="features" className="relativecontainer mx-auto pb-24">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-5xl mx-auto">
          {[
            { Icon: Database, title: "SQL Injection", text: "Detects unsafe query construction and injection vectors." },
            { Icon: Code2, title: "XSS", text: "Catches reflected and stored cross-site scripting flaws." },
            { Icon: Lock, title: "CSRF", text: "Verifies tokens, SameSite cookies and origin protections." },
          ].map(({ Icon, title, text }) => (
            <div key={title} className="card-elegant border border-border/60 rounded-xl p-5">
              <div className="grid place-items-center h-10 w-10 rounded-md bg-primary/15 text-primary">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-3 font-semibold">{title}</h3>
              <p className="text-sm text-muted-foreground mt-1">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <footer id="about" className="relative z-10 border-t border-border/60">
        <div className="container mx-auto py-6 text-xs text-muted-foreground flex flex-col md:flex-row items-center justify-between gap-2">
          <span>© {new Date().getFullYear()} ThreatCyber — Demo project.</span>
          <span>Only test sites you own or are authorized to assess.</span>
        </div>
      </footer>
    </main>
  );
};

export default Index;
