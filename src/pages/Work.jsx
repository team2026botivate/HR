import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Search,
  Filter,
  Loader2,
  RefreshCw,
  Clock,
  CheckCircle,
  AlertCircle,
  Edit2,
  History,
  Upload,
  X,
  Check,
  ChevronDown,
  Share2,
} from "lucide-react";
import JobIndentModal from "../components/JobIndentModal";
import {
  UpdateStatusModal,
  UpdatePostStatusModal,
  StatusDropdown,
  CandidateShortlistingModal,
  HrReviewModal,
  DirectorScreeningModal,
  JoiningModal,
} from "../components/WorkModals";
import Swal from "sweetalert2";

const APP_URL = import.meta.env.VITE_APP_URL;
const PC_REPORT_SHEET = import.meta.env.VITE_PC_REPORT_SHEET;
const SHEET_NAME = import.meta.env.VITE_JOB_INDENTS_SHEET;
const CANDIDATE_MASTER_SHEET =
  import.meta.env.VITE_CANDIDATE_MASTER_SHEET || "Candidate Master";
const DATA_SHEET =
  import.meta.env.VITE_DATA_SHEET ||
  import.meta.env.VITE_JOB_DATA_SHEET ||
  "DATA";
const DRIVE_FOLDER_ID = import.meta.env.VITE_DRIVE_FOLDER_ID || "";

const stageColors = {
  "Create Job Desc": {
    bg: "bg-blue-50",
    text: "text-blue-700",
    badge: "bg-blue-100",
  },
  "Post Job": {
    bg: "bg-purple-50",
    text: "text-purple-700",
    badge: "bg-purple-100",
  },
  "Candidate Shortlist": {
    bg: "bg-yellow-50",
    text: "text-yellow-700",
    badge: "bg-yellow-100",
  },
  "HR Review": {
    bg: "bg-orange-50",
    text: "text-orange-700",
    badge: "bg-orange-100",
  },
  "Director Screening": {
    bg: "bg-pink-50",
    text: "text-pink-700",
    badge: "bg-pink-100",
  },
  "Offer Stage": {
    bg: "bg-green-50",
    text: "text-green-700",
    badge: "bg-green-100",
  },
};

