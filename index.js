const axios = require("axios");
const fs = require("fs");
const Jimp = require("jimp");
const cheerio = require("cheerio");

const width1 = 0.2;
const height1 = 0.1;

function optionIndex(answer) {
  const match = answer.trim().match(/(?:^|[\s:.(])([1-4a-d])\)?[.]?$/i);
  if (!match) return -1;
  const value = match[1].toLowerCase();
  return /[1-4]/.test(value) ? Number(value) - 1 : value.charCodeAt(0) - 97;
}

async function getData(url1,difficulty1,exam1,subject1) {
  await axios
    .get(url1)
    .then((response) => {
      const html = response.data;
      const $ = cheerio.load(html);
      let questionsArray = [];
      $(".questions").each((_, questionContainer) => {

          const questionObject = {};

          const questionText = $(questionContainer)
            .find(".question-title")
            .text()
            .trim()
            .replace(
              /(?:^\(\w\)|^[a-zA-Z])\)|^\(\w\)|^\w+\.\s|^\b\d+\)\s/g,
              ""
            );
          questionObject.questionText = questionText;
          questionObject.difficulty = difficulty1;
          questionObject.exam = exam1;
          questionObject.subject = subject1;
          if ($(questionContainer).find(".question-title img").length != 0) {
            const img = $(questionContainer)
              .find(".question-title img")
              .attr("src");
            questionObject.img = img;
          }
          const optionsArray = [];
          $(questionContainer)
            .find(".sub-question")
            .each((i, subElement) => {
              optionsArray.push(
                $(subElement)
                  .text()
                  .trim()
                  .replace(
                    /(?:^\(\w\)|^[a-zA-Z])\)|^\(\w\)|^\w+\.\s|^\b\d+\)\s/g,
                    ""
                  )
              );
            });
          questionObject.options = optionsArray;

          const answer = $(questionContainer).find(".sub-answer strong").first().text();
          questionObject.correctOption = optionIndex(answer);
          if (questionObject.correctOption >= 0 && optionsArray.length === 4 && questionText) {
            questionsArray.push({ ...questionObject, url: url1, ...(questionObject.img ? { bookMarkCover: false } : {}) });
          }
      });
      if (!questionsArray.length) return;
      const previous = fs.existsSync("data.json")
        ? JSON.parse(fs.readFileSync("data.json", "utf8"))
        : [];
      if (!Array.isArray(previous)) throw new Error("Expected an array in data.json");
      fs.writeFileSync("data.json", JSON.stringify([...previous, ...questionsArray], null, 2));
    });
}

async function sendData(data) {
  const form = new FormData();
  if (data.img) {
    const [image, cover] = await Promise.all([Jimp.read(data.img), Jimp.read("cover.png")]);
    const width = Math.max(1, Math.round(image.getWidth() * width1));
    const height = Math.max(1, Math.round(image.getWidth() * height1));
    image.composite(cover.resize(width, height), image.getWidth() - width, 0);
    const buffer = await image.getBufferAsync(Jimp.MIME_JPEG);
    form.append("img", new Blob([buffer], { type: Jimp.MIME_JPEG }), "composite.jpg");
  }

  form.append("options", JSON.stringify(data.options));
  for (const key of ["questionText", "correctOption", "exam", "subject", "difficulty"]) {
    form.append(key, String(data[key]));
  }
  await axios.post("http://localhost:4040/admin/addMQuestion", form, { timeout: 15000 });
}

async function upload(filename) {
  const questions = JSON.parse(fs.readFileSync(filename, "utf8"));
  if (!Array.isArray(questions)) throw new Error("Expected an array of questions");
  for (const question of questions) await sendData(question);
  console.log("Uploaded %d questions", questions.length);
}

module.exports = { optionIndex, getData };
if (require.main === module) {
  upload(process.argv[2] || "JeeMath.json").catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
