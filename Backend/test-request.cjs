const http = require('http');

const post = (path, headers, body) => new Promise((resolve) => {
  const req = http.request({
    hostname: 'localhost',
    port: 5000,
    path: path,
    method: 'POST',
    headers: headers
  }, (res) => {
    let d = '';
    res.on('data', c => d+=c);
    res.on('end', () => resolve({ status: res.statusCode, data: d, headers: res.headers }));
  });
  req.write(body);
  req.end();
});

(async () => {
  const regRes = await post('/api/auth/register', { 'Content-Type': 'application/json' }, JSON.stringify({ name: 'test', email: 'test10@test.com', phone: '1234567810', password: '123', city: 'Test' }));
  const token = regRes.headers['set-cookie'] ? regRes.headers['set-cookie'][0].split(';')[0].split('=')[1] : null;
  console.log('Token:', token ? 'Found' : 'Not Found');
  
  if (token) {
    const boundary = '----WebKitFormBoundary7MA4YWxkTrZu0gW';
    let body = '';
    const append = (key, val) => {
      body += '--' + boundary + '\r\n';
      body += 'Content-Disposition: form-data; name="' + key + '"\r\n\r\n';
      body += val + '\r\n';
    };
    append('itemName', 'Item');
    append('pickupCity', 'A');
    append('dropCity', 'B');
    append('weightKg', '1');
    append('offeredPrice', '100');
    append('pickupAddress', 'A Area');
    append('dropAddress', 'B Area');
    append('receiverName', 'Recipient');
    append('receiverPhone', '9999999999');
    append('deliveryBy', new Date(Date.now() + 86400000).toISOString());
    append('category', 'General');
    append('size', 'small');
    body += '--' + boundary + '--\r\n';
    
    const createRes = await post('/api/deliveries', { 'Content-Type': 'multipart/form-data; boundary=' + boundary, 'Cookie': 'jwt=' + token }, body);
    console.log('Create Response:', createRes.status, createRes.data);
  } else {
    console.log(regRes.data);
  }
})();
