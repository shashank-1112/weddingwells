"use client";
import { useMedia } from "@/lib/media";
import type { ComponentProps } from "react";

export function LocalVideo({
  src,
  poster,
  ...props
}: Omit<ComponentProps<"video">, "src"> & { src?: string }) {
  const url = useMedia(src);
  const cover = useMedia(poster);
  return <video {...props} src={url} poster={cover} />;
}
export function VoiceInvitation({
  src,
  title,
}: {
  src: string;
  title: string;
}) {
  const url = useMedia(src);
  if (!url) return <p role="status">Preparing the voice invitation…</p>;
  return (
    <figure className="voice-note">
      <figcaption>{title}</figcaption>
      <audio controls preload="none" src={url} aria-label={title} />
    </figure>
  );
}
