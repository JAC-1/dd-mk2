export function downloadCSV(data: any[], filename: string) {
    if (data.length === 0) return;

    // Extract headers from first object
    const headers = Object.keys(data[0]);

    // Create CSV content
    const csvContent = [
        headers.join(","), // Header row
        ...data.map((row) =>
            headers
                .map((header) => {
                    const value = row[header];
                    // Escape quotes and wrap in quotes if contains comma/quote/newline
                    const stringValue = String(value ?? "");
                    if (
                        stringValue.includes(",") ||
                        stringValue.includes('"') ||
                        stringValue.includes("\n")
                    ) {
                        return `"${stringValue.replace(/"/g, '""')}"`;
                    }
                    return stringValue;
                })
                .join(","),
        ),
    ].join("\n");

    // Add UTF-8 BOM for Excel compatibility with Unicode characters
    const BOM = "\uFEFF";
    const csvWithBOM = BOM + csvContent;

    // Create blob and download
    const blob = new Blob([csvWithBOM], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);

    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}
