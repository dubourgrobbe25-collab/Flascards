import { createContext, useContext, useState, useCallback, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { FlashcardSetWithCards, Flashcard, TestSession } from "@shared/schema";
import { apiRequest } from "./queryClient";
import { useAuth } from "./auth-context";

interface FlashcardContextType {
  sets: FlashcardSetWithCards[];
  currentSet: FlashcardSetWithCards | null;
  testSession: TestSession | null;
  isLoading: boolean;
  createSet: (name: string) => Promise<FlashcardSetWithCards | null>;
  deleteSet: (setId: string) => Promise<void>;
  selectSet: (set: FlashcardSetWithCards | null) => void;
  addCard: (setId: string, question: string, answer: string) => Promise<boolean>;
  deleteCard: (setId: string, cardId: string) => Promise<void>;
  startTest: (set: FlashcardSetWithCards) => void;
  submitAnswer: (answer: string) => { 
    correct: boolean; 
    correctAnswer: string;
    coinsEarned: number;
    limitReached: boolean;
  };
  nextQuestion: () => void;
  endTest: () => void;
  getMaxCards: (isPro: boolean) => number;
  refetchSets: () => void;
}

const FlashcardContext = createContext<FlashcardContextType | undefined>(undefined);

export function FlashcardProvider({ children }: { children: React.ReactNode }) {
  const { user, recordAnswer } = useAuth();
  const queryClient = useQueryClient();
  const [currentSet, setCurrentSet] = useState<FlashcardSetWithCards | null>(null);
  const [testSession, setTestSession] = useState<TestSession | null>(null);

  const { data: sets = [], isLoading, refetch } = useQuery<FlashcardSetWithCards[]>({
    queryKey: ["/api/users", user?.id, "sets"],
    enabled: !!user?.id,
  });

  useEffect(() => {
    if (currentSet && sets.length > 0) {
      const updatedSet = sets.find(s => s.id === currentSet.id);
      if (updatedSet) {
        setCurrentSet(updatedSet);
      }
    }
  }, [sets, currentSet?.id]);

  const getMaxCards = useCallback((isPro: boolean): number => {
    return isPro ? 9999 : 40;
  }, []);

  const createSet = useCallback(async (name: string): Promise<FlashcardSetWithCards | null> => {
    if (!user) return null;
    
    try {
      const response = await apiRequest("POST", `/api/users/${user.id}/sets`, { name });
      const newSet = await response.json() as FlashcardSetWithCards;
      queryClient.invalidateQueries({ queryKey: ["/api/users", user.id, "sets"] });
      return newSet;
    } catch (error) {
      console.error("Failed to create set:", error);
      return null;
    }
  }, [user, queryClient]);

  const deleteSet = useCallback(async (setId: string): Promise<void> => {
    if (!user) return;
    
    try {
      await apiRequest("DELETE", `/api/sets/${setId}`);
      queryClient.invalidateQueries({ queryKey: ["/api/users", user.id, "sets"] });
      if (currentSet?.id === setId) {
        setCurrentSet(null);
      }
    } catch (error) {
      console.error("Failed to delete set:", error);
    }
  }, [user, queryClient, currentSet]);

  const selectSet = useCallback((set: FlashcardSetWithCards | null) => {
    setCurrentSet(set);
  }, []);

  const addCard = useCallback(async (setId: string, question: string, answer: string): Promise<boolean> => {
    if (!user) return false;
    
    try {
      await apiRequest("POST", `/api/sets/${setId}/cards`, { question, answer });
      queryClient.invalidateQueries({ queryKey: ["/api/users", user.id, "sets"] });
      return true;
    } catch (error) {
      console.error("Failed to add card:", error);
      return false;
    }
  }, [user, queryClient]);

  const deleteCard = useCallback(async (setId: string, cardId: string): Promise<void> => {
    if (!user) return;
    
    try {
      await apiRequest("DELETE", `/api/cards/${cardId}`);
      queryClient.invalidateQueries({ queryKey: ["/api/users", user.id, "sets"] });
    } catch (error) {
      console.error("Failed to delete card:", error);
    }
  }, [user, queryClient]);

  const startTest = useCallback((set: FlashcardSetWithCards) => {
    if (set.cards.length === 0) return;
    const shuffledCards = [...set.cards].sort(() => Math.random() - 0.5);
    setTestSession({
      setId: set.id,
      setName: set.name,
      cards: shuffledCards,
      currentIndex: 0,
      correctCount: 0,
      completed: false,
    });
  }, []);

  const submitAnswer = useCallback((answer: string): { 
    correct: boolean; 
    correctAnswer: string; 
    coinsEarned: number; 
    limitReached: boolean 
  } => {
    if (!testSession || !user) {
      return { correct: false, correctAnswer: "", coinsEarned: 0, limitReached: false };
    }

    const maxQ = user.isPro ? 200 : 30;
    if ((user.questionsToday || 0) >= maxQ) {
      return { 
        correct: false, 
        correctAnswer: testSession.cards[testSession.currentIndex].answer,
        coinsEarned: 0,
        limitReached: true
      };
    }

    const currentCard = testSession.cards[testSession.currentIndex];
    const correct = answer.trim().toLowerCase() === currentCard.answer.trim().toLowerCase();
    const coinsEarned = correct ? 5 : 0;

    recordAnswer(correct);

    if (correct) {
      setTestSession((prev) => prev ? { ...prev, correctCount: prev.correctCount + 1 } : null);
    }

    return {
      correct,
      correctAnswer: currentCard.answer,
      coinsEarned,
      limitReached: false,
    };
  }, [testSession, user, recordAnswer]);

  const nextQuestion = useCallback(() => {
    setTestSession((prev) => {
      if (!prev) return null;
      const nextIndex = prev.currentIndex + 1;
      if (nextIndex >= prev.cards.length) {
        return { ...prev, completed: true };
      }
      return { ...prev, currentIndex: nextIndex };
    });
  }, []);

  const endTest = useCallback(() => {
    setTestSession(null);
  }, []);

  const refetchSets = useCallback(async () => {
    await refetch();
  }, [refetch]);

  return (
    <FlashcardContext.Provider
      value={{
        sets,
        currentSet,
        testSession,
        isLoading,
        createSet,
        deleteSet,
        selectSet,
        addCard,
        deleteCard,
        startTest,
        submitAnswer,
        nextQuestion,
        endTest,
        getMaxCards,
        refetchSets,
      }}
    >
      {children}
    </FlashcardContext.Provider>
  );
}

export function useFlashcards() {
  const context = useContext(FlashcardContext);
  if (!context) {
    throw new Error("useFlashcards must be used within a FlashcardProvider");
  }
  return context;
}
