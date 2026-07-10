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
 * Scene 3：ターゲット別の価値（360〜720フレーム / 12〜24秒）
 *
 * 前半（管理職）：右肩上がりの折れ線グラフ。右上の到達点が強く光り、
 *                「成長」したことが伝わる。
 * 後半（非管理職）：登山メタファー。現在地=5合目、目標=10合目。
 *                残り（不足）が視覚的にわかる。
 * ========================================================================= */

// 共通の描画領域（viewBox 座標）
const VB_W = 1400;
const VB_H = 620;

/* ------------------------------------------------------------------ */
/* 対象者ラベル（管理職 / 非管理職）                                    */
/* ------------------------------------------------------------------ */
const TargetLabel: React.FC<{ tag: string; text: string; opacity: number }> = ({
  tag,
  text,
  opacity,
}) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      bottom: 120,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: 20,
      opacity,
    }}
  >
    <span
      style={{
        fontSize: 34,
        fontWeight: 700,
        color: COLORS.background,
        background: COLORS.gold,
        padding: "6px 18px",
        borderRadius: 6,
        letterSpacing: "0.1em",
      }}
    >
      {tag}
    </span>
    <span
      style={{
        fontSize: 40,
        fontWeight: 400,
        color: COLORS.white,
        letterSpacing: "0.12em",
      }}
    >
      {text}
    </span>
  </div>
);

/* ================================================================== */
/* 前半：管理職向け 折れ線グラフ（成長の可視化）                        */
/* ================================================================== */
const GRAPH_PAD_X = 120;
const GRAPH_PAD_Y = 80;
const DATA = [0.08, 0.22, 0.3, 0.52, 0.7, 0.9];

const toPoint = (ratioX: number, value: number) => ({
  x: GRAPH_PAD_X + ratioX * (VB_W - GRAPH_PAD_X * 2),
  y: VB_H - GRAPH_PAD_Y - value * (VB_H - GRAPH_PAD_Y * 2),
});

