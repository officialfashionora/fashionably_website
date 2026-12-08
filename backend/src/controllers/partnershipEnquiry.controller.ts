
import { Request, Response } from "express";
import mongoose from "mongoose";
import PartnershipEnquiry from "../models/partnershipEnquiry.model.js";

const enquiryTypes = ["general", "brand-partnership", "feedback"];
const enquiryStatuses = ["new", "in-progress", "approved", "rejected"];

// PUBLIC: Submit a new enquiry
export const createPartnershipEnquiry = async (
  req: Request,
  res: Response
) => {
  try {
    const {
      name,
      email,
      enquiryType,
      brandName,
      website,
      message,
    } = req.body || {};

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof email !== "string" ||
      !email.trim() ||
      typeof message !== "string" ||
      !message.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, email and message are required.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    if (!enquiryTypes.includes(enquiryType)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid enquiry type.",
      });
    }

    if (
      name.trim().length > 100 ||
      normalizedEmail.length > 254 ||
      message.trim().length > 3000 ||
      (typeof brandName === "string" && brandName.trim().length > 150) ||
      (typeof website === "string" && website.trim().length > 300)
    ) {
      return res.status(400).json({
        success: false,
        message: "One or more fields exceed the allowed length.",
      });
    }

    const enquiry = await PartnershipEnquiry.create({
      name: name.trim(),
      email: normalizedEmail,
      enquiryType,
      brandName:
        typeof brandName === "string" ? brandName.trim() : "",
      website: typeof website === "string" ? website.trim() : "",
      message: message.trim(),
    });

    return res.status(201).json({
      success: true,
      message: "Your enquiry has been submitted successfully.",
      enquiryId: enquiry._id,
    });
  } catch (error) {
    console.error("Create partnership enquiry error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to submit your enquiry. Please try again.",
    });
  }
};

// ADMIN: Get all enquiries
export const getPartnershipEnquiries = async (
  req: Request,
  res: Response
) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));

    const filter: Record<string, unknown> = {};

    if (typeof req.query.status === "string") {
      if (!enquiryStatuses.includes(req.query.status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid enquiry status.",
        });
      }
      filter.status = req.query.status;
    }

    if (typeof req.query.search === "string" && req.query.search.trim()) {
      const search = req.query.search.trim().slice(0, 100).replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { brandName: { $regex: search, $options: "i" } },
      ];
    }

    const [enquiries, total] = await Promise.all([
      PartnershipEnquiry.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      PartnershipEnquiry.countDocuments(filter),
    ]);

    return res.json({
      success: true,
      enquiries,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Get partnership enquiries error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch partnership enquiries.",
    });
  }
};

// ADMIN: Get one enquiry
export const getPartnershipEnquiryById = async (
  req: Request,
  res: Response
) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry ID.",
      });
    }

    const enquiry = await PartnershipEnquiry.findById(req.params.id);

    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found.",
      });
    }

    return res.json({ success: true, enquiry });
  } catch (error) {
    console.error("Get partnership enquiry error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch enquiry.",
    });
  }
};

// ADMIN: Update enquiry status
export const updatePartnershipEnquiry = async (
  req: Request,
  res: Response
) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry ID.",
      });
    }

    const { status } = req.body || {};

    if (!enquiryStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid enquiry status.",
      });
    }

    const enquiry = await PartnershipEnquiry.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found.",
      });
    }

    return res.json({
      success: true,
      message: "Enquiry status updated.",
      enquiry,
    });
  } catch (error) {
    console.error("Update partnership enquiry error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to update enquiry.",
    });
  }
};

// ADMIN: Delete an enquiry
export const deletePartnershipEnquiry = async (
  req: Request,
  res: Response
) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry ID.",
      });
    }

    const enquiry = await PartnershipEnquiry.findByIdAndDelete(
      req.params.id
    );

    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found.",
      });
    }

    return res.json({
      success: true,
      message: "Enquiry deleted successfully.",
    });
  } catch (error) {
    console.error("Delete partnership enquiry error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to delete enquiry.",
    });
  }
};
