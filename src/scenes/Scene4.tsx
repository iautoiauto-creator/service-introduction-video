import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { COLORS } from "../theme";

/* =========================================================================
 * Scene 4：アウトロ・CTA（720〜900フレーム / 24〜30秒）
 * 中央に JKA ロゴとシステム名がカチッと静止し、
 * 終盤（840フレーム付近）でボタンがスケールアップして視線を誘導する。
 * ========================================================================= */

/** JKA モノグラム（SVG のみで描画） */
const JkaLogo: React.FC<{ opacity: number }> = ({ opacity }) => (
  <div style={{ opacity, display: "flex", flexDirection: "column", alignItems: "center" }}>
    <svg width={360} height={140} viewBox="0 0 360 140">
      <text
        x="180"
        y="104"
        textAnchor="middle"
        fontFamily='"Inter", "Helvetica Neue", Helvetica, Arial, sans-serif'
        fontSize="120"
        fontWeight="700"
        letterSpacing="14"
        fill={COLORS.white}
      >
        JKA
      </text>
    </svg>
    {/* ロゴ下のゴールドの罫線 */}
    <div
      style={{
        width: 260,
        height: 3,
        background: COLORS.gold,
        marginTop: 4,
        boxShadow: `0 0 16px ${COLORS.gold}77`,
      }}
    />
  </div>
);

export const Scene4: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // タグライン → ロゴ → システム名 の順にフェードイン
  const taglineOpacity = interpolate(frame, [10, 40], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const logoOpacity = interpolate(frame, [30, 60], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const systemNameOpacity = interpolate(frame, [50, 80], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // ボタン：シーン相対 120フレーム（絶対840付近）でスケールアップ出現
  const buttonSpring = spring({
    frame: frame - 118,
    fps,
    config: { damping: 12, stiffness: 100, mass: 0.8 },
    durationInFrames: 40,
  });
  const buttonScale = interpolate(buttonSpring, [0, 1], [0.6, 1]);
  const buttonOpacity = interpolate(buttonSpring, [0, 0.4], [0, 1], {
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
      {/* タグライン */}
      <div
        style={{
          opacity: taglineOpacity,
          fontSize: 34,
          color: COLORS.gold,
          letterSpacing: "0.22em",
          marginBottom: 50,
        }}
      >
        職員のスキルアップを、確かなデータに。
      </div>

      {/* JKA ロゴ */}
      <JkaLogo opacity={logoOpacity} />

      {/* システム名 */}
      <div
        style={{
          opacity: systemNameOpacity,
          fontSize: 40,
          fontWeight: 400,
          color: COLORS.white,
          letterSpacing: "0.18em",
          marginTop: 36,
        }}
      >
        成長ログ管理システム
      </div>

      {/* CTA ボタン */}
      <div
        style={{
          marginTop: 80,
          transform: `scale(${buttonScale})`,
          opacity: buttonOpacity,
        }}
      >
        <div
          style={{
            border: `2px solid ${COLORS.gold}`,
            borderRadius: 8,
            padding: "22px 56px",
            fontSize: 30,
            fontWeight: 500,
            color: COLORS.lightGold,
            letterSpacing: "0.16em",
            boxShadow: `0 0 30px ${COLORS.gold}44`,
          }}
        >
          ログイン・詳細はこちら
        </div>
      </div>
    </AbsoluteFill>
  );
};
