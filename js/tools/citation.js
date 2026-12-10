import { $ } from "../core/dom.js";
import { fail } from "../core/result.js";
import { selectField, textField, actions } from "../core/ui.js";

export default {
  id: "citation",
  name: "Citation Generator",
  icon: "📚",
  category: "Study",
  audience: ["college"],
  description: "Create APA 7 and MLA 9 citations for websites and books.",
  short: "APA and MLA citations for websites and books.",
  instructions: "Fill in what you know. Missing parts are left out. Italics cannot be shown here, so italicise the title of a book or website in your document. Always check the final citation against your university's guide.",
  fields: `
      ${selectField("ctStyle", "Style", [["apa", "APA 7"], ["mla", "MLA 9"]], "apa")}
      ${selectField("ctType", "Source", [["web", "Website or web page"], ["book", "Book"]], "web")}
      ${textField("ctFirst", "Author first name", "e.g. Priya")}
      ${textField("ctLast", "Author last name", "e.g. Sharma")}
      ${textField("ctTitle", "Title", "e.g. Understanding photosynthesis")}
      ${textField("ctPub", "Website name or publisher", "e.g. Science Daily")}
      ${textField("ctYear", "Year published", "e.g. 2024", { inputmode: "numeric" })}
      ${textField("ctUrl", "URL (websites)", "https://...")}
      ${actions("Create citation")}
    `,
  calculate() {
    const style = $("ctStyle").value, type = $("ctType").value;
    const first = $("ctFirst").value.trim(), last = $("ctLast").value.trim();
    const title = $("ctTitle").value.trim(), pub = $("ctPub").value.trim();
    const year = $("ctYear").value.trim(), url = $("ctUrl").value.trim();
    if (!title) return fail("Enter the title.");

    const author = !last ? "" : style === "apa"
      ? `${last}, ${first ? first[0].toUpperCase() + "." : ""}`.replace(/, $/, "")
      : `${last}${first ? ", " + first : ""}`;
    const dot = s => s ? (/[.?!]$/.test(s) ? s + " " : s + ". ") : "";
    let out;

    if (style === "apa") {
      out = `${dot(author)}(${year || "n.d."}). ${dot(title)}${dot(pub)}${type === "web" ? url : ""}`;
    } else if (type === "web") {
      out = `${dot(author)}"${title.replace(/[.?!]$/, "")}." ${pub ? pub + ", " : ""}${year ? year + ", " : ""}${url ? url.replace(/^https?:\/\//, "") : ""}`.replace(/,\s*$/, "") + ".";
    } else {
      out = `${dot(author)}${dot(title)}${pub ? pub + ", " : ""}${year || ""}`.replace(/,\s*$/, "") + ".";
    }
    out = out.replace(/\s+/g, " ").replace(/\.\.$/, ".").trim();
    return { label: style === "apa" ? "APA 7 citation" : "MLA 9 citation", pre: out, copy: out };
  }
};
