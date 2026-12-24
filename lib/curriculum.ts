import "server-only";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { marked, type Token, type Tokens } from "marked";

// Membaca materi dari content/*.md. Bentuk berkasnya dijelaskan di README.md.

export const LEVELS = [
  { number: 1, title: "Fundamental Python", summary: "Dasar bahasa Python, lalu mengolah data dengan NumPy dan Pandas." },
  { number: 2, title: "Advanced Analytics", summary: "Membersihkan, menjelajahi, dan memvisualkan data, lalu menguji kesimpulannya." },
  { number: 3, title: "Machine Learning", summary: "Menyiapkan data, melatih model dengan Scikit-learn, dan menilai hasilnya." },
];

export type Lesson = { id: string; slug: string; title: string; minutes: number; tokens: Token[] };
export type Question = { text: string; options: string[]; answer: number; explanation: string };
export type Module = {
  slug: string;
  number: number;
  level: number;
  title: string;
  summary: string;
  minutes: number;
  lessons: Lesson[];
  practice: { task: Token[]; solution: Token[] };
  questions: Question[];
};

const CONTENT = path.join(process.cwd(), "content");
const inline = (text: string) => marked.parseInline(text, { async: false });

function parseQuestions(tokens: Token[]): Question[] {
  const questions: Question[] = [];
  for (const token of tokens) {
    if (token.type === "heading") {
      questions.push({ text: inline(token.text), options: [], answer: -1, explanation: "" });
      continue;
    }
    const question = questions.at(-1);
    if (!question) continue;
    if (token.type === "list") {
      const items = (token as Tokens.List).items;
      question.options = items.map((item) => inline(item.text.replace(/^\[[ x]\]\s*/, "")));
      question.answer = items.findIndex((item) => item.checked);
    } else if (token.type === "blockquote") {
      question.explanation = inline(token.text.trim());
    }
  }
  return questions;
}

function parseModule(file: string): Module {
  const [, number, slug] = file.match(/^(\d+)-(.+)\.md$/)!;
  const [, head, body] = readFileSync(path.join(CONTENT, file), "utf8").match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)!;
  const meta = Object.fromEntries(head.split("\n").map((line) => line.split(/:\s*(.*)/).slice(0, 2)));

  // Setiap judul tingkat satu memulai bagian baru: materi, Latihan, atau Kuis.
  const sections: { title: string; tokens: Token[] }[] = [];
  for (const token of marked.lexer(body)) {
    if (token.type === "heading" && token.depth === 1) sections.push({ title: token.text, tokens: [] });
    else sections.at(-1)?.tokens.push(token);
  }

  const lessons: Lesson[] = [];
  let practice: Module["practice"] = { task: [], solution: [] };
  let questions: Question[] = [];
  for (const { title, tokens } of sections) {
    const lesson = title.match(/^(.*?)\s*\{#(\S+) (\d+)\}$/);
    if (lesson) {
      lessons.push({ id: `${slug}/${lesson[2]}`, slug: lesson[2], title: lesson[1], minutes: Number(lesson[3]), tokens });
    } else if (title === "Latihan") {
      const split = tokens.findIndex((token) => token.type === "heading" && token.text === "Solusi");
      practice = { task: tokens.slice(0, split), solution: tokens.slice(split + 1) };
    } else if (title === "Kuis") {
      questions = parseQuestions(tokens);
    } else {
      throw new Error(`Judul "${title}" di ${file} tidak dikenal. Materi butuh {#alamat menit}.`);
    }
  }

  return {
    slug,
    number: Number(number),
    level: Number(meta.level),
    title: meta.title,
    summary: meta.summary,
    minutes: lessons.reduce((sum, lesson) => sum + lesson.minutes, 0),
    lessons,
    practice,
    questions,
  };
}

let cached: Module[] | undefined;

export function getModules(): Module[] {
  if (cached && process.env.NODE_ENV === "production") return cached;
  cached = readdirSync(CONTENT).filter((file) => file.endsWith(".md")).sort().map(parseModule);
  return cached;
}

export const getModule = (slug: string) => getModules().find((item) => item.slug === slug);
export const lessonHref = (lessonId: string) => `/kurikulum/${lessonId}`;