const POINTS = DATA.map((v, i) => toPoint(i / (DATA.length - 1), v));
const LINE_PATH = POINTS.map(
  (p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`
).join(" ");
const LAST = POINTS[POINTS.length - 1];

const ManagerGraph: React.FC<{ frame: number; opacity: number }> = ({
  frame,
  opacity,
}) => {
  const { fps } = useVideoConfig();

  // グリッドのフェードイン
  const gridOpacity = interpolate(frame, [0, 40], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 折れ線の描画進行度（左 → 右へ）
  const draw = spring({
    frame: frame - 20,
    fps,
    config: { damping: 200, stiffness: 45 },
    durationInFrames: 120,
  });

  // 到達点（右上）の強調グロー：描画完了後に脈打つ
  const arrivalBase = interpolate(frame, [110, 140], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pulse = 0.6 + 0.4 * Math.sin((frame - 120) * 0.22);
  const arrivalGlow = arrivalBase * pulse;

  const cols = 14;
  const rows = 8;

  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        width: VB_W,
        height: VB_H,
        transform: "translate(-50%, -46%)",
        opacity,
      }}
    >
      <svg
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        width="100%"
        height="100%"
        style={{ position: "absolute", inset: 0 }}
        preserveAspectRatio="none"
      >
        {/* 背景グリッド */}
        <g opacity={gridOpacity * 0.9}>
          {Array.from({ length: cols + 1 }).map((_, i) => {
            const x = (i / cols) * VB_W;
            return (
              <line
                key={`v${i}`}
                x1={x}
                y1={0}
                x2={x}
                y2={VB_H}
                stroke={COLORS.gold}
                strokeWidth={0.5}
                strokeOpacity={0.25}
              />
            );
          })}
          {Array.from({ length: rows + 1 }).map((_, i) => {
            const y = (i / rows) * VB_H;
            return (
              <line
                key={`h${i}`}
                x1={0}
                y1={y}
                x2={VB_W}
                y2={y}
                stroke={COLORS.gold}
                strokeWidth={0.5}
                strokeOpacity={0.25}
              />
            );
          })}
        </g>

        <defs>
          <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={COLORS.gold} />
            <stop offset="100%" stopColor={COLORS.lightGold} />
          </linearGradient>
        </defs>

        {/* 折れ線パス */}
        <path
          d={LINE_PATH}
          fill="none"
          stroke="url(#lineGrad)"
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - draw}
        />

        {/* 各ポイント（描画進行に合わせて点灯） */}
        {POINTS.map((p, i) => {
          const threshold = i / (POINTS.length - 1);
          const glow = interpolate(
            draw,
            [threshold - 0.02, threshold + 0.05],
            [0, 1],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          );
          return (
            <g key={i} opacity={glow}>
              <circle cx={p.x} cy={p.y} r={14} fill={COLORS.gold} opacity={0.2} />
              <circle cx={p.x} cy={p.y} r={6} fill={COLORS.lightGold} />
            </g>
          );
        })}

        {/* 到達点（右上）の強調：多重グローで「成長」を演出 */}
        <g opacity={arrivalBase}>
          <circle
            cx={LAST.x}
            cy={LAST.y}
            r={44 + arrivalGlow * 14}
            fill={COLORS.gold}
            opacity={0.12 * arrivalGlow}
          />
          <circle
            cx={LAST.x}
            cy={LAST.y}
            r={26}
            fill={COLORS.gold}
            opacity={0.22}
          />
          <circle cx={LAST.x} cy={LAST.y} r={11} fill={COLORS.lightGold} />
        </g>

        {/* 到達点ラベル「成長」 */}
        <g opacity={arrivalBase}>
          <text
            x={LAST.x - 24}
            y={LAST.y - 40}
            textAnchor="end"
            fontSize="34"
            fontWeight="700"
            fill={COLORS.lightGold}
            letterSpacing="4"
          >
            ▲ 成長
          </text>
        </g>
      </svg>
    </div>
  );
};

/* ================================================================== */
/* 後半：非管理職向け 登山グラフィック（現在地=5合目 / 目標=10合目）    */
/* ================================================================== */

// 登山道（左下の裾野 → 山頂）を直線でモデル化
const TRAIL_BASE = { x: 250, y: 560 };
const SUMMIT = { x: 900, y: 110 };
const trailPoint = (t: number) => ({
  x: TRAIL_BASE.x + (SUMMIT.x - TRAIL_BASE.x) * t,
  y: TRAIL_BASE.y + (SUMMIT.y - TRAIL_BASE.y) * t,
});
const CURRENT_T = 0.5; // 5合目
const CURRENT = trailPoint(CURRENT_T);

const MountainClimb: React.FC<{ frame: number; opacity: number }> = ({
  frame,
  opacity,
}) => {
  const { fps } = useVideoConfig();

  // 登った分（裾野 → 5合目）の描画
  const climb = spring({
    frame: frame - 25,
    fps,
    config: { damping: 200, stiffness: 45 },
    durationInFrames: 90,
  });

  const summitAppear = interpolate(frame, [10, 45], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const remainingAppear = interpolate(frame, [40, 75], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const currentAppear = interpolate(frame, [95, 125], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const currentPulse = 0.7 + 0.3 * Math.sin((frame - 110) * 0.2);

  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        width: VB_W,
        height: VB_H,
        transform: "translate(-50%, -46%)",
        opacity,
      }}
    >
      <svg
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        width="100%"
        height="100%"
        style={{ position: "absolute", inset: 0 }}
      >
        {/* 山のシルエット（奥・手前の二重稜線） */}
        <path
          d="M 180 560 L 620 250 L 1040 560 Z"
          fill={COLORS.gold}
          opacity={0.06}
        />
        <path
          d={`M ${TRAIL_BASE.x} ${TRAIL_BASE.y} L ${SUMMIT.x} ${SUMMIT.y} L 1400 560 Z`}
          fill={COLORS.gold}
          opacity={0.1}
        />
        {/* 地表ライン */}
        <line
          x1={120}
          y1={560}
          x2={1400}
          y2={560}
          stroke={COLORS.white}
          strokeOpacity={0.15}
          strokeWidth={1}
        />

        {/* 合目マーカー（1〜10合目の目盛り） */}
        {Array.from({ length: 10 }).map((_, i) => {
          const t = (i + 1) / 10;
          const p = trailPoint(t);
          const climbed = t <= CURRENT_T;
          return (
            <circle
              key={i}
              cx={p.x}
              cy={p.y}
              r={4}
              fill={climbed ? COLORS.lightGold : COLORS.white}
              opacity={climbed ? 0.9 : 0.3}
            />
          );
        })}

        {/* 残り（不足）：5合目 → 山頂を破線で表示 */}
        <path
          d={`M ${CURRENT.x} ${CURRENT.y} L ${SUMMIT.x} ${SUMMIT.y}`}
          fill="none"
          stroke={COLORS.gold}
          strokeWidth={3}
          strokeDasharray="4 10"
          strokeLinecap="round"
          opacity={remainingAppear * 0.55}
        />

        {/* 登った道（裾野 → 5合目）：実線で描画 */}
        <path
          d={`M ${TRAIL_BASE.x} ${TRAIL_BASE.y} L ${CURRENT.x} ${CURRENT.y}`}
          fill="none"
          stroke={COLORS.lightGold}
          strokeWidth={6}
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - climb}
        />

        {/* 「不足」ラベル（残り区間の中間付近） */}
        <text
          x={(CURRENT.x + SUMMIT.x) / 2 + 40}
          y={(CURRENT.y + SUMMIT.y) / 2}
          fontSize="26"
          fill={COLORS.gold}
          letterSpacing="4"
          opacity={remainingAppear * 0.85}
        >
          不足（あと5合分）
        </text>

        {/* 山頂：目標フラッグ 10合目 */}
        <g opacity={summitAppear}>
          <line
            x1={SUMMIT.x}
            y1={SUMMIT.y}
            x2={SUMMIT.x}
            y2={SUMMIT.y - 58}
            stroke={COLORS.white}
            strokeWidth={2}
          />
          <path
            d={`M ${SUMMIT.x} ${SUMMIT.y - 58} L ${SUMMIT.x + 46} ${SUMMIT.y - 45} L ${SUMMIT.x} ${SUMMIT.y - 32} Z`}
            fill={COLORS.gold}
          />
          <text
            x={SUMMIT.x + 16}
            y={SUMMIT.y - 68}
            fontSize="30"
            fontWeight="700"
            fill={COLORS.lightGold}
            letterSpacing="3"
          >
            目標 10合目
          </text>
        </g>

        {/* 現在地：5合目マーカー（脈打つ） */}
        <g opacity={currentAppear}>
          <circle
            cx={CURRENT.x}
            cy={CURRENT.y}
            r={20 + currentPulse * 10}
            fill={COLORS.lightGold}
            opacity={0.15 * currentPulse}
          />
          <circle cx={CURRENT.x} cy={CURRENT.y} r={10} fill={COLORS.lightGold} />
          <line
            x1={CURRENT.x}
            y1={CURRENT.y - 18}
            x2={CURRENT.x}
            y2={CURRENT.y - 64}
            stroke={COLORS.white}
            strokeWidth={2}
          />
          <text
            x={CURRENT.x - 16}
            y={CURRENT.y - 74}
            textAnchor="end"
            fontSize="30"
            fontWeight="700"
            fill={COLORS.white}
            letterSpacing="3"
          >
            現在地 5合目
          </text>
        </g>
      </svg>
    </div>
  );
};

/* ================================================================== */
/* Scene 3 本体：前半 → 後半 を切り替え                                */
/* ================================================================== */
export const Scene3: React.FC = () => {
  const frame = useCurrentFrame();

  // 前半（管理職）→ 後半（非管理職）のクロスフェード切替
  const managerAlpha = interpolate(frame, [160, 195], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const mountainAlpha = interpolate(frame, [185, 220], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 対象者テキストのフェード
  const managerText = interpolate(frame, [40, 70, 160, 190], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const staffText = interpolate(frame, [200, 235], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // シーン終盤のフェードアウト
  const exit = interpolate(frame, [335, 360], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ opacity: exit }}>
      {managerAlpha > 0 && (
        <ManagerGraph frame={frame} opacity={managerAlpha} />
      )}
      {mountainAlpha > 0 && (
        <MountainClimb frame={frame - 185} opacity={mountainAlpha} />
      )}

      <TargetLabel
        tag="管理職"
        text="部下の成長支援ツールとして"
        opacity={managerText}
      />
      <TargetLabel
        tag="非管理職"
        text="自分の現在地と不足がわかる"
        opacity={staffText}
      />
    </AbsoluteFill>
  );
};
