import geist from "@fontsource-variable/geist/files/geist-latin-wght-normal.woff2" with { type: "file" };
import tailwind from "bun-plugin-tailwind";

const font = "/fonts/geist.woff2";

export async function buildAssets() {
  const result = await Bun.build({
    entrypoints: [`${import.meta.dir}/enhance.ts`, `${import.meta.dir}/../styles.css`],
    target: "browser",
    splitting: true,
    minify: process.env.NODE_ENV === "production",
    naming: "[name]-[hash].[ext]",
    publicPath: "/assets/",
    plugins: [tailwind],
    external: [font],
  });
  if (!result.success) throw new AggregateError(result.logs, "Client build failed");

  const files = new Map<`/${string}`, Blob>(
    result.outputs.map((file) => [`/assets/${file.path.slice(2)}`, file]),
  );
  const url = (name: string) => {
    const path = [...files.keys()].find((key) => key.startsWith(`/assets/${name}-`));
    if (!path) throw new Error(`Client build has no ${name} output`);
    return path;
  };
  const script = url("enhance");
  const stylesheet = url("styles");
  files.set(font, Bun.file(geist));
  return { files, script, stylesheet, font };
}

export type Assets = Awaited<ReturnType<typeof buildAssets>>;
