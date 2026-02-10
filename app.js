const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
app.use(express.json());

// Replace with your actual Chitkara email
const OFFICIAL_EMAIL = 'your.chitkara.email@chitkara.edu.in';

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'YOUR_API_KEY_HERE');

// Helper functions
function generateFibonacci(n) {
  if (n < 0) throw new Error('Invalid input');
  const fib = [];
  for (let i = 0; i <= n; i++) {
    if (i === 0) fib.push(0);
    else if (i === 1) fib.push(1);
    else fib.push(fib[i-1] + fib[i-2]);
  }
  return fib;
}

function getPrimes(arr) {
  return arr.filter(num => {
    if (num <= 1) return false;
    for (let i = 2; i <= Math.sqrt(num); i++) {
      if (num % i === 0) return false;
    }
    return true;
  });
}

function gcd(a, b) {
  return b === 0 ? a : gcd(b, a % b);
}

function lcm(a, b) {
  return (a * b) / gcd(a, b);
}

function calculateLCM(arr) {
  return arr.reduce((acc, num) => lcm(acc, num), 1);
}

function calculateHCF(arr) {
  return arr.reduce((acc, num) => gcd(acc, num));
}

async function getAIResponse(question) {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
    const result = await model.generateContent(question);
    const response = await result.response;
    return response.text().trim();
  } catch (error) {
    throw new Error('AI service unavailable');
  }
}

// POST /bfhl
app.post('/bfhl', async (req, res) => {
  try {
    const keys = Object.keys(req.body);
    if (keys.length !== 1) {
      return res.status(400).json({
        is_success: false,
        official_email: OFFICIAL_EMAIL,
        error: 'Exactly one key required'
      });
    }

    const key = keys[0];
    const value = req.body[key];
    let data;

    switch (key) {
      case 'fibonacci':
        if (typeof value !== 'number' || value < 0) {
          return res.status(400).json({
            is_success: false,
            official_email: OFFICIAL_EMAIL,
            error: 'Invalid fibonacci input'
          });
        }
        data = generateFibonacci(value);
        break;
      case 'prime':
        if (!Array.isArray(value) || !value.every(n => typeof n === 'number')) {
          return res.status(400).json({
            is_success: false,
            official_email: OFFICIAL_EMAIL,
            error: 'Invalid prime input'
          });
        }
        data = getPrimes(value);
        break;
      case 'lcm':
        if (!Array.isArray(value) || value.length < 2 || !value.every(n => typeof n === 'number' && n > 0)) {
          return res.status(400).json({
            is_success: false,
            official_email: OFFICIAL_EMAIL,
            error: 'Invalid lcm input'
          });
        }
        data = calculateLCM(value);
        break;
      case 'hcf':
        if (!Array.isArray(value) || value.length < 2 || !value.every(n => typeof n === 'number' && n > 0)) {
          return res.status(400).json({
            is_success: false,
            official_email: OFFICIAL_EMAIL,
            error: 'Invalid hcf input'
          });
        }
        data = calculateHCF(value);
        break;
      case 'AI':
        if (typeof value !== 'string' || value.trim() === '') {
          return res.status(400).json({
            is_success: false,
            official_email: OFFICIAL_EMAIL,
            error: 'Invalid AI input'
          });
        }
        data = await getAIResponse(value);
        break;
      default:
        return res.status(400).json({
          is_success: false,
          official_email: OFFICIAL_EMAIL,
          error: 'Invalid key'
        });
    }

    res.json({
      is_success: true,
      official_email: OFFICIAL_EMAIL,
      data: data
    });
  } catch (error) {
    res.status(500).json({
      is_success: false,
      official_email: OFFICIAL_EMAIL,
      error: error.message
    });
  }
});

// GET /health
app.get('/health', (req, res) => {
  res.json({
    is_success: true,
    official_email: OFFICIAL_EMAIL
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
