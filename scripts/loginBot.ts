import puppeteer from "puppeteer";

(async () => {
  const browser = await puppeteer.launch({
    headless: false,
    userDataDir: "./bot-profile",
    defaultViewport: null,
  });

  const page = await browser.newPage();

  await page.goto("https://accounts.google.com", {
    waitUntil: "networkidle2",
  });

  console.log("👉 LOGIN MANUALLY with ai.meeting.bot21@gmail.com");
  console.log("👉 After login, open https://meet.google.com once");
  console.log("👉 Turn ON captions");
  console.log("👉 Then close the browser manually");

})();
