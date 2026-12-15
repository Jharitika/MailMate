import React, { useState, useEffect } from "react";
import {
  UploadCloud,
  Play,
  Clock,
  Download,
  AlertTriangle,
  CheckCircle2,
  Eye,
} from "lucide-react";
import { api } from "../services/api";

export default function BulkMail() {
  const [validation, setValidation] = useState(null);
  const [subject, setSubject] = useState("Special Update for {name}");
  const [body, setBody] = useState(
    "Hi {name},\n\nThank you for connecting with us. We have an exciting update tailored for {company}.\n\nBest regards,\nTeam"
  );
  const [scheduleTime, setScheduleTime] = useState("");
  const [jobId, setJobId] = useState(null);
  const [jobStatus, setJobStatus] = useState(null);
  const [uploading, setUploading] = useState(false);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setJobId(null);
    setJobStatus(null);
    try {
      const res = await api.validateBulkFile(file);
      setValidation(res);
    } catch (err) {
      alert(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleStartBulk = async () => {
    if (!validation || validation.valid_count === 0) return;
    const fd = new FormData();
    fd.append("file_name", validation.file_name);
    fd.append("subject_template", subject);
    fd.append("body_template", body);
    fd.append("records_json", JSON.stringify(validation.valid_records));
    if (scheduleTime) fd.append("scheduled_time", scheduleTime);

    try {
      const res = await api.startBulk(fd);
      setJobId(res.job_id);
      if (scheduleTime) {
        alert(res.message);
      }
    } catch (err) {
      alert(err.message);
    }
  };

  useEffect(() => {
    if (!jobId) return;
    const interval = setInterval(async () => {
      try {
        const res = await api.getBulkStatus(jobId);
        setJobStatus(res.job);
        if (res.job?.status === "Completed" || res.job?.status === "Failed") {
          clearInterval(interval);
        }
      } catch {
        clearInterval(interval);
      }
    }, 1500);
    return () => clearInterval(interval);
  }, [jobId]);

  // Live preview using first valid row
  const sampleRow = validation?.valid_records?.[0] || {
    name: "Ravi",
    email: "ravi@example.com",
    extra: { company: "Acme Corp" },
  };
  const renderPreview = (tpl) => {
    let out = tpl.replaceAll("{name}", sampleRow.name || "there");
    Object.entries(sampleRow.extra || {}).forEach(([k, v]) => {
      out = out.replaceAll(`{${k}}`, v || "");
    });
    return out;
  };

  const processed = jobStatus ? jobStatus.sent_count + jobStatus.failed_count : 0;
  const pct =
    jobStatus && jobStatus.total_valid > 0
      ? Math.round((processed / jobStatus.total_valid) * 100)
      : 0;

  return (
    <div className="mail-workspace flex-1 p-4 sm:p-6 overflow-y-auto mail-page">
      <div className="max-w-4xl mx-auto space-y-5">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-[#181725] dark:text-white">Bulk Campaign Studio</h1>
          <p className="text-xs text-[#75718a] dark:text-[#9893b0] mt-0.5">
            Send individual personalised emails from .xlsx or .txt lists with automatic rate pacing
          </p>
        </div>

        {/* Step 1: Upload & Validation */}
        <div className="saas-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center">
              1
            </span>
            <h2 className="text-sm font-bold text-[#181725] dark:text-white">Upload & Validate Recipients</h2>
          </div>

          <label className="flex flex-col items-center justify-center border-2 border-dashed border-[#ddd9eb] dark:border-[#34304a] rounded-2xl p-6 cursor-pointer hover:border-[#5b46f6] hover:bg-[#f7f5ff] dark:hover:bg-[#201e31] transition">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-2">
              <UploadCloud className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-slate-800">
              {uploading ? "Validating rows..." : "Drop or browse .xlsx / .txt recipient file"}
            </span>
            <span className="text-[11px] text-slate-400 mt-1">
              Supports {"{name}"} and any extra Excel column headers like {"{company}"}
            </span>
            <input type="file" accept=".xlsx,.txt" onChange={handleFileUpload} className="hidden" />
          </label>

          {validation && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 p-3.5 bg-[#f8f7fc] dark:bg-[#171623] rounded-xl border border-[#e8e5f2] dark:border-[#2d2a42]">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-700">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {validation.file_name}: {validation.valid_count} valid recipients (from{" "}
                    {validation.total_rows} rows)
                  </span>
                </div>
                {validation.invalid_count > 0 && (
                  <span className="text-[11px] font-bold text-amber-800 bg-amber-100 px-2.5 py-1 rounded-full">
                    {validation.invalid_count} invalid / duplicate skipped
                  </span>
                )}
              </div>

              {validation.issues.length > 0 && (
                <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 space-y-1">
                  <div className="font-bold flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" /> Skipped Rows:
                  </div>
                  <ul className="list-disc list-inside space-y-0.5 text-[11px]">
                    {validation.issues.map((iss, i) => (
                      <li key={i}>
                        Row {iss.row}: "{iss.email || "(blank)"}" — {iss.reason}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Step 2: Template & Live Personalisation Preview */}
        <div className="saas-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center">
              2
            </span>
            <h2 className="text-sm font-bold text-[#181725] dark:text-white">Compose Template & Live Preview</h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-[#75718a] dark:text-[#9893b0] uppercase mb-1">
                  Subject Template
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full text-xs sm:text-sm border border-[#e3e0ef] dark:border-[#34304a] bg-white dark:bg-[#171623] rounded-xl px-3.5 py-2 focus:outline-none focus:border-[#5b46f6]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#75718a] dark:text-[#9893b0] uppercase mb-1">
                  Body Template
                </label>
                <textarea
                  rows={6}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  className="w-full text-xs sm:text-sm border border-[#e3e0ef] dark:border-[#34304a] bg-white dark:bg-[#171623] rounded-xl p-3.5 focus:outline-none focus:border-[#5b46f6] resize-none"
                />
              </div>
            </div>

            {/* Live Rendered Preview Card */}
            <div className="bg-[#f8f7fc] dark:bg-[#171623] border border-[#e8e5f2] dark:border-[#2d2a42] rounded-2xl p-4 flex flex-col justify-between space-y-3">
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-indigo-600 uppercase">
                  <Eye className="w-3.5 h-3.5" />
                  <span>Live Preview ({sampleRow.email})</span>
                </div>
                <div className="text-xs font-bold text-[#181725] dark:text-white border-b border-[#e8e5f2] dark:border-[#2d2a42] pb-2">
                  {renderPreview(subject)}
                </div>
                <pre className="text-xs text-slate-700 whitespace-pre-wrap font-sans leading-relaxed">
                  {renderPreview(body)}
                </pre>
              </div>
              <p className="text-[10px] text-slate-400">
                Missing names automatically fall back to "there".
              </p>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-400" />
              <input
                type="datetime-local"
                value={scheduleTime}
                onChange={(e) => setScheduleTime(e.target.value)}
                className="text-xs bg-white border border-slate-200 rounded-xl px-3 py-2"
              />
            </div>

            <button
              onClick={handleStartBulk}
              disabled={!validation || validation.valid_count === 0}
              className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-xs font-semibold rounded-xl hover:bg-indigo-700 disabled:opacity-40 shadow-sm shadow-indigo-600/20 transition"
            >
              <Play className="w-3.5 h-3.5" />
              <span>{scheduleTime ? "Schedule Campaign" : "Launch Bulk Send"}</span>
            </button>
          </div>
        </div>

        {/* Step 3: Live Progress & CSV Export */}
        {jobStatus && (
          <div className="saas-card rounded-2xl p-5 space-y-3 border-indigo-200">
            <div className="flex items-center justify-between">
              <span className="text-xs sm:text-sm font-bold text-slate-900">
                {processed} of {jobStatus.total_valid} sent ({jobStatus.sent_count} succeeded,{" "}
                {jobStatus.failed_count} failed)
              </span>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                {jobStatus.status}
              </span>
            </div>

            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-indigo-600 to-violet-600 transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>

            {jobStatus.status === "Completed" && (
              <div className="pt-2 flex justify-end">
                <a
                  href={api.getBulkCsvUrl(jobId)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 text-white text-xs font-semibold rounded-xl hover:bg-emerald-700 transition shadow-sm"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Delivery Report (.CSV)</span>
                </a>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}