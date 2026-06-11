const axios = require('axios');

const loginUrl = 'http://localhost:5000/api/auth/login';
const testEmail = 'teststudent@example.com';
const testPassword = process.env.TEST_USER_PASSWORD || '';

async function testRateLimit() {
  for (let i = 1; i <= 5; i++) {
    try {
      const response = await axios.post(loginUrl, {
        email: testEmail,
        password: testPassword
      });
      console.log(`Attempt ${i}:`, response.data);
    } catch (error) {
      if (error.response) {
        console.log(`Attempt ${i}:`, error.response.data);
      } else {
        console.log(`Attempt ${i}:`, error.message);
      }
    }
  }
}

testRateLimit();
