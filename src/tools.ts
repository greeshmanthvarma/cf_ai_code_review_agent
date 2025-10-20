import { tool, type ToolSet } from "ai";
import { z } from "zod/v3";

import type { Chat } from "./server";
import { getCurrentAgent } from "agents";

const analyzeCodeSecurity = tool({
  name: "analyze_code_security",
  description:
    "Performs deep security analysis on code snippets. Checks for SQL injection, XSS, CSRF, authentication issues, insecure dependencies, hardcoded secrets, and other security vulnerabilities.",
  inputSchema: z.object({
    code: z.string().describe("The code snippet to analyze"),
    language: z
      .enum(["javascript", "python", "go", "typescript", "rust", "java"])
      .describe("Programming language of the code"),
    context: z
      .string()
      .optional()
      .describe(
        "Additional context about where this code runs (frontend, backend, API, etc.)"
      )
  }),
  execute: async ({ code, language, context }) => {
    const { agent } = getCurrentAgent<Chat>();
    if (!agent) {
      return {
        securityAnalysis: {
          totalFindings: 0,
          critical: 0,
          high: 0,
          medium: 0,
          low: 0,
          findings: [],
          error: "Agent not available"
        }
      };
    }
    const AI = (agent as any).env?.AI;

    const securityPrompt = `Analyze this ${language} code for security vulnerabilities:

\`\`\`${language}
${code}
\`\`\`

Context: ${context || "No additional context"}

Please identify:
1. SQL injection vulnerabilities
2. Cross-site scripting (XSS) risks
3. Authentication and authorization issues
4. Hardcoded secrets or credentials
5. Input validation problems
6. Insecure direct object references
7. Security misconfigurations
8. Sensitive data exposure

Return findings in this JSON format:
{
  "findings": [
    {
      "severity": "critical|high|medium|low",
      "type": "vulnerability type",
      "description": "detailed description",
      "line": line_number,
      "recommendation": "how to fix"
    }
  ]
}`;

    if (!AI) {
      return {
        securityAnalysis: {
          totalFindings: 0,
          critical: 0,
          high: 0,
          medium: 0,
          low: 0,
          findings: [],
          error: "AI binding not available"
        }
      };
    }

    try {
      const response = await AI.run("@cf/meta/llama-3-8b-instruct", {
        messages: [{ role: "user", content: securityPrompt }],
        max_tokens: 2000,
        temperature: 0.1
      });

      const analysis = JSON.parse(response.response);

      return {
        securityAnalysis: {
          totalFindings: analysis.findings?.length || 0,
          critical:
            analysis.findings?.filter((f: any) => f.severity === "critical")
              .length || 0,
          high:
            analysis.findings?.filter((f: any) => f.severity === "high")
              .length || 0,
          medium:
            analysis.findings?.filter((f: any) => f.severity === "medium")
              .length || 0,
          low:
            analysis.findings?.filter((f: any) => f.severity === "low")
              .length || 0,
          findings: analysis.findings || []
        }
      };
    } catch (error) {
      console.error("Security analysis error:", error);
      return {
        securityAnalysis: {
          totalFindings: 0,
          critical: 0,
          high: 0,
          medium: 0,
          low: 0,
          findings: [],
          error: "Failed to perform security analysis"
        }
      };
    }
  }
});

/**
 * TOOL 2: Performance analysis
 * Identifies performance bottlenecks and inefficiencies
 */
