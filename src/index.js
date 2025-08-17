#!/usr/bin/env node
import { program } from "commander";
import { cloneWebsite } from "./clone.js";

program
  .name("ai-cli-webclone")
  .description("AI-powered CLI website cloner")
  .argument("<url>", "Website URL to clone")
  .option("-o, --output <dir>", "Output folder", "cloned-site")
  .action((url, options) => {
    cloneWebsite(url, options.output);
  });

program.parse();
