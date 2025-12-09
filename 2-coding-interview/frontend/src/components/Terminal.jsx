import React, { useEffect, useRef } from 'react';
import { Terminal as XTerminal } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
import 'xterm/css/xterm.css';

const Terminal = ({ output, error, isLoading }) => {
    const terminalRef = useRef(null);
    const xtermRef = useRef(null);
    const fitAddonRef = useRef(null);

    // Initialize Terminal
    useEffect(() => {
        if (!terminalRef.current || xtermRef.current) return;

        const term = new XTerminal({
            theme: {
                background: '#1e293b', // Match bg-panel
                foreground: '#f8fafc',
                cursor: '#334155',
                selectionBackground: 'rgba(59, 130, 246, 0.3)',
            },
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: 13,
            lineHeight: 1.4,
            cursorBlink: true,
            cursorStyle: 'block',
            allowTransparency: true,
            rows: 24,
            cols: 80,
        });

        const fitAddon = new FitAddon();
        term.loadAddon(fitAddon);

        term.open(terminalRef.current);
        fitAddon.fit();

        xtermRef.current = term;
        fitAddonRef.current = fitAddon;

        term.write('\x1b[32m$ \x1b[0mReady to code!\r\n');

        // Handle resize
        const handleResize = () => fitAddon.fit();
        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('resize', handleResize);
            term.dispose();
            xtermRef.current = null;
        };
    }, []);

    // Handle Output Updates
    useEffect(() => {
        const term = xtermRef.current;
        if (!term) return;

        // Reset terminal on new run if needed, or just append
        // For this demo, let's clear and show new output when isLoading starts
        if (isLoading) {
            term.clear();
            term.write('\x1b[34mRunning code...\x1b[0m\r\n');
        }
    }, [isLoading]);

    // Handle Result
    useEffect(() => {
        const term = xtermRef.current;
        if (!term || isLoading) return;

        if (error) {
            term.write(`\r\n\x1b[31mError:\x1b[0m ${error.replace(/\n/g, '\r\n')}\r\n`);
            term.write('\x1b[32m$ \x1b[0m'); // Prompt
        } else if (output) {
            // Ensure newlines are treated correctly for xterm
            const formattedOutput = output.replace(/\n/g, '\r\n');
            term.write(`\r\n${formattedOutput}\r\n`);
            term.write('\x1b[32m$ \x1b[0m'); // Prompt
        }
    }, [output, error, isLoading]);

    return (
        <div className="h-full flex flex-col glass-panel rounded-lg p-2 font-mono text-sm overflow-hidden">
            <div className="flex items-center justify-between mb-2 border-b border-gray-700 pb-2 px-2">
                <span className="text-gray-400 uppercase tracking-wider text-xs font-bold">Terminal</span>
                <div className="flex gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                    <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                </div>
            </div>
            <div className="flex-1 w-full h-full overflow-hidden" ref={terminalRef}></div>
        </div>
    );
};

export default Terminal;
