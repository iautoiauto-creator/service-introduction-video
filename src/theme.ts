/**
 * テーマ定義（トンマナ）
 * サービス紹介動画「JKA 成長ログ管理システム」で使用する
 * 配色・フォント・共通仕様を一元管理する。
 */

/** 配色（カラーコードは厳密遵守） */
export const COLORS = {
  /** 背景色：リッチブラック */
  background: "#0D0D0D",
  /** メイン・アクセント：ディープゴールド */
  gold: "#C5A059",
  /** サブ・アクセント：ライトゴールド */
  lightGold: "#E6CA65",
  /** 文字・基本色：ピュアホワイト */
  white: "#FFFFFF",
} as const;

/** ゴールドのグラデーション（バーやパスの塗りに使用） */
export const GOLD_GRADIENT = `linear-gradient(180deg, ${COLORS.lightGold} 0%, ${COLORS.gold} 100%)`;

/** システム標準の美しいサンセリフ体 */
export const FONT_FAMILY =
  '"Inter", "Helvetica Neue", "Noto Sans JP", Helvetica, Arial, sans-serif';

/** 動画の基本仕様 */
export const VIDEO = {
  width: 1920,
  height: 1080,
  fps: 30,
  durationInFrames: 900,
} as const;

/** シーンごとのフレーム範囲（絶対フレーム） */
export const SCENES = {
  scene1: { from: 0, duration: 180 },
  scene2: { from: 180, duration: 180 },
  scene3: { from: 360, duration: 360 },
  scene4: { from: 720, duration: 180 },
} as const;
