import katex from "katex";
import "katex/dist/katex.min.css";

// <M tex="\frac{1}{N}" />; add `display` for a centered block formula.
export default function M({ tex, display = false }: { tex: string; display?: boolean }) {
  return <span dangerouslySetInnerHTML={{ __html: katex.renderToString(tex, { displayMode: display, throwOnError: false }) }} />;
}
