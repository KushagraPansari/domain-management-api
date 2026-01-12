import dotenv from "dotenv";
dotenv.config();

console.log("ALL ENV KEYS CONTAINING SEND:");
Object.keys(process.env)
  .filter((k) => k.toLowerCase().includes("send"))
  .forEach((k) => {
    console.log(k, "=", process.env[k]);
  });
