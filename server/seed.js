const mongoose = require('mongoose');
const dns = require('dns');
const dotenv = require('dotenv');

dotenv.config();

// Use Google DNS (same fix as server.js for restricted networks)
dns.setServers(['8.8.8.8', '8.8.4.4']);

const Company = require('./models/Company');
const Round = require('./models/Round');

async function seed() {
    try {
        // Connect to MongoDB
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log(`MongoDB Connected: ${conn.connection.host}`);

        // Clear existing data
        await Company.deleteMany({});
        await Round.deleteMany({});
        console.log('Cleared existing data.');

        // Create the Samsung R&D company
        const company = await Company.create({
            name: 'Samsung R&D',
            logo: 'https://cdn.worldvectorlogo.com/logos/samsung-8.svg',
            visiting_ymca: true,
            description: 'Samsung R&D Institute India is a premier research and development center focused on cutting-edge technology innovations.',
        });
        console.log(`Created company: ${company.name} (${company._id})`);

        // Create Round 1 — Aptitude (with quiz questions)
        const round1 = await Round.create({
            company_id: company._id,
            round_order: 1,
            round_type: 'aptitude',
            resources: [
                { title: 'Aptitude Preparation Guide', link: 'https://www.indiabix.com/' },
                { title: 'Quantitative Aptitude by RS Aggarwal', link: 'https://example.com/rs-aggarwal' },
            ],
            questions: [
                { title: 'Samsung Aptitude Previous Papers', link: 'https://example.com/samsung-aptitude' },
            ],
            quiz_questions: [
                {
                    question: 'If a train travels 360 km in 4 hours, what is its speed in km/h?',
                    options: ['60 km/h', '80 km/h', '90 km/h', '100 km/h'],
                    correct_answer: 2,  // 90 km/h
                },
                {
                    question: 'What is 25% of 240?',
                    options: ['48', '50', '60', '72'],
                    correct_answer: 2,  // 60
                },
                {
                    question: 'A shopkeeper sells an article at 20% profit. If the cost price is Rs. 500, what is the selling price?',
                    options: ['Rs. 550', 'Rs. 600', 'Rs. 650', 'Rs. 700'],
                    correct_answer: 1,  // Rs. 600
                },
                {
                    question: 'If 5x + 3 = 28, what is the value of x?',
                    options: ['3', '4', '5', '6'],
                    correct_answer: 2,  // x = 5
                },
                {
                    question: 'Two numbers are in the ratio 3:5. If their sum is 64, find the larger number.',
                    options: ['24', '30', '36', '40'],
                    correct_answer: 3,  // 40
                },
            ],
        });
        console.log(`Created Round ${round1.round_order}: ${round1.round_type} (${round1.quiz_questions.length} quiz questions)`);

        // Create Round 2 — DSA
        const round2 = await Round.create({
            company_id: company._id,
            round_order: 2,
            round_type: 'dsa',
            resources: [
                { title: 'Striver SDE Sheet', link: 'https://takeuforward.org/interviews/strivers-sde-sheet-top-coding-interview-problems/' },
                { title: 'NeetCode 150', link: 'https://neetcode.io/practice' },
            ],
            questions: [
                { title: 'Samsung DSA Previous Year Questions', link: 'https://example.com/samsung-dsa' },
                { title: 'Graph BFS/DFS Problems', link: 'https://example.com/graph-problems' },
            ],
        });
        console.log(`Created Round ${round2.round_order}: ${round2.round_type}`);

        // Create Round 3 — AI Interview
        const round3 = await Round.create({
            company_id: company._id,
            round_order: 3,
            round_type: 'ai_interview',
            resources: [
                { title: 'How to Ace Technical Interviews', link: 'https://example.com/interview-tips' },
                { title: 'STAR Method for Behavioral Questions', link: 'https://example.com/star-method' },
            ],
            questions: [],
        });
        console.log(`Created Round ${round3.round_order}: ${round3.round_type}`);

        // Link the rounds to the company
        company.rounds = [round1._id, round2._id, round3._id];
        await company.save();
        console.log('Linked rounds to company.');

        console.log('\n Seed complete! Check your MongoDB Atlas dashboard.');
        process.exit(0);
    } catch (error) {
        console.error('Seed failed:', error.message);
        process.exit(1);
    }
}

seed();
