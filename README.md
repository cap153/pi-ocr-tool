# pi-ocr-tool

OCR tool for non-vision Pi models. Extracts text from images via local Tesseract.

## Prerequisites

Install Tesseract: [https://tesseract-ocr.github.io/tessdoc/Installation.html](https://tesseract-ocr.github.io/tessdoc/Installation.html)

Make sure to include the `chi_sim` (Simplified Chinese) and `eng` language packs.

## Installation

```bash
pi install git:github.com/cap153/pi-ocr-tool
```

Then restart pi or run `/reload`.

## Usage

Send an image (`@screenshot.png`) — the model calls `ocr` and returns extracted text.

> [!NOTE]
> To change OCR languages, edit `extensions/index.ts` and modify the `-l` parameter in the `tesseractOcr` function (e.g., `-l eng+fra` for English and French).

## License

MIT

## Acknowledgments

- [Tesseract](https://github.com/tesseract-ocr/tesseract) — local OCR engine
