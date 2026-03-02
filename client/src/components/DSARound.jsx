import { useState } from 'react';
import Editor from '@monaco-editor/react';
import axios from 'axios';

// Read from .env (Vite exposes VITE_ prefixed vars via import.meta.env)
const JUDGE0_API_KEY = import.meta.env.VITE_JUDGE0_API_KEY;
const JUDGE0_HOST = import.meta.env.VITE_JUDGE0_HOST;

// Judge0 language IDs
const languageMap = {
    javascript: { id: 63, name: 'JavaScript (Node.js)' },
    python: { id: 71, name: 'Python 3' },
    cpp: { id: 54, name: 'C++ (GCC)' },
    java: { id: 62, name: 'Java (OpenJDK)' },
};

// Dummy DSA problem (later you'll fetch from the API)
const dummyProblem = {
    title: 'Two Sum',
    difficulty: 'Easy',
    description:
        'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target. You may assume that each input would have exactly one solution, and you may not use the same element twice.',
    examples: [
        {
            input: 'nums = [2, 7, 11, 15], target = 9',
            output: '[0, 1]',
            explanation: 'Because nums[0] + nums[1] == 9, we return [0, 1].',
        },
        {
            input: 'nums = [3, 2, 4], target = 6',
            output: '[1, 2]',
            explanation: 'Because nums[1] + nums[2] == 6, we return [1, 2].',
        },
    ],
    constraints: [
        '2 ≤ nums.length ≤ 10⁴',
        '-10⁹ ≤ nums[i] ≤ 10⁹',
        '-10⁹ ≤ target ≤ 10⁹',
        'Only one valid answer exists.',
    ],
};

const defaultCode = `function twoSum(nums, target) {
    // Write your code here
    
}

// Test it out:
console.log(twoSum([2, 7, 11, 15], 9));`;

