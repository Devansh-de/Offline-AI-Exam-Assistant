from pypdf import PdfReader
from pptx import Presentation


# ==================================
# PDF TEXT EXTRACTION
# ==================================

def extract_pdf_text(file_path):

    reader = PdfReader(file_path)

    extracted_text = ""

    for page_number, page in enumerate(reader.pages, start=1):

        text = page.extract_text()

        if text:
            extracted_text += f"\n--- Page {page_number} ---\n"
            extracted_text += text

    return extracted_text


# ==================================
# POWERPOINT TEXT EXTRACTION
# ==================================

def extract_pptx_text(file_path):

    presentation = Presentation(file_path)

    extracted_text = ""

    for slide_number, slide in enumerate(
        presentation.slides, start=1
    ):

        extracted_text += f"\n--- Slide {slide_number} ---\n"

        for shape in slide.shapes:

            if shape.has_text_frame:
                extracted_text += shape.text + "\n"

            if shape.has_table:
                for row in shape.table.rows:
                    for cell in row.cells:
                        extracted_text += cell.text + " "

                    extracted_text += "\n"

    return extracted_text


# ==================================
# GENERAL DOCUMENT PROCESSOR
# ==================================

def process_document(file_path, file_type):

    if file_type == "pdf":

        return extract_pdf_text(file_path)

    elif file_type == "pptx":

        return extract_pptx_text(file_path)

    else:

        raise ValueError("Unsupported document format")
