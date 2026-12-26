// Winziger MQTT-Vermittler über WebSocket, nur für die Tests: verbinden, abonnieren, verteilen, ping.
// const v = await vermittler(); v.url, v.trennen() kappt alle Verbindungen, v.zu() beendet ihn
const http = require('http'), crypto = require('crypto');
module.exports = (port = 0) => new Promise(ready => {
  const clients = new Set();
  const frame = b => Buffer.concat([b.length < 126 ? Buffer.from([0x82, b.length]) : b.length < 65536 ? Buffer.from([0x82, 126, b.length >> 8, b.length & 255]) : Buffer.concat([Buffer.from([0x82, 127, 0, 0, 0, 0]), Buffer.from([b.length >>> 24, b.length >>> 16 & 255, b.length >>> 8 & 255, b.length & 255])]), b]);
  const srv = http.createServer((_, r) => r.end());
  srv.on('upgrade', (req, sock) => {
    const key = crypto.createHash('sha1').update(req.headers['sec-websocket-key'] + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
    sock.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${key}\r\nSec-WebSocket-Protocol: mqtt\r\n\r\n`);
    const c = { sock, topics: new Set() }; clients.add(c);
    let raw = Buffer.alloc(0), mq = Buffer.alloc(0);
    const mqtt = () => {
      for (;;) {
        let len = 0, mul = 1, at = 1, d;
        do { if (at >= mq.length) return; d = mq[at++]; len += (d & 127) * mul; mul *= 128; } while (d > 127);
        if (mq.length < at + len) return;
        const whole = mq.subarray(0, at + len), body = mq.subarray(at, at + len), type = mq[0] >> 4; mq = mq.subarray(at + len);
        if (type === 1) sock.write(frame(Buffer.from([0x20, 2, 0, 0])));
        if (type === 8) { c.topics.add(body.subarray(4, 4 + body.readUInt16BE(2)).toString()); sock.write(frame(Buffer.from([0x90, 3, body[0], body[1], 0]))); }
        if (type === 12) sock.write(frame(Buffer.from([0xD0, 0])));
        if (type === 3) { const t = body.subarray(2, 2 + body.readUInt16BE(0)).toString(); srv.gesehen.push(whole.toString('latin1')); for (const o of clients) if (o.topics.has(t)) o.sock.write(frame(whole)); }
      }
    };
    sock.on('data', d => {
      raw = Buffer.concat([raw, d]);
      for (;;) {
        if (raw.length < 6) return;
        let len = raw[1] & 127, at = 2;
        if (len === 126) { len = raw.readUInt16BE(2); at = 4; } else if (len === 127) { if (raw.length < 14) return; len = raw.readUInt32BE(6); at = 10; }
        if (raw.length < at + 4 + len) return;
        const mask = raw.subarray(at, at + 4), op = raw[0] & 15, data = Buffer.from(raw.subarray(at + 4, at + 4 + len)); raw = raw.subarray(at + 4 + len);
        for (let k = 0; k < len; k++) data[k] ^= mask[k & 3];
        if (op === 8) return sock.end();
        if (op < 3) { mq = Buffer.concat([mq, data]); mqtt(); }
      }
    });
    const weg = () => clients.delete(c); sock.on('close', weg); sock.on('error', weg);
  });
  srv.gesehen = [];
  srv.listen(port, '127.0.0.1', () => ready({ url: `ws://127.0.0.1:${srv.address().port}`, gesehen: srv.gesehen, trennen: () => clients.forEach(c => c.sock.destroy()), zu: () => { clients.forEach(c => c.sock.destroy()); srv.close(); } }));
});
