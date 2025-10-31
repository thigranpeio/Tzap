import Campaign from "../../models/Campaign";
import queues from "../../queues";

export async function CancelService(id: number) {
  const campaign = await Campaign.findByPk(id);
  await campaign.update({ status: "CANCELADA" });

  const campaignQueue = queues.find(q => q.name === "Campaign");

  if (!campaignQueue) {
    throw new Error("Fila 'Campaign' não encontrada em queues.");
  }

  // se houver cancelamento de job, adapte conforme sua lógica:
  const jobs = await campaignQueue.bull.getRepeatableJobs();
  for (const job of jobs) {
    if (job.id === String(campaign.id)) {
      await campaignQueue.bull.removeRepeatableByKey(job.key);
    }
  }
}
