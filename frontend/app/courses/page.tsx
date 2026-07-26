"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { Plus, BookOpen, ArrowRight } from "lucide-react";
import { listCourses, subscribeCourses } from "@/lib/api";

const EMPTY: ReturnType<typeof listCourses> = [];

export default function CoursesPage() {
  const courses = useSyncExternalStore(subscribeCourses, listCourses, () => EMPTY);

  return (
    <div className="mx-auto w-full max-w-4xl flex-1 px-6 py-14">
      <div className="mb-10 flex items-center justify-between">
        <div>
          <p className="label text-gold-dim mb-2">gemma 4 course creator</p>
          <h1 className="font-serif text-3xl italic text-cream-0">Courses</h1>
        </div>
        <Link
          href="/courses/new"
          className="flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-sm font-medium text-ink hover:bg-cream-0 transition-colors"
        >
          <Plus className="h-4 w-4" /> New course
        </Link>
      </div>

      {courses.length === 0 && (
        <div className="rounded-2xl border border-cream-0/10 bg-ink-1 p-12 text-center">
          <BookOpen className="mx-auto mb-4 h-6 w-6 text-gold-dim" />
          <p className="text-cream-1">No courses yet — generate one with Gemma 4.</p>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {courses.map((c) => (
          <Link
            key={c.id}
            href={`/courses/${c.id}`}
            className="group flex flex-col rounded-2xl border border-cream-0/10 bg-ink-1 p-6 hover:border-gold/40 hover:bg-ink-2 transition-colors"
          >
            <span className="label text-gold-dim">
              {c.subject} · {c.grade_level}
            </span>
            <h3 className="mt-2 font-serif text-xl italic text-cream-0">{c.title}</h3>
            <p className="mt-2 flex-1 text-sm text-cream-2 leading-relaxed line-clamp-2">{c.description}</p>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-xs text-cream-2">
                {c.modules.length} modules · {c.modules.reduce((n, m) => n + m.lessons.length, 0)} lessons
              </span>
              <span className="inline-flex items-center gap-1.5 text-sm text-gold-dim group-hover:text-gold transition-colors">
                Open <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
