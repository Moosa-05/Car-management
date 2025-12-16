import { GoogleGenAI } from "@google/genai";
import { Car } from "../types";

const createClient = () => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) return null;
    return new GoogleGenAI({ apiKey });
};

export const findCarWithAI = async (query: string, availableCars: Car[]): Promise<string | null> => {
    const ai = createClient();
    if (!ai) {
        console.warn("No API Key provided for Gemini");
        return null;
    }

    const carsJson = JSON.stringify(availableCars.map(c => ({
        id: c.id,
        make: c.make,
        model: c.model,
        type: c.type,
        price: c.pricePerDay,
        desc: c.description
    })));

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `
                You are a car rental assistant. 
                User Query: "${query}"
                Available Cars: ${carsJson}
                
                Task: Return ONLY the ID of the single best matching car from the list.
                If no car matches well, return "null".
                Do not explain. Just the ID or "null".
            `
        });
        
        const text = response.text?.trim();
        return text === "null" ? null : text || null;
    } catch (error) {
        console.error("Gemini Error:", error);
        return null;
    }
};

export const generateBookingSummary = async (bookings: any[]): Promise<string> => {
    const ai = createClient();
    if (!ai) return "AI Summary unavailable (No Key)";

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `
                Analyze these bookings: ${JSON.stringify(bookings.slice(0, 10))}
                Provide a 2-sentence executive summary for the Admin dashboard highlighting revenue potential and popular cars.
            `
        });
        return response.text || "No summary available.";
    } catch (e) {
        return "Error generating summary.";
    }
};
