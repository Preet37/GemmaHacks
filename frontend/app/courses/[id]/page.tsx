"use client";

import { useState, useSyncExternalStore } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Video, ListChecks } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { getCourse, subscribeCourses, generateQuiz, type QuizQuestion } from "@/lib/api";
import { youtubeSearchUrl } from "@/lib/links";
import Modal from "@/components/Modal";
import QuizPanel from "@/components/QuizPanel";
import GeneratingIndicator from "@/components/GeneratingIndicator";

export default function CoursePage() {
  const { id } = useParams<{ id: string }>();
  const course = useSyncExternalStore(
    subscribeCourses,
    () => getCourse(id),
    () => undefined
  );

  const [quizModule, setQuizModule] = useState<string | null>(null);
  const [quizLoading, setQuizLoading] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[] | null>(null);
  const [quizError, setQuizError] = useState(false);

  const openModuleQuiz = async (moduleTitle: string, quizTopic: string) => {
    setQuizModule(moduleTitle);
    setQuizLoading(true);
    setQuizQuestions(null);
    setQuizError(false);

    try {
      const { questions } = await generateQuiz(quizTopic, "", 5);
      setQuizQuestions(questions);
    } catch {
      setQuizError(true);
    } finally {
      setQuizLoading(false);
    }
  };

  if (!course) {
    return (
      <div className="mx-auto w-full max-w-3xl flex-1 px-6 py-14">
        <p className="text-sm text-cream-2">Course not found in this browser.</p>
      </div>
    );
  }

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

      <div className="flex flex-col gap-8">
        {course.modules.map((mod, mi) => (
          <div key={mi} className="rounded-2xl border border-cream-0/10 bg-ink-1 overflow-hidden">
            <div className="border-b border-cream-0/10 bg-ink-2 px-6 py-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <span className="label text-gold-dim">{mod.schedule}</span>
                  <h2 className="mt-1 font-serif text-2xl italic text-cream-0">{mod.title}</h2>
                  <p className="mt-1 text-sm text-cream-2">{mod.summary}</p>
                </div>
                <button
                  onClick={() => openModuleQuiz(mod.title, mod.quiz_topic)}
                  className="flex shrink-0 items-center gap-1.5 rounded-full border border-tide/30 bg-tide/5 px-3.5 py-2 text-xs text-tide hover:bg-tide/15 hover:border-tide/50 transition-colors"
                >
                  <ListChecks className="h-3.5 w-3.5" /> Take quiz
                </button>
              </div>
            </div>

            <div className="divide-y divide-cream-0/10">
              {mod.lessons.map((lesson, li) => (
                <div key={li} className="p-6">
                  <div className="mb-2 flex items-center gap-3">
                    <span className="font-mono text-xs text-gold-dim">{lesson.schedule}</span>
                    <h3 className="font-serif text-lg italic text-cream-0">{lesson.title}</h3>
                  </div>
                  {lesson.objective && <p className="mb-3 text-xs text-cream-2 italic">{lesson.objective}</p>}
                  <div className="prose-tutor text-sm mb-4">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{lesson.content}</ReactMarkdown>
                  </div>
                  <a
                    href={youtubeSearchUrl(lesson.youtube_query)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-coral/30 bg-coral/5 px-3 py-1.5 text-xs text-coral hover:bg-coral/15 hover:border-coral/50 transition-colors"
                  >
                    <Video className="h-3.5 w-3.5" /> Watch: {lesson.youtube_query}
                  </a>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {quizModule && (
        <Modal title={`Quiz — ${quizModule}`} onClose={() => setQuizModule(null)}>
          {quizLoading ? (
            <GeneratingIndicator label="Gemma 4 is writing this quiz now." />
          ) : quizQuestions ? (
            <QuizPanel questions={quizQuestions} />
          ) : quizError ? (
            <p className="text-sm text-coral py-8 text-center">Something went wrong generating this quiz.</p>
          ) : null}
        </Modal>
      )}
    </div>
  );
}