const analyzeCodePerformance = tool({
  name: "analyze_code_performance",
  description:
    "Analyzes code for performance issues including time complexity, space complexity, inefficient algorithms, N+1 queries, memory leaks, and optimization opportunities.",
  inputSchema: z.object({
    code: z.string().describe("The code snippet to analyze"),
    language: z.string().describe("Programming language"),
    expectedScale: z
      .string()
      .optional()
      .describe(
        "Expected data scale (e.g., '1000 items', 'millions of records')"
      )
  }),
  execute: async ({ code, language, expectedScale }) => {
    const { agent } = getCurrentAgent<Chat>();
    if (!agent) {
      return {
        performanceAnalysis: {
          totalFindings: 0,
          high: 0,
          medium: 0,
          low: 0,
          findings: [],
          error: "Agent not available"
        }
      };
    }
    const AI = (agent as any).env?.AI;

    const performancePrompt = `Analyze this ${language} code for performance issues:

\`\`\`${language}
${code}
\`\`\`

Expected scale: ${expectedScale || "Not specified"}

Please identify:
1. Time complexity issues (Big O notation)
2. Space complexity problems
3. Inefficient algorithms
4. Memory leaks
5. N+1 query problems
6. Inefficient data structures
7. Unnecessary iterations
8. Blocking operations
9. Resource-intensive operations

Return findings in this JSON format:
{
  "findings": [
    {
      "severity": "high|medium|low",
      "type": "performance issue type",
      "description": "detailed description",
      "line": line_number,
      "complexity": "Big O notation",
      "recommendation": "how to optimize"
    }
  ]
}`;

    try {
      const response = await AI.run("@cf/meta/llama-3-8b-instruct", {
        messages: [{ role: "user", content: performancePrompt }],
        max_tokens: 2000,
        temperature: 0.1
      });

      const analysis = JSON.parse(response.response);

      return {
        performanceAnalysis: {
          totalFindings: analysis.findings?.length || 0,
          high:
            analysis.findings?.filter((f: any) => f.severity === "high")
              .length || 0,
          medium:
            analysis.findings?.filter((f: any) => f.severity === "medium")
              .length || 0,
          low:
            analysis.findings?.filter((f: any) => f.severity === "low")
              .length || 0,
          findings: analysis.findings || []
        }
      };
    } catch (error) {
      console.error("Performance analysis error:", error);
      return {
        performanceAnalysis: {
          totalFindings: 0,
          high: 0,
          medium: 0,
          low: 0,
          findings: [],
          error: "Failed to perform performance analysis"
        }
      };
    }
  }
});

/**
 * TOOL 3: Best practices checker
 * Verifies code follows language-specific best practices
 */
const checkBestPractices = tool({
  name: "check_best_practices",
  description:
    "Checks if code follows best practices, design patterns, naming conventions, and language-specific idioms. Provides suggestions for cleaner, more maintainable code.",
  inputSchema: z.object({
    code: z.string().describe("The code snippet to check"),
    language: z.string().describe("Programming language"),
    styleGuide: z
      .enum(["airbnb", "google", "pep8", "standard", "none"])
      .optional()
      .describe("Preferred style guide to check against")
  }),
  execute: async ({ code, language, styleGuide }) => {
    const { agent } = getCurrentAgent<Chat>();
    if (!agent) {
      return {
        bestPracticesAnalysis: {
          totalFindings: 0,
          medium: 0,
          low: 0,
          findings: [],
          error: "Agent not available"
        }
      };
    }
    const AI = (agent as any).env?.AI;

    const bestPracticesPrompt = `Analyze this ${language} code for best practices violations:

\`\`\`${language}
${code}
\`\`\`

Style guide: ${styleGuide || "none"}

Please check for:
1. Naming conventions (variables, functions, classes)
2. Code organization and structure
3. Function length and complexity
4. Error handling patterns
5. Code duplication
6. Magic numbers and constants
7. Documentation and comments
8. Design patterns usage
9. Language-specific idioms
10. Code readability and maintainability

Return findings in this JSON format:
{
  "findings": [
    {
      "severity": "medium|low",
      "type": "best practice violation type",
      "description": "detailed description",
      "line": line_number,
      "recommendation": "how to improve"
    }
  ]
}`;

    try {
      const response = await AI.run("@cf/meta/llama-3-8b-instruct", {
        messages: [{ role: "user", content: bestPracticesPrompt }],
        max_tokens: 2000,
        temperature: 0.1
      });

      const analysis = JSON.parse(response.response);

      return {
        bestPracticesAnalysis: {
          totalFindings: analysis.findings?.length || 0,
          medium:
            analysis.findings?.filter((f: any) => f.severity === "medium")
              .length || 0,
          low:
            analysis.findings?.filter((f: any) => f.severity === "low")
              .length || 0,
          findings: analysis.findings || []
        }
      };
    } catch (error) {
      console.error("Best practices analysis error:", error);
      return {
        bestPracticesAnalysis: {
          totalFindings: 0,
          medium: 0,
          low: 0,
          findings: [],
          error: "Failed to perform best practices analysis"
        }
      };
    }
  }
});

/**
 * TOOL 4: Bug detection
 * Static analysis to find logic errors and bugs
 */
