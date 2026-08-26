const axios = require('axios');
const base = 'http://localhost:5000/api';

const results = [];
const push = (n, p) => { results.push([n, p]); console.log(' |', p ? 'PASS' : 'FAIL'); };

let student1Id;

async function t() {
  // T1
  process.stdout.write('T1 Register teacher');
  try {
    const r = await axios.post(base + '/auth/register', { name: 'Accept Test', email: 'accept@test.com', password: 'password123' });
    push('Register teacher (201 + teacher role)', r.status === 201 && r.data.user.role === 'teacher');
  } catch (e) { push('Register teacher', false); console.log('   err:', e.response?.data); }

  // T2
  process.stdout.write('T2 Duplicate email 400');
  try {
    await axios.post(base + '/auth/register', { name: 'Dup', email: 'accept@test.com', password: 'password123' });
    push('Duplicate email 400', false);
  } catch (e) { push('Duplicate email 400', e.response.status === 400); }

  // T3
  process.stdout.write('T3 Wrong password 401');
  try {
    await axios.post(base + '/auth/login', { email: 'accept@test.com', password: 'wrong' });
    push('Wrong password 401', false);
  } catch (e) { push('Wrong password 401', e.response.status === 401); }

  let adminH, teacherH;
  process.stdout.write('Login admin');
  try {
    const adm = await axios.post(base + '/auth/login', { email: 'admin@example.com', password: 'password123' });
    adminH = { headers: { Authorization: 'Bearer ' + adm.data.token } };
    console.log(' | OK');
  } catch (e) { console.log(' | FAIL -', e.response?.data); }

  process.stdout.write('Login teacher');
  try {
    const t = await axios.post(base + '/auth/login', { email: 'teacher@example.com', password: 'password123' });
    teacherH = { headers: { Authorization: 'Bearer ' + t.data.token } };
    console.log(' | OK');
  } catch (e) { console.log(' | FAIL -', e.response?.data); }

  // T4
  process.stdout.write('T4 Create ACC01 201');
  try {
    const st = await axios.post(base + '/students', {
      studentId: 'ACC01', firstName: 'John', lastName: 'Doe',
      gender: 'Male', className: 'L5 SOD', phone: '0780000000'
    }, adminH);
    student1Id = st.data._id;
    push('Create student ACC01 201', st.status === 201 && st.data.studentId === 'ACC01');
  } catch (e) { push('Create student ACC01 201', false); console.log('   err:', e.response?.data); }

  // T5
  process.stdout.write('T5 Duplicate ACC01 400');
  try {
    await axios.post(base + '/students', {
      studentId: 'ACC01', firstName: 'Jane', lastName: 'Doe', gender: 'Female', className: 'L6'
    }, adminH);
    push('Duplicate student ID 400', false);
  } catch (e) { push('Duplicate student ID 400', e.response.status === 400); }

  // T6
  process.stdout.write('T6 Attendance 201');
  try {
    const a = await axios.post(base + '/attendance', {
      student: student1Id, date: '2026-08-14', status: 'Present'
    }, adminH);
    push('Attendance 201 + recordedBy', a.status === 201 && a.data.recordedBy?._id);
  } catch (e) { push('Attendance 201', false); console.log('   err:', e.response?.data); }

  // T7
  process.stdout.write('T7 Duplicate attendance 400');
  try {
    await axios.post(base + '/attendance', {
      student: student1Id, date: '2026-08-14', status: 'Absent'
    }, adminH);
    push('Duplicate attendance 400', false);
  } catch (e) { push('Duplicate attendance 400', e.response.status === 400); }

  // T8
  process.stdout.write('T8 Teacher cannot delete 403');
  try {
    await axios.delete(base + '/students/' + student1Id, teacherH);
    push('Teacher cannot delete 403', false);
  } catch (e) { push('Teacher cannot delete 403', e.response.status === 403); }

  // T9
  process.stdout.write('T9 Dashboard dynamic');
  try {
    const d = await axios.get(base + '/dashboard', adminH);
    const ok = typeof d.data.totalStudents === 'number' &&
      typeof d.data.presentToday === 'number' &&
      typeof d.data.absentToday === 'number' &&
      typeof d.data.lateToday === 'number' &&
      d.data.totalStudents >= 20;
    console.log(' | totals:', d.data.totalStudents, d.data.presentToday, d.data.absentToday, d.data.lateToday);
    push('Dashboard dynamic values', ok);
  } catch (e) { push('Dashboard dynamic values', false); console.log('   err:', e.response?.data); }

  // T10
  process.stdout.write('T10 Auth persistent /me');
  try {
    const me = await axios.get(base + '/auth/me', adminH);
    push('/auth/me returns admin user',
      me.status === 200 && me.data.email === 'admin@example.com' && me.data.role === 'admin');
  } catch (e) { push('/auth/me returns admin user', false); console.log('   err:', e.response?.data); }

  // Bonus: Admin can delete
  process.stdout.write('Bonus: Admin can delete');
  try {
    const r = await axios.delete(base + '/students/' + student1Id, adminH);
    console.log(' |', r.status === 200 ? 'PASS' : 'FAIL');
  } catch (e) { console.log(' | FAIL', e.response?.status); }

  // Summary
  console.log('\n=======================================');
  console.log('         ACCEPTANCE TEST SUMMARY');
  console.log('=======================================');
  let passed = 0;
  results.forEach(([n, p]) => {
    if (p) { passed++; console.log('  \u2713 PASS:', n); }
    else console.log('  \u2717 FAIL:', n);
  });
  console.log('---------------------------------------');
  console.log('  ' + passed + ' / ' + results.length + ' tests passed');
  console.log('=======================================');
}

t().catch(e => { console.error('Fatal:', e.message); });
