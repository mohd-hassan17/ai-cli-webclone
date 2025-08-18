#!/usr/bin/env node
import { program } from "commander";
import { cloneWebsite } from "./clone.js";

program
  .name("ai-cli-webclone")
  .description("AI-powered CLI website cloner")
  .version("1.0.0")
  .argument("<url>", "Website URL to clone")
  .option("-o, --output <dir>", "Output folder", "cloned-site")
  .action(async (url, options) => {
    try {
      await cloneWebsite(url, options.output);
    } catch (err) {
      console.error("❌ Failed to clone site:", err.message);
      process.exit(1);
    }
  });

program.parse(process.argv);
