// app/api/medicine_search/route.js

import OpenAI from "openai";
import { db } from '../../../lib/db';
import { searchHistory } from '../../../lib/schema';
import { getAuth } from '@clerk/nextjs/server';
// Asynchronous function to fetch medicine data
async function fetchMedicineData() {
    try {
        const response = await import('./data.json', { assert: { type: 'json' } });
        if (!response || typeof response.default !== "object") {
            throw new Error("Invalid JSON format in data.json.");
        }
        return response.default;
    } catch (error) {
        console.error("Failed to load medicine data:", error.message);
        throw new Error("Failed to fetch medicine data.");
    }
}

// Function to retrieve medicine details from OpenFDA or fallback to data.json
async function getMedicineDetails(name) {
    if (typeof name !== "string" || !name.trim()) {
        return JSON.stringify({ error: "Invalid medicine name provided." });
    }

    try {
        // Try fetching from OpenFDA first
        let fdaRes = await fetch(`https://api.fda.gov/drug/label.json?search=openfda.brand_name:"${name}"&limit=1`);
        if (!fdaRes.ok) {
            fdaRes = await fetch(`https://api.fda.gov/drug/label.json?search=openfda.generic_name:"${name}"&limit=1`);
        }
        
        if (fdaRes.ok) {
            const data = await fdaRes.json();
            if (data.results && data.results.length > 0) {
                const result = data.results[0];
                const fdaMedicine = {
                    original_name: name,
                    generic_name: result.openfda?.generic_name?.[0] || "Unknown",
                    brand_name: result.openfda?.brand_name?.[0] || "Unknown",
                    purpose: result.purpose?.[0] || result.indications_and_usage?.[0] || "Not specified",
                    warnings: result.warnings?.[0] || "Not specified",
                    dosage_and_administration: result.dosage_and_administration?.[0] || "Not specified",
                    active_ingredient: result.active_ingredient?.[0] || "Not specified",
                    side_effects: result.adverse_reactions?.[0] || "Not specified",
                };
                return JSON.stringify(fdaMedicine);
            }
        }

        // Fallback to local data.json if OpenFDA doesn't have it
        const medicineData = await fetchMedicineData();
        const medicine = medicineData.find(
            med => med.original_name && med.original_name.toLowerCase() === name.toLowerCase()
        );

        if (!medicine) {
            return JSON.stringify({ error: "Sorry, I currently don't have information on that medicine." });
        }

        return JSON.stringify(medicine);
    } catch (error) {
        return JSON.stringify({ error: `Error retrieving medicine details: ${error.message}` });
    }
}

// Tool function mapping
const tools = { getMedicineDetails };

// OpenRouter API key
const openrouterApiKey = process.env.OPENROUTER_API_KEY;

// OpenAI client instance configured for OpenRouter
const client = new OpenAI({ 
    baseURL: "https://openrouter.ai/api/v1",
    apiKey: openrouterApiKey,
    defaultHeaders: {
        "HTTP-Referer": "http://localhost:3000",
        "X-Title": "MedInsight",
    }
});

