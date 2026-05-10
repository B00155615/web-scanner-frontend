import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import {
  ShieldCheck,
  ShieldAlert,
  Search,
  Download,
  Database,
  Code2,
  Lock,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  X,
} from "lucide-react";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8000";

const VULN_TYPES = [
  {
    id: "sqli",
    name: "SQL Injection",
    icon: Database,
    description: "Tests input fields and URL params for unsafe SQL handling.",
  },
  {
    id: "xss",
    name: "Cross-Site Scripting (XSS)",
    icon: Code2,
    description: "Detects reflected and stored script injection vectors.",
  },
  {
    id: "csrf",
    name: "CSRF",
    icon: Lock,
    description: "Checks anti-CSRF tokens, SameSite cookies and origin headers.",
  },
];

const STEPS = [
  {
    id: "crawling",
    name: "Crawling",
    icon: Search,
    description: "Discovering links to scan",
  },
  ...VULN_TYPES,
];
const SEVERITY = {
  safe: {
    label: "Safe",
    color: "bg-primary/15 text-primary border-primary/30",
    Icon: CheckCircle2,
  },
  warning: {
    label: "Warning",
    color: "bg-warning/15 text-warning border-warning/30",
    Icon: AlertTriangle,
  },
  critical: {
    label: "Critical",
    color: "bg-destructive/15 text-destructive border-destructive/30",
    Icon: XCircle,
  },
};

