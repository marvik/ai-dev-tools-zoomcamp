import React, { useRef, useEffect } from 'react';
import Editor from '@monaco-editor/react';

const CodeEditor = ({ code, language, onChange, theme = "vs-dark" }) => {
    const editorRef = useRef(null);

    const handleEditorDidMount = (editor, monaco) => {
        editorRef.current = editor;
    };

    const handleChange = (value, event) => {
        onChange(value);
    };

    return (
        <div className="h-full w-full glass-panel overflow-hidden rounded-lg">
            <Editor
                height="100%"
                width="100%"
                language={language}
                value={code}
                theme={theme}
                onMount={handleEditorDidMount}
                onChange={handleChange}
                options={{
                    minimap: { enabled: false },
                    fontSize: 14,
                    fontFamily: "'JetBrains Mono', monospace",
                    scrollBeyondLastLine: false,
                    automaticLayout: true,
                    padding: { top: 16 }
                }}
            />
        </div>
    );
};

export default CodeEditor;
