export const downloadHref = (href: string, filename: string) => {
  const link = document.createElement('a');

  link.href = href;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
};

export const downloadTextFile = (content: string, filename: string, type: string) => {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);

  downloadHref(url, filename);
  URL.revokeObjectURL(url);
};
