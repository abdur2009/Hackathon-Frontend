import { X, FileText, Calendar, ExternalLink, Sparkles } from 'lucide-react';

interface Report {
  id: string;
  title: string;
  report_type: string;
  report_date: string;
  file_url: string;
  file_type: string;
  ai_summary: string | null;
  ai_summary_urdu: string | null;
  key_findings: any;
  created_at: string;
}

interface ReportDetailsProps {
  report: Report;
  onClose: () => void;
}

export default function ReportDetails({ report, onClose }: ReportDetailsProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getReportTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      lab_test: 'Lab Test',
      prescription: 'Prescription',
      xray: 'X-Ray',
      scan: 'CT/MRI Scan',
      ultrasound: 'Ultrasound',
      other: 'Other',
    };
    return labels[type] || type;
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      Normal: 'bg-green-100 text-green-800',
      High: 'bg-red-100 text-red-800',
      Low: 'bg-yellow-100 text-yellow-800',
      Abnormal: 'bg-orange-100 text-orange-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-2xl z-10">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <FileText className="w-6 h-6 text-emerald-600 flex-shrink-0" />
            <h3 className="text-xl font-bold text-gray-900 truncate">{report.title}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors flex-shrink-0 ml-2"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-lg font-medium">
              {getReportTypeLabel(report.report_type)}
            </span>
            <span className="inline-flex items-center gap-1.5 text-gray-600">
              <Calendar className="w-4 h-4" />
              {formatDate(report.report_date)}
            </span>
            <a
              href={report.file_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium ml-auto"
            >
              <ExternalLink className="w-4 h-4" />
              View Original
            </a>
          </div>

          {report.ai_summary ? (
            <>
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-5 border border-blue-200">
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles className="w-5 h-5 text-blue-600" fill="currentColor" />
                  <h4 className="font-semibold text-gray-900">AI Summary</h4>
                </div>
                <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                  {report.ai_summary}
                </p>
              </div>

              {report.ai_summary_urdu && (
                <div className="bg-gradient-to-br from-teal-50 to-emerald-50 rounded-xl p-5 border border-teal-200">
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles className="w-5 h-5 text-teal-600" fill="currentColor" />
                    <h4 className="font-semibold text-gray-900">Roman Urdu Summary</h4>
                  </div>
                  <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                    {report.ai_summary_urdu}
                  </p>
                </div>
              )}

              {report.key_findings && Array.isArray(report.key_findings) && report.key_findings.length > 0 && (
                <div>
                  <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-emerald-600" />
                    Key Findings
                  </h4>
                  <div className="space-y-3">
                    {report.key_findings.map((finding: any, index: number) => (
                      <div
                        key={index}
                        className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <h5 className="font-semibold text-gray-900">{finding.parameter}</h5>
                          {finding.status && (
                            <span
                              className={`px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(
                                finding.status
                              )}`}
                            >
                              {finding.status}
                            </span>
                          )}
                        </div>
                        {finding.value && (
                          <p className="text-2xl font-bold text-emerald-600 mb-1">
                            {finding.value}
                          </p>
                        )}
                        {finding.note && (
                          <p className="text-sm text-gray-700">{finding.note}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="bg-gray-50 rounded-xl p-8 text-center border border-gray-200">
              <Sparkles className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600">
                AI analysis is being processed. Please check back in a few moments.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
