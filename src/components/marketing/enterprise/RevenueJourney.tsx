import { motion } from "framer-motion";
import { FileText, Brain, Receipt, Sparkles, Wallet, LayoutDashboard, ChevronRight } from "lucide-react";

const stops = [
  { icon: FileText, label: "Contract", sub: "Signed agreement" },
  { icon: Brain, label: "Revenue Intelligence", sub: "Terms · ARR · Renewals" },
  { icon: Receipt, label: "Invoice", sub: "Auto-generated" },
  { icon: Sparkles, label: "Collection Intelligence", sub: "AI-prioritized" },
  { icon: Wallet, label: "Cash", sub: "Captured & reconciled" },
  { icon: LayoutDashboard, label: "Executive Insights", sub: "Forecast · Risk · DSO" },
];

export default function RevenueJourney() {
  return (
    <section className="relative bg-background py-14 sm:py-16 border-b border-border/60">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">The Revenue Lifecycle</div>
          <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-[1.08]">
            Every dollar starts with a <span className="text-primary">contract</span>.
          </h2>
          <p className="mt-3 text-base sm:text-lg text-muted-foreground">
            Recouply is the connective intelligence between what you sold and what you'll collect —
            one platform, one source of truth, from signature to cash.
          </p>
        </div>

        <div className="mt-10 relative">
          {/* horizontal connector line */}
          <div className="pointer-events-none absolute left-6 right-6 top-7 hidden md:block">
            <div className="h-px bg-gradient-to-r from-border/40 via-primary/35 to-border/40" />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 sm:gap-5">
            {stops.map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.35, delay: i * 0.05 }}
                className="relative flex flex-col items-center"
              >
                <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-xl border border-border bg-card shadow-sm">
                  <s.icon className="h-5 w-5 text-primary" />
                  <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                    {i + 1}
                  </span>
                </div>
                {i < stops.length - 1 && (
                  <ChevronRight className="pointer-events-none hidden md:block absolute top-5 -right-3.5 h-4 w-4 text-primary/50" />
                )}
                <div className="mt-3 text-center">
                  <div className="text-xs sm:text-sm font-semibold leading-tight text-foreground">{s.label}</div>
                  <div className="mt-1 text-[11px] sm:text-xs text-muted-foreground">{s.sub}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
