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
            logo: 'https://upload.wikimedia.org/wikipedia/commons/2/24/Samsung_Logo.svg',
            visiting_ymca: true,
            description: 'Samsung R&D Institute India is a premier research and development center focused on cutting-edge technology innovations.',
        });
        console.log(`Created company: ${company.name} (${company._id})`);

        // Create Round 1 — Aptitude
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
                { title: 'Probability & Permutations Practice', link: 'https://example.com/probability' },
            ],
        });
        console.log(`Created Round ${round1.round_order}: ${round1.round_type}`);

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

        // Link the rounds to the company
        company.rounds = [round1._id, round2._id];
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
