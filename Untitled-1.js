// server.js
const express = require('express');
const cors = require('cors');

const app = express();
const port = 3001;

// CORS: Allow all for development, or specify origin in production
app.use(cors());
// Parse JSON body requests (required for POST)
app.use(express.json());

// Suspicious URL patterns
const suspiciousPatterns = [
  'bit.ly', 'tinyurl', 'shortened',
  'phishing', 'malware', 'virus',
  'free-money', 'click-here', 'urgent',
  'suspicious-domain.com'
];

// Pattern check function
function checkSuspiciousPatterns(url) {
  return suspiciousPatterns.some(pattern =>
    url.toLowerCase().includes(pattern)
  );
}

// Risk score algorithm
function calculateRiskScore(url) {
  let score = 0;
  if (!url.startsWith('https://')) score += 30;
  if (checkSuspiciousPatterns(url)) score += 50;
  if (/[^\w\-\.\/\:\?=&]/.test(url)) score += 20;
  score += Math.floor(Math.random() * 20);
  return Math.min(score, 100);
}

// Status rendering
function getStatus(riskScore) {
  if (riskScore < 30) {
    return {
      status: 'Safe',
      color: 'green',
      icon: '✅',
      recommendation: 'This link appears to be safe to visit.'
    };
  } else if (riskScore < 70) {
    return {
      status: 'Caution',
      color: 'yellow',
      icon: '⚠',
      recommendation: 'Exercise caution when visiting this link.'
    };
  } else {
    return {
      status: 'High Risk',
      color: 'red',
      icon: '🚨',
      recommendation: 'This link appears suspicious. Avoid clicking.'
    };
  }
}

// POST /scanLink route
app.post('/scanLink', (req, res) => {
  const { url } = req.body;
  if (!url || typeof url !== 'string') {
    return res.status(400).json({ error: 'Invalid URL' });
  }

  const isSuspicious = checkSuspiciousPatterns(url);
  const riskScore = calculateRiskScore(url);
  const statusData = getStatus(riskScore);

  res.json({
    url,
    isSuspicious,
    riskScore,
    ...statusData
  });
});

// Listen on port
app.listen(port, () => {
  console.log('LinkGuard backend running at http://localhost:${port}');
});