// URL for each Markdown file in src/content/pages (file name -> path). Files not listed use /<file-name>.
export const pageRoutes: Record<string, string> = {
  'home-tray-terms': 'home-tray/terms',
  'modern-slavery-statement': 'modern-slavery-statement',
  // Event resources kept at their old overyondr.com URLs.
  'events-resources-weddings': 'events-resources/weddings',
  'events-resources-events': 'events-resources/events',
  'events-resources-productions': 'events-resources/productions',
  'events-resources-liveaudiences': 'events-resources/liveaudiences',
};
export const pagePath = (id: string) => pageRoutes[id] ?? id;
