import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertFlashcardSetSchema, insertFlashcardSchema } from "@shared/schema";
import { z } from "zod";
import multer from "multer";
import OpenAI from "openai";
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const pdfParse = require("pdf-parse");

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
// Lazy initialization - only create client when API key is available
function getOpenAIClient(): OpenAI | null {
  if (!process.env.OPENAI_API_KEY) {
    return null;
  }
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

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

  // PDF to Flashcards AI endpoint
  app.post("/api/sets/:setId/upload-pdf", upload.single("pdf"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No PDF file uploaded" });
      }

      const openai = getOpenAIClient();
      if (!openai) {
        return res.status(500).json({ error: "OpenAI API key not configured. Please add OPENAI_API_KEY." });
      }

      const set = await storage.getFlashcardSet(req.params.setId);
      if (!set) {
        return res.status(404).json({ error: "Set not found" });
      }

      // Parse PDF
      const pdfData = await pdfParse(req.file.buffer);
      const text = pdfData.text;

      if (!text || text.trim().length === 0) {
        return res.status(400).json({ error: "Could not extract text from PDF" });
      }

      // Truncate text if too long (max ~10000 chars for API)
      const truncatedText = text.substring(0, 10000);

      // Use OpenAI to generate flashcards
      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: "You are a helpful assistant that creates educational flashcards. Extract key concepts from the text and create question-answer pairs. Return a JSON object with an array of flashcards."
          },
          {
            role: "user",
            content: `Create flashcards from this text. Generate between 5-15 flashcards covering the main concepts. Each flashcard should have a clear question and concise answer.

Text:
${truncatedText}

Respond with JSON in this exact format:
{
  "flashcards": [
    {"question": "What is X?", "answer": "X is..."},
    {"question": "How does Y work?", "answer": "Y works by..."}
  ]
}`
          }
        ],
        response_format: { type: "json_object" },
        max_completion_tokens: 2048,
      });

      const content = response.choices[0].message.content;
      if (!content) {
        return res.status(500).json({ error: "No response from AI" });
      }

      const parsed = JSON.parse(content);
      if (!parsed.flashcards || !Array.isArray(parsed.flashcards)) {
        return res.status(500).json({ error: "Invalid AI response format" });
      }

      // Create flashcards in the set
      const createdCards = [];
      for (const card of parsed.flashcards) {
        if (card.question && card.answer) {
          const newCard = await storage.createFlashcard(req.params.setId, {
            question: card.question,
            answer: card.answer,
          });
          createdCards.push(newCard);
        }
      }

      res.json({ 
        success: true, 
        cardsCreated: createdCards.length,
        cards: createdCards
      });
    } catch (error: any) {
      console.error("PDF processing error:", error);
      res.status(500).json({ error: error.message || "Failed to process PDF" });
    }
  });

  return httpServer;
}