const findBugs = tool({
  name: "find_bugs",
  description:
    "Performs static analysis to find potential bugs, logic errors, edge cases, null/undefined handling issues, race conditions, and error handling problems.",
  inputSchema: z.object({
    code: z.string().describe("The code snippet to analyze"),
    language: z.string().describe("Programming language"),
    testCoverage: z
      .boolean()
      .optional()
      .describe("Whether to suggest test cases for found issues")
  }),
  execute: async ({ code, language, testCoverage }) => {
    const { agent } = getCurrentAgent<Chat>();
    if (!agent) {
      return {
        bugAnalysis: {
          totalFindings: 0,
          high: 0,
          medium: 0,
          low: 0,
          findings: [],
          testSuggestions: [],
          error: "Agent not available"
        }
      };
    }
    const AI = (agent as any).env?.AI;

    const bugDetectionPrompt = `Analyze this ${language} code for potential bugs and logic errors:

\`\`\`${language}
${code}
\`\`\`

Please identify:
1. Null/undefined reference errors
2. Array bounds violations
3. Division by zero
4. Infinite loops
5. Logic errors and edge cases
6. Race conditions
7. Memory leaks
8. Exception handling issues
9. Type errors
10. Off-by-one errors

${testCoverage ? "Also suggest test cases for the identified issues." : ""}

Return findings in this JSON format:
{
  "findings": [
    {
      "severity": "high|medium|low",
      "type": "bug type",
      "description": "detailed description",
      "line": line_number,
      "recommendation": "how to fix"
    }
  ],
  "testSuggestions": ["test case 1", "test case 2"]
}`;

    try {
      const response = await AI.run("@cf/meta/llama-3-8b-instruct", {
        messages: [{ role: "user", content: bugDetectionPrompt }],
        max_tokens: 2000,
        temperature: 0.1
      });

      const analysis = JSON.parse(response.response);

      return {
        bugAnalysis: {
          totalFindings: analysis.findings?.length || 0,
          high:
            analysis.findings?.filter((f: any) => f.severity === "high")
              .length || 0,
          medium:
            analysis.findings?.filter((f: any) => f.severity === "medium")
              .length || 0,
          low:
            analysis.findings?.filter((f: any) => f.severity === "low")
              .length || 0,
          findings: analysis.findings || [],
          testSuggestions: analysis.testSuggestions || []
        }
      };
    } catch (error) {
      console.error("Bug detection error:", error);
      return {
        bugAnalysis: {
          totalFindings: 0,
          high: 0,
          medium: 0,
          low: 0,
          findings: [],
          testSuggestions: [],
          error: "Failed to perform bug detection"
        }
      };
    }
  }
});

/**
 * TOOL 5: Vulnerability database search
 * Check for known vulnerabilities in dependencies/patterns
 */
const searchVulnerabilityDatabase = tool({
  name: "search_vulnerability_database",
  description:
    "Searches for known CVEs and vulnerabilities related to dependencies, libraries, or code patterns used in the snippet.",
  inputSchema: z.object({
    dependencies: z
      .array(z.string())
      .optional()
      .describe("List of dependencies/packages used"),
    language: z.string().describe("Programming language"),
    codePattern: z
      .string()
      .optional()
      .describe("Specific code pattern or function to check")
  }),
  execute: async ({ dependencies, language, codePattern }) => {
    const { agent } = getCurrentAgent<Chat>();
    if (!agent) {
      return {
        vulnerabilitySearch: {
          totalVulnerabilities: 0,
          critical: 0,
          high: 0,
          vulnerabilities: [],
          error: "Agent not available"
        }
      };
    }
    const AI = (agent as any).env?.AI;

    const vulnerabilityPrompt = `Search for known vulnerabilities related to this ${language} code:

Dependencies: ${dependencies ? dependencies.join(", ") : "Not specified"}
Code pattern: ${codePattern || "Not specified"}

Please search for:
1. Known CVEs for the specified dependencies
2. Vulnerable code patterns
3. Security anti-patterns
4. Outdated or deprecated functions
5. Common vulnerability patterns in ${language}

Return findings in this JSON format:
{
  "vulnerabilities": [
    {
      "cve": "CVE-XXXX-XXXX",
      "severity": "critical|high|medium|low",
      "description": "vulnerability description",
      "dependency": "affected package",
      "affectedVersions": "version range",
      "recommendation": "how to fix"
    }
  ]
}`;

    try {
      const response = await AI.run("@cf/meta/llama-3-8b-instruct", {
        messages: [{ role: "user", content: vulnerabilityPrompt }],
        max_tokens: 2000,
        temperature: 0.1
      });

      const analysis = JSON.parse(response.response);

      return {
        vulnerabilitySearch: {
          totalVulnerabilities: analysis.vulnerabilities?.length || 0,
          critical:
            analysis.vulnerabilities?.filter(
              (v: any) => v.severity === "critical"
            ).length || 0,
          high:
            analysis.vulnerabilities?.filter((v: any) => v.severity === "high")
              .length || 0,
          vulnerabilities: analysis.vulnerabilities || []
        }
      };
    } catch (error) {
      console.error("Vulnerability search error:", error);
      return {
        vulnerabilitySearch: {
          totalVulnerabilities: 0,
          critical: 0,
          high: 0,
          vulnerabilities: [],
          error: "Failed to search vulnerabilities"
        }
      };
    }
  }
});

