// Saved logo in our: prod, staging and local
// In local create a new bucket called "internal" -> allow acces -> add the white logo from /public

export const imagePath = () => {
  if (process.env.VERCEL_ENV === "preview") {
    return "https://vzywebrtkrcrtrukjeyp.supabase.co/storage/v1/object/public/internal/1nooon-logo-white.png?t=2024-09-02T15%3A56%3A09.522Z";
  }
  if (process.env.NODE_ENV === "development") {
    return "https://vzywebrtkrcrtrukjeyp.supabase.co/storage/v1/object/public/internal/1nooon-logo-white.png?t=2024-09-02T15%3A56%3A09.522Z";
  }
  return "https://vzywebrtkrcrtrukjeyp.supabase.co/storage/v1/object/public/internal/1nooon-logo-white.png?t=2024-09-02T15%3A56%3A09.522Z";
};
