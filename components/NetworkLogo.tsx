// components/NetworkLogo.tsx
import { NETWORKS } from "@/lib/data";
import type { NetworkKey } from "@/types";

interface Props {
  network: NetworkKey;
  size?: number;
}

export default function NetworkLogo({ network, size = 24 }: Props) {
  const net = NETWORKS[network];
  const radius = Math.round(size * 0.28);

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        background: net.color,
        flexShrink: 0,
      }}
      className="flex items-center justify-center font-bold"
    >
      <span
        style={{
          color: net.textColor,
          fontSize: size * 0.42,
          fontFamily: "var(--font-sora)",
          lineHeight: 1,
        }}
      >
        {net.logoLetter}
      </span>
    </div>
  );
}
