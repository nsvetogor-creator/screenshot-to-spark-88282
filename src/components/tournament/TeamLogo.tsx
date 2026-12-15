import { useId, type ReactNode } from "react";

import type { Team } from "@/lib/teams";

const SHIELD = "M50 4 L92 16 V56 C92 84 72 104 50 116 C28 104 8 84 8 56 V16 Z";

function patternShapes(team: Team): ReactNode {
  const fill = team.secondary;
  switch (team.pattern) {
    case "solid":
      return null;
    case "stripes":
      return [1, 3, 5].map((i) => (
        <rect key={i} x={(i * 100) / 7} y={0} width={100 / 7} height={120} fill={fill} />
      ));
    case "halves":
      return <rect x={50} y={0} width={50} height={120} fill={fill} />;
    case "band":
      return <rect x={0} y={43} width={100} height={34} fill={fill} />;
    case "sash":
      return <polygon points="0,120 0,84 66,0 100,0 100,36 34,120" fill={fill} />;
    case "hoops":
      return [1, 3, 5, 7].map((i) => (
        <rect key={i} x={0} y={i * 14} width={100} height={14} fill={fill} />
      ));
    case "pale":
      return <rect x={35} y={0} width={30} height={120} fill={fill} />;
    case "checks":
      return Array.from({ length: 30 }, (_, i) => {
        const col = i % 5;
        const row = Math.floor(i / 5);
        return (col + row) % 2 === 1 ? (
          <rect key={i} x={col * 20} y={row * 20} width={20} height={20} fill={fill} />
        ) : null;
      });
  }
}

/** Vector crest: a shield in the team's real colours with its 3-letter code. No team = "?". */
export function TeamLogo({ team, className }: { team: Team | null; className?: string }) {
  const id = useId();
  const clipId = `${id}-clip`;
  const glossId = `${id}-gloss`;

  return (
    <svg
      viewBox="0 0 100 120"
      role="img"
      aria-label={team ? `Эмблема: ${team.name}` : "Команда не выбрана"}
      className={className}
    >
      <defs>
        <clipPath id={clipId}>
          <path d={SHIELD} />
        </clipPath>
        <linearGradient id={glossId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.32" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.22" />
        </linearGradient>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <rect
          width={100}
          height={120}
          fill={team ? team.primary : "currentColor"}
          opacity={team ? 1 : 0.14}
        />
        {team ? patternShapes(team) : null}
        <rect width={100} height={120} fill={`url(#${glossId})`} />
      </g>
      <path
        d={SHIELD}
        fill="none"
        stroke={team ? team.secondary : "currentColor"}
        strokeOpacity={team ? 1 : 0.35}
        strokeWidth={5}
        strokeLinejoin="round"
      />
      <path
        d={SHIELD}
        fill="none"
        stroke={team ? team.outline : "currentColor"}
        strokeOpacity={team ? 0.55 : 0.2}
        strokeWidth={1.5}
        transform="translate(50 60) scale(0.84) translate(-50 -60)"
      />
      <text
        x={50}
        y={58}
        textAnchor="middle"
        dominantBaseline="central"
        fontFamily="var(--font-display)"
        fontSize={27}
        fontWeight={700}
        letterSpacing={1}
        fill={team ? team.text : "currentColor"}
        stroke={team ? team.outline : "none"}
        strokeWidth={5}
        strokeLinejoin="round"
        paintOrder="stroke"
      >
        {team ? team.code : "?"}
      </text>
    </svg>
  );
}
