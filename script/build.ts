import { build as esbuild } from "esbuild";
import { build as viteBuild } from "vite";
import { rm, readFile } from "fs/promises";

// Dependências do servidor que entram no bundle: menos arquivos para abrir no início
const allowlist = [
  "drizzle-orm",
  "express",
  "express-rate-limit",
  "express-session",
  "multer",
];

async function buildAll() {
  await rm("dist", { recursive: true, force: true });

  console.log("building client...");
  await viteBuild();

  // Mesmo app, para o servidor entregar a página já renderizada (server/ssr.ts).
  // Tudo dentro do arquivo (noExternal): não depende de como o Node resolve os pacotes ESM.
  console.log("building ssr...");
  await viteBuild({
    build: { ssr: "src/entry-server.tsx", outDir: "../dist/server", emptyOutDir: false, copyPublicDir: false },
    ssr: { noExternal: true },
  });

  console.log("building server...");
  const pkg = JSON.parse(await readFile("package.json", "utf-8"));
  const allDeps = [
    ...Object.keys(pkg.dependencies || {}),
    ...Object.keys(pkg.devDependencies || {}),
  ];
  const externals = allDeps.filter((dep) => !allowlist.includes(dep));

  await esbuild({
    entryPoints: ["server/index.ts"],
    platform: "node",
    bundle: true,
    format: "cjs",
    outfile: "dist/index.cjs",
    define: {
      "process.env.NODE_ENV": '"production"',
    },
    minify: true,
    external: externals,
    logLevel: "info",
  });
}

buildAll().catch((err) => {
  console.error(err);
  process.exit(1);
});
