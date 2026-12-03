export type InfluencerStatus = "active" | "inactive";
export type ApprovalStatus = "pending" | "approved";

export type SocialMediaProfile = {
  platform: string;
  url: string;
};

export type Influencer = {
  _id: string;
  name: string;
  email: string;
  phone: string;
  socialMedia: SocialMediaProfile[];
  status: InfluencerStatus;
  approvalStatus: ApprovalStatus;
  assignedProductCount?: number;
  createdAt: string;
  updatedAt: string;
};

export type PartnerBusiness = {
  _id: string;
  name: string;
  businessType: string;
  status: string;
};

export type InfluencerProduct = {
  _id: string;
  name: string;
  slug: string;
  brand?: string;
  category: string;
  images: string[];
  price: number;
  originalPrice?: number;
  currency?: string;
  sourceType: "fashionora_owned" | "partner_brand";
  partnerBusiness?: string | PartnerBusiness | null;
  influencerEligible: boolean;
  influencerCommission?: {
    commissionType: "percentage" | "fixed";
    commissionValue: number;
  };
  status: string;
};

export type ProductAssignment = {
  _id: string;
  influencerId: string;
  productId: InfluencerProduct | string | null;
  referralCode: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
};

export type ApiResult = {
  success?: boolean;
  message?: string;
};

export type InfluencerListResult = ApiResult & {
  count?: number;
  influencers?: Influencer[];
};

export type InfluencerResult = ApiResult & {
  influencer?: Influencer;
};

export type ProductsResult = ApiResult & {
  products?: InfluencerProduct[];
};

export type AssignmentsResult = ApiResult & {
  assignments?: ProductAssignment[];
  assignment?: ProductAssignment;
};

export async function requestJson<T extends ApiResult>(
  url: string,
  options?: RequestInit
): Promise<T> {
  const response = await fetch(url, {
    credentials: "same-origin",
    ...options,
  });
  const data = (await response.json().catch(() => null)) as T | null;

  if (!response.ok || !data || data.success === false) {
    throw new Error(data?.message || "The request could not be completed.");
  }
  return data;
}

export function formatPrice(price: number, currency = "INR") {
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(price);
  } catch {
    return `${currency} ${price.toLocaleString("en-IN")}`;
  }
}

export function getAssignmentProduct(
  assignment: ProductAssignment
): InfluencerProduct | null {
  return assignment.productId && typeof assignment.productId === "object"
    ? assignment.productId
    : null;
}

export function getAssignmentProductId(assignment: ProductAssignment) {
  if (typeof assignment.productId === "string") return assignment.productId;
  return assignment.productId?._id || "";
}

export function productBusinessName(product: InfluencerProduct) {
  return typeof product.partnerBusiness === "object" &&
    product.partnerBusiness !== null
    ? product.partnerBusiness.name
    : "";
}

export function getCommissionLabel(product: InfluencerProduct) {
  const commission = product.influencerCommission;
  if (!commission) return "Not configured";
  if (commission.commissionType === "percentage") {
    return `${commission.commissionValue}%`;
  }
  return formatPrice(commission.commissionValue, product.currency || "INR");
}

export function getInfluencerStatus(influencer: Influencer) {
  if (influencer.approvalStatus === "pending") return "pending";
  return influencer.status;
}

export function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
