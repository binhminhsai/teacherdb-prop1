import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertVocabularyCardSchema, insertVocabularyWordSchema, insertEssayGradingSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Vocabulary Cards API
  app.get("/api/vocabulary-cards", async (req, res) => {
    try {
      const cards = await storage.getAllVocabularyCards();
      res.json(cards);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch vocabulary cards" });
    }
  });

  app.get("/api/vocabulary-cards/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const card = await storage.getVocabularyCard(id);
      if (!card) {
        return res.status(404).json({ error: "Vocabulary card not found" });
      }
      res.json(card);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch vocabulary card" });
    }
  });

  app.post("/api/vocabulary-cards", async (req, res) => {
    try {
      const validatedData = insertVocabularyCardSchema.parse(req.body);
      const card = await storage.createVocabularyCard(validatedData);
      res.status(201).json(card);
    } catch (error) {
      res.status(400).json({ error: "Invalid vocabulary card data" });
    }
  });

  app.patch("/api/vocabulary-cards/:id/favorite", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { isFavorited } = req.body;
      const card = await storage.updateVocabularyCardFavorite(id, isFavorited);
      if (!card) {
        return res.status(404).json({ error: "Vocabulary card not found" });
      }
      res.json(card);
    } catch (error) {
      res.status(500).json({ error: "Failed to update vocabulary card favorite" });
    }
  });

  // Vocabulary Words API
  app.get("/api/vocabulary-cards/:cardId/words", async (req, res) => {
    try {
      const cardId = parseInt(req.params.cardId);
      const words = await storage.getVocabularyWordsByCardId(cardId);
      res.json(words);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch vocabulary words" });
    }
  });

  app.get("/api/vocabulary-words/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const word = await storage.getVocabularyWord(id);
      if (!word) {
        return res.status(404).json({ error: "Vocabulary word not found" });
      }
      res.json(word);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch vocabulary word" });
    }
  });

  app.post("/api/vocabulary-words", async (req, res) => {
    try {
      const validatedData = insertVocabularyWordSchema.parse(req.body);
      const word = await storage.createVocabularyWord(validatedData);
      res.status(201).json(word);
    } catch (error) {
      res.status(400).json({ error: "Invalid vocabulary word data" });
    }
  });

  // Essay Grading API
  app.post("/api/essay-grading", async (req, res) => {
    try {
      const validatedData = insertEssayGradingSchema.parse({
        ...req.body,
        createdAt: new Date().toISOString()
      });
      const essay = await storage.createEssayGrading(validatedData);
      res.status(201).json(essay);
    } catch (error) {
      console.error("Essay grading creation error:", error);
      res.status(400).json({ error: "Invalid essay data" });
    }
  });

  app.patch("/api/essay-grading/:id/scores", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { overallScore, taskAchievement, coherenceCohesion, lexicalResource, grammaticalRange, feedback } = req.body;
      
      const essay = await storage.updateEssayGradingScores(id, {
        overallScore,
        taskAchievement,
        coherenceCohesion,
        lexicalResource,
        grammaticalRange,
        feedback
      });
      
      if (!essay) {
        return res.status(404).json({ error: "Essay not found" });
      }
      res.json(essay);
    } catch (error) {
      console.error("Essay grading update error:", error);
      res.status(500).json({ error: "Failed to update essay scores" });
    }
  });

  app.get("/api/essay-grading", async (req, res) => {
    try {
      const essays = await storage.getAllEssayGradings();
      res.json(essays);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch essay gradings" });
    }
  });

  app.get("/api/essay-grading/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const essay = await storage.getEssayGrading(id);
      if (!essay) {
        return res.status(404).json({ error: "Essay not found" });
      }
      res.json(essay);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch essay" });
    }
  });

  app.post("/api/generate-vocabulary", async (req, res) => {
    try {
      const { word, partOfSpeech } = req.body;
      
      if (!word || !partOfSpeech) {
        return res.status(400).json({ error: "Word and part of speech are required" });
      }

      const mockMeanings: { [key: string]: { meaning: string; example: string } } = {
        "N": {
          meaning: "Sự đổi mới, cải tiến",
          example: `Continuous ${word} is necessary for companies to stay relevant in today's market.`
        },
        "V": {
          meaning: "Thực hiện, tiến hành",
          example: `Companies need to ${word} new strategies to remain competitive.`
        },
        "Adj": {
          meaning: "Có tính chất đặc biệt, nổi bật",
          example: `The ${word} approach helped the team achieve their goals faster.`
        },
        "Adv": {
          meaning: "Một cách hiệu quả, rõ ràng",
          example: `She ${word} managed to complete the project ahead of schedule.`
        },
        "Prep": {
          meaning: "Liên quan đến, về phía",
          example: `The decision was made ${word} careful consideration of all factors.`
        },
        "Conj": {
          meaning: "Kết nối, liên kết",
          example: `We need both innovation ${word} dedication to succeed.`
        },
        "Phrase": {
          meaning: "Cụm từ thông dụng trong giao tiếp",
          example: `"${word}" is commonly used in business English contexts.`
        }
      };

      const levels = ["B1", "B2", "C1", "C2"];
      const randomLevel = levels[Math.floor(Math.random() * levels.length)];
      
      const defaultData = mockMeanings[partOfSpeech] || mockMeanings["N"];

      res.json({
        word,
        partOfSpeech,
        meaning: defaultData.meaning,
        example: defaultData.example,
        level: randomLevel
      });
    } catch (error) {
      console.error("Vocabulary generation error:", error);
      res.status(500).json({ error: "Failed to generate vocabulary" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
