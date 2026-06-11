const axios = require('axios');

const registerUrl = 'http://localhost:5000/api/auth/register';
const collegeCode = 'TESTCOLLEGE';

async function testCollegeRegistrationLimit() {
  let blocked = false;
  for (let i = 1; i <= 105; i++) {
    try {
      const response = await axios.post(registerUrl, {
        name: `Student${i}`,
        email: `student${i}@testcollege.com`,
        mobile: `99999999${i}`,
        password: process.env.TEST_USER_PASSWORD || '',
        collegeCode: collegeCode,
        securityQuestion: 'Test?',
        securityAnswer: 'Answer'
      });
      console.log(`Attempt ${i}:`, response.data.success ? 'Registered' : response.data.message);
    } catch (error) {
      if (error.response) {
        console.log(`Attempt ${i}:`, error.response.data.message);
        if (error.response.data.message.includes('Registration limit reached')) blocked = true;
      } else {
        console.log(`Attempt ${i}:`, error.message);
      }
    }
  }
  if (blocked) {
    console.log('Registration limit enforcement: SUCCESS');
  } else {
    console.log('Registration limit enforcement: FAILED');
  }
}

testCollegeRegistrationLimit();
