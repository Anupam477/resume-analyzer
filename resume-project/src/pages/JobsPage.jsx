import React, { useState, useEffect, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ExternalLink,
  Search,
  Sparkles,
  Printer,
  Briefcase,
  MapPin,
  Clock,
  Banknote,
  GraduationCap,
  RefreshCw,
  UploadCloud,
  SlidersHorizontal,
  X,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import "./JobsPage.css";

const API_URL = "http://localhost:5000";

function formatPostedDate(isoDate) {
  if (!isoDate) return "Recently";
  const ms = Date.now() - new Date(isoDate).getTime();
  if (Number.isNaN(ms) || ms < 0) return "Recently";
  const hours = Math.floor(ms / (1000 * 60 * 60));
  if (hours < 1) return "Just now";
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(isoDate).toLocaleDateString();
}

function CompanyLogo({ logo, company }) {
  const [imgError, setImgError] = useState(false);
  const initial = (company || "T").charAt(0).toUpperCase();

  if (logo && !imgError) {
    return (
      <img
        src={logo}
        alt={company}
        className="job-company-logo"
        onError={() => setImgError(true)}
      />
    );
  }
  return <div className="job-company-monogram">{initial}</div>;
}

function JobsPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const analysisData = location.state || null;
  const savedUser = (() => {
    try {
      return JSON.parse(localStorage.getItem("resumecraft_user") || "null");
    } catch {
      return null;
    }
  })();
  const userEmail = savedUser?.email || (analysisData ? "guest@resumecraft.ai" : "");

  // Active Tab: "recommended" if user just uploaded a resume, else "latest"
  const [activeTab, setActiveTab] = useState(analysisData ? "recommended" : "latest");
  const [showTelemetryDetails, setShowTelemetryDetails] = useState(Boolean(analysisData));

  // Global Latest Jobs State
  const [latestJobs, setLatestJobs] = useState([]);
  const [latestTotal, setLatestTotal] = useState(0);
  const [latestPage, setLatestPage] = useState(1);
  const [latestHasMore, setLatestHasMore] = useState(false);
  const [latestLoading, setLatestLoading] = useState(false);
  const [latestError, setLatestError] = useState("");

  // Latest Jobs Filters
  const [searchQ, setSearchQ] = useState("");
  const [experienceFilter, setExperienceFilter] = useState("all");
  const [jobTypeFilter, setJobTypeFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [salaryFilter, setSalaryFilter] = useState("all");
  const [sortBy, setSortBy] = useState("latest");

  // Personalized Recommended Jobs State
  const [recommendedJobs, setRecommendedJobs] = useState(analysisData?.jobs || []);
  const [hasResume, setHasResume] = useState(Boolean(analysisData));
  const [resumeSummary, setResumeSummary] = useState(
    analysisData
      ? {
          filename: analysisData.fileName || "Uploaded_Resume.pdf",
          score: analysisData.score || 0,
          skills: analysisData.skills || [],
          experienceLevel: analysisData.profile?.experienceLevel || "Entry-Level",
          targetRole: analysisData.targetRole || "Software Engineer",
        }
      : null
  );
  const [recLoading, setRecLoading] = useState(false);
  const [recError, setRecError] = useState("");
  const [recSearch, setRecSearch] = useState("");
  const [minMatchFilter, setMinMatchFilter] = useState(0);

  // Fetch Global Latest Jobs from backend
  const fetchLatestJobs = useCallback(
    async (pageNum = 1, append = false) => {
      try {
        setLatestLoading(true);
        setLatestError("");
        const params = {
          page: pageNum,
          limit: 9,
          q: searchQ,
          experience: experienceFilter,
          jobType: jobTypeFilter,
          datePosted: dateFilter,
          salary: salaryFilter,
          sort: sortBy,
        };
        const res = await axios.get(`${API_URL}/api/jobs/latest`, { params });
        const fetched = res.data?.jobs || [];
        setLatestJobs((prev) => (append ? [...prev, ...fetched] : fetched));
        setLatestTotal(res.data?.total || fetched.length);
        setLatestPage(res.data?.page || pageNum);
        setLatestHasMore(Boolean(res.data?.hasMore));
      } catch (err) {
        console.warn("Latest jobs fetch failed:", err);
        setLatestError("Unable to load live jobs right now. Please check your connection.");
      } finally {
        setLatestLoading(false);
      }
    },
    [searchQ, experienceFilter, jobTypeFilter, dateFilter, salaryFilter, sortBy]
  );

  // Fetch Personalized Recommended Jobs for logged-in user
  const fetchRecommendedJobs = useCallback(async () => {
    if (!userEmail) {
      setHasResume(false);
      setRecommendedJobs([]);
      return;
    }
    try {
      setRecLoading(true);
      setRecError("");
      const res = await axios.get(`${API_URL}/api/jobs/recommended`, {
        params: { email: userEmail },
      });
      if (res.data?.hasResume) {
        setHasResume(true);
        setResumeSummary(res.data.resumeSummary);
        setRecommendedJobs(res.data.jobs || []);
      } else if (!analysisData) {
        setHasResume(false);
        setRecommendedJobs([]);
      }
    } catch (err) {
      console.warn("Recommended jobs fetch failed:", err);
      if (!analysisData) {
        setRecError("Could not load personalized recommendations.");
      }
    } finally {
      setRecLoading(false);
    }
  }, [userEmail, analysisData]);

  // Refresh Recommendations (clears external cache & re-ranks)
  const handleRefreshRecommendations = async () => {
    try {
      setRecLoading(true);
      setRecError("");
      const res = await axios.post(`${API_URL}/api/jobs/refresh-recommendations`, {
        email: userEmail,
      });
      if (res.data?.hasResume) {
        setHasResume(true);
        setResumeSummary(res.data.resumeSummary);
        setRecommendedJobs(res.data.jobs || []);
      }
    } catch (err) {
      setRecError("Refresh failed. Showing cached matches.");
    } finally {
      setRecLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchLatestJobs(1, false);
    }, 220);
    return () => clearTimeout(timer);
  }, [fetchLatestJobs]);

  useEffect(() => {
    if (!analysisData) {
      fetchRecommendedJobs();
    }
  }, [analysisData, fetchRecommendedJobs]);

  const clearLatestFilters = () => {
    setSearchQ("");
    setExperienceFilter("all");
    setJobTypeFilter("all");
    setDateFilter("all");
    setSalaryFilter("all");
    setSortBy("latest");
  };

  const filteredRecommended = recommendedJobs.filter((job) => {
    if ((job.matchPercent || 0) < minMatchFilter) return false;
    if (recSearch.trim()) {
      const q = recSearch.toLowerCase();
      const hay = `${job.title} ${job.company} ${job.location || ""} ${(job.skillsRequired || []).join(" ")}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const skills = analysisData?.skills || resumeSummary?.skills || [];
  const score = analysisData?.score || resumeSummary?.score || 0;
  const breakdown = analysisData?.scoreBreakdown || {
    keywordScore: 90,
    formattingScore: 96,
    experienceRelevance: 86,
  };
  const skillGaps = analysisData?.skillGaps || [];
  const bulletRewrites = analysisData?.bulletRewrites || [];

  return (
    <div className="jobs-page-container">
      <div className="jobs-page-wrapper">
        {/* =================================================================
            TOP EXPERIENCE HEADER & DUAL-MODE SWITCHER
           ================================================================= */}
        <div className="jobs-hero-bar">
          <div>
            <span className="jobs-eyebrow-pill">
              <Briefcase className="w-3.5 h-3.5 text-[#00ff87]" />
              <span>Smart Job Discovery Platform</span>
            </span>
            <h1 className="jobs-main-title">Live Engineering Opportunities</h1>
            <p className="jobs-main-subtitle">
              Browse real-time tech openings or switch to AI-ranked jobs tailored to your uploaded resume.
            </p>
          </div>

          <div className="jobs-mode-switcher" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "latest"}
              onClick={() => setActiveTab("latest")}
              className={`mode-tab-btn ${activeTab === "latest" ? "active" : ""}`}
            >
              <Briefcase className="w-4 h-4" />
              <span>Explore Latest Jobs</span>
              <span className="mode-count-badge">{latestTotal}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "recommended"}
              onClick={() => setActiveTab("recommended")}
              className={`mode-tab-btn ${activeTab === "recommended" ? "active" : ""}`}
            >
              <Sparkles className="w-4 h-4" />
              <span>Jobs Recommended for You</span>
              {hasResume && (
                <span className="mode-count-badge emerald">{recommendedJobs.length}</span>
              )}
            </button>
          </div>
        </div>

        {/* =================================================================
            TAB 1: GLOBAL LIVE JOBS (FOR ALL / NEW USERS — NO RESUME NEEDED)
           ================================================================= */}
        {activeTab === "latest" && (
          <section className="jobs-section-panel">
            {/* Search & Quick Filter Chips */}
            <div className="jobs-toolbar">
              <div className="jobs-search-bar flex-1">
                <Search className="w-4 h-4 text-slate-400 flex-shrink-0" />
                <input
                  type="text"
                  placeholder="Search by job title, company, skill (React, Java, Python), or location..."
                  value={searchQ}
                  onChange={(e) => setSearchQ(e.target.value)}
                  className="jobs-search-input"
                />
                {searchQ && (
                  <button
                    type="button"
                    onClick={() => setSearchQ("")}
                    className="text-slate-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="quick-chip-group">
                <button
                  type="button"
                  onClick={() => setExperienceFilter(experienceFilter === "fresher" ? "all" : "fresher")}
                  className={`quick-filter-chip ${experienceFilter === "fresher" ? "active" : ""}`}
                >
                  Fresher &amp; Interns
                </button>
                <button
                  type="button"
                  onClick={() => setJobTypeFilter(jobTypeFilter === "Remote" ? "all" : "Remote")}
                  className={`quick-filter-chip ${jobTypeFilter === "Remote" ? "active" : ""}`}
                >
                  Remote Only
                </button>
                <button
                  type="button"
                  onClick={() => setSalaryFilter(salaryFilter === "disclosed" ? "all" : "disclosed")}
                  className={`quick-filter-chip ${salaryFilter === "disclosed" ? "active" : ""}`}
                >
                  Disclosed Salary
                </button>
              </div>
            </div>

            {/* Detailed Filters Row */}
            <div className="jobs-filters-row">
              <div className="filter-select-wrap">
                <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
                <select
                  value={experienceFilter}
                  onChange={(e) => setExperienceFilter(e.target.value)}
                  className="filter-select"
                  aria-label="Filter by experience level"
                >
                  <option value="all">All Experience</option>
                  <option value="fresher">Fresher / Entry-Level</option>
                  <option value="Fresher / Intern">Fresher / Intern</option>
                  <option value="Entry-Level">Entry-Level</option>
                  <option value="Mid-Level">Mid-Level</option>
                  <option value="Senior">Senior</option>
                </select>
              </div>

              <div className="filter-select-wrap">
                <select
                  value={jobTypeFilter}
                  onChange={(e) => setJobTypeFilter(e.target.value)}
                  className="filter-select"
                  aria-label="Filter by job type"
                >
                  <option value="all">All Job Types</option>
                  <option value="Full-Time">Full-Time</option>
                  <option value="Internship">Internship</option>
                  <option value="Remote">Remote</option>
                  <option value="Contract">Contract</option>
                </select>
              </div>

              <div className="filter-select-wrap">
                <select
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="filter-select"
                  aria-label="Filter by date posted"
                >
                  <option value="all">Any Time</option>
                  <option value="24h">Last 24 Hours</option>
                  <option value="7d">Last 7 Days</option>
                  <option value="30d">Last 30 Days</option>
                </select>
              </div>

              <div className="filter-select-wrap">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="filter-select"
                  aria-label="Sort jobs"
                >
                  <option value="latest">Sort: Latest First</option>
                  <option value="relevant">Sort: Relevant (Fresher Priority)</option>
                  <option value="salary">Sort: Highest Salary</option>
                </select>
              </div>

              {(searchQ ||
                experienceFilter !== "all" ||
                jobTypeFilter !== "all" ||
                dateFilter !== "all" ||
                salaryFilter !== "all") && (
                <button
                  type="button"
                  onClick={clearLatestFilters}
                  className="clear-filters-btn"
                >
                  Reset Filters
                </button>
              )}
            </div>

            {/* Error State */}
            {latestError && (
              <div className="jobs-state-box error">
                <AlertTriangle className="w-6 h-6 text-amber-400" />
                <p>{latestError}</p>
                <button
                  type="button"
                  onClick={() => fetchLatestJobs(1, false)}
                  className="job-btn-outline"
                >
                  Retry
                </button>
              </div>
            )}

            {/* Loading Skeletons */}
            {latestLoading && latestJobs.length === 0 ? (
              <div className="jobs-cards-grid">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div key={n} className="job-skeleton-card">
                    <div className="skeleton-line w-1/3 h-4 mb-3" />
                    <div className="skeleton-line w-3/4 h-5 mb-4" />
                    <div className="skeleton-line w-full h-3 mb-2" />
                    <div className="skeleton-line w-2/3 h-3 mb-6" />
                    <div className="skeleton-line w-full h-9 rounded-xl" />
                  </div>
                ))}
              </div>
            ) : latestJobs.length === 0 ? (
              /* Empty State */
              <div className="jobs-state-box">
                <Briefcase className="w-8 h-8 text-slate-500" />
                <h3>No matching jobs found</h3>
                <p>Try clearing some filters or searching for broader skills like React, Java, or Python.</p>
                <button type="button" onClick={clearLatestFilters} className="job-btn-primary">
                  Clear All Filters
                </button>
              </div>
            ) : (
              <>
                <div className="jobs-cards-grid">
                  {latestJobs.map((job) => (
                    <article key={job._id} className="job-posting-card">
                      <div>
                        <div className="job-card-top">
                          <div className="job-company-info">
                            <CompanyLogo logo={job.companyLogo} company={job.company} />
                            <div>
                              <span className="job-company-name">{job.company}</span>
                              <span className="job-source-tag">{job.source || "Verified"}</span>
                            </div>
                          </div>
                          <span
                            className={`exp-level-pill ${
                              job.experienceLevel === "Fresher / Intern" ? "fresher" : ""
                            }`}
                          >
                            {job.experienceLevel}
                          </span>
                        </div>

                        <h3 className="job-card-title">{job.title}</h3>

                        <div className="job-meta-grid">
                          <span className="job-meta-item">
                            <MapPin className="w-3.5 h-3.5 text-slate-400" />
                            <span>{job.location || "Remote / Global"}</span>
                          </span>
                          <span className="job-meta-item">
                            <Banknote className="w-3.5 h-3.5 text-emerald-400" />
                            <span>{job.salary || "Competitive"}</span>
                          </span>
                          <span className="job-meta-item">
                            <GraduationCap className="w-3.5 h-3.5 text-slate-400" />
                            <span>{job.jobType || "Full-Time"}</span>
                          </span>
                          <span className="job-meta-item">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            <span>{formatPostedDate(job.postedAt)}</span>
                          </span>
                        </div>

                        <div className="job-skills-wrap">
                          {(job.skillsRequired || []).slice(0, 5).map((sk) => (
                            <span key={sk} className="job-skill-chip">
                              {sk}
                            </span>
                          ))}
                        </div>
                      </div>

                      <a
                        href={job.applyLink || "https://careers.google.com"}
                        target="_blank"
                        rel="noreferrer"
                        className="job-apply-btn"
                      >
                        <span>Apply Now</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </article>
                  ))}
                </div>

                {/* Pagination / Load More */}
                {latestHasMore && (
                  <div className="jobs-load-more-wrap">
                    <button
                      type="button"
                      disabled={latestLoading}
                      onClick={() => fetchLatestJobs(latestPage + 1, true)}
                      className="job-btn-outline"
                    >
                      {latestLoading ? "Loading more..." : `Load More Jobs (${latestJobs.length} of ${latestTotal})`}
                    </button>
                  </div>
                )}
              </>
            )}
          </section>
        )}

        {/* =================================================================
            TAB 2: RESUME-BASED PERSONALIZED JOB RECOMMENDATIONS
           ================================================================= */}
        {activeTab === "recommended" && (
          <section className="jobs-section-panel">
            {!hasResume ? (
              /* Required Empty State when no resume is uploaded */
              <div className="jobs-empty-resume-card">
                <div className="empty-resume-icon">
                  <UploadCloud className="w-8 h-8 text-[#00ff87]" />
                </div>
                <h2>Jobs Recommended for You</h2>
                <p>
                  Upload your resume to discover jobs that match your skills and experience.
                </p>
                <div className="flex items-center justify-center gap-3 flex-wrap">
                  <button
                    type="button"
                    onClick={() => navigate("/home")}
                    className="job-btn-primary"
                  >
                    <UploadCloud className="w-4 h-4" />
                    <span>Upload Resume</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("latest")}
                    className="job-btn-outline"
                  >
                    <span>Explore Latest Jobs</span>
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* Resume Summary Strip */}
                <div className="resume-profile-strip">
                  <div className="resume-strip-info">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/15 text-[#00ff87] border border-emerald-500/30">
                        {score}% ATS Score
                      </span>
                      <span className="text-sm font-bold text-white">
                        {resumeSummary?.filename || "Active Resume"}
                      </span>
                      <span className="text-xs text-slate-400">
                        · {resumeSummary?.experienceLevel || "Entry-Level"} · {skills.length} Skills Extracted
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      Ranked using your skills, tech stack, experience level, education, and project relevance.
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 flex-wrap">
                    <button
                      type="button"
                      onClick={handleRefreshRecommendations}
                      disabled={recLoading}
                      className="job-btn-outline"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${recLoading ? "animate-spin" : ""}`} />
                      <span>Refresh Matches</span>
                    </button>
                    {analysisData && (
                      <button
                        type="button"
                        onClick={() => setShowTelemetryDetails((v) => !v)}
                        className="job-btn-outline"
                      >
                        <span>{showTelemetryDetails ? "Hide ATS Audit" : "View ATS Audit"}</span>
                        {showTelemetryDetails ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => navigate("/home")}
                      className="job-btn-primary"
                    >
                      <span>Upload New CV</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Preserved ATS Audit Telemetry Section (when coming from /home upload) */}
                {analysisData && showTelemetryDetails && (
                  <div className="mb-8">
                    <div className="results-grid-metrics">
                      <div className="results-metric-card">
                        <div className="metric-card-label">Overall ATS Readiness</div>
                        <div className="metric-card-val text-[#00ff87]">{score}%</div>
                        <div className="metric-card-track">
                          <div className="metric-card-fill" style={{ width: `${score}%` }} />
                        </div>
                      </div>
                      <div className="results-metric-card">
                        <div className="metric-card-label">Keyword Density</div>
                        <div className="metric-card-val text-white">{breakdown.keywordScore || 90}%</div>
                        <div className="metric-card-track">
                          <div className="metric-card-fill" style={{ width: `${breakdown.keywordScore || 90}%` }} />
                        </div>
                      </div>
                      <div className="results-metric-card">
                        <div className="metric-card-label">Formatting Hygiene</div>
                        <div className="metric-card-val text-cyan-400">{breakdown.formattingScore || 96}%</div>
                        <div className="metric-card-track">
                          <div className="metric-card-fill bg-cyan-400" style={{ width: `${breakdown.formattingScore || 96}%` }} />
                        </div>
                      </div>
                      <div className="results-metric-card flex flex-col justify-between">
                        <div className="metric-card-label">Audit Report</div>
                        <button
                          type="button"
                          onClick={() => window.print()}
                          className="job-btn-outline w-full justify-center"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>Export PDF</span>
                        </button>
                      </div>
                    </div>

                    {(skillGaps.length > 0 || bulletRewrites.length > 0) && (
                      <div className="results-duo-grid">
                        <div className="results-sub-panel">
                          <h3 className="font-bold text-white text-sm mb-3 flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-[#00ff87]" />
                            Extracted Skills ({skills.length})
                          </h3>
                          <div className="flex flex-wrap gap-2 mb-4">
                            {skills.map((s) => (
                              <span key={s} className="skill-badge-matched">✓ {s}</span>
                            ))}
                          </div>
                          {skillGaps.length > 0 && (
                            <>
                              <h4 className="font-bold text-amber-300 text-xs uppercase tracking-wider mb-2">
                                Priority Skill Gaps
                              </h4>
                              <div className="flex flex-wrap gap-2">
                                {skillGaps.map((g, idx) => (
                                  <span key={idx} className="skill-gap-chip">
                                    + {g.skill}
                                  </span>
                                ))}
                              </div>
                            </>
                          )}
                        </div>

                        <div className="results-sub-panel">
                          <h3 className="font-bold text-white text-sm mb-3 flex items-center gap-2">
                            <Sparkles className="w-4 h-4 text-[#00ff87]" />
                            AI Bullet Point Rewrites
                          </h3>
                          <div className="flex flex-col gap-2.5">
                            {bulletRewrites.slice(0, 2).map((item, idx) => (
                              <div key={idx} className="rewrite-card">
                                <div className="rewrite-role-tag">{item.role}</div>
                                <div className="rewrite-before">
                                  <strong className="text-red-400">Before:</strong> {item.before}
                                </div>
                                <div className="rewrite-after">
                                  <strong className="text-[#00ff87]">After:</strong> {item.after}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Filter bar for Personalized Recommendations */}
                <div className="jobs-toolbar">
                  <div className="jobs-search-bar flex-1">
                    <Search className="w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Filter recommended jobs by title, company, or skill..."
                      value={recSearch}
                      onChange={(e) => setRecSearch(e.target.value)}
                      className="jobs-search-input"
                    />
                  </div>
                  <div className="quick-chip-group">
                    {[
                      { label: "All Relevant", val: 0 },
                      { label: "60%+ Good", val: 60 },
                      { label: "75%+ Strong", val: 75 },
                      { label: "90%+ Excellent", val: 90 },
                    ].map((opt) => (
                      <button
                        key={opt.val}
                        type="button"
                        onClick={() => setMinMatchFilter(opt.val)}
                        className={`quick-filter-chip ${minMatchFilter === opt.val ? "active" : ""}`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {recError && (
                  <div className="jobs-state-box error">
                    <AlertTriangle className="w-5 h-5 text-amber-400" />
                    <p>{recError}</p>
                  </div>
                )}

                {recLoading ? (
                  <div className="jobs-cards-grid">
                    {[1, 2, 3].map((n) => (
                      <div key={n} className="job-skeleton-card">
                        <div className="skeleton-line w-1/3 h-4 mb-3" />
                        <div className="skeleton-line w-3/4 h-5 mb-4" />
                        <div className="skeleton-line w-full h-12 mb-4" />
                        <div className="skeleton-line w-full h-9 rounded-xl" />
                      </div>
                    ))}
                  </div>
                ) : filteredRecommended.length === 0 ? (
                  <div className="jobs-state-box">
                    <Sparkles className="w-7 h-7 text-slate-500" />
                    <h3>No jobs match this threshold</h3>
                    <p>Try lowering the minimum match percentage filter to view all relevant roles.</p>
                    <button
                      type="button"
                      onClick={() => {
                        setMinMatchFilter(0);
                        setRecSearch("");
                      }}
                      className="job-btn-outline"
                    >
                      Show All Matches
                    </button>
                  </div>
                ) : (
                  <div className="jobs-cards-grid">
                    {filteredRecommended.map((job) => {
                      const pct = job.matchPercent || 0;
                      const tierClass =
                        pct >= 90 ? "excellent" : pct >= 75 ? "strong" : pct >= 60 ? "good" : "partial";

                      return (
                        <article key={job._id} className="job-posting-card recommended">
                          <div>
                            <div className="job-card-top">
                              <div className="job-company-info">
                                <CompanyLogo logo={job.companyLogo} company={job.company} />
                                <div>
                                  <span className="job-company-name">{job.company}</span>
                                  <span className="job-source-tag">{job.experienceLevel}</span>
                                </div>
                              </div>

                              <span className={`match-tier-badge ${tierClass}`}>
                                {pct}% · {job.matchTier || "Match"}
                              </span>
                            </div>

                            <h3 className="job-card-title">{job.title}</h3>

                            <div className="job-meta-grid">
                              <span className="job-meta-item">
                                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                                <span>{job.location || "Remote"}</span>
                              </span>
                              <span className="job-meta-item">
                                <Banknote className="w-3.5 h-3.5 text-emerald-400" />
                                <span>{job.salary || "Competitive"}</span>
                              </span>
                              <span className="job-meta-item">
                                <Clock className="w-3.5 h-3.5 text-slate-400" />
                                <span>{formatPostedDate(job.postedAt)}</span>
                              </span>
                            </div>

                            {/* Why Recommended */}
                            {job.recommendationReason && (
                              <p className="job-rec-reason">{job.recommendationReason}</p>
                            )}

                            {/* Skills You Have vs Missing Skills */}
                            <div className="job-skills-comparison">
                              {(job.matchedSkills || []).length > 0 && (
                                <div className="skills-comp-row">
                                  <span className="skills-comp-label text-[#00ff87]">You have:</span>
                                  <div className="job-skills-wrap">
                                    {job.matchedSkills.map((sk) => (
                                      <span key={sk} className="job-skill-chip matched">
                                        ✓ {sk}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {(job.missingSkills || []).length > 0 && (
                                <div className="skills-comp-row">
                                  <span className="skills-comp-label text-amber-400">Skill gaps:</span>
                                  <div className="job-skills-wrap">
                                    {job.missingSkills.slice(0, 4).map((sk) => (
                                      <span key={sk} className="job-skill-chip missing">
                                        + {sk}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>

                          <a
                            href={job.applyLink || "https://careers.google.com"}
                            target="_blank"
                            rel="noreferrer"
                            className="job-apply-btn"
                          >
                            <span>Apply Now</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </article>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </section>
        )}
      </div>
    </div>
  );
}

export default JobsPage;
