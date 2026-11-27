import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  UploadCloud,
  FileText,
  CheckCircle2,
  X,
  ArrowRight,
  Cpu,
  Zap,
  Lock,
  RefreshCw,
  Check,
  Activity,
  Target,
} from "lucide-react";
import "./Home.css";

const API_URL = "http://localhost:5000";

function Home() {
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileDetails, setFileDetails] = useState(null);
  const [targetRole, setTargetRole] = useState("Senior Full-Stack Engineer");
  const [jobDescription, setJobDescription] = useState("");
  const [extractedKeywords, setExtractedKeywords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState(0);
  const [isDragActive, setIsDragActive] = useState(false);
  const [showLoginPopup, setShowLoginPopup] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginName, setLoginName] = useState("");
  const navigate = useNavigate();

  const standardRoles = [
    {
      name: "Senior Full-Stack",
      matchRate: "94%",
      skills: ["React 19", "TypeScript", "Node.js", "Postgres", "Docker", "AWS"],
    },
    {
      name: "Staff Frontend",
      matchRate: "96%",
      skills: ["Next.js", "TypeScript", "Web Vitals", "GraphQL", "Tailwind"],
    },
    {
      name: "Lead Backend",
      matchRate: "91%",
      skills: ["Go / Python", "Microservices", "Kafka", "PostgreSQL", "Redis"],
    },
    {
      name: "AI / ML Engineer",
      matchRate: "89%",
      skills: ["Python", "PyTorch", "LLM Tuning", "Vector DB", "Docker"],
    },
    {
      name: "Cloud / DevOps",
      matchRate: "92%",
      skills: ["Kubernetes", "Terraform", "AWS", "CI/CD", "Linux"],
    },
    {
      name: "System / Platform",
      matchRate: "93%",
      skills: ["Go / Rust", "Distributed", "gRPC", "Kubernetes", "AWS"],
    },
  ];

  const sampleJDs = {
    google:
      "Google Senior SDE: React 19, TypeScript, Node.js microservices, PostgreSQL, Redis caching, Docker, AWS/GCP.",
    stripe:
      "Stripe Staff Frontend: React, Next.js App Router, TypeScript, Core Web Vitals, modular design systems.",
    amazon:
      "Amazon SDE II: High-throughput APIs, PostgreSQL, Redis, Docker, CI/CD pipelines, AWS Lambda, DynamoDB.",
  };

  useEffect(() => {
    if (!jobDescription || jobDescription.trim().length < 5) {
      setExtractedKeywords([]);
      return;
    }
    const techWords = [
      "react",
      "typescript",
      "javascript",
      "node",
      "python",
      "aws",
      "docker",
      "kubernetes",
      "graphql",
      "sql",
      "postgresql",
      "redis",
      "next.js",
      "ci/cd",
      "microservices",
      "kafka",
      "tailwind",
    ];
    const lower = jobDescription.toLowerCase();
    const found = techWords.filter((w) => lower.includes(w));
    setExtractedKeywords(found);
  }, [jobDescription]);

  const validatePdfFile = (file) => {
    if (!file) return false;
    const isPdf =
      file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      alert("Only PDF documents are supported for ATS analysis.");
      return false;
    }
    if (file.size > 10 * 1024 * 1024) {
      alert("File size exceeds 10MB limit.");
      return false;
    }
    return true;
  };

  const handleFile = (file) => {
    if (validatePdfFile(file)) {
      setSelectedFile(file);
      setFileDetails({
        name: file.name,
        size: (file.size / (1024 * 1024)).toFixed(2) + " MB",
        tokens: "~420 Tokens",
      });
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  // const handleSampleResume = (type) => {
  //   let filename = "";
  //   let content = "";
  //   if (type === "fullstack") {
  //     filename = "Alex_Vance_FullStack.pdf";
  //     content =
  //       "%PDF-1.4\nAlex Vance - Senior Full-Stack Engineer\nReact, TypeScript, Node.js, Python, PostgreSQL, Redis, Docker, AWS, GraphQL.\nArchitected microservices handling 1.4k req/sec with sub-50ms latency.";
  //   } else {
  //     filename = "Sarah_Chen_Frontend.pdf";
  //     content =
  //       "%PDF-1.4\nSarah Chen - Staff Frontend Architect\nReact 19, Next.js App Router, TypeScript, GraphQL, Web Vitals, Tailwind CSS, Jest, CI/CD.\nReduced LCP by 44% across 12 enterprise micro-frontends.";
  //   }
  //   const blob = new Blob([content], { type: "application/pdf" });
  //   const file = new File([blob], filename, { type: "application/pdf" });
  //   handleFile(file);
  // };

  const processUpload = async (email, name) => {
    setLoading(true);
    setCurrentStep(3);
    setLoadingStage(1);

    const formData = new FormData();
    formData.append("resume", selectedFile);
    formData.append("email", email || "guest@resumecraft.ai");
    formData.append("name", name || "Engineer");
    formData.append("targetRole", targetRole);
    if (jobDescription.trim()) {
      formData.append("jobDescription", jobDescription);
    }

    try {
      setTimeout(() => setLoadingStage(2), 600);
      setTimeout(() => setLoadingStage(3), 1200);

      const res = await axios.post(`${API_URL}/upload`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setTimeout(() => {
        setLoading(false);
        navigate("/jobs", {
          state: {
            score: res.data.score,
            skills: res.data.skills || [],
            profile: res.data.profile || null,
            scoreBreakdown: res.data.scoreBreakdown || {
              keywordScore: res.data.keywordScore || 90,
              formattingScore: res.data.formattingScore || 98,
              experienceRelevance: res.data.experienceRelevance || 92,
            },
            fileName: selectedFile.name,
            jobs: res.data.jobs || [],
            skillGaps: res.data.skillGaps || [],
            bulletRewrites: res.data.bulletRewrites || [],
            suggestions: res.data.suggestions || [],
            aiAnalysis: res.data.aiAnalysis || "",
            targetRole: targetRole,
          },
        });
      }, 1800);
    } catch (err) {
      console.error(err);
      alert(
        "Could not connect to analysis service. Please ensure backend is running at http://localhost:5000"
      );
      setLoading(false);
      setCurrentStep(1);
    }
  };

  const handleStartAnalysis = () => {
    if (!selectedFile) {
      alert("Please upload or select a resume PDF first.");
      return;
    }
    const savedUser = localStorage.getItem("resumecraft_user");
    if (savedUser) {
      const user = JSON.parse(savedUser);
      processUpload(user.email, user.name);
    } else {
      setShowLoginPopup(true);
    }
  };

  const handlePopupSubmit = (e) => {
    e.preventDefault();
    if (!loginEmail) return;
    localStorage.setItem(
      "resumecraft_user",
      JSON.stringify({ email: loginEmail, name: loginName || "Engineer" })
    );
    setShowLoginPopup(false);
    processUpload(loginEmail, loginName);
  };

  const activeRoleData =
    standardRoles.find((r) =>
      r.name.toLowerCase().includes(targetRole.toLowerCase().split(" ")[0])
    ) || standardRoles[0];

  return (
    <div className="home-container">
      {/* Subtle Ambient Glow */}
      <div className="home-ambient-glow" aria-hidden="true" />

      {/* CLEAN LINEAR/VERCEL WIZARD CARD */}
      <div className="home-wizard-card">
        {/* Clean Connected Stepper Header */}
        <div className="wizard-step-header">
          <div
            className={`wizard-step-indicator ${currentStep >= 1 ? "active" : ""
              } ${currentStep > 1 ? "completed" : ""}`}
            onClick={() => currentStep > 1 && setCurrentStep(1)}
          >
            <div className="step-badge">
              {currentStep > 1 ? <Check className="w-3 h-3 stroke-[3]" /> : "1"}
            </div>
            <span className="step-title">Upload Resume</span>
          </div>

          <div
            className={`wizard-step-line ${currentStep >= 2 ? "active" : ""}`}
          />

          <div
            className={`wizard-step-indicator ${currentStep >= 2 ? "active" : ""
              } ${currentStep > 2 ? "completed" : ""}`}
            onClick={() => selectedFile && currentStep > 2 && setCurrentStep(2)}
          >
            <div className="step-badge">
              {currentStep > 2 ? <Check className="w-3 h-3 stroke-[3]" /> : "2"}
            </div>
            <span className="step-title">Target Role</span>
          </div>

          <div
            className={`wizard-step-line ${currentStep >= 3 ? "active" : ""}`}
          />

          <div
            className={`wizard-step-indicator ${currentStep === 3 ? "active" : ""
              }`}
          >
            <div className="step-badge">3</div>
            <span className="step-title">AI Analysis</span>
          </div>
        </div>

        {/* =====================================================================
            STEP 1: CLEAN RESUME UPLOAD
            ===================================================================== */}
        {currentStep === 1 && (
          <div className="wizard-step-body">
            <div className="wizard-header-block">
              <h1 className="wizard-main-heading">Upload Your Engineering CV</h1>
              {/* <p className="wizard-sub-text">
                Drop your PDF for instant ATS scoring, skill audit, and role matching.
              </p> */}
            </div>

            <div className="cockpit-grid">
              {/* Left Column: Clean Dropzone + Quick Presets */}
              <div className="cockpit-left">
                {!selectedFile ? (
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragActive(true);
                    }}
                    onDragLeave={() => setIsDragActive(false)}
                    onDrop={handleDrop}
                    className={`dropzone-box ${isDragActive ? "active" : ""}`}
                  >
                    <div className="dropzone-hologram-icon">
                      <UploadCloud className="w-6 h-6 text-[#00ff87]" />
                    </div>

                    <h3 className="dropzone-title">Drop your resume PDF here</h3>
                    <p className="dropzone-subtitle">
                      PDF up to 10MB • Parsed securely in memory
                    </p>

                    <label className="dropzone-browse-btn">
                      <UploadCloud className="w-4 h-4 text-[#042f1a]" />
                      <span>Browse PDF File</span>
                      <input
                        type="file"
                        accept=".pdf,application/pdf"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            handleFile(e.target.files[0]);
                          }
                        }}
                      />
                    </label>
                  </div>
                ) : (
                  /* Clean File Selected Card */
                  <div className="file-preview-card">
                    <div className="file-preview-inner">
                      <div className="file-pdf-badge-box">
                        <FileText className="w-5 h-5 text-[#00ff87]" />
                        <span className="file-pdf-tag">PDF</span>
                      </div>
                      <div className="file-meta-content">
                        <div className="flex items-center gap-2 mb-0.5">
                          <h4 className="file-preview-name">{fileDetails?.name}</h4>
                          <span className="file-verified-chip">
                            <CheckCircle2 className="w-3 h-3 text-[#00ff87]" />
                            Ready
                          </span>
                        </div>
                        <p className="file-preview-meta">
                          {fileDetails?.size} • {fileDetails?.tokens}
                        </p>
                      </div>
                    </div>

                    <div className="file-actions-row">
                      <label className="file-change-btn cursor-pointer">
                        <RefreshCw className="w-3 h-3" />
                        <span>Replace</span>
                        <input
                          type="file"
                          accept=".pdf,application/pdf"
                          className="hidden"
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              handleFile(e.target.files[0]);
                            }
                          }}
                        />
                      </label>
                      <button
                        onClick={() => {
                          setSelectedFile(null);
                          setFileDetails(null);
                        }}
                        className="file-remove-btn"
                        title="Remove file"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Sleek Sample Presets Row (Commented Out)
                <div className="sample-presets-row">
                  <div className="sample-presets-label">
                    <Zap className="w-3 h-3 text-amber-400 fill-amber-400" />
                    <span>Or try a sample CV:</span>
                  </div>
                  <div className="sample-presets-grid">
                    <button
                      type="button"
                      onClick={() => handleSampleResume("fullstack")}
                      className="sample-preset-card"
                    >
                      <div className="preset-card-top">
                        <span className="preset-title">Alex Vance</span>
                        <span className="preset-score-pill">94%</span>
                      </div>
                      <span className="preset-role">Senior Full-Stack</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSampleResume("frontend")}
                      className="sample-preset-card"
                    >
                      <div className="preset-card-top">
                        <span className="preset-title">Sarah Chen</span>
                        <span className="preset-score-pill">96%</span>
                      </div>
                      <span className="preset-role">Staff Frontend</span>
                    </button>
                  </div>
                </div>
                */}
              </div>

              {/* Right Column: Minimal ATS Benchmark Card */}
              <div className="cockpit-right">
                <div className="telemetry-panel-card">
                  <div className="telemetry-panel-top">
                    <span className="telemetry-heading">ATS Benchmark</span>
                    <span className="telemetry-live-dot">
                      <span className="ping-beacon" />
                      <span>Online</span>
                    </span>
                  </div>

                  {/* Clean Target Gauge */}
                  <div className="telemetry-target-box">
                    <div className="target-gauge-mini">
                      <svg viewBox="0 0 70 70" className="mini-gauge-svg">
                        <circle
                          cx="35"
                          cy="35"
                          r="28"
                          stroke="rgba(255,255,255,0.08)"
                          strokeWidth="5"
                          fill="none"
                        />
                        <circle
                          cx="35"
                          cy="35"
                          r="28"
                          stroke="#00ff87"
                          strokeWidth="5"
                          fill="none"
                          strokeDasharray="176"
                          strokeDashoffset="14"
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="target-gauge-center">
                        <span className="target-num">92%</span>
                      </div>
                    </div>
                    <div className="target-info-col">
                      <div className="gold-tier-badge">★ Top 3% Target</div>
                      <div className="target-stat-row">
                        <span>Keywords</span>
                        <strong className="text-emerald-400">94%</strong>
                      </div>
                      <div className="target-stat-row">
                        <span>Formatting</span>
                        <strong className="text-emerald-400">98%</strong>
                      </div>
                    </div>
                  </div>

                  {/* Clean Single-Line Checks */}
                  <div className="telemetry-checks-list">
                    <div className="telemetry-check-item">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#00ff87] flex-shrink-0" />
                      <span>Deterministic ATS scoring</span>
                    </div>
                    <div className="telemetry-check-item">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#00ff87] flex-shrink-0" />
                      <span>840+ tech skill detection</span>
                    </div>
                    <div className="telemetry-check-item">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#00ff87] flex-shrink-0" />
                      <span>Top company role matching</span>
                    </div>
                  </div>

                  {/* Single-Row Company Tags */}
                  <div className="co-chips-row">
                    <span className="co-chip">
                      <span className="co-dot google" /> Google
                    </span>
                    <span className="co-chip">
                      <span className="co-dot stripe" /> Stripe
                    </span>
                    <span className="co-chip">
                      <span className="co-dot amazon" /> Amazon
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Clean Footer */}
            <div className="wizard-bottom-actions">
              <div className="wizard-action-hint">
                <Lock className="w-3.5 h-3.5 text-emerald-400/80" />
                <span>In-memory parsing · Zero cloud storage</span>
              </div>
              <button
                disabled={!selectedFile}
                onClick={() => setCurrentStep(2)}
                className={`wizard-btn-primary ${!selectedFile ? "disabled" : ""}`}
              >
                <span>Continue to Target Role</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* =====================================================================
            STEP 2: TARGET ROLE & JOB DESCRIPTION
            ===================================================================== */}
        {currentStep === 2 && (
          <div className="wizard-step-body">
            <div className="wizard-header-block">
              <h1 className="wizard-main-heading">Select Target Role</h1>
              {/* <p className="wizard-sub-text">
                Benchmark your resume against a role or paste a custom job description.
              </p> */}
            </div>

            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold text-slate-300">
                  Target Role
                </label>
                <span className="text-xs text-[#00ff87] font-medium">
                  {targetRole}
                </span>
              </div>

              <div className="role-pills-row">
                {standardRoles.map((role) => (
                  <button
                    key={role.name}
                    type="button"
                    onClick={() => setTargetRole(role.name)}
                    className={`role-pill ${targetRole
                      .toLowerCase()
                      .includes(role.name.toLowerCase().split(" ")[0])
                      ? "selected"
                      : ""
                      }`}
                  >
                    <div className="flex items-center gap-1.5">
                      {targetRole
                        .toLowerCase()
                        .includes(role.name.toLowerCase().split(" ")[0]) ? (
                        <Check className="w-3.5 h-3.5 text-[#00ff87]" />
                      ) : (
                        <Target className="w-3.5 h-3.5 text-slate-500" />
                      )}
                      <span>{role.name}</span>
                    </div>
                    <span className="role-pill-count">{role.matchRate}</span>
                  </button>
                ))}
              </div>

              <div className="active-role-tags-bar">
                <span className="text-[11px] text-slate-400">Stack:</span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {activeRoleData.skills.map((s) => (
                    <span key={s} className="active-role-tag">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Optional JD Paste */}
            <div className="mb-4">
              <div className="flex justify-between items-center mb-2 flex-wrap gap-1">
                <label className="text-xs font-semibold text-slate-300">
                  Job Description <span className="text-slate-500 font-normal">(Optional)</span>
                </label>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setJobDescription(sampleJDs.google)}
                    className="quick-jd-chip"
                  >
                    + Google
                  </button>
                  <button
                    type="button"
                    onClick={() => setJobDescription(sampleJDs.stripe)}
                    className="quick-jd-chip"
                  >
                    + Stripe
                  </button>
                  <button
                    type="button"
                    onClick={() => setJobDescription(sampleJDs.amazon)}
                    className="quick-jd-chip"
                  >
                    + Amazon
                  </button>
                </div>
              </div>
              <textarea
                rows={3}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste a job description to compute exact keyword match..."
                className="jd-textarea"
              />

              {extractedKeywords.length > 0 && (
                <div className="flex items-center gap-1.5 flex-wrap mt-2">
                  <span className="text-[11px] text-emerald-400 font-medium">
                    Detected ({extractedKeywords.length}):
                  </span>
                  {extractedKeywords.map((kw) => (
                    <span key={kw} className="jd-kw-chip">
                      {kw}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="wizard-bottom-actions">
              <button
                onClick={() => setCurrentStep(1)}
                className="wizard-btn-secondary"
              >
                ← Back
              </button>
              <button
                onClick={handleStartAnalysis}
                className="wizard-btn-primary"
              >
                <span>Analyze Resume</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* =====================================================================
            STEP 3: AI SCANNER SEQUENCE
            ===================================================================== */}
        {currentStep === 3 && (
          <div className="py-6 text-center">
            <div className="scanner-radar-box">
              <div className="scanner-radar-beam" />
              <Cpu className="w-7 h-7 text-[#00ff87] relative z-10 animate-pulse" />
            </div>

            <h2 className="text-lg font-bold text-white mb-1">
              Analyzing Your Resume...
            </h2>
            <p className="text-xs text-slate-400 mb-5 max-w-xs mx-auto">
              Matching technical tokens against {targetRole} criteria.
            </p>

            <div className="telemetry-terminal-box max-w-md mx-auto mb-5">
              <div className="telemetry-log-row">
                <CheckCircle2
                  className={`w-3.5 h-3.5 ${loadingStage >= 1 ? "text-[#00ff87]" : "text-slate-600"
                    }`}
                />
                <span
                  className={loadingStage >= 1 ? "text-white" : "text-slate-500"}
                >
                  Extracting plaintext tokens
                </span>
              </div>
              <div className="telemetry-log-row">
                <CheckCircle2
                  className={`w-3.5 h-3.5 ${loadingStage >= 2 ? "text-[#00ff87]" : "text-slate-600"
                    }`}
                />
                <span
                  className={loadingStage >= 2 ? "text-white" : "text-slate-500"}
                >
                  Benchmarking against 840+ tech skills
                </span>
              </div>
              <div className="telemetry-log-row">
                <CheckCircle2
                  className={`w-3.5 h-3.5 ${loadingStage >= 3 ? "text-[#00ff87]" : "text-slate-600"
                    }`}
                />
                <span
                  className={loadingStage >= 3 ? "text-white" : "text-slate-500"}
                >
                  Computing ATS score & job matches
                </span>
              </div>
            </div>

            <div className="progress-track-wrapper max-w-sm mx-auto">
              <div className="progress-track">
                <div
                  className="progress-bar-fill"
                  style={{
                    width:
                      loadingStage === 1
                        ? "35%"
                        : loadingStage === 2
                          ? "70%"
                          : "100%",
                  }}
                />
              </div>
              <div className="flex justify-between text-[11px] font-mono text-slate-400">
                <span>STAGE {loadingStage} / 3</span>
                <span className="text-[#00ff87] font-semibold">
                  {loadingStage === 1
                    ? "35%"
                    : loadingStage === 2
                      ? "70%"
                      : "100%"}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Auth / Identity Modal */}
      {showLoginPopup && (
        <div className="auth-modal-backdrop">
          <div className="auth-modal-card">
            <div className="auth-modal-header">
              <div>
                <h3 className="auth-modal-title">Save Analysis to Account</h3>
                <p className="auth-modal-subtitle">
                  Enter your details to save your ATS score &amp; audit history.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowLoginPopup(false)}
                className="auth-modal-close"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handlePopupSubmit} className="auth-modal-form">
              <div className="auth-modal-field">
                <label className="auth-modal-label">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Alex Vance"
                  value={loginName}
                  onChange={(e) => setLoginName(e.target.value)}
                  className="auth-modal-input"
                />
              </div>

              <div className="auth-modal-field">
                <label className="auth-modal-label">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="alex@example.com"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="auth-modal-input"
                />
              </div>

              <button type="submit" className="auth-modal-submit">
                <span>Continue to Analysis</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowLoginPopup(false);
                  processUpload("guest@resumecraft.ai", "Engineer");
                }}
                className="auth-modal-guest-btn"
              >
                Skip &amp; continue as Guest
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Home;
