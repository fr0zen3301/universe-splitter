// mcp/server.js
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

import { splitUniverse, setOrigin } from "../src/components/calculation.js"

// The randomness sources are reached through the deployed site's proxies (functions/).
// Without an address every source fails and splits fall back to the device generator.
const origin = process.env.SPLITTER_ORIGIN;
if (origin) {
    setOrigin(origin);
} else {
    console.error("SPLITTER_ORIGIN is not set: splits will use the device RNG (not quantum)");
}

const server = new McpServer({ name: "universe-splitter", version: "0.1.0" });

server.registerTool(
    "split_universe",
    {
        title: "Split universe",
        description: "Picks between two options using quantum and signed-beacon randomness. Do not choose yourself; report the winner this tool returns. Weights are relative chances: 3 and 1 give 75% and 25%.",
        inputSchema: { option_a: z.string(), option_b: z.string(), weight_a: z.int().min(1).max(1000).default(1), weight_b: z.int().min(1).max(1000).default(1) },
    },
    async ({ option_a, option_b, weight_a, weight_b }) => {
        const result = await splitUniverse(weight_a, weight_b);
        const chosen = result.winner === 1 ? option_a : option_b
        const text = 
            `Result: ${chosen}\n` +
            `Options: ${option_a} (${result.p1}%) vs ${option_b} (${result.p2}%)\n` +
            `Draw: ${result.draw} of ${result.total}\n` +
            `Randomness: ${ result.quantum ? "quantum" : "not quantum"} (${result.sources.join(", ") || result.source })`;
        return { content: [{ type: "text", text }] }
    }
);

server.registerPrompt(
    "split-universe",
    {
        title: "Split universe",
        description: "Enter two alternatives. The universe will split. Which one you find yourself in is random, weighted by the numbers you set.",
        argsSchema: { options: z.string().describe("e.g 'dead' and 'alive'") }
    },
    ({options }) => ({
        messages: [{role: "user", content: { type: "text", text: `The user wants to choose between ${options}. Parse the two options (and their weight if the user specified the weight) from the options. Call split_universe and announce the results in the app's many-worlds tone. Be mysterious and short. `}}]
    })
);

await server.connect(new StdioServerTransport());
console.error("universe-splitter MCP server running on stdio");