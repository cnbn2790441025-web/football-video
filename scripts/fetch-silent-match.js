"use strict";

const fs = require("fs");
const path = require("path");
const {assetSlug, matchKeyVariants} = require("./team-resolver");

const API = "https://api.football-data.org/v4";
const API_KEY = process.env.FOOTBALL_DATA_API_KEY;

function dateString(date) {
  return date.toISOString().slice(0, 10);
}

function formatDate(date, timezone, options) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone,
    ...options,
  }).format(date);
}

function formatTime(date, timezone) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date);
}

function normalizeKey(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

async function apiGet(endpoint) {
  const response = await fetch(`${API}${endpoint}`, {
    headers: {"X-Auth-Token": API_KEY},
  });

  if (!response.ok) {
    throw new Error(
      `football-data API ${response.status}: ${await response.text()}`
    );
  }

  return response.json();
}

async function saveCrest(team) {
  const url = team.crest;

  if (!url || !/^https:\/\//i.test(url)) {
    throw new Error(`No crest URL for ${team.name}`);
  }

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Cannot download crest for ${team.name}`);
  }

  const contentType = (response.headers.get("content-type") || "").toLowerCase();
  const pathname = new URL(url).pathname.toLowerCase();

  let extension;
  if (contentType.includes("image/png") || pathname.endsWith(".png")) {
    extension = ".png";
  } else if (
    contentType.includes("image/svg+xml") ||
    pathname.endsWith(".svg")
  ) {
    extension = ".svg";
  } else {
    throw new Error(
      `Unsupported crest format for ${team.name}: ${contentType || pathname}`
    );
  }

  const filename = `${assetSlug(team.name)}-silent${extension}`;
  const directory = path.join("public", "assets", "logos");

  fs.mkdirSync(directory, {recursive: true});
  fs.writeFileSync(
    path.join(directory, filename),
    Buffer.from(await response.arrayBuffer())
  );

  return `assets/logos/${filename}`;
}

async function main() {
  const matchKey = process.argv[2];

  if (!API_KEY) {
    throw new Error("FOOTBALL_DATA_API_KEY secret is missing");
  }

  if (!matchKey || !/^[a-z0-9-]+$/i.test(matchKey)) {
    throw new Error("Usage: node scripts/fetch-silent-match.js home-away");
  }

  const today = new Date();
  const endDate = new Date(today);
  endDate.setUTCDate(endDate.getUTCDate() + 370);

  console.log("Loading competitions available to this API key...");
  const competitionData = await apiGet("/competitions");
  const competitions = (competitionData.competitions || [])
    .map(item => item.code)
    .filter(Boolean);

  if (!competitions.length) {
    throw new Error("No accessible competitions returned by API");
  }

  console.log(`Accessible competitions: ${competitions.length}`);
  console.log(`Searching fixture: ${matchKey}`);

  const requestedKey = normalizeKey(matchKey);
  let fixture = null;
  let windowStart = new Date(today);

  while (windowStart <= endDate && !fixture) {
    const windowEnd = new Date(windowStart);
    windowEnd.setUTCDate(windowEnd.getUTCDate() + 9);

    if (windowEnd > endDate) {
      windowEnd.setTime(endDate.getTime());
    }

    const query = new URLSearchParams({
      dateFrom: dateString(windowStart),
      dateTo: dateString(windowEnd),
      competitions: competitions.join(","),
      limit: "500",
    });

    console.log(
      `Checking fixtures: ${dateString(windowStart)} to ${dateString(windowEnd)}`
    );

    const matchData = await apiGet(`/matches?${query}`);

    const candidates = (matchData.matches || [])
      .filter(match => {
        if (!match.homeTeam?.name || !match.awayTeam?.name) return false;

        const variants = matchKeyVariants(
          match.homeTeam.name,
          match.awayTeam.name
        );

        return variants.some(
          variant => normalizeKey(variant) === requestedKey
        );
      })
      .filter(match => match.status !== "CANCELLED")
      .sort((a, b) => new Date(a.utcDate) - new Date(b.utcDate));

    fixture = candidates[0] || null;

    windowStart = new Date(windowEnd);
    windowStart.setUTCDate(windowStart.getUTCDate() + 1);
  }

  if (!fixture) {
    throw new Error(
      `No upcoming fixture found for "${matchKey}" ` +
      `in the accessible competitions and date range`
    );
  }

  const kickoff = new Date(fixture.utcDate);

  if (Number.isNaN(kickoff.getTime())) {
    throw new Error("Invalid fixture kickoff date from API");
  }

  console.log(
    `Selected: ${fixture.homeTeam.name} vs ${fixture.awayTeam.name}`
  );
  console.log(`Competition: ${fixture.competition?.name || "Unknown"}`);
  console.log(`UTC: ${fixture.utcDate}`);

  const [homeLogo, awayLogo] = await Promise.all([
    saveCrest(fixture.homeTeam),
    saveCrest(fixture.awayTeam),
  ]);

  const output = {
    homeTeam: fixture.homeTeam.name,
    awayTeam: fixture.awayTeam.name,
    homeShort: fixture.homeTeam.tla || fixture.homeTeam.shortName,
    awayShort: fixture.awayTeam.tla || fixture.awayTeam.shortName,
    matchDate: formatDate(kickoff, "Europe/London", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    }),
    matchDay: formatDate(kickoff, "Europe/London", {
      weekday: "long",
    }),
    kickoffUK: formatTime(kickoff, "Europe/London"),
    kickoffMyanmar: formatTime(kickoff, "Asia/Yangon"),
    utcDate: fixture.utcDate,
    status: fixture.status,
    stadium: fixture.venue || "TBC",
    homeLogo,
    awayLogo,
  };

  fs.mkdirSync("src", {recursive: true});
  fs.writeFileSync(
    "src/matchData.json",
    JSON.stringify(output, null, 2) + "\n"
  );

  console.log("Generated src/matchData.json successfully.");
  console.log(JSON.stringify(output, null, 2));
}

main().catch(error => {
  console.error(`SILENT FIXTURE ERROR: ${error.message}`);
  process.exit(1);
});
