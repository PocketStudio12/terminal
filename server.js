
const express = require("express");
const http = require("http");
const WebSocket = require("ws");
const { spawn } = require("child_process");

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

app.use(express.static("public"));

wss.on("connection", (ws) => {
    console.log("Terminal connected");

    const shell = spawn("bash", [], {
        cwd: process.env.HOME,
        env: process.env,
        stdio: ["pipe", "pipe", "pipe"]
    });

    shell.stdout.on("data", (data) => {
        if (ws.readyState === WebSocket.OPEN) {
            ws.send(data.toString());
        }
    });

    shell.stderr.on("data", (data) => {
        if (ws.readyState === WebSocket.OPEN) {
            ws.send(data.toString());
        }
    });

    ws.on("message", (message) => {
        if (!shell.killed) {
            shell.stdin.write(message.toString());
        }
    });

    shell.on("exit", () => {
        if (ws.readyState === WebSocket.OPEN) {
            ws.send("\r\n[Shell exited]\r\n");
            ws.close();
        }
    });

    ws.on("close", () => {
        if (!shell.killed) {
            shell.kill();
        }
        console.log("Terminal disconnected");
    });
});

server.listen(8080, "127.0.0.1", () => {
    console.log("PocketTerminal running");
    console.log("http://127.0.0.1:8080");
});
