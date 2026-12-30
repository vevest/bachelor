export const accommodationIcons = import.meta.glob<string>("../assets/icons/*.svg", {
  query: "?url",
  import: "default",
  eager: true,
});
