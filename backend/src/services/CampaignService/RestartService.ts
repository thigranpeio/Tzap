import Campaign from "../../models/Campaign";
import queues from "../../queues";

export async function RestartService(id: number) {
  const campaign = await Campaign.findByPk(id);
  await campaign.update({ status: "EM_ANDAMENTO" });

  // procura a fila chamada "Campaign" (ou o nome correto do job)
  const campaignQueue = queues.find(q => q.name === "Campaign");

  if (!campaignQueue) {
    throw new Error("Fila 'Campaign' não encontrada em queues.");
  }

  await campaignQueue.bull.add("ProcessCampaign", {
    id: campaign.id,
    delay: 3000
  });
}

