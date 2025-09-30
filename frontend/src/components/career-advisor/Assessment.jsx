import React, { useState } from 'react';
import { ChevronRight } from 'lucide-react';

// Sample questions for the assessment
const questions = [
  {
    id: 1,
    category: 'Current Position',
    question: 'What is your current job title?',
    options: ['Software Developer', 'Frontend Engineer', 'Backend Engineer', 'Full Stack Developer', 'Other'],
  },
  {
    id: 2,
    category: 'Current Position',
    question: 'Which technologies do you primarily work with in your current role?',
    options: ['Legacy Systems (.NET, Java EE)', 'Modern Backend (Node.js, Python)', 'Modern Frontend (React, Vue)', 'Full Stack JavaScript', 'Other'],
  },
  {
    id: 3,
    category: 'Career Goals',
    question: 'What is your primary career goal?',
    options: ['Join a Big Tech company', 'Move to a startup', 'Become a technical lead', 'Switch to a different tech stack', 'Freelance/independent work'],
  }
];

const Assessment = ({ onComplete }) => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});

  const handleOptionSelect = (option) => {
    // Save the answer
    setAnswers({
      ...answers,
      [questions[currentQuestion].id]: option
    });

    // Move to next question or complete
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      // Assessment complete
      onComplete(answers);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleSkip = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      // Assessment complete
      onComplete(answers);
    }
  };

  return (
    <div className="p-8 max-w-2xl mx-auto relative">
      {/* Decorative elements specific to assessment page */}
      <div className="absolute -top-10 -right-10 h-32 w-32 rounded-full bg-blue-100 opacity-20 pointer-events-none"></div>
      <div className="absolute bottom-20 -left-20 h-40 w-40 rounded-full bg-blue-100 opacity-20 pointer-events-none"></div>
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-medium">Career Situation Assessment</h2>
          <span className="text-xs text-gray-500">Question {currentQuestion + 1} of {questions.length}</span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-1">
          <div 
            className="bg-blue-600 h-1 rounded-full transition-all duration-300" 
            style={{ width: `${(currentQuestion + 1) / questions.length * 100}%` }}
          ></div>
        </div>
      </div>
      
      <div className="bg-white rounded-lg shadow-sm overflow-hidden relative">
        {/* Card decorative elements */}
        <div className="absolute -top-3 -left-3 h-10 w-10 rounded-full bg-[#FFF9E6] opacity-40 pointer-events-none"></div>
        <div className="absolute -bottom-3 -right-3 h-12 w-12 rounded-full bg-[#FFF9E6] opacity-50 pointer-events-none"></div>
        <div className="p-6">
          <div className="inline-block px-2 py-0.5 bg-blue-50 text-blue-700 text-xs font-medium rounded-md mb-3">
            {questions[currentQuestion].category}
          </div>
          
          <h2 className="text-base font-medium mb-5">
            {questions[currentQuestion].question}
          </h2>
          
          <div className="space-y-2">
            {questions[currentQuestion].options.map((option, index) => (
              <button
                key={index}
                className="w-full text-left p-3 border border-gray-200 rounded-md hover:bg-blue-50 hover:border-blue-300 transition-colors flex justify-between items-center text-sm"
                onClick={() => handleOptionSelect(option)}
              >
                <span>{option}</span>
                <ChevronRight size={16} className="text-gray-400" />
              </button>
            ))}
          </div>
        </div>
        
        <div className="bg-gray-50 px-6 py-3 flex justify-between items-center text-xs">
          <button 
            onClick={handlePrevious}
            className={`text-gray-500 ${currentQuestion > 0 ? 'hover:text-gray-700' : 'opacity-50 cursor-not-allowed'}`}
            disabled={currentQuestion === 0}
          >
            Previous
          </button>
          
          <button 
            onClick={handleSkip}
            className="text-blue-600 hover:text-blue-800"
          >
            {currentQuestion < questions.length - 1 ? 'Skip' : 'Complete'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Assessment;