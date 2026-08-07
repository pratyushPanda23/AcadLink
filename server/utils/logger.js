const pino = require("pino");

const isDevelopment = process.env.NODE_ENV !== "production" && process.env.NODE_ENV !== "test";
const isTest = process.env.NODE_ENV === "test";

const logger = pino({
  level: isTest ? "silent" : "info",
  ...(isDevelopment && {
    transport: {
      target: "pino-pretty",
      options: {
        colorize: true,
      },
    },
  }),
});

module.exports = logger;
