

const API_URL = 'http://localhost:3000/auth/register';

const users = [
  { username: 'testuser1', email: 'test1@example.com', password: 'password123' },
  { username: 'testuser2', email: 'test2@example.com', password: 'password123' },
];

async function seed() {
  console.log('Seeding users...');
  for (const user of users) {
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(user),
      });

      if (!response.ok) {
        if (response.status === 409 || response.status === 400) {
          console.log(`User ${user.username} might already exist or request is invalid (${response.status})`);
        } else {
          console.error(`Failed to create ${user.username}:`, await response.text());
        }
      } else {
        console.log(`Successfully created: ${user.username}`);
      }
    } catch (error) {
      console.error(`Error creating ${user.username}:`, error.message);
    }
  }
  console.log('Seed completed.');
}

seed();
