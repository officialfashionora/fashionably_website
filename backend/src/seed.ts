import dotenv from "dotenv";
import mongoose from "mongoose";
import Article from "./models/article.model.js";
import { batch1 } from "./data/articlesBatch1.js";
import { batch2 } from "./data/articlesBatch2.js";
import { batch3 } from "./data/articlesBatch3.js";

dotenv.config();

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI!);
    console.log("MongoDB connected for seeding");

    for (const a of [...batch1, ...batch2, ...batch3]) {
      await Article.updateOne({ slug: a.slug }, { $set: a }, { upsert: true });
      console.log("Saved:", a.title);
    }

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("Error seeding articles:", error);
    await mongoose.disconnect();
    process.exit(1);
  }
};

seed();