import { useMultiFileAuthState } from "@whiskeysockets/baileys";

export const authState = async (whatsapp: string) => {
  const { state, saveCreds } = await useMultiFileAuthState(`./session/${whatsapp}`);
  return { state, saveCreds };
};
