"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { GraduationCap, Sparkles, ArrowRight } from "lucide-react";

interface SubjectInputProps {
  onGenerate: (subject: string) => void;
  isLoading: boolean;
}

export function SubjectInput({ onGenerate, isLoading }: SubjectInputProps) {
  const [subject, setSubject] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (subject.trim()) {
      onGenerate(subject.trim());
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-12 md:py-24">
      <div className="text-center mb-8 space-y-4">
        <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-full mb-4">
          <GraduationCap className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground font-headline">
          TutorPilot AI
        </h1>
        <p className="text-lg text-muted-foreground max-w-lg mx-auto">
          What would you like to master today? Enter any topic and our AI will craft a personalized journey just for you.
        </p>
      </div>

      <Card className="border-none shadow-xl bg-card/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-xl flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-accent" />
            Create Your Lesson Plan
          </CardTitle>
          <CardDescription>
            Type a subject like "Quantum Physics", "Renaissance Art", or "Python Programming".
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
            <Input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Enter a subject..."
              className="flex-1 h-12 text-lg"
              disabled={isLoading}
              required
            />
            <Button 
              type="submit" 
              size="lg" 
              className="h-12 px-8 font-semibold transition-all hover:scale-105"
              disabled={isLoading || !subject.trim()}
            >
              {isLoading ? "Preparing..." : "Launch Tutor"}
              {!isLoading && <ArrowRight className="ml-2 w-4 h-4" />}
            </Button>
          </form>
          <div className="mt-6 flex flex-wrap gap-2 justify-center">
            {["Sustainable Energy", "Game Theory", "Baking Bread", "Microeconomics"].map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => setSubject(suggestion)}
                className="text-xs px-3 py-1.5 rounded-full bg-secondary text-secondary-foreground hover:bg-primary/20 transition-colors"
                disabled={isLoading}
              >
                {suggestion}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}