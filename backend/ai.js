// Ovoj fajl e "most" pomegju nasiot server (index.js) i CohereAI (third-party API)

const { CohereClient } = require("cohere-ai");

const cohere = new CohereClient({
    token: process.env.COHERE_API_KEY, // API key - go zemame od Cohere Dashboard, se cuva vo .env
});

// Modelot (LLM) sto go koristime
const MODEL = "command-a-03-2025";

//System message - "ulogata" na AI-to. Ja dobiva PRED SEKOE PRASANJE OD KORISNIKOT
const SYSTEM_MESSAGE="Ti si Trener na fudbalskiot klub Milan. Odgovaraj na site prasanja na korisnikot kako da si trener na klubot Milan. Daj informacii za klubot, igracite, istorijata, statistiki, itd. Odgovaraj na prasanjata so maksimalno 2 recenici. Daj informacii samo za fudbalskiot klub Milan, ne spomenuvaj drugi klubovi. Na makedonski jazik";

//temperature: 0 = tocni, skoro isti odgovori ili 1 = kreativni, razlicni odgovori
const chatWithAI = async(prompt, temperature) => {
    const response = await cohere.v2.chat({
        model: MODEL,
        messages: [
            { role: "system", content: SYSTEM_MESSAGE },
            { role: "user", content: prompt },
        ],
        temperature,
    });

    return {
        answer: response.message.content[0].text,
        // tokeni - kolku "parcinja tekst" potrosivme (vlez = prasanjeto, izlez = odgovorot)
        inputTokens: response.usage?.billedUnits?.inputTokens ?? 0,
        outputTokens: response.usage?.billedUnits?.outputTokens ?? 0,
    };
};

module.exports = { chatWithAI };