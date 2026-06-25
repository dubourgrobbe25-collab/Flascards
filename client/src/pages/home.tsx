import { useEffect, useRef, useState } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useInView,
  animate,
  AnimatePresence,
} from "framer-motion";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  ArrowUp,
  Menu as MenuIcon,
  X,
  Ship,
  Leaf,
  UtensilsCrossed,
  Wine,
  ChevronDown,
  Instagram,
  Facebook,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Content                                                            */
/* ------------------------------------------------------------------ */

const NAV = [
  { label: "Onthaal", href: "#home" },
  { label: "Over ons", href: "#over" },
  { label: "Menu", href: "#menu" },
  { label: "Galerij", href: "#galerij" },
  { label: "Bezoek", href: "#bezoek" },
];

const STATS = [
  { value: 1250, suffix: "", label: "Jaar veerdienst sinds" },
  { value: 50, suffix: "k", label: "Overzettingen per jaar" },
  { value: 100, suffix: "%", label: "Verse seizoensgerechten" },
  { value: 4.8, suffix: "/5", label: "Gemiddelde beoordeling", decimals: 1 },
];

const MENU = [
  {
    icon: Wine,
    title: "Aperitief & Borrel",
    note: "Aan het water",
    items: [
      { name: "Huisaperitief 't Veer", desc: "Bubbels met een vleugje vlierbloesem", price: "9,5" },
      { name: "Streekbieren van 't vat", desc: "Wisselend assortiment uit de regio", price: "4,5" },
      { name: "Plankje Durme", desc: "Kaas, charcuterie & zuurdesem", price: "18" },
    ],
  },
  {
    icon: Leaf,
    title: "Voorgerechten",
    note: "Vers van de markt",
    items: [
      { name: "Tomatensoep met balletjes", desc: "Grootmoeders recept, roomtoets", price: "9" },
      { name: "Gerookte paling", desc: "Van de Schelde, met kruidenmayonaise", price: "16" },
      { name: "Geitenkaas uit de oven", desc: "Honing, walnoot & seizoensla", price: "14" },
    ],
  },
  {
    icon: UtensilsCrossed,
    title: "Hoofdgerechten",
    note: "Het hart van de keuken",
    items: [
      { name: "Vol-au-vent met frietjes", desc: "Romige ragout, huisgemaakt", price: "24" },
      { name: "Stoverij op Belgisch bier", desc: "Met frietjes en mayonaise", price: "23" },
      { name: "Vis van de dag", desc: "Naar dagverse aanvoer, vraag de chef", price: "29" },
    ],
  },
  {
    icon: Ship,
    title: "Zoet & Afsluiter",
    note: "Nog even blijven",
    items: [
      { name: "Dame Blanche", desc: "Vanille-ijs, warme chocolade", price: "10" },
      { name: "Rijstpap van grootmoeder", desc: "Met bruine suiker", price: "8,5" },
      { name: "Koffie compleet", desc: "Met huisgemaakte versnaperingen", price: "9" },
    ],
  },
];

