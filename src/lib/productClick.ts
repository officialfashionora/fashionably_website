type ClickResponse = {
  success?: boolean;
  redirectUrl?: string;
  message?: string;
};

export async function getAffiliateRedirectUrl(productId: string) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) {
    throw new Error("The product service is unavailable.");
  }

  const response = await fetch(
    `${apiUrl}/api/product-clicks/${encodeURIComponent(productId)}`,
    { method: "POST" }
  );
  const data: ClickResponse = await response.json();

  if (!response.ok || !data.success || !data.redirectUrl) {
    throw new Error(data.message || "Unable to open this product.");
  }

  return data.redirectUrl;
}
