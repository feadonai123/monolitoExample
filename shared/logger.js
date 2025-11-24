export const logger = {
  info(message, extra = {}) {
    console.log(`[module-demo] ${message}`, extra);
  },
};

