
from document_processor import process_document

print("\n===== DOCUMENT EXTRACTION TEST =====")

file_path = input("Enter PDF or PPTX file path: ").strip().strip('"')

if file_path.lower().endswith(".pdf"):
    file_type = "pdf"

elif file_path.lower().endswith(".pptx"):
    file_type = "pptx"

else:
    print("Unsupported file format!")
    exit()

try:
    text = process_document(file_path, file_type)

    print("\n===== EXTRACTED TEXT =====\n")

    print(text[:3000])

    print("\n===== EXTRACTION SUCCESSFUL =====")
    print("Total characters:", len(text))

except Exception as error:
    print("Extraction failed:", error)
