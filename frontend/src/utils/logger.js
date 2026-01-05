// Store logs in localStorage for debugging
const MAX_LOGS = 100;

const getStoredLogs = () => {
  try {
    return JSON.parse(localStorage.getItem("appLogs")) || [];
  } catch {
    return [];
  }
};

let storedLogs = getStoredLogs();

const addToStorage = (level, message, data = null) => {
  try {
    const logEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      data,
    };
    storedLogs.push(logEntry);
    if (storedLogs.length > MAX_LOGS) {
      storedLogs = storedLogs.slice(-MAX_LOGS);
    }
    localStorage.setItem("appLogs", JSON.stringify(storedLogs));
  } catch (e) {
    console.error("Failed to store log:", e);
  }
};

const logger = {
  error: (message, data) => {
    console.error(message, data);
    addToStorage("ERROR", message, data);
  },
  warn: (message, data) => {
    console.warn(message, data);
    addToStorage("WARN", message, data);
  },
  info: (message, data) => {
    console.info(message, data);
    addToStorage("INFO", message, data);
  },
  debug: (message, data) => {
    console.debug(message, data);
    addToStorage("DEBUG", message, data);
  },
  getLogs: () => storedLogs,
  clearLogs: () => {
    storedLogs = [];
    localStorage.removeItem("appLogs");
  },
};

export default logger;
