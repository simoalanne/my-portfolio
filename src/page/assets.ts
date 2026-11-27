import { rm } from "node:fs/promises";
import { relative } from "node:path";

import geist from "@fontsource-variable/geist/files/geist-latin-wght-normal.woff2" with { type: "file" };
import tailwind from "bun-plugin-tailwind";

const publicDir = `${import.meta.dir}/../../public`;
const font = "/fonts/geist.woff2";

export async function buildAssets() {
  await rm(`${publicDir}/assets`, { recursive: true, force: true });
  const result = await Bun.build({
    entrypoints: [`${import.meta.dir}/enhance.ts`, `${import.meta.dir}/../styles.css`],
    outdir: `${publicDir}/assets`,
    target: "browser",
    splitting: true,
    minify: process.env.NODE_ENV === "production",
    naming: "[name]-[hash].[ext]",
    publicPath: "/assets/",
    plugins: [tailwind],
    external: [font],
  });
  if (!result.success) throw new AggregateError(result.logs, "Client build failed");
  await Bun.write(`${publicDir}${font}`, Bun.file(geist));

  const paths: `/${string}`[] = [
    ...result.outputs.map((file) => `/${relative(publicDir, file.path)}` as const),
    font,
  ];
  const url = (name: string) => {
    const path = paths.find((key) => key.startsWith(`/assets/${name}-`));
    if (!path) throw new Error(`Client build has no ${name} output`);
    return path;
  };
  return { paths, script: url("enhance"), stylesheet: url("styles"), font };
}

export type Assets = Awaited<ReturnType<typeof buildAssets>>;
