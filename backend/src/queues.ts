import Queue from "bull";
import { createBullBoard } from "@bull-board/api";
import { BullAdapter } from "@bull-board/api/bullAdapter";
import { ExpressAdapter } from "@bull-board/express";
import jobs from "./jobs";

const queues = jobs.map(job => ({
  bull: new Queue(job.key, {
    redis: {
      host: process.env.REDIS_HOST,
      port: Number(process.env.REDIS_PORT)
    }
  }),
  name: job.key,
  handle: job.handle
}));

const serverAdapter = new ExpressAdapter();
serverAdapter.setBasePath("/admin/queues");

createBullBoard({
  queues: queues.map(queue => new BullAdapter(queue.bull)),
  serverAdapter
});

function startQueueProcess() {
  queues.forEach(queue => {
    queue.bull.process(queue.handle);
    queue.bull.on("failed", (job, err) => {
      console.error(`Job ${queue.name} failed`, err);
    });
  });
}

export { serverAdapter, startQueueProcess };
export default queues;
