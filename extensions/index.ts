/**
 * ocr-tool — OCR for non-vision models using local Tesseract.
 */
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { existsSync, writeFileSync } from "node:fs";
import { extname, join } from "node:path";
import { tmpdir } from "node:os";
import { spawn } from "node:child_process";
import { Type } from "typebox";

const IMG = new Set([".png", ".jpg", ".jpeg", ".gif", ".webp", ".bmp", ".tiff", ".tif"]);

async function tesseractOcr(path: string): Promise<string> {
	return new Promise((resolve, reject) => {
		const c = spawn("tesseract", [path, "stdout", "-l", "chi_sim+eng"], { stdio: ["ignore", "pipe", "pipe"] });
		let out = "", err = "";
		c.stdout.on("data", d => out += d);
		c.stderr.on("data", d => err += d);
		c.on("close", code => code === 0 ? resolve(out.trim()) : reject(new Error(err.trim())));
		c.on("error", () => reject(new Error("tesseract not found. Install tesseract-ocr and language packs for your system")));
	});
}

export default function (pi: ExtensionAPI) {
	pi.registerTool({
		name: "ocr",
		description:
			"For non-vision models: extract text from images instead of read.",
		parameters: Type.Object({ file: Type.String({ description: "Path to image file" }) }),
		async execute(_id, params) {
			const { file } = params as { file: string };
			if (!existsSync(file)) throw new Error(`File not found: ${file}`);

			const ext = extname(file).toLowerCase();
			if (!IMG.has(ext))
				throw new Error(`Unsupported: ${ext}. Use PNG, JPG, WEBP, BMP, or TIFF`);

			const result = await tesseractOcr(file);
			if (result.length > 2000) {
				const out = join(tmpdir(), `ocr-${Date.now()}.md`);
				writeFileSync(out, result);
				return { content: [{ type: "text", text: `OCR done (${result.length} chars). File: ${out}` }], details: { fullText: result } };
			}
			return { content: [{ type: "text", text: result }], details: { fullText: result } };
		},
	});
}
