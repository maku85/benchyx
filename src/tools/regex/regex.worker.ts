import { runRegex } from "./regex";

export interface RegexRequest {
  id: number;
  pattern: string;
  flags: string;
  text: string;
}

// Runs off the main thread: a pattern that backtracks catastrophically blocks only this worker,
// which the page terminates after a timeout.
self.onmessage = ({ data }: MessageEvent<RegexRequest>) => {
  self.postMessage({ id: data.id, result: runRegex(data.pattern, data.flags, data.text) });
};
