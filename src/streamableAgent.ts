import { openrouterClient } from "../client.js";
import {
	Agent,
	setDefaultOpenAIClient,
	hostedMcpTool,
	run,
	MCPServerStreamableHttp,
} from "@openai/agents";

setDefaultOpenAIClient(openrouterClient);

const githubMcpServer = new MCPServerStreamableHttp({
	name: "GitMcp Documentation server",
	url: "https://gitmcp.io/openai/codex",
});

const agent = new Agent({
	name: "MCP Assistant",
	instructions: "You must always the MCP tools to answer the question.",
	model: "openrouter/free",
    mcpServers: [githubMcpServer],
});

async function main(query: string) {
	await githubMcpServer.connect();
	const result = await run(agent, query);
	console.log(result.finalOutput);
	await githubMcpServer.close();
}

main("What is this repo about?");
