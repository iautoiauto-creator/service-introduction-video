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
 * Scene 1：数値による課題のインパクト（0〜180フレーム / 0〜6秒）
 * 左右シンメトリーにゴールドの円弧がシャープに描画され、
 * 中央の数値が 0% から指定値まで高速でカウントアップする。
 * ========================================================================= */

type CircleProgressProps = {
  /** 到達させる％（0〜100） */
  percent: number;
  /** 数値の下に表示するラベル */
  label: string;
  /** 描画開始の遅延フレーム */
  delay: number;
  /** シーン終了時の中央収束アニメの進行度（0〜1） */
  exit: number;
  /** 収束方向（+1: 右へ, -1: 左へ） */
  direction: number;
};

const SIZE = 440;
const STROKE = 5;
const RADIUS = SIZE / 2 - 40;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const CircleProgress: React.FC<CircleProgressProps> = ({
  percent,
  label,
  delay,
  exit,
  direction,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 円弧の描画進行度（シャープに立ち上がる）
  const draw = spring({
    frame: frame - delay,
    fps,
    config: { damping: 200, stiffness: 120 },
    durationInFrames: 55,
  });

  // strokeDashoffset：非表示(全周) → percent 相当まで描画
  const offset = CIRCUMFERENCE * (1 - (percent / 100) * draw);

  // 中央数値のカウントアップ
  const count = Math.round(percent * draw);

  // 収束アニメ（中央へ寄りながら縮小）
  const translateX = direction * exit * 320;
  const scale = 1 - exit * 0.25;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        transform: `translateX(${translateX}px) scale(${scale})`,
      }}
    >
      <div style={{ position: "relative", width: SIZE, height: SIZE }}>
        <svg width={SIZE} height={SIZE} style={{ transform: "rotate(-90deg)" }}>
          {/* ベースの薄い円（トラック） */}
          <circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke={COLORS.white}
            strokeOpacity={0.08}
            strokeWidth={STROKE}
          />
          {/* ゴールドの進捗円弧 */}
          <circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke={COLORS.gold}
            strokeWidth={STROKE}
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={offset}
          />
        </svg>

        {/* 中央のカウントアップ数値 */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <span
            style={{
              fontSize: 120,
              fontWeight: 700,
              color: COLORS.white,
              letterSpacing: "-0.02em",
              lineHeight: 1,
            }}
          >
            {count}
            <span style={{ fontSize: 56, color: COLORS.gold, marginLeft: 4 }}>
              %
            </span>
          </span>
        </div>
      </div>

      {/* ラベル */}
      <div
        style={{
          marginTop: 28,
          fontSize: 30,
          fontWeight: 400,
          color: COLORS.white,
          letterSpacing: "0.14em",
          opacity: 0.85,
        }}
      >
        {label}
      </div>
    </div>
  );
};

export const Scene1: React.FC = () => {
  const frame = useCurrentFrame();

  // シーン終盤：要素が中央に収束して消える
  const exit = interpolate(frame, [150, 180], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{ alignItems: "center", justifyContent: "center" }}
    >
      <div style={{ display: "flex", gap: 200, opacity: 1 - exit }}>
        <CircleProgress
          percent={70}
          label="部下育成の基準がない"
          delay={8}
          exit={exit}
          direction={1}
        />
        <CircleProgress
          percent={80}
          label="自分の現在地が不明"
          delay={20}
          exit={exit}
          direction={-1}
        />
      </div>
    </AbsoluteFill>
  );
};
