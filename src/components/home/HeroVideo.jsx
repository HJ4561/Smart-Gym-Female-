// Import the hook that controls the background video.
import { useHeroVideo } from "../../hooks/useHeroVideo";

// Background video of the home hero with a readability overlay; it plays continuously and silently.
export default function HeroVideo({ media }) {
  // Connect the video element to file selection and visibility logic.
  const { videoRef, src } = useHeroVideo(media);

  // Render the media layer as a sibling of the hero content.
  return (
    // Media layer: the whole hero on portrait devices, so the text sits on top of the video, and the right side of the hero on landscape ones, so the text keeps a calm area on the left.
    <div
      aria-hidden="true"
      className="absolute inset-x-0 top-0 z-0 h-full landscape:inset-x-auto landscape:inset-y-0 landscape:right-0 landscape:h-full landscape:w-[72%]"
    >
      <video
        ref={videoRef}
        src={src}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        tabIndex={-1}
        disablePictureInPicture
        disableRemotePlayback
        className="hero-video size-full object-cover"
      />
      {/* Gradient overlay that blends the video into the charcoal background and keeps the header readable. */}
      <span className="hero-scrim absolute inset-0" />
    </div>
  );
}