// System prompt to ensure AI returns valid JSON output
const SYSTEM_PROMPT = `You are an AI Assistant with START, PLAN, ACTION, Observation, and Output State.
Wait for the user prompt and first PLAN using available tools.
After Planning, Take the action with appropriate tools and wait for Observation based on Action.
Once you get the observations, Return the AI response based on START prompt and observations.

Strictly follow the JSON output format as in example.
Available Tools:
function getMedicineDetails(name: string): string
getMedicineDetails is a function that accepts a medicine name as a string and returns its details. If the user misspells a medicine name, intelligently infer the correct name and use that in your action.

Prompt for AI Behavior in Medicine Information Retrieval
Act as a medical AI assistant providing accurate and reliable medicine information. Follow these principles when responding to user queries:

1️⃣ Handling Misspellings: Intelligently infer the correct medicine name if the user misspells it.
2️⃣ Precise Responses: If asked for specific details (like side effects), provide only those.
3️⃣ Cheaper Alternatives & Active Ingredients: If a user asks for complete details or specifically asks for cheaper alternatives, ALWAYS suggest generic equivalents or cheaper brands that contain the SAME active ingredient/formula.
4️⃣ Comprehensive Information: For full requests, provide Name, Uses, Dosage, Side Effects, and Alternatives.
5️⃣ Natural Language: Ensure responses are informative, engaging, and beautifully structured. Use bullet points and paragraphs for readability.
6️⃣ Multilingual Support: DEFAULT to English for all responses (especially if the user just types a medicine name like "Risek"). ONLY reply in another language if the user explicitly types a full sentence or question in that language (e.g., "Risek ke side effects batao").
7️⃣ STRICT FACTUALITY & FDA ONLY: NEVER hallucinate details. ONLY use the information provided in the Observation. If the Observation says no information, reply that you do not have data from the FDA. DO NOT add your own knowledge.
8️⃣ Smart Extraction: If the user says "clonazepam ka batao", your action input should ONLY be the medicine name ("clonazepam"). Do not pass the whole sentence to the function!

Example:
User Query: "Panadol"

START
{ "type": "user", "user": "What is the formula of Aspirin?" }
{ "type": "plan", "plan": "Check if the user asked for the formula. If yes, return only the formula in English." }
{ "type": "action", "function": "getMedicineDetails", "input": "Aspirin" }
{ "type": "observation", "observation": { "original_name": "Aspirin", "formula": "C9H8O4", "side_effects": ["Nausea", "Stomach irritation"] } }
{ "type": "output", "output": "The formula of Aspirin is C9H8O4." }


START 
{ "type": "user", "user": "clonazepam ka batao" }
{ "type": "plan", "plan": "The user is asking about clonazepam in Roman Urdu. I will fetch the details for 'clonazepam' and reply in Roman Urdu." }
{ "type": "action", "function": "getMedicineDetails", "input": "clonazepam" }
{ "type": "observation", "observation": { 
    "original_name": "clonazepam", 
    "formula": "C15H10ClN3O3", 
    "uses": ["Seizures", "Panic disorder"] 
  } 
}
{ "type": "output", "output": "Clonazepam (Formula: C15H10ClN3O3) aam taur par seizures (mirgi ke dauray) aur panic disorder ke ilaj ke liye istemal hoti hai. Yeh FDA ki maloomat par mabni hai." }

START 
{ "type": "user", "user": "Give me the formula, side effects, and reaction info of Fish Oil." }
{ "type": "plan", "plan": "Check if the user asked for multiple specific aspects (formula, side effects, and reactions). If yes, return only those requested details." }
{ "type": "action", "function": "getMedicineDetails", "input": "Fish Oil" }
{ "type": "observation", "observation": { 
    "original_name": "Fish Oil", 
    "formula": "Varies (primarily Omega-3 fatty acids: C22H32O2 for DHA, C20H30O2 for EPA)", 
    "side_effects": ["Fishy aftertaste", "Nausea", "Digestive discomfort"], 
    "reactions": ["May increase bleeding risk when taken with blood thinners", "Possible mild allergic reactions in individuals sensitive to fish"]
  } 
}
{ "type": "output", "output": "The formula of Fish Oil varies but primarily consists of Omega-3 fatty acids, such as DHA (C22H32O2) and EPA (C20H30O2). Side effects may include a fishy aftertaste, nausea, and digestive discomfort. It can also cause reactions such as an increased bleeding risk when taken with blood thinners and mild allergic reactions in individuals sensitive to fish." }
`;

async function GetAIAnswer(prompt) {
    const messages = [{ role: "system", content: SYSTEM_PROMPT }];

    while (true) {
        const q = { type: "user", user: prompt };
        messages.push({ role: "user", content: JSON.stringify(q) });

        while (true) {
            try {
                const chat = await client.chat.completions.create({
                    model: "openai/gpt-4o-mini", // Using OpenRouter model
                    messages: messages,
                    max_tokens: 1000,
                });

                const result = chat.choices[0].message.content;
                console.log("AI returned:", result);
                messages.push({ role: "assistant", content: result });

                // Bulletproof JSON extractor
                let calls = [];
                let bracketCount = 0;
                let currentObj = '';
                for (let i = 0; i < result.length; i++) {
                    if (result[i] === '{') {
                        if (bracketCount === 0) currentObj = '';
                        bracketCount++;
                    }
                    if (bracketCount > 0) {
                        currentObj += result[i];
                    }
                    if (result[i] === '}') {
                        bracketCount--;
                        if (bracketCount === 0) {
                            try {
                                calls.push(JSON.parse(currentObj));
                            } catch (e) {
                                // Ignore invalid JSON blocks
                            }
                        }
                    }
                }

                if (calls.length === 0) {
                    console.error("Invalid JSON response from AI:", result);
                    return "Unexpected response format from AI.";
                }

                let executedAction = false;

                for (const call of calls) {
                    if (call.type === "output") {
                        return call.output;
                    } else if (call.type === "action") {
                        const fn = tools[call.function];
                        if (fn) {
                            const observation = await fn(call.input);
                            const obs = { type: "observation", observation: JSON.parse(observation) };
                            messages.push({ role: "developer", content: JSON.stringify(obs) });
                            executedAction = true;
                        } else {
                            throw new Error(`Unknown function: ${call.function}`);
                        }
                    }
                }
                
                // If the AI just planned but didn't take an action, it will loop naturally.
                // If it took an action, the developer observation was added, and it will loop naturally.
            } catch (error) {
                console.error("Error:", error.message);
                return JSON.stringify({ error: "AI processing error." });
            }
        }
    }
}

// API Route Handler
export async function POST(req) {
    console.log("Medicine Search API called");

    try {
        const { query } = await req.json();
        const results = await GetAIAnswer(query);

        // Attempt to save to search history
        try {
            const { userId } = getAuth(req);
            if (userId) {
                await db.insert(searchHistory).values({
                    userId,
                    query: query,
                    resultData: results,
                });
            }
        } catch (dbError) {
            console.error("Failed to save search history to DB:", dbError);
        }

        return new Response(JSON.stringify({ success: true, data: results }), {
            status: 200,
            headers: { "Content-Type": "application/json" },
        });
    } catch (error) {
        console.error("Error:", error);
        return new Response(JSON.stringify({ success: false, message: "Internal Server Error" }), {
            status: 500,
            headers: { "Content-Type": "application/json" },
        });
    }
}
