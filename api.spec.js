const request = require('supertest');
const app = require('../server'); // adjust if needed

const testSummary = [];

describe('CodeLearner – Backend API', () => {
  const mkName = suffix => `user_${Date.now()}_${suffix}`;

  /* ---------- Sign-up ---------- */
  it('rejects signup with missing username [Integration]', async () => {
    const res = await request(app).post('/signup').send({});
    testSummary.push({ Test: 'Missing username', Type: 'Integration', Status: res.statusCode === 400 ? 'Passed' : 'Failed' });
    expect(res.statusCode).toBe(400);
  });

  it('signs up a new user successfully [Integration]', async () => {
    const user = mkName('ok');
    const res = await request(app).post('/signup').send({ username: user });
    testSummary.push({ Test: 'Successful signup', Type: 'Integration', Status: res.body.success ? 'Passed' : 'Failed' });
    expect(res.body.success).toBe(true);
  });

  it('rejects duplicate signup [Integration]', async () => {
    const user = mkName('dup');
    await request(app).post('/signup').send({ username: user });
    const res = await request(app).post('/signup').send({ username: user });
    testSummary.push({ Test: 'Duplicate signup', Type: 'Integration', Status: !res.body.success ? 'Passed' : 'Failed' });
    expect(res.body.success).toBe(false);
  });

  /* ---------- Log-in ---------- */
  it('logs in existing user [Integration]', async () => {
    const user = mkName('login');
    await request(app).post('/signup').send({ username: user });
    const res = await request(app).post('/login').send({ username: user });
    testSummary.push({ Test: 'Login success', Type: 'Integration', Status: res.statusCode === 200 ? 'Passed' : 'Failed' });
    expect(res.statusCode).toBe(200);
  });

  it('returns 404 for unknown user login [System]', async () => {
    const res = await request(app).post('/login').send({ username: 'ghost' });
    testSummary.push({ Test: 'Login unknown user', Type: 'System', Status: res.statusCode === 404 ? 'Passed' : 'Failed' });
    expect(res.statusCode).toBe(404);
  });

  /* ---------- Progress ---------- */
  it('rejects progress save for unknown user [System]', async () => {
    const res = await request(app).post('/progress').send({
      username: 'ghost',
      language: 'HTML',
      lesson: 0,
      score: 2
    });
    testSummary.push({ Test: 'Progress save fail', Type: 'System', Status: res.statusCode === 404 ? 'Passed' : 'Failed' });
    expect(res.statusCode).toBe(404);
  });

  it('saves and retrieves progress for a real user [System]', async () => {
    const user = mkName('prog');
    await request(app).post('/signup').send({ username: user });
    await request(app).post('/progress').send({ username: user, language: 'HTML', lesson: 1, score: 3 });
    const res = await request(app).post('/login').send({ username: user });
    const passed = res.body.progress?.HTML?.[0]?.lesson === 1;
    testSummary.push({ Test: 'Save & Get Progress', Type: 'System', Status: passed ? 'Passed' : 'Failed' });
    expect(passed).toBe(true);
  });

  afterAll(() => {
    console.log('\n=== 📊 API Test Summary ===');
    console.table(testSummary);
  });
});
