"use client";

import { Progress } from "@/components/ui/progress";
import { CheckCircle2 } from "lucide-react";

interface LessonProgressProps {
  totalModules: number;
  completedCount: number;
}

export function LessonProgress({ totalModules, completedCount }: LessonProgressProps) {
  const percentage = Math.round((completedCount / totalModules) * 100);

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center text-sm font-medium">
        <div className="flex items-center gap-1.5 text-primary">
          <CheckCircle2 className="w-4 h-4" />
          <span>{completedCount} of {totalModules} modules completed</span>
        </div>
        <span className="text-muted-foreground">{percentage}%</span>
      </div>
      <Progress value={percentage} className="h-2 bg-secondary" />
    </div>
  );
}