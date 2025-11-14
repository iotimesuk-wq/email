// Test script for API endpoints
// Run with: node backend/tests/api.test.js

import axios from 'axios';

const API_URL = 'http://localhost:5000/api';
let authToken = '';
let projectId = '';

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

async function test(name, fn) {
  try {
    await fn();
    log(`✓ ${name}`, 'green');
    return true;
  } catch (error) {
    log(`✗ ${name}`, 'red');
    log(`  Error: ${error.message}`, 'red');
    if (error.response) {
      log(`  Status: ${error.response.status}`, 'red');
      log(`  Data: ${JSON.stringify(error.response.data)}`, 'red');
    }
    return false;
  }
}

async function runTests() {
  log('\n🧪 Starting API Tests\n', 'blue');
  let passed = 0;
  let failed = 0;

  // Test 1: Health Check
  if (await test('Health check', async () => {
    const response = await axios.get(`${API_URL.replace('/api', '')}/health`);
    if (response.data.status !== 'ok') throw new Error('Health check failed');
  })) passed++; else failed++;

  // Test 2: Register User
  const testEmail = `test_${Date.now()}@example.com`;
  if (await test('Register new user', async () => {
    const response = await axios.post(`${API_URL}/auth/register`, {
      email: testEmail,
      password: 'test123',
      name: 'Test User',
    });
    authToken = response.data.token;
    if (!authToken) throw new Error('No token received');
  })) passed++; else failed++;

  // Test 3: Login
  if (await test('Login user', async () => {
    const response = await axios.post(`${API_URL}/auth/login`, {
      email: testEmail,
      password: 'test123',
    });
    authToken = response.data.token;
    if (!authToken) throw new Error('No token received');
  })) passed++; else failed++;

  const headers = { Authorization: `Bearer ${authToken}` };

  // Test 4: Create Project
  if (await test('Create project', async () => {
    const response = await axios.post(
      `${API_URL}/projects`,
      {
        name: 'Test Project',
        domain: 'example.com',
      },
      { headers }
    );
    projectId = response.data.id;
    if (!projectId) throw new Error('No project ID received');
  })) passed++; else failed++;

  // Test 5: Get Projects
  if (await test('Get all projects', async () => {
    const response = await axios.get(`${API_URL}/projects`, { headers });
    if (!Array.isArray(response.data)) throw new Error('Response is not an array');
    if (response.data.length === 0) throw new Error('No projects returned');
  })) passed++; else failed++;

  // Test 6: Get Single Project
  if (await test('Get single project', async () => {
    const response = await axios.get(`${API_URL}/projects/${projectId}`, { headers });
    if (response.data.id !== projectId) throw new Error('Wrong project returned');
  })) passed++; else failed++;

  // Test 7: Analyze Domain
  if (await test('Analyze domain', async () => {
    const response = await axios.get(`${API_URL}/domains/analyze/example.com`, { headers });
    if (!response.data.domain) throw new Error('No domain data returned');
  })) passed++; else failed++;

  // Test 8: Analyze Keyword
  if (await test('Analyze keyword', async () => {
    const response = await axios.post(
      `${API_URL}/keywords/analyze`,
      { keyword: 'test keyword' },
      { headers }
    );
    if (!response.data.keyword) throw new Error('No keyword data returned');
  })) passed++; else failed++;

  // Test 9: Search Keywords
  if (await test('Search keywords', async () => {
    const response = await axios.get(`${API_URL}/keywords/search?q=seo`, { headers });
    if (!Array.isArray(response.data)) throw new Error('Response is not an array');
  })) passed++; else failed++;

  // Test 10: Add Keyword to Project
  if (await test('Add keyword to project', async () => {
    const response = await axios.post(
      `${API_URL}/keywords/projects/${projectId}/keywords`,
      { keyword: 'seo tools' },
      { headers }
    );
    if (!response.data.id) throw new Error('No keyword ID returned');
  })) passed++; else failed++;

  // Test 11: Get Project Keywords
  if (await test('Get project keywords', async () => {
    const response = await axios.get(`${API_URL}/keywords/projects/${projectId}/keywords`, { headers });
    if (!Array.isArray(response.data)) throw new Error('Response is not an array');
  })) passed++; else failed++;

  // Test 12: Create Site Audit
  if (await test('Create site audit', async () => {
    const response = await axios.post(
      `${API_URL}/audits`,
      { projectId },
      { headers }
    );
    if (!response.data.id) throw new Error('No audit ID returned');
  })) passed++; else failed++;

  // Test 13: Get Project Audits
  if (await test('Get project audits', async () => {
    const response = await axios.get(`${API_URL}/audits/project/${projectId}`, { headers });
    if (!Array.isArray(response.data)) throw new Error('Response is not an array');
  })) passed++; else failed++;

  // Test 14: Get Backlinks
  if (await test('Get backlinks', async () => {
    const response = await axios.get(`${API_URL}/backlinks?url=example.com`, { headers });
    if (!response.data) throw new Error('No backlinks data returned');
  })) passed++; else failed++;

  // Test 15: Update Project
  if (await test('Update project', async () => {
    const response = await axios.put(
      `${API_URL}/projects/${projectId}`,
      { name: 'Updated Test Project' },
      { headers }
    );
    if (response.data.name !== 'Updated Test Project') throw new Error('Project not updated');
  })) passed++; else failed++;

  // Test 16: Delete Project
  if (await test('Delete project', async () => {
    await axios.delete(`${API_URL}/projects/${projectId}`, { headers });
  })) passed++; else failed++;

  // Summary
  log('\n📊 Test Summary\n', 'blue');
  log(`Total: ${passed + failed}`, 'yellow');
  log(`Passed: ${passed}`, 'green');
  log(`Failed: ${failed}`, 'red');
  log(`Success Rate: ${((passed / (passed + failed)) * 100).toFixed(1)}%\n`, 'yellow');

  process.exit(failed > 0 ? 1 : 0);
}

// Run tests
runTests().catch((error) => {
  log(`\n❌ Test suite failed: ${error.message}\n`, 'red');
  process.exit(1);
});
