const express = require("express");
const http = require("http");
const WebSocket = require("ws");
const pty = require("node-pty");

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

app.use(express.static("public"));

wss.on("connection", (ws) => {
    const shell = pty.spawn("bash", [], {
        name: "xterm-color",
        cols: 80,
        rows: 24,
        cwd: process.env.HOME,
        env: process.env
    });

    shell.onData(data => {
        if (ws.readyState === WebSocket.OPEN)
            ws.send(data);
    });

    ws.on("message", data => {
        shell.write(data.toString());
    });

    ws.on("close", () => {
        shell.kill();
    });
});

server.listen(8080, "127.0.0.1", () => {
    console.log("PocketTerminal: http://127.0.0.1:8080");
});
