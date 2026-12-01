import { Agent, run, setDefaultOpenAIClient, tool } from "@openai/agents";
import axios from "axios";
import { z } from "zod";
import { openrouterClient } from "../client.js";

setDefaultOpenAIClient(openrouterClient);

const weatherTool = tool({
	name: "weather_tool",
	description:
		"You are weather tool that fetches the weather information of city",
	parameters: z.object({
		city: z.string().describe("name of the city"),
	}),
	execute: async ({ city }) => {
		console.log(`🔨 Calling the weather API for ${city}`);
		const url = `https://wttr.in/${city.toLowerCase()}?format=%C+%t`;
		const response = await axios.get(url, { responseType: "json" });
		return `The current weather in ${city} ${response.data}`;
	},
});

const weatherAgent = new Agent({
	name: "weather agent",
	instructions:
		"You are a weather agent who fetches the weather information by the city name given by the user using the tool provided named weather_tool",
	model: "openai/gpt-4o-mini",
	tools: [weatherTool],
	outputType: z.object({
		weather_reports: z
			.array(
				z.object({
					city: z.string().describe("The city or location name"),
					degree_c: z
						.number()
						.describe("The degree celsius of the temperature"),
					condition: z
						.string()
						.optional()
						.describe("The current weather condition"),
				}),
			)
			.describe("List of weather reports for all requested cities"),
	}),
});

async function main(query = "") {
	const result = await run(weatherAgent, query);
	console.log(result.finalOutput);
}

main("give me the weather of Delhi, Mumbai and Kolkata");
