import images from "../content/images.json";

type Img = { w: number; h: number; widths: number[]; kind: string };
export const imageInfo = (id: string) => (images as Record<string, Img>)[id];
export const largest = (id: string) => `/img/${id}-${imageInfo(id).widths.at(-1)}.webp`;

export function Picture({ id, alt, sizes, first }: { id: string; alt: string; sizes: string; first?: boolean }) {
  const m = imageInfo(id);
  const set = (ext: string) => m.widths.map((w) => `/img/${id}-${w}.${ext} ${w}w`).join(", ");
  return (
    <picture>
      <source type="image/avif" srcSet={set("avif")} sizes={sizes} />
      <source type="image/webp" srcSet={set("webp")} sizes={sizes} />
      <img src={`/img/${id}.jpg`} alt={alt} width={m.w} height={m.h} loading={first ? "eager" : "lazy"} fetchPriority={first ? "high" : undefined} decoding="async" />
    </picture>
  );
}
