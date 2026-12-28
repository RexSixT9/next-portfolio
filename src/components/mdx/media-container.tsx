import Image from "next/image";

interface MediaContainerProps {
  src: string;
  alt?: string;
  type?: "image" | "video";
  className?: string;
  priority?: boolean;
}

export function MediaContainer({
  src,
  alt = "",
  type = "image",
  className = "",
  priority = false,
}: MediaContainerProps) {
  return (
    <div className={`relative ring-4 ring-muted w-full h-[300px] rounded-lg overflow-hidden flex items-center justify-center ${className}`}>
      {type === "image" ? (
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          sizes="(max-width: 768px) 100vw, 672px"
          className="object-cover object-center"
        />
      ) : (
        // oxlint-disable-next-line jsx-a11y/media-has-caption -- short silent demo clips have no speech to caption
        <video
          src={src}
          className="w-full h-full object-cover object-center max-w-full max-h-full"
          controls
        />
      )}
    </div>
  );
}
