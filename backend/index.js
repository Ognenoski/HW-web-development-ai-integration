//dotenv mora da bide prv - ai.js go cita COHERE_API_KEY vednas koga ke se vcita
require("dotenv").config();

const express = require("express");
const { chatWithAI } = require("./ai");

const app = express();

// ni ovozmozuva da citame JSON od req.body (bez ova req.body e undefined kaj POST baranjata)
app.use(express.json());

app.get("/", (req, res) => {
    return res.send("AI backend-ot raboti!");
});

// POST /api/chat - go prakja prasanjeto do Cohere i go vrakja odgovorot.
app.post("/api/chat", async(req, res) => {
    try{
        const prompt = (req.body.prompt || "").trim();

        if(!prompt){
            return res.status(400).json({ error: "Prompt is required!"});
        }

        // ako ne pratime temperature, koristime 0.3
        const temperature = req.body.temperature ?? 0.3

        if(typeof temperature !== "number" || temperature < 0 || temperature > 1){
            return res.status(400).json({
                error: "Temperature mora da bide broj pomegu 0 i 1!"
            });
        }

        const result = await chatWithAI(prompt, temperature);

        return res.status(200).json({
            prompt,
            temperature,
            ...result,
        });

    }catch(err){
        console.log(err);
        // Cohere vrakja statusCode (401 = pogresen API key, 429 = premnogu baranja)
        return res.status(err.statusCode || 500).json({ error: err.message});
    }
});

const PORT = process.env.PORT || 10000;

app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});