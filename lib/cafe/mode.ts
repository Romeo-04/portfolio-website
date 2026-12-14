// Which version of the café a visitor gets (spec decisions Q2, section 5).
// resolveMode is pure; the two detectors only run in the browser.

export type CafeMode = "cafe" | "menu" | "closed";

export function resolveMode(env: {
  webgl: boolean;
  phone: boolean;
  entered: boolean;
}): CafeMode {
  if (!env.webgl) return "closed";
  if (env.phone && !env.entered) return "menu";
  return "cafe";
}

/**
 * Whether the browser has WebGL 2, which three needs. This only asks if the
 * API exists: creating a context to be sure starts the GPU process and blocks
 * the page for up to half a second, on phones that may never open the café.
 * A device that has the API but cannot give a context fails when the canvas
 * mounts, and SceneBoundary closes the café then.
 */
export function detectWebGL(): boolean {
  return "WebGL2RenderingContext" in window;
}

/**
 * Starts the browser's GPU process without making the page wait for it. Right
 * after the browser itself starts, the first WebGL context takes about half a
 * second; asked for in a worker, that happens while the 3D code downloads.
 * Always resolves: without worker support the canvas simply does the waiting.
 */
export function wakeGpu(): Promise<void> {
  return new Promise((resolve) => {
    try {
      const url = URL.createObjectURL(
        new Blob(['try { new OffscreenCanvas(1, 1).getContext("webgl2"); } finally { postMessage(0); }'], { type: "text/javascript" }),
      );
      const worker = new Worker(url);
      const done = () => {
        worker.terminate();
        URL.revokeObjectURL(url);
        resolve();
      };
      worker.onmessage = done;
      worker.onerror = done;
      setTimeout(done, 1000);
    } catch {
      resolve();
    }
  });
}

export function isPhoneViewport(): boolean {
  return window.matchMedia("(max-width: 767px)").matches;
}
