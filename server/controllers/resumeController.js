// --- controllers/resumeController.js ---

const Resume = require('../models/resumeModel');
const path = require('path');
const fs = require('fs');
const pdf = require('pdf-parse');
const mammoth = require('mammoth');
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Helper function to read file content
const readAndParseDocument = async (filePath, fileType) => {
    if (fileType === '.pdf') {
        const dataBuffer = fs.readFileSync(filePath);
        const data = await pdf(dataBuffer);
        return data.text;
    } else if (fileType === '.docx') {
        const result = await mammoth.extractRawText({ path: filePath });
        return result.value;
    }
    return '';
};

exports.uploadResume = async (req, res) => {
    try {
        console.log('--- Starting resume upload ---');
        
        // 1. Validation
        if (!req.file) return res.status(400).json({ error: 'No file uploaded.' });
        const { userId, jobDescription } = req.body;
        if (!userId || !jobDescription) {
            return res.status(400).json({ error: 'Missing userId or jobDescription.' });
        }

        const originalResumePath = req.file.path;
        const fileExtension = path.extname(req.file.originalname).toLowerCase();

        // 2. Read File
        const originalResumeText = await readAndParseDocument(originalResumePath, fileExtension);
        if (!originalResumeText) {
            return res.status(400).json({ error: 'Could not extract text from file.' });
        }

        // 3. Setup Gemini SDK
        const geminiApiKey = process.env.GEMINI_API_KEY;
        if (!geminiApiKey) throw new Error('GEMINI_API_KEY missing in .env');

        const genAI = new GoogleGenerativeAI(geminiApiKey);
        
        // --- USING YOUR AVAILABLE MODEL: gemini-2.5-flash ---
        const model = genAI.getGenerativeModel({ 
            model: "gemini-2.5-flash", 
            generationConfig: { responseMimeType: "application/json" }
        });

        const prompt = `
        You are an expert resume writer.
        Job Description: ${jobDescription}
        Resume Text: ${originalResumeText}

        Task:
        1. Rewrite "Professional Summary" and "Projects" to align with the JD.
        2. Keep other sections (Contact, Skills, etc.) exactly as provided in the "Resume Text".
        3. Provide an ATS score (0-100) and 3-5 improvement suggestions.
        4. Return ONLY a JSON object with these keys: contact, professionalSummary, skills, education, experience, projects, certifications, leadershipAndAchievements, atsScore, suggestions.
        `;

        console.log('3. Sending to Gemini 2.5 Flash...');
        const result = await model.generateContent(prompt);
        const response = await result.response;
        let text = response.text();

        // Cleanup markdown if present
        text = text.replace(/```json/g, '').replace(/```/g, '').trim();
        const rewrittenContent = JSON.parse(text);

        // 4. Save to DB
        const newResumeEntry = new Resume({
            userId,
            originalResumeUrl: originalResumePath,
            jobDescription,
            customizedResumeData: rewrittenContent,
        });
        await newResumeEntry.save();

        console.log('4. Success! Sending response.');
        res.status(201).json({
            message: 'Resume optimized successfully.',
            resumeId: newResumeEntry._id,
            customizedResumeData: rewrittenContent,
        });

    } catch (err) {
        console.error('--- Server Error ---');
        console.error(err);
        if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
        res.status(500).json({ error: 'AI Processing Failed. See console logs.' });
    }
};