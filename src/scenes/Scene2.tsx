import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { COLORS, GOLD_GRADIENT } from "../theme";

/* =========================================================================
 * Scene 2：解決策の提示（180〜360フレーム / 6〜12秒）
 * システム名がフェードインし、3本の縦型ステップバーが
 * 下から時間差（スタッガー）でせり上がる。
 * 各段階は評価記号（○△×）と点数レンジで到達度を表す。
 *   3 = ○（80点〜） / 2 = △（50〜79点） / 1 = ×（〜49点）
 * ========================================================================= */

type BarDef = {
  level: string; // 段階の数字
  symbol: string; // 評価記号
  range: string; // 点数レンジ
  maxHeight: number;
  symbolColor: string;
};

const BARS: BarDef[] = [
  { level: "1", symbol: "×", range: "〜49点", maxHeight: 220, symbolColor: "rgba(255,255,255,0.5)" },
  { level: "2", symbol: "△", range: "50〜79点", maxHeight: 340, symbolColor: COLORS.lightGold },
  { level: "3", symbol: "○", range: "80点〜", maxHeight: 460, symbolColor: COLORS.gold },
];

const StepBar: React.FC<{ bar: BarDef; index: number; isTop: boolean }> = ({
  bar,
  index,
  isTop,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // バーごとに時間差を設けてリズミカルにせり上がる（わずかにバウンス）
  const rise = spring({
    frame: frame - (55 + index * 14),
    fps,
    config: { damping: 14, stiffness: 90, mass: 0.9 },
    durationInFrames: 45,
  });

  const height = bar.maxHeight * rise;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "flex-end",
        height: 560,
      }}
    >
      {/* 段階の数字 */}
      <div
        style={{
          fontSize: 48,
          fontWeight: 700,
          color: isTop ? COLORS.gold : COLORS.white,
          marginBottom: 18,
          opacity: rise,
          letterSpacing: "0.02em",
        }}
      >
        {bar.level}
      </div>

      {/* バー本体 */}
      <div
        style={{
          width: 130,
          height,
          borderRadius: "10px 10px 0 0",
          background: isTop ? GOLD_GRADIENT : "rgba(255,255,255,0.9)",
          boxShadow: isTop
            ? `0 0 40px ${COLORS.gold}55`
            : "0 0 24px rgba(255,255,255,0.15)",
        }}
      />

      {/* 評価記号 */}
      <div
        style={{
          marginTop: 20,
          fontSize: 56,
          fontWeight: 700,
          lineHeight: 1,
          color: bar.symbolColor,
          opacity: rise,
        }}
      >
        {bar.symbol}
      </div>

      {/* 点数レンジ */}
      <div
        style={{
          marginTop: 12,
          fontSize: 24,
          color: COLORS.white,
          opacity: rise * 0.75,
          letterSpacing: "0.14em",
        }}
      >
        {bar.range}
      </div>
    </div>
  );
};

export const Scene2: React.FC = () => {
  const frame = useCurrentFrame();

  // システム名・サブテキストのフェードイン
  const titleOpacity = interpolate(frame, [10, 45], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const titleY = interpolate(frame, [10, 45], [24, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const subOpacity = interpolate(frame, [30, 60], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
      }}
    >
      {/* システム名 */}
      <div
        style={{
          transform: `translateY(${titleY}px)`,
          opacity: titleOpacity,
          textAlign: "center",
          marginBottom: 16,
        }}
      >
        <div
          style={{
            fontSize: 68,
            fontWeight: 700,
            color: COLORS.white,
            letterSpacing: "0.08em",
          }}
        >
          JKA 成長ログ管理システム
        </div>
      </div>

      {/* サブテキスト */}
      <div
        style={{
          opacity: subOpacity,
          fontSize: 28,
          color: COLORS.gold,
          letterSpacing: "0.2em",
          marginBottom: 56,
        }}
      >
        スキル定義に基づき、3段階で到達度を可視化
      </div>

      {/* 3本のステップバー */}
      <div style={{ display: "flex", gap: 90, alignItems: "flex-end" }}>
        {BARS.map((bar, i) => (
          <StepBar
            key={bar.level}
            bar={bar}
            index={i}
            isTop={i === BARS.length - 1}
          />
        ))}
      </div>
    </AbsoluteFill>
  );
};
