import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  CheckCircle, 
  XCircle, 
  ArrowRight, 
  Trophy,
  Coins,
  X,
  RotateCcw
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useFlashcards } from "@/lib/flashcard-context";
import { useAuth } from "@/lib/auth-context";

interface TestInterfaceProps {
  onClose: () => void;
}

export function TestInterface({ onClose }: TestInterfaceProps) {
  const { user } = useAuth();
  const { testSession, submitAnswer, nextQuestion, endTest, startTest, sets } = useFlashcards();
  
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<{
    shown: boolean;
    correct: boolean;
    correctAnswer: string;
    coinsEarned: number;
    limitReached: boolean;
  } | null>(null);

  useEffect(() => {
    setAnswer("");
    setFeedback(null);
  }, [testSession?.currentIndex]);

  if (!testSession) {
    return null;
  }

  const currentCard = testSession.cards[testSession.currentIndex];
  const progress = ((testSession.currentIndex + 1) / testSession.cards.length) * 100;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!answer.trim()) return;
    if (feedback?.shown) return;

    const result = submitAnswer(answer);

    setFeedback({
      shown: true,
      ...result,
    });
  };

  const handleNext = () => {
    nextQuestion();
  };

  const handleEndTest = () => {
    endTest();
    onClose();
  };

  const handleRestartTest = () => {
    const currentSetData = sets.find(s => s.id === testSession.setId);
    if (currentSetData) {
      startTest(currentSetData);
    }
  };

  if (testSession.completed) {
    const accuracy = testSession.cards.length > 0 
      ? Math.round((testSession.correctCount / testSession.cards.length) * 100)
      : 0;

    return (
      <div className="flex h-full items-center justify-center p-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md text-center"
        >
          <Card>
            <CardContent className="p-8">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring" }}
                className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10"
              >
                <Trophy className="h-10 w-10 text-primary" />
              </motion.div>

              <h2 className="mb-2 font-serif text-2xl font-bold">Test Complete!</h2>
              <p className="mb-6 text-muted-foreground">{testSession.setName}</p>

              <div className="mb-6 grid grid-cols-2 gap-4">
                <div className="rounded-lg bg-muted p-4">
                  <p className="text-3xl font-bold text-foreground" data-testid="text-correct-count">{testSession.correctCount}</p>
                  <p className="text-sm text-muted-foreground">Correct</p>
                </div>
                <div className="rounded-lg bg-muted p-4">
                  <p className="text-3xl font-bold text-foreground" data-testid="text-accuracy">{accuracy}%</p>
                  <p className="text-sm text-muted-foreground">Accuracy</p>
                </div>
              </div>

              <div className="mb-6 flex items-center justify-center gap-2 rounded-lg bg-amber-500/10 p-3">
                <Coins className="h-5 w-5 text-amber-500" />
                <span className="font-semibold">
                  {testSession.correctCount * 5} coins earned!
                </span>
              </div>

              <div className="flex gap-3">
                <Button 
                  variant="outline" 
                  className="flex-1 gap-2"
                  onClick={handleRestartTest}
                  data-testid="button-restart-test"
                >
                  <RotateCcw className="h-4 w-4" />
                  Try Again
                </Button>
                <Button 
                  className="flex-1"
                  onClick={handleEndTest}
                  data-testid="button-finish-test"
                >
                  Finish
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="sticky top-0 z-50 bg-background pb-4">
        <div className="mb-2 flex items-center justify-between">
          <div>
            <h2 className="font-serif text-lg font-semibold">{testSession.setName}</h2>
            <p className="text-sm text-muted-foreground">
              Question {testSession.currentIndex + 1} of {testSession.cards.length}
            </p>
          </div>
          <Button 
            size="icon" 
            variant="ghost"
            onClick={handleEndTest}
            data-testid="button-close-test"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      <div className="flex flex-1 items-center justify-center p-4">
        <div className="w-full max-w-2xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={testSession.currentIndex}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <Card className="mb-6">
                <CardContent className="p-8 text-center">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Question
                  </p>
                  <p className="mt-4 font-serif text-2xl font-semibold" data-testid="text-current-question">
                    {currentCard.question}
                  </p>
                </CardContent>
              </Card>

              <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                  placeholder="Type your answer..."
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  disabled={feedback?.shown}
                  className="text-center text-lg"
                  autoFocus
                  data-testid="input-test-answer"
                />

                <AnimatePresence>
                  {feedback?.shown && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                    >
                      {feedback.limitReached ? (
                        <Card className="border-destructive bg-destructive/10">
                          <CardContent className="flex items-center gap-3 p-4">
                            <XCircle className="h-6 w-6 flex-shrink-0 text-destructive" />
                            <div>
                              <p className="font-medium text-destructive">Daily Limit Reached</p>
                              <p className="text-sm text-muted-foreground">
                                {user?.isPro 
                                  ? "Come back tomorrow to continue!" 
                                  : "Upgrade to PRO for 200 questions per day!"}
                              </p>
                            </div>
                          </CardContent>
                        </Card>
                      ) : feedback.correct ? (
                        <Card className="border-green-500 bg-green-500/10">
                          <CardContent className="flex items-center gap-3 p-4">
                            <CheckCircle className="h-6 w-6 flex-shrink-0 text-green-500" />
                            <div className="flex-1">
                              <p className="font-medium text-green-600 dark:text-green-400">Correct!</p>
                              <p className="text-sm text-muted-foreground">Great job!</p>
                            </div>
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: [1, 1.2, 1] }}
                              transition={{ duration: 0.3 }}
                              className="flex items-center gap-1 rounded-full bg-amber-500/20 px-3 py-1"
                            >
                              <Coins className="h-4 w-4 text-amber-500" />
                              <span className="font-semibold text-amber-600 dark:text-amber-400">+5</span>
                            </motion.div>
                          </CardContent>
                        </Card>
                      ) : (
                        <Card className="border-destructive bg-destructive/10">
                          <CardContent className="flex items-center gap-3 p-4">
                            <XCircle className="h-6 w-6 flex-shrink-0 text-destructive" />
                            <div>
                              <p className="font-medium text-destructive">Not quite!</p>
                              <p className="text-sm text-muted-foreground">
                                The correct answer is: <span className="font-semibold">{feedback.correctAnswer}</span>
                              </p>
                            </div>
                          </CardContent>
                        </Card>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>

                {!feedback?.shown ? (
                  <Button 
                    type="submit" 
                    className="w-full"
                    disabled={!answer.trim()}
                    data-testid="button-submit-answer"
                  >
                    Submit Answer
                  </Button>
                ) : !feedback.limitReached ? (
                  <Button 
                    type="button"
                    className="w-full gap-2"
                    onClick={handleNext}
                    data-testid="button-next-question"
                  >
                    {testSession.currentIndex < testSession.cards.length - 1 ? (
                      <>
                        Next Question
                        <ArrowRight className="h-4 w-4" />
                      </>
                    ) : (
                      "See Results"
                    )}
                  </Button>
                ) : (
                  <Button 
                    type="button"
                    variant="outline"
                    className="w-full"
                    onClick={handleEndTest}
                    data-testid="button-end-test-limit"
                  >
                    End Test
                  </Button>
                )}
              </form>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
