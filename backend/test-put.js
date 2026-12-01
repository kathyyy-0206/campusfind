async function run(label, id, body) {
  const res = await fetch('http://localhost:3001/api/reports/' + id, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  console.log(label, res.status, JSON.stringify(await res.json()));
}

const good = {
  user_id: 1, item_id: 4, location_id: 1, report_type: 'Lost',
  description: 'Brown leather wallet lost near the library entrance (updated)',
  date_reported: '2026-12-01', date_lost_found: '2026-12-01', status: 'Lost',
};

(async () => {
  await run('BAD (status):', 18, { ...good, status: 'Banana' });
  await run('BAD (id abc):', 'abc', good);
  await run('NOT FOUND:   ', 9999, good);
  await run('GOOD:        ', 18, good);
})();