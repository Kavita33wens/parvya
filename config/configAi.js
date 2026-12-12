
const { GoogleGenerativeAI } = require("@google/generative-ai");
const path = require("path");

require("dotenv").config({
    path: path.join(__dirname, "..", ".env"),
});

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing in backend/.env");
}

const genAI = new GoogleGenerativeAI(apiKey);

const model = genAI.getGenerativeModel({
    model: "gemini-3.8-flash",
    generationConfig: {
        responseMimeType: "application/json",
    },
});

module.exports = { model };
