"use client";

import { cn } from "@/lib/cn";

const PALETTE: Record<string, { bg: string; text: string }> = {
  fire: { bg: "linear-gradient(135deg, #F08030 0%, #DD6610 100%)", text: "#ebe7ce" },
  water: { bg: "linear-gradient(135deg, #6890F0 0%, #386CEB 100%)", text: "#ebe7ce" },
  grass: { bg: "linear-gradient(135deg, #78C850 0%, #5CA935 100%)", text: "#ebe7ce" },
  electric: { bg: "linear-gradient(135deg, #F8D030 0%, #F0C108 100%)", text: "#202121" },
  ice: { bg: "linear-gradient(135deg, #98D8D8 0%, #69C6C6 100%)", text: "#202121" },
  fighting: { bg: "linear-gradient(135deg, #C03028 0%, #9D2721 100%)", text: "#ebe7ce" },
  poison: { bg: "linear-gradient(135deg, #A040A0 0%, #803280 100%)", text: "#ebe7ce" },
  ground: { bg: "linear-gradient(135deg, #E0C068 0%, #D4A017 100%)", text: "#202121" },
  flying: { bg: "linear-gradient(135deg, #A890F0 0%, #9180C4 100%)", text: "#ebe7ce" },
  psychic: { bg: "linear-gradient(135deg, #F85888 0%, #D93A68 100%)", text: "#ebe7ce" },
  bug: { bg: "linear-gradient(135deg, #A8B820 0%, #8D9A1B 100%)", text: "#ebe7ce" },
  rock: { bg: "linear-gradient(135deg, #B8A038 0%, #93802D 100%)", text: "#ebe7ce" },
  ghost: { bg: "linear-gradient(135deg, #705898 0%, #554374 100%)", text: "#ebe7ce" },
  dragon: { bg: "linear-gradient(135deg, #7038F8 0%, #4C08EF 100%)", text: "#ebe7ce" },
  dark: { bg: "linear-gradient(135deg, #705848 0%, #513F34 100%)", text: "#ebe7ce" },
  steel: { bg: "linear-gradient(135deg, #B8B8D0 0%, #9797BA 100%)", text: "#202121" },
  fairy: { bg: "linear-gradient(135deg, #EE99AC 0%, #E76E9A 100%)", text: "#202121" },
  normal: { bg: "linear-gradient(135deg, #A8A878 0%, #8A8A59 100%)", text: "#ebe7ce" },
};

interface TypeBadgeProps {
  type: string;
  label: string;
}

export default function TypeBadge({ type, label }: TypeBadgeProps) {
  const colors = PALETTE[type] ?? { bg: "linear-gradient(135deg, #6b6a73 0%, #545460 100%)", text: "#ebe7ce" };

  return (
    <span
      className={cn("inline-flex items-center px-3 py-1 uppercase tracking-wider font-bold")}
      style={{
        borderRadius: "var(--r-chip)",
        background: colors.bg,
        color: colors.text,
        fontSize: "var(--fz-micro)",
        lineHeight: "var(--lh-micro)",
        letterSpacing: "var(--ls-labels)",
        boxShadow: "var(--sh-l1), 0 1px 0 var(--hairline) inset",
        border: "1px solid rgba(0,0,0,0.3)",
        textShadow: "0 1px 0 rgba(0,0,0,0.4)",
      }}
    >
      {label}
    </span>
  );
}
