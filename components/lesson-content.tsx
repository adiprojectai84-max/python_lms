import { Marked, type Token, type Tokens } from "marked";
import { CodeBlock } from "@/components/code-block";

// Isi materi berasal dari folder content/ milik situs ini, jadi HTML-nya aman ditampilkan langsung.
const markdown = new Marked({
  renderer: {
    link({ href, tokens }) {
      const extra = href.startsWith("/data/") ? " download" : href.startsWith("http") ? ' target="_blank" rel="noopener"' : "";
      return `<a href="${href}"${extra}>${this.parser.parseInline(tokens)}</a>`;
    },
  },
});

const isOutput = (token?: Token) => token?.type === "code" && token.lang === "output";

export function LessonContent({ tokens }: { tokens: Token[] }) {
  const blocks = tokens.filter((token) => token.type !== "space");
  return (
    <div className="prose">
      {blocks.map((token, index) => {
        if (isOutput(token)) return null; // sudah ditampilkan bersama kodenya
        if (token.type === "code") {
          const { lang = "", text } = token as Tokens.Code;
          const next = blocks[index + 1];
          return <CodeBlock key={index} code={text} output={isOutput(next) ? (next as Tokens.Code).text : undefined} failed={lang.includes("error")} />;
        }
        return (
          <div
            key={index}
            className={token.type === "table" ? "overflow-x-auto" : undefined}
            dangerouslySetInnerHTML={{ __html: markdown.parser([token]) }}
          />
        );
      })}
    </div>
  );
}
