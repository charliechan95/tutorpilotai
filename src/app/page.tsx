
"use client";

import { useState, useEffect } from "react";
import { generatePersonalizedLesson, GeneratePersonalizedLessonOutput } from "@/ai/flows/generate-personalized-lesson-flow";
import { SubjectInput } from "@/components/tutor/SubjectInput";
import { LessonViewer } from "@/components/tutor/LessonViewer";
import { UpgradeCard } from "@/components/tutor/UpgradeCard";
import { useToast } from "@/hooks/use-toast";
import { Loader2, GraduationCap, History, Clock, ChevronRight, BookOpen } from "lucide-react";
import { useUser, useAuth, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { initiateAnonymousSignIn } from "@/firebase/non-blocking-login";
import { collection, doc, query, orderBy, limit, getDocs, getDoc } from "firebase/firestore";
import { setDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function Home() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const db = useFirestore();
  const [lesson, setLesson] = useState<(GeneratePersonalizedLessonOutput & { sessionId: string }) | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);
  const { toast } = useToast();

  // Memoize sessions query
  const sessionsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(
      collection(db, "users", user.uid, "learningSessions"),
      orderBy("createdAt", "desc"),
      limit(5)
    );
  }, [db, user?.uid]);

  const { data: recentSessions } = useCollection(sessionsQuery);

  useEffect(() => {
    if (!isUserLoading && !user && auth) {
      initiateAnonymousSignIn(auth);
    }
  }, [user, isUserLoading, auth]);

  const handleGenerate = async (subject: string) => {
    if (!user || !db) return;
    
    setIsLoading(true);
    try {
      const result = await generatePersonalizedLesson({ subject });
      
      const sessionRef = doc(collection(db, "users", user.uid, "learningSessions"));
      const sessionId = sessionRef.id;
      const now = new Date().toISOString();
      
      setDocumentNonBlocking(sessionRef, {
        id: sessionId,
        userId: user.uid,
        subject,
        status: 'in_progress',
        createdAt: now,
        updatedAt: now,
      }, { merge: true });

      const planRef = doc(collection(db, "users", user.uid, "learningSessions", sessionId, "lessonPlans"));
      const planId = planRef.id;
      
      const moduleIds: string[] = [];
      result.modules.forEach((mod, idx) => {
        const modRef = doc(collection(db, "users", user.uid, "learningSessions", sessionId, "lessonPlans", planId, "lessonModules"));
        moduleIds.push(modRef.id);
        
        setDocumentNonBlocking(modRef, {
          id: modRef.id,
          lessonPlanId: planId,
          learningSessionId: sessionId,
          userId: user.uid,
          title: mod.title,
          content: mod.content,
          order: idx,
          createdAt: now,
          updatedAt: now,
        }, { merge: true });
      });

      setDocumentNonBlocking(planRef, {
        id: planId,
        learningSessionId: sessionId,
        userId: user.uid,
        title: result.lessonPlanTitle,
        description: `Curriculum for ${subject}`,
        moduleIds,
        createdAt: now,
        updatedAt: now,
      }, { merge: true });

      setLesson({ ...result, sessionId });
      
      toast({
        title: "Lesson Plan Ready",
        description: `We've prepared and saved your custom curriculum for: ${subject}`,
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

  const loadSession = async (sessionId: string) => {
    if (!user || !db) return;
    setIsHistoryLoading(true);
    try {
      // 1. Fetch Plan
      const plansCol = collection(db, "users", user.uid, "learningSessions", sessionId, "lessonPlans");
      const planSnap = await getDocs(plansCol);
      if (planSnap.empty) throw new Error("No plan found");
      
      const planDoc = planSnap.docs[0];
      const planData = planDoc.data();

      // 2. Fetch Modules
      const modulesCol = collection(db, "users", user.uid, "learningSessions", sessionId, "lessonPlans", planDoc.id, "lessonModules");
      const modulesSnap = await getDocs(query(modulesCol, orderBy("order", "asc")));
      
      const modules = modulesSnap.docs.map(d => ({
        title: d.data().title,
        content: d.data().content
      }));

      setLesson({
        lessonPlanTitle: planData.title,
        modules,
        sessionId
      });

      toast({
        title: "Resuming Path",
        description: `Back to learning: ${planData.title}`,
      });
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Load Failed",
        description: "We couldn't retrieve this lesson plan.",
      });
    } finally {
      setIsHistoryLoading(false);
    }
  };

  const handleReset = () => {
    setLesson(null);
  };

  if (isUserLoading || isHistoryLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-sm font-medium animate-pulse">Syncing with cloud...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {!lesson ? (
        <div className="flex-1 flex flex-col p-4">
          {isLoading ? (
            <div className="flex-1 flex flex-col items-center justify-center space-y-8 animate-in fade-in duration-500">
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
            <div className="w-full max-w-4xl mx-auto space-y-12 py-8">
              <div className="space-y-8">
                <SubjectInput onGenerate={handleGenerate} isLoading={isLoading} />
                <UpgradeCard />
              </div>

              {recentSessions && recentSessions.length > 0 && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-200">
                  <div className="flex items-center gap-2 border-b pb-2">
                    <History className="w-5 h-5 text-muted-foreground" />
                    <h3 className="text-xl font-bold font-headline">Recent Journeys</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {recentSessions.map((session) => (
                      <Card 
                        key={session.id} 
                        className="group hover:border-primary/50 transition-all cursor-pointer shadow-sm hover:shadow-md bg-card/50"
                        onClick={() => loadSession(session.id)}
                      >
                        <CardContent className="p-5 flex items-center justify-between">
                          <div className="flex items-start gap-4 overflow-hidden">
                            <div className="p-2 bg-secondary rounded-lg shrink-0">
                              <BookOpen className="w-5 h-5 text-primary" />
                            </div>
                            <div className="overflow-hidden">
                              <h4 className="font-bold truncate text-foreground group-hover:text-primary transition-colors">
                                {session.subject}
                              </h4>
                              <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-1">
                                <Clock className="w-3 h-3" />
                                <span>{new Date(session.createdAt).toLocaleDateString()}</span>
                              </div>
                            </div>
                          </div>
                          <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-all group-hover:translate-x-1" />
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}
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
