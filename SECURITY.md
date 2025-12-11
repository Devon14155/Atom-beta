
# Security Policy

## Supported Versions

Atom V3.x (Latest) is currently supported for security updates.

## Reporting a Vulnerability

Please do not report security vulnerabilities through public GitHub issues.

## Critical Security Controls

### 1. No Code Execution
Atom has strictly disabled the execution of arbitrary code via `new Function`, `eval`, or dynamic script injection. The `InterpreterAgent` previously used for calculation logic has been secured to throw an error if execution is attempted. The `CodingAgent` and associated UI features have been disabled.

### 2. Encryption
All API keys are encrypted using AES-GCM (256-bit) derived from a user-supplied passphrase using PBKDF2 (200,000 iterations). 
*   **No Default Passphrase**: The fallback development passphrase has been removed. Users must supply a passphrase to unlock the session.
*   **Key Storage**: Raw AES keys are never stored in `localStorage` or `IndexedDB`. Only the salt is persisted.

### 3. Data Privacy
Atom is "Local-First". All data resides in the browser's IndexedDB. No user data is sent to a cloud server other than the necessary payload sent to the configured AI Provider (OpenAI, Gemini, etc.) during explicit user requests.

### 4. Input Sanitization
*   **PDF/Image Processing**: All file processing occurs client-side in sandboxed environments (Web Workers for PDF.js).
*   **Context Isolation**: AI responses are treated as text/markdown and rendered safely. HTML injection is prevented.

## Future Roadmap (Sandboxing)
To safely restore coding capabilities in the future, we plan to implement a WebAssembly (WASM) based sandbox (e.g., QuickJS) that isolates execution from the main thread and the DOM entirely, with strict time and memory quotas.
