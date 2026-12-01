"use strict";

const fs = require("fs");
const path = require("path");

const [matchFile, srtFile, resultsFile, baseCuesFile, outputFile] =
  process.argv.slice(2);

if (![matchFile, srtFile, resultsFile, baseCuesFile, outputFile].every(Boolean)) {
  console.error(
    "Usage: node generate-recent-form-cues.js MATCH.json INPUT.srt RESULTS.json BASE_CUES.json OUTPUT.json"
  );
  process.exit(1);
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function normalize(value = "") {
  return String(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, " ")
    .trim()
    .replace(/\s+/g, " ")
    .replace(/(?<=[\p{Script=Myanmar}\p{M}])\s+(?=[\p{Script=Myanmar}\p{M}])/gu, "");
}

function parseSrt(content) {
  const blocks = content.replace(/^\uFEFF/, "").split(/\r?\n\s*\r?\n/);
  const captions = [];

  for (const block of blocks) {
    const lines = block.split(/\r?\n/);
    const timeIndex = lines.findIndex(line => line.includes("-->"));
    if (timeIndex < 0) continue;

    const match = lines[timeIndex].match(
      /(\d{2}):(\d{2}):(\d{2})[,.](\d{3})\s*-->\s*(\d{2}):(\d{2}):(\d{2})[,.](\d{3})/
    );
    if (!match) continue;

    const seconds = (h, m, s, ms) =>
      Number(h) * 3600 + Number(m) * 60 + Number(s) + Number(ms) / 1000;

    const text = lines.slice(timeIndex + 1)
      .join(" ")
      .replace(/<[^>]*>/g, "")
      .replace(/\s+/g, " ")
      .trim();

    captions.push({
      start: seconds(...match.slice(1, 5)),
      end: seconds(...match.slice(5, 9)),
      text,
    });
  }

  return captions;
}

function validFive(results, side) {
  const team = results?.[side];
  if (team?.available !== true || team?.count !== 5 ||
      !Array.isArray(team.matches) || team.matches.length !== 5) {
    return false;
  }

  return team.matches.every(match =>
    match &&
    match.opponentName &&
    Number.isFinite(Number(match.selectedScore)) &&
    Number.isFinite(Number(match.opponentScore)) &&
    ["W", "D", "L"].includes(match.result)
  );
}

function extractSpokenName(textBeforePhrase, fallback) {
  const before = textBeforePhrase.slice(-100);
  const possessive = Math.max(before.lastIndexOf("ရဲ့"), before.lastIndexOf("၏"));

  if (possessive < 0) return fallback;

  let namePart = before.slice(0, possessive)
    .split(/[။၊!?]/u)
    .pop()
    .trim();

  const words = namePart.split(/\s+/u).filter(Boolean);
  return words.length ? words.slice(-3).join(" ") : fallback;
}

try {
  const match = readJson(matchFile);
  const results = readJson(resultsFile);
  const baseCues = readJson(baseCuesFile);
  const captions = parseSrt(fs.readFileSync(srtFile, "utf8"));

  if (!captions.length) throw new Error("No valid SRT captions found.");
  if (!Array.isArray(baseCues)) throw new Error("Base cues must be an array.");

  const joined = captions.map(c => c.text).join("\n");
  const offsets = [];
  let cursor = 0;

  for (const caption of captions) {
    offsets.push({ start: cursor, end: cursor + caption.text.length });
    cursor += caption.text.length + 1;
  }

  const pattern = /နောက်ဆုံး\s*(?:ငါး|၅|5)\s*ပွဲ|last\s*(?:five|5)/giu;
  const occurrences = [];
  let found;

  while ((found = pattern.exec(joined)) !== null) {
    const startIndex = offsets.findIndex(item =>
      found.index >= item.start && found.index <= item.end
    );
    const endPosition = found.index + found[0].length;
    const endIndex = offsets.findIndex(item =>
      endPosition >= item.start && endPosition <= item.end
    );

    if (startIndex < 0 || endIndex < 0) continue;

    const context = joined.slice(
      Math.max(0, found.index - 100),
      Math.min(joined.length, endPosition + 100)
    );

    if (/(ထိပ်တိုက်|တွေ့ဆုံမှု|head\s*to\s*head|h2h)/iu.test(context)) {
      continue;
    }

    occurrences.push({
      startIndex,
      endIndex,
      startSeconds: captions[startIndex].start,
      endSeconds: captions[endIndex].end,
      textBefore: joined.slice(Math.max(0, found.index - 100), found.index),
    });
  }

  // Extend each Results cue through its follow-up form statistics.
  const sectionTransitionPattern = /(အထူးသဖြင့်|တိုက်စ)/u;

  for (const occurrence of occurrences) {
    for (let i = occurrence.endIndex; i < captions.length; i++) {
      if (sectionTransitionPattern.test(captions[i].text)) {
        occurrence.endSeconds = captions[i].end;
        break;
      }
    }
  }

  const sides = ["home", "away"];
  const resultsCues = [];

  occurrences.forEach((occurrence, index) => {
    const side = sides[index];
    if (!side || !validFive(results, side)) return;

    const fallback = side === "home"
      ? (match.homeShort || match.homeTeam)
      : (match.awayShort || match.awayTeam);

    const spokenTeamName = extractSpokenName(
      occurrence.textBefore,
      fallback
    );

    resultsCues.push({
      captionIndex: occurrence.startIndex + 1,
      kind: "results",
      team: side,
      spokenTeamName,
      startSeconds: occurrence.startSeconds,
      endSeconds: occurrence.endSeconds,
    });
  });

  const otherCues = baseCues.filter(cue => cue.kind !== "results");
  const output = [...otherCues, ...resultsCues]
    .sort((a, b) => a.captionIndex - b.captionIndex);

  const destination = path.resolve(outputFile);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.writeFileSync(destination, `${JSON.stringify(output, null, 2)}\n`);

  console.log(`Captions: ${captions.length}`);
  console.log(`Recent Form phrases found: ${occurrences.length}`);
  console.log(`Valid Recent Form cues: ${resultsCues.length}`);
  for (const cue of resultsCues) {
    console.log(
      `RESULTS ${cue.team}: ${cue.spokenTeamName} ` +
      `${cue.startSeconds.toFixed(2)}s–${cue.endSeconds.toFixed(2)}s`
    );
  }
  console.log(`Output: ${destination}`);
} catch (error) {
  console.error(`RECENT FORM GENERATION FAILED: ${error.message}`);
  process.exit(1);
}