const GALLERY = [
  { src: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=900&q=80", label: "De eetzaal", span: "md:row-span-2" },
  { src: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=900&q=80", label: "Vers bereid", span: "" },
  { src: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=900&q=80", label: "Vis van de dag", span: "" },
  { src: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=80", label: "Aan tafel", span: "md:col-span-2" },
  { src: "https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=900&q=80", label: "Samen genieten", span: "" },
];

const HOURS = [
  { day: "Maandag", time: "Gesloten", closed: true },
  { day: "Dinsdag", time: "Gesloten", closed: true },
  { day: "Woensdag", time: "11:30 – 21:00" },
  { day: "Donderdag", time: "11:30 – 21:00" },
  { day: "Vrijdag", time: "11:30 – 22:00" },
  { day: "Zaterdag", time: "11:00 – 22:00" },
  { day: "Zondag", time: "11:00 – 21:00" },
];

const HERO_IMG =
  "https://images.unsplash.com/photo-1559827260-dc66d52bef19?auto=format&fit=crop&w=1920&q=80";
const ABOUT_IMG =
  "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1200&q=80";

/* ------------------------------------------------------------------ */
/*  Animation helpers                                                  */
/* ------------------------------------------------------------------ */

function Reveal({
  children,
  className = "",
  delay = 0,
  y = 40,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, y }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.75, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function Counter({
  value,
  suffix = "",
  decimals = 0,
}: {
  value: number;
  suffix?: string;
  decimals?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [display, setDisplay] = useState("0");

  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, value, {
      duration: 1.8,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setDisplay(v.toFixed(decimals)),
    });
    return () => controls.stop();
  }, [inView, value, decimals]);

  return (
    <span ref={ref}>
      {display}
      {suffix}
    </span>
  );
}

/* Decorative section label */
function Eyebrow({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.35em] ${
        light ? "text-[#e0a24a]" : "text-[#c9821f]"
      }`}
    >
      <span className="h-px w-8 bg-current opacity-60" />
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function Home() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const { scrollYProgress } = useScroll();

  // Hero parallax
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroY = useTransform(heroProgress, [0, 1], ["0%", "35%"]);
  const heroScale = useTransform(heroProgress, [0, 1], [1, 1.15]);
  const heroTextY = useTransform(heroProgress, [0, 1], ["0%", "60%"]);
  const heroOpacity = useTransform(heroProgress, [0, 0.7], [1, 0]);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
      setShowTop(window.scrollY > 600);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#f7f2e9] text-[#20302e]">
      {/* Scroll progress bar */}
      <motion.div
        className="fixed left-0 top-0 z-[60] h-1 w-full origin-left bg-gradient-to-r from-[#c9821f] via-[#e0a24a] to-[#1f5e5b]"
        style={{ scaleX: scrollYProgress }}
      />

      {/* ---------------------------------------------------------- Nav */}
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled
            ? "bg-[#122b29]/95 py-3 shadow-lg shadow-black/10 backdrop-blur"
            : "bg-transparent py-6"
        }`}
      >
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6">
          <a href="#home" className="flex items-center gap-3 text-white">
            <span className="grid h-11 w-11 place-items-center rounded-full border border-[#e0a24a]/50 bg-[#1f5e5b]/40">
              <Ship className="h-5 w-5 text-[#e0a24a]" />
            </span>
            <span className="leading-none">
              <span className="block font-display text-xl font-bold">'t Veer</span>
              <span className="block text-[10px] font-medium uppercase tracking-[0.3em] text-[#e0a24a]">
                Tielrode
              </span>
            </span>
          </a>

          {/* Desktop links */}
          <ul className="hidden items-center gap-9 md:flex">
            {NAV.map((n) => (
              <li key={n.href}>
                <a
                  href={n.href}
                  className="veer-link text-sm font-medium text-white/85 transition-colors hover:text-white"
                >
                  {n.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="hidden md:block">
            <a
              href="#bezoek"
              className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-[#c9821f] px-6 py-2.5 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5"
            >
              <span className="absolute inset-0 -translate-x-full bg-[#e0a24a] transition-transform duration-300 group-hover:translate-x-0" />
              <span className="relative">Reserveren</span>
            </a>
          </div>

          {/* Mobile toggle */}
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="grid h-10 w-10 place-items-center rounded-full text-white md:hidden"
            aria-label="Menu"
          >
            {menuOpen ? <X className="h-6 w-6" /> : <MenuIcon className="h-6 w-6" />}
          </button>
        </nav>

        {/* Mobile menu */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden bg-[#122b29] md:hidden"
            >
              <ul className="space-y-1 px-6 py-4">
                {NAV.map((n) => (
                  <li key={n.href}>
                    <a
                      href={n.href}
                      onClick={() => setMenuOpen(false)}
                      className="block rounded-lg px-3 py-3 text-white/90 hover:bg-white/5"
                    >
                      {n.label}
                    </a>
                  </li>
                ))}
                <li>
                  <a
                    href="#bezoek"
                    onClick={() => setMenuOpen(false)}
                    className="mt-2 block rounded-full bg-[#c9821f] px-3 py-3 text-center font-semibold text-white"
                  >
                    Reserveren
                  </a>
                </li>
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* ---------------------------------------------------------- Hero */}
      <section id="home" ref={heroRef} className="relative h-screen min-h-[640px] w-full overflow-hidden">
        <motion.div className="absolute inset-0" style={{ y: heroY, scale: heroScale }}>
          <img src={HERO_IMG} alt="Brasserie 't Veer aan de Durme" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#122b29]/70 via-[#122b29]/45 to-[#122b29]/90" />
          <div className="veer-grain absolute inset-0 opacity-40" />
        </motion.div>

        <motion.div
          style={{ y: heroTextY, opacity: heroOpacity }}
          className="relative z-10 mx-auto flex h-full max-w-5xl flex-col items-center justify-center px-6 text-center text-white"
        >
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <Eyebrow light>Aan de oevers van de Durme</Eyebrow>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 font-display text-5xl font-bold leading-[1.05] sm:text-7xl md:text-8xl"
          >
            Brasserie <span className="italic text-[#e0a24a]">'t Veer</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.35 }}
            className="font-serif-soft mt-6 max-w-xl text-lg text-white/85 sm:text-2xl"
          >
            Gezellig tafelen naast het historische veer in Tielrode — verse
            seizoensgerechten, streekbieren en een warm onthaal aan het water.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.5 }}
            className="mt-10 flex flex-col items-center gap-4 sm:flex-row"
          >
            <a
              href="#bezoek"
              className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-[#c9821f] px-8 py-3.5 font-semibold text-white shadow-lg shadow-black/20 transition-transform hover:-translate-y-1"
            >
              <span className="absolute inset-0 -translate-x-full bg-[#e0a24a] transition-transform duration-300 group-hover:translate-x-0" />
              <span className="relative">Reserveer een tafel</span>
            </a>
            <a
              href="#menu"
              className="inline-flex items-center gap-2 rounded-full border border-white/40 px-8 py-3.5 font-semibold text-white backdrop-blur transition-colors hover:bg-white/10"
            >
              Bekijk het menu
            </a>
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <div className="absolute inset-x-0 bottom-8 z-10 flex flex-col items-center gap-2 text-white/70">
          <span className="text-[11px] uppercase tracking-[0.3em]">Scroll</span>
          <ChevronDown className="h-5 w-5 animate-veer-bob" />
        </div>
      </section>

      {/* ---------------------------------------------------------- Marquee */}
      <div className="overflow-hidden border-y border-[#1f5e5b]/20 bg-[#122b29] py-4 text-[#e0a24a]">
        <div className="flex w-max animate-[veer-marquee_28s_linear_infinite] whitespace-nowrap">
          {[...Array(2)].map((_, k) => (
            <div key={k} className="flex items-center">
              {["Verse keuken", "Streekbieren", "Aan de Durme", "Sinds mensenheugenis", "Warm onthaal", "Seizoensgebonden"].map(
                (t) => (
                  <span key={t} className="mx-8 flex items-center gap-8 font-serif-soft text-xl italic">
                    {t}
                    <span className="text-[#1f5e5b]">✦</span>
                  </span>
                )
              )}
            </div>
          ))}
        </div>
      </div>
      <style>{`@keyframes veer-marquee{from{transform:translateX(0)}to{transform:translateX(-50%)}}`}</style>

      {/* ---------------------------------------------------------- Over ons */}
      <section id="over" className="relative mx-auto max-w-7xl px-6 py-24 md:py-32">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <Reveal className="relative">
            <div className="relative overflow-hidden rounded-[2rem]">
              <motion.img
                src={ABOUT_IMG}
                alt="Interieur van Brasserie 't Veer"
                className="h-[440px] w-full object-cover md:h-[560px]"
                initial={{ scale: 1.2 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#122b29]/40 to-transparent" />
            </div>
            {/* Floating badge */}
            <div className="absolute -bottom-8 -right-4 animate-veer-float rounded-2xl bg-[#c9821f] p-6 text-white shadow-xl md:-right-8">
              <Ship className="mb-2 h-7 w-7" />
              <p className="font-display text-2xl font-bold">Het Veer</p>
              <p className="text-sm text-white/85">Sinds de 13ᵉ eeuw</p>
            </div>
          </Reveal>

          <div>
            <Reveal>
              <Eyebrow>Over ons</Eyebrow>
            </Reveal>
            <Reveal delay={0.1}>
              <h2 className="mt-5 font-display text-4xl font-bold leading-tight md:text-5xl">
                Een tafel waar de rivier vertraagt
              </h2>
            </Reveal>
            <Reveal delay={0.2}>
              <p className="font-serif-soft mt-6 text-xl leading-relaxed text-[#20302e]/80">
                Al eeuwenlang zet het veer reizigers, wandelaars en fietsers over
                de Durme. Bij Brasserie 't Veer laten we u even aanmeren: aan
                een gedekte tafel met zicht op het water, waar tijd er niet toe
                doet.
              </p>
            </Reveal>
            <Reveal delay={0.3}>
              <p className="mt-4 leading-relaxed text-[#20302e]/70">
                Onze keuken is eerlijk en seizoensgebonden. We koken met
                producten uit de streek, schenken bieren van bij ons en
                onthalen u zoals het hoort — warm, ongedwongen en gul.
              </p>
            </Reveal>

            <div className="mt-10 grid grid-cols-2 gap-6 sm:grid-cols-4">
              {STATS.map((s, i) => (
                <Reveal key={s.label} delay={0.1 * i}>
                  <div className="rounded-xl border border-[#1f5e5b]/15 bg-white/50 p-4 text-center">
                    <p className="font-display text-3xl font-bold text-[#1f5e5b]">
                      <Counter value={s.value} suffix={s.suffix} decimals={s.decimals ?? 0} />
                    </p>
                    <p className="mt-1 text-xs leading-snug text-[#20302e]/60">{s.label}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- Menu */}
      <section id="menu" className="relative bg-[#122b29] py-24 text-white md:py-32">
        <div className="veer-grain absolute inset-0 opacity-30" />
        <div className="relative mx-auto max-w-7xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <Reveal>
              <Eyebrow light>De kaart</Eyebrow>
            </Reveal>
            <Reveal delay={0.1}>
              <h2 className="mt-5 font-display text-4xl font-bold md:text-5xl">
                Wat de keuken te bieden heeft
              </h2>
            </Reveal>
            <Reveal delay={0.2}>
              <p className="font-serif-soft mt-4 text-xl text-white/70">
                Een greep uit onze kaart. Vraag gerust naar onze dagsuggesties.
              </p>
            </Reveal>
          </div>

          <div className="mt-16 grid gap-6 md:grid-cols-2">
            {MENU.map((cat, i) => (
              <Reveal key={cat.title} delay={(i % 2) * 0.1}>
                <motion.div
                  whileHover={{ y: -6 }}
                  transition={{ type: "spring", stiffness: 300, damping: 22 }}
                  className="h-full rounded-3xl border border-white/10 bg-white/[0.04] p-8 backdrop-blur transition-colors hover:border-[#e0a24a]/40"
                >
                  <div className="mb-6 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <span className="grid h-12 w-12 place-items-center rounded-full bg-[#1f5e5b]/40 text-[#e0a24a]">
                        <cat.icon className="h-6 w-6" />
                      </span>
                      <h3 className="font-display text-2xl font-semibold">{cat.title}</h3>
                    </div>
                    <span className="text-xs uppercase tracking-[0.25em] text-[#e0a24a]/80">
                      {cat.note}
                    </span>
                  </div>
                  <ul className="space-y-5">
                    {cat.items.map((it) => (
                      <li key={it.name} className="group flex items-start justify-between gap-4">
                        <div>
                          <p className="font-medium text-white transition-colors group-hover:text-[#e0a24a]">
                            {it.name}
                          </p>
                          <p className="text-sm text-white/55">{it.desc}</p>
                        </div>
                        <span className="mt-1 shrink-0 font-display text-lg text-[#e0a24a]">
                          € {it.price}
                        </span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.2} className="mt-12 text-center">
            <p className="font-serif-soft text-lg italic text-white/60">
              Allergieën of dieetwensen? Laat het ons weten — we denken graag mee.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ---------------------------------------------------------- Galerij */}
      <section id="galerij" className="mx-auto max-w-7xl px-6 py-24 md:py-32">
        <div className="mb-14 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div>
            <Reveal>
              <Eyebrow>Galerij</Eyebrow>
            </Reveal>
            <Reveal delay={0.1}>
              <h2 className="mt-5 font-display text-4xl font-bold md:text-5xl">
                Sfeer aan het water
              </h2>
            </Reveal>
          </div>
          <Reveal delay={0.2}>
            <p className="max-w-sm text-[#20302e]/70">
              Een blik op onze tafels, onze gerechten en het uitzicht dat u bij
              ons mag verwachten.
            </p>
          </Reveal>
        </div>

        <div className="grid auto-rows-[220px] grid-cols-2 gap-4 md:grid-cols-3">
          {GALLERY.map((g, i) => (
            <Reveal key={g.src} delay={(i % 3) * 0.08} className={`${g.span} h-full`}>
              <div className="group relative h-full w-full overflow-hidden rounded-2xl">
                <img
                  src={g.src}
                  alt={g.label}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#122b29]/80 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                <div className="absolute bottom-4 left-4 translate-y-3 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                  <span className="font-display text-lg text-white">{g.label}</span>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------------------------------------------------------- Bezoek */}
      <section id="bezoek" className="relative bg-[#ede2cf] py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid gap-12 lg:grid-cols-2">
            {/* Info */}
            <div>
              <Reveal>
                <Eyebrow>Bezoek ons</Eyebrow>
              </Reveal>
              <Reveal delay={0.1}>
                <h2 className="mt-5 font-display text-4xl font-bold md:text-5xl">
                  Tot binnenkort aan de Durme
                </h2>
              </Reveal>
              <Reveal delay={0.2}>
                <p className="font-serif-soft mt-5 text-xl text-[#20302e]/75">
                  Reserveren kan telefonisch of via e-mail. Voor grotere
                  gezelschappen bekijken we graag samen de mogelijkheden.
                </p>
              </Reveal>

              <div className="mt-10 space-y-5">
                {[
                  { icon: MapPin, label: "Adres", value: "St.-Jozefstraat 35, 9140 Tielrode" },
                  { icon: Phone, label: "Telefoon", value: "03 xxx xx xx", href: "tel:+32" },
                  { icon: Mail, label: "E-mail", value: "info@tveertielrode.be", href: "mailto:info@tveertielrode.be" },
                ].map((c, i) => (
                  <Reveal key={c.label} delay={0.1 * i}>
                    <a
                      href={c.href ?? "#"}
                      className="group flex items-center gap-4 rounded-2xl border border-[#1f5e5b]/15 bg-white/60 p-4 transition-all hover:-translate-y-0.5 hover:border-[#c9821f]/50 hover:shadow-md"
                    >
                      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#1f5e5b] text-[#e0a24a]">
                        <c.icon className="h-5 w-5" />
                      </span>
                      <span>
                        <span className="block text-xs uppercase tracking-[0.25em] text-[#20302e]/50">
                          {c.label}
                        </span>
                        <span className="font-medium text-[#20302e] group-hover:text-[#c9821f]">
                          {c.value}
                        </span>
                      </span>
                    </a>
                  </Reveal>
                ))}
              </div>

              <Reveal delay={0.3}>
                <div className="mt-6 flex gap-3">
                  {[Instagram, Facebook].map((Icon, i) => (
                    <a
                      key={i}
                      href="#"
                      className="grid h-11 w-11 place-items-center rounded-full bg-[#122b29] text-white transition-colors hover:bg-[#c9821f]"
                      aria-label="Sociale media"
                    >
                      <Icon className="h-5 w-5" />
                    </a>
                  ))}
                </div>
              </Reveal>
            </div>

            {/* Hours card */}
            <Reveal delay={0.15}>
              <div className="overflow-hidden rounded-[2rem] bg-[#122b29] text-white shadow-2xl">
                <div className="flex items-center gap-3 border-b border-white/10 px-8 py-6">
                  <Clock className="h-5 w-5 text-[#e0a24a]" />
                  <h3 className="font-display text-2xl font-semibold">Openingsuren</h3>
                </div>
                <ul className="px-8 py-4">
                  {HOURS.map((h) => (
                    <li
                      key={h.day}
                      className="flex items-center justify-between border-b border-white/5 py-3.5 last:border-0"
                    >
                      <span className="text-white/80">{h.day}</span>
                      <span
                        className={
                          h.closed
                            ? "text-sm uppercase tracking-wide text-white/35"
                            : "font-medium text-[#e0a24a]"
                        }
                      >
                        {h.time}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="bg-[#c9821f] px-8 py-5">
                  <p className="text-sm text-white/90">
                    Keuken sluit een uur voor sluitingstijd. Op feestdagen kunnen
                    de uren afwijken.
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- CTA strip */}
      <section className="relative overflow-hidden bg-[#1f5e5b] py-20 text-center text-white">
        <div className="veer-grain absolute inset-0 opacity-30" />
        <Reveal className="relative mx-auto max-w-3xl px-6">
          <h2 className="font-display text-4xl font-bold md:text-5xl">
            Zin om aan te leggen?
          </h2>
          <p className="font-serif-soft mt-4 text-xl text-white/80">
            Reserveer uw tafel en geniet van een namiddag of avond aan het water.
          </p>
          <a
            href="tel:+32"
            className="group relative mt-8 inline-flex items-center gap-2 overflow-hidden rounded-full bg-[#c9821f] px-8 py-3.5 font-semibold text-white shadow-lg transition-transform hover:-translate-y-1"
          >
            <Phone className="relative h-5 w-5" />
            <span className="relative">Bel ons om te reserveren</span>
          </a>
        </Reveal>
      </section>

      {/* ---------------------------------------------------------- Footer */}
      <footer className="bg-[#122b29] py-14 text-white/70">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex flex-col items-center justify-between gap-8 md:flex-row">
            <div className="flex items-center gap-3 text-white">
              <span className="grid h-11 w-11 place-items-center rounded-full border border-[#e0a24a]/50 bg-[#1f5e5b]/40">
                <Ship className="h-5 w-5 text-[#e0a24a]" />
              </span>
              <span>
                <span className="block font-display text-xl">Brasserie 't Veer</span>
                <span className="block text-xs uppercase tracking-[0.3em] text-[#e0a24a]">
                  Tielrode aan de Durme
                </span>
              </span>
            </div>
            <ul className="flex flex-wrap items-center justify-center gap-6 text-sm">
              {NAV.map((n) => (
                <li key={n.href}>
                  <a href={n.href} className="veer-link hover:text-white">
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-10 border-t border-white/10 pt-6 text-center text-xs text-white/45">
            © {new Date().getFullYear()} Brasserie 't Veer — St.-Jozefstraat 35, 9140 Tielrode.
            Met liefde gemaakt aan de oevers van de Durme.
          </div>
        </div>
      </footer>

      {/* Back to top */}
      <AnimatePresence>
        {showTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="fixed bottom-6 right-6 z-50 grid h-12 w-12 place-items-center rounded-full bg-[#c9821f] text-white shadow-lg transition-colors hover:bg-[#e0a24a]"
            aria-label="Naar boven"
          >
            <ArrowUp className="h-5 w-5" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
