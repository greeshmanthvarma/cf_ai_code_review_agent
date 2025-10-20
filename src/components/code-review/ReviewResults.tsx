import { Card } from "../card/Card";
import { Badge } from "../badge/Badge";

interface ReviewFinding {
  severity: "critical" | "high" | "medium" | "low";
  type: string;
  description: string;
  line?: number;
  recommendation: string;
  cve?: string;
  complexity?: string;
}

interface ReviewResultsProps {
  findings: ReviewFinding[];
  summary: {
    totalFindings: number;
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  analysisType: "security" | "performance" | "bestPractices" | "bugs";
}

export function ReviewResults({
  findings,
  summary,
  analysisType
}: ReviewResultsProps) {
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical":
        return "bg-red-100 text-red-800 border-red-200";
      case "high":
        return "bg-orange-100 text-orange-800 border-orange-200";
      case "medium":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "low":
        return "bg-blue-100 text-blue-800 border-blue-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getAnalysisTitle = () => {
    switch (analysisType) {
      case "security":
        return "Security Analysis";
      case "performance":
        return "Performance Analysis";
      case "bestPractices":
        return "Best Practices Check";
      case "bugs":
        return "Bug Detection";
      default:
        return "Code Analysis";
    }
  };

  const getAnalysisIcon = () => {
    switch (analysisType) {
      case "security":
        return "🔒";
      case "performance":
        return "⚡";
      case "bestPractices":
        return "📋";
      case "bugs":
        return "🐛";
      default:
        return "🔍";
    }
  };

  if (findings.length === 0) {
    return (
      <Card className="p-4">
        <div className="flex items-center gap-2 text-green-600">
          <span className="text-lg">✅</span>
          <span className="font-medium">
            No issues found in {getAnalysisTitle().toLowerCase()}
          </span>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-4">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-lg">{getAnalysisIcon()}</span>
        <h3 className="font-semibold text-lg">{getAnalysisTitle()}</h3>
        <Badge variant="secondary" className="ml-auto">
          {summary.totalFindings} findings
        </Badge>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4">
        {summary.critical > 0 && (
          <div className="text-center p-2 bg-red-50 rounded">
            <div className="text-lg font-bold text-red-600">
              {summary.critical}
            </div>
            <div className="text-xs text-red-600">Critical</div>
          </div>
        )}
        {summary.high > 0 && (
          <div className="text-center p-2 bg-orange-50 rounded">
            <div className="text-lg font-bold text-orange-600">
              {summary.high}
            </div>
            <div className="text-xs text-orange-600">High</div>
          </div>
        )}
        {summary.medium > 0 && (
          <div className="text-center p-2 bg-yellow-50 rounded">
            <div className="text-lg font-bold text-yellow-600">
              {summary.medium}
            </div>
            <div className="text-xs text-yellow-600">Medium</div>
          </div>
        )}
        {summary.low > 0 && (
          <div className="text-center p-2 bg-blue-50 rounded">
            <div className="text-lg font-bold text-blue-600">{summary.low}</div>
            <div className="text-xs text-blue-600">Low</div>
          </div>
        )}
      </div>

      <div className="space-y-3">
        {findings.map((finding, index) => (
          <div
            key={`${finding.type}-${index}`}
            className="border rounded-lg p-3"
          >
            <div className="flex items-start gap-3">
              <Badge
                className={`${getSeverityColor(finding.severity)} text-xs font-medium`}
              >
                {finding.severity.toUpperCase()}
              </Badge>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium text-sm">{finding.type}</span>
                  {finding.line && (
                    <span className="text-xs text-gray-500">
                      Line {finding.line}
                    </span>
                  )}
                  {finding.cve && (
                    <span className="text-xs text-red-600 font-mono">
                      {finding.cve}
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-700 mb-2">
                  {finding.description}
                </p>
                <div className="bg-blue-50 p-2 rounded text-sm">
                  <strong className="text-blue-800">Recommendation:</strong>
                  <p className="text-blue-700 mt-1">{finding.recommendation}</p>
                </div>
                {finding.complexity && (
                  <div className="mt-2 text-xs text-gray-600">
                    <strong>Complexity:</strong> {finding.complexity}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
