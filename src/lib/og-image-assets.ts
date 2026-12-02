import { readFile } from "node:fs/promises";
import { join } from "node:path";

const PUBLIC_DIR = join(process.cwd(), "public");

export async function getOgFontData() {
  try {
    const [cabinetGrotesk, clashDisplay] = await Promise.all([
      readFile(join(PUBLIC_DIR, "fonts", "CabinetGrotesk-Medium.ttf")),
      readFile(join(PUBLIC_DIR, "fonts", "ClashDisplay-Semibold.ttf")),
    ]);

    return { cabinetGrotesk, clashDisplay };
  } catch (error) {
    console.error("Failed to load fonts:", error);
    return null;
  }
}

export async function getOgAvatarDataUrl(avatarUrl: string) {
  if (!avatarUrl) return undefined;

  try {
    const avatar = await readFile(join(PUBLIC_DIR, avatarUrl.replace(/^\/+/, "")));
    return `data:image/jpeg;base64,${avatar.toString("base64")}`;
  } catch (error) {
    console.error("Failed to load avatar:", error);
    return undefined;
  }
}
