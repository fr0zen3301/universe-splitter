// mcp/server.js
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

import { splitUniverse, setOrigin, setDirectMode, MAX_WEIGHT } from "../src/components/calculation.js";

// Node has no CORS restrictions, so query upstream sources directly by default.
// SPLITTER_ORIGIN is optional (used only to reach the site's ANU proxy if no local ANU_API_KEY is set).
setDirectMode(true, { anuApiKey: process.env.ANU_API_KEY });
if (process.env.SPLITTER_ORIGIN) {
    setOrigin(process.env.SPLITTER_ORIGIN);
}

const server = new McpServer({ name: "universe-splitter", version: "0.2.0" });

server.registerTool(
    "split_universe",
    {
        title: "Split universe",
        description: "Picks between two options using quantum and signed-beacon randomness. Do not choose yourself; report the winner this tool returns. Weights are relative chances: 3 and 1 give 75% and 25%.",
        inputSchema: {
            option_a: z.string(),
            option_b: z.string(),
            weight_a: z.int().min(1).max(MAX_WEIGHT).default(1),
            weight_b: z.int().min(1).max(MAX_WEIGHT).default(1),
        },
    },
    async ({ option_a, option_b, weight_a, weight_b }) => {
        const result = await splitUniverse(weight_a, weight_b);
        const chosen = result.winner === 1 ? option_a : option_b;
        const sourceSummary = result.sources.length
            ? `${result.sources.join(", ")} + local entropy`
            : result.source;
        const text =
            `Result: ${chosen}\n` +
            `Options: ${option_a} (${result.p1}%) vs ${option_b} (${result.p2}%)\n` +
            `Draw: ${result.draw} of ${result.total} (value ${result.value})\n` +
            `Randomness: ${result.quantum ? "quantum" : "not quantum"} (${sourceSummary})\n` +
            `SHA-256: ${result.hash}\n` +
            `Input: ${result.combined}`;
        return { content: [{ type: "text", text }] };
    }
);

server.registerPrompt(
    "split-universe",
    {
        title: "Split universe",
        description: "Enter two alternatives. A quantum draw reveals which branch you find yourself in, weighted by the numbers you set.",
        argsSchema: { options: z.string().describe("e.g 'dead' and 'alive'") },
    },
    ({ options }) => ({
        messages: [{
            role: "user",
            content: {
                type: "text",
                text: `The user wants to choose between ${options}. Parse the two options (and their weight if the user specified the weight) from the options. Call split_universe and announce the results in the app's many-worlds tone. Be mysterious and short.`,
            },
        }],
    })
);

await server.connect(new StdioServerTransport());
console.error("universe-splitter MCP server running on stdio");
