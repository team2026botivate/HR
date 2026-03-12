import React, { useState, useEffect, useRef } from "react";
import {
  Share2,
  X,
  Check,
  Loader2,
  ChevronDown,
  History,
  Upload,
  Users,
  UserPlus,
  ClipboardCheck,
  ShieldCheck,
  UserCheck,
  UserMinus,
  ClipboardList,
  FileCheck,
  FileText,
} from "lucide-react";

// simple select wrapper reused in a few modals
function SelectOption({ label, name, value, options, onChange }) {
  return (
    <div className="space-y-2">
      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em] block ml-1 mb-1">
        {label}
      </label>
      <div className="relative group">
        <select
          name={name}
          value={value}
          onChange={onChange}
          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 outline-none transition-all font-semibold text-slate-700 appearance-none hover:bg-white hover:border-slate-300"
        >
          {options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 group-hover:text-slate-600 transition-colors">
          <ChevronDown size={16} />
        </div>
      </div>
    </div>
  );
}

export function UpdatePostStatusModal({
  indent,
  postStatus,
  postingChannels,
  isUploading,
  onClose,
  onStatusChange,
  onChannelToggle,
  onSave,
}) {
  const channelOptions = ["LinkedIn", "Naukri", "Indeed", "OLX"];

  return (
    <div className="fixed inset-0 flex items-center justify-center p-4 z-100">
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
      ></div>
      <div className="relative w-full max-w-md overflow-hidden duration-300 bg-white shadow-2xl rounded-2xl animate-in fade-in zoom-in">
        {/* Header */}
        <div className="flex items-center justify-between px-8 pt-8 pb-4">
          <div className="flex items-center gap-4">
            <div className="p-3 text-indigo-600 bg-indigo-50 rounded-xl">
              <Share2 size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900">
                Post Job
              </h2>
              <p className="text-sm font-medium text-slate-500">
                Select portals & confirm status
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 transition-colors rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-8 space-y-8">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em] block ml-1">
              Job Profile
            </label>
            <div className="w-full px-4 py-3 font-bold border bg-slate-50 border-slate-200 rounded-xl text-slate-700">
              {indent.profileName}
            </div>
          </div>

          <div className="space-y-4">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em] block ml-1">
              Target Status
            </label>
            <StatusDropdown value={postStatus} onChange={onStatusChange} />
          </div>

          <div className="space-y-4">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em] block ml-1">
              Job Portals
            </label>
            <div className="grid grid-cols-2 gap-3">
              {channelOptions.map((channel) => (
                <button
                  key={channel}
                  onClick={() => onChannelToggle(channel)}
                  className={`px-4 py-3 rounded-lg font-medium text-sm transition-all border ${
                    postingChannels[channel]
                      ? "bg-indigo-50 text-indigo-600 border-indigo-200"
                      : "bg-slate-50 text-slate-600 border-slate-200 hover:border-indigo-200"
                  }`}
                >
                  {postingChannels[channel] && (
                    <Check size={14} className="inline mr-1" />
                  )}
                  {channel}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-4 pt-2">
            <button
              onClick={onClose}
              disabled={isUploading}
              className="flex-1 py-4 px-6 rounded-2xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 transition-all active:scale-[0.98] disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={onSave}
              disabled={
                isUploading ||
                !postStatus ||
                Object.values(postingChannels).every((v) => !v)
              }
              className="flex-2 py-4 px-6 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-indigo-100 active:scale-[0.98]"
            >
              {isUploading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  <span className="tracking-wide">Posting...</span>
                </>
              ) : (
                <>
                  <Check size={18} strokeWidth={3} />
                  <span className="tracking-wide text-[15px]">Post Job</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function StatusDropdown({ value, onChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const options = ["Select Status", "Done", "Not Required"];

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between bg-white border border-slate-200 text-slate-700 text-sm font-medium rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm hover:border-indigo-300"
      >
        <span className={!value ? "text-slate-400" : ""}>
          {value || "Select a Status"}
        </span>
        <ChevronDown
          size={16}
          className={`text-slate-400 transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className="absolute z-50 w-full py-1 mt-1 bg-white border rounded-lg shadow-xl border-slate-100 shadow-slate-200/50 animation-fade-in min-w-35">
          {options.map((option) => {
            const isSelectStatus = option === "Select Status";
            const isSelected = isSelectStatus ? !value : value === option;

            return (
              <div
                key={option}
                onClick={() => {
                  onChange(isSelectStatus ? "" : option);
                  setIsOpen(false);
                }}
                className={`px-4 py-2.5 text-sm font-medium cursor-pointer flex items-center justify-between transition-colors group
                  ${
                    isSelected
                      ? "bg-indigo-50 text-indigo-700"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }
                `}
              >
                <span>{option}</span>
                {isSelected && <Check size={14} className="text-indigo-600" />}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function UpdateStatusModal({
  indent,
  currentStatus,
  pendingFile,
  isUploading,
  onClose,
  onUpdateStatus,
  onSave,
  onFileSelected,
  fileInputRef,
  onFileClick,
}) {
  return (
    <div className="fixed inset-0 flex items-center justify-center p-4 z-100">
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
      ></div>
      <div className="relative w-full max-w-md overflow-hidden duration-300 bg-white shadow-2xl rounded-2xl animate-in fade-in zoom-in">
        {/* Header */}
        <div className="flex items-center justify-between px-8 pt-8 pb-4">
          <div className="flex items-center gap-4">
            <div className="p-3 text-indigo-600 bg-indigo-50 rounded-xl">
              <History size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900">
                Update Status
              </h2>
              <p className="text-sm font-medium text-slate-500">
                Set status & upload description
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 transition-colors rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-8 space-y-8">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em] block ml-1">
              Job Profile
            </label>
            <div className="w-full px-4 py-3 font-bold border bg-slate-50 border-slate-200 rounded-xl text-slate-700">
              {indent.profileName}
            </div>
          </div>

          <div className="space-y-4">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em] block ml-1">
              Target Status
            </label>
            <StatusDropdown value={currentStatus} onChange={onUpdateStatus} />
          </div>

          <div className="space-y-4">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em] block ml-1">
              Job Description Image
            </label>
            <div className="relative group">
              <input
                type="file"
                className="hidden"
                ref={fileInputRef}
                onChange={onFileSelected}
                accept="image/*"
              />
              <button
                onClick={onFileClick}
                disabled={isUploading}
                className={`w-full flex flex-col items-center justify-center gap-3 p-8 border-2 border-dashed rounded-2xl transition-all ${
                  pendingFile
                    ? "border-indigo-500 bg-indigo-50/30"
                    : "border-slate-200 bg-slate-50 hover:border-indigo-300 hover:bg-indigo-50/50"
                }`}
              >
                <div
                  className={`p-3 rounded-xl transition-colors ${
                    pendingFile
                      ? "bg-indigo-100 text-indigo-600"
                      : "bg-white text-slate-400 border border-slate-100"
                  }`}
                >
                  <Upload size={24} />
                </div>
                <div className="text-center">
                  <p
                    className={`text-sm font-bold ${
                      pendingFile ? "text-indigo-600" : "text-slate-600"
                    }`}
                  >
                    {pendingFile ? pendingFile.name : "Select Image File"}
                  </p>
                  <p className="text-[11px] text-slate-400 font-medium mt-1">
                    {pendingFile
                      ? `${(pendingFile.size / 1024).toFixed(1)} KB`
                      : "PNG, JPG or JPEG up to 5MB"}
                  </p>
                </div>
              </button>
            </div>
          </div>

          <div className="flex gap-4 pt-2">
            <button
              onClick={onClose}
              disabled={isUploading}
              className="flex-1 py-4 px-6 rounded-2xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 transition-all active:scale-[0.98] disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={onSave}
              disabled={isUploading || !currentStatus}
              className="flex-2 py-4 px-6 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-indigo-100 active:scale-[0.98]"
            >
              {isUploading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  <span className="tracking-wide">Updating...</span>
                </>
              ) : (
                <>
                  <Check size={18} strokeWidth={3} />
                  <span className="tracking-wide text-[15px]">
                    Submit Job Description
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CandidateShortlistingModal({
  indent,
  shortlistingStatus,
  candidateForm,
  isUploading,
  onClose,
  onStatusChange,
  onFormChange,
  onAddCandidate,
  onSubmit,
}) {
  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
      ></div>
      <div className="relative bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-8 pt-8 pb-4 flex items-center justify-between border-b border-slate-100">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
              <Users size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                Candidate Shortlisting
              </h2>
              <p className="text-sm text-slate-500 font-medium">
                Add candidates & set status
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400 hover:text-slate-600"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-8 overflow-y-auto space-y-8 custom-scrollbar">
          {/* Job Profile Display */}
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em] block ml-1">
              Job Profile
            </label>
            <div className="w-full px-4 py-3 font-bold border bg-slate-50 border-slate-200 rounded-xl text-slate-700">
              {indent.profileName}
            </div>
          </div>

          {/* Status Dropdown */}
          <div className="space-y-4">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em] block ml-1">
              Shortlisting Status
            </label>
            <StatusDropdown
              value={shortlistingStatus}
              onChange={onStatusChange}
            />
          </div>

          <div className="h-px bg-slate-200"></div>

          {/* Candidate Form */}
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
              <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wide">
                Add New Candidate
              </h4>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
              <div className="md:col-span-2 space-y-2">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block ml-1">
                  Candidate Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={candidateForm.name}
                  onChange={onFormChange}
                  placeholder="Enter full name"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 outline-none transition-all font-semibold text-slate-700 placeholder:text-slate-300"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block ml-1">
                  Experience
                </label>
                <input
                  type="text"
                  name="experience"
                  value={candidateForm.experience}
                  onChange={onFormChange}
                  placeholder="e.g. 3 years"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 outline-none transition-all font-semibold text-slate-700 placeholder:text-slate-300"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block ml-1">
                  Location
                </label>
                <input
                  type="text"
                  name="location"
                  value={candidateForm.location}
                  onChange={onFormChange}
                  placeholder="City, State"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 outline-none transition-all font-semibold text-slate-700 placeholder:text-slate-300"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block ml-1">
                  Current Salary
                </label>
                <input
                  type="text"
                  name="currentSalary"
                  value={candidateForm.currentSalary}
                  onChange={onFormChange}
                  placeholder="Annual CTC"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 outline-none transition-all font-semibold text-slate-700 placeholder:text-slate-300"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block ml-1">
                  Expected Salary
                </label>
                <input
                  type="text"
                  name="expectedSalary"
                  value={candidateForm.expectedSalary}
                  onChange={onFormChange}
                  placeholder="Annual CTC"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 outline-none transition-all font-semibold text-slate-700 placeholder:text-slate-300"
                />
              </div>

              <div className="md:col-span-2 space-y-2">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block ml-1">
                  Email ID
                </label>
                <input
                  type="email"
                  name="email"
                  value={candidateForm.email}
                  onChange={onFormChange}
                  placeholder="candidate@example.com"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 outline-none transition-all font-semibold text-slate-700 placeholder:text-slate-300"
                />
              </div>

              <div className="md:col-span-2 space-y-2">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block ml-1">
                  Mobile Number
                </label>
                <input
                  type="tel"
                  name="mobile"
                  value={candidateForm.mobile}
                  onChange={onFormChange}
                  placeholder="10-digit number"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 outline-none transition-all font-semibold text-slate-700 placeholder:text-slate-300"
                />
              </div>
            </div>

            <button
              onClick={onAddCandidate}
              disabled={isUploading}
              className="w-full py-3 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl font-bold transition-all border border-blue-200"
            >
              <UserPlus size={18} className="inline mr-2" />
              Add Candidate
            </button>
          </div>

          {/* Added Candidates List */}
          {indent.candidates?.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-sm font-bold text-slate-800">
                Added Candidates ({indent.candidates.length})
              </h4>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {indent.candidates.map((cand, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-sm"
                  >
                    <p className="font-semibold text-slate-900">{cand.name}</p>
                    <p className="text-xs text-slate-600">
                      {cand.experience} • {cand.location}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-8 py-4 bg-slate-50 border-t border-slate-100 flex justify-between items-center gap-4">
          <button
            onClick={onClose}
            disabled={isUploading}
            className="flex-1 py-3 px-4 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-100 transition-all disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={onSubmit}
            disabled={isUploading || !shortlistingStatus}
            className="flex-1 py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isUploading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                <span>Submitting...</span>
              </>
            ) : (
              <>
                <Check size={18} strokeWidth={3} />
                <span>Submit Shortlist</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
export function HrReviewModal({
  candidate,
  hrStatus,
  isSaving,
  onClose,
  onStatusChange,
  onSave,
}) {
  return (
    <div className="fixed inset-0 flex items-center justify-center p-4 z-[100]">
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
      />
      <div className="relative w-full max-w-md overflow-hidden duration-300 bg-white shadow-2xl rounded-2xl animate-in fade-in zoom-in">
        {/* Header */}
        <div className="flex items-center justify-between px-8 pt-8 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-4">
            <div className="p-3 text-indigo-600 bg-indigo-50 rounded-xl">
              <ClipboardCheck size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900">
                HR Review
              </h2>
              <p className="text-sm font-medium text-slate-500">
                Verify &amp; screen candidate
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 transition-colors rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-8 space-y-8">
          {/* Candidate chip */}
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em] block ml-1">
              Candidate Profile
            </label>
            <div className="flex items-center gap-3 p-4 border bg-slate-50 rounded-2xl border-slate-100">
              <div className="flex items-center justify-center w-10 h-10 text-sm font-bold text-emerald-600 bg-white border border-slate-200 rounded-full shrink-0">
                {candidate?.profileName?.charAt(0) || "?"}
              </div>
              <div className="min-w-0">
                <p className="font-bold text-slate-900 truncate">
                  {candidate?.profileName || "—"}
                </p>
                <p className="text-xs font-medium text-slate-500 font-mono">
                  {candidate?.uniqueNumber} · {candidate?.indentNumber}
                </p>
              </div>
            </div>
          </div>

          {/* Status dropdown */}
          <div className="space-y-4">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em] block ml-1">
              Review Decision
            </label>
            <HrStatusDropdown value={hrStatus} onChange={onStatusChange} />
            <p className="text-[11px] text-slate-400 font-medium px-1 leading-relaxed">
              Setting status as{" "}
              <span className="text-emerald-600 font-bold">Selected</span> will
              forward the candidate to the Director Screening stage.
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-4 pt-2">
            <button
              onClick={onClose}
              disabled={isSaving}
              className="flex-1 py-4 px-6 rounded-2xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 transition-all active:scale-[0.98] disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={onSave}
              disabled={isSaving || !hrStatus}
              className="flex-2 py-4 px-6 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-indigo-100 active:scale-[0.98]"
            >
              {isSaving ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  <span className="tracking-wide">Submitting...</span>
                </>
              ) : (
                <>
                  <Check size={18} strokeWidth={3} />
                  <span className="tracking-wide text-[15px]">
                    Confirm Decision
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function HrStatusDropdown({ value, onChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const options = ["Select Status", "Selected", "Rejected"];

  const getButtonStyles = (val) => {
    if (val === "Selected")
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    if (val === "Rejected") return "bg-rose-50 text-rose-700 border-rose-200";
    return "bg-white text-slate-700 border-slate-200";
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between border text-sm font-medium rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all shadow-sm ${getButtonStyles(value)}`}
      >
        <span>
          {!value || value === "Select Status" ? "Select Status" : value}
        </span>
        <ChevronDown
          size={16}
          className={`transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      {isOpen && (
        <div className="absolute z-50 w-full py-1 mt-1 bg-white border rounded-xl shadow-xl border-slate-100 shadow-slate-200/50">
          {options.map((option) => {
            const isSelectStatus = option === "Select Status";
            const isSelected = isSelectStatus
              ? !value || value === "Select Status"
              : value === option;
            return (
              <div
                key={option}
                onClick={() => {
                  onChange(isSelectStatus ? "" : option);
                  setIsOpen(false);
                }}
                className={`px-4 py-2.5 text-sm font-medium cursor-pointer flex items-center justify-between transition-colors
                  ${isSelected ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"}`}
              >
                <span>{option}</span>
                {isSelected && <Check size={14} className="text-indigo-600" />}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
export function DirectorScreeningModal({
  candidate,
  directorStatus,
  isSaving,
  onClose,
  onStatusChange,
  onSave,
}) {
  return (
    <div className="fixed inset-0 flex items-center justify-center p-4 z-[100]">
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
      />
      <div className="relative w-full max-w-md overflow-hidden duration-300 bg-white shadow-2xl rounded-2xl animate-in fade-in zoom-in">
        {/* Header */}
        <div className="flex items-center justify-between px-8 pt-8 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-4">
            <div className="p-3 text-indigo-600 bg-indigo-50 rounded-xl">
              <ShieldCheck size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900">
                Director Screening
              </h2>
              <p className="text-sm font-medium text-slate-500">
                Evaluate &amp; process candidate
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 transition-colors rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-8 space-y-8">
          {/* Candidate chip */}
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em] block ml-1">
              Candidate Profile
            </label>
            <div className="flex items-center gap-3 p-4 border bg-slate-50 rounded-2xl border-slate-100">
              <div className="flex items-center justify-center w-10 h-10 text-sm font-bold text-indigo-600 bg-white border border-slate-200 rounded-full shrink-0">
                {candidate?.profileName?.charAt(0) || "?"}
              </div>
              <div className="min-w-0">
                <p className="font-bold text-slate-900 truncate">
                  {candidate?.profileName || "—"}
                </p>
                <p className="text-xs font-medium text-slate-500 font-mono">
                  {candidate?.uniqueNumber}
                </p>
              </div>
            </div>
          </div>

          {/* Status dropdown */}
          <div className="space-y-4">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em] block ml-1">
              Screening Decision
            </label>
            <DirectorStatusDropdown
              value={directorStatus}
              onChange={onStatusChange}
            />
            <p className="text-[11px] text-slate-400 font-medium px-1 leading-relaxed">
              Setting status as{" "}
              <span className="text-emerald-600 font-bold">Selected</span> or{" "}
              <span className="text-rose-500 font-bold">Rejected</span> will
              finalise the candidate for this stage.
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-4 pt-2">
            <button
              onClick={onClose}
              disabled={isSaving}
              className="flex-1 py-4 px-6 rounded-2xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 transition-all active:scale-[0.98] disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={onSave}
              disabled={isSaving || !directorStatus}
              className="flex-2 py-4 px-6 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-indigo-100 active:scale-[0.98]"
            >
              {isSaving ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  <span className="tracking-wide">Submitting...</span>
                </>
              ) : (
                <>
                  <Check size={18} strokeWidth={3} />
                  <span className="tracking-wide text-[15px]">
                    Confirm Decision
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function DirectorStatusDropdown({ value, onChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const options = [
    "Select Status",
    "Interview Round 1",
    "Interview Round 2",
    "Selected",
    "Rejected",
  ];

  const getButtonStyles = (val) => {
    switch (val) {
      case "Selected":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "Rejected":
        return "bg-rose-50 text-rose-700 border-rose-200";
      case "Interview Round 1":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "Interview Round 2":
        return "bg-indigo-50 text-indigo-700 border-indigo-200";
      default:
        return "bg-white text-slate-700 border-slate-200";
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between border text-sm font-medium rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all shadow-sm ${getButtonStyles(value)}`}
      >
        <span>
          {!value || value === "Select Status" ? "Select Status" : value}
        </span>
        <ChevronDown
          size={16}
          className={`transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      {isOpen && (
        <div className="absolute z-50 w-full py-1 mt-1 bg-white border rounded-xl shadow-xl border-slate-100 shadow-slate-200/50 max-h-52 overflow-y-auto">
          {options.map((option) => {
            const isSelectStatus = option === "Select Status";
            const isSelected = isSelectStatus
              ? !value || value === "Select Status"
              : value === option;
            return (
              <div
                key={option}
                onClick={() => {
                  onChange(isSelectStatus ? "" : option);
                  setIsOpen(false);
                }}
                className={`px-4 py-2.5 text-sm font-medium cursor-pointer flex items-center justify-between transition-colors
                  ${isSelected ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"}`}
              >
                <span>{option}</span>
                {isSelected && <Check size={14} className="text-indigo-600" />}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function JoiningModal({
  candidate,
  joiningForm,
  isSaving,
  onClose,
  onFormChange,
  onSave,
}) {
  const labelClass =
    "text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em] block ml-1 mb-1";
  const inputClass =
    "w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-semibold text-slate-700 placeholder:text-slate-300";
  const selectClass =
    "w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-semibold text-slate-700 appearance-none cursor-pointer";

  return (
    <div className="fixed inset-0 flex items-center justify-center p-4 z-[100]">
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
      />
      <div className="relative w-full max-w-lg overflow-hidden duration-300 bg-white shadow-2xl rounded-2xl animate-in fade-in zoom-in">
        {/* Header */}
        <div className="flex items-center justify-between px-8 pt-8 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-4">
            <div className="p-3 text-blue-600 bg-blue-50 rounded-xl">
              <UserCheck size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900">
                Joining Update
              </h2>
              <p className="text-sm font-medium text-slate-500">
                Record joining details for candidate
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 transition-colors rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600"
          >
            <X size={20} />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="p-8 space-y-6 overflow-y-auto max-h-[70vh] custom-scrollbar">
          {/* Candidate chip */}
          <div className="space-y-2">
            <label className={labelClass}>Candidate Profile</label>
            <div className="flex items-center gap-3 p-4 border bg-slate-50 rounded-2xl border-slate-100">
              <div className="flex items-center justify-center w-10 h-10 text-sm font-bold text-blue-600 bg-white border border-slate-200 rounded-full shrink-0">
                {candidate?.profileName?.charAt(0) || "?"}
              </div>
              <div className="min-w-0">
                <p className="font-bold text-slate-900 truncate">
                  {candidate?.profileName || "—"}
                </p>
                <p className="text-xs font-medium text-slate-500 font-mono">
                  {candidate?.uniqueNumber}
                </p>
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className="h-px bg-slate-100" />

          {/* Joining Status */}
          <div>
            <label className={labelClass}>Joining Status *</label>
            <div className="relative">
              <select
                name="joiningStatus"
                value={joiningForm.joiningStatus}
                onChange={onFormChange}
                className={selectClass}
              >
                <option value="">Select Status</option>
                <option value="Joined">Joined</option>
                <option value="Deferred">Deferred</option>
                <option value="Rejected Offer">Rejected Offer</option>
                <option value="No Show">No Show</option>
              </select>
              <ChevronDown
                size={16}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />
            </div>
          </div>

          {/* Date of Joining */}
          <div>
            <label className={labelClass}>Date of Joining</label>
            <input
              type="date"
              name="doj"
              value={joiningForm.doj}
              onChange={onFormChange}
              className={inputClass}
            />
          </div>

          {/* Two-column row */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Designation</label>
              <input
                type="text"
                name="designation"
                value={joiningForm.designation}
                onChange={onFormChange}
                placeholder="e.g. Sr. Engineer"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Job Location</label>
              <input
                type="text"
                name="jobLocation"
                value={joiningForm.jobLocation}
                onChange={onFormChange}
                placeholder="City / Site"
                className={inputClass}
              />
            </div>
          </div>

          {/* Probation Period */}
          <div>
            <label className={labelClass}>Probation Period (Days)</label>
            <input
              type="number"
              name="probationPeriodDays"
              value={joiningForm.probationPeriodDays}
              onChange={onFormChange}
              placeholder="e.g. 90"
              min="0"
              className={inputClass}
            />
          </div>

          {/* Remarks */}
          <div>
            <label className={labelClass}>Remarks</label>
            <input
              type="text"
              name="remarks"
              value={joiningForm.remarks}
              onChange={onFormChange}
              placeholder="Optional notes"
              className={inputClass}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="px-8 py-5 bg-slate-50 border-t border-slate-100 flex gap-4">
          <button
            onClick={onClose}
            disabled={isSaving}
            className="flex-1 py-3.5 rounded-2xl border border-slate-200 text-slate-600 font-bold hover:bg-white transition-all active:scale-[0.98] disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={onSave}
            disabled={isSaving || !joiningForm.joiningStatus}
            className="flex-2 py-3.5 px-6 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-blue-100 active:scale-[0.98]"
          >
            {isSaving ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                <span className="tracking-wide">Submitting...</span>
              </>
            ) : (
              <>
                <Check size={18} strokeWidth={3} />
                <span className="tracking-wide text-[15px]">
                  Submit Joining
                </span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────
// Acceptance Of Resignation Modal
// ────────────────────────────────────────────────
export function AcceptanceOfResignationModal({
  candidate,
  formData,
  isSaving,
  onClose,
  onFormChange,
  onSave,
}) {
  return (
    <div className="fixed inset-0 flex items-center justify-center p-4 z-[100]">
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div className="relative w-full max-w-lg overflow-hidden bg-white shadow-2xl rounded-2xl">
        <div className="flex items-center justify-between px-8 pt-8 pb-4">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
              <FileText size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                Resignation Details
              </h2>
              <p className="text-sm text-slate-500 font-medium">
                Capture details for{" "}
                {candidate?.employeeName || candidate?.profileName}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400 hover:text-slate-600"
          >
            <X size={20} />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSave();
          }}
          className="p-8 space-y-6"
        >
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em] block ml-1">
              Reason for Resignation
            </label>
            <textarea
              value={formData.reason}
              onChange={onFormChange}
              name="reason"
              rows="3"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all font-medium text-slate-700 placeholder:text-slate-400 resize-none"
              placeholder="Enter reason..."
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em] block ml-1">
                Received In Mail
              </label>
              <select
                name="resignationReceivedInMail"
                value={formData.resignationReceivedInMail}
                onChange={onFormChange}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all font-bold text-slate-700"
              >
                <option value="No">No</option>
                <option value="Yes">Yes</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em] block ml-1">
                Accepted by HR
              </label>
              <select
                name="resignationAcceptanceFromHr"
                value={formData.resignationAcceptanceFromHr}
                onChange={onFormChange}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all font-bold text-slate-700"
              >
                <option value="No">No</option>
                <option value="Yes">Yes</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em] block ml-1">
              Notice Period (Days)
            </label>
            <input
              type="number"
              name="noticePeriod"
              placeholder="e.g. 15"
              value={formData.noticePeriod}
              onChange={onFormChange}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all font-bold text-slate-700 placeholder:text-slate-300"
              required
              min="0"
            />
            <p className="text-[11px] text-slate-400 font-medium px-1 leading-relaxed">
              The <span className="text-indigo-600">Notice Period</span> will be
              used to calculate the final Relieving Date.
            </p>
          </div>

          <div className="pt-2 flex gap-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-4 px-6 rounded-2xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 transition-all active:scale-[0.98]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="flex-2 py-4 px-6 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-indigo-100 active:scale-[0.98]"
            >
              {isSaving ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  <span className="tracking-wide">Saving...</span>
                </>
              ) : (
                <>
                  <Check size={18} strokeWidth={3} />
                  <span className="tracking-wide text-[15px]">Save</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────
// Handover Process Modal
// ────────────────────────────────────────────────
export function HandoverProcessModal({
  candidate,
  formData,
  isSaving,
  onClose,
  onFormChange,
  onSave,
}) {
  return (
    <div className="fixed inset-0 flex items-center justify-center p-4 z-[100]">
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div className="relative bg-white w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300">
        {/* Header */}
        <div className="px-8 pt-8 pb-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
              <ClipboardCheck size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                Handover Clearance
              </h2>
              <p className="text-sm text-slate-500 font-medium">
                Process for {candidate?.employeeName || candidate?.profileName}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400 hover:text-slate-600"
          >
            <X size={20} />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSave();
          }}
          className="p-8"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
            <SelectOption
              label="Assets Handover"
              name="assetsHandover"
              value={formData.assetsHandover}
              options={["Yes", "No"]}
              onChange={onFormChange}
            />
            <SelectOption
              label="Digital Access Recall"
              name="digitalAccessCancellation"
              value={formData.digitalAccessCancellation}
              options={["Yes", "No"]}
              onChange={onFormChange}
            />
            <SelectOption
              label="Benefit Enrollment"
              name="removeBenefitEnrollment"
              value={formData.removeBenefitEnrollment}
              options={["Yes", "No"]}
              onChange={onFormChange}
            />
            <SelectOption
              label="Undertaking Form"
              name="undertakingForm"
              value={formData.undertakingForm}
              options={["Yes", "No"]}
              onChange={onFormChange}
            />
          </div>

          <div className="mt-10">
            <button
              type="submit"
              disabled={isSaving}
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-indigo-100 active:scale-[0.98]"
            >
              {isSaving ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  <span className="tracking-wide">Saving Clearance...</span>
                </>
              ) : (
                <>
                  <Check size={18} strokeWidth={3} />
                  <span className="tracking-wide text-[15px]">Save</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────
// Relieving Letter Modal
// ────────────────────────────────────────────────
export function RelievingLetterModal({
  candidate,
  formData,
  isSaving,
  onClose,
  onFormChange,
  onSave,
}) {
  const options = [
    { val: "Yes", label: "Issued", color: "bg-emerald-500 text-white" },
    { val: "No", label: "Pending", color: "bg-slate-100 text-slate-700" },
  ];
  return (
    <div className="fixed inset-0 flex items-center justify-center p-4 z-[100]">
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div className="relative bg-white w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300">
        {/* Header */}
        <div className="px-8 pt-8 pb-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
              <FileCheck size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                Relieving Letter
              </h2>
              <p className="text-sm text-slate-500 font-medium">
                Process for {candidate?.employeeName || candidate?.profileName}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400 hover:text-slate-600"
          >
            <X size={20} />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSave();
          }}
          className="p-8"
        >
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em] block ml-1 mb-1">
                Has relieving letter been issued?
              </label>
              <div className="flex gap-2">
                {options.map((opt) => (
                  <button
                    key={opt.val}
                    type="button"
                    onClick={() =>
                      onFormChange({
                        target: { name: "status", value: opt.val },
                      })
                    }
                    className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all duration-200 ${
                      formData.status === opt.val
                        ? `${opt.color} border -translate-y-px`
                        : "text-slate-500 hover:text-slate-700"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isSaving}
                className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-indigo-100 active:scale-[0.98]"
              >
                {isSaving ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    <span className="tracking-wide">Updating...</span>
                  </>
                ) : (
                  <>
                    <Check size={18} strokeWidth={3} />
                    <span className="tracking-wide text-[15px]">
                      Update Status
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
