import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertFlashcardSetSchema, insertFlashcardSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.post("/api/auth/register", async (req, res) => {
    try {
      const parsed = insertUserSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid input", details: parsed.error.errors });
      }

      const existingUser = await storage.getUserByUsername(parsed.data.username);
      if (existingUser) {
        return res.status(409).json({ error: "Username already taken" });
      }

      const user = await storage.createUser(parsed.data);
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      res.status(500).json({ error: "Server error" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const parsed = insertUserSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid input" });
      }

      const user = await storage.getUserByUsername(parsed.data.username);
      if (!user || user.password !== parsed.data.password) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const today = new Date().toDateString();
      if (user.lastQuestionDate !== today) {
        await storage.updateUser(user.id, { questionsToday: 0, lastQuestionDate: today });
        user.questionsToday = 0;
        user.lastQuestionDate = today;
      }

      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      res.status(500).json({ error: "Server error" });
    }
  });

  app.get("/api/users/:id", async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      res.status(500).json({ error: "Server error" });
    }
  });

  app.patch("/api/users/:id", async (req, res) => {
    try {
      const allowedUpdates = ["isPro", "coins", "questionsToday"];
      const updates: Record<string, any> = {};
      
      for (const key of allowedUpdates) {
        if (req.body[key] !== undefined) {
          updates[key] = req.body[key];
        }
      }

      const user = await storage.updateUser(req.params.id, updates);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      res.status(500).json({ error: "Server error" });
    }
  });

  app.post("/api/users/:id/activate-pro", async (req, res) => {
    try {
      const codeSchema = z.object({ code: z.string() });
      const parsed = codeSchema.safeParse(req.body);
      
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid input" });
      }

      if (parsed.data.code.toLowerCase() !== "robbetje") {
        return res.status(400).json({ error: "Invalid activation code" });
      }

      const user = await storage.updateUser(req.params.id, { isPro: true });
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      res.status(500).json({ error: "Server error" });
    }
  });

  app.get("/api/users/:userId/sets", async (req, res) => {
    try {
      const sets = await storage.getFlashcardSets(req.params.userId);
      res.json(sets);
    } catch (error) {
      res.status(500).json({ error: "Server error" });
    }
  });

  app.post("/api/users/:userId/sets", async (req, res) => {
    try {
      const parsed = insertFlashcardSetSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid input", details: parsed.error.errors });
      }

      const set = await storage.createFlashcardSet(req.params.userId, parsed.data);
      res.json({ ...set, cards: [] });
    } catch (error) {
      res.status(500).json({ error: "Server error" });
    }
  });

  app.get("/api/sets/:id", async (req, res) => {
    try {
      const set = await storage.getFlashcardSet(req.params.id);
      if (!set) {
        return res.status(404).json({ error: "Set not found" });
      }
      res.json(set);
    } catch (error) {
      res.status(500).json({ error: "Server error" });
    }
  });

  app.delete("/api/sets/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteFlashcardSet(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Set not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Server error" });
    }
  });

  app.post("/api/sets/:setId/cards", async (req, res) => {
    try {
      const parsed = insertFlashcardSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid input", details: parsed.error.errors });
      }

      const set = await storage.getFlashcardSet(req.params.setId);
      if (!set) {
        return res.status(404).json({ error: "Set not found" });
      }

      const card = await storage.createFlashcard(req.params.setId, parsed.data);
      res.json(card);
    } catch (error) {
      res.status(500).json({ error: "Server error" });
    }
  });

  app.delete("/api/cards/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteFlashcard(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Card not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Server error" });
    }
  });

  app.post("/api/users/:id/answer", async (req, res) => {
    try {
      const answerSchema = z.object({
        correct: z.boolean(),
      });
      const parsed = answerSchema.safeParse(req.body);
      
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid input" });
      }

      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const today = new Date().toDateString();
      const questionsToday = user.lastQuestionDate === today ? user.questionsToday : 0;
      const maxQuestions = user.isPro ? 200 : 30;

      if (questionsToday >= maxQuestions) {
        return res.status(429).json({ error: "Daily limit reached" });
      }

      const coinsToAdd = parsed.data.correct ? 5 : 0;
      const updatedUser = await storage.updateUser(user.id, {
        coins: user.coins + coinsToAdd,
        questionsToday: questionsToday + 1,
        lastQuestionDate: today,
      });

      if (!updatedUser) {
        return res.status(500).json({ error: "Failed to update user" });
      }

      const { password, ...userWithoutPassword } = updatedUser;
      res.json({
        user: userWithoutPassword,
        coinsEarned: coinsToAdd,
        questionsRemaining: maxQuestions - (questionsToday + 1),
      });
    } catch (error) {
      res.status(500).json({ error: "Server error" });
    }
  });

  return httpServer;
}
