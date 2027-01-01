import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)?.[1];
assert.ok(script, 'BiznesOS application script should exist');

function createApp() {
  const ids = ['name','price','qty','product','amount','stats','products','sales'];
  const elements = Object.fromEntries(ids.map(id => [id, { value: '', innerHTML: '', textContent: '' }]));
  elements.amount.value = '1';
  const localStorage = { bizProducts: '[]', bizSales: '[]' };
  const alerts = [];
  let promptValue = null;
  const context = {
    document: { getElementById: id => elements[id] },
    localStorage,
    alert: message => alerts.push(message),
    prompt: () => promptValue,
    confirm: () => true,
    stats: elements.stats,
    products: elements.products,
    product: elements.product,
    sales: elements.sales,
    amount: elements.amount,
  };
  vm.createContext(context);
  vm.runInContext(script, context);
  return { context, elements, localStorage, alerts, setPrompt: value => { promptValue = value; } };
}

test('rejects fractional inventory quantities', () => {
  const app = createApp();
  app.elements.name.value = 'Choy';
  app.elements.price.value = '12000';
  app.elements.qty.value = '1.5';
  app.context.add();
  assert.equal(JSON.parse(app.localStorage.bizProducts).length, 0);
  assert.match(app.alerts[0], /butun miqdorni/);
});

test('rejects zero, negative and non-finite sale prices', () => {
  for (const price of ['0', '-1', 'Infinity', 'NaN']) {
    const app = createApp();
    app.elements.name.value = 'Choy';
    app.elements.price.value = price;
    app.elements.qty.value = '2';
    app.context.add();
    assert.equal(JSON.parse(app.localStorage.bizProducts).length, 0, `price ${price} must be rejected`);
    assert.equal(app.alerts.length, 1);
  }
});

test('records a sale and decreases stock by an integer quantity', () => {
  const app = createApp();
  app.elements.name.value = 'Choy';
  app.elements.price.value = '12000';
  app.elements.qty.value = '5';
  app.context.add();
  const item = JSON.parse(app.localStorage.bizProducts)[0];
  app.elements.product.value = String(item.id);
  app.elements.amount.value = '2';
  app.context.sell();
  assert.equal(JSON.parse(app.localStorage.bizProducts)[0].q, 3);
  assert.equal(JSON.parse(app.localStorage.bizSales)[0].total, 24000);
});

test('does not allow a sale larger than available stock', () => {
  const app = createApp();
  app.elements.name.value = 'Daftar';
  app.elements.price.value = '5000';
  app.elements.qty.value = '3';
  app.context.add();
  const item = JSON.parse(app.localStorage.bizProducts)[0];
  app.elements.product.value = String(item.id);
  app.elements.amount.value = '4';
  app.context.sell();
  assert.equal(JSON.parse(app.localStorage.bizProducts)[0].q, 3);
  assert.equal(JSON.parse(app.localStorage.bizSales).length, 0);
});

test('escapes product names before rendering HTML', () => {
  const app = createApp();
  app.elements.name.value = '<img src=x onerror=alert(1)>';
  app.elements.price.value = '1000';
  app.elements.qty.value = '1';
  app.context.add();
  assert.ok(app.elements.products.innerHTML.includes('&lt;img'));
  assert.ok(!app.elements.products.innerHTML.includes('<img'));
});


test('rejects fractional and non-positive stock additions', () => {
  for (const value of ['1.5', '0', '-2']) {
    const app = createApp();
    app.elements.name.value = 'Qalam';
    app.elements.price.value = '2000';
    app.elements.qty.value = '4';
    app.context.add();
    const item = JSON.parse(app.localStorage.bizProducts)[0];
    app.setPrompt(value);
    app.context.addStock(item.id);
    assert.equal(JSON.parse(app.localStorage.bizProducts)[0].q, 4);
  }
});

test('rejects fractional and non-positive sale quantities', () => {
  for (const value of ['1.5', '0', '-1']) {
    const app = createApp();
    app.elements.name.value = 'Daftar';
    app.elements.price.value = '5000';
    app.elements.qty.value = '4';
    app.context.add();
    const item = JSON.parse(app.localStorage.bizProducts)[0];
    app.elements.product.value = String(item.id);
    app.elements.amount.value = value;
    app.context.sell();
    assert.equal(JSON.parse(app.localStorage.bizProducts)[0].q, 4);
    assert.equal(JSON.parse(app.localStorage.bizSales).length, 0);
  }
});

test('rejects inventory quantities above the safe integer range', () => {
  const app = createApp();
  app.elements.name.value = 'Qalam';
  app.elements.price.value = '2000';
  app.elements.qty.value = '9007199254740992';
  app.context.add();
  assert.equal(JSON.parse(app.localStorage.bizProducts).length, 0);
});

test('rejects stock additions that would exceed the safe integer range', () => {
  const app = createApp();
  app.elements.name.value = 'Qalam';
  app.elements.price.value = '2000';
  app.elements.qty.value = '9007199254740990';
  app.context.add();
  const item = JSON.parse(app.localStorage.bizProducts)[0];
  app.setPrompt('2');
  app.context.addStock(item.id);
  assert.equal(JSON.parse(app.localStorage.bizProducts)[0].q, 9007199254740990);
});

test('rejects a sale whose total exceeds the safe integer range', () => {
  const app = createApp();
  app.elements.name.value = 'Max product';
  app.elements.price.value = '9007199254740991';
  app.elements.qty.value = '2';
  app.context.add();
  const item = JSON.parse(app.localStorage.bizProducts)[0];
  app.elements.product.value = String(item.id);
  app.elements.amount.value = '2';
  app.context.sell();
  assert.equal(JSON.parse(app.localStorage.bizProducts)[0].q, 2);
  assert.equal(JSON.parse(app.localStorage.bizSales).length, 0);
});
