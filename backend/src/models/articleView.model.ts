import mongoose, { Schema, Document } from "mongoose";

export interface IArticleView extends Document {
  articleId: mongoose.Types.ObjectId;
  visitorId: string;
  viewedAt: Date;
}

const articleViewSchema = new Schema<IArticleView>({
  articleId: {
    type: Schema.Types.ObjectId,
    ref: "Article",
    required: true,
  },
  visitorId: { type: String, required: true },
  viewedAt: {
    type: Date,
    required: true,
    expires: 60 * 60 * 24 * 30,
  },
});

articleViewSchema.index({ articleId: 1, visitorId: 1 }, { unique: true });

const ArticleView =
  mongoose.models.ArticleView ||
  mongoose.model<IArticleView>("ArticleView", articleViewSchema);

export default ArticleView;
