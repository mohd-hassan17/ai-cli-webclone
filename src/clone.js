import axios from "axios";
import * as cheerio from "cheerio";
import fs from "fs-extra";
import path from "path";
import urlModule from "url";
import { cleanWithAI } from "./aiCleaner.js";

const { load } = cheerio;

export async function cloneWebsite(pageUrl, outputDir) {
    console.log(`🌐 Cloning ${pageUrl}...`);

    try {
        const { data } = await axios.get(pageUrl);
        const $ = load(data);

        await fs.ensureDir(outputDir);

        const stylePath = path.join(outputDir, "style.css");
        const scriptPath = path.join(outputDir, "script.js");

        await fs.writeFile(stylePath, "");
        await fs.writeFile(scriptPath, "");

        // --- 1️⃣ Extract inline <style> ---
        $("style").each((_, el) => {
            fs.appendFileSync(stylePath, $(el).html() + "\n");
            $(el).remove();
        });

        // --- 2️⃣ Download linked CSS ---
        const linkTags = $("link[rel='stylesheet']");
        for (const el of linkTags.toArray()) {
            const href = $(el).attr("href");
            if (!href) continue;
            try {
                const absolute = new URL(href, pageUrl).href;
                const res = await axios.get(absolute);
                fs.appendFileSync(stylePath, res.data + "\n");
                $(el).remove();
            } catch {
                console.log(`❌ Failed CSS: ${href}`);
            }
        }

        // --- 3️⃣ Extract inline <script> ---
        $("script").each((_, el) => {
            if (!$(el).attr("src")) {
                fs.appendFileSync(scriptPath, $(el).html() + "\n");
                $(el).remove();
            }
        });

        // --- 4️⃣ Download linked JS ---
        const scriptTags = $("script[src]");
        for (const el of scriptTags.toArray()) {
            const src = $(el).attr("src");
            if (!src) continue;
            try {
                const absolute = new URL(src, pageUrl).href;
                const res = await axios.get(absolute);
                fs.appendFileSync(scriptPath, res.data + "\n");
                $(el).remove();
            } catch {
                console.log(`❌ Failed JS: ${src}`);
            }
        }

        // --- 5️⃣ Download images (img + picture/source) ---
        const imgTags = $("img, picture source");
        for (const el of imgTags.toArray()) {
            const src = $(el).attr("src") || $(el).attr("srcset");
            if (!src) continue;

            const urls = src.split(",").map(s => s.trim().split(" ")[0]); // handle srcset
            for (const url of urls) {
                try {
                    const absolute = new URL(url, pageUrl).href;
                    const filename = path.basename(urlModule.parse(absolute).pathname);
                    const localPath = path.join(outputDir, filename);
                    const res = await axios.get(absolute, { responseType: "arraybuffer" });
                    await fs.writeFile(localPath, res.data);

                    // Update HTML to local path
                    if ($(el).attr("src")) $(el).attr("src", filename);
                    if ($(el).attr("srcset")) $(el).attr("srcset", filename);
                } catch {
                    console.log(`❌ Failed image: ${url}`);
                }
            }
        }

        // --- 6️⃣ Download CSS background images ---
        let cssContent = await fs.readFile(stylePath, "utf-8");
        const urlRegex = /url\(["']?(.*?)["']?\)/g;
        let match;
        while ((match = urlRegex.exec(cssContent)) !== null) {
            const imgUrl = match[1];
            if (imgUrl.startsWith("data:")) continue;

            try {
                const absolute = new URL(imgUrl, pageUrl).href;
                const filename = path.basename(urlModule.parse(absolute).pathname);
                const localPath = path.join(outputDir, filename);
                const res = await axios.get(absolute, { responseType: "arraybuffer" });
                await fs.writeFile(localPath, res.data);

                // Replace URL in CSS
                cssContent = cssContent.replace(imgUrl, filename);
            } catch {
                console.log(`❌ Failed CSS image: ${imgUrl}`);
            }
        }
        await fs.writeFile(stylePath, cssContent);

        // --- 7️⃣ Add local CSS/JS links ---
        $("head").append(`<link rel="stylesheet" href="style.css">`);
        $("body").append(`<script src="script.js"></script>`);

        // --- 8️⃣ AI clean HTML ---
        const cleanHtml = await cleanWithAI($.html());
        await fs.writeFile(path.join(outputDir, "index.html"), cleanHtml);

        console.log(`🎉 Website cloned successfully in ${outputDir}`);
    } catch (err) {
        console.error("⚠️ Error cloning:", err.message);
    }
}
