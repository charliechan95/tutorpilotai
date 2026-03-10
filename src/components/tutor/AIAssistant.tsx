
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageSquareText, Send, Sparkles, X } from "lucide-react";
import { clarifyLessonMaterial } from "@/ai/flows/clarify-lesson-material-flow";
import { useToast } from "@/hooks/use-toast";
import { useUser, useFirestore } from "@/firebase";
import { doc, collection } from "firebase/firestore";
import { setDocumentNonBlocking } from "@/firebase/non-blocking-updates";

interface AIAssistantProps {
  currentContent: string;
  sessionId?: string;
  moduleId?: string;
}

export function AIAssistant({ currentContent, sessionId, moduleId }: AIAssistantProps) {
  const { user } = useUser();
  const db = useFirestore();
  const [isOpen, setIsOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [conversation, setConversation] = useState<{ q: string; a: string }[]>([]);
  const { toast } = useToast();

  const handleAsk = async () => {
    if (!question.trim() || isLoading) return;

    const userText = question.trim();
    setIsLoading(true);
    try {
      const response = await clarifyLessonMaterial({
        lessonMaterial: currentContent,
        userQuestion: userText,
      });
      
      setConversation((prev) => [...prev, { q: userText, a: response.clarification }]);
      setQuestion("");

      // Persist conversation messages
      if (user && db && sessionId) {
        const msgCol = collection(db, "users", user.uid, "learningSessions", sessionId, "interactionMessages");
        
        // Save user message
        const userMsgRef = doc(msgCol);
        setDocumentNonBlocking(userMsgRef, {
          id: userMsgRef.id,
          learningSessionId: sessionId,
          lessonModuleId: moduleId || "",
          userId: user.uid,
          sender: "user",
          message: userText,
          timestamp: new Date().toISOString(),
        }, { merge: true });

        // Save AI message
        const aiMsgRef = doc(msgCol);
        setDocumentNonBlocking(aiMsgRef, {
          id: aiMsgRef.id,
          learningSessionId: sessionId,
          lessonModuleId: moduleId || "",
          userId: user.uid,
          sender: "ai",
          message: response.clarification,
          timestamp: new Date().toISOString(),
        }, { merge: true });
      }

    } catch (error) {
      toast({
        variant: "destructive",
        title: "Assistant Error",
        description: "Could not get a response from the AI assistant. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) {
    return (
      <Button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-2xl z-50 animate-bounce hover:animate-none"
        size="icon"
      >
        <MessageSquareText className="w-6 h-6" />
      </Button>
    );
  }

  return (
    <Card className="fixed bottom-6 right-6 w-[90vw] sm:w-[400px] h-[500px] flex flex-col shadow-2xl z-50 border-primary/20 overflow-hidden animate-in slide-in-from-bottom-5">
      <CardHeader className="bg-primary text-primary-foreground py-3 flex flex-row items-center justify-between space-y-0">
        <CardTitle className="text-base flex items-center gap-2">
          <Sparkles className="w-4 h-4" />
          AI Tutor Assistant
        </CardTitle>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-primary-foreground hover:bg-white/20"
          onClick={() => setIsOpen(false)}
        >
          <X className="w-4 h-4" />
        </Button>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col p-0 overflow-hidden">
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-muted/30">
          {conversation.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p className="text-sm">Confused about something? Ask me anything about the current module!</p>
            </div>
          ) : (
            conversation.map((msg, i) => (
              <div key={i} className="space-y-2">
                <div className="bg-primary/10 p-3 rounded-lg ml-8 text-sm text-foreground">
                  <p className="font-semibold text-xs mb-1 text-primary">You</p>
                  {msg.q}
                </div>
                <div className="bg-white p-3 rounded-lg mr-8 text-sm shadow-sm border border-border/50">
                  <p className="font-semibold text-xs mb-1 text-accent">Tutor</p>
                  {msg.a}
                </div>
              </div>
            ))
          )}
          {isLoading && (
            <div className="flex items-center gap-2 text-muted-foreground animate-pulse">
              <Sparkles className="w-4 h-4" />
              <span className="text-xs italic">Thinking...</span>
            </div>
          )}
        </div>
        <div className="p-3 border-t bg-white">
          <div className="flex gap-2">
            <Textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask a question..."
              className="min-h-[60px] resize-none"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleAsk();
                }
              }}
            />
            <Button 
              size="icon" 
              className="shrink-0 h-[60px]" 
              onClick={handleAsk}
              disabled={isLoading || !question.trim()}
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