function isValidUrl(value) {
  try {
    const u = new URL(value);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

function simulateFinding(typeId, url) {
  // Deterministic-ish pseudo result based on URL length so UI feels real
  const seed = (url.length + typeId.length) % 5;
  if (seed === 0) return { severity: "critical", detail: "Vulnerability pattern detected — immediate action recommended." };
  if (seed === 1 || seed === 2) return { severity: "warning", detail: "Potential weakness found — manual verification advised." };
  return { severity: "safe", detail: "No issues detected for the tested vectors." };
}

const Scanner = () => {
  const { toast } = useToast();
  const [url, setUrl] = useState("");
  const [scanning, setScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeStep, setActiveStep] = useState(null);
  const [results, setResults] = useState(null);
  const [foundLinks, setFoundLinks] = useState(0);
  const [detailsModal, setDetailsModal] = useState({ open: false, type: null, data: null });

  const startScan = async (e) => {
    e.preventDefault();
    const target = url.trim();
    if (!isValidUrl(target)) {
      toast({
        title: "Invalid URL",
        description: "Please enter a valid URL starting with http:// or https://",
        variant: "destructive",
      });
      return;
    }
    setScanning(true);
    setResults(null);
    setFoundLinks(0);
    setProgress(0);
    setActiveStep(null);

    try {
      const resp = await fetch(`${API_BASE}/scan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: target }),
      });

      if (!resp.ok) throw new Error("Failed to start scan");
      const data = await resp.json();
      const scanId = data.scan_id;

      toast({ title: "Scan started", description: `Scan ID ${scanId}` });

      // show immediate crawling state while backend reports
      setActiveStep("crawling");
      setProgress(5);
      setResults({
        url: target,
        findings: VULN_TYPES.map((v) => ({ ...v, severity: "safe", detail: "Waiting for crawl results...", found: 0 })),
        scannedAt: new Date(),
      });

      // smooth animated progress while backend works
      const progHandle = setInterval(() => setProgress((p) => {
        if (p < 15) return p + Math.random() * 2; // crawling phase
        if (p < 40) return p + Math.random() * 1.5; // sqli phase
        if (p < 70) return p + Math.random() * 1.5; // xss phase
        if (p < 95) return p + Math.random() * 1; // csrf phase
        return Math.min(98, p);
      }), 500);

      let finished = false;
      while (!finished) {
        await new Promise((r) => setTimeout(r, 1000));
        const sresp = await fetch(`${API_BASE}/scan/${scanId}`);
        if (!sresp.ok) continue;
        const status = await sresp.json();

        if (status.error) {
          clearInterval(progHandle);
          setScanning(false);
          toast({ title: "Scan error", description: status.error, variant: "destructive" });
          return;
        }

        const stage = status.stage || (status.status === "running" ? "scanning" : null);

        if (stage === "crawling") {
          setActiveStep("crawling");
          const total = status.total_links || (status.found_links && status.found_links.length) || 0;
          setFoundLinks(total);
          // update shown findings placeholders with found count
          setResults((r) => ({
            ...r,
            findings: VULN_TYPES.map((v) => ({ ...v, severity: "safe", detail: "Waiting for scan...", found: total })),
          }));
          setProgress((p) => Math.max(p, 10 + Math.min(10, total)));
        } else if (stage === "scanning") {
          const phase = status.current_phase || "sqli";
          setActiveStep(phase);

          const phaseTotal = status.phase_total || status.total_links || 1;
          const phaseTested = status.phase_tested || 0;
          // ensure foundLinks is set from total_links if not already
          if (status.total_links && foundLinks === 0) {
            setFoundLinks(status.total_links);
          }
          const phaseIndex = ["sqli", "xss", "csrf"].indexOf(phase);
          const base = 20 + phaseIndex * 25; // distribute scanning across 3 phases: 20-45, 45-70, 70-95
          const localProgress = Math.floor((phaseTested / Math.max(1, phaseTotal)) * 25);
          setProgress(Math.min(98, base + localProgress));

          // show interim findings based on summary
          const summary = status.summary || {};
          const findings = VULN_TYPES.map((v) => {
            let count = 0;
            if (v.id === "sqli") count = summary.sqli_vulnerable_urls || 0;
            if (v.id === "xss") count = summary.xss_vulnerable_urls || 0;
            if (v.id === "csrf") count = summary.csrf_vulnerable_urls || 0;
            const severity = count > 0 ? "critical" : "safe";
            const detail = count > 0 ? `${count} vulnerable URL(s) detected` : "No issues detected by the backend scan.";
            // only add phase progress for the active phase; others just show severity/count
            const finding = { ...v, severity, detail, found: status.total_links || 0 };
            if (v.id === phase) {
              finding.tested_in_phase = phaseTested;
              finding.phase_total = phaseTotal;
            }
            return finding;
          });
          setResults({ url: status.target || status.url || target, findings, scannedAt: new Date() });
        }

        if (status.status === "completed") {
          clearInterval(progHandle);
          setProgress(100);
          const summary = status.summary || {};
          const findings = VULN_TYPES.map((v) => {
            let count = 0;
            if (v.id === "sqli") count = summary.sqli_vulnerable_urls || 0;
            if (v.id === "xss") count = summary.xss_vulnerable_urls || 0;
            if (v.id === "csrf") count = summary.csrf_vulnerable_urls || 0;
            const severity = count > 0 ? "critical" : "safe";
            const detail = count > 0 ? `${count} vulnerable URL(s) detected` : "No issues detected by the backend scan.";
            return { ...v, ...{ severity, detail } };
          });

          setResults({ 
            url: status.target || status.url || target, 
            findings, 
            scannedAt: new Date(),
            scanId,
            fullData: status  // Store full scan data for modal
          });
          setFoundLinks(status.total_links || 0);
          setScanning(false);
          toast({ title: "Scan complete", description: `${findings.length} checks finished for ${new URL(target).hostname}` });
          finished = true;
        }
      }
    } catch (err) {
      setScanning(false);
      setProgress(0);
      toast({ title: "Scan failed", description: String(err), variant: "destructive" });
    }
  };

  const summary = results
    ? results.findings.reduce(
        (acc, f) => {
          acc[f.severity] += 1;
          return acc;
        },
        { safe: 0, warning: 0, critical: 0 }
      )
    : null;

  return (
    <section className="w-full">
      <Card className="card-elegant border-border/60 p-6 md:p-8">
        <form onSubmit={startScan} className="flex flex-col md:flex-row gap-4 md:items-center">
          <div className="relative flex-1">
            <Input
              type="url"
              placeholder="https://example.com"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              disabled={scanning}
              className="pl-16 h-14 bg-secondary/40 border-border/60 focus-visible:ring-primary"
            />
          </div>
          <Button
            type="submit"
            disabled={scanning}
            size="lg"
            className="min-h-14 px-8 py-4 bg-gradient-to-r from-primary to-accent text-primary-foreground hover:opacity-90 glow"
          >
            {scanning ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Scanning...
              </>
            ) : (
              <>
                <ShieldCheck className="h-4 w-4" /> Start Scan
              </>
            )}
          </Button>
        </form>

        {scanning && (
          <div className="mt-6 space-y-3">
            <Progress value={progress} className="h-2" />
            <div className="flex items-center justify-between text-xs text-muted-foreground mt-2">
              <div>
                <strong className="mr-2">Stage:</strong> {activeStep || (scanning ? "starting" : "idle")}
              </div>
              <div>
                {activeStep === "crawling" && <span>{foundLinks} links found</span>}
                {activeStep !== "crawling" && activeStep && activeStep !== null && (
                  <span>Phase: {activeStep.toUpperCase()}</span>
                )}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
              {STEPS.map((v) => {
                const Icon = v.icon;
                const isActive = activeStep === v.id;
                // extract matching finding for vuln types
                const finding = results?.findings?.find((ff) => ff.id === v.id);
                const completedCrawl = foundLinks > 0 && activeStep !== "crawling";

                let subtitle = "Queued";
                if (v.id === "crawling") {
                  // Always show found links once they're set, regardless of active step
                  if (foundLinks > 0) {
                    subtitle = isActive ? `Found ${foundLinks} links...` : `${foundLinks} links found`;
                  } else {
                    subtitle = isActive ? "Discovering links..." : "Queued";
                  }
                } else {
                  if (isActive) {
                    subtitle = finding?.phase_total ? `Scanning (${finding.tested_in_phase || 0}/${finding.phase_total})` : "Probing...";
                  } else if (scanning) {
                    // during scanning phase, show "Pending" for non-active phases, not their detail
                    subtitle = "Pending";
                  }
                }
                const sev = finding ? SEVERITY[finding.severity] : null;
                const SevIcon = sev?.Icon;

                return (
                  <div
                    key={v.id}
                    className={`relative overflow-hidden rounded-lg border p-4 flex flex-col gap-3 transition-all duration-300 min-h-[6rem] m-1 ${
                      isActive
                        ? "border-primary/60 bg-primary/5 animate-pulse"
                        : completedCrawl && v.id !== "crawling"
                        ? finding?.severity === "critical"
                          ? "border-destructive/60 bg-destructive/5"
                          : "border-primary/60 bg-primary/5"
                        : "border-border/60 bg-secondary/30"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`grid place-items-center h-9 w-9 rounded-md transition-all ${isActive ? "bg-primary/30 text-primary scale-110 animate-pulse" : completedCrawl && finding?.severity === "critical" ? "bg-destructive/20 text-destructive" : "bg-muted text-muted-foreground"}`}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="text-sm flex-1">
                        <div className="font-medium">{v.name}</div>
                        <div className="text-muted-foreground text-xs">{subtitle}</div>
                      </div>
                      <div className="text-xs ml-2">
                        {/* show small badge for completed steps */}
                        {v.id === "crawling" ? (
                          completedCrawl ? (
                            <Badge className="bg-primary/15 text-primary border border-primary/30">Done</Badge>
                          ) : null
                        ) : (
                          /* only show badge after scan is complete, not during active scanning */
                          !scanning && finding && sev && (
                            <Badge className={`border ${sev.color} flex items-center gap-2 py-1 px-2`}> 
                              {SevIcon && <SevIcon className="h-3.5 w-3.5" />} 
                              <span className="text-xs">{sev.label}</span>
                            </Badge>
                          )
                        )}
                      </div>
                    </div>

                    {isActive && v.id !== "crawling" && finding?.phase_total && (
                      <div>
                        <Progress value={Math.floor(((finding.tested_in_phase || 0) / finding.phase_total) * 100)} className="h-2" />
                      </div>
                    )}

                    {isActive && (
                      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent animate-scan-line" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </Card>

      {results && !scanning && (
        <div className="mt-16 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-10" style={{ marginTop: "25px" }}>
            {results.findings.map((f) => {
              const sev = SEVERITY[f.severity];
              const Icon = f.icon;
              const SevIcon = sev.Icon;
              const hasVulnerabilities = f.severity === "critical";
              
              return (
                <Card 
                  key={f.id} 
                  className={`card-elegant border-border/60 p-5 ${hasVulnerabilities ? "cursor-pointer hover:border-primary/60 hover:bg-primary/5 transition-all" : ""}`}
                  onClick={() => {
                    if (hasVulnerabilities && results.fullData) {
                      setDetailsModal({ 
                        open: true, 
                        type: f.id, 
                        data: results.fullData,
                        typeName: f.name
                      });
                    }
                  }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="grid place-items-center h-10 w-10 rounded-md bg-secondary/60 text-foreground">
                      <Icon className="h-5 w-5" />
                    </div>
                    <Badge className={`border ${sev.color} flex items-center gap-1`}>
                      <SevIcon className="h-3.5 w-3.5" />
                      {sev.label}
                    </Badge>
                  </div>
                  <h3 className="mt-4 font-semibold">{f.name}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{f.description}</p>
                  <div className="mt-4 rounded-md border border-border/60 bg-secondary/30 p-3 text-xs">
                    {f.detail}
                  </div>
                  {hasVulnerabilities && (
                    <div className="mt-3 text-xs text-primary font-medium">
                      Click to view details →
                    </div>
                  )}
                </Card>
              );
            })}
          </div>

          <Card className="card-elegant border-border/60 p-6 mt-16" style={{ marginTop: "25px" }}>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <div className="text-xs uppercase tracking-wider text-muted-foreground">
                  Report for
                </div>
                <div className="text-lg font-semibold break-all">{results.url}</div>
                <div className="text-xs text-muted-foreground mt-1">
                  {results.scannedAt.toLocaleString()}
                </div>
              </div>
              <div className="flex flex-col md:flex-row items-center gap-4 md:ml-auto">
                <div className="flex flex-wrap justify-start md:justify-end gap-2">
                  <Badge className="bg-primary/15 text-primary border border-primary/30">
                    {summary.safe} Safe
                  </Badge>
                  <Badge className="bg-warning/15 text-warning border border-warning/30">
                    {summary.warning} Warnings
                  </Badge>
                  <Badge className="bg-destructive/15 text-destructive border border-destructive/30">
                    {summary.critical} Critical
                  </Badge>
                </div>
                {results.scanId && (
                  <Button asChild variant="outline" size="sm" className="gap-2 md:ml-auto">
                    <a
                      href={`${API_BASE}/scan/${results.scanId}/report/pdf`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <Download className="h-4 w-4" />
                      Download Report
                    </a>
                  </Button>
                )}
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Details Modal */}
      {detailsModal.open && (
        <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" >
         <Card className="card-elegant border-border/60 w-96 max-h-[25vh] overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-border/60 p-3">
              <div>
                <h2 className="text-2xl font-bold">{detailsModal.typeName}</h2>
                <p className="text-sm text-muted-foreground mt-1">Vulnerability Details</p>
              </div>
              <button
                onClick={() => setDetailsModal({ open: false, type: null, data: null })}
                className="rounded-lg p-2 hover:bg-secondary/60 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="flex-1 overflow-y-auto p-3">
              <div className="space-y-6">
                {/* Summary */}
                <div className="rounded-lg border border-border/60 bg-secondary/30 p-2">
                  <h3 className="font-semibold mb-2 text-sm">Summary</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
                    <div>
                      <span className="text-muted-foreground text-xs">Total URLs Tested:</span>
                      <p className="font-semibold text-sm">{detailsModal.data?.tested_links || 0}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground text-xs">Vulnerable URLs Found:</span>
                      <p className="font-semibold text-sm text-destructive">
                        {detailsModal.type === "sqli" && detailsModal.data?.summary?.sqli_vulnerable_urls}
                        {detailsModal.type === "xss" && detailsModal.data?.summary?.xss_vulnerable_urls}
                        {detailsModal.type === "csrf" && detailsModal.data?.summary?.csrf_vulnerable_urls}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground text-xs">Scan Status:</span>
                      <p className="font-semibold text-sm capitalize">{detailsModal.data?.status}</p>
                    </div>
                  </div>
                </div>

                {/* Vulnerable URLs Details */}
                <div>
                  <h3 className="font-semibold mb-2 text-sm">Vulnerable URLs Detected</h3>
                  <div className="space-y-2">
                    {detailsModal.data?.results
                      ?.filter(
                        (result) =>
                          result[detailsModal.type]?.vulnerable
                      )
                      .map((result, idx) => (
                        <div
                          key={idx}
                          className="rounded-lg border border-destructive/40 bg-destructive/5 p-2"
                        >
                          <div className="mb-2">
                            <h4 className="font-mono text-xs break-all text-foreground">
                              {result.url}
                            </h4>
                          </div>

                          {result[detailsModal.type]?.details?.length > 0 ? (
                            <div className="space-y-1 max-h-24 overflow-y-auto">
                              {result[detailsModal.type].details.slice(0, 2).map((detail, didx) => (
                                <div
                                  key={didx}
                                  className="rounded-md border border-border/60 bg-secondary/30 p-2 space-y-1"
                                >
                                  {detail.parameter && (
                                    <div className="text-xs">
                                      <span className="text-muted-foreground">Parameter:</span>
                                      <code className="ml-2 font-mono text-primary">
                                        {detail.parameter}
                                      </code>
                                    </div>
                                  )}

                                  {detail.payload && (
                                    <div className="text-xs">
                                      <span className="text-muted-foreground">Payload:</span>
                                      <code className="ml-2 font-mono text-yellow-600 dark:text-yellow-500 break-all">
                                        {detail.payload}
                                      </code>
                                    </div>
                                  )}

                                  {detail.evidence && (
                                    <div className="text-xs">
                                      <span className="text-muted-foreground">Evidence:</span>
                                      <p className="ml-2 text-foreground/80">
                                        {detail.evidence}
                                      </p>
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="text-xs text-muted-foreground">
                              Vulnerability detected but no details recorded.
                            </p>
                          )}
                        </div>
                      ))}

                    {!detailsModal.data?.results?.some(
                      (r) => r[detailsModal.type]?.vulnerable
                    ) && (
                      <div className="rounded-lg border border-border/60 bg-secondary/30 p-4 text-sm text-muted-foreground">
                        No vulnerable URLs detected for this vulnerability type.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="border-t border-border/60 p-3 flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setDetailsModal({ open: false, type: null, data: null })}
              >
                Close
              </Button>
            </div>
          </Card>
        </div>
      )}
    </section>
  );
};

export default Scanner;