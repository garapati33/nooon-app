// Helper type for route parameters
type RouteParams<T extends string[]> = {
  [K in T[number]]: string;
};

// Helper type for search parameters
type SearchParams<T extends Record<string, string | undefined>> = {
  [K in keyof T]: T[K] extends string ? string | undefined : T[K];
};

// Combined helper type for Next.js page props
export type PageProps<
  TRouteParams extends string[] | never,
  TSearchParams extends Record<string, string | undefined> = {},
> = {
  params: TRouteParams extends never ? never : RouteParams<TRouteParams>;
  searchParams: SearchParams<TSearchParams>;
};

// Example usage
// type HotelMembersPageProps = PageProps<
//   "hotelId",
//   {
//     query?: string;
//     page?: string;
//   }
// >;
