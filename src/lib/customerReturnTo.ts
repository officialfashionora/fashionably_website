export function getSafeCustomerReturnTo(value: unknown) {
  if (typeof value !== "string" || !value.startsWith("/")) {
    return "/";
  }

  try {
    const url = new URL(value, "https://fashionora.invalid");
    if (
      url.origin !== "https://fashionora.invalid" ||
      !/^\/buy\/[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(url.pathname)
    ) {
      return "/";
    }

    return `${url.pathname}${url.search}`;
  } catch {
    return "/";
  }
}
