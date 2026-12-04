import http from "node:http";

const PORT = Number(process.env.PORT ?? 3002);

const server = http.createServer((req, res) => {
  res.setHeader("Content-Type", "text/plain; charset=utf-8");

  let url;
  try {
    url = new URL(req.url, `http://${req.headers.host}`);
  } catch {
    res.statusCode = 400;
    res.end("Invalid request URL");
    return;
  }

  switch (`${req.method} ${url.pathname}`) {
    case "GET /echo":
      res.statusCode = 200;
      res.end(url.searchParams.get("value") ?? "");
      return;

    case "GET /technologies": {
      const technologies = [
        { id: 1, name: "JavaScript", category: "Language" },
        { id: 2, name: "Node.js", category: "Runtime" },
        { id: 3, name: "HTTP", category: "Protocol" },
        { id: 4, name: "Telegram Bot API", category: "API" },
      ];

      res.statusCode = 200;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.end(JSON.stringify(technologies));
      return;
    }

    case "GET /schedule": {
      res.setHeader("Content-Type", "application/json; charset=utf-8");

      const from = url.searchParams.get("from");
      const to = url.searchParams.get("to");
      const invalidDate = [from, to].some((value) => {
        if (value === null) return false;
        if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return true;

        const date = new Date(`${value}T00:00:00Z`);
        return (
          Number.isNaN(date.getTime()) ||
          date.toISOString().slice(0, 10) !== value
        );
      });

      if (invalidDate || (from !== null && to !== null && from > to)) {
        res.statusCode = 400;
        res.end(
          JSON.stringify({
            error: "Use valid dates in YYYY-MM-DD format, with from no later than to.",
          }),
        );
        return;
      }

      const schedule = [
        { date: "2026-12-01", topic: "JavaScript" },
        { date: "2026-12-05", topic: "Node.js" },
        { date: "2026-12-07", topic: "HTTP" },
        { date: "2026-12-09", topic: "Telegram Bot API" },
      ];
      const filteredSchedule = schedule.filter(
        ({ date }) => (from === null || date >= from) && (to === null || date <= to),
      );

      res.statusCode = 200;
      res.end(JSON.stringify(filteredSchedule));
      return;
    }

    default:
      res.statusCode = 404;
      res.end("Not Found");
  }
});

server.listen(PORT, () => {
  console.log(`Server is listening on port ${server.address().port}`);
});
