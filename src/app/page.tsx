
"use client";

import { useState } from "react";
import { generatePersonalizedLesson, GeneratePersonalizedLessonOutput } from "@/ai/flows/generate-personalized-lesson-flow";
import { SubjectInput } from "@/components/tutor/SubjectInput";
import { LessonViewer } from "@/components/tutor/LessonViewer";
import { UpgradeCard } from "@/components/tutor/UpgradeCard";
import { useToast } from "@/hooks/use-toast";
import { Loader2, GraduationCap } from "lucide-react";

export default function Home() {
  const [lesson, setLesson] = useState<GeneratePersonalizedLessonOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleGenerate = async (subject: string) => {
    setIsLoading(true);
    try {
      const result = await generatePersonalizedLesson({ subject });
      setLesson(result);
      toast({
        title: "Lesson Plan Ready",
        description: `We've prepared a custom curriculum for: ${subject}`,
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Generation Failed",
        description: "Something went wrong while creating your lesson plan. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setLesson(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {!lesson ? (
        <div className="flex-1 flex flex-col items-center justify-center p-4">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center space-y-8 animate-in fade-in duration-500">
              <div className="relative">
                <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full scale-150 animate-pulse" />
                <div className="relative p-6 bg-white rounded-full shadow-2xl">
                  <Loader2 className="w-16 h-16 text-primary animate-spin" />
                </div>
              </div>
              <div className="text-center space-y-3 px-4">
                <h2 className="text-2xl font-bold font-headline">Crafting your knowledge path...</h2>
                <p className="text-muted-foreground max-w-sm">
                  Our AI is researching your topic and structuring the best possible learning journey.
                </p>
              </div>
            </div>
          ) : (
            <div className="w-full max-w-2xl space-y-8">
              <SubjectInput onGenerate={handleGenerate} isLoading={isLoading} />
              <UpgradeCard />
            </div>
          )}
          
          <footer className="w-full py-8 border-t bg-card/30 mt-auto">
            <div className="container mx-auto px-4 text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <GraduationCap className="w-5 h-5 text-primary" />
                <span className="font-bold text-lg font-headline">TutorPilot AI</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Your intelligence, amplified by AI. Built for lifelong learners.
              </p>
            </div>
          </footer>
        </div>
      ) : (
        <LessonViewer lesson={lesson} onReset={handleReset} />
      )}
    </div>
  );
}
