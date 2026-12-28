// publicWiki.test.js — Public wiki pages: publish, list grouped by GM, read,
// unpublish; only signed-in users; pages cut to the app's shape.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeServer, browser, signIn } from './helpers.js';

const page = (id, extra = {}) => ({ id, name: `Page ${id}`, typeLabel: 'NPC', overview: 'Known to all.', facts: [{ label: 'Status', value: 'alive' }], related: [], ...extra });

test('public wiki: a GM publishes Public pages; every signed-in user lists them by GM and reads them', async () => {
  const server = await makeServer();
  const gm = browser(server);
  await signIn(server, gm, 'gm@example.com');
  assert.equal((await gm.call('PATCH', '/api/me', { displayName: 'Ana' })).status, 200);
  const other = browser(server);
  await signIn(server, other, 'player@example.com');
  const anon = browser(server);
  assert.equal((await anon.call('GET', '/api/public/campaigns')).status, 401, 'signed-in users only');

  const put = await gm.call('PUT', '/api/public/campaigns/camp_1', { title: 'Ashen Hand', genre: 'fantasy', pages: [page('e1', { revealed: 'GM secret', html: '<script>x</script>' }), page('e2'), { id: 'bad id!' }] });
  assert.equal(put.status, 200);
  assert.equal(put.data.pageCount, 2, 'a page with a bad id is dropped');

  const list = (await other.call('GET', '/api/public/campaigns')).data;
  assert.equal(list.gms.length, 1);
  assert.equal(list.gms[0].gm, 'Ana');
  assert.equal(list.gms[0].mine, false);
  assert.deepEqual(list.gms[0].campaigns.map((c) => [c.id, c.title, c.pageCount]), [['camp_1', 'Ashen Hand', 2]]);
  assert.equal(JSON.stringify(list).includes('gm@example.com'), false, 'no email');

  const read = (await other.call('GET', `/api/public/campaigns/${list.gms[0].gmId}/camp_1`)).data.campaign;
  assert.equal(read.title, 'Ashen Hand');
  assert.deepEqual(Object.keys(read.pages[0]).sort(), ['facts', 'id', 'name', 'overview', 'related', 'typeLabel']);
  assert.equal(JSON.stringify(read).includes('GM secret'), false, 'only the known fields are kept');

  // Nothing Public left: the campaign leaves the list.
  assert.equal((await gm.call('PUT', '/api/public/campaigns/camp_1', { title: 'Ashen Hand', pages: [] })).data.pageCount, 0);
  assert.deepEqual((await other.call('GET', '/api/public/campaigns')).data.gms, []);
  await gm.call('PUT', '/api/public/campaigns/camp_1', { title: 'Ashen Hand', pages: [page('e1')] });
  assert.equal((await gm.call('DELETE', '/api/public/campaigns/camp_1')).status, 200);
  assert.equal((await other.call('GET', `/api/public/campaigns/${list.gms[0].gmId}/camp_1`)).status, 404);
  // Another user can't overwrite or delete it: each GM publishes only their own.
  await gm.call('PUT', '/api/public/campaigns/camp_1', { title: 'Ashen Hand', pages: [page('e1')] });
  await other.call('DELETE', '/api/public/campaigns/camp_1');
  assert.equal((await other.call('GET', `/api/public/campaigns/${list.gms[0].gmId}/camp_1`)).status, 200);
});
