async function test() {
  try {
    // 1. login 
    console.log('Logging in...');
    const loginRes = await fetch('http://localhost:3000/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'testuser1',
        password: 'password123'
      })
    });
    const loginData = await loginRes.json();
    const token = loginData.access_token;
    console.log('Token acquired:', token.slice(0, 10) + '...');

    // 2. create thread
    console.log('Creating forum post...');
    const threadRes = await fetch('http://localhost:3000/forum/threads', {
      method: 'POST',
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        title: 'Test Post from script',
        content: 'This is a test content'
      })
    });

    const threadData = await threadRes.json();
    console.log('HTTP Status:', threadRes.status);
    console.log('Success!', threadData);
  } catch (err) {
    console.error('ERROR:', err.message);
  }
}

test();
