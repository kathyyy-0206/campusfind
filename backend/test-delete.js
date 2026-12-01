async function run(label, id) {
  const res = await fetch('http://localhost:3001/api/reports/' + id, { method: 'DELETE' });
  console.log(label, res.status, JSON.stringify(await res.json()));
}

(async () => {
  await run('BAD (id abc):', 'abc');
  await run('NOT FOUND:   ', 9999);
  await run('GOOD (18):   ', 18);
  await run('AGAIN (18):  ', 18);
})();