import React, { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import axios from 'axios';
import CodeEditor from './components/Editor';
import Terminal from './components/Terminal';

// Connect to backend
const socket = io('/', {
    transports: ['websocket'],
    autoConnect: true
});

const LANGUAGES = [
    { name: 'JavaScript', value: 'javascript', version: '18.15.0' },
    { name: 'Python', value: 'python', version: '3.10.0' },
    { name: 'Java', value: 'java', version: '15.0.2' },
    { name: 'Go', value: 'go', version: '1.16.2' },
];

function App() {
    const [code, setCode] = useState('// Start coding here\nconsole.log("Hello World!");');
    const [output, setOutput] = useState('');
    const [error, setError] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [language, setLanguage] = useState(LANGUAGES[0]);
    const [roomId, setRoomId] = useState('');
    const pyodideRef = useRef(null);

    useEffect(() => {
        // Initialize Pyodide
        const loadPyodideInstance = async () => {
            try {
                if (window.loadPyodide) {
                    pyodideRef.current = await window.loadPyodide();
                    console.log("Pyodide loaded!");
                }
            } catch (err) {
                console.error("Failed to load Pyodide:", err);
            }
        };
        loadPyodideInstance();

        const params = new URLSearchParams(window.location.search);
        let room = params.get('room');
        if (!room) {
            room = Math.random().toString(36).substring(7);
            window.history.replaceState(null, '', `?room=${room}`);
        }
        setRoomId(room);

        // Join room
        socket.emit('join-room', room);

        // Listen for updates
        socket.on('code-update', (newCode) => {
            setCode(newCode);
        });

        return () => {
            socket.off('code-update');
        };
    }, []);

    const copyLink = () => {
        navigator.clipboard.writeText(window.location.href);
        alert('Link copied to clipboard!');
    };

    const handleCodeChange = (newCode) => {
        setCode(newCode);
        socket.emit('code-change', { roomId, code: newCode });
    };

    const runCode = async () => {
        setIsLoading(true);
        setOutput('');
        setError(null);

        // Client-side Python Execution
        if (language.value === 'python' && pyodideRef.current) {
            try {
                // Redirect stdout to capture output
                pyodideRef.current.setStdout({ batched: (msg) => setOutput(prev => prev + msg + '\n') });
                await pyodideRef.current.runPythonAsync(code);
            } catch (err) {
                setError(err.message);
            } finally {
                setIsLoading(false);
            }
            return;
        }

        // Server-side Execution (Other languages)
        try {
            const response = await axios.post('http://localhost:3000/api/execute', {
                language: language.value,
                version: language.version,
                files: [{ content: code }]
            });

            const result = response.data.run;
            // Piston returns stderr in the result object if execution failed but API succeeded
            if (result.stderr) {
                setError(result.stderr);
            } else {
                setOutput(result.output || result.stdout || 'No output');
            }
        } catch (error) {
            setError(error.response?.data?.details || error.message || 'Execution failed');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="h-screen w-screen flex flex-col bg-slate-900 text-white overflow-hidden p-4 gap-4">
            {/* Header */}
            <header className="flex items-center justify-between px-2">
                <div className="flex items-center gap-4">
                    <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">
                        DevTools Interview
                    </h1>
                    <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs border border-blue-500/30">
                        <span>Room: {roomId}</span>
                        <button
                            onClick={copyLink}
                            className="ml-2 hover:text-white transition-colors"
                            title="Copy Link"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                        </button>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <select
                        className="bg-slate-800 border border-slate-700 rounded px-3 py-1.5 text-sm focus:outline-none focus:border-blue-500 hover:border-blue-400 transition-colors"
                        value={language.value}
                        onChange={(e) => setLanguage(LANGUAGES.find(l => l.value === e.target.value))}
                    >
                        {LANGUAGES.map(lang => (
                            <option key={lang.value} value={lang.value}>
                                {lang.name}
                            </option>
                        ))}
                    </select>

                    <button
                        onClick={runCode}
                        disabled={isLoading}
                        className={`btn btn-primary ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                        {isLoading ? (
                            'Running...'
                        ) : (
                            <>
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                                Run Code
                            </>
                        )}
                    </button>
                </div>
            </header>

            {/* Main Content */}
            <div className="flex-1 flex gap-4 min-h-0">
                {/* Editor Panel */}
                <div className="flex-1 flex flex-col min-w-0">
                    <CodeEditor
                        code={code}
                        language={language.value}
                        onChange={handleCodeChange}
                    />
                </div>

                {/* Output Panel */}
                <div className="w-1/3 min-w-[300px] flex flex-col">
                    <Terminal
                        output={output}
                        error={error}
                        isLoading={isLoading}
                    />
                </div>
            </div>
        </div>
    );
}

export default App;
