import type { ReactElement, ReactNode } from "react";

/**
 * Hand-drawn style illustrations for the Learn topic cards and headers.
 * Plain SVG with SMIL animation, so they need no image files and stay crisp at any size.
 * Colours come from --tone / --tone-soft set by the parent (.learn-tone-*).
 */
const INK = "#232323";
const PAPER = "#fffdf8";
const CODE = "'Source Code Pro', monospace";
const BOLD = "'Archivo Black', sans-serif";

function Frame({ children, label }: { children: ReactNode; label: string }) {
  return (
    <svg viewBox="0 0 320 180" role="img" aria-label={label} className="learn-art">
      <rect width="320" height="180" fill="var(--tone-soft)" />
      <g opacity=".35" stroke="var(--tone)" strokeWidth=".6">
        {Array.from({ length: 9 }, (_, i) => <line key={i} x1="0" x2="320" y1={20 + i * 20} y2={20 + i * 20} />)}
      </g>
      {children}
    </svg>
  );
}

const Transactions = () => (
  <Frame label="Money moving between two accounts, with a rollback arrow">
    <g transform="rotate(-7 268 30)">
      <rect x="226" y="16" width="84" height="28" rx="4" fill="none" stroke="var(--tone)" strokeWidth="2.5" />
      <text x="268" y="35" textAnchor="middle" fontFamily={BOLD} fontSize="13" fill="var(--tone)">COMMIT ✓</text>
    </g>
    {[{ x: 26, n: "A", v: "₹500" }, { x: 204, n: "B", v: "₹1500" }].map((c) => (
      <g key={c.n}>
        <rect x={c.x + 4} y="74" width="90" height="62" rx="9" fill={INK} opacity=".9" />
        <rect x={c.x} y="70" width="90" height="62" rx="9" fill={PAPER} stroke={INK} strokeWidth="2" />
        <text x={c.x + 12} y="90" fontFamily={CODE} fontSize="11" fill="#6b665d">acct {c.n}</text>
        <text x={c.x + 12} y="118" fontFamily={BOLD} fontSize="18" fill={INK}>{c.v}</text>
      </g>
    ))}
    <path d="M118 88 Q160 40 202 88" fill="none" stroke={INK} strokeWidth="1.6" strokeDasharray="4 4" />
    <path d="M202 140 Q160 176 118 140" fill="none" stroke="#b3402f" strokeWidth="2" strokeDasharray="5 4">
      <animate attributeName="stroke-dashoffset" from="0" to="-18" dur="1s" repeatCount="indefinite" />
    </path>
    <path d="M124 134 L117 141 L127 145" fill="none" stroke="#b3402f" strokeWidth="2" strokeLinecap="round" />
    <text x="160" y="172" textAnchor="middle" fontFamily={CODE} fontSize="9" fill="#b3402f">rollback</text>
    <g>
      <circle r="11" fill="var(--tone)" stroke={INK} strokeWidth="1.5" />
      <text y="4" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff">₹</text>
      <animateMotion dur="2.6s" repeatCount="indefinite" path="M118 88 Q160 40 202 88" />
    </g>
  </Frame>
);

