import { Composition } from "remotion";
import { ServiceIntroductionVideo } from "./ServiceIntroductionVideo";
import { VIDEO } from "./theme";

// 動画の設定（1920x1080 / 30fps / 30秒 = 900フレーム）
export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="ServiceIntroductionVideo"
        component={ServiceIntroductionVideo}
        durationInFrames={VIDEO.durationInFrames}
        fps={VIDEO.fps}
        width={VIDEO.width}
        height={VIDEO.height}
      />
    </>
  );
};
