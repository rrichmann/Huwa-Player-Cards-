import { mkdir, copyFile } from "node:fs/promises";
await mkdir("dist", { recursive: true });
await copyFile("index.html", "dist/index.html");
await copyFile("report.html", "dist/report.html");
console.log("Built HUWA public web assets in dist/");