/**
 * TOOL 6: Store review context
 * Store information about the current review in Durable Object
 */
const storeReviewContext = tool({
  name: "store_review_context",
  description:
    "Stores review findings, code context, and analysis results in the session's Durable Object for future reference and conversation continuity.",
  inputSchema: z.object({
    sessionId: z.string().describe("Current review session ID"),
    findings: z.array(z.any()).describe("List of findings from the review"),
    codeMetadata: z
      .object({
        language: z.string(),
        lines: z.number(),
        complexity: z.string().optional()
      })
      .optional()
      .describe("Metadata about the reviewed code")
  }),
  execute: async ({ sessionId, findings, codeMetadata }) => {
    const { agent } = getCurrentAgent<Chat>();

    try {
      const result = await agent!.storeReviewContext(
        sessionId,
        findings,
        codeMetadata
      );
      return result;
    } catch (error) {
      console.error("Error storing review context:", error);
      return {
        success: false,
        error: `Failed to store review context: ${error}`
      };
    }
  }
});

/**
 * TOOL 7: Get review history
 * Retrieve past reviews from the same session
 */
const getReviewHistory = tool({
  name: "get_review_history",
  description:
    "Retrieves previous code reviews and conversation history from the current session to provide context-aware answers.",
  inputSchema: z.object({
    sessionId: z.string().describe("Current review session ID"),
    limit: z.number().optional().describe("Number of past reviews to retrieve")
  }),
  execute: async ({ sessionId, limit = 5 }) => {
    const { agent } = getCurrentAgent<Chat>();

    try {
      const result = await agent!.getReviewHistory(sessionId, limit);
      return result;
    } catch (error) {
      console.error("Error retrieving review history:", error);
      return {
        error: `Failed to retrieve review history: ${error}`
      };
    }
  }
});

/**
 * TOOL 8: Explain concept
 * Provide detailed explanations of programming concepts
 */
