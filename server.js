// Signalling server for the single-file Educare Online Board live class.
// It only introduces teacher and students to each other; board data then flows peer-to-peer.
// Served behind Caddy at https://<DOMAIN>/peerjs  →  in the board: Settings → Live server → <DOMAIN>/peerjs
import http from 'node:http';
import express from 'express';
import { ExpressPeerServer } from 'peer';

const port = Number(process.env.PORT || 9000);
const host = process.env.HOST || '0.0.0.0';
const app = express();
app.set('trust proxy', true); // behind Caddy
app.get('/healthz', (_req, res) => res.json({ ok: true }));
const server = http.createServer(app);
const peer = ExpressPeerServer(server, { path: '/', proxied: true, allow_discovery: false, alive_timeout: 60000 });
peer.on('connection', (c) => console.log(new Date().toISOString(), 'connected', c.getId()));
peer.on('disconnect', (c) => console.log(new Date().toISOString(), 'disconnected', c.getId()));
app.use('/peerjs', peer);
server.listen(port, host, () => console.log(`PeerJS signalling server on http://${host}:${port}/peerjs`));
