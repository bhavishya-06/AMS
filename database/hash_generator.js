/**
 * Password Hash Generator
 * 
 * Use this script to generate password hashes for new teachers and students
 * 
 * Usage:
 *   node database/hash_generator.js
 * 
 * Then copy the generated hash and paste it into insert_users.sql
 */

const bcrypt = require('bcryptjs');

// List of passwords you want to hash
const passwords = [
  'teacher123',  // Default teacher password
  'student123',  // Default student password
  'password123', // Example: Change this to your desired password
  'mypassword'   // Example: Change this to your desired password
];

console.log('='.repeat(60));
console.log('PASSWORD HASH GENERATOR');
console.log('='.repeat(60));
console.log('');

passwords.forEach((password, index) => {
  const hash = bcrypt.hashSync(password, 10);
  console.log(`Password "${password}":`);
  console.log(`Hash: ${hash}`);
  console.log('');
});

console.log('='.repeat(60));
console.log('Copy the hash above and paste it into insert_users.sql');
console.log('='.repeat(60));

