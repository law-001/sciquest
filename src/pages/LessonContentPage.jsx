import React from "react";
import { LessonTemplate } from "../components/LessonTemplate";
import { useLessonsData } from "../context/LessonsDataContext";

export function LessonContentPage({
  weekId,
  activeLessonId,
  completedLessons = [],
  lessonsPassed = [],
  reachedLessons = [],
  onBack,
  onGoToQuiz,
  onLessonComplete,
  onInteractionComplete,
  isInteractiveRequired = false,
  isInteractiveDone = false,
  onLessonSelect,
  lessonsOpen = false,
  quizLocked = false,
  personalQuizGrant = null,
  quizWindow = null,
  quizWindowState = "none",
  isAuthReady = true,
}) {
  const { weeks } = useLessonsData();
  const week =
    weeks.find((w) => w.id === weekId) ??
    weeks.find((w) => w.lessons.some((l) => l.id === activeLessonId));

  const lesson = week?.lessons.find((l) => l.id === activeLessonId);

  return (
    <LessonTemplate
      lesson={lesson}
      weekLessons={week?.lessons ?? []}
      activeLessonId={activeLessonId}
      completedLessons={completedLessons}
      lessonsPassed={lessonsPassed}
      reachedLessons={reachedLessons}
      onBack={onBack}
      onComplete={onGoToQuiz}
      onLessonComplete={onLessonComplete}
      onInteractionComplete={onInteractionComplete}
      isInteractiveRequired={isInteractiveRequired}
      isInteractiveDone={isInteractiveDone}
      onLessonSelect={onLessonSelect}
      lessonsOpen={lessonsOpen}
      quizLocked={quizLocked}
      personalQuizGrant={personalQuizGrant}
      quizWindow={quizWindow}
      quizWindowState={quizWindowState}
      isAuthReady={isAuthReady}
    />
  );
}
