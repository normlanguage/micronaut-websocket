# Micronaut WebSocket samples

[English](README.md) | [简体中文](README.zh-CN.md)

[hello.norm](hello.norm) serves text at /sample/echo and binary messages at /sample/echo/binary on 127.0.0.1:18769. The binary handler copies the readable Netty buffer into a Java byte array before sending. [verify.mjs](verify.mjs) uses a real WebSocket client from Node.js 24 or newer to check both frame types and compare the returned bytes.

From the repository root, start the server:

```sh
norm run samples/hello.norm
```

In another terminal:

```sh
node samples/verify.mjs
```

The verifier prints **Text and binary echoes passed**. Stop the server with Ctrl+C. [CI](../scripts/acceptance.mjs) uses the same verifier against a server on a dynamically assigned port.
