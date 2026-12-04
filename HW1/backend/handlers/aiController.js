const { chatWithAI } = require("./aiSystem");

//POST /api/chat - go prakja prasanjeto do Cohere i go vrakja odgovorot
const handleChatRequest = async(req, res) => {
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
};

module.exports = { handleChatRequest }