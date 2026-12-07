import { mentorPoses, type MentorPose } from "@/config/mentor";
import { mentorCopy } from "@/config/mentor-copy";
import { useLanguage } from "@/context/language-context";
import { MENTOR_FALLBACK_IMAGE, useMentorAssetSrc } from "@/hooks/use-mentor-asset";

export function useMentorCopy() {
  return mentorCopy[useLanguage().language];
}

export function Mentor({
  pose,
  speech,
  compact = false,
}: {
  pose: MentorPose;
  speech: string;
  compact?: boolean;
}) {
  const asset = mentorPoses[pose];
  const src = useMentorAssetSrc(asset.url);
  return (
    <figure className={compact ? "mentor-inline" : "mentor-scene"}>
      <img
        src={src}
        alt={asset.alt}
        width="292"
        height="350"
        decoding="async"
        className="mentor-image"
        onError={(e) => {
          e.currentTarget.onerror = null;
          e.currentTarget.src = MENTOR_FALLBACK_IMAGE;
        }}
      />
      <figcaption className="mentor-speech">
        <span className="mb-2 block text-xs font-bold text-primary">CODER BHAIYA</span>
        <p className="text-sm font-semibold leading-7">{speech}</p>
      </figcaption>
    </figure>
  );
}