export default function WorkPage() {
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [allRows, setAllRows] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStage, setFilterStage] = useState("all");
  const [nextAvailableRow, setNextAvailableRow] = useState(-1);
  const [isSaving, setIsSaving] = useState(false);
  const [viewMode, setViewMode] = useState("indents"); // "indents" | "candidates"

  // Split allRows into indents (IND) and candidates (EMP)
  const indents = allRows.filter((r) =>
    r.uniqueNumber.toUpperCase().startsWith("IND"),
  );
  const candidates = allRows.filter((r) =>
    r.uniqueNumber.toUpperCase().startsWith("EMP"),
  );

  // Update Status Modal state
  const [selectedIndentForUpdate, setSelectedIndentForUpdate] = useState(null);
  const [pendingFile, setPendingFile] = useState(null);
  const [editingIndentStatus, setEditingIndentStatus] = useState("");
  const fileInputRef = useRef(null);

  // Post Job Modal state
  const [isUpdatePostJobModalOpen, setIsUpdatePostJobModalOpen] =
    useState(false);
  const [selectedIndentForPostJob, setSelectedIndentForPostJob] =
    useState(null);
  const [postJobStatus, setPostJobStatus] = useState("");
  const [postingChannels, setPostingChannels] = useState({});

  // Candidate Shortlisting Modal state
  const [isShortlistingModalOpen, setIsShortlistingModalOpen] = useState(false);
  const [selectedIndentForShortlisting, setSelectedIndentForShortlisting] =
    useState(null);
  const [shortlistingStatus, setShortlistingStatus] = useState("");
  const [selectedCandidateIds, setSelectedCandidateIds] = useState(new Set());
  const [candidateForm, setCandidateForm] = useState({
    name: "",
    experience: "",
    currentSalary: "",
    expectedSalary: "",
    location: "",
    email: "",
    mobile: "",
  });

  // HR Review Modal state (candidates view)
  const [isHrReviewModalOpen, setIsHrReviewModalOpen] = useState(false);
  const [selectedCandidateForHrReview, setSelectedCandidateForHrReview] =
    useState(null);
  const [hrReviewStatus, setHrReviewStatus] = useState("");

  // Director Screening Modal state (candidates view)
  const [isDirectorModalOpen, setIsDirectorModalOpen] = useState(false);
  const [selectedCandidateForDirector, setSelectedCandidateForDirector] =
    useState(null);
  const [directorScreeningStatus, setDirectorScreeningStatus] = useState("");

  // Joining Modal state (candidates view)
  const [isJoiningModalOpen, setIsJoiningModalOpen] = useState(false);
  const [selectedCandidateForJoining, setSelectedCandidateForJoining] =
    useState(null);
  const defaultJoiningForm = {
    joiningStatus: "",
    doj: "",
    designation: "",
    jobLocation: "",
    probationPeriodDays: "",
    remarks: "",
  };
  const [joiningForm, setJoiningForm] = useState(defaultJoiningForm);

  // Map stages to their corresponding routes (Create Job Desc and Post Job handled with modals)
  const stageRoutes = {
    "Create Job Desc": null,
    "Post Job": null,
    "Candidate Shortlist": null,
    "HR Review": "/resume-shortlisting/hr-review",
    "Director Screening": "/resume-shortlisting/director-screening",
    "Offer Stage": null,
  };

  // Calculate stage based on the "Step" column (col[2]) from the PC Report sheet
  // Steps 1–12 map to functional HR stages
  const calculateStage = (row) => {
    if (!row || !Array.isArray(row)) return "Create Job Desc";

    const stepRaw = row[2]; // col[2] = Step
    if (!stepRaw || String(stepRaw).trim() === "") return "Create Job Desc";

    const step = String(stepRaw).trim();

    // Support numeric step values (1–12)
    const stepNum = parseInt(step, 10);
    if (!isNaN(stepNum)) {
      if (stepNum <= 1) return "Create Job Desc";
      if (stepNum === 2) return "Post Job";
      if (stepNum === 3) return "Candidate Shortlist";
      if (stepNum === 4) return "HR Review";
      if (stepNum === 5) return "Director Screening";
      if (stepNum === 6) return "Joining";
      if (stepNum === 7) return "Appointment Letter Status";
      if (stepNum === 8) return "Date Of Evaluation";
      if (stepNum === 9) return "Confirmation Letter";
      if (stepNum === 10) return "Acceptance Of Resignation";
      if (stepNum === 11) return "Handover Process";
      if (stepNum >= 12) return "Relieving Letter";
    }

    // Support stage names written directly in the Step column
    const stepLower = step.toLowerCase();
    if (stepLower.includes("job desc") || stepLower.includes("create"))
      return "Create Job Desc";
    if (stepLower.includes("post")) return "Post Job";
    if (stepLower.includes("shortlist") || stepLower.includes("candidate"))
      return "Candidate Shortlist";
    if (stepLower.includes("hr")) return "HR Review";
    if (stepLower.includes("director")) return "Director Screening";
    if (stepLower.includes("join")) return "Joining";
    if (stepLower.includes("appointment")) return "Appointment Letter Status";
    if (stepLower.includes("evaluation")) return "Date Of Evaluation";
    if (stepLower.includes("confirmation")) return "Confirmation Letter";
    if (stepLower.includes("resignation")) return "Acceptance Of Resignation";
    if (stepLower.includes("handover")) return "Handover Process";
    if (stepLower.includes("reliev")) return "Relieving Letter";

    // Return the raw step value so it's visible rather than a misleading default
    return step;
  };

  const formatValue = (val, isRangeField = false) => {
    if (!val) return "";
    const strVal = String(val).trim();

    if (isRangeField && /^\d{4}-\d{2}-\d{2}T/.test(strVal)) {
      const date = new Date(strVal);
      if (!isNaN(date.getTime())) {
        return `${date.getDate()}-${date.getMonth() + 1}`;
      }
    }
    return strVal;
  };

  const fetchIndents = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`${APP_URL}?sheet=${PC_REPORT_SHEET}`);
      const result = await response.json();

      if (result && result.success && Array.isArray(result.data)) {
        const sheetData = result.data;

        // Find the first empty row (based on Indent Number at col[10])
        let emptyRow = -1;
        for (let i = 1; i < sheetData.length; i++) {
          const row = sheetData[i];
          if (!row || !row[10] || String(row[10]).trim() === "") {
            emptyRow = i + 1;
            break;
          }
        }

        const targetRow = emptyRow === -1 ? sheetData.length + 1 : emptyRow;
        setNextAvailableRow(targetRow);

        // Format and process data
        // PC Report columns:
        // [0] Unique Number, [1] Planned, [2] Step, [3] Who (excluded),
        // [4] Job Profile Name, [5] Salary Range, [6] Required Experience,
        // [7] Preferred, [8] Gender, [9] No of post, [10] Indent Number
        const formattedData = sheetData
          .slice(1) // skip header row
          .map((row, index) => ({
            rowIndex: index + 2,
            rawRowData: row,
            uniqueNumber: row[0] ? String(row[0]).trim() : "",
            planned: row[1] ? String(row[1]).trim() : "",
            step: row[2] ? String(row[2]).trim() : "",
            id: row[0] ? String(row[0]).trim() : "",
            indentNumber: row[10] ? String(row[10]).trim() : "", // col[10] = Indent Number
            profileName: row[4] ? String(row[4]).trim() : "",
            salaryRange: formatValue(row[5], true),
            experience: formatValue(row[6], true),
            preferredCandidate: row[7] ? String(row[7]).trim() : "",
            gender: row[8] ? String(row[8]).trim() : "",
            posts: row[9] ? String(row[9]).trim() : "",
            stage: calculateStage(row),
          }))
          .filter((item) => item.uniqueNumber && item.uniqueNumber !== "");
        setAllRows(formattedData);
      } else {
        setError("Unable to fetch data from Google Sheets.");
      }
    } catch (err) {
      console.error("Error fetching indents:", err);
      setError("Connection error. Please check your App URL.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchIndents();
  }, []);

  const handleCreateIndent = async (newIndent) => {
    setIsSaving(true);

    try {
      // Always fetch fresh from Job Indents sheet to get the correct next IND number and next empty row
      const checkRes = await fetch(`${APP_URL}?sheet=${SHEET_NAME}`);
      const checkData = await checkRes.json();

      let nextIdNum = 100;
      let targetRow = -1;

      if (checkData.success && Array.isArray(checkData.data)) {
        const rows = checkData.data;

        // Find max existing IND number from col[1] (ID column in Job Indents sheet)
        const idNumbers = rows
          .slice(1)
          .map((row) => {
            const id = row && row[1] ? String(row[1]).trim() : "";
            const match = id.match(/\d+/);
            return match ? parseInt(match[0]) : null;
          })
          .filter((num) => num !== null);
        if (idNumbers.length > 0) {
          nextIdNum = Math.max(...idNumbers) + 1;
        }

        // Find first empty row starting from row 2 (index 1, after header)
        let emptyRow = -1;
        for (let i = 1; i < rows.length; i++) {
          const row = rows[i];
          if (!row || !row[1] || String(row[1]).trim() === "") {
            emptyRow = i + 1; // 1-based sheet row number
            break;
          }
        }
        targetRow = emptyRow === -1 ? rows.length + 1 : emptyRow;
      }

      const newId = `IND${nextIdNum}`;
      const now = new Date();
      const month = now.getMonth() + 1;
      const day = now.getDate();
      const year = now.getFullYear();
      const hours = String(now.getHours()).padStart(2, "0");
      const minutes = String(now.getMinutes()).padStart(2, "0");
      const seconds = String(now.getSeconds()).padStart(2, "0");
      const timestamp = `${month}/${day}/${year} ${hours}:${minutes}:${seconds}`;

      // Row data for Job Indents sheet (col layout: Timestamp, ID, Profile Name, Salary Range, Experience, Preferred, Gender, Posts)
      const rowData = [
        timestamp,
        newId,
        newIndent.profileName,
        `'${newIndent.salaryRange}`,
        `'${newIndent.experience}`,
        newIndent.preferredCandidate,
        newIndent.gender,
        newIndent.posts,
      ];

      const saveRes = await fetch(APP_URL, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          action: targetRow !== -1 ? "update" : "insert",
          sheetName: SHEET_NAME,
          rowIndex: targetRow !== -1 ? targetRow : "",
          rowData: JSON.stringify(rowData),
        }),
      });

      const saveJson = await saveRes.json();
      if (!saveJson.success) {
        throw new Error(saveJson.error || "Failed to save to Google Sheets.");
      }

      await fetchIndents();
      setIsModalOpen(false);

      Swal.fire({
        icon: "success",
        title: "Job Indent Created!",
        text: `Indent ${newId} has been created successfully.`,
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 3000,
      });
    } catch (err) {
      console.error("Error creating indent:", err);
      Swal.fire({
        icon: "error",
        title: "Creation Failed",
        text: err.message || "Failed to save to Google Sheets.",
        confirmButtonColor: "#ef4444",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdateIndent = (indent) => {
    const stage = indent.stage;

    if (stage === "Create Job Desc") {
      // Open the UpdateStatusModal for Create Job Desc stage
      setSelectedIndentForUpdate(indent);
      setEditingIndentStatus("");
      setPendingFile(null);
      setIsUpdateModalOpen(true);
      return;
    }

    if (stage === "Post Job") {
      // Open the Post Job modal
      setSelectedIndentForPostJob(indent);
      setPostJobStatus("");
      setPostingChannels({});
      setIsUpdatePostJobModalOpen(true);
      return;
    }

    if (stage === "Candidate Shortlist") {
      // Open the Candidate Shortlisting modal
      setSelectedIndentForShortlisting(indent);
      setShortlistingStatus("");
      setSelectedCandidateIds(new Set());
      setCandidateForm({
        name: "",
        experience: "",
        currentSalary: "",
        expectedSalary: "",
        location: "",
        email: "",
        mobile: "",
      });
      setIsShortlistingModalOpen(true);
      return;
    }

    if (stage === "HR Review") {
      // Open the HR Review modal for candidates in HR Review stage
      setSelectedCandidateForHrReview(indent);
      setHrReviewStatus("");
      setIsHrReviewModalOpen(true);
      return;
    }

    if (stage === "Director Screening") {
      // Open the Director Screening modal for candidates in Director Screening stage
      setSelectedCandidateForDirector(indent);
      setDirectorScreeningStatus("");
      setIsDirectorModalOpen(true);
      return;
    }

    if (stage === "Joining") {
      // Open the Joining modal for candidates in Joining stage
      setSelectedCandidateForJoining(indent);
      setJoiningForm(defaultJoiningForm);
      setIsJoiningModalOpen(true);
      return;
    }

    const route = stageRoutes[stage];

    if (!route) {
      Swal.fire({
        icon: "info",
        title: "No Action Available",
        text: "This indent has reached the final stage.",
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 3000,
      });
      return;
    }

    // Navigate to the appropriate phase page with indent ID in state
    navigate(route, { state: { selectedIndentId: indent.id } });
  };

  const handleStatusChangeUpdate = (newStatus) => {
    setEditingIndentStatus(newStatus);
  };

  const handleFileSelected = (event) => {
    const file = event.target.files[0];
    if (file) {
      setPendingFile(file);
    }
  };

  const handleFileClick = () => {
    fileInputRef.current?.click();
  };

  const handlePostJobStatusChange = (status) => {
    setPostJobStatus(status);
  };

  const handleChannelToggle = (channel) => {
    setPostingChannels((prev) => ({
      ...prev,
      [channel]: !prev[channel],
    }));
  };

  const handleSubmitHrReview = async () => {
    if (!selectedCandidateForHrReview || !hrReviewStatus) {
      Swal.fire({
        icon: "warning",
        title: "Missing Decision",
        text: "Please select a review decision (Selected or Rejected).",
        confirmButtonColor: "#6366f1",
      });
      return;
    }

    setIsSaving(true);
    try {
      const cand = selectedCandidateForHrReview;
      const now = new Date();
      const masterDatePart = `${now.getMonth() + 1}/${now.getDate()}/${now.getFullYear()}`;
      const masterTimePart = now.toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      });
      const masterTimestamp = `${masterDatePart} ${masterTimePart}`;

      const dataRow = [
        masterTimestamp, // Timestamp
        cand.uniqueNumber, // Employee ID
        "HR Review", // Stage
        hrReviewStatus, // Decision (Selected / Rejected)
        "", // Uploaded Image
        cand.indentNumber, // Indent Number
        cand.profileName, // Job Profile
      ];

      const dataRes = await fetch(APP_URL, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          action: "insert",
          sheetName: DATA_SHEET,
          rowData: JSON.stringify(dataRow),
        }),
      });
      const dataJson = await dataRes.json();
      if (!dataJson.success) {
        console.warn("DATA sheet insert returned error:", dataJson);
      }

      setIsHrReviewModalOpen(false);
      setSelectedCandidateForHrReview(null);
      setHrReviewStatus("");
      setIsSaving(false);

      fetchIndents(); // Auto-refresh to update stages in the UI

      Swal.fire({
        icon: "success",
        title: "HR Review Submitted!",
        text: `${cand.uniqueNumber} marked as ${hrReviewStatus}.`,
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 3000,
      });
    } catch (err) {
      console.error("Error submitting HR review:", err);
      setIsSaving(false);
      Swal.fire({
        icon: "error",
        title: "Submission Failed",
        text: err.message || "Failed to submit HR review. Please try again.",
        confirmButtonColor: "#ef4444",
      });
    }
  };

  const handleSubmitDirectorScreening = async () => {
    if (!selectedCandidateForDirector || !directorScreeningStatus) {
      Swal.fire({
        icon: "warning",
        title: "Missing Decision",
        text: "Please select a screening decision before submitting.",
        confirmButtonColor: "#6366f1",
      });
      return;
    }

    setIsSaving(true);
    try {
      const cand = selectedCandidateForDirector;
      const now = new Date();
      const masterDatePart = `${now.getMonth() + 1}/${now.getDate()}/${now.getFullYear()}`;
      const masterTimePart = now.toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      });
      const masterTimestamp = `${masterDatePart} ${masterTimePart}`;

      const dataRow = [
        masterTimestamp, // Timestamp
        cand.uniqueNumber, // Employee ID
        "Director Screening", // Stage
        directorScreeningStatus, // Decision
        "", // Uploaded Image
        cand.indentNumber, // Indent Number
        cand.profileName, // Job Profile
      ];

      const dataRes = await fetch(APP_URL, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          action: "insert",
          sheetName: DATA_SHEET,
          rowData: JSON.stringify(dataRow),
        }),
      });
      const dataJson = await dataRes.json();
      if (!dataJson.success) {
        console.warn("DATA sheet insert returned error:", dataJson);
      }

      setIsDirectorModalOpen(false);
      setSelectedCandidateForDirector(null);
      setDirectorScreeningStatus("");
      setIsSaving(false);

      fetchIndents(); // Auto-refresh to update stages in the UI

      Swal.fire({
        icon: "success",
        title: "Director Screening Submitted!",
        text: `${cand.uniqueNumber} marked as ${directorScreeningStatus}.`,
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 3000,
      });
    } catch (err) {
      console.error("Error submitting Director Screening:", err);
      setIsSaving(false);
      Swal.fire({
        icon: "error",
        title: "Submission Failed",
        text:
          err.message ||
          "Failed to submit Director Screening. Please try again.",
        confirmButtonColor: "#ef4444",
      });
    }
  };

  const handleJoiningFormChange = (e) => {
    const { name, value } = e.target;
    setJoiningForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmitJoining = async () => {
    if (!selectedCandidateForJoining || !joiningForm.joiningStatus) {
      Swal.fire({
        icon: "warning",
        title: "Missing Status",
        text: "Please select a joining status before submitting.",
        confirmButtonColor: "#6366f1",
      });
      return;
    }

    setIsSaving(true);
    try {
      const cand = selectedCandidateForJoining;
      const now = new Date();
      const masterDatePart = `${now.getMonth() + 1}/${now.getDate()}/${now.getFullYear()}`;
      const masterTimePart = now.toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      });
      const masterTimestamp = `${masterDatePart} ${masterTimePart}`;

      // DATA sheet columns:
      // Timestamp | Indent ID | Stage Name | Status | Uploaded Image | Portals | Post to channel | Interview: Round 1 | Increase Period
      const dataRow = [
        masterTimestamp, // Timestamp
        cand.uniqueNumber, // Indent ID (EMP ID)
        "Joining", // Stage Name
        joiningForm.joiningStatus, // Status
        "", // Uploaded Image
        "", // Portals
        "", // Post to channel
        joiningForm.doj, // Interview: Round 1 (repurposed → Date of Joining)
        joiningForm.remarks, // Increase Period (repurposed → Remarks)
      ];

      const dataRes = await fetch(APP_URL, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          action: "insert",
          sheetName: DATA_SHEET,
          rowData: JSON.stringify(dataRow),
        }),
      });
      const dataJson = await dataRes.json();
      if (!dataJson.success) {
        console.warn("DATA sheet insert returned error:", dataJson);
      }

      setIsJoiningModalOpen(false);
      setSelectedCandidateForJoining(null);
      setJoiningForm(defaultJoiningForm);
      setIsSaving(false);

      fetchIndents(); // Auto-refresh to update stages in the UI

      Swal.fire({
        icon: "success",
        title: "Joining Submitted!",
        text: `${cand.uniqueNumber} — ${joiningForm.joiningStatus}.`,
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 3000,
      });
    } catch (err) {
      console.error("Error submitting Joining:", err);
      setIsSaving(false);
      Swal.fire({
        icon: "error",
        title: "Submission Failed",
        text: err.message || "Failed to submit. Please try again.",
        confirmButtonColor: "#ef4444",
      });
    }
  };

  const handleCandidateFormChange = (e) => {
    const { name, value } = e.target;
    setCandidateForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAddCandidateToShortlist = () => {
    if (!candidateForm.name.trim()) {
      Swal.fire({
        icon: "warning",
        title: "Missing Name",
        text: "Please enter candidate name",
        confirmButtonColor: "#6366f1",
      });
      return;
    }

    setSelectedCandidateIds((prev) => {
      const newSet = new Set(prev);
      newSet.add(Date.now()); // Use timestamp as unique ID
      return newSet;
    });

    if (selectedIndentForShortlisting) {
      setSelectedIndentForShortlisting((prev) => ({
        ...prev,
        candidates: [
          ...(prev.candidates || []),
          {
            ...candidateForm,
            candidateId: `CAND-${Date.now().toString().slice(-6)}-${Math.floor(Math.random() * 1000)}`,
          },
        ],
      }));
    }

    setCandidateForm({
      name: "",
      experience: "",
      currentSalary: "",
      expectedSalary: "",
      location: "",
      email: "",
      mobile: "",
    });

    Swal.fire({
      icon: "success",
      title: "Candidate Added",
      toast: true,
      position: "top-end",
      showConfirmButton: false,
      timer: 2000,
    });
  };

  const fetchCandidateInfo = async () => {
    try {
      const response = await fetch(
        `${APP_URL}?sheet=${CANDIDATE_MASTER_SHEET}`,
      );
      const data = await response.json();

      let lastIdNum = 99; // Default (first will be EMP100)
      let nextEmptyRow = 7; // Default start row (index 6, Row 7)

      if (data.success && Array.isArray(data.data)) {
        const sheetData = data.data;

        // 1. Find max EMP ID
        if (sheetData.length > 6) {
          const idNumbers = sheetData
            .slice(6)
            .map((row) => {
              const id = String(row[1] || "");
              const match = id.match(/\d+/);
              return match ? parseInt(match[0]) : null;
            })
            .filter((num) => num !== null);

          if (idNumbers.length > 0) {
            lastIdNum = Math.max(...idNumbers);
          }
        }

        // 2. Find first empty row starting from Row 7 (index 6)
        let foundEmpty = false;
        for (let i = 6; i < sheetData.length; i++) {
          const row = sheetData[i];
          if (!row || !row[1] || String(row[1]).trim() === "") {
            nextEmptyRow = i + 1;
            foundEmpty = true;
            break;
          }
        }

        if (!foundEmpty) {
          nextEmptyRow = sheetData.length + 1;
        }
      }
      return { lastIdNum, nextEmptyRow };
    } catch (err) {
      console.error("Error fetching candidate info:", err);
    }
    return { lastIdNum: 99, nextEmptyRow: 7 };
  };

  const handleSubmitShortlist = async () => {
    if (!selectedIndentForShortlisting || !shortlistingStatus) {
      Swal.fire({
        icon: "warning",
        title: "Missing Information",
        text: "Please select a status before submitting.",
        confirmButtonColor: "#6366f1",
      });
      return;
    }

    if (
      !selectedIndentForShortlisting.candidates ||
      selectedIndentForShortlisting.candidates.length === 0
    ) {
      Swal.fire({
        icon: "warning",
        title: "No Candidates",
        text: "Please add at least one candidate before submitting.",
        confirmButtonColor: "#6366f1",
      });
      return;
    }

    setIsSaving(true);

    try {
      const indent = selectedIndentForShortlisting;
      const now = new Date();
      const currentDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`;

      // Format timestamp for Candidate Master (M/D/YYYY HH:mm:ss)
      const masterDatePart = `${now.getMonth() + 1}/${now.getDate()}/${now.getFullYear()}`;
      const masterTimePart = now.toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      });
      const masterTimestamp = `${masterDatePart} ${masterTimePart}`;

      // 1. Get candidate info (last ID and next empty row)
      const info = await fetchCandidateInfo();
      let nextIdNum = info.lastIdNum + 1;
      let currentEmptyRow = info.nextEmptyRow;

      // 2. Submit each candidate to Candidate Master sheet
      for (const candidate of indent.candidates) {
        const empId = `EMP${nextIdNum}`;
        const candidateRowData = [
          masterTimestamp, // Column A - Timestamp
          empId, // Column B - Employee/Candidate ID
          indent.id, // Column C - Indent ID
          candidate.name, // Column D - Name
          candidate.experience, // Column E - Experience
          candidate.currentSalary, // Column F - Current Salary
          candidate.expectedSalary, // Column G - Expected Salary
          candidate.location, // Column H - Location
          candidate.email, // Column I - Email
          candidate.mobile, // Column J - Mobile
          "done", // Column K - Status
        ];

        await fetch(APP_URL, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            action: "update",
            sheetName: CANDIDATE_MASTER_SHEET,
            rowIndex: currentEmptyRow,
            rowData: JSON.stringify(candidateRowData),
          }),
        });

        nextIdNum++;
        currentEmptyRow++;
      }

      // Insert an audit/analytics row into the DATA sheet for this shortlist action
      try {
        const dataRow = [
          masterTimestamp, // Timestamp
          indent.id, // Indent ID
          "Candidate Shortlist", // Stage Name
          shortlistingStatus, // Status
          "", // Uploaded Image
          "", // Portals
          "", // Post to channel
        ];

        const dataRes = await fetch(APP_URL, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            action: "insert",
            sheetName: DATA_SHEET,
            rowData: JSON.stringify(dataRow),
          }),
        });

        const dataJson = await dataRes.json();
        if (!dataJson.success) {
          console.warn("DATA sheet insert returned error:", dataJson);
        }
      } catch (err) {
        console.warn(
          "Failed to insert DATA sheet row for Candidate Shortlist:",
          err,
        );
      }

      await fetchIndents();
      setIsShortlistingModalOpen(false);
      setSelectedIndentForShortlisting(null);
      setShortlistingStatus("");
      setSelectedCandidateIds(new Set());
      setCandidateForm({
        name: "",
        experience: "",
        currentSalary: "",
        expectedSalary: "",
        location: "",
        email: "",
        mobile: "",
      });

      Swal.fire({
        icon: "success",
        title: "Candidates Submitted!",
        text: `${indent.candidates.length} candidate(s) have been added to the shortlist.`,
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 3000,
      });
    } catch (err) {
      console.error("Error submitting shortlist:", err);
      Swal.fire({
        icon: "error",
        title: "Submission Failed",
        text: err.message || "Failed to submit candidates. Please try again.",
        confirmButtonColor: "#ef4444",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const convertFileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });
  };

  const uploadFileToDrive = async (id, file) => {
    if (!file) return null;

    try {
      const base64Full = await convertFileToBase64(file);
      const base64Data = base64Full.split(",")[1];

      const response = await fetch(APP_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          action: "uploadFile",
          base64Data: base64Data,
          fileName: `indent_${id}_${file.name}`,
          mimeType: file.type,
          folderId: DRIVE_FOLDER_ID,
        }),
      });

      const data = await response.json();
      if (data.success) {
        return data.fileUrl;
      } else {
        throw new Error(data.error || "Upload failed");
      }
    } catch (err) {
      console.error(`Error uploading file for indent ${id}:`, err);
      throw err;
    }
  };

  const handleSubmitJobDescription = async () => {
    if (!selectedIndentForUpdate || !editingIndentStatus) {
      Swal.fire({
        icon: "warning",
        title: "Missing Information",
        text: "Please select a status before submitting.",
        confirmButtonColor: "#6366f1",
      });
      return;
    }

    setIsSaving(true);

    try {
      const indent = selectedIndentForUpdate;
      const now = new Date();
      const statusValue = editingIndentStatus;

      let fileUrl = "";
      if (pendingFile) {
        try {
          fileUrl = await uploadFileToDrive(indent.id, pendingFile);
        } catch (uploadErr) {
          throw new Error(`File upload failed: ${uploadErr.message}`);
        }
      }

      // Insert an entry into the central DATA sheet for auditing/analytics
      const masterDatePart = `${now.getMonth() + 1}/${now.getDate()}/${now.getFullYear()}`;
      const masterTimePart = now.toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      });
      const masterTimestamp = `${masterDatePart} ${masterTimePart}`;

      const dataRow = [
        masterTimestamp, // Timestamp
        indent.id, // Indent ID
        "Create Job Desc", // Stage Name
        statusValue, // Status
        fileUrl || "", // Uploaded Image
        "", // Portals
        "", // Post to channel
      ];

      const dataRes = await fetch(APP_URL, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          action: "insert",
          sheetName: DATA_SHEET,
          rowData: JSON.stringify(dataRow),
        }),
      });
      const dataJson = await dataRes.json();
      if (!dataJson.success) {
        console.warn("DATA sheet insert returned error:", dataJson);
      }

      await fetchIndents();
      setIsSaving(false);
      setIsUpdateModalOpen(false);
      setSelectedIndentForUpdate(null);
      setPendingFile(null);
      setEditingIndentStatus("");

      Swal.fire({
        icon: "success",
        title: "Job Description Submitted!",
        text: `Indent ${indent.id} has been submitted successfully.`,
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 3000,
      });
    } catch (err) {
      console.error("Error submitting job description:", err);
      setIsSaving(false);
      Swal.fire({
        icon: "error",
        title: "Submission Failed",
        text:
          err.message || "Failed to submit job description. Please try again.",
        confirmButtonColor: "#ef4444",
      });
    }
  };

  const handleSubmitPostJob = async () => {
    if (!selectedIndentForPostJob || !postJobStatus) {
      Swal.fire({
        icon: "warning",
        title: "Missing Information",
        text: "Please select a status before posting.",
        confirmButtonColor: "#6366f1",
      });
      return;
    }

    const selectedChannels = Object.keys(postingChannels)
      .filter((ch) => postingChannels[ch])
      .join(", ");

    if (!selectedChannels) {
      Swal.fire({
        icon: "warning",
        title: "No Portals Selected",
        text: "Please select at least one job portal.",
        confirmButtonColor: "#6366f1",
      });
      return;
    }

    setIsSaving(true);

    try {
      const indent = selectedIndentForPostJob;
      const now = new Date();

      // Insert an entry into the central DATA sheet for analytics/audit
      const masterDatePart = `${now.getMonth() + 1}/${now.getDate()}/${now.getFullYear()}`;
      const masterTimePart = now.toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      });
      const masterTimestamp = `${masterDatePart} ${masterTimePart}`;

      const dataRow = [
        masterTimestamp, // Timestamp
        indent.id, // Indent ID
        "Post Job", // Stage Name
        postJobStatus, // Status
        "", // Uploaded Image
        selectedChannels || "", // Portals
        selectedChannels || "", // Post to channel
      ];

      const dataRes = await fetch(APP_URL, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          action: "insert",
          sheetName: DATA_SHEET,
          rowData: JSON.stringify(dataRow),
        }),
      });
      const dataJson = await dataRes.json();
      if (!dataJson.success) {
        console.warn("DATA sheet insert returned error:", dataJson);
      }

      await fetchIndents();
      setIsSaving(false);
      setIsUpdatePostJobModalOpen(false);
      setSelectedIndentForPostJob(null);
      setPostJobStatus("");
      setPostingChannels({});

      Swal.fire({
        icon: "success",
        title: "Job Posted Successfully!",
        text: `Indent ${indent.id} has been posted to ${selectedChannels}.`,
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 3000,
      });
    } catch (err) {
      console.error("Error posting job:", err);
      setIsSaving(false);
      Swal.fire({
        icon: "error",
        title: "Posting Failed",
        text: err.message || "Failed to post job. Please try again.",
        confirmButtonColor: "#ef4444",
      });
    }
  };

  const filteredIndents = indents.filter((indent) => {
    const matchesSearch =
      indent.profileName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      indent.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      indent.uniqueNumber.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterStage === "all" || indent.stage === filterStage;
    return matchesSearch && matchesFilter;
  });

  const filteredCandidates = candidates.filter((c) => {
    const matchesSearch =
      c.profileName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.uniqueNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.indentNumber.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterStage === "all" || c.stage === filterStage;
    return matchesSearch && matchesFilter;
  });

  const activeList =
    viewMode === "indents" ? filteredIndents : filteredCandidates;

  const getStageIcon = (stage) => {
    if (stage === "Offer Stage") return <CheckCircle size={16} />;
    if (stage === "Create Job Desc") return <AlertCircle size={16} />;
    return <Clock size={16} />;
  };

  const uniqueStages = [
    "all",
    ...new Set(
      (viewMode === "indents" ? indents : candidates).map((i) => i.stage),
    ),
  ];

  return (
    <div className="flex flex-col h-full space-y-6">
      <header className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div className="flex-1">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            All Work
          </h1>
          <p className="mt-1 font-medium text-slate-500">
            Track all indents and their current stage
          </p>
        </div>
        <div className="flex flex-col items-center w-full gap-3 sm:flex-row md:w-auto">
          <div className="relative flex-1 group md:w-64">
            <Search
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors"
              size={18}
            />
            <input
              type="text"
              placeholder="Search indents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 outline-none transition-all shadow-sm"
            />
          </div>

          <div className="relative flex-1 md:w-48">
            <Filter
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              size={18}
            />
            <select
              value={filterStage}
              onChange={(e) => setFilterStage(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 outline-none transition-all shadow-sm appearance-none cursor-pointer"
            >
              <option value="all">All Stages</option>
              {uniqueStages.slice(1).map((stage) => (
                <option key={stage} value={stage}>
                  {stage}
                </option>
              ))}
            </select>
          </div>

          <div className="hidden w-px h-8 mx-1 bg-slate-200 md:block"></div>

          {/* Toggle pill */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
            <button
              onClick={() => {
                setViewMode("indents");
                setFilterStage("all");
                setSearchQuery("");
              }}
              className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all ${
                viewMode === "indents"
                  ? "bg-white text-indigo-600 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              Indents
            </button>
            <button
              onClick={() => {
                setViewMode("candidates");
                setFilterStage("all");
                setSearchQuery("");
              }}
              className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all ${
                viewMode === "candidates"
                  ? "bg-white text-emerald-600 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              Candidates
            </button>
          </div>

          <div className="hidden w-px h-8 mx-1 bg-slate-200 md:block"></div>

          <button
            onClick={fetchIndents}
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 text-slate-600 font-medium rounded-xl hover:bg-slate-50 transition-all shadow-sm disabled:opacity-50"
          >
            <RefreshCw
              size={18}
              className={isLoading ? "animate-spin opacity-50" : ""}
            />
            <span className="hidden sm:inline">Refresh</span>
          </button>
          {viewMode === "indents" && (
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl shadow-lg shadow-indigo-200 transition-all group"
            >
              <Plus
                size={20}
                className="transition-transform group-hover:rotate-90"
              />
              <span>New Indent</span>
            </button>
          )}
        </div>
      </header>

      <JobIndentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateIndent}
        isSaving={isSaving}
      />

      {isLoading ? (
        <div className="flex flex-col items-center justify-center flex-1 text-slate-400">
          <Loader2 size={40} className="mb-4 text-indigo-500 animate-spin" />
          <p className="font-medium">Fetching data from Google Sheets...</p>
        </div>
      ) : error ? (
        <div className="p-8 text-center border border-red-100 bg-red-50 rounded-2xl">
          <p className="mb-4 font-medium text-red-600">{error}</p>
          <button
            onClick={fetchIndents}
            className="px-6 py-2 text-white transition-colors bg-red-600 rounded-lg hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      ) : allRows.length > 0 ? (
        activeList.length > 0 ? (
          <div className="flex-1 overflow-hidden">
            {/* Desktop Table View */}
            <div className="hidden h-full overflow-auto bg-white border shadow-sm md:block rounded-2xl border-slate-100">
              {viewMode === "indents" ? (
                /* ── INDENTS TABLE ── */
                <table className="w-full text-left border-collapse min-w-350">
                  <thead>
                    <tr className="text-xs font-semibold tracking-wider uppercase border-b bg-slate-50 border-slate-100 text-slate-500">
                      <th className="px-4 py-4">Indent ID</th>
                      <th className="px-4 py-4">Job Profile Name</th>
                      <th className="px-4 py-4">Salary Range</th>
                      <th className="px-4 py-4">Req. Experience</th>
                      <th className="px-4 py-4">Preferred</th>
                      <th className="px-4 py-4">Gender</th>
                      <th className="px-4 py-4">No. of Posts</th>
                      <th className="px-4 py-4">Current Stage</th>
                      <th className="px-4 py-4">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredIndents.map((indent, idx) => {
                      const stageColor =
                        stageColors[indent.stage] ||
                        stageColors["Create Job Desc"];
                      return (
                        <tr
                          key={`${indent.id}-${idx}`}
                          className="transition-colors hover:bg-slate-50/50"
                        >
                          <td className="px-4 py-4 font-mono text-sm font-bold text-indigo-600 whitespace-nowrap">
                            {indent.uniqueNumber}
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap">
                            <div className="font-semibold text-slate-900">
                              {indent.profileName}
                            </div>
                          </td>
                          <td className="px-4 py-4 text-slate-600 whitespace-nowrap">
                            {indent.salaryRange}
                          </td>
                          <td className="px-4 py-4 text-slate-600 whitespace-nowrap">
                            {indent.experience}
                          </td>
                          <td className="px-4 py-4">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${
                                indent.preferredCandidate?.toLowerCase() ===
                                "experienced"
                                  ? "bg-amber-100 text-amber-700"
                                  : "bg-emerald-100 text-emerald-700"
                              }`}
                            >
                              {indent.preferredCandidate || "—"}
                            </span>
                          </td>
                          <td className="px-4 py-4">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-sky-100 text-sky-700 capitalize">
                              {indent.gender || "—"}
                            </span>
                          </td>
                          <td className="px-4 py-4 font-medium text-slate-900">
                            <span className="bg-slate-100 px-2.5 py-1 rounded-full text-xs">
                              {indent.posts || "—"} Posts
                            </span>
                          </td>
                          <td className="px-4 py-4">
                            <div className="flex items-center gap-2">
                              <div
                                className={`p-1.5 rounded-lg ${stageColor.badge}`}
                              >
                                {getStageIcon(indent.stage)}
                              </div>
                              <span
                                className={`font-semibold text-sm ${stageColor.text}`}
                              >
                                {indent.stage}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-4">
                            <button
                              onClick={() => handleUpdateIndent(indent)}
                              className="inline-flex items-center gap-2 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 font-medium text-xs rounded-lg transition-all"
                            >
                              <Edit2 size={14} /> Update
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              ) : (
                /* ── CANDIDATES TABLE ── */
                <table className="w-full text-left border-collapse min-w-350">
                  <thead>
                    <tr className="text-xs font-semibold tracking-wider uppercase border-b bg-slate-50 border-slate-100 text-slate-500">
                      <th className="px-4 py-4">Employee ID</th>
                      <th className="px-4 py-4">Job Profile Name</th>
                      <th className="px-4 py-4">Salary Range</th>
                      <th className="px-4 py-4">Req. Experience</th>
                      <th className="px-4 py-4">Preferred</th>
                      <th className="px-4 py-4">Gender</th>
                      <th className="px-4 py-4">Current Stage</th>
                      <th className="px-4 py-4">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredCandidates.map((cand, idx) => {
                      const stageColor =
                        stageColors[cand.stage] ||
                        stageColors["Create Job Desc"];
                      return (
                        <tr
                          key={`${cand.id}-${idx}`}
                          className="transition-colors hover:bg-slate-50/50"
                        >
                          <td className="px-4 py-4 font-mono text-sm font-bold text-emerald-600 whitespace-nowrap">
                            {cand.uniqueNumber}
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap">
                            <div className="font-semibold text-slate-900">
                              {cand.profileName}
                            </div>
                          </td>
                          <td className="px-4 py-4 text-slate-600 whitespace-nowrap">
                            {cand.salaryRange}
                          </td>
                          <td className="px-4 py-4 text-slate-600 whitespace-nowrap">
                            {cand.experience}
                          </td>
                          <td className="px-4 py-4">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${
                                cand.preferredCandidate?.toLowerCase() ===
                                "experienced"
                                  ? "bg-amber-100 text-amber-700"
                                  : "bg-emerald-100 text-emerald-700"
                              }`}
                            >
                              {cand.preferredCandidate || "—"}
                            </span>
                          </td>
                          <td className="px-4 py-4">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-sky-100 text-sky-700 capitalize">
                              {cand.gender || "—"}
                            </span>
                          </td>
                          <td className="px-4 py-4">
                            <div className="flex items-center gap-2">
                              <div
                                className={`p-1.5 rounded-lg ${stageColor.badge}`}
                              >
                                {getStageIcon(cand.stage)}
                              </div>
                              <span
                                className={`font-semibold text-sm ${stageColor.text}`}
                              >
                                {cand.stage}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-4">
                            <button
                              onClick={() => handleUpdateIndent(cand)}
                              className="inline-flex items-center gap-2 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 font-medium text-xs rounded-lg transition-all"
                            >
                              <Edit2 size={14} /> Update
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>

            {/* Mobile Card View */}
            <div className="h-full pb-4 space-y-4 overflow-y-auto md:hidden">
              {viewMode === "indents"
                ? filteredIndents.map((indent, idx) => {
                    const stageColor =
                      stageColors[indent.stage] ||
                      stageColors["Create Job Desc"];
                    return (
                      <div
                        key={`${indent.id}-${idx}`}
                        className="p-5 space-y-4 bg-white border shadow-sm rounded-2xl border-slate-100"
                      >
                        <div className="flex items-start justify-between">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest">
                                {indent.uniqueNumber}
                              </p>
                            </div>
                            <h3 className="text-lg font-bold text-slate-900">
                              {indent.profileName}
                            </h3>
                          </div>
                          <div
                            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg ${stageColor.badge}`}
                          >
                            {getStageIcon(indent.stage)}
                            <span
                              className={`text-[10px] font-bold uppercase tracking-wider ${stageColor.text}`}
                            >
                              {indent.stage}
                            </span>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4 pt-2">
                          <div className="space-y-1">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                              Req. Experience
                            </p>
                            <p className="text-sm font-semibold text-slate-700">
                              {indent.experience || "—"}
                            </p>
                          </div>
                          <div className="space-y-1">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                              No. of Posts
                            </p>
                            <p className="text-sm font-semibold text-slate-700">
                              {indent.posts || "—"}
                            </p>
                          </div>
                          <div className="space-y-1">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                              Salary Range
                            </p>
                            <p className="text-sm font-semibold text-slate-700">
                              {indent.salaryRange || "—"}
                            </p>
                          </div>
                          <div className="space-y-1">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                              Gender
                            </p>
                            <p className="text-sm font-semibold capitalize text-slate-700">
                              {indent.gender || "—"}
                            </p>
                          </div>
                          <div className="col-span-2 space-y-1">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                              Preferred Candidate
                            </p>
                            <p className="text-sm font-semibold capitalize text-slate-700">
                              {indent.preferredCandidate || "—"}
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => handleUpdateIndent(indent)}
                          className="flex items-center justify-center w-full gap-2 px-3 py-2 text-xs font-medium text-indigo-600 transition-all rounded-lg bg-indigo-50 hover:bg-indigo-100"
                        >
                          <Edit2 size={14} /> Update
                        </button>
                      </div>
                    );
                  })
                : filteredCandidates.map((cand, idx) => {
                    const stageColor =
                      stageColors[cand.stage] || stageColors["Create Job Desc"];
                    return (
                      <div
                        key={`${cand.id}-${idx}`}
                        className="p-5 space-y-4 bg-white border shadow-sm rounded-2xl border-slate-100"
                      >
                        <div className="flex items-start justify-between">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">
                                {cand.uniqueNumber}
                              </p>
                            </div>
                            <h3 className="text-lg font-bold text-slate-900">
                              {cand.profileName}
                            </h3>
                          </div>
                          <div
                            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg ${stageColor.badge}`}
                          >
                            {getStageIcon(cand.stage)}
                            <span
                              className={`text-[10px] font-bold uppercase tracking-wider ${stageColor.text}`}
                            >
                              {cand.stage}
                            </span>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4 pt-2">
                          <div className="space-y-1">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                              Req. Experience
                            </p>
                            <p className="text-sm font-semibold text-slate-700">
                              {cand.experience || "—"}
                            </p>
                          </div>
                          <div className="space-y-1">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                              Salary Range
                            </p>
                            <p className="text-sm font-semibold text-slate-700">
                              {cand.salaryRange || "—"}
                            </p>
                          </div>
                          <div className="space-y-1">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                              Gender
                            </p>
                            <p className="text-sm font-semibold capitalize text-slate-700">
                              {cand.gender || "—"}
                            </p>
                          </div>
                          <div className="space-y-1">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                              Preferred
                            </p>
                            <p className="text-sm font-semibold capitalize text-slate-700">
                              {cand.preferredCandidate || "—"}
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => handleUpdateIndent(cand)}
                          className="flex items-center justify-center w-full gap-2 px-3 py-2 text-xs font-medium transition-all rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-600"
                        >
                          <Edit2 size={14} /> Update
                        </button>
                      </div>
                    );
                  })}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center p-8 overflow-hidden bg-white border shadow-sm rounded-2xl border-slate-100 min-h-100 text-slate-400">
            <div className="flex items-center justify-center w-16 h-16 mb-4 rounded-full bg-slate-50">
              <Search size={32} className="text-slate-300" />
            </div>
            <h3 className="mb-1 text-lg font-semibold text-slate-700">
              No Matching Results
            </h3>
            <p className="max-w-xs mb-6 text-center">
              No {viewMode === "indents" ? "indents" : "candidates"} found
              matching your search or filter criteria.
            </p>
            <button
              onClick={() => {
                setSearchQuery("");
                setFilterStage("all");
              }}
              className="px-6 py-2 font-bold text-white transition-all bg-indigo-600 shadow-lg rounded-xl hover:bg-indigo-700 shadow-indigo-200"
            >
              Clear Filters
            </button>
          </div>
        )
      ) : (
        <div className="flex flex-col items-center justify-center p-8 overflow-hidden bg-white border shadow-sm rounded-2xl border-slate-100 min-h-100 text-slate-400">
          <div className="flex items-center justify-center w-16 h-16 mb-4 rounded-full bg-slate-50">
            <Search size={32} className="text-slate-300" />
          </div>
          <h3 className="mb-1 text-lg font-semibold text-slate-700">
            {viewMode === "indents"
              ? "No Indents Found"
              : "No Candidates Found"}
          </h3>
          <p className="max-w-xs mb-6 text-center">
            {viewMode === "indents"
              ? "You haven't created any job indents yet. Click the button above to get started."
              : "No candidate records found in the PC Report sheet."}
          </p>
        </div>
      )}

      {isUpdateModalOpen && selectedIndentForUpdate && (
        <UpdateStatusModal
          indent={selectedIndentForUpdate}
          currentStatus={editingIndentStatus}
          pendingFile={pendingFile}
          isUploading={isSaving}
          onClose={() => {
            setIsUpdateModalOpen(false);
            setSelectedIndentForUpdate(null);
            setPendingFile(null);
            setEditingIndentStatus("");
          }}
          onUpdateStatus={handleStatusChangeUpdate}
          onFileSelected={handleFileSelected}
          onSave={handleSubmitJobDescription}
          fileInputRef={fileInputRef}
          onFileClick={handleFileClick}
        />
      )}

      {isUpdatePostJobModalOpen && selectedIndentForPostJob && (
        <UpdatePostStatusModal
          indent={selectedIndentForPostJob}
          postStatus={postJobStatus}
          postingChannels={postingChannels}
          isUploading={isSaving}
          onClose={() => {
            setIsUpdatePostJobModalOpen(false);
            setSelectedIndentForPostJob(null);
            setPostJobStatus("");
            setPostingChannels({});
          }}
          onStatusChange={handlePostJobStatusChange}
          onChannelToggle={handleChannelToggle}
          onSave={handleSubmitPostJob}
        />
      )}

      {isShortlistingModalOpen && selectedIndentForShortlisting && (
        <CandidateShortlistingModal
          indent={selectedIndentForShortlisting}
          shortlistingStatus={shortlistingStatus}
          candidateForm={candidateForm}
          isUploading={isSaving}
          onClose={() => {
            setIsShortlistingModalOpen(false);
            setSelectedIndentForShortlisting(null);
            setShortlistingStatus("");
            setSelectedCandidateIds(new Set());
          }}
          onStatusChange={(val) => setShortlistingStatus(val)}
          onFormChange={handleCandidateFormChange}
          onAddCandidate={handleAddCandidateToShortlist}
          onSubmit={handleSubmitShortlist}
        />
      )}
      {isHrReviewModalOpen && selectedCandidateForHrReview && (
        <HrReviewModal
          candidate={selectedCandidateForHrReview}
          hrStatus={hrReviewStatus}
          isSaving={isSaving}
          onClose={() => {
            setIsHrReviewModalOpen(false);
            setSelectedCandidateForHrReview(null);
            setHrReviewStatus("");
          }}
          onStatusChange={(val) => setHrReviewStatus(val)}
          onSave={handleSubmitHrReview}
        />
      )}
      {isDirectorModalOpen && selectedCandidateForDirector && (
        <DirectorScreeningModal
          candidate={selectedCandidateForDirector}
          directorStatus={directorScreeningStatus}
          isSaving={isSaving}
          onClose={() => {
            setIsDirectorModalOpen(false);
            setSelectedCandidateForDirector(null);
            setDirectorScreeningStatus("");
          }}
          onStatusChange={(val) => setDirectorScreeningStatus(val)}
          onSave={handleSubmitDirectorScreening}
        />
      )}
      {isJoiningModalOpen && selectedCandidateForJoining && (
        <JoiningModal
          candidate={selectedCandidateForJoining}
          joiningForm={joiningForm}
          isSaving={isSaving}
          onClose={() => {
            setIsJoiningModalOpen(false);
            setSelectedCandidateForJoining(null);
            setJoiningForm(defaultJoiningForm);
          }}
          onFormChange={handleJoiningFormChange}
          onSave={handleSubmitJoining}
        />
      )}
    </div>
  );
}
