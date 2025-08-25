// import * as cheerio from "cheerio";
// import axios from "axios";

// async function init(url) {
//     const { data } = await axios.get(url,{
//         headers : {"User-Agent" : "Mozilla/5.0"}
//     })

//     const $ = cheerio.load(data)

//     const mainContent = $("div.doc-content").text().trim();

//     console.log(mainContent.replace(/\s+/g, " ").trim())
// }

// init("https://docs.chaicode.com/youtube/chai-aur-html/introduction/")

import puppeteer from "puppeteer";

async function extractDynamic(url) {
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();

  await page.goto(url, { waitUntil: "networkidle0" });

  // Try multiple common selectors
  const selectors = ["main", "article", "div[class*='content']", "div[class*='doc']"];
  let mainContent = "";

  for (const sel of selectors) {
    try {
      await page.waitForSelector(sel, { timeout: 5000 });
      mainContent = await page.$eval(sel, el => el.innerText);
      if (mainContent) break;
    } catch {}
  }

  await browser.close();
  console.log(mainContent.replace(/\s+/g, " ").trim())
}

extractDynamic("https://docs.chaicode.com/youtube/chai-aur-html/introduction/")

