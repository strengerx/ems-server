import { mkdir, appendFile } from "fs/promises";
import path from "path";

const logFilePath = path.join(process.cwd(), "logs", "app.log");

const writeLogFile = async (message) => {
    try {
        await mkdir(path.dirname(logFilePath), { recursive: true });
        await appendFile(logFilePath, `${message}\n`, "utf8");
    } catch (error) {
        console.error(JSON.stringify({
            level: "error",
            event: "log_write_failure",
            timestamp: new Date().toISOString(),
            message: error.message,
            stack: error.stack
        }));
    }
};

const logMessage = (level, event, context = {}) => {
    const logEntry = JSON.stringify({ level, event, timestamp: new Date().toISOString(), ...context });
    if (level === "error") {
        console.error(logEntry);
    } else {
        console.log(logEntry);
    }
    void writeLogFile(logEntry);
};

export const logInfo = (event, context = {}) => {
    logMessage("info", event, context);
};

export const logError = (event, context = {}) => {
    logMessage("error", event, context);
};
