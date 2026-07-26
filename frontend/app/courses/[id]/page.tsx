"use client";

import { useSyncExternalStore } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { getCourse, subscribeCourses } from "@/lib/api";

export default function CoursePage() {
  const { id } = useParams<{ id: string }>();
  const record = useSyncExternalStore(
    subscribeCourses,
    () => getCourse(id),
    () => undefined
  );

  if (!record) {
    return (
      <div className="mx-auto w-full max-w-3xl flex-1 px-6 py-14">
        <p className="text-sm text-cream-2">Course not found in this browser.</p>
      </div>
    );
  }

  const { course, lessons } = record;

  return (
    <div className="mx-auto w-full max-w-3xl flex-1 px-6 py-14">
      <Link href="/courses" className="mb-8 inline-flex items-center gap-1.5 text-sm text-cream-2 hover:text-gold">
        <ArrowLeft className="h-3.5 w-3.5" /> All courses
      </Link>

      <p className="label text-gold-dim mb-2">
        {course.subject} · {course.grade_level}
      </p>
      <h1 className="font-serif text-4xl italic text-cream-0 mb-4">{course.title}</h1>
      <p className="text-cream-1 leading-relaxed mb-12">{course.description}</p>

      <div className="flex flex-col gap-4">
        {lessons.map((lesson, i) => (
          <div key={i} className="rounded-2xl border border-cream-0/10 bg-ink-1 p-6">
            <div className="mb-3 flex items-baseline gap-3">
              <span className="font-mono text-xs text-gold-dim">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="font-serif text-xl italic text-cream-0">{lesson.title}</h3>
            </div>
            {lesson.objective && <p className="mb-4 text-xs text-cream-2 italic">{lesson.objective}</p>}
            <div className="prose-tutor text-sm">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{lesson.content}</ReactMarkdown>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
