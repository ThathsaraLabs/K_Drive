"""Import KoROAD's English and Korean automobile PDFs into the static question bank.

Run from the repository root with pypdfium2 and Pillow installed. Pass both PDFs
from the same edition, then the edition date in YYYY-MM-DD format.
"""

import argparse
from contextlib import closing
from datetime import date
from hashlib import sha256
import json
from pathlib import Path
import re
import unicodedata

import pypdfium2 as pdfium


NUMBER = re.compile(r"^[ \t]*([1-9]\d{0,3})\.(?!\d)[ \t]*", re.M)
ANSWER = re.compile(r"■\s*(?:Answer|정답)\s*[:：]\s*([1-6](?:[ ,，·]+[1-6])*)", re.I)
OPTION = re.compile(r"(?<!\S)([①②③④⑤⑥])\s*")
FIGURE_LABEL_LINE = re.compile(r"^[ \t]*(?:[A-E㉠-㉤][ \t]*)+$", re.M)
LABELS = "①②③④⑤⑥"
IMAGE_NUMBERS = range(681, 966)
VIDEO_NUMBERS = range(966, 1001)


def clean(value):
    return " ".join(value.replace("\u200b", "").split())


def normalized(value):
    value = unicodedata.normalize("NFKC", value).casefold()
    return "".join(char for char in value if char.isalnum())


def parse(document, language):
    pages = []
    for page in document:
        with closing(page.get_textpage()) as text_page:
            pages.append(text_page.get_text_range().replace("\r\n", "\n"))
        page.close()
    text = "\n".join(pages)
    starts = []
    for match in NUMBER.finditer(text):
        if int(match[1]) == len(starts) + 1:
            starts.append(match)
    if len(starts) != len(list(ANSWER.finditer(text))):
        raise ValueError(f"{language}: question count and answer count differ")
    for index, match in enumerate(starts):
        number = index + 1
        stop = starts[index + 1].start() if index + 1 < len(starts) else len(text)
        block = text[match.end():stop]
        answer = ANSWER.search(block)
        if not answer:
            raise ValueError(f"{language} #{number}: missing answer key")
        choices_text, *context = block[:answer.start()].split("■")
        choices_text = choices_text.replace("ⓛ", "①")
        if number in IMAGE_NUMBERS:
            choices_text = FIGURE_LABEL_LINE.sub("", choices_text)
        parts = OPTION.split(choices_text)
        stem = clean(parts[0])
        choices = [clean(choice) for choice in parts[2::2]]
        answers = sorted(int(value) - 1 for value in re.findall(r"[1-6]", answer[1]))
        labels = "".join(parts[1::2])
        if (labels != LABELS[:len(choices)] or not 3 <= len(choices) <= 6
                or not stem or not all(choices) or len(set(answers)) != len(answers)
                or max(answers) >= len(choices)):
            raise ValueError(f"{language} #{number}: invalid choices or answer key ({labels})")
        localized = {"stem": stem, "choices": choices}
        if context:
            localized["context"] = [clean(value) for value in context if clean(value)]
        yield number, localized, answers


def question_images(document):
    for page_index, page in enumerate(document):
        with closing(page.get_textpage()) as text_page:
            found = [int(match[1]) for match in NUMBER.finditer(
                text_page.get_text_range().replace("\r\n", "\n"))]
            numbers = [number for number in found if number in IMAGE_NUMBERS]
            positions = {}
            for number in numbers:
                with closing(text_page.search(f"{number}.")) as search:
                    positions[number] = text_page.get_charbox(search.get_next()[0])[3]
        if not numbers:
            page.close()
            continue
        groups = {number: [] for number in numbers}
        for obj in page.get_objects(filter=[pdfium.raw.FPDF_PAGEOBJ_IMAGE]):
            x0, y0, x1, y1 = obj.get_bounds()
            center = (y0 + y1) / 2
            candidates = [number for number in numbers if positions[number] >= center - 4]
            if not candidates:
                raise ValueError(f"No question found for an image on page {page_index + 1}")
            groups[min(candidates, key=positions.get)].append((x0, y0, x1, y1))
        width, height = page.get_size()
        for number, boxes in groups.items():
            if not boxes:
                raise ValueError(f"#{number}: missing figure")
            left = max(0, min(box[0] for box in boxes) - 24)
            bottom = max(0, min(box[1] for box in boxes) - 8)
            right = min(width, max(box[2] for box in boxes) + 10)
            top = min(height, max(box[3] for box in boxes) + 10)
            bitmap = page.render(scale=2, crop=(left, bottom, width - right, height - top))
            figure = bitmap.to_pil().convert("RGB")
            bitmap.close()
            yield number, figure
        page.close()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("english_pdf")
    parser.add_argument("korean_pdf")
    parser.add_argument("edition", type=date.fromisoformat)
    args = parser.parse_args()
    edition_id = int(args.edition.strftime("%Y%m%d")) * 10000
    media = Path("assets/images/koroad") / args.edition.isoformat()
    media.mkdir(parents=True, exist_ok=True)
    with pdfium.PdfDocument(args.english_pdf) as english, pdfium.PdfDocument(args.korean_pdf) as korean:
        english_rows = list(parse(english, "English"))
        korean_rows = list(parse(korean, "Korean"))
        figures = dict(question_images(english))
    seen, rows, mismatches = {}, [], []
    for (number, en, answers), (_, ko, ko_answers) in zip(english_rows, korean_rows, strict=True):
        row = {"num": edition_id + number, "sourceNum": number, "answers": answers, "english": en}
        if answers == ko_answers and len(en["choices"]) == len(ko["choices"]):
            row["korean"] = ko
        else:
            mismatches.append(number)
        image = figures.get(number)
        signature = sha256(image.tobytes()).hexdigest() if image else None
        if number in VIDEO_NUMBERS:
            signature = number
            row["video"] = True
        options = [normalized(value) for value in en["choices"]]
        key = (normalized(en["stem"]), tuple(sorted(options)), signature)
        correct_choices = tuple(sorted(options[index] for index in answers))
        if key in seen:
            if seen[key] != correct_choices:
                raise ValueError(f"#{number}: duplicate question has a conflicting answer key")
            continue
        seen[key] = correct_choices
        if image:
            destination = media / f"{number}.webp"
            image.thumbnail((700, 560))
            image.save(destination, "WEBP", quality=88)
            row["image"] = destination.as_posix()
        rows.append(row)
    output = Path("assets/js/koroad-questions.js")
    header = f"// KoROAD automobile question bank, effective {args.edition.isoformat()}.\n"
    payload = "\n".join("  " + json.dumps(row, ensure_ascii=False, separators=(",", ":")) + "," for row in rows)
    output.write_text(header + "const koroadQuestions = [\n" + payload + "\n];\n", encoding="utf-8")
    print(f"Imported {len(rows)} distinct questions from {len(english_rows)} numbered entries.")
    print(f"English-only records due to inconsistent bilingual keys or option counts: {mismatches}")


if __name__ == "__main__":
    main()
