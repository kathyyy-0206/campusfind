async function run(label, body) {
  const res = await fetch('http://localhost:3001/api/reports', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  console.log(label, res.status, JSON.stringify(await res.json()));
}

const good = {
  user_id: 1, item_id: 4, location_id: 1, report_type: 'Lost',
  description: 'Brown leather wallet lost near the library entrance',
  date_reported: '2026-12-01', date_lost_found: '2026-12-01', status: 'Lost',
};

(async () => {
  await run('BAD (empty):   ', {});
  await run('BAD (status):  ', { ...good, status: 'Banana' });
  await run('BAD (future):  ', { ...good, date_reported: '2030-01-01' });
  await run('BAD (user 999):', { ...good, user_id: 999 });
  await run('GOOD:          ', good);
})();