// server/scripts/importDenso.js
const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const mongoose = require('mongoose');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
require('dotenv').config({ path: path.join(__dirname, '../../ai-engine/.env') });

const { GoogleGenerativeAI } = require('@google/generative-ai');
const Company = require('../models/Company');
const Experience = require('../models/Experience');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

const CSV_FILE_PATH = path.join(__dirname, '../../Interview Experience & Data Collection Form (Interv) (Responses) - Form Responses 1.csv');

const CLEANUP_PROMPT = `
You are an expert data parsing AI. You will receive a messy paragraph written by a student describing their interview experience.
Your job is to read it carefully and extract the specific details into a clean JSON structure.

If the student wrote something like "mentioned above" for a field, ignore it and look for the answer in the main detailed experience paragraph.

Extract the data into this EXACT JSON structure format:
{
  "round_breakdown": [
    {
      "round_name": "Name of the round (e.g. Online Assessment, HR Interview)",
      "description": "Clean, brief description of what happened in this round."
    }
  ],
  "project_focus": "What did they ask about the student's projects?",
  "hr_questions": ["question 1", "question 2"],
  "technical_questions": ["question 1", "question 2"]
}

Return ONLY VALID JSON. No markdown backticks, no extra text.
`;

async function cleanTextWithAI(rawText) {
    console.log("Sending data to Gemini AI for cleanup...");
    try {
        const result = await model.generateContent({
            contents: [
                { role: 'user', parts: [{ text: CLEANUP_PROMPT + "\n\nRAW TEXT TO PARSE:\n" + rawText }] }
            ],
            generationConfig: {
                temperature: 0.1,
            }
        });

        let responseText = result.response.text().trim();
        // Remove markdown formatting if Gemini added it
        if (responseText.startsWith('```json')) {
            responseText = responseText.replace(/^```json/i, '').replace(/```$/, '').trim();
        } else if (responseText.startsWith('```')) {
            responseText = responseText.replace(/^```/, '').replace(/```$/, '').trim();
        }

        return JSON.parse(responseText);
    } catch (e) {
        console.error("AI Cleanup failed:", e);
        return null;
    }
}

async function run() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to MongoDB.");

        const results = [];

        // 1. Parse the CSV
        fs.createReadStream(CSV_FILE_PATH)
            .pipe(csv())
            .on('data', (data) => results.push(data))
            .on('end', async () => {

                // 2. Filter for Denso
                const targetRow = results.find(row => row['Company Name'] && row['Company Name'].toLowerCase().includes('denso'));

                if (!targetRow) {
                    console.log("Denso row not found in CSV.");
                    process.exit(0);
                }

                console.log("Found Denso row! Processing...");

                // Find or create Company in DB
                let company = await Company.findOne({ name: { $regex: /denso/i } });
                if (!company) {
                    company = await Company.create({
                        name: "Denso",
                        description: "Global automotive components manufacturer.",
                        is_off_campus: false,
                        visiting_ymca: true,
                    });
                }

                // 3. Prepare the massive text blob to send to AI
                const rawExperienceBlobs = `
Round Breakdown Submitted: ${targetRow['Please provide a brief description of what was asked in each round.\n\nFor Example:- \nRound1 -> Online Aptitude\nRound2 -> DSA\nRound3 -> Interview']}
Project Focus Submitted: ${targetRow["The 'Project' Question: If asked about projects, what specific parts did the interviewer focus on?"]}
Main Experience Submitted: ${targetRow['Interview Experience Details']}
`;

                // 4. Use AI to extract clean JSON
                const cleanData = await cleanTextWithAI(rawExperienceBlobs);
                if (!cleanData) {
                    console.error("Failed to get clean data from AI. Exiting.");
                    process.exit(1);
                }

                // 5. Save to Database
                const newExp = new Experience({
                    company_name: targetRow['Company Name'],
                    company_id: company._id,
                    role: targetRow['Role/Designation (e.g., SDE Intern, SDE-1, Associate Engineer)'],
                    type: targetRow['Recruitment Type'] || 'On-campus',
                    location: targetRow['Location of the Role (e.g., Gurgaon, Noida, Remote, Bangalore)'],
                    stipend_or_ctc: targetRow['Stipend/CTC Offered (Optional)'],
                    num_rounds: parseInt(targetRow['Number of Rounds']) || 0,
                    details: cleanData,
                    difficultyLevel: parseInt(targetRow['Overall Difficulty Level of the Interview Process']) || 5,
                    pro_tip: targetRow["One 'Pro-Tip' for Juniors preparing for this company/role."],
                    resources_used: targetRow['Preparation Resources'],
                    pass_out_year: targetRow['Pass out Year'],
                    branch: targetRow['Branch'],
                    raw_experience_text: rawExperienceBlobs
                });

                await newExp.save();
                console.log("Successfully cleaned and imported experience for Denso!");

                process.exit(0);
            });
    } catch (err) {
        console.error("Error:", err);
        process.exit(1);
    }
}

run();
