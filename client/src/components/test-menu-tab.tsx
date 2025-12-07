import { motion } from "framer-motion";
import { 
  PlayCircle, 
  BookOpen, 
  Clock,
  AlertCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useFlashcards } from "@/lib/flashcard-context";
import { useAuth } from "@/lib/auth-context";

interface TestMenuTabProps {
  onStartTest: () => void;
}

export function TestMenuTab({ onStartTest }: TestMenuTabProps) {
  const { user } = useAuth();
  const { sets, startTest } = useFlashcards();

  const maxQuestionsPerDay = user?.isPro ? 200 : 30;
  const questionsToday = user?.questionsToday || 0;
  const questionsRemaining = Math.max(0, maxQuestionsPerDay - questionsToday);
  const progressPercentage = (questionsToday / maxQuestionsPerDay) * 100;
  const isNearLimit = questionsRemaining <= 5 && questionsRemaining > 0;
  const isAtLimit = questionsRemaining === 0;

  const handleStartTest = (set: typeof sets[0]) => {
    if (set.cards.length === 0) return;
    startTest(set);
    onStartTest();
  };

  return (
    <div className="flex h-full flex-col">
      <div className="mb-6">
        <h2 className="font-serif text-xl font-semibold">Test Your Knowledge</h2>
        <p className="text-muted-foreground">Choose a set to start testing</p>
      </div>

      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-muted-foreground" />
              <span className="font-medium">Daily Questions</span>
            </div>
            <span className="text-sm text-muted-foreground" data-testid="text-questions-remaining">
              {questionsRemaining} remaining today
            </span>
          </div>
          <Progress 
            value={progressPercentage} 
            className={`h-2 ${isNearLimit ? "bg-amber-100" : ""} ${isAtLimit ? "bg-destructive/20" : ""}`}
          />
          <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
            <span>{questionsToday} used</span>
            <span>{maxQuestionsPerDay} max {user?.isPro ? "(PRO)" : ""}</span>
          </div>
          {isNearLimit && !isAtLimit && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-3 flex items-center gap-2 rounded-lg bg-amber-500/10 p-2 text-sm text-amber-600 dark:text-amber-400"
            >
              <AlertCircle className="h-4 w-4" />
              Almost at your daily limit! {!user?.isPro && "Upgrade to PRO for more."}
            </motion.div>
          )}
          {isAtLimit && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-3 flex items-center gap-2 rounded-lg bg-destructive/10 p-2 text-sm text-destructive"
            >
              <AlertCircle className="h-4 w-4" />
              Daily limit reached! {!user?.isPro ? "Upgrade to PRO for 200 questions/day." : "Come back tomorrow!"}
            </motion.div>
          )}
        </CardContent>
      </Card>

      <ScrollArea className="flex-1">
        <div className="grid gap-4 pr-4 md:grid-cols-2 lg:grid-cols-3">
          {sets.length === 0 ? (
            <div className="col-span-full flex flex-col items-center justify-center py-12 text-center">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                <BookOpen className="mx-auto mb-4 h-16 w-16 text-muted-foreground/30" />
                <h3 className="font-serif text-lg font-semibold">No Sets Available</h3>
                <p className="text-muted-foreground">
                  Create some flashcard sets first to start testing!
                </p>
              </motion.div>
            </div>
          ) : (
            sets.map((set, index) => (
              <motion.div
                key={set.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="h-full overflow-visible hover-elevate" data-testid={`card-test-set-${set.id}`}>
                  <CardContent className="flex h-full flex-col p-4">
                    <div className="mb-4 flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                          <BookOpen className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium">{set.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {set.cards.length} cards
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="mt-auto">
                      {set.cards.length === 0 ? (
                        <Badge variant="secondary" className="w-full justify-center py-2">
                          No cards to test
                        </Badge>
                      ) : isAtLimit ? (
                        <Button 
                          variant="secondary" 
                          className="w-full" 
                          disabled
                        >
                          Limit Reached
                        </Button>
                      ) : (
                        <Button 
                          className="w-full gap-2" 
                          onClick={() => handleStartTest(set)}
                          data-testid={`button-start-test-${set.id}`}
                        >
                          <PlayCircle className="h-4 w-4" />
                          Start Test
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
