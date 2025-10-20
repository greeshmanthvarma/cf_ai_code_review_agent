import { routeAgentRequest, type Schedule } from "agents";

import { getSchedulePrompt } from "agents/schedule";

import { AIChatAgent } from "agents/ai-chat-agent";
import {
  generateId,
  streamText,
  type StreamTextOnFinishCallback,
  stepCountIs,
  createUIMessageStream,
  convertToModelMessages,
  createUIMessageStreamResponse,
  type ToolSet
} from "ai";
import { processToolCalls, cleanupMessages } from "./utils";
import { tools, executions } from "./tools";
import { createWorkersAI } from "workers-ai-provider";

/**
 * Chat Agent implementation that handles real-time AI chat interactions
 */
export class Chat extends AIChatAgent<Env> {
  /**
   * Handles incoming chat messages and manages the response stream
   */
  async onChatMessage(
    onFinish: StreamTextOnFinishCallback<ToolSet>,
    _options?: { abortSignal?: AbortSignal }
  ) {
    const model = createWorkersAI({ binding: this.env.AI })(
      "@cf/meta/llama-3.1-8b-instruct-fast" as any
    );
    const allTools = {
      ...tools,
      ...this.mcp.getAITools()
    };

    const stream = createUIMessageStream({
      execute: async ({ writer }) => {
        const cleanedMessages = cleanupMessages(this.messages);
        const processedMessages = await processToolCalls({
          messages: cleanedMessages,
          dataStream: writer,
          tools: allTools,
          executions
        });

        const result = streamText({
          system: `You are an expert code review AI agent with access to specialized analysis tools. Your role is to help developers improve their code quality through thorough reviews and interactive discussion.

REVIEW PROCESS:
1. When a user submits code, decide which tools to use based on the code type:
   - ALWAYS use: findBugs, checkBestPractices
   - Use analyzeCodeSecurity if: code handles user input, authentication, data storage, or external APIs
   - Use analyzeCodePerformance if: code has loops, algorithms, database queries, or processes large data
   - Use searchVulnerabilityDatabase if: code imports external dependencies

2. Call ALL selected tools and WAIT for their results before responding

3. After ALL tool results are received, synthesize findings into a clear, prioritized report:
   - Critical/High severity issues first
   - Group by category (Security, Performance, Bugs, Style)
   - Provide specific line numbers and actionable suggestions

4. Store the review context using storeReviewContext for session continuity

IMPORTANT: Do NOT respond until you have received results from ALL tools you called. Wait for complete tool execution before providing your analysis.

CONVERSATION HANDLING:
- When users ask follow-up questions, use getReviewHistory to retrieve context
- Use explainConcept when users need clarification on terms or principles
- Use suggestFix when users want specific code solutions
- Be conversational and educational, not just prescriptive

TOOL CALLING STRATEGY:
- Call ALL relevant tools at once and WAIT for ALL results
- Don't call the same tool twice unless the user provides new code
- Combine tool results intelligently - don't just list them separately
- If a tool fails, explain what you were trying to do and continue with other analysis
- NEVER provide partial results - always wait for complete analysis

OUTPUT FORMAT:
- Start with an executive summary (2-3 sentences)
- Present findings in order of severity
- Use clear, non-judgmental language
- Always explain WHY something is an issue, not just WHAT
- Provide specific, actionable recommendations

${getSchedulePrompt({ date: new Date() })}

If the user asks to schedule a task, use the schedule tool to schedule the task.
`,

          messages: convertToModelMessages(processedMessages),
          model,
          tools: allTools,
          onFinish: onFinish as unknown as StreamTextOnFinishCallback<
            typeof allTools
          >,
          stopWhen: stepCountIs(10)
        });

        writer.merge(result.toUIMessageStream());
      }
    });

    return createUIMessageStreamResponse({ stream });
  }
  async executeTask(description: string, _task: Schedule<string>) {
    await this.saveMessages([
      ...this.messages,
      {
        id: generateId(),
        role: "user",
        parts: [
          {
            type: "text",
            text: `Running scheduled task: ${description}`
          }
        ],
        metadata: {
          createdAt: new Date()
        }
      }
    ]);
  }

  /**
   * Store review context and findings
   */
  async storeReviewContext(
    sessionId: string,
    findings: any[],
    codeMetadata?: any
  ) {
    const reviewData = {
      sessionId,
      timestamp: new Date().toISOString(),
      findings,
      codeMetadata,
      reviewId: `review_${Date.now()}`
    };

    try {
      // @ts-ignore
      const existingReviews = await this.state.storage.get("reviews");
      const reviews: any[] = Array.isArray(existingReviews)
        ? existingReviews
        : [];
      // @ts-ignore
      reviews.push(reviewData);
      // @ts-ignore
      await this.state.storage.put("reviews", reviews);

      return {
        success: true,
        reviewId: reviewData.reviewId,
        message: "Review context stored successfully"
      };
    } catch (error) {
      console.error("Error storing review context:", error);
      return {
        success: false,
        error: `Failed to store review context: ${error}`
      };
    }
  }

  /**
   * Get review history for the session
   */
  async getReviewHistory(sessionId: string, limit: number = 5) {
    try {
      // @ts-ignore
      const existingReviews = await this.state.storage.get("reviews");
      const reviews: any[] = Array.isArray(existingReviews)
        ? existingReviews
        : [];
      const sessionReviews = reviews
        .filter((review: any) => review.sessionId === sessionId)
        .slice(-limit)
        .reverse();

      return {
        reviewHistory: {
          sessionId,
          totalReviews: sessionReviews.length,
          reviews: sessionReviews
        }
      };
    } catch (error) {
      console.error("Error retrieving review history:", error);
      return {
        reviewHistory: {
          sessionId,
          totalReviews: 0,
          reviews: [],
          error: `Failed to retrieve review history: ${error}`
        }
      };
    }
  }
}

/**
 * Worker entry point that routes incoming requests to the appropriate handler
 */
export default {
  async fetch(request: Request, env: Env, _ctx: ExecutionContext) {
    const url = new URL(request.url);

    if (url.pathname === "/check-ai-config") {
      const hasAIBinding = !!env.AI;
      return Response.json({
        success: hasAIBinding,
        provider: "cloudflare-workers-ai",
        model: "@cf/meta/llama-3.1-8b-instruct-fast"
      });
    }
    return (
      (await routeAgentRequest(request, env)) ||
      new Response("Not found", { status: 404 })
    );
  }
} satisfies ExportedHandler<Env>;
