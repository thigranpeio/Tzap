import path from "path";

export default [
  {
    key: "MessageQueue",
    handle: async (job: any) => {
      const { data } = job;
      console.log("Processing MessageQueue job", data);
      // Aqui você coloca a lógica real da fila
    }
  }
];