const explainConcept = tool({
  name: "explain_concept",
  description:
    "Provides detailed explanations of programming concepts, design patterns, security principles, or best practices mentioned in the review.",
  inputSchema: z.object({
    concept: z
      .string()
      .describe(
        "The concept to explain (e.g., 'SQL injection', 'time complexity', 'SOLID principles')"
      ),
    languageContext: z
      .string()
      .optional()
      .describe("Programming language for context-specific explanation"),
    detailLevel: z
      .enum(["brief", "detailed", "expert"])
      .optional()
      .describe("Level of detail in the explanation")
  }),
  execute: async ({ concept, languageContext, detailLevel = "detailed" }) => {
    const { agent } = getCurrentAgent<Chat>();
    if (!agent) {
      return {
        conceptExplanation: {
          concept,
          explanation: "Agent not available",
          languageContext,
          detailLevel,
          examples: [],
          bestPractices: [],
          relatedConcepts: [],
          error: "Agent not available"
        }
      };
    }
    const AI = (agent as any).env?.AI;

    const explanationPrompt = `Provide a ${detailLevel} explanation of "${concept}" in the context of ${languageContext || "programming"}.

Please include:
1. Definition and core concepts
2. Why it's important
3. Common examples and use cases
4. Best practices and anti-patterns
5. How to implement or avoid it
6. Related concepts

Return the explanation in this JSON format:
{
  "explanation": "detailed explanation text",
  "examples": ["example 1", "example 2"],
  "bestPractices": ["practice 1", "practice 2"],
  "relatedConcepts": ["concept 1", "concept 2"]
}`;

    try {
      const response = await AI.run("@cf/meta/llama-3-8b-instruct", {
        messages: [{ role: "user", content: explanationPrompt }],
        max_tokens: 1500,
        temperature: 0.3
      });

      const analysis = JSON.parse(response.response);

      return {
        conceptExplanation: {
          concept,
          explanation: analysis.explanation || "Unable to generate explanation",
          languageContext,
          detailLevel,
          examples: analysis.examples || [],
          bestPractices: analysis.bestPractices || [],
          relatedConcepts: analysis.relatedConcepts || []
        }
      };
    } catch (error) {
      console.error("Concept explanation error:", error);
      return {
        conceptExplanation: {
          concept,
          explanation: `Unable to explain "${concept}" at this time. Please try rephrasing your question.`,
          languageContext,
          detailLevel,
          examples: [],
          bestPractices: [],
          relatedConcepts: [],
          error: "Failed to generate explanation"
        }
      };
    }
  }
});

/**
 * TOOL 9: Suggest fix
 * Generate specific code fixes for identified issues
 */
const suggestFix = tool({
  name: "suggest_fix",
  description:
    "Generates specific code suggestions and refactored versions to fix identified issues, with before/after examples.",
  inputSchema: z.object({
    originalCode: z.string().describe("The problematic code"),
    issueDescription: z.string().describe("Description of the issue to fix"),
    language: z.string().describe("Programming language")
  }),
  execute: async ({ originalCode, issueDescription, language }) => {
    const { agent } = getCurrentAgent<Chat>();
    if (!agent) {
      return {
        codeFix: {
          originalCode,
          suggestedFix: "Agent not available",
          explanation: "Agent not available",
          language,
          issueDescription,
          alternatives: [],
          improvements: [],
          bestPractices: [],
          error: "Agent not available"
        }
      };
    }
    const AI = (agent as any).env?.AI;

    const fixPrompt = `Generate a code fix for this ${language} code issue:

Original code:
\`\`\`${language}
${originalCode}
\`\`\`

Issue description: ${issueDescription}

Please provide:
1. A corrected version of the code
2. Explanation of what was wrong and how the fix addresses it
3. Alternative approaches if applicable
4. Best practices applied

Return the fix in this JSON format:
{
  "suggestedFix": "corrected code",
  "explanation": "detailed explanation",
  "alternatives": ["alternative 1", "alternative 2"],
  "improvements": ["improvement 1", "improvement 2"],
  "bestPractices": ["practice 1", "practice 2"]
}`;

    try {
      const response = await AI.run("@cf/meta/llama-3-8b-instruct", {
        messages: [{ role: "user", content: fixPrompt }],
        max_tokens: 2000,
        temperature: 0.2
      });

      const analysis = JSON.parse(response.response);

      return {
        codeFix: {
          originalCode,
          suggestedFix: analysis.suggestedFix || "Unable to generate fix",
          explanation: analysis.explanation || "No explanation available",
          language,
          issueDescription,
          alternatives: analysis.alternatives || [],
          improvements: analysis.improvements || [],
          bestPractices: analysis.bestPractices || []
        }
      };
    } catch (error) {
      console.error("Code fix generation error:", error);
      return {
        codeFix: {
          originalCode,
          suggestedFix: "Unable to generate fix at this time",
          explanation:
            "Failed to generate code fix. Please try rephrasing the issue description.",
          language,
          issueDescription,
          alternatives: [],
          improvements: [],
          bestPractices: [],
          error: "Failed to generate fix"
        }
      };
    }
  }
});

/**
 * Export all available code review tools
 */
export const tools = {
  analyzeCodeSecurity,
  analyzeCodePerformance,
  checkBestPractices,
  findBugs,
  searchVulnerabilityDatabase,
  storeReviewContext,
  getReviewHistory,
  explainConcept,
  suggestFix
} satisfies ToolSet;

/**
 * No executions needed - all tools execute automatically
 */
export const executions = {};
