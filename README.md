# Code Review Assistant

An AI-powered code review assistant built with Cloudflare Workers AI and the Agents framework. This application provides comprehensive code analysis including security vulnerabilities, performance issues, bug detection, and best practices validation.

## Features

- **Security Analysis**: Detects SQL injection, XSS, CSRF, authentication issues, and other security vulnerabilities
- **Performance Analysis**: Identifies performance bottlenecks, inefficient algorithms, and optimization opportunities
- **Bug Detection**: Finds potential bugs, logic errors, and edge cases
- **Best Practices**: Validates coding standards, style guides, and architectural patterns
- **Vulnerability Database**: Searches for known vulnerabilities in dependencies
- **Interactive Chat**: Ask questions and get explanations about code concepts
- **Code Fixes**: Get specific suggestions for fixing identified issues

## Architecture

- **Frontend**: React with TypeScript, Tailwind CSS
- **Backend**: Cloudflare Workers with Durable Objects
- **AI**: Cloudflare Workers AI with Llama 3.1-8b-instruct-fast
- **Storage**: Durable Object state for session management
- **Tools**: 9 specialized analysis tools for comprehensive code review

## Getting Started

### Prerequisites

- Node.js 18+
- Cloudflare account with Workers AI enabled
- Wrangler CLI

### Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd cf-code-review
```

2. Install dependencies:

```bash
npm install
```

3. Configure Cloudflare:

```bash
wrangler login
```

4. Deploy to Cloudflare:

```bash
npm run deploy
```

### Local Development

1. Start the development server:

```bash
npm run start
```

2. Open http://localhost:5173 in your browser

## Usage

1. **Submit Code**: Use the left panel to paste your code and select the programming language
2. **Get Analysis**: Click "Review Code" to get comprehensive analysis
3. **Ask Questions**: Use the right panel to ask follow-up questions about the code
4. **View Results**: Analysis results include security findings, performance issues, and recommendations

## Configuration

The application requires the following Cloudflare bindings:

- `AI`: Cloudflare Workers AI binding
- `Chat`: Durable Object for session management

## API Endpoints

- `GET /check-ai-config`: Check if AI configuration is available
- WebSocket: Real-time chat and code review

## Tools Available

1. **analyzeCodeSecurity**: Deep security analysis
2. **analyzeCodePerformance**: Performance optimization
3. **checkBestPractices**: Code quality and standards
4. **findBugs**: Bug detection and logic errors
5. **searchVulnerabilityDatabase**: Known vulnerability lookup
6. **storeReviewContext**: Session persistence
7. **getReviewHistory**: Review history retrieval
8. **explainConcept**: Educational explanations
9. **suggestFix**: Code fix recommendations
