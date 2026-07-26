"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";
import { generateCourse, saveCourse } from "@/lib/api";
import GeneratingIndicator from "@/components/GeneratingIndicator";

export default function NewCoursePage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [gradeLevel, setGradeLevel] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const result = await generateCourse({ title, subject, grade_level: gradeLevel });
      const course = {
        id: crypto.randomUUID(),
        title,
        subject,
        grade_level: gradeLevel,
        description: result.description,
        modules: result.modules,
        created_at: new Date().toISOString(),
      };
      saveCourse(course);
      router.push(`/courses/${course.id}`);
    } catch {
      setError("Gemma couldn't generate that course — please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-xl flex-1 px-6 py-14">
      <p className="label text-gold-dim mb-2">gemma 4 course creator</p>
      <h1 className="font-serif text-3xl italic text-cream-0 mb-2">Design a course</h1>
      <p className="text-sm text-cream-2 mb-8 leading-relaxed">
        Gemma 4 will structure a full multi-module course — schedule, objectives, video links, and per-module
        quizzes — from just a topic.
      </p>

      {loading ? (
        <GeneratingIndicator label="Designing your course..." />
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="label mb-2 block">Course title</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Intro to Tide Pool Ecosystems"
              className="w-full rounded-xl border border-cream-0/12 bg-ink-1 px-4 py-3 text-cream-0 placeholder:text-cream-2 focus:outline-none focus:border-gold/40"
            />
          </div>
          <div>
            <label className="label mb-2 block">Subject</label>
            <input
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Marine Biology"
              className="w-full rounded-xl border border-cream-0/12 bg-ink-1 px-4 py-3 text-cream-0 placeholder:text-cream-2 focus:outline-none focus:border-gold/40"
            />
          </div>
          <div>
            <label className="label mb-2 block">Grade level</label>
            <input
              required
              value={gradeLevel}
              onChange={(e) => setGradeLevel(e.target.value)}
              placeholder="9th grade"
              className="w-full rounded-xl border border-cream-0/12 bg-ink-1 px-4 py-3 text-cream-0 placeholder:text-cream-2 focus:outline-none focus:border-gold/40"
            />
          </div>

          {error && <p className="text-sm text-coral">{error}</p>}

          <button
            type="submit"
            className="mt-2 flex items-center justify-center gap-2 rounded-full bg-gold px-6 py-3 text-sm font-medium text-ink hover:bg-cream-0 transition-colors"
          >
            <Sparkles className="h-4 w-4" /> Generate course
          </button>
        </form>
      )}
    </div>
  );
}
