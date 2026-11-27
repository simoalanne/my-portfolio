import { expect, it } from "bun:test";

import { resumeDocument } from "./pdf";

const both = (text: string) => ({ en: text, fi: text });

it("renders a PDF from the portfolio", async () => {
  const pdf = await resumeDocument(
    {
      profile: {
        id: 1,
        name: "Test Person",
        email: "test@example.com",
        phone: null,
        website: "https://example.com",
        location: both("Tampere"),
        headline: both("Developer"),
        summary: both("Summary"),
        links: [{ label: both("GitHub"), url: "https://github.com/test" }],
      },
      experience: [
        {
          id: 1,
          organization: "Työpaikka Oy",
          location: null,
          roles: [
            {
              title: both("Kehittäjä"),
              start: "2024-01",
              end: null,
              bullets: { en: ["Built – things"], fi: ["Rakensin – asioita"] },
            },
          ],
        },
      ],
      projects: [],
      education: [],
      skills: [],
    },
    "fi",
  ).getBuffer();
  expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
});
