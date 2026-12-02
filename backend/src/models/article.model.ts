
import mongoose, { Schema, Document } from "mongoose";

export interface IStorySlide {
    image: string;
    alt?: string;
    heading?: string;
    publicId?: string;
    text?: string;
    ctaText?: string;
    ctaUrl?: string;
    affiliateDisclosure?: string;
}

export interface IArticle extends Document {
    title: string;
    slug: string;
    category: string;
    description: string;
    author: string;
    publishedAt?: Date;
    readTime: string;

    tab?: string;
    featured?: boolean;
    webStory?: boolean;
    isPublished?: boolean;
    storySlides?: IStorySlide[];
    pieces?: number;

    hero: {
        image: string;
        publicId?: string;
        alt: string;
        caption: string;
        credit: string;
    };

    blocks: {
        type: string;
        heading?: string;
        text?: string;
        image?: string;
        publicId?: string;
        alt?: string;
        caption?: string;
        credit?: string;
        images?: {
            image: string;
            publicId?: string;
            alt: string;
            caption?: string;
        }[];
        layout?: string;
        by?: string;
        label?: string;
    }[];

    products: {
        name: string;
        image: string;
        price?: string;
        link: string;
    }[];

    relatedArticles: mongoose.Types.ObjectId[];

    status: "draft" | "published";
}

const articleSchema = new Schema<IArticle>(
    {
        title: { type: String, required: true, trim: true },
        slug: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
        },
        category: { type: String, required: true },
        tab: String,
        featured: { type: Boolean, default: false },
        webStory: { type: Boolean, default: false },
        isPublished: Boolean,
        storySlides: [
            {
                image: { type: String, required: true },
                publicId: { type: String, default: "" },
                alt: { type: String, default: "" },
                heading: { type: String, default: "" },
                text: { type: String, default: "" },
                ctaText: { type: String, default: "" },
                ctaUrl: { type: String, default: "" },
                affiliateDisclosure: { type: String, default: "" },
            },
        ],

        pieces: Number,
        description: { type: String, required: true },
        author: { type: String, required: true },
        publishedAt: Date,
        readTime: { type: String, default: "4 min read" },

        hero: {
            image: { type: String, required: true },
            publicId: { type: String, default: "" },
            alt: { type: String, default: "" },
            caption: { type: String, default: "" },
            credit: { type: String, default: "" },
        },

        blocks: [
            {
                type: {
                    type: String,
                    enum: [
                        "paragraph",
                        "heading",
                        "quote",
                        "image",
                        "imageGallery",
                        "splitSection",
                    ],
                    required: true,
                },
                heading: String,
                text: String,
                image: String,
                publicId: { type: String, default: "" },
                alt: String,
                caption: String,
                credit: String,
                images: [
                    {
                        image: String,
                        publicId: { type: String, default: "" },
                        alt: String,
                        caption: String,
                    },
                ],
                layout: {
                    type: String,
                    enum: ["image-left", "image-right"],
                },
                by: String,
                label: String,
            },
        ],

        products: [
            {
                name: { type: String, required: true },
                image: { type: String, required: true },
                price: String,
                link: { type: String, required: true },
            },
        ],

        relatedArticles: [
            {
                type: Schema.Types.ObjectId,
                ref: "Article",
            },
        ],

        status: {
            type: String,
            enum: ["draft", "published"],
            default: "draft",
        },
    },
    { timestamps: true }
);

const Article =
    mongoose.models.Article ||
    mongoose.model<IArticle>("Article", articleSchema);

export default Article;
