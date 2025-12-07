import { pgTable, text, varchar, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id", { length: 36 }).primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  isPro: boolean("is_pro").default(false).notNull(),
  coins: integer("coins").default(0).notNull(),
  questionsToday: integer("questions_today").default(0).notNull(),
  lastQuestionDate: text("last_question_date"),
});

export const flashcardSets = pgTable("flashcard_sets", {
  id: varchar("id", { length: 36 }).primaryKey(),
  userId: varchar("user_id", { length: 36 }).notNull(),
  name: text("name").notNull(),
});

export const flashcards = pgTable("flashcards", {
  id: varchar("id", { length: 36 }).primaryKey(),
  setId: varchar("set_id", { length: 36 }).notNull(),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertFlashcardSetSchema = createInsertSchema(flashcardSets).pick({
  name: true,
});

export const insertFlashcardSchema = createInsertSchema(flashcards).pick({
  question: true,
  answer: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertFlashcardSet = z.infer<typeof insertFlashcardSetSchema>;
export type FlashcardSet = typeof flashcardSets.$inferSelect;

export type InsertFlashcard = z.infer<typeof insertFlashcardSchema>;
export type Flashcard = typeof flashcards.$inferSelect;

export interface FlashcardSetWithCards extends FlashcardSet {
  cards: Flashcard[];
}

export interface TestSession {
  setId: string;
  setName: string;
  cards: Flashcard[];
  currentIndex: number;
  correctCount: number;
  completed: boolean;
}

export interface UserState {
  isLoggedIn: boolean;
  user: User | null;
}
