import { useState } from 'react';

const AptitudeRound = ({ round }) => {
    const [answers, setAnswers] = useState({});
    const [submitted, setSubmitted] = useState(false);
    const [score, setScore] = useState(0);

    const questions = round.quiz_questions || [];
    const passingScore = Math.ceil(questions.length * 0.6); // 60% to pass

    // When user selects an option
    const handleOptionSelect = (questionIndex, optionIndex) => {
        if (submitted) return; // don't allow changes after submit
        setAnswers({
            ...answers,
            [questionIndex]: optionIndex,
        });
    };

    // When user clicks Submit
    const handleSubmit = () => {
        let correct = 0;
        questions.forEach((q, index) => {
            if (answers[index] === q.correct_answer) {
                correct++;
            }
        });
        setScore(correct);
        setSubmitted(true);
    };

    // Reset the quiz
    const handleRetry = () => {
        setAnswers({});
        setSubmitted(false);
        setScore(0);
    };

    return (
        <div>
            {/* Quiz Header */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 mb-6">
                <h2 className="text-xl font-bold text-gray-800">Aptitude Test</h2>
                <p className="text-sm text-[var(--theme-text-muted)] mt-1">
                    {questions.length} Questions • Pass mark: {passingScore}/{questions.length} (60%)
                </p>
            </div>

            {/* Questions */}
            {questions.map((q, qIndex) => {
                const userAnswer = answers[qIndex];
                const isCorrect = submitted && userAnswer === q.correct_answer;
                const isWrong = submitted && userAnswer !== undefined && userAnswer !== q.correct_answer;

                return (
                    <div
                        key={qIndex}
                        className={`bg-white rounded-xl shadow-sm border p-5 mb-4 transition-colors ${submitted
                                ? isCorrect
                                    ? 'border-green-300 bg-green-50'
                                    : isWrong
                                        ? 'border-red-300 bg-red-50'
                                        : 'border-gray-100'
                                : 'border-gray-100'
                            }`}
                    >
                        {/* Question */}
                        <p className="font-semibold text-gray-800 mb-3">
                            <span className="text-blue-500 mr-2">Q{qIndex + 1}.</span>
                            {q.question}
                        </p>

                        {/* Options */}
                        <div className="space-y-2">
                            {q.options.map((option, oIndex) => {
                                const isSelected = userAnswer === oIndex;
                                const isCorrectOption = submitted && oIndex === q.correct_answer;

                                return (
                                    <label
                                        key={oIndex}
                                        className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer border transition-colors ${submitted
                                                ? isCorrectOption
                                                    ? 'border-green-400 bg-green-100 text-green-800'
                                                    : isSelected
                                                        ? 'border-red-400 bg-red-100 text-red-800'
                                                        : 'border-gray-200 text-[var(--theme-text-muted)]'
                                                : isSelected
                                                    ? 'border-blue-400 bg-blue-50 text-blue-800'
                                                    : 'border-gray-200 hover:bg-gray-50 text-gray-700'
                                            }`}
                                    >
                                        <input
                                            type="radio"
                                            name={`question-${qIndex}`}
                                            checked={isSelected}
                                            onChange={() => handleOptionSelect(qIndex, oIndex)}
                                            disabled={submitted}
                                            className="accent-blue-500"
                                        />
                                        <span className="text-sm">{option}</span>
                                        {submitted && isCorrectOption && (
                                            <span className="ml-auto text-green-600 text-sm font-medium">✓ Correct</span>
                                        )}
                                        {submitted && isSelected && !isCorrectOption && (
                                            <span className="ml-auto text-red-600 text-sm font-medium">✗ Wrong</span>
                                        )}
                                    </label>
                                );
                            })}
                        </div>
                    </div>
                );
            })}

            {/* Submit / Result */}
            {!submitted ? (
                <button
                    onClick={handleSubmit}
                    disabled={Object.keys(answers).length < questions.length}
                    className={`w-full py-3 rounded-xl font-semibold text-white transition-colors ${Object.keys(answers).length < questions.length
                            ? 'bg-gray-300 cursor-not-allowed'
                            : 'bg-blue-500 hover:bg-blue-600 cursor-pointer'
                        }`}
                >
                    Submit Test ({Object.keys(answers).length}/{questions.length} answered)
                </button>
            ) : (
                <div className={`p-6 rounded-xl text-center ${score >= passingScore ? 'bg-green-100 border border-green-300' : 'bg-red-100 border border-red-300'
                    }`}>
                    <p className="text-3xl font-bold mb-2">
                        {score >= passingScore ? '🎉' : '😔'}
                    </p>
                    <p className="text-xl font-bold">
                        {score >= passingScore ? 'Passed!' : 'Failed'}
                    </p>
                    <p className="text-lg mt-1">
                        Score: <span className="font-bold">{score}/{questions.length}</span>
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                        {score >= passingScore
                            ? 'Congratulations! You cleared the aptitude round.'
                            : `You need at least ${passingScore} correct answers to pass.`
                        }
                    </p>
                    <button
                        onClick={handleRetry}
                        className="mt-4 px-6 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors cursor-pointer"
                    >
                        Retry Quiz
                    </button>
                </div>
            )}
        </div>
    );
};

export default AptitudeRound;
