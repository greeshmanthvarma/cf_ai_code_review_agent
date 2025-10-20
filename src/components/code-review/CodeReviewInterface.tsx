import { useState, useId } from "react";
import { Button } from "../button/Button";
import { Textarea } from "../textarea/Textarea";
import { Select } from "../select/Select";
import { Card } from "../card/Card";
import { Label } from "../label/Label";

interface CodeReviewInterfaceProps {
  onCodeSubmit: (code: string, language: string, context?: string) => void;
  isAnalyzing?: boolean;
}

export function CodeReviewInterface({
  onCodeSubmit,
  isAnalyzing
}: CodeReviewInterfaceProps) {
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("typescript");
  const [context, setContext] = useState("");
  const contextId = useId();
  const codeId = useId();

  const handleSubmit = () => {
    if (code.trim()) {
      onCodeSubmit(code, language, context);
    }
  };

  const handleExampleCode = () => {
    const exampleCode = `// Example vulnerable code
function getUserData(userId) {
  const query = "SELECT * FROM users WHERE id = " + userId;
  return database.query(query);
}

function displayUserInfo(user) {
  document.getElementById('user-info').innerHTML = user.name;
}

// Performance issue
function processLargeArray(items) {
  let result = "";
  for (let i = 0; i < items.length; i++) {
    for (let j = 0; j < items[i].data.length; j++) {
      result += items[i].data[j].value;
    }
  }
  return result;
}`;
    setCode(exampleCode);
    setLanguage("javascript");
    setContext("Backend API with user authentication");
  };

  return (
    <Card className="p-6 space-y-4">
      <div className="space-y-2">
        <Label htmlFor="language" title="Programming Language">
          Programming Language
        </Label>
        <Select
          value={language}
          onValueChange={setLanguage}
          options={[
            { value: "typescript", label: "TypeScript" },
            { value: "javascript", label: "JavaScript" },
            { value: "python", label: "Python" },
            { value: "java", label: "Java" },
            { value: "go", label: "Go" },
            { value: "rust", label: "Rust" }
          ]}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor={contextId} title="Context (Optional)">
          Context (Optional)
        </Label>
        <Textarea
          id={contextId}
          placeholder="e.g., Frontend component, Backend API, Database query, etc."
          value={context}
          onChange={(e) => setContext(e.target.value)}
          rows={2}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor={codeId} title="Code to Review">
          Code to Review
        </Label>
        <Textarea
          id={codeId}
          placeholder="Paste your code here for analysis..."
          value={code}
          onChange={(e) => setCode(e.target.value)}
          rows={12}
          className="font-mono text-sm"
        />
      </div>

      <div className="flex gap-2">
        <Button
          onClick={handleSubmit}
          disabled={!code.trim() || isAnalyzing}
          className="flex-1"
        >
          {isAnalyzing ? "Analyzing..." : "Review Code"}
        </Button>
        <Button
          onClick={handleExampleCode}
          variant="secondary"
          disabled={isAnalyzing}
        >
          Load Example
        </Button>
      </div>

      <div className="text-sm text-gray-600 dark:text-gray-400">
        <p className="font-semibold mb-2">What this AI can analyze:</p>
        <ul className="space-y-1">
          <li className="flex items-start gap-2">
            <span className="text-blue-500 mt-1">•</span>
            <span>Security vulnerabilities (SQL injection, XSS, etc.)</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-500 mt-1">•</span>
            <span>Performance issues and optimization opportunities</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-500 mt-1">•</span>
            <span>Code bugs and logic errors</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-500 mt-1">•</span>
            <span>Best practices and coding standards</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-500 mt-1">•</span>
            <span>Known vulnerabilities in dependencies</span>
          </li>
        </ul>
      </div>
    </Card>
  );
}
