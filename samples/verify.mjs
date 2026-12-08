import assert from 'node:assert/strict';
import { once } from 'node:events';

async function exchange(address, messages) {
  const socket = new WebSocket(address);
  socket.binaryType = 'arraybuffer';
  try {
    const replies = await new Promise((resolve, reject) => {
      const received = [];
      const timer = setTimeout(() => reject(new Error('WebSocket reply timed out at ' + address)), 10000);
      socket.addEventListener('open', () => socket.send(messages[0]), { once: true });
      socket.addEventListener('message', event => {
        received.push(event.data);
        if (received.length === messages.length) {
          clearTimeout(timer);
          resolve(received);
        } else {
          socket.send(messages[received.length]);
        }
      });
      socket.addEventListener('error', () => {
        clearTimeout(timer);
        reject(new Error('WebSocket connection failed at ' + address));
      }, { once: true });
      socket.addEventListener('close', () => {
        clearTimeout(timer);
        reject(new Error('WebSocket closed before all replies arrived at ' + address));
      }, { once: true });
    });
    const closed = once(socket, 'close', { signal: AbortSignal.timeout(3000) });
    socket.close();
    await closed;
    return replies;
  } finally {
    if (socket.readyState < WebSocket.CLOSING) socket.close();
  }
}

export async function verifyEcho(address) {
  const texts = ['Norm', '你好'];
  const textReplies = await exchange(address, texts);
  assert.deepEqual(textReplies, texts.map(text => 'echo:' + text));

  const payloads = [
    Uint8Array.of(0x00, 0xff, 0x80, 0x41, 0xc3, 0x28),
    new Uint8Array(),
    Uint8Array.from({ length: 8192 }, (_, index) => index % 256),
  ];
  const binaryReplies = await exchange(address + '/binary', payloads);
  binaryReplies.forEach((reply, index) => {
    assert.ok(reply instanceof ArrayBuffer, 'The reply must be a binary frame');
    assert.deepEqual(new Uint8Array(reply), payloads[index]);
  });
}

if (import.meta.main) {
  await verifyEcho('ws://127.0.0.1:18769/sample/echo');
  console.log('Text and binary echoes passed');
}