const Security = () => (
  <Frame label="Requests passing a shield; a tampered token is rejected">
    {[50, 78, 106].map((x, i) => (
      <g key={x}>
        <rect x={x} y="40" width="10" height="100" rx="3" fill={PAPER} stroke={INK} strokeWidth="1.5" />
        <text x={x + 5} y="34" textAnchor="middle" fontFamily={CODE} fontSize="7" fill="#6b665d">{["cors", "auth", "authz"][i]}</text>
      </g>
    ))}
    <path d="M190 26 L236 42 V88 C236 118 216 140 190 152 C164 140 144 118 144 88 V42 Z" fill={INK} opacity=".9" transform="translate(4 4)" />
    <path d="M190 26 L236 42 V88 C236 118 216 140 190 152 C164 140 144 118 144 88 V42 Z" fill={PAPER} stroke={INK} strokeWidth="2.5" />
    <path d="M190 40 L224 52 V88 C224 110 210 127 190 137 Z" fill="var(--tone)" opacity=".85" />
    <circle cx="190" cy="84" r="9" fill={INK} />
    <rect x="186" y="88" width="8" height="20" rx="2" fill={INK} />
    <g>
      <rect x="-14" y="-8" width="28" height="16" rx="4" fill="#2f7d4f" />
      <text y="4" textAnchor="middle" fontFamily={CODE} fontSize="8" fill="#fff">JWT</text>
      <animateMotion dur="3s" repeatCount="indefinite" path="M10 70 H170" />
      <animate attributeName="opacity" values="1;1;0" keyTimes="0;.85;1" dur="3s" repeatCount="indefinite" />
    </g>
    <g>
      <rect x="-14" y="-8" width="28" height="16" rx="4" fill="#b3402f" />
      <text y="4" textAnchor="middle" fontFamily={CODE} fontSize="8" fill="#fff">JWT✎</text>
      <animateMotion dur="3s" begin="1.5s" repeatCount="indefinite" keyPoints="0;1;0.55" keyTimes="0;.55;1" calcMode="linear" path="M10 112 H96" />
    </g>
    <text x="100" y="128" fontFamily={BOLD} fontSize="12" fill="#b3402f">401</text>
    <g transform="translate(222 140)">
      <rect width="22" height="12" fill="#c0392b" /><rect x="22" width="34" height="12" fill="#7a4fb0" /><rect x="56" width="18" height="12" fill="#1f7fbf" />
      <text x="37" y="24" textAnchor="middle" fontFamily={CODE} fontSize="8" fill={INK}>header.payload.sig</text>
    </g>
  </Frame>
);

const Jpa = () => (
  <Frame label="Two related tables and a stack of repeated queries">
    {[{ x: 24, t: "Order" }, { x: 24, y: 100, t: "Item" }].map((c, i) => (
      <g key={c.t} transform={`translate(${c.x} ${i ? 98 : 22})`}>
        <rect width="104" height="62" rx="7" fill={PAPER} stroke={INK} strokeWidth="2" />
        <rect width="104" height="18" rx="7" fill="var(--tone)" />
        <text x="10" y="13" fontFamily={BOLD} fontSize="10" fill="#fff">{c.t}</text>
        {[30, 42, 54].map((y) => <rect key={y} x="10" y={y - 6} width={y === 30 ? 60 : 80} height="5" rx="2" fill="#d9d4c9" />)}
      </g>
    ))}
    <path d="M76 84 V120" stroke={INK} strokeWidth="2" strokeDasharray="4 3" />
    <text x="84" y="106" fontFamily={CODE} fontSize="8" fill={INK}>1 : N</text>
    {[0, 1, 2, 3, 4].map((i) => (
      <g key={i} opacity="0">
        <rect x="160" y={22 + i * 28} width="140" height="22" rx="5" fill={PAPER} stroke={i ? "#b3402f" : INK} strokeWidth="1.5" />
        <text x="170" y={37 + i * 28} fontFamily={CODE} fontSize="9" fill={i ? "#b3402f" : INK}>{i ? `SELECT * FROM item … (${i})` : "SELECT * FROM order"}</text>
        <animate attributeName="opacity" values="0;1;1;0" keyTimes={`0;${0.1 + i * 0.12};.92;1`} dur="4s" repeatCount="indefinite" />
      </g>
    ))}
    <g transform="rotate(8 280 160)"><text x="250" y="168" fontFamily={BOLD} fontSize="16" fill="#b3402f">N+1</text></g>
  </Frame>
);

