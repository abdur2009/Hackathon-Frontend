import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { FileText, Calendar, ExternalLink, Upload, Sparkles } from 'lucide-react';
import ReportDetails from './ReportDetails';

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

interface ReportsListProps {
  onUploadClick: () => void;
}

export default function ReportsList({ onUploadClick }: ReportsListProps) {
  const { user } = useAuth();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);

  useEffect(() => {
    loadReports();
  }, [user]);

  const loadReports = async () => {
    if (!user) return;

    setLoading(true);
    const { data, error } = await supabase
      .from('health_reports')
      .select('*')
      .eq('user_id', user.id)
      .order('report_date', { ascending: false });

    if (!error && data) {
      setReports(data);
    }
    setLoading(false);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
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

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-emerald-600 border-t-transparent"></div>
      </div>
    );
  }

  if (reports.length === 0) {
    return (
      <div className="text-center py-12">
        <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No reports yet</h3>
        <p className="text-gray-600 mb-6">Upload your first medical report to get started</p>
        <button
          onClick={onUploadClick}
          className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors shadow-md"
        >
          <Upload className="w-5 h-5" />
          Upload Report
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4">
        {reports.map((report) => (
          <div
            key={report.id}
            className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all cursor-pointer bg-white"
            onClick={() => setSelectedReport(report)}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <FileText className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                  <h4 className="font-semibold text-gray-900 truncate">{report.title}</h4>
                  {report.ai_summary && (
                    <span className="flex-shrink-0">
                      <Sparkles className="w-4 h-4 text-amber-500" fill="currentColor" />
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-md font-medium">
                    {getReportTypeLabel(report.report_type)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-4 h-4" />
                    {formatDate(report.report_date)}
                  </span>
                </div>
                {report.ai_summary && (
                  <p className="mt-2 text-sm text-gray-700 line-clamp-2">
                    {report.ai_summary}
                  </p>
                )}
              </div>
              <a
                href={report.file_url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="flex-shrink-0 p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ExternalLink className="w-5 h-5" />
              </a>
            </div>
          </div>
        ))}
      </div>

      {selectedReport && (
        <ReportDetails
          report={selectedReport}
          onClose={() => setSelectedReport(null)}
        />
      )}
    </>
  );
}
