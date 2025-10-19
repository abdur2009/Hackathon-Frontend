// Test script to verify backend connection
const https = require('https');

const backendUrl = 'https://hackathon-backend-ecmp.onrender.com/api/health';

console.log('Testing backend connection...');
console.log('Backend URL:', backendUrl);

https.get(backendUrl, (res) => {
  let data = '';
  
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    console.log('✅ Backend is responding!');
    console.log('Response:', data);
  });
}).on('error', (err) => {
  console.error('❌ Backend connection failed:', err.message);
});
