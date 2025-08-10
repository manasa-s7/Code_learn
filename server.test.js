const request = require('supertest');
const app = require('../server');

const testSummary = [];
const generateUser = (label = 'test') => `user_${label}_${Date.now()}`;

describe('CodeLearner – Server Test Suite', () => {

  /* ---------- Sanity ---------- */
  it('should export a defined Express app [Unit]', () => {
    const passed = !!app;
    testSummary.push({ Test: 'Express app defined', Type: 'Unit', Status: passed ? 'Passed' : 'Failed' });
    expect(app).toBeDefined();
  });

  it('returns 404 for unknown GET route [System]', async () => {
    const res = await request(app).get('/unknown');
    testSummary.push({ Test: 'GET unknown route', Type: 'System', Status: res.statusCode === 404 ? 'Passed' : 'Failed' });
    expect(res.statusCode).toBe(404);
  });

  /* ---------- Signup ---------- */
  it('fails signup with empty username [Integration]', async () => {
    const res = await request(app).post('/signup').send({});
    testSummary.push({ Test: 'Signup empty', Type: 'Integration', Status: res.statusCode === 400 ? 'Passed' : 'Failed' });
    expect(res.statusCode).toBe(400);
  });

  it('successfully signs up user [Integration]', async () => {
    const username = generateUser('signup');
    const res = await request(app).post('/signup').send({ username });
    testSummary.push({ Test: 'Signup success', Type: 'Integration', Status: res.body.success ? 'Passed' : 'Failed' });
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('rejects duplicate signup [Integration]', async () => {
    const username = generateUser('dup');
    await request(app).post('/signup').send({ username });
    const res = await request(app).post('/signup').send({ username });
    testSummary.push({ Test: 'Signup duplicate', Type: 'Integration', Status: !res.body.success ? 'Passed' : 'Failed' });
    expect(res.body.success).toBe(false);
  });

  /* ---------- Login ---------- */
  it('returns 404 for non-existent user [System]', async () => {
    const res = await request(app).post('/login').send({ username: 'nonexistent_user' });
    testSummary.push({ Test: 'Login fail', Type: 'System', Status: res.statusCode === 404 ? 'Passed' : 'Failed' });
    expect(res.statusCode).toBe(404);
  });

  it('logs in real user [System]', async () => {
    const username = generateUser('login');
    await request(app).post('/signup').send({ username });
    const res = await request(app).post('/login').send({ username });
    const passed = res.body.success === true && typeof res.body.progress === 'object';
    testSummary.push({ Test: 'Login success', Type: 'System', Status: passed ? 'Passed' : 'Failed' });
    expect(passed).toBe(true);
  });

  /* ---------- Progress ---------- */
  it('fails progress with missing fields [Unit]', async () => {
    const res = await request(app).post('/progress').send({});
    testSummary.push({ Test: 'Progress missing', Type: 'Unit', Status: res.statusCode === 400 ? 'Passed' : 'Failed' });
    expect(res.statusCode).toBe(400);
  });

  it('fails progress for ghost user [System]', async () => {
    const res = await request(app).post('/progress').send({
      username: 'ghost_user',
      language: 'HTML',
      lesson: 0,
      score: 2
    });
    testSummary.push({ Test: 'Progress ghost', Type: 'System', Status: res.statusCode === 404 ? 'Passed' : 'Failed' });
    expect(res.statusCode).toBe(404);
  });

  it('saves & retrieves progress [System]', async () => {
    const username = generateUser('progress');
    await request(app).post('/signup').send({ username });

    const saveRes = await request(app).post('/progress').send({
      username,
      language: 'HTML',
      lesson: 0,
      score: 3
    });
    expect(saveRes.body.success).toBe(true);

    const loginRes = await request(app).post('/login').send({ username });
    const valid = loginRes.body.progress?.HTML?.[0]?.score === 3;
    testSummary.push({ Test: 'Save + Retrieve Progress', Type: 'System', Status: valid ? 'Passed' : 'Failed' });
    expect(valid).toBe(true);
  });

  afterAll(() => {
    console.log('\n=== 🧪 Server Test Summary ===');
    console.table(testSummary);
  });

});