const DSARound = ({ round }) => {
    const [code, setCode] = useState(defaultCode);
    const [output, setOutput] = useState('');
    const [isRunning, setIsRunning] = useState(false);
    const [language, setLanguage] = useState('javascript');

    const problem = dummyProblem;

    const handleEditorChange = (value) => {
        setCode(value || '');
    };

    // ========== JUDGE0 API: Run Code ==========
    const handleRun = async () => {
        setIsRunning(true);
        setOutput('> Sending code to Judge0...\n');

        try {
            const langId = languageMap[language].id;

            // POST to Judge0 — submit the code
            const response = await axios.post(
                `https://${JUDGE0_HOST}/submissions?base64_encoded=false&wait=true`,
                {
                    source_code: code,
                    language_id: langId,
                    stdin: '',  // no input for now
                },
                {
                    headers: {
                        'Content-Type': 'application/json',
                        'X-RapidAPI-Key': JUDGE0_API_KEY,
                        'X-RapidAPI-Host': JUDGE0_HOST,
                    },
                }
            );

            const result = response.data;

            // Build the output string from the Judge0 response
            let outputText = `> ${languageMap[language].name}\n\n`;

            if (result.compile_output) {
                outputText += `⚠️ Compilation Output:\n${result.compile_output}\n\n`;
            }

            if (result.stderr) {
                outputText += `❌ Error:\n${result.stderr}\n`;
            } else if (result.stdout) {
                outputText += `Output:\n${result.stdout}\n`;
            } else {
                outputText += '(No output)\n';
            }

            // Add execution stats
            if (result.time) {
                outputText += `\n⏱ Time: ${result.time}s | Memory: ${result.memory} KB`;
            }

            // Show status
            if (result.status) {
                const statusEmoji = result.status.id === 3 ? '✅' : '❌';
                outputText += `\n${statusEmoji} Status: ${result.status.description}`;
            }

            setOutput(outputText);
        } catch (error) {
            if (error.response && error.response.status === 401) {
                setOutput(
                    '❌ API Key Error!\n\n' +
                    'You need to add your RapidAPI key.\n\n' +
                    '1. Go to https://rapidapi.com/judge0-official/api/judge0-ce\n' +
                    '2. Subscribe to the free tier\n' +
                    '3. Copy your API key\n' +
                    '4. Paste it in DSARound.jsx (line 6):\n' +
                    '   const JUDGE0_API_KEY = "your-key-here";'
                );
            } else {
                setOutput(`❌ Error: ${error.message}\n\nMake sure you have a valid Judge0 API key.`);
            }
        }

        setIsRunning(false);
    };

    // ========== JUDGE0 API: Submit Solution ==========
    const handleSubmit = async () => {
        setIsRunning(true);
        setOutput('> Submitting solution...\n');

        try {
            const langId = languageMap[language].id;

            // Run against multiple test inputs
            const testCases = [
                { stdin: '', expectedHint: '[0, 1]' },
            ];

            const response = await axios.post(
                `https://${JUDGE0_HOST}/submissions?base64_encoded=false&wait=true`,
                {
                    source_code: code,
                    language_id: langId,
                    stdin: '',
                },
                {
                    headers: {
                        'Content-Type': 'application/json',
                        'X-RapidAPI-Key': JUDGE0_API_KEY,
                        'X-RapidAPI-Host': JUDGE0_HOST,
                    },
                }
            );

            const result = response.data;
            let outputText = `> Submission Result\n\n`;

            if (result.stderr || result.compile_output) {
                outputText += `❌ Error:\n${result.stderr || result.compile_output}\n`;
            } else if (result.stdout) {
                outputText += `Output:\n${result.stdout}\n`;
                outputText += `\n🎉 Code executed successfully!`;
            } else {
                outputText += '(No output)\n';
            }

            if (result.time) {
                outputText += `\n⏱ Time: ${result.time}s | Memory: ${result.memory} KB`;
            }
            if (result.status) {
                const statusEmoji = result.status.id === 3 ? '✅' : '❌';
                outputText += `\n${statusEmoji} Status: ${result.status.description}`;
            }

            setOutput(outputText);
        } catch (error) {
            setOutput(`❌ Error: ${error.message}`);
        }

        setIsRunning(false);
    };

    return (
        <div className="flex gap-3 h-[calc(100vh-160px)]">
            {/* ===== LEFT COLUMN: Problem Statement ===== */}
            <div className="w-[45%] bg-white rounded-xl shadow-sm border border-gray-200 overflow-y-auto">
                {/* Problem Header */}
                <div className="sticky top-0 bg-white p-5 border-b border-gray-200 z-10">
                    <div className="flex items-center gap-3">
                        <h2 className="text-xl font-bold text-gray-900">{problem.title}</h2>
                        <span className={`text-xs px-2.5 py-1 rounded-full font-bold ${problem.difficulty === 'Easy'
                            ? 'bg-emerald-100 text-emerald-700'
                            : problem.difficulty === 'Medium'
                                ? 'bg-amber-100 text-amber-700'
                                : 'bg-red-100 text-red-700'
                            }`}>
                            {problem.difficulty}
                        </span>
                    </div>
                </div>

                {/* Problem Body */}
                <div className="p-5 space-y-5">
                    <p className="text-sm text-gray-700 leading-relaxed">{problem.description}</p>

                    {/* Examples */}
                    {problem.examples.map((ex, i) => (
                        <div key={i} className="bg-gray-50 rounded-lg p-4 border border-gray-100">
                            <p className="text-xs font-bold text-[var(--theme-text-muted)] uppercase tracking-wide mb-3">
                                Example {i + 1}
                            </p>
                            <div className="space-y-1.5 text-sm font-mono">
                                <p>
                                    <span className="text-[var(--theme-text-secondary)]">Input: </span>
                                    <span className="text-gray-800 font-semibold">{ex.input}</span>
                                </p>
                                <p>
                                    <span className="text-[var(--theme-text-secondary)]">Output: </span>
                                    <span className="text-gray-800 font-semibold">{ex.output}</span>
                                </p>
                            </div>
                            {ex.explanation && (
                                <p className="text-[var(--theme-text-muted)] text-xs mt-2 pt-2 border-t border-gray-200">
                                    💡 {ex.explanation}
                                </p>
                            )}
                        </div>
                    ))}

                    {/* Constraints */}
                    <div>
                        <p className="text-xs font-bold text-[var(--theme-text-muted)] uppercase tracking-wide mb-2">Constraints</p>
                        <ul className="space-y-1.5">
                            {problem.constraints.map((c, i) => (
                                <li key={i} className="text-sm text-gray-600 font-mono flex items-start gap-2">
                                    <span className="text-[var(--theme-text-secondary)]">•</span> {c}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>

            {/* ===== RIGHT COLUMN: Editor + Terminal ===== */}
            <div className="w-[55%] flex flex-col gap-3">
                {/* Code Editor (70%) */}
                <div className="flex-[7] bg-[#1e1e1e] rounded-xl overflow-hidden flex flex-col shadow-lg">
                    {/* Editor Header */}
                    <div className="flex items-center justify-between px-4 py-2.5 bg-[#252526] border-b border-[#3c3c3c]">
                        <div className="flex items-center gap-3">
                            <div className="flex gap-1.5">
                                <div className="w-3 h-3 rounded-full bg-[#ff5f57]"></div>
                                <div className="w-3 h-3 rounded-full bg-[#febc2e]"></div>
                                <div className="w-3 h-3 rounded-full bg-[#28c840]"></div>
                            </div>
                            <span className="text-xs text-[var(--theme-text-secondary)] font-mono">solution.js</span>
                        </div>
                        <div className="flex items-center gap-2">
                            {/* Language Selector */}
                            <select
                                value={language}
                                onChange={(e) => setLanguage(e.target.value)}
                                className="text-xs bg-[#3c3c3c] text-[var(--theme-text-secondary)] border border-[#555] rounded px-2 py-1 outline-none cursor-pointer"
                            >
                                <option value="javascript">JavaScript</option>
                                <option value="python">Python</option>
                                <option value="cpp">C++</option>
                                <option value="java">Java</option>
                            </select>
                            <button
                                onClick={handleRun}
                                disabled={isRunning}
                                className="px-3 py-1 text-xs bg-[#3c3c3c] text-green-400 rounded hover:bg-[#4a4a4a] transition-colors font-semibold cursor-pointer disabled:opacity-50 flex items-center gap-1"
                            >
                                ▶ Run
                            </button>
                            <button
                                onClick={handleSubmit}
                                disabled={isRunning}
                                className="px-3 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-500 transition-colors font-semibold cursor-pointer disabled:opacity-50"
                            >
                                Submit
                            </button>
                        </div>
                    </div>

                    {/* Monaco Editor */}
                    <div className="flex-1">
                        <Editor
                            height="100%"
                            language={language}
                            theme="vs-dark"
                            value={code}
                            onChange={handleEditorChange}
                            options={{
                                fontSize: 14,
                                fontFamily: "'Fira Code', 'Cascadia Code', 'Consolas', monospace",
                                minimap: { enabled: false },
                                scrollBeyondLastLine: false,
                                padding: { top: 16 },
                                lineNumbers: 'on',
                                roundedSelection: true,
                                automaticLayout: true,
                                tabSize: 4,
                                wordWrap: 'on',
                            }}
                        />
                    </div>
                </div>

                {/* Terminal / Output (30%) */}
                <div className="flex-[3] bg-[#1e1e1e] rounded-xl overflow-hidden flex flex-col shadow-lg">
                    {/* Terminal Header */}
                    <div className="px-4 py-2 bg-[#252526] border-b border-[#3c3c3c] flex items-center gap-2">
                        <span className="text-xs text-[var(--theme-text-secondary)] font-mono">■ Terminal</span>
                        {isRunning && (
                            <span className="text-xs text-yellow-400 animate-pulse">Running...</span>
                        )}
                    </div>

                    {/* Terminal Output */}
                    <div className="flex-1 p-4 overflow-y-auto">
                        <pre className="text-xs text-[var(--theme-text-secondary)] font-mono whitespace-pre-wrap leading-5">
                            {output || '// Click "Run" to execute your code via Judge0, or "Submit" to submit.'}
                        </pre>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DSARound;
