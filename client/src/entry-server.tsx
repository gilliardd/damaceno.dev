import { Writable } from "stream";
import { renderToPipeableStream } from "react-dom/server";
import { Router } from "wouter";
import App from "./App";
import { SettingsProvider, type Settings } from "@/lib/initial-data";

/** HTML da página já renderizado, para o servidor entregar com o conteúdo (server/ssr.ts). */
export function render(url: string, settings: Settings): Promise<string> {
  return new Promise((resolve, reject) => {
    let html = "";
    const sink = new Writable({
      write(chunk, _encoding, done) {
        html += chunk.toString();
        done();
      },
    });
    sink.on("finish", () => resolve(html));
    const stream = renderToPipeableStream(
      <SettingsProvider value={settings}>
        <Router ssrPath={url}>
          <App />
        </Router>
      </SettingsProvider>,
      { onAllReady: () => stream.pipe(sink), onShellError: reject, onError: reject },
    );
  });
}
