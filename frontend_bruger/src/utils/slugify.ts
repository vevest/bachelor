export function slugify(serviceName: string) {
  const slug = serviceName.toLowerCase().replaceAll(" ", "-");
  return slug;
}
