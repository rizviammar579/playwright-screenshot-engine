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

                * {
                    box-sizing: border-box;
                }

                body {
                    margin: 0;
                    padding: 0;
                    font-family: Arial, sans-serif;
                    background: transparent;
                }

                .screenshot-card {
                    width: 100%;
                    background: #0b1220;
                    color: #e2e8f0;
                    border: 1px solid #334155;
                    border-radius: 0px;
                    overflow: hidden;
                }

                .header {
                    padding: 20px 28px;
                    border-bottom: 1px solid #334155;
                    display: flex;
                    align-items: center;
                    gap: 16px;
                }

                .icon {
                    color: #0ea5e9;
                    font-size: 30px;
                    font-weight: bold;
                }

                h2 {
                    margin: 0;
                    font-size: 24px;
                    color: #f8fafc;
                }

                .code-container {
                    padding: 20px 28px;
                    overflow: hidden;
                }

                pre {
                    margin: 0;
                    white-space: pre-wrap;
                    overflow-wrap: anywhere;
                    font-size: 16px;
                    line-height: 1.6;
                }

                code {
                    font-family: Consolas, monospace;
                }
            </style>
        </head>
        <body>
            <div class="screenshot-card">
                <div class="code-container">
                    <pre><code>${highlightedCode}</code></pre>
                </div>
            </div>
        </body>
        </html>
    `;
};

export const generateOutputHTML = (
    result: ExecutionResult,
    stdin: string
): string => {

    const statusColor =
        result.status === "success"
            ? "#22c55e"
            : result.status === "timeout" ||
                result.status === "compilation_timeout"
                ? "#fa6915"
                : "#f87171";

    return `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <style>
                * {
                    box-sizing: border-box;
                }

                body {
                    margin: 0;
                    padding: 0;
                    font-family: Arial, sans-serif;
                    background: transparent;
                }

                .screenshot-card {
                    width: 100%;
                    background: #0b1220;
                    color: #e2e8f0;
                    border: 1px solid #334155;
                    border-radius: 0;
                    overflow: hidden;
                }

                .header {
                    padding: 20px 28px;
                    border-bottom: 1px solid #334155;
                    display: flex;
                    align-items: center;
                    gap: 16px;
                }

                .icon {
                    color: #22c55e;
                    font-size: 28px;
                }

                h2 {
                    margin: 0;
                    font-size: 24px;
                    color: #f8fafc;
                }

                .content {
                    padding: 20px 28px;
                }

                .section {
                    padding-bottom: 14px;
                    margin-bottom: 14px;
                    border-bottom: 1px solid #334155;
                }

                h3 {
                    margin: 0 0 10px;
                    font-size: 17px;
                }

                .input-title {
                    color: #38bdf8;
                }

                .output-title {
                    color: #a78bfa;
                }

                .error-title {
                    color: #f87171;
                }

                pre {
                    margin: 0;
                    color: #e2e8f0;
                    font-family: Consolas, monospace;
                    font-size: 15px;
                    line-height: 1.6;
                    white-space: pre-wrap;
                    overflow-wrap: anywhere;
                }

                .metadata {
                    display: flex;
                    align-items: center;
                    flex-wrap: wrap;
                    gap: 24px;
                    font-size: 16px;
                    color: #cbd5e1;
                }

                .metadata strong {
                    color: #38bdf8;
                }

                .status {
                    color: ${statusColor} !important;
                    font-weight: bold;
                }
            </style>
        </head>
        <body>
            <div class="screenshot-card">
                <div class="header">
                    <span class="icon">&#9654;</span>
                    <h2>Execution Results</h2>
                </div>

                <div class="content">
                    <div class="section">
                        <h3 class="input-title">Input</h3>
                        <pre>${escapeHTML(stdin || "No input")}</pre>
                    </div>

                    <div class="section">
                        <h3 class="output-title">Output</h3>
                        <pre>${escapeHTML(result.stdout || "No output")}</pre>
                    </div>

                    <div class="section">
                        <h3 class="error-title">Error</h3>
                        <pre>${escapeHTML(result.stderr || "No errors")}</pre>
                    </div>

                    <div class="metadata">
                        <span>
                            Status:
                            <strong class="status">${escapeHTML(result.status)}</strong>
                        </span>

                        <span>
                            Exit Code:
                            <strong>${result.exitCode ?? "N/A"}</strong>
                        </span>

                        <span>
                            Execution Time:
                            <strong>${result.executionTime} ms</strong>
                        </span>
                    </div>
                </div>
            </div>
        </body>
        </html>
    `;
};