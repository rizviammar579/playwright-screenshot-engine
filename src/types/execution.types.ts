export type ExecutionStatus =
    | "success"
    | "compilation_error"
    | "runtime_error"
    | "timeout"
    | "compilation_timeout"
    | "output_limit_exceeded";

export type ProgrammingLanguage =
    | "cpp"
    | "c"
    | "python"
    | "javascript"
    | "java";

export interface ExecutionResult {
    status: ExecutionStatus;
    stdout: string;
    stderr: string;
    exitCode: number | null;
    executionTime: number;
}
