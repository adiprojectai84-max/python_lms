// Pewarnaan kode Python sederhana, cukup untuk contoh di materi.
const PARTS = [
  ["code-comment", /#.*/],
  ["code-string", /(?:\b[rbfRBF]{1,2})?(?:"""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')/],
  [
    "code-keyword",
    /\b(?:and|as|assert|break|class|continue|def|del|elif|else|except|False|finally|for|from|if|import|in|is|lambda|None|not|or|pass|raise|return|True|try|while|with|yield)\b/,
  ],
  ["code-number", /\b\d[\d_]*(?:\.\d+)?\b/],
  ["code-call", /\b[A-Za-z_]\w*(?=\()/],
] as const;

const PATTERN = new RegExp(PARTS.map(([, part]) => `(${part.source})`).join("|"), "g");

export function highlightPython(code: string) {
  const nodes: React.ReactNode[] = [];
  let end = 0;
  for (const match of code.matchAll(PATTERN)) {
    const kind = match.slice(1).findIndex((group) => group !== undefined);
    nodes.push(
      code.slice(end, match.index),
      <span key={match.index} className={PARTS[kind][0]}>
        {match[0]}
      </span>,
    );
    end = match.index + match[0].length;
  }
  nodes.push(code.slice(end));
  return nodes;
}
