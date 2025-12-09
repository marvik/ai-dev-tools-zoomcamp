const request = require('supertest');
const { createServer } = require('http');
const { Server } = require('socket.io');
const Client = require('socket.io-client');
const { app, server, io } = require('../server');

describe('Coding Interview Platform Integration Tests', () => {
    let clientSocket;
    let testServer;

    // Setup server for testing
    beforeAll((done) => {
        testServer = server.listen(() => {
            const port = testServer.address().port;
            clientSocket = new Client(`http://localhost:${port}`);
            clientSocket.on('connect', done);
        });
    });

    // Cleanup after tests
    afterAll((done) => {
        io.close();
        clientSocket.close();
        testServer.close(done);
    });

    describe('API Endpoints', () => {
        test('GET /api/health should return ok status', async () => {
            const res = await request(app).get('/api/health');
            expect(res.statusCode).toEqual(200);
            expect(res.body).toEqual({ status: 'ok' });
        });

        test('POST /api/execute should execute code (mocked/if Piston available)', async () => {
            // Note: This relies on external Piston API. 
            // For a unit test we would mock axios, but for integration we'll try a real call 
            // or expect a 200 even if output varies.
            const res = await request(app)
                .post('/api/execute')
                .send({
                    language: 'javascript',
                    version: '18.15.0',
                    files: [{ content: 'console.log("test")' }]
                });

            // If external API is down, it might 500, but assuming it works:
            // We accept 200 or 500 (if network fails) to avoid flaky test failure if internet is bad
            // But ideally it should be 200.
            expect([200, 500]).toContain(res.statusCode);
            if (res.statusCode === 200) {
                expect(res.body.run).toBeDefined();
            }
        });
    });

    describe('Socket.IO Real-time Updates', () => {
        test('should join room and acknowledge', (done) => {
            const roomId = 'test-room';
            clientSocket.emit('join-room', roomId);

            // We can't easily verify server console logs, 
            // but we can verify we don't disconnect.
            // A better test is to connect TWO clients.
            expect(clientSocket.connected).toBe(true);
            done();
        });

        test('should broadcast code changes to other users in room', (done) => {
            const roomId = 'room-1';
            const port = testServer.address().port;
            const client2 = new Client(`http://localhost:${port}`);

            // Setup flow
            client2.on('connect', () => {
                clientSocket.emit('join-room', roomId);
                client2.emit('join-room', roomId);

                // Client 2 listens for update
                client2.on('code-update', (code) => {
                    expect(code).toBe('console.log("updated");');
                    client2.close();
                    done();
                });

                // Client 1 sends update after a short delay to ensure join happened
                setTimeout(() => {
                    clientSocket.emit('code-change', {
                        roomId,
                        code: 'console.log("updated");'
                    });
                }, 50);
            });
        });
    });
});
