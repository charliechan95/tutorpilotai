
"use client";

import { useState } from "react";
import { GeneratePersonalizedLessonOutput } from "@/ai/flows/generate-personalized-lesson-flow";
import { LessonProgress } from "./LessonProgress";
import { AIAssistant } from "./AIAssistant";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  ChevronLeft, 
  ChevronRight, 
  BookOpen, 
  CheckCircle2, 
  RefreshCw,
  Home
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useUser, useFirestore } from "@/firebase";
import { doc, collection } from "firebase/firestore";
import { setDocumentNonBlocking } from "@/firebase/non-blocking-updates";

interface LessonViewerProps {
  lesson: GeneratePersonalizedLessonOutput & { sessionId?: string };
  onReset: () => void;
}

export function LessonViewer({ lesson, onReset }: LessonViewerProps) {
  const { user } = useUser();
  const db = useFirestore();
  const [activeIndex, setActiveIndex] = useState(0);
  const [completed, setCompleted] = useState<Set<number>>(new Set());

  const currentModule = lesson.modules[activeIndex];
  const isLast = activeIndex === lesson.modules.length - 1;
  const isFirst = activeIndex === 0;

  const toggleComplete = (index: number) => {
    setCompleted((prev) => {
      const next = new Set(prev);
      const isNowCompleted = !next.has(index);
      
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }

      // Save progress to Firestore
      if (user && db && lesson.sessionId) {
        const progressId = `module_${index}`;
        const progressRef = doc(db, "users", user.uid, "learningSessions", lesson.sessionId, "userModuleProgress", progressId);
        
        setDocumentNonBlocking(progressRef, {
          id: progressId,
          userId: user.uid,
          learningSessionId: lesson.sessionId,
          lessonModuleId: progressId, // Simplified for MVP
          isCompleted: isNowCompleted,
          completedAt: isNowCompleted ? new Date().toISOString() : null,
          startedAt: new Date().toISOString(),
        }, { merge: true });
      }

      return next;
    });
  };

  const handleNext = () => {
    if (!isLast) setActiveIndex(activeIndex + 1);
  };

  const handlePrev = () => {
    if (!isFirst) setActiveIndex(activeIndex - 1);
  };

  return (
    <div className="min-h-screen pb-20">
      <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4 overflow-hidden">
            <Button variant="ghost" size="icon" onClick={onReset} title="Home">
              <Home className="w-5 h-5" />
            </Button>
            <div className="border-l pl-4 truncate">
              <h2 className="text-lg font-bold truncate text-primary font-headline">{lesson.lessonPlanTitle}</h2>
            </div>
          </div>
          <div className="hidden md:block w-64">
            <LessonProgress 
              totalModules={lesson.modules.length} 
              completedCount={completed.size} 
            />
          </div>
          <Button variant="outline" size="sm" onClick={onReset} className="md:hidden">
            New Topic
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Navigation */}
          <aside className="lg:w-80 shrink-0">
            <Card className="sticky top-24 border-none shadow-sm bg-card/50">
              <CardContent className="p-4">
                <h3 className="text-sm font-semibold mb-4 text-muted-foreground uppercase tracking-wider">Course Modules</h3>
                <nav className="space-y-1">
                  {lesson.modules.map((mod, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveIndex(idx)}
                      className={cn(
                        "w-full text-left px-4 py-3 rounded-lg text-sm flex items-center justify-between transition-all group",
                        activeIndex === idx 
                          ? "bg-primary text-primary-foreground shadow-md" 
                          : "hover:bg-secondary text-foreground"
                      )}
                    >
                      <span className="flex items-center gap-3 truncate">
                        <span className={cn(
                          "w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0",
                          activeIndex === idx ? "bg-white/20" : "bg-muted"
                        )}>
                          {idx + 1}
                        </span>
                        <span className="truncate">{mod.title}</span>
                      </span>
                      {completed.has(idx) && (
                        <CheckCircle2 className={cn(
                          "w-4 h-4 shrink-0",
                          activeIndex === idx ? "text-white" : "text-accent"
                        )} />
                      )}
                    </button>
                  ))}
                </nav>
              </CardContent>
            </Card>
            <div className="mt-4 md:hidden">
               <LessonProgress 
                totalModules={lesson.modules.length} 
                completedCount={completed.size} 
              />
            </div>
          </aside>

          {/* Content Area */}
          <div className="flex-1 max-w-4xl space-y-6">
            <div className="space-y-2">
              <Badge variant="secondary" className="bg-accent/10 text-accent border-accent/20">
                Module {activeIndex + 1} of {lesson.modules.length}
              </Badge>
              <h1 className="text-3xl font-bold font-headline">{currentModule.title}</h1>
            </div>

            <Card className="border-none shadow-lg animate-in fade-in slide-in-from-right-4 duration-500">
              <CardContent className="p-8 md:p-12 prose prose-blue max-w-none">
                <div className="space-y-6 text-lg leading-relaxed text-foreground/90 whitespace-pre-wrap">
                  {currentModule.content}
                </div>
              </CardContent>
            </Card>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-6 border-t">
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  onClick={handlePrev} 
                  disabled={isFirst}
                  className="gap-2"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous
                </Button>
                <Button 
                  variant={isLast ? "secondary" : "default"}
                  onClick={handleNext} 
                  disabled={isLast}
                  className="gap-2"
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>

              <Button
                variant={completed.has(activeIndex) ? "outline" : "default"}
                onClick={() => toggleComplete(activeIndex)}
                className={cn(
                  "gap-2 min-w-[160px]",
                  !completed.has(activeIndex) && "bg-accent hover:bg-accent/90 text-white"
                )}
              >
                {completed.has(activeIndex) ? (
                  <>
                    <RefreshCw className="w-4 h-4" />
                    Redo Module
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    Complete Module
                  </>
                )}
              </Button>
            </div>
            
            {isLast && completed.has(activeIndex) && (
              <div className="text-center p-8 bg-primary/5 rounded-2xl border border-dashed border-primary/20 space-y-4 animate-in zoom-in-95 duration-700">
                <div className="inline-flex p-4 bg-primary/10 rounded-full mb-2">
                  <BookOpen className="w-10 h-10 text-primary" />
                </div>
                <h3 className="text-2xl font-bold">Congratulations!</h3>
                <p className="text-muted-foreground max-w-md mx-auto">
                  You've reached the end of this lesson plan. Your knowledge in {lesson.lessonPlanTitle} has grown today.
                </p>
                <Button onClick={onReset} variant="outline" className="mt-4">
                  Explore New Topic
                </Button>
              </div>
            )}
          </div>
        </div>
      </main>

      <AIAssistant currentContent={currentModule.content} />
    </div>
  );
}
