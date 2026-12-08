# Micronaut WebSocket 示例

[English](README.md) | [简体中文](README.zh-CN.md)

[hello.norm](hello.norm) 在 127.0.0.1:18769 提供文本端点 /sample/echo 和二进制端点 /sample/echo/binary。二进制处理器把 Netty 缓冲区的可读内容复制为 Java 字节数组再发送。[verify.mjs](verify.mjs) 使用 Node.js 24 或更新版本的真实 WebSocket 客户端检查帧类型，并逐字节比较回复。

在仓库根目录启动服务：

```sh
norm run samples/hello.norm
```

在另一终端运行：

```sh
node samples/verify.mjs
```

验证成功时会输出 **Text and binary echoes passed**。按 Ctrl+C 停止服务。[CI](../scripts/acceptance.mjs) 在动态分配端口启动服务，复用同一个验证器。
