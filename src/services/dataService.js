/**
 * Fetches data from a Google Sheet published as CSV.
 * To use this, in Google Sheets: File > Share > Publish to web > Link > CSV.
 */
export const fetchNewsData = async (sheetCsvUrl) => {
    if (!sheetCsvUrl) {
        console.warn("No Google Sheet CSV URL provided. Using mock data.");
        return getMockData();
    }

    try {
        const response = await fetch(sheetCsvUrl);
        const text = await response.text();
        const parsed = parseCSV(text);
        if (parsed.length === 0) return getMockData();
        return parsed;
    } catch (error) {
        console.error("Error fetching sheet data:", error);
        return getMockData();
    }
};

/**
 * Robust CSV parser that handles quotes and multiple formats.
 */
const parseCSV = (text) => {
    const rows = [];
    const lines = text.split(/\r?\n/).filter(line => line.trim());
    if (lines.length < 2) return [];

    const splitLine = (line) => {
        const result = [];
        let cur = '';
        let inQuote = false;
        for (let i = 0; i < line.length; i++) {
            const char = line[i];
            if (char === '"') inQuote = !inQuote;
            else if (char === ',' && !inQuote) {
                result.push(cur.trim());
                cur = '';
            } else cur += char;
        }
        result.push(cur.trim());
        return result.map(v => v.replace(/^"|"$/g, ''));
    };

    const headers = splitLine(lines[0]).map(h => h.toLowerCase().trim());

    for (let i = 1; i < lines.length; i++) {
        const values = splitLine(lines[i]);
        const entry = {};

        headers.forEach((header, idx) => {
            const val = values[idx] || '';
            let key = header;
            if (header === 'link') key = 'url';
            if (header === 'published') key = 'published_at';
            if (header === 'sentiment') key = 'sentiment_label';

            entry[key] = val;
        });

        if (!entry.category) entry.category = "General";
        if (!entry.sentiment_label) entry.sentiment_label = "Neutral";
        if (!entry.sentiment_score) entry.sentiment_score = entry.sentiment_label === "Positive" ? "0.5" : (entry.sentiment_label === "Negative" ? "-0.5" : "0.0");
        if (!entry.published_at) entry.published_at = new Date().toISOString();

        rows.push(entry);
    }

    return rows;
};

const getMockData = () => [
    {
        title: "Anthropic Releases Claude 3.5 Sonnet",
        url: "https://anthropic.com",
        summary: "Anthropic has launched its latest model, Claude 3.5 Sonnet, which outperforms GPT-4o on several benchmarks.",
        category: "Technology",
        sentiment_score: "0.8",
        sentiment_label: "Positive",
        published_at: new Date().toISOString()
    },
    {
        title: "Global Summit on AI Safety Begins",
        url: "https://reuters.com",
        summary: "World leaders and AI researchers have gathered for the inaugural Global AI Safety Summit.",
        category: "Global",
        sentiment_score: "0.2",
        sentiment_label: "Neutral",
        published_at: new Date().toISOString()
    }
];
