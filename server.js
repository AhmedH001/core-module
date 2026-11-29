// Assignment 2 - Part 2: Simple CRUD API using only Node.js core modules
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'users.json');

function readUsers() {
  try {
    const parsed = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    return [];
  }
}

function writeUsers(users) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(users, null, 2));
}

function send(res, statusCode, data) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1_000_000) req.destroy();
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch (err) {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function getUserIdFromUrl(pathname) {
  const parts = pathname.split('/').filter(Boolean);
  if (parts.length === 2 && parts[0] === 'user') {
    const id = Number(parts[1]);
    return Number.isInteger(id) ? id : null;
  }
  return null;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname;

  try {
    if (pathname === '/user' && req.method === 'GET') {
      return send(res, 200, readUsers());
    }

    if (pathname === '/user' && req.method === 'POST') {
      const body = await readBody(req);
      const { name, age, email } = body;

      if (!name || age === undefined || !email) {
        return send(res, 400, { message: 'Name, age and email are required.' });
      }

      const users = readUsers();
      const normalizedEmail = String(email).toLowerCase();
      const emailExists = users.some((user) => String(user.email).toLowerCase() === normalizedEmail);

      if (emailExists) {
        return send(res, 409, { message: 'Email already exists.' });
      }

      const nextId = users.length ? Math.max(...users.map((user) => Number(user.id) || 0)) + 1 : 1;
      const newUser = { id: nextId, name, age, email };
      users.push(newUser);
      writeUsers(users);

      return send(res, 201, { message: 'User added successfully.', user: newUser });
    }

    const id = getUserIdFromUrl(pathname);
    if (id === null) {
      return send(res, 404, { message: 'Route not found.' });
    }

    const users = readUsers();
    const userIndex = users.findIndex((user) => Number(user.id) === id);

    if (req.method === 'GET') {
      if (userIndex === -1) {
        return send(res, 404, { message: 'User not found.' });
      }
      return send(res, 200, users[userIndex]);
    }

    if (req.method === 'PATCH') {
      if (userIndex === -1) {
        return send(res, 404, { message: 'User ID not found.' });
      }

      const body = await readBody(req);
      const updatedFields = [];
      const user = users[userIndex];

      if (body.name !== undefined) {
        user.name = body.name;
        updatedFields.push('name');
      }
      if (body.age !== undefined) {
        user.age = body.age;
        updatedFields.push('age');
      }
      if (body.email !== undefined) {
        const normalizedEmail = String(body.email).toLowerCase();
        const emailExists = users.some(
          (item, index) => index !== userIndex && String(item.email).toLowerCase() === normalizedEmail
        );
        if (emailExists) {
          return send(res, 409, { message: 'Email already exists.' });
        }
        user.email = body.email;
        updatedFields.push('email');
      }

      if (updatedFields.length === 0) {
        return send(res, 400, { message: 'No valid fields provided for update.' });
      }

      users[userIndex] = user;
      writeUsers(users);
      return send(res, 200, { message: `User ${updatedFields.join(' and ')} updated successfully.` });
    }

    if (req.method === 'DELETE') {
      if (userIndex === -1) {
        return send(res, 404, { message: 'User ID not found.' });
      }
      const [deletedUser] = users.splice(userIndex, 1);
      writeUsers(users);
      return send(res, 200, { message: 'User deleted successfully.', user: deletedUser });
    }

    return send(res, 405, { message: 'Method not allowed.' });
  } catch (err) {
    return send(res, 400, { message: err.message || 'Bad request' });
  }
});

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
