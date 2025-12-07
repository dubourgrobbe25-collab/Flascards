import { 
  type User, 
  type InsertUser, 
  type FlashcardSet, 
  type InsertFlashcardSet,
  type Flashcard,
  type InsertFlashcard,
  type FlashcardSetWithCards
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  
  getFlashcardSets(userId: string): Promise<FlashcardSetWithCards[]>;
  getFlashcardSet(id: string): Promise<FlashcardSetWithCards | undefined>;
  createFlashcardSet(userId: string, set: InsertFlashcardSet): Promise<FlashcardSet>;
  deleteFlashcardSet(id: string): Promise<boolean>;
  
  getFlashcards(setId: string): Promise<Flashcard[]>;
  createFlashcard(setId: string, card: InsertFlashcard): Promise<Flashcard>;
  deleteFlashcard(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private flashcardSets: Map<string, FlashcardSet>;
  private flashcards: Map<string, Flashcard>;

  constructor() {
    this.users = new Map();
    this.flashcardSets = new Map();
    this.flashcards = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username.toLowerCase() === username.toLowerCase(),
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      isPro: false,
      coins: 0,
      questionsToday: 0,
      lastQuestionDate: null,
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getFlashcardSets(userId: string): Promise<FlashcardSetWithCards[]> {
    const sets = Array.from(this.flashcardSets.values())
      .filter((set) => set.userId === userId);
    
    return Promise.all(sets.map(async (set) => ({
      ...set,
      cards: await this.getFlashcards(set.id),
    })));
  }

  async getFlashcardSet(id: string): Promise<FlashcardSetWithCards | undefined> {
    const set = this.flashcardSets.get(id);
    if (!set) return undefined;
    
    return {
      ...set,
      cards: await this.getFlashcards(id),
    };
  }

  async createFlashcardSet(userId: string, insertSet: InsertFlashcardSet): Promise<FlashcardSet> {
    const id = randomUUID();
    const set: FlashcardSet = {
      id,
      userId,
      name: insertSet.name,
    };
    this.flashcardSets.set(id, set);
    return set;
  }

  async deleteFlashcardSet(id: string): Promise<boolean> {
    const set = this.flashcardSets.get(id);
    if (!set) return false;
    
    const cards = Array.from(this.flashcards.values())
      .filter((card) => card.setId === id);
    
    for (const card of cards) {
      this.flashcards.delete(card.id);
    }
    
    return this.flashcardSets.delete(id);
  }

  async getFlashcards(setId: string): Promise<Flashcard[]> {
    return Array.from(this.flashcards.values())
      .filter((card) => card.setId === setId);
  }

  async createFlashcard(setId: string, insertCard: InsertFlashcard): Promise<Flashcard> {
    const id = randomUUID();
    const card: Flashcard = {
      id,
      setId,
      question: insertCard.question,
      answer: insertCard.answer,
    };
    this.flashcards.set(id, card);
    return card;
  }

  async deleteFlashcard(id: string): Promise<boolean> {
    return this.flashcards.delete(id);
  }
}

export const storage = new MemStorage();
