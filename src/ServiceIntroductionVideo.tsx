import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { COLORS, FONT_FAMILY, SCENES } from "./theme";
import { Scene1 } from "./scenes/Scene1";
import { Scene2 } from "./scenes/Scene2";
import { Scene3 } from "./scenes/Scene3";
import { Scene4 } from "./scenes/Scene4";

/* =========================================================================
 * JKA 成長ログ管理システム サービス紹介動画（30秒 / 900フレーム）
 *
 * Scene 1: 数値による課題のインパクト   0〜180F   (0〜6秒)
 * Scene 2: 解決策の提示                180〜360F  (6〜12秒)
 * Scene 3: ターゲット別の価値          360〜720F  (12〜24秒)
 * Scene 4: アウトロ・CTA               720〜900F  (24〜30秒)
 * ========================================================================= */

export const ServiceIntroductionVideo: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.background,
        fontFamily: FONT_FAMILY,
      }}
    >
      {/* 全体を包む微細なビネット（高級感の演出） */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.55) 100%)`,
          pointerEvents: "none",
        }}
      />

      <Sequence from={SCENES.scene1.from} durationInFrames={SCENES.scene1.duration}>
        <Scene1 />
      </Sequence>

      <Sequence from={SCENES.scene2.from} durationInFrames={SCENES.scene2.duration}>
        <Scene2 />
      </Sequence>

      <Sequence from={SCENES.scene3.from} durationInFrames={SCENES.scene3.duration}>
        <Scene3 />
      </Sequence>

      <Sequence from={SCENES.scene4.from} durationInFrames={SCENES.scene4.duration}>
        <Scene4 />
      </Sequence>
    </AbsoluteFill>
  );
};
