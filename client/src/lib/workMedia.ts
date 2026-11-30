export function coverUrl(image: string) {
  return /^(https?:\/\/|\/\/)/i.test(image)
    ? image
    : `${import.meta.env.BASE_URL}${image.replace(/^\/+/, "")}`;
}

export function getYoutubeId(value: unknown): string {
  if (typeof value !== "string" || !value.trim()) return "";
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "https:" && url.protocol !== "http:") return "";
    const host = url.hostname.replace(/^(www\.|m\.)/, "");
    const [kind, segment] = url.pathname.split("/").slice(1);
    const id = host === "youtu.be" ? kind
      : host === "youtube.com" || host === "youtube-nocookie.com"
        ? kind === "watch" ? url.searchParams.get("v")
          : ["embed", "shorts", "live"].includes(kind) ? segment : null
        : null;
    return id && /^[\w-]{11}$/.test(id) ? id : "";
  } catch {
    return "";
  }
}
