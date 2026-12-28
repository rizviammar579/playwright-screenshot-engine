import type { ExecutionResult, ProgrammingLanguage } from "../types/execution.types.js";
import hljs from "highlight.js";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

const highlightCSS = await readFile(
    require.resolve("highlight.js/styles/github-dark.css"),
    "utf-8"
);

const escapeHTML = (value: string): string => {
    return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
};

export const generateCodeHTML = (
    code: string,
    language: ProgrammingLanguage
): string => {
    const highlightedCode = hljs.highlight(code, {
        language
    }).value;

    return `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <style>
            ${highlightCSS}

                body {
                    font-family: Arial, sans-serif;
                    background: #f8fafc;
                    padding: 30px;
                }

                pre {
                    background: #0f172a;
                    color: #e2e8f0;
                    padding: 24px;
                    border-radius: 10px;
                    font-size: 14px;
                    line-height: 1.6;
                    white-space: pre;
                }

                code {
                    font-family: Consolas, monospace;
                }
            </style>
        </head>
        <body>
            <h2>Source Code - ${language.toUpperCase()}</h2>
            <pre><code>${escapeHTML(highlightedCode)}</code></pre>
        </body>
        </html>
    `;
};


export const generateInputHTML = (stdin: string): string => {
    return `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <style>
            ${highlightCSS}

                body {
                    font-family: Arial, sans-serif;
                    background: #f8fafc;
                    padding: 30px;
                }

                pre {
                    background: #0f172a;
                    color: #e2e8f0;
                    padding: 24px;
                    border-radius: 10px;
                    font-size: 14px;
                    line-height: 1.6;
                    white-space: pre-wrap;
                    overflow-wrap: anywhere;
                }
            </style>
        </head>
        <body>
            <h2>Input</h2>
            <pre>${escapeHTML(stdin)}</pre>
        </body>
        </html>
    `;
};


export const generateOutputHTML = (
    result: ExecutionResult
): string => {
    return `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <style>
            ${highlightCSS}
            
                body {
                    font-family: Arial, sans-serif;
                    background: #f8fafc;
                    padding: 30px;
                }

                .section {
                    background: #0f172a;
                    color: #e2e8f0;
                    padding: 24px;
                    border-radius: 10px;
                    margin-bottom: 20px;
                }

                pre {
                    white-space: pre-wrap;
                    overflow-wrap: anywhere;
                    font-size: 14px;
                    line-height: 1.6;
                }

                .metadata {
                    color: #475569;
                    margin-top: 20px;
                }
            </style>
        </head>
        <body>
            <h2>Execution Results</h2>

            <div class="section">
                <h3>Output</h3>
                <pre>${escapeHTML(result.stdout)}</pre>
            </div>

            <div class="section">
                <h3>Error</h3>
                <pre>${escapeHTML(result.stderr)}</pre>
            </div>

            <div class="metadata">
                <p>Status: ${escapeHTML(result.status)}</p>
                <p>Exit Code: ${result.exitCode ?? "N/A"}</p>
                <p>Execution Time: ${result.executionTime} ms</p>
            </div>
        </body>
        </html>
    `;
};