const Aop = () => (
  <Frame label="A method wrapped in proxy layers">
    {[{ w: 220, h: 130, t: "@Transactional" }, { w: 160, h: 90, t: "@Cacheable" }].map((r, i) => (
      <g key={r.t}>
        <rect x={160 - r.w / 2} y={90 - r.h / 2} width={r.w} height={r.h} rx="14" fill="none" stroke={i ? INK : "var(--tone)"} strokeWidth="2" strokeDasharray="7 5">
          <animate attributeName="stroke-dashoffset" from="0" to={i ? "24" : "-24"} dur="1.6s" repeatCount="indefinite" />
        </rect>
        <text x={160 - r.w / 2 + 10} y={90 - r.h / 2 + 14} fontFamily={CODE} fontSize="9" fill={i ? INK : "var(--tone)"}>{r.t}</text>
      </g>
    ))}
    <rect x="124" y="74" width="72" height="32" rx="7" fill={INK} />
    <text x="160" y="94" textAnchor="middle" fontFamily={CODE} fontSize="11" fill="#fff">save()</text>
    <g>
      <circle r="6" fill="var(--tone)" stroke={INK} strokeWidth="1.5" />
      <animateMotion dur="2.4s" repeatCount="indefinite" path="M10 90 H120" />
    </g>
  </Frame>
);

const Lifecycle = () => (
  <Frame label="The bean lifecycle as a loop">
    <circle cx="160" cy="92" r="58" fill="none" stroke={INK} strokeWidth="2" strokeDasharray="5 5" />
    {[["new", 160, 34], ["inject", 218, 92], ["init", 160, 150], ["destroy", 102, 92]].map(([t, x, y]) => (
      <g key={t as string}>
        <rect x={(x as number) - 30} y={(y as number) - 11} width="60" height="22" rx="11" fill={PAPER} stroke={INK} strokeWidth="2" />
        <text x={x as number} y={(y as number) + 4} textAnchor="middle" fontFamily={CODE} fontSize="9" fill={INK}>{t}</text>
      </g>
    ))}
    <g>
      <circle r="7" fill="var(--tone)" stroke={INK} strokeWidth="1.5" />
      <animateMotion dur="5s" repeatCount="indefinite" path="M160 34 A58 58 0 1 1 159.9 34" />
    </g>
    <text x="160" y="97" textAnchor="middle" fontFamily={BOLD} fontSize="13" fill="var(--tone)">@Bean</text>
  </Frame>
);

const Micro = () => {
  const N: [number, number][] = [[50, 60], [140, 40], [240, 56], [96, 136], [220, 136]];
  const E: [number, number][] = [[0, 1], [1, 2], [0, 3], [1, 3], [2, 4], [3, 4]];
  return (
    <Frame label="Services exchanging messages; one is down">
      {E.map(([a, b], i) => <line key={i} x1={N[a][0]} y1={N[a][1]} x2={N[b][0]} y2={N[b][1]} stroke={INK} strokeWidth="1.5" strokeDasharray="4 4" />)}
      {E.slice(0, 4).map(([a, b], i) => (
        <circle key={i} r="4" fill="var(--tone)">
          <animateMotion dur={`${2 + i * 0.4}s`} repeatCount="indefinite" path={`M${N[a][0]} ${N[a][1]} L${N[b][0]} ${N[b][1]}`} />
        </circle>
      ))}
      {N.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="17" fill={i === 4 ? "#f8e3df" : PAPER} stroke={i === 4 ? "#b3402f" : INK} strokeWidth="2" />
          <text x={x} y={y + 4} textAnchor="middle" fontFamily={CODE} fontSize="9" fill={i === 4 ? "#b3402f" : INK}>{i === 4 ? "✗" : `svc${i + 1}`}</text>
        </g>
      ))}
      <text x="250" y="170" fontFamily={CODE} fontSize="9" fill="#b3402f">circuit open</text>
    </Frame>
  );
};

const ART: Record<string, () => ReactElement> = {
  transactions: Transactions,
  "spring-security": Security,
  "jpa-hibernate": Jpa,
  "spring-aop": Aop,
  "bean-lifecycle": Lifecycle,
  microservices: Micro,
};

export default function TopicArt({ slug }: { slug: string }) {
  const Art = ART[slug] ?? Aop;
  return <Art />;
}
