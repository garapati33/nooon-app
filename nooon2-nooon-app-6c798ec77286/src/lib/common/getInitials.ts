export function getInitials(name: string) {
  return (
    name
      .split(/[^a-zA-Z]+/)
      .slice(0, 2)
      .filter(Boolean)
      .map((_) => _.charAt(0))
      .join("")
      .toUpperCase() || "?"
  );
}
