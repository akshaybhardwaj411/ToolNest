import { $ } from "../core/dom.js";
import { fail } from "../core/result.js";

const formatSize = bytes =>
  bytes < 1024 * 1024
    ? (bytes / 1024).toFixed(1) + " KB"
    : (bytes / (1024 * 1024)).toFixed(2) + " MB";

export default {
  id: "pdf",
  name: "PDF Toolkit",
  icon: "📄",
  category: "Files",
  audience: ["college", "professional"],
  description: "Merge PDF files into one document, right in your browser.",
  short: "Merge PDFs and explore useful PDF utilities in one place.",
  instructions: "Select two or more PDF files and merge them into one document. Files are processed locally in your browser. Split, compress and image conversion tools are coming soon.",
  /* classic scripts loaded on this tool's page before the module runs */
  scripts: ["https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js"],
  fields: `
      <label class="field-label" for="mergeFiles">Select PDF files to merge</label>
      <input class="field" type="file" id="mergeFiles" accept="application/pdf,.pdf" multiple>

      <div class="pdf-file-list" id="fileList"></div>

      <div class="action-row">
        <button class="btn btn-primary" id="mergeBtn" disabled>Merge PDF files</button>
        <button class="btn btn-secondary" id="reset">Reset</button>
      </div>
    `,
  mount({ result, onReset }) {
    const fileInput = $("mergeFiles");
    const fileList = $("fileList");
    const mergeBtn = $("mergeBtn");

    let selectedFiles = [];
    let downloadUrl = null;

    const revoke = () => {
      if (downloadUrl) URL.revokeObjectURL(downloadUrl);
      downloadUrl = null;
    };

    function renderFiles() {
      fileList.innerHTML = "";

      selectedFiles.forEach((file, index) => {
        const item = document.createElement("div");
        item.className = "pdf-file";
        item.textContent =
          (index + 1) + ". " + file.name + " (" + formatSize(file.size) + ")";
        fileList.appendChild(item);
      });

      mergeBtn.disabled = selectedFiles.length < 2;

      if (selectedFiles.length > 0) {
        result.show({
          label: "PDF toolkit",
          main: selectedFiles.length + " file(s) selected",
          sub: "Select at least two to merge.",
          copy: ""
        });
      } else {
        result.reset();
      }
    }

    fileInput.addEventListener("change", () => {
      revoke();
      selectedFiles = Array.from(fileInput.files || []);

      const invalidFile = selectedFiles.find(file =>
        !file.name.toLowerCase().endsWith(".pdf")
      );

      if (invalidFile) {
        selectedFiles = [];
        fileInput.value = "";
        renderFiles();
        result.show(fail("Please select valid PDF files only."));
        return;
      }

      renderFiles();
    });

    mergeBtn.addEventListener("click", async () => {
      if (selectedFiles.length < 2) {
        result.show(fail("Please select at least two PDF files."));
        return;
      }

      if (!window.PDFLib) {
        result.show(fail("PDF library could not load. Check your internet connection and refresh the page."));
        return;
      }

      mergeBtn.disabled = true;
      mergeBtn.textContent = "Merging PDFs...";

      try {
        const mergedPdf = await PDFLib.PDFDocument.create();

        for (const file of selectedFiles) {
          const bytes = await file.arrayBuffer();

          const sourcePdf = await PDFLib.PDFDocument.load(bytes, {
            ignoreEncryption: false
          });

          const copiedPages = await mergedPdf.copyPages(
            sourcePdf,
            sourcePdf.getPageIndices()
          );

          copiedPages.forEach(page => mergedPdf.addPage(page));
        }

        const mergedBytes = await mergedPdf.save();

        revoke();
        downloadUrl = URL.createObjectURL(
          new Blob([mergedBytes], { type: "application/pdf" })
        );

        result.show({
          label: "Merged",
          main: "Merged successfully",
          sub: "Total pages: " + mergedPdf.getPageCount(),
          copy: ""
        });

        const link = document.createElement("a");
        link.className = "btn btn-primary pdf-download";
        link.href = downloadUrl;
        link.download = "ToolNest-Merged.pdf";
        link.textContent = "Download merged PDF";
        $("resultContent").appendChild(link);

      } catch (error) {
        console.error(error);
        result.show(fail("Unable to merge these files. Check that the PDFs are valid and not password protected."));
      } finally {
        mergeBtn.disabled = selectedFiles.length < 2;
        mergeBtn.textContent = "Merge PDF files";
      }
    });

    onReset(() => {
      revoke();
      selectedFiles = [];
      fileList.innerHTML = "";
      mergeBtn.disabled = true;
    });
  }
};
