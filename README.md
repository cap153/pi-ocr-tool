# pi-ocr-tool

OCR tool for non-vision Pi models. Extracts text from images and PDFs via the free MinerU cloud API — no API key, no dependencies.

## Install

```bash
pi install git:github.com/cap153/pi-ocr-tool
```

Or add to `~/.pi/agent/settings.json`:

```json
{
  "packages": ["git:github.com/cap153/pi-ocr-tool"]
}
```

Restart pi.

## Usage

Send an image (`@screenshot.png`) or ask about visual content — the model calls `ocr` to extract text. Works with PNG, JPG, WEBP, BMP, TIFF, and PDF.

## How it works

- The `ocr` tool sends your file to the [MinerU](https://mineru.net) free API (≤10MB, no key needed)
- MinerU returns extracted text as Markdown
- Results >2000 chars are written to a temp file

## Requirements

- Node.js 18+ (built-in `fetch`)
- Internet access to `mineru.net`

## License

MIT

## Acknowledgments

- [pi-ocr](https://github.com/astronautJack/pi-ocr) — original Pi OCR extension that inspired this tool
- [MinerU](https://github.com/opendatalab/MinerU) — free OCR API backend
