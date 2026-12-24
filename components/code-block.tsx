import { CopyButton } from "@/components/copy-button";
import { highlightPython } from "@/lib/highlight";

type Props = { code: string; output?: string; failed?: boolean };

export function CodeBlock({ code, output, failed = false }: Props) {
  return (
    <figure className="overflow-hidden rounded-xl border border-line text-[0.8438rem] leading-relaxed">
      <figcaption className="flex items-center justify-between border-b border-line bg-slate-100 py-1 pr-1.5 pl-4 text-xs font-semibold text-muted">
        Python
        <CopyButton text={code} />
      </figcaption>
      <pre tabIndex={0} aria-label="Contoh kode" className="overflow-x-auto bg-paper p-4 font-mono">
        <code>{highlightPython(code)}</code>
      </pre>
      {output !== undefined && (
        <div className="border-t border-line bg-white">
          <p className={`px-4 pt-3 text-xs font-semibold ${failed ? "text-bad" : "text-muted"}`}>{failed ? "Error" : "Output"}</p>
          <pre
            tabIndex={0}
            aria-label={failed ? "Pesan error" : "Output kode"}
            className={`overflow-x-auto px-4 pt-1.5 pb-4 font-mono ${failed ? "text-bad" : ""}`}
          >
            <samp>{output}</samp>
          </pre>
        </div>
      )}
    </figure>
  );
}
