export function useExport() {
  const downloadCsv = (filename: string, headers: string[], rows: string[][]): void => {
    const escapeCell = (cell: string): string => `"${cell.replace(/"/g, '""')}"`;
    const csvLines = [
      headers.map(escapeCell).join(','),
      ...rows.map((row) => row.map(escapeCell).join(',')),
    ];
    const bom = '\uFEFF';
    const blob = new Blob([bom + csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const printReportPdf = (): void => {
    window.print();
  };

  return { downloadCsv, printReportPdf };
}
