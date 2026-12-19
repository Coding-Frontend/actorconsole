import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const webPublic = resolve(__dirname, "../../public");
const extensionStatic = resolve(__dirname, "../../../chrome-extension/static");

function readPng(relativePath: string, root = webPublic) {
  const data = readFileSync(resolve(root, relativePath));
  expect(data.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
  return {
    data,
    width: data.readUInt32BE(16),
    height: data.readUInt32BE(20),
    colorType: data[25],
  };
}

describe("brand icons and manifests", () => {
  it("ships crisp square brand and touch icons with an opaque Apple touch icon", () => {
    const logo = readPng("logo.png");
    expect([logo.width, logo.height, logo.colorType]).toEqual([512, 512, 6]);
    expect(logo.data.length).toBeLessThan(200_000);

    const favicon = readPng("favicon-96x96.png");
    expect([favicon.width, favicon.height, favicon.colorType]).toEqual([96, 96, 6]);

    // Color type 2 = RGB without alpha; iOS fills transparent touch icons with black.
    const apple = readPng("apple-touch-icon.png");
    expect([apple.width, apple.height, apple.colorType]).toEqual([180, 180, 2]);
    expect(apple.data.length).toBeLessThan(100_000);
  });

  it("serves a real vector favicon and a 16/32/48 multi-resolution ICO", () => {
    const svg = readFileSync(resolve(webPublic, "favicon.svg"), "utf8");
    expect(svg).toMatch(/^<svg[^>]*viewBox="0 0 512 512"/);
    expect(svg).toContain("<path");
    expect(svg).not.toMatch(/<image|base64|<script/i);

    const ico = readFileSync(resolve(webPublic, "favicon.ico"));
    expect(ico.readUInt16LE(0)).toBe(0);
    expect(ico.readUInt16LE(2)).toBe(1);
    const count = ico.readUInt16LE(4);
    expect(count).toBe(3);
    const sizes: string[] = [];
    for (let index = 0; index < count; index += 1) {
      const entry = 6 + index * 16;
      const width = ico[entry] || 256;
      const height = ico[entry + 1] || 256;
      const bytes = ico.readUInt32LE(entry + 8);
      const offset = ico.readUInt32LE(entry + 12);
      expect(bytes).toBeGreaterThan(0);
      expect(offset + bytes).toBeLessThanOrEqual(ico.length);
      sizes.push(`${width}x${height}`);
    }
    expect(sizes.sort()).toEqual(["16x16", "32x32", "48x48"]);
  });

  it("declares installable any and maskable icons in the web app manifest", () => {
    const manifest = JSON.parse(readFileSync(resolve(webPublic, "site.webmanifest"), "utf8"));
    expect(manifest).toMatchObject({
      id: "/",
      name: "ActorConsole",
      short_name: "ActorConsole",
      start_url: "/",
      scope: "/",
      display: "standalone",
      theme_color: "#f6f3ed",
      background_color: "#f6f3ed",
    });
    const icons = manifest.icons as Array<{
      src: string;
      sizes: string;
      type: string;
      purpose: string;
    }>;
    expect(icons.filter((icon) => icon.purpose === "any").map((icon) => icon.sizes)).toEqual([
      "192x192",
      "512x512",
    ]);
    expect(icons.filter((icon) => icon.purpose === "maskable").map((icon) => icon.sizes)).toEqual([
      "192x192",
      "512x512",
    ]);
    for (const icon of icons) {
      const [width, height] = icon.sizes.split("x").map(Number);
      const png = readPng(icon.src.replace(/^\//, ""));
      expect(icon.type).toBe("image/png");
      expect([png.width, png.height]).toEqual([width, height]);
      // Maskable icons must be opaque; regular manifest icons keep transparency.
      expect(png.colorType).toBe(icon.purpose === "maskable" ? 2 : 6);
    }
  });

  it("keeps Chrome extension action and store icons matched to their declared sizes", () => {
    const manifest = JSON.parse(
      readFileSync(resolve(extensionStatic, "manifest.json"), "utf8"),
    ) as {
      action: { default_icon: Record<string, string> };
      icons: Record<string, string>;
    };
    for (const iconMap of [manifest.action.default_icon, manifest.icons]) {
      expect(Object.keys(iconMap).sort()).toEqual(["128", "16", "32", "48"]);
      for (const [size, file] of Object.entries(iconMap)) {
        const png = readPng(file, extensionStatic);
        expect([png.width, png.height, png.colorType]).toEqual([Number(size), Number(size), 6]);
      }
    }
  });
});
