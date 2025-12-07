import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Plus, 
  FolderOpen, 
  Trash2, 
  BookOpen,
  ChevronRight,
  X,
  Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { useFlashcards } from "@/lib/flashcard-context";
import { useAuth } from "@/lib/auth-context";

export function FlashcardTab() {
  const { user } = useAuth();
  const { 
    sets, 
    currentSet, 
    isLoading,
    createSet, 
    deleteSet,
    selectSet, 
    addCard, 
    deleteCard,
    getMaxCards 
  } = useFlashcards();
  
  const [newSetName, setNewSetName] = useState("");
  const [newQuestion, setNewQuestion] = useState("");
  const [newAnswer, setNewAnswer] = useState("");
  const [setError, setSetError] = useState("");
  const [cardError, setCardError] = useState("");
  const [isCreatingSet, setIsCreatingSet] = useState(false);
  const [isAddingCard, setIsAddingCard] = useState(false);
  const [deletingSetId, setDeletingSetId] = useState<string | null>(null);
  const [deletingCardId, setDeletingCardId] = useState<string | null>(null);

  const maxCards = getMaxCards(user?.isPro || false);

  const handleCreateSet = async () => {
    if (!newSetName.trim()) {
      setSetError("Please enter a set name");
      return;
    }
    
    setIsCreatingSet(true);
    const result = await createSet(newSetName.trim());
    setIsCreatingSet(false);
    
    if (result) {
      setNewSetName("");
      setSetError("");
      selectSet(result);
    } else {
      setSetError("Failed to create set");
    }
  };

  const handleDeleteSet = async (setId: string) => {
    setDeletingSetId(setId);
    await deleteSet(setId);
    setDeletingSetId(null);
  };

  const handleAddCard = async () => {
    if (!currentSet) return;
    
    if (!newQuestion.trim()) {
      setCardError("Please enter a question");
      return;
    }
    if (!newAnswer.trim()) {
      setCardError("Please enter an answer");
      return;
    }

    if (currentSet.cards.length >= maxCards) {
      setCardError(`Maximum ${maxCards} cards per set. Upgrade to PRO for more!`);
      return;
    }

    setIsAddingCard(true);
    const success = await addCard(currentSet.id, newQuestion.trim(), newAnswer.trim());
    setIsAddingCard(false);
    
    if (success) {
      setNewQuestion("");
      setNewAnswer("");
      setCardError("");
    } else {
      setCardError("Failed to add card");
    }
  };

  const handleDeleteCard = async (cardId: string) => {
    if (!currentSet) return;
    setDeletingCardId(cardId);
    await deleteCard(currentSet.id, cardId);
    setDeletingCardId(null);
  };

  const handleKeyPress = (e: React.KeyboardEvent, action: () => void) => {
    if (e.key === "Enter") {
      e.preventDefault();
      action();
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-full gap-6">
        <div className="flex w-80 flex-shrink-0 flex-col">
          <Skeleton className="mb-4 h-12 w-full" />
          <Skeleton className="mb-2 h-10 w-full" />
          <div className="space-y-2">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        </div>
        <div className="flex-1">
          <Skeleton className="h-full w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full gap-6">
      <div className="flex w-80 flex-shrink-0 flex-col">
        <div className="mb-4">
          <h2 className="font-serif text-lg font-semibold">Your Sets</h2>
          <p className="text-sm text-muted-foreground">Create and manage flashcard sets</p>
        </div>

        <div className="mb-4 flex gap-2">
          <Input
            placeholder="New set name..."
            value={newSetName}
            onChange={(e) => {
              setNewSetName(e.target.value);
              setSetError("");
            }}
            onKeyPress={(e) => handleKeyPress(e, handleCreateSet)}
            disabled={isCreatingSet}
            data-testid="input-set-name"
          />
          <Button 
            size="icon" 
            onClick={handleCreateSet}
            disabled={isCreatingSet}
            data-testid="button-create-set"
          >
            {isCreatingSet ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
          </Button>
        </div>
        {setError && (
          <p className="mb-2 text-sm text-destructive">{setError}</p>
        )}

        <ScrollArea className="flex-1">
          <div className="space-y-2 pr-4">
            <AnimatePresence>
              {sets.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-col items-center justify-center py-8 text-center"
                >
                  <FolderOpen className="mb-3 h-12 w-12 text-muted-foreground/50" />
                  <p className="text-sm text-muted-foreground">No flashcard sets yet</p>
                  <p className="text-xs text-muted-foreground">Create one to start learning!</p>
                </motion.div>
              ) : (
                sets.map((set) => (
                  <motion.div
                    key={set.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    layout
                  >
                    <Card 
                      className={`cursor-pointer transition-colors ${
                        currentSet?.id === set.id 
                          ? "border-primary bg-primary/5" 
                          : "hover-elevate"
                      }`}
                      onClick={() => selectSet(set)}
                      data-testid={`card-set-${set.id}`}
                    >
                      <CardContent className="flex items-center justify-between p-3">
                        <div className="flex items-center gap-3">
                          <BookOpen className="h-5 w-5 text-muted-foreground" />
                          <div>
                            <p className="font-medium" data-testid={`text-set-name-${set.id}`}>{set.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {set.cards.length} / {maxCards} cards
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            disabled={deletingSetId === set.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteSet(set.id);
                            }}
                            data-testid={`button-delete-set-${set.id}`}
                          >
                            {deletingSetId === set.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Trash2 className="h-4 w-4 text-muted-foreground" />
                            )}
                          </Button>
                          <ChevronRight className="h-4 w-4 text-muted-foreground" />
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </ScrollArea>
      </div>

      <div className="flex-1">
        {!currentSet ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <BookOpen className="mx-auto mb-4 h-16 w-16 text-muted-foreground/30" />
              <h3 className="font-serif text-xl font-semibold">Select a Set</h3>
              <p className="text-muted-foreground">
                Choose a flashcard set from the left to view and add cards
              </p>
            </motion.div>
          </div>
        ) : (
          <motion.div
            key={currentSet.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex h-full flex-col"
          >
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="font-serif text-xl font-semibold">{currentSet.name}</h2>
                <p className="text-sm text-muted-foreground">
                  {currentSet.cards.length} cards in this set
                </p>
              </div>
              <Badge variant="secondary">
                {currentSet.cards.length} / {maxCards}
              </Badge>
            </div>

            <Card className="mb-4">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Add New Card</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex gap-3">
                  <Input
                    placeholder="Question"
                    value={newQuestion}
                    onChange={(e) => {
                      setNewQuestion(e.target.value);
                      setCardError("");
                    }}
                    disabled={isAddingCard}
                    data-testid="input-question"
                  />
                  <Input
                    placeholder="Answer"
                    value={newAnswer}
                    onChange={(e) => {
                      setNewAnswer(e.target.value);
                      setCardError("");
                    }}
                    onKeyPress={(e) => handleKeyPress(e, handleAddCard)}
                    disabled={isAddingCard}
                    data-testid="input-answer"
                  />
                  <Button onClick={handleAddCard} disabled={isAddingCard} data-testid="button-add-card">
                    {isAddingCard ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Plus className="mr-2 h-4 w-4" />
                    )}
                    Add
                  </Button>
                </div>
                {cardError && (
                  <p className="text-sm text-destructive">{cardError}</p>
                )}
              </CardContent>
            </Card>

            <ScrollArea className="flex-1">
              <div className="space-y-2 pr-4">
                <AnimatePresence>
                  {currentSet.cards.length === 0 ? (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex flex-col items-center justify-center py-12 text-center"
                    >
                      <Plus className="mb-3 h-12 w-12 text-muted-foreground/30" />
                      <p className="text-muted-foreground">No cards yet</p>
                      <p className="text-sm text-muted-foreground">Add your first card above!</p>
                    </motion.div>
                  ) : (
                    currentSet.cards.map((card, index) => (
                      <motion.div
                        key={card.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ delay: index * 0.02 }}
                        layout
                      >
                        <Card className="overflow-visible" data-testid={`card-flashcard-${card.id}`}>
                          <CardContent className="flex items-center justify-between p-4">
                            <div className="flex-1 space-y-1">
                              <div className="flex items-center gap-2">
                                <Badge variant="outline" className="text-xs">Q</Badge>
                                <p className="font-medium" data-testid={`text-question-${card.id}`}>{card.question}</p>
                              </div>
                              <div className="flex items-center gap-2">
                                <Badge variant="outline" className="text-xs">A</Badge>
                                <p className="text-muted-foreground" data-testid={`text-answer-${card.id}`}>{card.answer}</p>
                              </div>
                            </div>
                            <Button
                              size="icon"
                              variant="ghost"
                              disabled={deletingCardId === card.id}
                              onClick={() => handleDeleteCard(card.id)}
                              data-testid={`button-delete-card-${card.id}`}
                            >
                              {deletingCardId === card.id ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <X className="h-4 w-4 text-muted-foreground" />
                              )}
                            </Button>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))
                  )}
                </AnimatePresence>
              </div>
            </ScrollArea>
          </motion.div>
        )}
      </div>
    </div>
  );
}
