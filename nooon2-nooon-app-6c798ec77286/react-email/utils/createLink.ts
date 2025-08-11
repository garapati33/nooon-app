export const createLink = (path?: string) => {
  if (process.env.VERCEL_ENV === "preview") {
    return "https://staging.nooon.app" + path;
  }
  if (process.env.NODE_ENV === "development") {
    return "http://localhost:3000" + path;
  }
  return "https://nooon.app" + path;
};
