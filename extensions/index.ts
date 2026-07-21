/**
 * ocr-tool — OCR for non-vision models.
 */
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { existsSync, readFileSync, writeFileSync, statSync } from "node:fs";
import { extname, join } from "node:path";
import { tmpdir } from "node:os";
import { Type } from "typebox";

const API = "https://mineru.net/api/v1/agent";
const IMG = new Set([".png", ".jpg", ".jpeg", ".gif", ".webp", ".bmp", ".tiff", ".tif"]);

async function mineruOcr(path: string): Promise<string> {
	const r = await fetch(`${API}/parse/file`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({
			file_name: path.endsWith(".pdf") ? "doc.pdf" : "img.png",
			language: "ch", enable_table: true, enable_formula: true, is_ocr: false,
		}),
	});
	if (r.status === 429) throw new Error("MinerU rate limited (429)");
	const { data } = await r.json() as any;
	if (!data?.file_url) throw new Error("Upload URL not obtained");

	const up = await fetch(data.file_url, { method: "PUT", body: readFileSync(path) });
	if (!up.ok) throw new Error(`Upload failed (${up.status})`);

	const start = Date.now();
	while (Date.now() - start < 180_000) {
		await new Promise(r => setTimeout(r, 3000));
		const p = await (await fetch(`${API}/parse/${data.task_id}`)).json() as any;
		if (p.data?.state === "done") return (await fetch(p.data.markdown_url)).text();
		if (p.data?.state === "failed") throw new Error(`OCR failed: ${p.data.err_msg}`);
	}
	throw new Error("OCR timed out");
}

export default function (pi: ExtensionAPI) {
	pi.registerTool({
		name: "ocr",
		description:
			"Extract text from images and PDFs. Use this INSTEAD of read for image files — " +
			"non-vision models cannot process images directly and must use ocr to read them. " +
			"Supports PNG, JPG, WEBP, BMP, TIFF, PDF. No dependencies.",
		parameters: Type.Object({ file: Type.String({ description: "Path to image or PDF file" }) }),
		async execute(_id, params) {
			const { file } = params as { file: string };
			if (!existsSync(file)) throw new Error(`File not found: ${file}`);

			const ext = extname(file).toLowerCase();
			if (ext !== ".pdf" && !IMG.has(ext))
				throw new Error(`Unsupported: ${ext}. Use PNG, JPG, WEBP, BMP, TIFF, or PDF`);

			if (ext !== ".pdf" && statSync(file).size > 10 << 20)
				throw new Error(`File too large (${(statSync(file).size / 1e6).toFixed(1)}MB), limit 10MB`);

			const result = await mineruOcr(file);
			if (result.length > 2000) {
				const out = join(tmpdir(), `ocr-${Date.now()}.md`);
				writeFileSync(out, result);
				return { content: [{ type: "text", text: `OCR done (${result.length} chars). File: ${out}` }], details: { fullText: result } };
			}
			return { content: [{ type: "text", text: result }], details: { fullText: result } };
		},
	});

}
