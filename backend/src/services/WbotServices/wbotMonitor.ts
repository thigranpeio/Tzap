import { logger } from "../../utils/logger";

export const wbotMonitor = async (wbot: any, whatsapp?: any, companyId?: any) => {
  try {
    wbot.ev.on("call", async (callInfo: any) => {
      try {
        logger.info(`Call event received: ${JSON.stringify(callInfo)}`);
      } catch (error) {
        logger.error(`Error handling call: ${error}`);
      }
    });

    wbot.ev.on("connection.update", (update: any) => {
      logger.info(`Connection update: ${JSON.stringify(update)}`);
    });

  } catch (error) {
    logger.error(`Error in wbotMonitor: ${error}`);
  }
};
